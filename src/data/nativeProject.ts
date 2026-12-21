export type NativeModule = {
  id: string;
  name: string;
  path: string;
  layer: string;
  purpose: string;
  facts: string[];
  snippet: string;
};

export const nativeModules: NativeModule[] = [
  {
    id: "activity", name: "MainActivity.kt", path: "android/app/src/main/java/com/elantracoder/app/MainActivity.kt", layer: "UI / Android", purpose: "الشاشات والأذونات والاقتران والتنقل وتأكيد المسح وتصدير الملفات.",
    facts: ["بدون WebView", "Android 8.0+", "RTL عربي", "ACTION_CREATE_DOCUMENT لملف CSV"],
    snippet: `private fun confirmClear() {
    AlertDialog.Builder(this)
        .setTitle("تأكيد مسح أكواد الانبعاثات")
        .setMessage("سيؤدي Mode 04 إلى تصفير freeze frame وreadiness…")
        .setNegativeButton("إلغاء", null)
        .setPositiveButton("نعم، نفّذ Mode 04") { _, _ ->
            repository.clearDtcAfterUserConfirmation()
        }
        .show()
}`,
  },
  {
    id: "bluetooth", name: "BluetoothClassicTransport.kt", path: "android/app/src/main/java/com/elantracoder/app/bluetooth/BluetoothClassicTransport.kt", layer: "Transport", purpose: "بحث Bluetooth Classic وفتح RFCOMM باستخدام SPP UUID القياسي وقراءة حتى محارف ELM327.",
    facts: ["RFCOMM / SPP", "Bond + Discovery", "إلغاء Discovery قبل الاتصال", "إغلاق Socket عند الفشل"],
    snippet: `val socket = device.createRfcommSocketToServiceRecord(SPP_UUID)
try {
    socket.connect() // On the diagnostics worker, never the UI thread.
    return SocketElmLink(socket)
} catch (error: Throwable) {
    try { socket.close() } catch (_: IOException) { }
    throw error
}

// Standard Serial Port Profile UUID
val SPP_UUID: UUID =
    UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")`,
  },
  {
    id: "client", name: "Elm327Client.kt", path: "android/app/src/main/java/com/elantracoder/app/obd/Elm327Client.kt", layer: "OBD / SAE J1979", purpose: "تهيئة ELM327، مهلات الأوامر، PIDs، DTC، Mode 09، والمسح القياسي فقط.",
    facts: ["ATSP0 اكتشاف تلقائي", "0100 أولًا", "03/07 قراءة", "04 بعد تأكيد المستخدم"],
    snippet: `listOf(
    "ATE0", "ATL0", "ATS0", "ATH0",
    "ATCAF1", "ATAT1", "ATST64", "ATSP0"
).forEach { command(it) }

val probe = command("0100", 6000)
if (ObdParser.dataFor(probe, 0x01, 0x00) == null) {
    throw IOException("لا توجد استجابة OBD-II صالحة من وحدة المحرك")
}
// No Hyundai enhanced commands are present in this client.`,
  },
  {
    id: "parser", name: "ObdParser.kt", path: "android/app/src/main/java/com/elantracoder/app/obd/ObdParser.kt", layer: "Decoder", purpose: "فك الاستجابات وخرائط دعم PIDs وقيم RPM والسرعة والحرارة والجهد وأكواد P/C/B/U.",
    facts: ["دعم bit-mask", "NO DATA ≠ وجود أعطال", "VIN بطول 17", "فشل الاستجابة لا يتحول لصفر"],
    snippet: `fun supportedPids(raw: String, basePid: Int): Set<Int> {
    val data = dataFor(raw, 0x01, basePid) ?: return emptySet()
    val result = mutableSetOf<Int>()
    for (index in 0 until 32) {
        val byte = data[index / 8]
        val mask = 1 shl (7 - index % 8)
        if (byte and mask != 0) result += basePid + index + 1
    }
    return result
}`,
  },
  {
    id: "repository", name: "ObdRepository.kt", path: "android/app/src/main/java/com/elantracoder/app/obd/ObdRepository.kt", layer: "State / Worker", purpose: "حالة واحدة للاتصال والبيانات والأعطال، وخيط مستقل للاستطلاع والتسجيل والفصل.",
    facts: ["حالات 7", "استطلاع 350–5000ms", "لا UI blocking", "حفظ 20,000 عينة حدًا أقصى"],
    snippet: `while (liveRequested && client != null && !closed) {
    val next = current.readLive(state.supportedPids, state.live)
    logger.record(next)
    emit { copy(link = LinkState.LIVE, live = next, samples = logger.count()) }
    Thread.sleep(intervalMs.coerceIn(350L, 5000L))
}
// UI shows an em dash when a supported value has no fresh valid response.`,
  },
  {
    id: "gate", name: "HyundaiCapabilityGate.kt", path: "android/app/src/main/java/com/elantracoder/app/hyundai/HyundaiCapabilityGate.kt", layer: "Hyundai / Safety boundary", purpose: "فصل قدرات OBD-II الجاهزة عن USM والوظائف التي تتطلب ملف وحدة موثقًا.",
    facts: ["لا CAN IDs", "لا UDS SIDs", "لا SecurityAccess", "لا Enhanced write API"],
    snippet: `fun assertEnhancedWriteAvailable(): Nothing {
    // No string flag or adapter check can unlock writes.
    // Future operations need reviewed, vehicle-specific documentation.
    throw UnsupportedOperationException(
        "Enhanced Hyundai writes are not implemented: no documented operation profile is bundled."
    )
}`,
  },
  {
    id: "cluster", name: "ClusterSelfCheck.kt", path: "android/app/src/main/java/com/elantracoder/app/cluster/ClusterSelfCheck.kt", layer: "Cluster / Passive", purpose: "حفظ مشاهدات IGN ON لكل لمبة وإنشاء تقرير دون أي اعتماد على المحول.",
    facts: ["12 لمبة أساسية native", "4 حالات مشاهدة", "SharedPreferences", "لا Transport dependency"],
    snippet: `/** Passive IGN-ON observation only. No transport dependency. */
Lamp("abs", "ABS", "ABS / HECU · C-CAN", "نحو 3 ثوانٍ")
Lamp("airbag", "Airbag / SRS", "SRSCM · C-CAN", "نحو 6 ثوانٍ")

fun report(): String = buildString {
    appendLine("No CAN/UDS command was sent by this test.")
    lamps.forEach { appendLine("\${it.title},\${get(it.id)}") }
}`,
  },
  {
    id: "logger", name: "CsvSessionLogger.kt", path: "android/app/src/main/java/com/elantracoder/app/util/CsvSessionLogger.kt", layer: "Session / Export", purpose: "تسجيل القراءات الحقيقية بطابع UTC وتوليد CSV قابل للفتح والتحليل.",
    facts: ["UTC ISO-8601", "حقول منفصلة", "قيم null فارغة", "حذف وتصدير من الواجهة"],
    snippet: `append("timestamp_utc,rpm,speed_kph,coolant_c,")
append("control_module_voltage,adapter_voltage,")
append("engine_load_pct,throttle_pct,intake_c\\n")
samples.forEach { s ->
    append(format.format(Date(s.timestamp))).append(',')
    append(s.rpm ?: "").append(',')
    append(s.speedKph ?: "").append(',')
}`,
  },
];

export const buildCommands = `cd android
chmod +x gradlew
./gradlew :app:assembleDebug
# APK:
# android/app/build/outputs/apk/debug/app-debug.apk

# تثبيت عبر ADB بعد تفعيل خيارات المطور:
adb install -r app/build/outputs/apk/debug/app-debug.apk`;

export const buildSteps = [
  { title: "جهّز أدوات البناء", body: "ثبّت Android Studio حديثًا مع Android SDK 35 وJDK 17. افتح مجلد android نفسه، وليس مجلد الواجهة المرافقة، ثم انتظر Gradle Sync. لا توجد تبعيات تجارية أو حساب مطور مطلوب لنسخة debug." },
  { title: "أنشئ Debug APK", body: "من Android Studio اختر Build > Build App Bundle(s) / APK(s) > Build APK(s). أو نفّذ :app:assembleDebug من الطرفية. نسخة debug موقعة تلقائيًا بمفتاح debug على جهازك وقابلة للتثبيت، لكنها ليست للنشر التجاري." },
  { title: "اعثر على الملف", body: "المسار داخل المشروع android/app/build/outputs/apk/debug/app-debug.apk. انسخه إلى الهاتف عبر USB أو أي وسيلة ملفات موثوقة. لا يوجد APK مبني أو موقّع مسبقًا مرفق؛ يجب بناؤه من المصدر." },
  { title: "ثبّت على الهاتف", body: "افتح APK واسمح لمصدر التثبيت عند طلب النظام (Install unknown apps). يمكن استبدال نسخة debug المبنية بالمفتاح نفسه عبر adb install -r. اختلاف التوقيع يتطلب إلغاء النسخة القديمة ويمحو بياناتها." },
  { title: "امنح الأذونات وقرّن المحول", body: "Android 12+: Nearby devices للبحث والاتصال. Android 11 وأقدم: الموقع أثناء الاستخدام للبحث. استخدم محول Bluetooth Classic SPP وليس BLE فقط، وصّله بمقبس OBD-II واجعل IGN ON قبل الاتصال." },
  { title: "أو ابنِ APK عبر GitHub Actions", body: "ارفع المشروع إلى مستودع GitHub ثم Actions > Build ELANTRA CODER APK > Run workflow. الملف .github/workflows/android-apk.yml يشغّل الاختبارات وassembleDebug ويرفع Artifact باسم ELANTRA-CODER-debug-apk. هذا مسار جاهز، وليس Artifact منفذًا مسبقًا." },
  { title: "أنشئ Release موقّعًا عند الحاجة", body: "Build > Generate Signed App Bundle / APK > APK، وأنشئ keystore خاصًا واحفظه وكلمات مروره خارج المشروع. لا ترفع keystore إلى Git. اختبر الإصدار على سيارة ثابتة قبل أي استخدام ميداني." },
];

export const featureMatrix = [
  { feature: "اكتشاف واقتران Bluetooth Classic", status: "منفّذ native", note: "SPP RFCOMM، أذونات Android 12+ والإصدارات الأقدم" },
  { feature: "حالة الهاتف ↔ المحول ↔ السيارة", status: "منفّذ native", note: "لا تصبح السيارة متصلة قبل نجاح 0100" },
  { feature: "RPM / Speed / Coolant / Voltage", status: "منفّذ native", note: "حسب PID support؛ الجهد من 0142 أو ATRV مع بيان المصدر" },
  { feature: "Stored + Pending DTC", status: "منفّذ native", note: "مجموعة الحركة فقط؛ لا يدّعي ABS/SRS" },
  { feature: "Clear DTC", status: "منفّذ native", note: "Mode 04 بعد حوار تأكيد وتحذير readiness" },
  { feature: "VIN / Calibration ID / ECU Name", status: "منفّذ native", note: "Mode 09، يظهر غير مدعوم إن لم توجد استجابة" },
  { feature: "فحص لمبات IGN ON", status: "متاح وموثق", note: "يدوي سلبي + حفظ + مشاركة؛ لا أوامر" },
  { feature: "اختبار ABS/EPS/SRS عند الطلب", status: "مقفل", note: "لا خدمة أو Routine موثقة لـElantra AD" },
  { feature: "قراءة/كتابة BCM/CLU coding", status: "مقفل", note: "كتالوج USM فقط؛ يلزم ملف وحدة موثق أو GDS" },
  { feature: "Web Bluetooth Classic", status: "غير مستخدم", note: "الواجهة المرافقة لا تدّعي اتصالًا؛ Android هو مسار السيارة" },
];
