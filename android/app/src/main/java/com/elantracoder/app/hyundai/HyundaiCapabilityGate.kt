package com.elantracoder.app.hyundai

/**
 * Deliberately contains no Hyundai request bytes, CAN IDs, UDS routines or
 * SecurityAccess seeds. An enhanced feature cannot become executable merely
 * because an ELM327 adapter is connected.
 */
object HyundaiCapabilityGate {
    enum class Support { STANDARD_OBD_READY, VEHICLE_USM_ONLY, NEEDS_VERIFIED_PROFILE }

    data class Capability(
        val id: String,
        val title: String,
        val support: Support,
        val explanation: String,
    )

    val codingCatalog = listOf(
        Capability("headlamp_escort", "Head Lamp Escort", Support.VEHICLE_USM_ONLY,
            "موجود ضمن أمثلة User Setting Mode في دليل AD؛ التوفر يتبع التجهيز ويُضبط من قائمة السيارة."),
        Capability("welcome_light", "Welcome Light", Support.VEHICLE_USM_ONLY,
            "إعداد مستخدم محتمل، وليس إذناً بإرسال WriteDataByIdentifier عبر ELM327."),
        Capability("one_touch_turn", "One Touch Turn Signal", Support.VEHICLE_USM_ONLY,
            "يُراجع من قائمة User Settings؛ لا توجد حزمة ترميز معتمدة في هذا الإصدار."),
        Capability("auto_door_lock", "Auto Door Lock", Support.VEHICLE_USM_ONLY,
            "إعداد BCM مستخدم موثق كمثال في الدليل؛ التطبيق لا يكتب إلى BCM."),
        Capability("auto_door_unlock", "Auto Door Lock Deactivate", Support.VEHICLE_USM_ONLY,
            "يُضبط من السيارة إذا ظهر في التجهيز الحالي."),
        Capability("welcome_sound", "Welcome Sound", Support.VEHICLE_USM_ONLY,
            "مثال مذكور في وظيفة USM، وقد لا يظهر في كل أنواع العدادات."),
        Capability("brightness", "Cluster Brightness / Content Setup", Support.VEHICLE_USM_ONLY,
            "إعداد محلي بالمفاتيح؛ لا يحتاج ولا يقبل ترميزاً إلكترونياً من التطبيق."),
        Capability("clu_variant", "CLU Variant Coding", Support.NEEDS_VERIFIED_PROFILE,
            "إجراء استبدال وحدة وليس تخصيصاً عادياً؛ يتطلب GDS أو ملف وحدة موثقاً ومطابقاً."),
        Capability("electronic_lamp_test", "Electronic Indicator Lamp Test", Support.NEEDS_VERIFIED_PROFILE,
            "لم يتم العثور على Routine/IOControl موثق لـElantra AD 2017؛ التنفيذ محظور."),
    )

    fun canUseStandardObd(): Boolean = true

    fun assertEnhancedWriteAvailable(): Nothing {
        // There is deliberately no string flag or adapter check that can unlock writes.
        // A future implementation must add reviewed, vehicle-specific operation definitions.
        throw UnsupportedOperationException("Enhanced Hyundai writes are not implemented: no documented operation profile is bundled.")
    }
}
