package com.elantracoder.app.hyundai

object ResearchReport {
    data class Finding(val title: String, val body: String)
    data class Source(val title: String, val url: String, val supports: String)

    val conclusion = "لا يوجد في المواد التي تمت مراجعتها أمر Instrument Cluster Bulb Test موثق لـElantra AD 2017 يمكن تنفيذه بأمان عبر ELM327. تجربة إضاءة ABS/EPS/Airbag في Car Scanner دليل ميداني مهم، لكنها لا تكشف الوحدة أو الخدمة أو المعاملات المستخدمة. الدليل يؤكد أن ABS يضيء أثناء diagnostic mode؛ لذلك لا يجوز تسمية الوميض اختبار CLU أو تعميمه على بقية اللمبات."

    val findings = listOf(
        Finding("1 · البروتوكول والوحدات", "OBD-II العام لمجموعة الحركة يعمل عبر ELM327 مع اكتشاف CAN تلقائيًا. دليل العدادات يوضح C-CAN عالي السرعة، وB-CAN وMM-CAN، وأن ABS وAirbag وEPS تصل إشاراتها إلى CLU من HECU وSRSCM وMDPS على الترتيب. لم يتم افتراض UDS أو عناوين تشخيص خاصة بـCLU."),
        Finding("2 · هل يوجد اختبار إلكتروني؟", "صفحة Instrument Cluster Repair procedures في دليل AD توثق مدخلات اللمبات ووحدات التحكم ونقاط الفحص، لكنها لا تعطي Routine Identifier أو IOControl أو Service ID لاختبار اللمبات. وجود Actuation Test في أنظمة أخرى لا يثبت وجوده في CLU."),
        Finding("3 · تفسير Car Scanner", "الصفحة الرسمية Hyundai & Kia Service functions تسرد وظائف نقل التكيفات ونزف فرامل لطرازات محددة ووظائف صيانة تجريبية، ولا تسرد Lamp Test لـElantra AD. دليل ABS يذكر إضاءة لمبتي ABS وEBD أثناء diagnostic mode؛ وهذا تفسير موثق محتمل للوميض عند الاتصال بـHECU. EPS وSRS يبقيان غير مؤكدين دون سجل ELM327 زمني أو توثيق المورّد."),
        Finding("4 · الجهاز المطلوب", "للفحص الذاتي الموثق: لا جهاز إضافي، فقط IGN ON والمحرك OFF ومراقبة 3/6 ثوانٍ. لأي اختبار مشغّل أو Variant Coding: Hyundai GDS/VCI أو أداة احترافية تعلن صراحة دعم Elantra AD والوظيفة نفسها. ELM327 مجرد ناقل؛ يلزم ملف تشخيص موثق خاص بالوحدة، وليس محولًا أغلى فقط."),
        Finding("5 · ما الذي ينفذه التطبيق؟", "ينفذ OBD-II القياسي للمحرك، ويسجل فحص IGN ON السلبي، ويحفظ ملاحظة كل لمبة. لا يرسل DiagnosticSessionControl أو InputOutputControlByIdentifier أو RoutineControl أو WriteDataByIdentifier لأي وحدة."),
    )

    val sources = listOf(
        Source("Elantra AD Service Manual mirror — Cluster Description & Operation", "https://www.helantraad.com/instrument_cluster_description_and_operation-3694.html", "C-CAN وUSM وVariant Coding"),
        Source("Elantra AD Service Manual mirror — Cluster Repair procedures", "https://www.helantraad.com/instrument_cluster_repair_procedures-3695.html", "جدول مصدر ووحدة التحكم لكل لمبة"),
        Source("Elantra AD Service Manual mirror — ABS Description & Operation", "https://www.helantraad.com/description_and_operation-3355.html", "ABS/EBD ON during diagnostic mode"),
        Source("Elantra AD Service Manual mirror — SRS General Repair", "https://www.helantraad.com/repair_procedures-3278.html", "فحص LED نحو 6 ثوانٍ بعد IGN ON"),
        Source("Car Scanner — official Hyundai & Kia Service functions", "https://www.carscanner.info/hyundai-kia-service-functions/", "قائمة الوظائف المنشورة ولا يوجد بها Lamp Test لـAD"),
        Source("Hyundai TSB 16-AT-006 — NHTSA", "https://static.nhtsa.gov/odi/tsbs/2016/SB-10081533-0699.pdf", "مرجع رسمي مستضاف يوضح GDS وData Analysis لوحدة CLU"),
        Source("Hyundai Elantra 2017 Quick Reference Guide", "https://www.dezosmanuals.com/wp-content/uploads/2021/07/2017-Hyundai-Elantra-QRG.pdf", "أنواع العدادات واللمبات وإعدادات المستخدم"),
    )
}
