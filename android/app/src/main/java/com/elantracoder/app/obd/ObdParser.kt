package com.elantracoder.app.obd

import com.elantracoder.app.model.TroubleCode
import java.util.Locale

/** Parsing for standards-based SAE J1979 responses, not manufacturer payloads. */
object ObdParser {
    private val failures = listOf("NO DATA", "UNABLE TO CONNECT", "BUS ERROR", "CAN ERROR",
        "BUFFER FULL", "DATA ERROR", "STOPPED", "ERROR")

    fun ensureUsable(raw: String) {
        val upper = raw.uppercase(Locale.US)
        failures.firstOrNull { upper.contains(it) }?.let {
            throw IllegalStateException("استجابة المحول/السيارة: $it")
        }
    }

    /** Hex lines with optional ISO-TP line labels such as 0:, 1:. */
    private fun frames(raw: String): List<String> = raw.uppercase(Locale.US)
        .replace('\r', '\n')
        .split('\n', '>')
        .map { it.trim() }
        .filter { it.isNotEmpty() }
        .filterNot { it.startsWith("SEARCHING") || it.startsWith("OK") || it.startsWith("ELM327") }
        .map { line ->
            val withoutLabel = if (line.length > 2 && line[1] == ':') line.substring(2) else line
            withoutLabel.replace(" ", "")
        }
        .filter { line -> line.length >= 2 && line.length % 2 == 0 && line.all { char -> char.isHex() } }

    private fun Char.isHex() = this in '0'..'9' || this in 'A'..'F'

    fun dataFor(raw: String, service: Int, pid: Int? = null): List<Int>? {
        val wanted = (service + 0x40) and 0xFF
        for (frame in frames(raw)) {
            val bytes = frame.chunked(2).map { it.toInt(16) }
            if (bytes.firstOrNull() != wanted) continue
            val offset = if (pid == null) 1 else 2
            if (pid != null && bytes.getOrNull(1) != pid) continue
            return bytes.drop(offset)
        }
        return null
    }

    fun supportedPids(raw: String, basePid: Int): Set<Int> = supportedItems(raw, 0x01, basePid)

    fun supportedItems(raw: String, service: Int, basePid: Int): Set<Int> {
        val data = dataFor(raw, service, basePid) ?: return emptySet()
        if (data.size < 4) return emptySet()
        val result = mutableSetOf<Int>()
        for (index in 0 until 32) {
            val byte = data[index / 8]
            val mask = 1 shl (7 - index % 8)
            if (byte and mask != 0) result += basePid + index + 1
        }
        return result
    }

    fun rpm(raw: String): Double? = dataFor(raw, 0x01, 0x0C)?.let {
        if (it.size >= 2) (it[0] * 256 + it[1]) / 4.0 else null
    }

    fun speed(raw: String): Int? = dataFor(raw, 0x01, 0x0D)?.firstOrNull()
    fun coolant(raw: String): Int? = dataFor(raw, 0x01, 0x05)?.firstOrNull()?.minus(40)
    fun intake(raw: String): Int? = dataFor(raw, 0x01, 0x0F)?.firstOrNull()?.minus(40)
    fun load(raw: String): Double? = dataFor(raw, 0x01, 0x04)?.firstOrNull()?.times(100.0 / 255.0)
    fun throttle(raw: String): Double? = dataFor(raw, 0x01, 0x11)?.firstOrNull()?.times(100.0 / 255.0)
    fun moduleVoltage(raw: String): Double? = dataFor(raw, 0x01, 0x42)?.let {
        if (it.size >= 2) (it[0] * 256 + it[1]) / 1000.0 else null
    }

    fun adapterVoltage(raw: String): Double? =
        Regex("([0-9]+(?:\\.[0-9]+)?)\\s*V", RegexOption.IGNORE_CASE)
            .find(raw)?.groupValues?.get(1)?.toDoubleOrNull()

    fun troubleCodes(raw: String, kind: TroubleCode.Kind): List<TroubleCode> {
        if (raw.contains("NO DATA", ignoreCase = true)) return emptyList()
        ensureUsable(raw)
        val result = LinkedHashSet<TroubleCode>()
        for (frame in frames(raw)) {
            val bytes = frame.chunked(2).map { it.toInt(16) }
            val start = bytes.indexOf(0x43).takeIf { it >= 0 } ?: continue
            val payload = bytes.drop(start + 1)
            for (index in payload.indices step 2) {
                if (index + 1 >= payload.size) break
                val a = payload[index]
                val b = payload[index + 1]
                if (a == 0 && b == 0) continue
                val prefix = "PCBU"[(a shr 6) and 3]
                val code = "$prefix${((a shr 4) and 3).toString(16).uppercase()}" +
                    (a and 15).toString(16).uppercase() + "%02X".format(b)
                result += TroubleCode(code, kind)
            }
        }
        return result.toList()
    }

    fun textFromInfoResponse(raw: String, infoType: Int): String? {
        val ascii = StringBuilder()
        var collecting = false
        for (frame in frames(raw)) {
            val bytes = frame.chunked(2).map { it.toInt(16) }
            val marker = bytes.indexOf(0x49)
            val segment = if (marker >= 0 && bytes.getOrNull(marker + 1) == infoType) {
                collecting = true
                bytes.drop(marker + 3)
            } else if (collecting) {
                // ELM327 may print ISO-TP continuation lines as 1:, 2:, … without 49.
                bytes
            } else continue
            segment.forEach { byte ->
                if (byte in 32..126) ascii.append(byte.toChar()) else ascii.append(' ')
            }
        }
        return ascii.toString().replace(Regex("\\s+"), " ").trim().ifEmpty { null }
    }

    fun vin(raw: String): String? {
        val text = textFromInfoResponse(raw, 0x02) ?: return null
        return Regex("[A-HJ-NPR-Z0-9]{17}").find(text)?.value
    }
}
