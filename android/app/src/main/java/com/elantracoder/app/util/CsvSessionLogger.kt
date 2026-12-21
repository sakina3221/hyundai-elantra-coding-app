package com.elantracoder.app.util

import com.elantracoder.app.model.LiveSnapshot
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

class CsvSessionLogger {
    private val samples = mutableListOf<LiveSnapshot>()

    @Synchronized fun record(snapshot: LiveSnapshot) {
        samples += snapshot
        if (samples.size > 20_000) samples.removeAt(0)
    }

    @Synchronized fun clear() = samples.clear()
    @Synchronized fun count(): Int = samples.size

    @Synchronized
    fun csv(): String = buildString {
        append("timestamp_utc,rpm,speed_kph,coolant_c,control_module_voltage,adapter_voltage,engine_load_pct,throttle_pct,intake_c\n")
        val format = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }
        samples.forEach { s ->
            append(format.format(Date(s.timestamp))).append(',')
            append(s.rpm ?: "").append(',').append(s.speedKph ?: "").append(',')
            append(s.coolantC ?: "").append(',').append(s.controlModuleVoltage ?: "").append(',')
            append(s.adapterVoltage ?: "").append(',').append(s.engineLoad ?: "").append(',')
            append(s.throttle ?: "").append(',').append(s.intakeC ?: "").append('\n')
        }
    }
}
