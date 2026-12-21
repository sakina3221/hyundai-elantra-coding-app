package com.elantracoder.app.model

/** The single vehicle identity used by diagnostics and capability checks. */
data class VehicleProfile(
    val make: String = "Hyundai",
    val model: String = "Elantra AD",
    val modelYear: Int = 2017,
    val engine: String = "2.0L MPI",
    val transmission: String = "6-speed automatic",
    val drive: String = "FWD",
    val genericProtocol: String = "ISO 15765-4 CAN (auto detect)",
) {
    val title: String = "$make $model $modelYear · $engine · $transmission · $drive"
}

data class AdapterInfo(
    val identity: String = "—",
    val description: String = "—",
    val protocol: String = "—",
    val voltage: Double? = null,
)

data class LiveSnapshot(
    val timestamp: Long = System.currentTimeMillis(),
    val rpm: Double? = null,
    val speedKph: Int? = null,
    val coolantC: Int? = null,
    val controlModuleVoltage: Double? = null,
    val adapterVoltage: Double? = null,
    val engineLoad: Double? = null,
    val throttle: Double? = null,
    val intakeC: Int? = null,
)

data class TroubleCode(
    val code: String,
    val kind: Kind,
) {
    enum class Kind { STORED, PENDING }
}

data class EcuIdentity(
    val vin: String? = null,
    val calibrationId: String? = null,
    val ecuName: String? = null,
)
