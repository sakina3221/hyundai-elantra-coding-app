package com.elantracoder.app.cluster

import android.content.Context

/** Passive IGN-ON observation only. This class has no transport dependency. */
object ClusterSelfCheck {
    enum class Observation { UNCHECKED, SEEN, NOT_SEEN, NOT_FITTED }
    data class Lamp(val id: String, val title: String, val controller: String, val seconds: String)

    val lamps = listOf(
        Lamp("abs", "ABS", "ABS / HECU · C-CAN", "نحو 3 ثوانٍ"),
        Lamp("esc", "ESC / ESC OFF", "ABS / TCS · C-CAN", "نحو 3 ثوانٍ"),
        Lamp("airbag", "Airbag / SRS", "SRSCM · C-CAN", "نحو 6 ثوانٍ"),
        Lamp("eps", "EPS / MDPS", "MDPS · C-CAN", "نحو 3 ثوانٍ"),
        Lamp("mil", "Check Engine / MIL", "ECM · CAN", "فحص IGN ON"),
        Lamp("tpms", "TPMS", "TPMS · CAN", "حسب التجهيز"),
        Lamp("brake", "Parking Brake / EBD", "BCM + ABS · CAN", "فحص IGN ON"),
        Lamp("battery", "Battery Charge", "Alternator · Hard-wired", "فحص IGN ON"),
        Lamp("oil", "Oil Pressure", "ECM · Hard-wired", "فحص IGN ON"),
        Lamp("seatbelt", "Seat Belt", "BCM · CAN", "فحص IGN ON"),
        Lamp("immobilizer", "Immobilizer", "SMK · CAN + Hard-wired", "حسب التجهيز"),
        Lamp("fuel", "Low Fuel", "Fuel Sender · Direct Micom", "حسب مستوى الوقود"),
    )

    class Store(context: Context) {
        private val prefs = context.getSharedPreferences("cluster_observations", Context.MODE_PRIVATE)
        fun get(id: String): Observation = runCatching {
            Observation.valueOf(prefs.getString(id, Observation.UNCHECKED.name)!!)
        }.getOrDefault(Observation.UNCHECKED)
        fun set(id: String, value: Observation) = prefs.edit().putString(id, value.name).apply()
        fun reset() = prefs.edit().clear().apply()
        fun report(): String = buildString {
            appendLine("ELANTRA CODER — Passive IGN-ON cluster observation")
            appendLine("Hyundai Elantra AD 2017 2.0L AT FWD")
            appendLine("No CAN/UDS command was sent by this test.")
            lamps.forEach { appendLine("${it.title},${it.controller},${it.seconds},${get(it.id)}") }
        }
    }
}
