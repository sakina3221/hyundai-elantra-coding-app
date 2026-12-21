export type Lamp = {
  id: string;
  name: string;
  mark: string;
  controller: string;
  signal: "CAN" | "Hard-wired" | "CAN + Hard-wired" | "Direct";
  color: string;
  selfTest: string;
  trim?: string;
  note: string;
  observedInCarScanner?: boolean;
  diagnosticModeDocumented?: boolean;
};

export const vehicle = {
  make: "Hyundai",
  model: "Elantra AD",
  year: 2017,
  engine: "2.0L MPI",
  transmission: "6AT",
  drive: "FWD",
  adapter: "ELM327 · Bluetooth Classic SPP",
  appId: "com.elantracoder.app",
  version: "0.1.0",
};

export const lamps: Lamp[] = [
  { id: "abs", name: "نظام منع انغلاق المكابح", mark: "ABS", controller: "ABS / HECU", signal: "CAN", color: "كهرماني", selfTest: "نحو 3 ثوانٍ", note: "الدليل ينص على الإضاءة أثناء initialization وأثناء diagnostic mode؛ لا يحدد أمر اختبار لمبات.", observedInCarScanner: true, diagnosticModeDocumented: true },
  { id: "ebd", name: "الفرملة / EBD / فرامل الوقوف", mark: "BRAKE", controller: "BCM + ABS + EPB", signal: "CAN", color: "أحمر", selfTest: "فحص IGN ON", note: "تتقاسم مدخلات عدة؛ بقاؤها مع ABS قد يشير إلى خطر في الفرملة وليس إلى اختبار ناجح.", diagnosticModeDocumented: true },
  { id: "esc", name: "التحكم الإلكتروني بالثبات", mark: "ESC", controller: "TCS / ABS", signal: "CAN", color: "كهرماني", selfTest: "نحو 3 ثوانٍ", note: "لمبة مستقلة عن ABS منطقيًا رغم أن وحدة ABS/TCS مصدر إشارتها." },
  { id: "esc-off", name: "إيقاف التحكم بالثبات", mark: "ESC OFF", controller: "TCS / ABS", signal: "CAN", color: "كهرماني", selfTest: "حسب الحالة", note: "قد تضيء استجابةً لمفتاح ESC OFF، لذلك لا تُسجّل كعطل دون مراجعة حالة المفتاح." },
  { id: "airbag", name: "الوسائد الهوائية", mark: "AIRBAG", controller: "SRSCM / ACU", signal: "CAN", color: "أحمر", selfTest: "نحو 6 ثوانٍ", note: "اختبار LED عند IGN ON موثق. لا يجوز استخدام Variant Coding أو فصل موصلات SRS لإضاءتها.", observedInCarScanner: true },
  { id: "eps", name: "التوجيه الكهربائي", mark: "EPS", controller: "MDPS", signal: "CAN", color: "أحمر/كهرماني", selfTest: "نحو 3 ثوانٍ", note: "مصدرها MDPS لا CLU. تجربة Car Scanner ملاحظة ميدانية لا تحدد Diagnostic Session أو Routine.", observedInCarScanner: true },
  { id: "mil", name: "لمبة عطل المحرك", mark: "MIL", controller: "ECM", signal: "CAN", color: "كهرماني", selfTest: "فحص IGN ON", note: "يمكن قراءة حالة MIL وأكواد الانبعاثات من مجموعة الحركة عبر OBD-II القياسي." },
  { id: "tpms", name: "ضغط الإطارات", mark: "TPMS", controller: "TPMS", signal: "CAN", color: "كهرماني", selfTest: "حسب التجهيز", trim: "إن وُجد", note: "وجود اللمبة أو حساساتها يتبع السوق والتجهيز؛ لا يفترض التطبيق وجودها." },
  { id: "seatbelt", name: "حزام الأمان", mark: "BELT", controller: "BCM (Gateway)", signal: "CAN", color: "أحمر", selfTest: "حسب الحالة", note: "تتأثر بحالة الإشعال والمقعد والإبزيم؛ لا تُعامل كاختبار LED مستقل." },
  { id: "door", name: "الباب مفتوح", mark: "DOOR", controller: "BCM (Gateway)", signal: "CAN", color: "أحمر", selfTest: "حسب الحالة", note: "يمكن التحقق الوظيفي من مفتاح الباب بأمان، لا بأمر عدادات غير موثق." },
  { id: "battery", name: "شحن البطارية", mark: "CHG", controller: "Alternator", signal: "Hard-wired", color: "أحمر", selfTest: "فحص IGN ON", note: "إشارة سلكية من المولد؛ جهد ATRV يقيس رأي المحول للجهد ولا يشغّل اللمبة." },
  { id: "oil", name: "ضغط زيت المحرك", mark: "OIL", controller: "ECM / Oil sensor", signal: "Hard-wired", color: "أحمر", selfTest: "فحص IGN ON", note: "استمرارها بعد تشغيل المحرك يستلزم الإيقاف والفحص، لا مسح DTC عشوائيًا." },
  { id: "immobilizer", name: "منع التشغيل", mark: "IMMO", controller: "SMK / Immobilizer", signal: "CAN + Hard-wired", color: "كهرماني", selfTest: "حسب التجهيز", trim: "Smart Key حسب السوق", note: "مسارها مزدوج في جدول دليل الورشة، لذلك لا تُختزل في رسالة CAN واحدة." },
  { id: "turn-left", name: "مؤشر الانعطاف الأيسر", mark: "LEFT", controller: "BCM (Gateway)", signal: "CAN", color: "أخضر", selfTest: "اختبار وظيفي بالمفتاح", note: "التحقق الآمن يكون من مفتاح الإشارات وسماع التكرار، لا من CLU actuator مفترض." },
  { id: "turn-right", name: "مؤشر الانعطاف الأيمن", mark: "RIGHT", controller: "BCM (Gateway)", signal: "CAN", color: "أخضر", selfTest: "اختبار وظيفي بالمفتاح", note: "تسارع الوميض قد يدل على دارة المصباح الخارجي؛ يفحص النظام كاملًا." },
  { id: "tail", name: "الأضواء الخلفية", mark: "TAIL", controller: "BCM (Gateway)", signal: "CAN", color: "أخضر", selfTest: "اختبار وظيفي بالمفتاح", note: "تتبع مفتاح الإضاءة وحالة BCM." },
  { id: "high-beam", name: "الضوء العالي", mark: "HIGH", controller: "BCM (Gateway)", signal: "CAN", color: "أزرق", selfTest: "اختبار وظيفي بالمفتاح", note: "يمكن تشغيلها من مفتاح الإضاءة أثناء التوقف للفحص الوظيفي." },
  { id: "fog", name: "مصابيح الضباب", mark: "FOG", controller: "BCM (Gateway)", signal: "CAN", color: "أخضر", selfTest: "حسب التجهيز", trim: "إن وُجدت", note: "لا يستنتج التطبيق دعمها إن لم تكن المصابيح والمفاتيح مركبة." },
  { id: "cruise", name: "مثبت السرعة", mark: "CRUISE", controller: "ECM", signal: "CAN", color: "أخضر", selfTest: "حسب حالة النظام", trim: "إن وُجد", note: "لا يجب اختبار وظيفته أثناء الوقوف بأوامر ECM غير موثقة." },
  { id: "set", name: "تثبيت قيمة السرعة", mark: "SET", controller: "ECM", signal: "CAN", color: "أخضر", selfTest: "أثناء الاستخدام الآمن", trim: "إن وُجد", note: "حالة تشغيلية وليست لمبة تحذير مستقلة للاختبار الإلكتروني." },
  { id: "lkas", name: "مساعد الحفاظ على المسار", mark: "LKAS", controller: "LKAS", signal: "CAN", color: "أخضر/أبيض/كهرماني", selfTest: "حسب التجهيز", trim: "Tech package", note: "وجود الكاميرا والحزمة شرط؛ عدم ظهورها لا يعني عطلًا في فئة لا تملكها." },
  { id: "aeb", name: "الفرملة الطارئة الذاتية", mark: "AEB", controller: "SCC / AEB", signal: "CAN", color: "كهرماني", selfTest: "حسب التجهيز", trim: "إن وُجد", note: "مرتبطة بحالة الرادار والكاميرا والنظام، وليست جزءًا من أمر ABS." },
  { id: "auto-hold", name: "التثبيت التلقائي", mark: "AUTO HOLD", controller: "TCS / ABS", signal: "CAN", color: "أبيض/أخضر/كهرماني", selfTest: "حسب التجهيز", trim: "إن وُجد", note: "تتغير ألوانها بحالة التثبيت؛ لا تختبر بفرض حالة فرملة." },
  { id: "fuel", name: "انخفاض الوقود", mark: "FUEL", controller: "Fuel Sender / Micom", signal: "Direct", color: "كهرماني", selfTest: "حسب مستوى الوقود", note: "مدخل مباشر من عوامة الخزان؛ ليست لمبة CAN عامة." },
  { id: "eco", name: "وضع القيادة الاقتصادي", mark: "ECO", controller: "ECM / TCU / Drive switch", signal: "Hard-wired", color: "أخضر", selfTest: "حسب وضع القيادة", trim: "حسب التجهيز", note: "تتبع مفتاح Drive Mode ومنطق المحرك وناقل الحركة." },
  { id: "sport", name: "وضع القيادة الرياضي", mark: "SPORT", controller: "ECM / TCU / Drive switch", signal: "Hard-wired", color: "كهرماني", selfTest: "حسب وضع القيادة", trim: "حسب التجهيز", note: "يمكن فحصها باختيار SPORT من المفتاح دون أي أمر تشخيصي." },
];

export type CodingOption = {
  id: string;
  category: "الإضاءة" | "القفل" | "التنبيهات" | "لوحة العدادات";
  title: string;
  route: string;
  availability: string;
  detail: string;
};

export const codingOptions: CodingOption[] = [
  { id: "escort", category: "الإضاءة", title: "Head Lamp Escort", route: "User Setting Mode في السيارة", availability: "يتبع التجهيز", detail: "ورد ضمن أمثلة USM في دليل AD. لا يوجد في المشروع أي WriteDataByIdentifier لتغييره." },
  { id: "welcome-light", category: "الإضاءة", title: "Welcome Light", route: "USM ← BCM ← الوحدات", availability: "يتبع التجهيز", detail: "الدليل يشرح انتقال إعدادات USM إلى BCM ثم للوحدات، لا بايتات ترميز يمكن نسخها." },
  { id: "one-touch", category: "الإضاءة", title: "One Touch Turn Signal", route: "قائمة User Settings", availability: "يتبع التجهيز", detail: "يُراجع وجود الخيار على الشاشة الفعلية قبل اعتباره مدعومًا." },
  { id: "wiper-light", category: "الإضاءة", title: "Wiper / Lights Display", route: "LCD User Settings", availability: "Supervision / حسب الشاشة", detail: "خيار عرض منبثق لوضع المساحات أو الأضواء، لا تعديل لدارة الإضاءة." },
  { id: "auto-lock", category: "القفل", title: "Auto Door Lock", route: "USM إلى BCM", availability: "يتبع التجهيز", detail: "خيار مستخدم موثق كمثال؛ التطبيق لا يكتب إلى BCM ولا يرسل إطارات قفل." },
  { id: "auto-unlock", category: "القفل", title: "Auto Door Lock Deactivate", route: "USM إلى BCM", availability: "يتبع التجهيز", detail: "اسم الخيار كما ورد في الدليل؛ تسمية القائمة قد تختلف حسب السوق." },
  { id: "seat-sync", category: "القفل", title: "In/Out Seat Synchronization", route: "USM", availability: "مقاعد كهربائية فقط", detail: "لا معنى للخيار دون عتاد المقعد المناسب؛ لا يُفعّل عتاد غير موجود بالترميز." },
  { id: "welcome-sound", category: "التنبيهات", title: "Welcome Sound", route: "USM / Cluster", availability: "يتبع نوع العدادات", detail: "مثال موثق في وظائف USM، وقد يختلف بين Standard وSupervision." },
  { id: "door-warning", category: "التنبيهات", title: "Door Open Warning", route: "سلوك CLU/BCM وليس خيار كتابة", availability: "موثق كوظيفة", detail: "الدليل يصف مصدر الصوت والإشارة؛ هذا لا يثبت وجود خيار تعطيل قابل للترميز." },
  { id: "service", category: "التنبيهات", title: "Service Interval", route: "أزرار العدادات", availability: "إن ظهر في القائمة", detail: "دليل المالك يصف ضبط/إعادة الفترة من أزرار السيارة؛ لا حاجة لأمر ELM327." },
  { id: "brightness", category: "لوحة العدادات", title: "Brightness", route: " Rheostat / USM", availability: "مدعوم حسب النوع", detail: "يُضبط من مفاتيح السيارة؛ ليس Long Coding." },
  { id: "content", category: "لوحة العدادات", title: "Content Setup", route: "USM", availability: "يتبع الشاشة", detail: "تخصيص محتوى العرض من قائمة المستخدم دون تعديل firmware." },
  { id: "fuel-reset", category: "لوحة العدادات", title: "Average Fuel Consumption Auto Reset", route: "USM", availability: "يتبع التجهيز", detail: "مذكور ضمن أمثلة إعدادات AD؛ لا يتم تغييره من التطبيق." },
  { id: "variant", category: "لوحة العدادات", title: "CLU Variant Coding", route: "Hyundai GDS / أداة موثقة", availability: "بعد استبدال CLU", detail: "إجراء تعلم تجهيزات السيارة عند تبديل العدادات، وليس قائمة تخصيص يومية." },
];

export type Source = {
  id: string;
  title: string;
  publisher: string;
  kind: "مرجع خدمة" | "مصدر رسمي/حكومي" | "مصدر مورّد" | "دليل مالك";
  url: string;
  evidence: string;
  limitation: string;
};

export const sources: Source[] = [
  { id: "cluster-desc", title: "Instrument Cluster Description and Operation", publisher: "Elantra AD Service Manual mirror", kind: "مرجع خدمة", url: "https://www.helantraad.com/instrument_cluster_description_and_operation-3694.html", evidence: "C-CAN وMM-CAN وUSM ومسار BCM وCLU Variant Coding.", limitation: "مرآة ويب لدليل الورشة وليست بوابة Hyundai الرسمية؛ لا تعرض Service IDs أو Routines." },
  { id: "cluster-repair", title: "Instrument Cluster Repair procedures", publisher: "Elantra AD Service Manual mirror", kind: "مرجع خدمة", url: "https://www.helantraad.com/instrument_cluster_repair_procedures-3695.html", evidence: "جدول 30 مؤشرًا: اللون وCAN/Hard-wired والوحدة المسيطرة ونقاط الفحص.", limitation: "لا يوثق أمر Bulb Test إلكترونيًا لـCLU." },
  { id: "abs-operation", title: "ABS Description and Operation — Warning Lamp Module", publisher: "Elantra AD Service Manual mirror", kind: "مرجع خدمة", url: "https://www.helantraad.com/description_and_operation-3355.html", evidence: "ABS وEBD/Parking Brake يضيآن During diagnostic mode.", limitation: "يثبت سلوك اللمبة، لا صيغة الدخول إلى diagnostic mode ولا أن الوميض اختبار LED مستقل." },
  { id: "srs-repair", title: "Restraint General Information — Warning Lamp Activation", publisher: "Elantra AD Service Manual mirror", kind: "مرجع خدمة", url: "https://www.helantraad.com/repair_procedures-3278.html", evidence: "SRSCM يشغّل لمبة SRS نحو 6 ثوانٍ لفحص LED عند IGN ON.", limitation: "لا يوثق تشغيلها عند الطلب بواسطة ELM327." },
  { id: "car-scanner", title: "Hyundai & Kia Service functions", publisher: "Car Scanner — الموقع الرسمي للمورّد", kind: "مصدر مورّد", url: "https://www.carscanner.info/hyundai-kia-service-functions/", evidence: "الوظائف المنشورة: نزف فرامل لطرازات محددة، reset adaptations لناقل 4/6 سرعات، وصيانة تجريبية.", limitation: "لا يسرد Lamp Test لـElantra AD ولا يكشف حزم CAN أو معرفات الخدمات." },
  { id: "tsb", title: "TSB 16-AT-006 — Automatic Transaxle Shift Lever Diagnosis", publisher: "Hyundai / NHTSA", kind: "مصدر رسمي/حكومي", url: "https://static.nhtsa.gov/odi/tsbs/2016/SB-10081533-0699.pdf", evidence: "ينطبق على 2017 Elantra AD 2.0 ويذكر GDS وData Analysis وBattery Voltage on CLU.", limitation: "يثبت تشخيص CLU بـGDS، لكنه لا يوثق اختبار اللمبات أو بروتوكول الرسائل." },
  { id: "eps-recall", title: "Campaign 161 — 2017 Elantra MDPS Motor Replacement", publisher: "Hyundai / NHTSA", kind: "مصدر رسمي/حكومي", url: "https://static.nhtsa.gov/odi/rcl/2017/RCRIT-17V213-8606.pdf", evidence: "يربط لمبة EPS مباشرة بحالة MDPS ويوصي بمسح الأكواد العرضية بعد الإصلاح.", limitation: "ليست وثيقة Actuation Test ولا تبرر إضاءة EPS اصطناعيًا." },
  { id: "qrg", title: "2017 Elantra Quick Reference Guide", publisher: "Hyundai — نسخة PDF مستضافة", kind: "دليل مالك", url: "https://www.dezosmanuals.com/wp-content/uploads/2021/07/2017-Hyundai-Elantra-QRG.pdf", evidence: "أنواع Conventional/Supervision واللمبات وإعدادات المستخدم.", limitation: "دليل استخدام لا يحتوي أوامر التشخيص؛ الاستضافة طرف ثالث." },
  { id: "elm", title: "ELM327 — OBD to RS232 Interpreter", publisher: "Elm Electronics", kind: "مصدر مورّد", url: "https://www.elmelectronics.com/products/elm327/", evidence: "المحول مفسر أوامر وبروتوكولات OBD، وليس قاعدة معرفة لوحدات Hyundai.", limitation: "دعم النقل لا يمنح معرفة CAN IDs أو خدمات المُصنّع." },
];

export const findings = [
  { number: "01", question: "ما بروتوكول الاتصال مع CLU؟", verdict: "CAN موثق؛ خدمة الرسائل الخاصة غير مثبتة", body: "دليل AD يثبت اتصال العدادات مباشرة بوحدات C-CAN، ويذكر MM-CAN للمعلومات متعددة الوسائط وB-CAN في مسار إعدادات BCM. أما القول إن CLU يقبل UDS محددًا أو استخدام عنوان أو Service ID معين فغير مسنود بالمصادر المتاحة، لذلك لم يوضع أي منها في الكود." },
  { number: "02", question: "هل تدعم السيارة اختبار اللمبات إلكترونيًا؟", verdict: "الفحص الذاتي موثق؛ الاختبار عند الطلب غير مثبت", body: "ABS/EPS يضيئان نحو 3 ثوانٍ وSRS نحو 6 ثوانٍ عند IGN ON بحسب مراجع الوظائف. صفحة إصلاح CLU تسرد الإشارات والوحدات ولا تسرد Routine لاختبار اللمبات. لا يجوز الاستدلال من وجود Actuation Test في وحدات أخرى على وجوده في CLU." },
  { number: "03", question: "كيف نفسر نجاح Car Scanner مع ABS وEPS وAirbag؟", verdict: "دليل ميداني + تفسير مؤكد جزئيًا لـABS", body: "ملاحظتك تثبت أن تسلسلًا ما في ذلك التطبيق رافقه إضاءة هذه اللمبات على سيارتك، لكنه لا يكشف هل السبب جلسة تشخيص أو فحص وحدة أو Actuator Test. لدى ABS دليل نصي على الإضاءة During diagnostic mode. لا يوجد دليل مماثل كافٍ لدى EPS/SRS ولا ما يثبت أن CLU استقبل الأمر." },
  { number: "04", question: "هل يكفي ELM327 Bluetooth؟", verdict: "يكفي للنقل والفحص الذاتي، لا للمعرفة الخاصة", body: "يمكن لـELM327 نقل إطارات CAN إذا عرف التطبيق العنوان والخدمة والشروط والاستجابة. العنصر الناقص هنا هو ملف Hyundai الموثق وليس Bluetooth نفسه. لاختبار مشغّل مضمون أو Variant Coding استخدم Hyundai GDS/VCI أو أداة احترافية تعلن الوظيفة لنفس الطراز والوحدة." },
  { number: "05", question: "ما الذي يحتاجه إثبات تسلسل Car Scanner؟", verdict: "سجل زمني خام ومصدر مورّد", body: "يلزم سجل أوامر وردود ELM327 كامل منذ ATZ حتى إطفاء اللمبات، مع اسم connection profile والإصدار والوحدة المحددة، ثم مطابقته بتوثيق مورّد أو GDS. أي Reverse Engineering مستقبلي يجب أن يكون سلبيًا أولًا، على سيارة ثابتة، دون إعادة إرسال الحزم قبل فهمها وتوثيقها." },
];
