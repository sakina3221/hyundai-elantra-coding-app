# ELANTRA CODER — Native Android

تطبيق Kotlin مخصص لـ **Hyundai Elantra AD 2017 · 2.0L · 6AT · FWD** ومحولات **ELM327 Bluetooth Classic / SPP**. لا يستخدم WebView ولا يحتوي بيانات سيارة تجريبية.

## ما تم تنفيذه

- بحث Bluetooth واقتران النظام واتصال RFCOMM، مع أذونات Android 12+ والإصدارات الأقدم.
- فصل حالة الهاتف↔المحول عن حالة المحول↔السيارة؛ لا يظهر نجاح OBD قبل استجابة `0100`.
- قراءة خرائط `0100/0120/0140/0160` ثم طلب PIDs المعلنة فقط.
- RPM والسرعة وحرارة سائل التبريد وجهد وحدة المحرك `0142` أو جهد المحول `ATRV`، وحمولة المحرك والخانق وحرارة الهواء.
- Stored/Pending DTC باستخدام Mode 03/07 لمجموعة الحركة فقط.
- Mode 04 بعد تأكيد صريح، مع تحذير من مسح freeze frame وreadiness.
- VIN/Calibration ID/ECU Name بعد قراءة دعم Mode 09.
- تسجيل قراءات الجلسة الحقيقية وتصدير CSV بتاريخ UTC.
- قسم Instrument Cluster: فحص IGN ON سلبي، ملاحظات محفوظة، ومشاركة تقرير.
- كتالوج USM/CODING وتقرير المصادر. لا يوجد إرسال لأوامر BCM/CLU/ABS/SRS/MDPS.

## ما هو مقفل ولماذا

لا يتضمن المشروع `DiagnosticSessionControl` أو `InputOutputControlByIdentifier` أو `RoutineControl` أو `WriteDataByIdentifier` خاصًا بـHyundai، ولا CAN IDs أو SecurityAccess. المصادر التي تمت مراجعتها لا توثق اختبار Indicator Lamp Test إلكترونيًا لـElantra AD 2017. دليل ABS يذكر إضاءة ABS/EBD أثناء **diagnostic mode**؛ وهذا لا يكشف تسلسل الأوامر ولا يثبت أن CLU هدفها. تجربة Car Scanner مع ABS/EPS/Airbag مسجلة كدليل ميداني، لا كمواصفة.

الفحص الذاتي لا يحتاج جهازًا إضافيًا. أي Actuation Test أو Variant Coding موثق يحتاج Hyundai GDS/VCI أو أداة احترافية تعلن دعم الوظيفة نفسها لهذا الطراز والوحدة. ELM327 يمكنه نقل الرسائل لكنه لا يوفر معرفة Hyundai الناقصة.

## بناء Debug APK

المتطلبات: Android Studio حديث، **JDK 17**، و **Android SDK 35**.

1. افتح مجلد `android/` في Android Studio وانتظر Gradle Sync.
2. اختر **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
3. الملف الناتج:
   `app/build/outputs/apk/debug/app-debug.apk`

أو من الطرفية داخل هذا المجلد:

```sh
chmod +x gradlew
./gradlew :app:assembleDebug
```

`gradlew` يجلب Gradle wrapper JAR الرسمي مرة واحدة إن لم يكن موجودًا. يمكن لـAndroid Studio إعادة توليد wrapper القياسي أيضًا.

## بناء APK عبر GitHub Actions (بديل دون SDK محلي)

المشروع يتضمن `.github/workflows/android-apk.yml`. بعد رفع المستودع إلى GitHub:

1. افتح **Actions → Build ELANTRA CODER APK → Run workflow**.
2. يثبّت Runner السحابي JDK 17 وAndroid SDK، ثم يشغّل اختبارات المحلل و`assembleDebug`.
3. عند نجاح المهمة نزّل Artifact باسم **ELANTRA-CODER-debug-apk**؛ بداخله `app-debug.apk` الناتج فعليًا من Gradle.
4. لا يوجد Artifact مرفق أو ادعاء بأن الـWorkflow نُفّذ في بيئة العرض الحالية.

## التثبيت

انسخ APK إلى الهاتف، افتحه، واسمح لمصدر التثبيت عند طلب **Install unknown apps**. أو بعد تفعيل ADB:

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

اختلاف توقيع النسخة الجديدة عن المثبتة يتطلب إلغاء القديمة ويمحو بياناتها. نسخة Release للنشر تنشأ من **Build → Generate Signed App Bundle / APK → APK** باستخدام keystore خاص لا يُرفع إلى Git.

## الأذونات والتشغيل

- Android 12+: امنح **Nearby devices** للبحث والاتصال.
- Android 11 وأقدم: امنح الموقع أثناء الاستخدام للبحث.
- استخدم Classic SPP، وليس محول BLE فقط. وصّله بمقبس OBD-II واجعل IGN ON.
- اختر المحول، أكمل الاقتران إن طُلب، ثم راقب مراحل RFCOMM وتهيئة ELM واستجابة OBD.
- احفظ الأكواد وأصلح السبب قبل Clear DTC.

## اختبارات المحلل

```sh
./gradlew :app:testDebugUnitTest
```

توجد اختبارات لفك RPM، bit-mask للدعم، DTC، `NO DATA`، والقيم غير الصالحة ودعم Mode 09.

## المصادر الأساسية

- Cluster description: https://www.helantraad.com/instrument_cluster_description_and_operation-3694.html
- Cluster warning-lamp ownership table: https://www.helantraad.com/instrument_cluster_repair_procedures-3695.html
- ABS warning lamp during diagnostic mode: https://www.helantraad.com/description_and_operation-3355.html
- SRS IGN-ON lamp check: https://www.helantraad.com/repair_procedures-3278.html
- Car Scanner official Hyundai/Kia service list: https://www.carscanner.info/hyundai-kia-service-functions/
- Hyundai TSB hosted by NHTSA: https://static.nhtsa.gov/odi/tsbs/2016/SB-10081533-0699.pdf

روابط helantraad مرآة لدليل الورشة وليست بوابة Hyundai الرسمية؛ لذلك يذكر التقرير حدود كل مصدر ولا يستخرج منها خدمات غير منشورة.
