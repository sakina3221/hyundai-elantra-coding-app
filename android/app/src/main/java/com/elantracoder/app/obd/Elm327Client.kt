package com.elantracoder.app.obd

import com.elantracoder.app.bluetooth.ElmLink
import com.elantracoder.app.model.AdapterInfo
import com.elantracoder.app.model.EcuIdentity
import com.elantracoder.app.model.LiveSnapshot
import com.elantracoder.app.model.TroubleCode
import java.io.Closeable
import java.io.IOException
import java.util.concurrent.Callable
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.TimeoutException

/** Standards-based ELM327 + SAE J1979 client. No enhanced Hyundai commands. */
class Elm327Client(private val link: ElmLink) : Closeable {
    private val io = Executors.newSingleThreadExecutor { task -> Thread(task, "elm327-io") }
    @Volatile private var closed = false

    fun command(text: String, timeoutMs: Long = 2500): String {
        if (closed) throw IOException("جلسة ELM327 مغلقة")
        val task = io.submit(Callable {
            link.send(text)
            link.readUntilPrompt()
        })
        return try {
            task.get(timeoutMs, TimeUnit.MILLISECONDS).also { response ->
                if (response.contains("UNABLE TO CONNECT", ignoreCase = true)) {
                    throw IOException("المحول متصل بالهاتف لكنه لا يستطيع الاتصال بالسيارة؛ اجعل IGN ON وتحقق من مقبس OBD-II")
                }
            }
        } catch (timeout: TimeoutException) {
            task.cancel(true)
            close()
            throw IOException("انتهت مهلة الأمر $text؛ أعد توصيل المحول وافحص استقرار Bluetooth", timeout)
        } catch (error: java.util.concurrent.ExecutionException) {
            throw (error.cause as? IOException) ?: IOException("فشل أمر $text: ${error.cause?.message}", error)
        } catch (error: InterruptedException) {
            Thread.currentThread().interrupt()
            throw IOException("أُلغي أمر $text", error)
        }
    }

    fun initialize(): AdapterInfo {
        command("ATZ", 5000)
        listOf("ATE0", "ATL0", "ATS0", "ATH0", "ATCAF1", "ATAT1", "ATST64", "ATSP0")
            .forEach { command(it) }
        val probe = command("0100", 6000)
        if (ObdParser.dataFor(probe, 0x01, 0x00) == null) {
            throw IOException("لا توجد استجابة OBD-II صالحة من وحدة المحرك")
        }
        return AdapterInfo(
            identity = runCatching { command("ATI").cleanAdapterText() }.getOrDefault("ELM327 compatible"),
            description = runCatching { command("AT@1").cleanAdapterText() }.getOrDefault("—"),
            protocol = runCatching { command("ATDPN").cleanAdapterText() }.getOrDefault("Auto"),
            voltage = runCatching { ObdParser.adapterVoltage(command("ATRV")) }.getOrNull(),
        )
    }

    private fun String.cleanAdapterText() = replace("\r", " ").replace("\n", " ")
        .replace(">", " ").replace(Regex("\\s+"), " ").trim()

    fun readSupportedPids(): Set<Int> {
        val result = mutableSetOf<Int>()
        var raw = command("0100", 5000)
        var supported = ObdParser.supportedPids(raw, 0x00)
        if (supported.isEmpty()) throw IOException("تعذر قراءة خريطة PIDs المدعومة")
        result += supported
        for (base in listOf(0x20, 0x40, 0x60)) {
            if (base !in result) break
            raw = command("01%02X".format(base))
            supported = ObdParser.supportedPids(raw, base)
            result += supported
        }
        return result
    }

    fun readLive(supported: Set<Int>, previous: LiveSnapshot): LiveSnapshot {
        var adapterVoltage = previous.adapterVoltage
        if (previous.timestamp == 0L || System.currentTimeMillis() - previous.timestamp > 10_000) {
            adapterVoltage = runCatching { ObdParser.adapterVoltage(command("ATRV")) }.getOrNull() ?: adapterVoltage
        }
        fun raw(pid: Int): String? = if (pid in supported) runCatching { command("01%02X".format(pid)) }.getOrNull() else null
        val rpmRaw = raw(0x0C)
        val speedRaw = raw(0x0D)
        val coolantRaw = raw(0x05)
        val voltageRaw = raw(0x42)
        val loadRaw = raw(0x04)
        val throttleRaw = raw(0x11)
        val intakeRaw = raw(0x0F)
        return LiveSnapshot(
            timestamp = System.currentTimeMillis(),
            rpm = rpmRaw?.let(ObdParser::rpm),
            speedKph = speedRaw?.let(ObdParser::speed),
            coolantC = coolantRaw?.let(ObdParser::coolant),
            controlModuleVoltage = voltageRaw?.let(ObdParser::moduleVoltage),
            adapterVoltage = adapterVoltage,
            engineLoad = loadRaw?.let(ObdParser::load),
            throttle = throttleRaw?.let(ObdParser::throttle),
            intakeC = intakeRaw?.let(ObdParser::intake),
        )
    }

    fun readStoredDtc(): List<TroubleCode> = ObdParser.troubleCodes(command("03", 5000), TroubleCode.Kind.STORED)
    fun readPendingDtc(): List<TroubleCode> = runCatching {
        ObdParser.troubleCodes(command("07", 5000), TroubleCode.Kind.PENDING)
    }.getOrDefault(emptyList())

    fun clearEmissionsDtc() {
        val response = command("04", 5000)
        if (ObdParser.dataFor(response, 0x04) == null) {
            throw IOException("لم تؤكد وحدة المحرك مسح الأعطال؛ لم يتم اعتبار العملية ناجحة")
        }
    }

    fun readIdentity(): EcuIdentity {
        val supported = runCatching {
            ObdParser.supportedItems(command("0900", 5000), 0x09, 0x00)
        }.getOrDefault(emptySet())
        return EcuIdentity(
            vin = if (0x02 in supported) runCatching { ObdParser.vin(command("0902", 5000)) }.getOrNull() else null,
            calibrationId = if (0x04 in supported) runCatching { ObdParser.textFromInfoResponse(command("0904", 5000), 0x04) }.getOrNull() else null,
            ecuName = if (0x0A in supported) runCatching { ObdParser.textFromInfoResponse(command("090A", 5000), 0x0A) }.getOrNull() else null,
        )
    }

    override fun close() {
        if (closed) return
        closed = true
        io.shutdownNow()
        try { link.close() } catch (_: Exception) { }
    }
}
