package com.elantracoder.app

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.bluetooth.BluetoothDevice
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import com.elantracoder.app.cluster.ClusterSelfCheck
import com.elantracoder.app.hyundai.HyundaiCapabilityGate
import com.elantracoder.app.hyundai.ResearchReport
import com.elantracoder.app.model.TroubleCode
import com.elantracoder.app.obd.ObdRepository
import com.elantracoder.app.ui.GaugeView
import com.elantracoder.app.ui.Palette
import com.elantracoder.app.ui.actionButton
import com.elantracoder.app.ui.card
import com.elantracoder.app.ui.dp
import com.elantracoder.app.ui.labelValue
import com.elantracoder.app.ui.text
import com.elantracoder.app.ui.verticalGap
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : Activity() {

    private lateinit var repository: ObdRepository
    private lateinit var preferences: SharedPreferences
    private lateinit var clusterStore: ClusterSelfCheck.Store
    private lateinit var content: FrameLayout
    private lateinit var navigation: LinearLayout

    private var currentScreen = "home"
    private var state = ObdRepository.State()
    private val gauges = mutableMapOf<String, GaugeView>()
    private var messageView: TextView? = null
    private var samplesView: TextView? = null
    private val devices = LinkedHashMap<String, BluetoothDevice>()
    private var deviceDialog: AlertDialog? = null
    private var pendingBond: BluetoothDevice? = null
    private var permissionAction: (() -> Unit)? = null
    private val navButtons = mutableMapOf<String, TextView>()

    private val stateListener: (ObdRepository.State) -> Unit = { next ->
        val previous = state

        val telemetryOnly =
            previous.link == ObdRepository.LinkState.LIVE &&
            next.link == ObdRepository.LinkState.LIVE &&
            previous.message == next.message &&
            previous.codes == next.codes &&
            previous.identity == next.identity &&
            previous.deviceName == next.deviceName &&
            previous.adapter == next.adapter

        val patchOnly =
            currentScreen == "home" &&
            gauges.isNotEmpty() &&
            telemetryOnly

        state = next

        when {
            patchOnly -> updateLiveViews()
            telemetryOnly -> Unit
            else -> render()
        }
    }

    private val bondReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != BluetoothDevice.ACTION_BOND_STATE_CHANGED) return

            val device: BluetoothDevice? = if (Build.VERSION.SDK_INT >= 33) {
                intent.getParcelableExtra(
                    BluetoothDevice.EXTRA_DEVICE,
                    BluetoothDevice::class.java
                )
            } else {
                @Suppress("DEPRECATION")
                intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
            }

            val pending = pendingBond ?: return
            if (device == null || device.address != pending.address) return

            when (
                intent.getIntExtra(
                    BluetoothDevice.EXTRA_BOND_STATE,
                    BluetoothDevice.ERROR
                )
            ) {
                BluetoothDevice.BOND_BONDED -> {
                    pendingBond = null
                    deviceDialog?.dismiss()
                    repository.connect(pending)
                }

                BluetoothDevice.BOND_NONE -> {
                    pendingBond = null
                    toast("لم يكتمل الاقتران. تحقق من رمز PIN لدى المحول ثم أعد المحاولة")
                }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = Palette.background
        window.navigationBarColor = Palette.background

        preferences = getSharedPreferences("settings", MODE_PRIVATE)
        clusterStore = ClusterSelfCheck.Store(this)
        repository = ObdRepository(this)

        buildShell()

        registerReceiver(
            bondReceiver,
            IntentFilter(BluetoothDevice.ACTION_BOND_STATE_CHANGED)
        )

        repository.addListener(stateListener)
    }

    private fun buildShell() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Palette.background)
            layoutDirection = View.LAYOUT_DIRECTION_RTL
        }

        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(18), dp(15), dp(18), dp(12))
        }

        header.addView(
            text(this, "ELANTRA CODER", 18f, Palette.text, true),
            LinearLayout.LayoutParams(
                0,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                1f
            )
        )

        header.addView(
            text(this, "AD / 2.0", 11f, Palette.cyan, true)
        )

        root.addView(header)

        content = FrameLayout(this)

        root.addView(
            content,
            LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                0,
                1f
            )
        )

        navigation = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(6), dp(5), dp(6), dp(5))
            setBackgroundColor(Color.rgb(8, 12, 17))
        }

        listOf(
            "home" to "الرئيسية",
            "scan" to "الفحص",
            "cluster" to "العدادات",
            "coding" to "الترميز",
            "research" to "التقرير"
        ).forEach { (id, label) ->

            val item = text(this, label, 11f, Palette.muted, true).apply {
                gravity = Gravity.CENTER
                setPadding(0, dp(12), 0, dp(12))
                setOnClickListener {
                    currentScreen = id
                    render()
                }
            }

            navButtons[id] = item

            navigation.addView(
                item,
                LinearLayout.LayoutParams(
                    0,
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    1f
                )
            )
        }

        root.addView(navigation)
        setContentView(root)
    }

    private fun screen(title: String, subtitle: String): LinearLayout {
        val scroll = ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Palette.background)
        }

        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(8), dp(16), dp(28))
        }

        column.addView(text(this, title, 26f, Palette.text, true))
        column.addView(text(this, subtitle, 13f, Palette.muted))
        column.addView(verticalGap(this, 16))

        scroll.addView(column)

        content.addView(
            scroll,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )

        return column
    }

    private fun render() {
        content.removeAllViews()
        gauges.clear()
        messageView = null
        samplesView = null

        navButtons.forEach { (id, view) ->
            view.setTextColor(
                if (id == currentScreen) Palette.cyan else Palette.muted
            )
        }

        when (currentScreen) {
            "home" -> renderHome()
            "scan" -> renderScan()
            "cluster" -> renderCluster()
            "coding" -> renderCoding()
            "research" -> renderResearch()
        }
    }

    private fun LinearLayout.addAction(
        label: String,
        enabled: Boolean = true,
        primary: Boolean = false,
        action: () -> Unit
    ) {
        val button = actionButton(
            this@MainActivity,
            label,
            enabled,
            primary,
            action
        )

        addView(
            button,
            LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                dp(49)
            ).apply {
                setMargins(0, 0, 0, dp(8))
            }
        )
    }

    private fun renderHome() {
        val page = screen("مركز القيادة", state.vehicle.title)

        val connected =
            state.link == ObdRepository.LinkState.CONNECTED ||
            state.link == ObdRepository.LinkState.LIVE

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    "حالة الاتصال",
                    12f,
                    Palette.muted,
                    true
                )
            )

            addView(
                text(
                    this@MainActivity,
                    state.deviceName,
                    17f,
                    if (connected) Palette.success else Palette.cyan,
                    true
                )
            )

            messageView = text(
                this@MainActivity,
                state.message,
                13f,
                if (state.link == ObdRepository.LinkState.ERROR) {
                    Palette.danger
                } else {
                    Palette.muted
                }
            ).also {
                addView(it)
            }

            addView(verticalGap(this@MainActivity, 12))

            addAction(
                "بحث واقتران بمحول ELM327",
                primary = !connected
            ) {
                withBluetoothPermissions {
                    showDevices(true)
                }
            }

            addAction("الأجهزة المقترنة فقط") {
                withBluetoothPermissions {
                    showDevices(false)
                }
            }

            if (
                connected ||
                state.link == ObdRepository.LinkState.CONNECTING ||
                state.link == ObdRepository.LinkState.INITIALIZING
            ) {
                addAction("فصل الاتصال") {
                    repository.disconnect()
                }
            }
        })

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    "المحول والبروتوكول",
                    15f,
                    Palette.text,
                    true
                )
            )

            addView(
                labelValue(
                    this@MainActivity,
                    "ELM327",
                    state.adapter.identity
                )
            )

            addView(
                labelValue(
                    this@MainActivity,
                    "الوصف",
                    state.adapter.description
                )
            )

            addView(
                labelValue(
                    this@MainActivity,
                    "البروتوكول الفعلي",
                    state.adapter.protocol
                )
            )

            addView(
                text(
                    this@MainActivity,
                    "لا يعني اتصال Bluetooth نجاح الاتصال بالسيارة؛ تظهر الحالة النهائية فقط بعد استجابة 0100.",
                    12f,
                    Palette.muted
                )
            )
        })

        page.addView(
            text(this, "بيانات المحرك الحية", 20f, Palette.text, true)
        )

        page.addView(
            text(
                this,
                "شرطة (—) تعني أن PID غير معلن أو لم تصل قراءة صالحة، وليست قيمة صفرية.",
                12f,
                Palette.muted
            )
        )

        page.addView(verticalGap(this, 8))

        addGaugeRow(
            page,
            "rpm" to Triple("RPM", 8000.0, "r/min"),
            "speed" to Triple("SPEED", 240.0, "km/h")
        )

        addGaugeRow(
            page,
            "coolant" to Triple("COOLANT", 140.0, "°C"),
            "voltage" to Triple("VOLTAGE", 18.0, "V")
        )

        page.addView(card(this).apply {
            samplesView = text(
                this@MainActivity,
                "العينات المحفوظة: ${state.samples} · PIDs المعلنة: ${state.supportedPids.size}",
                12f,
                Palette.muted
            ).also {
                addView(it)
            }

            addView(verticalGap(this@MainActivity, 8))

            addAction(
                if (state.link == ObdRepository.LinkState.LIVE) {
                    "البيانات الحية تعمل"
                } else {
                    "بدء البيانات الحية"
                },
                enabled = connected && state.link != ObdRepository.LinkState.LIVE,
                primary = true
            ) {
                repository.startLive(
                    preferences.getLong("poll_interval", 650L)
                )
            }

            addAction(
                "إيقاف القراءة مع إبقاء الاتصال",
                enabled = state.link == ObdRepository.LinkState.LIVE
            ) {
                repository.stopLive()
            }

            addAction(
                "تصدير الجلسة CSV",
                enabled = state.samples > 0
            ) {
                exportCsv()
            }

            addAction(
                "حذف عينات الجلسة",
                enabled = state.samples > 0
            ) {
                repository.clearSession()
            }

            addAction(
                "فترة القراءة: ${preferences.getLong("poll_interval", 650L)} ms"
            ) {
                choosePollingInterval()
            }
        })

        updateLiveViews()
    }

    private fun addGaugeRow(
        page: LinearLayout,
        first: Pair<String, Triple<String, Double, String>>,
        second: Pair<String, Triple<String, Double, String>>
    ) {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
        }

        listOf(first, second).forEach { (id, config) ->
            val gauge = GaugeView(this).apply {
                configure(config.first, config.second, config.third)
            }

            gauges[id] = gauge

            // تم إصلاح خطأ dp هنا:
            // نحدد MainActivity صراحةً بدل الاعتماد على مستقبل apply.
            val params = LinearLayout.LayoutParams(
                0,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                1f
            ).apply {
                setMargins(
                    this@MainActivity.dp(3),
                    0,
                    this@MainActivity.dp(3),
                    this@MainActivity.dp(4)
                )
            }

            row.addView(gauge, params)
        }

        page.addView(row)
    }

    private fun updateLiveViews() {
        gauges["rpm"]?.update(state.live.rpm)
        gauges["speed"]?.update(state.live.speedKph?.toDouble())
        gauges["coolant"]?.update(state.live.coolantC?.toDouble())
        gauges["voltage"]?.update(
            state.live.controlModuleVoltage ?: state.live.adapterVoltage
        )

        messageView?.text = state.message

        samplesView?.text =
            "العينات المحفوظة: ${state.samples} · PIDs المعلنة: ${state.supportedPids.size}"
    }

    private fun renderScan() {
        val connected =
            state.link == ObdRepository.LinkState.CONNECTED ||
            state.link == ObdRepository.LinkState.LIVE

        val page = screen(
            "الفحص التشخيصي",
            "OBD-II / EOBD لمجموعة الحركة فقط — لا يوجد ادعاء بفحص وحدات Hyundai الأخرى"
        )

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    state.message,
                    13f,
                    if (state.link == ObdRepository.LinkState.ERROR) {
                        Palette.danger
                    } else {
                        Palette.muted
                    }
                )
            )

            addView(verticalGap(this@MainActivity, 10))

            addAction(
                "قراءة Stored + Pending DTC",
                enabled = connected,
                primary = true
            ) {
                repository.readDtc()
            }

            addAction(
                "مسح أكواد الانبعاثات بعد الإصلاح",
                enabled = connected
            ) {
                confirmClear()
            }

            addView(
                text(
                    this@MainActivity,
                    "Mode 04 يمسح الأعطال وfreeze frame وreadiness الخاصة بالانبعاثات. لا يمسح ABS أو SRS أو EPS أو CLU.",
                    12f,
                    Palette.warning
                )
            )
        })

        page.addView(
            text(
                this,
                "النتائج (${state.codes.size})",
                19f,
                Palette.text,
                true
            )
        )

        if (state.codes.isEmpty()) {
            page.addView(card(this).apply {
                addView(
                    text(
                        this@MainActivity,
                        "لا توجد نتائج معروضة. اضغط قراءة DTC؛ غياب الأكواد هنا لا يثبت خلو بقية الوحدات من الأعطال.",
                        13f,
                        Palette.muted
                    )
                )
            })
        } else {
            state.codes.forEach { trouble ->
                page.addView(card(this).apply {
                    addView(
                        text(
                            this@MainActivity,
                            trouble.code,
                            22f,
                            Palette.cyan,
                            true
                        )
                    )

                    addView(
                        text(
                            this@MainActivity,
                            if (trouble.kind == TroubleCode.Kind.STORED) {
                                "مخزن · مجموعة الحركة"
                            } else {
                                "معلق · مجموعة الحركة"
                            },
                            12f,
                            Palette.muted
                        )
                    )
                })
            }
        }

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    "معلومات الوحدة المقروءة",
                    17f,
                    Palette.text,
                    true
                )
            )

            addView(
                labelValue(
                    this@MainActivity,
                    "VIN — Mode 09",
                    state.identity.vin ?: "غير مقروء / غير مدعوم"
                )
            )

            addView(
                labelValue(
                    this@MainActivity,
                    "Calibration ID",
                    state.identity.calibrationId ?: "غير مقروء / غير مدعوم"
                )
            )

            addView(
                labelValue(
                    this@MainActivity,
                    "ECU name",
                    state.identity.ecuName ?: "غير مقروء / غير مدعوم"
                )
            )

            addView(
                text(
                    this@MainActivity,
                    "ECM/PCM: تم التحقق من استجابته. ABS / SRSCM / MDPS / BCM / CLU: لم يتم فحصها؛ تحتاج ملف Hyundai موثقًا أو GDS/أداة احترافية.",
                    12f,
                    Palette.warning
                )
            )
        })
    }

    private fun confirmClear() {
        AlertDialog.Builder(this)
            .setTitle("تأكيد مسح أكواد الانبعاثات")
            .setMessage(
                "هل تم إصلاح سبب العطل وحفظ الأكواد؟ سيؤدي Mode 04 إلى تصفير freeze frame وreadiness، وقد يلزم إكمال دورة قيادة قبل فحص الانبعاثات. لن يمسح هذا الإجراء وحدات ABS/SRS/EPS/CLU."
            )
            .setNegativeButton("إلغاء", null)
            .setPositiveButton("نعم، نفّذ Mode 04") { _, _ ->
                repository.clearDtcAfterUserConfirmation()
            }
            .show()
    }

    private fun renderCluster() {
        val page = screen(
            "Instrument Cluster Test",
            "فحص ذاتي سلبي موثق + مصفوفة أدلة. لا يرسل هذا القسم أي أمر للسيارة"
        )

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    "الاختبار الإلكتروني المباشر: محظور",
                    18f,
                    Palette.warning,
                    true
                )
            )

            addView(
                text(
                    this@MainActivity,
                    ResearchReport.conclusion,
                    13f,
                    Palette.muted
                )
            )
        })

        listOf(
            Triple(
                "ABS",
                "HECU / ABS",
                "الدليل يذكر إضاءتها أثناء diagnostic mode؛ هذا ليس أمر bulb test موثقًا."
            ),
            Triple(
                "EPS",
                "MDPS",
                "وحدة مستقلة عبر C-CAN؛ ملاحظة المستخدم لا تحدد Service أو Routine."
            ),
            Triple(
                "Airbag",
                "SRSCM",
                "فحص 6 ثوانٍ موثق؛ لا يجوز استخدام Variant Coding أو أوامر SRS لإضاءتها."
            )
        ).forEach { (lamp, unit, reason) ->
            page.addView(card(this).apply {
                addView(
                    text(
                        this@MainActivity,
                        "$lamp · $unit",
                        16f,
                        Palette.text,
                        true
                    )
                )

                addView(
                    text(
                        this@MainActivity,
                        reason,
                        12f,
                        Palette.muted
                    )
                )

                addAction(
                    "لا يوجد أمر موثق — التنفيذ غير متاح",
                    enabled = false
                ) {}
            })
        }

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    "فحص IGN ON الآمن",
                    18f,
                    Palette.success,
                    true
                )
            )

            addView(
                text(
                    this@MainActivity,
                    "أوقف السيارة، P، فرامل الوقوف، محرك OFF. انتقل إلى IGN ON دون تشغيل المحرك وراقب العدادات: ABS/EPS نحو 3 ثوانٍ وSRS نحو 6 ثوانٍ. سجّل ما رأيته فقط. لا تُجبِر المحرك على الدوران ولا تفصل وصلات SRS.",
                    13f,
                    Palette.text
                )
            )

            addView(verticalGap(this@MainActivity, 8))

            addAction("تصدير/مشاركة تقرير الملاحظات") {
                shareClusterReport()
            }

            addAction("تصفير الملاحظات") {
                clusterStore.reset()
                render()
            }
        })

        ClusterSelfCheck.lamps.forEach { lamp ->
            val observation = clusterStore.get(lamp.id)

            page.addView(card(this).apply {
                addView(
                    text(
                        this@MainActivity,
                        lamp.title,
                        17f,
                        Palette.text,
                        true
                    )
                )

                addView(
                    text(
                        this@MainActivity,
                        "${lamp.controller} · ${lamp.seconds}",
                        12f,
                        Palette.muted
                    )
                )

                addAction(
                    "الملاحظة: ${observation.name} — اضغط للتغيير",
                    primary = observation == ClusterSelfCheck.Observation.SEEN
                ) {
                    val values = ClusterSelfCheck.Observation.values()

                    clusterStore.set(
                        lamp.id,
                        values[(observation.ordinal + 1) % values.size]
                    )

                    render()
                }
            })
        }
    }

    private fun renderCoding() {
        val page = screen(
            "CODING",
            "كتالوج قدرات لا أوامر عشوائية — الكتابة المحسّنة غير متاحة دون ملف موثق ومطابق للوحدة"
        )

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    "سياسة عدم الادعاء",
                    18f,
                    Palette.warning,
                    true
                )
            )

            addView(
                text(
                    this@MainActivity,
                    "إعدادات USM التالية أمثلة وردت في دليل AD، وليست تأكيدًا بوجودها في فئة سيارتك. الخيار الفعلي يُضبط من قائمة العدادات إن ظهر. CLU Variant Coding إجراء وحدات بديلة ويحتاج GDS أو تعريفًا موثقًا.",
                    13f,
                    Palette.muted
                )
            )
        })

        HyundaiCapabilityGate.codingCatalog.forEach { capability ->
            page.addView(card(this).apply {
                addView(
                    text(
                        this@MainActivity,
                        capability.title,
                        17f,
                        Palette.text,
                        true
                    )
                )

                addView(
                    text(
                        this@MainActivity,
                        capability.support.name,
                        11f,
                        if (
                            capability.support ==
                            HyundaiCapabilityGate.Support.VEHICLE_USM_ONLY
                        ) {
                            Palette.success
                        } else {
                            Palette.warning
                        },
                        true
                    )
                )

                addView(
                    text(
                        this@MainActivity,
                        capability.explanation,
                        13f,
                        Palette.muted
                    )
                )

                addAction(
                    if (
                        capability.support ==
                        HyundaiCapabilityGate.Support.VEHICLE_USM_ONLY
                    ) {
                        "مسار التعديل: قائمة السيارة USM"
                    } else {
                        "كتابة ELM327 غير متاحة"
                    },
                    enabled = false
                ) {}
            })
        }
    }

    private fun renderResearch() {
        val page = screen(
            "التقرير والمصادر",
            "نتيجة البحث كاملة، بما فيها حدود الدليل وما لم يمكن إثباته"
        )

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    ResearchReport.conclusion,
                    14f,
                    Palette.warning,
                    true
                )
            )
        })

        ResearchReport.findings.forEach { finding ->
            page.addView(card(this).apply {
                addView(
                    text(
                        this@MainActivity,
                        finding.title,
                        17f,
                        Palette.cyan,
                        true
                    )
                )

                addView(
                    text(
                        this@MainActivity,
                        finding.body,
                        13f,
                        Palette.text
                    )
                )
            })
        }

        page.addView(
            text(
                this,
                "المصادر القابلة للفتح",
                20f,
                Palette.text,
                true
            )
        )

        ResearchReport.sources.forEachIndexed { index, source ->
            page.addView(card(this).apply {
                addView(
                    text(
                        this@MainActivity,
                        "${index + 1}. ${source.title}",
                        14f,
                        Palette.cyan,
                        true
                    )
                )

                addView(
                    text(
                        this@MainActivity,
                        source.supports,
                        12f,
                        Palette.muted
                    )
                )

                addAction("فتح المصدر") {
                    runCatching {
                        startActivity(
                            Intent(
                                Intent.ACTION_VIEW,
                                Uri.parse(source.url)
                            )
                        )
                    }.onFailure {
                        toast("لا يوجد متصفح متاح لفتح المصدر")
                    }
                }
            })
        }

        page.addView(card(this).apply {
            addView(
                text(
                    this@MainActivity,
                    "لبناء APK",
                    17f,
                    Palette.text,
                    true
                )
            )

            addView(
                text(
                    this@MainActivity,
                    "افتح مجلد android في Android Studio مع JDK 17، ثم Build > Build APK(s). الملف الناتج: app/build/outputs/apk/debug/app-debug.apk. لا توجد نسخة APK موقعة مضمنة في الكود المصدري.",
                    13f,
                    Palette.muted
                )
            )

            addAction("فتح إعدادات التطبيق والأذونات") {
                startActivity(
                    Intent(
                        Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:$packageName")
                    )
                )
            }
        })
    }

    private fun withBluetoothPermissions(action: () -> Unit) {
        if (repository.discovery().adapter == null) {
            return toast("Bluetooth غير متاح على هذا الجهاز")
        }

        if (repository.discovery().adapter?.isEnabled == false) {
            return toast("فعّل Bluetooth أولًا ثم أعد المحاولة")
        }

        val permissions = if (Build.VERSION.SDK_INT >= 31) {
            arrayOf(
                Manifest.permission.BLUETOOTH_SCAN,
                Manifest.permission.BLUETOOTH_CONNECT
            )
        } else {
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION)
        }

        val missing = permissions.filter {
            checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED
        }

        if (missing.isEmpty()) {
            action()
        } else {
            permissionAction = action
            requestPermissions(
                missing.toTypedArray(),
                REQUEST_BLUETOOTH
            )
        }
    }

    private fun showDevices(scan: Boolean) {
        devices.clear()

        runCatching {
            repository.discovery().bondedDevices().forEach {
                devices[it.address] = it
            }
        }.onFailure {
            toast(it.message ?: "تعذر قراءة الأجهزة المقترنة")
        }

        val list = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(8), dp(16), dp(16))
        }

        val scroll = ScrollView(this).apply {
            addView(list)
        }

        fun refresh() {
            list.removeAllViews()

            if (devices.isEmpty()) {
                list.addView(
                    text(
                        this@MainActivity,
                        "لا توجد أجهزة بعد. وصّل محول OBD2 وشغّل IGN ON.",
                        13f,
                        Palette.muted
                    )
                )
            }

            devices.values.forEach { device ->
                val bond = try {
                    device.bondState == BluetoothDevice.BOND_BONDED
                } catch (_: SecurityException) {
                    false
                }

                val name = try {
                    "${device.name ?: "OBD2"}\n${device.address} · ${
                        if (bond) "مقترن" else "يحتاج اقتران"
                    }"
                } catch (_: SecurityException) {
                    device.address
                }

                val button = actionButton(this@MainActivity, name) {
                    if (bond) {
                        deviceDialog?.dismiss()

                        preferences.edit()
                            .putString("last_device", device.address)
                            .apply()

                        repository.connect(device)
                    } else {
                        pendingBond = device

                        try {
                            if (device.createBond()) {
                                toast(
                                    "أكمل الاقتران من إشعار النظام؛ سيبدأ الاتصال بعد نجاحه"
                                )
                            } else {
                                toast(
                                    "تعذر بدء الاقتران؛ اقترن بالمحول من إعدادات Bluetooth ثم أعد المحاولة"
                                )
                            }
                        } catch (error: SecurityException) {
                            toast("إذن Bluetooth Connect مطلوب للاقتران")
                        }
                    }
                }

                // تم إصلاح خطأ dp هنا أيضًا.
                val params = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                ).apply {
                    setMargins(
                        0,
                        0,
                        0,
                        this@MainActivity.dp(8)
                    )
                }

                list.addView(button, params)
            }
        }

        refresh()

        deviceDialog = AlertDialog.Builder(this)
            .setTitle(
                if (scan) {
                    "محولات Bluetooth Classic"
                } else {
                    "الأجهزة المقترنة"
                }
            )
            .setView(scroll)
            .setNegativeButton("إغلاق") { _, _ ->
                repository.discovery().stopDiscovery()
            }
            .create()

        deviceDialog?.show()

        if (scan) {
            try {
                repository.discovery().startDiscovery(
                    onDevice = { device ->
                        runOnUiThread {
                            devices[device.address] = device
                            refresh()
                        }
                    },
                    onFinished = {
                        runOnUiThread {
                            toast("انتهى البحث · ${devices.size} جهاز")
                        }
                    }
                )
            } catch (error: Exception) {
                toast(error.message ?: "فشل البحث")
            }
        }
    }

    private fun choosePollingInterval() {
        val values = longArrayOf(400, 650, 1000, 2000)

        AlertDialog.Builder(this)
            .setTitle("فترة قراءة PIDs")
            .setItems(values.map { "$it ms" }.toTypedArray()) { _, index ->
                preferences.edit()
                    .putLong("poll_interval", values[index])
                    .apply()

                toast("سيُستخدم الإعداد عند بدء القراءة التالية")
                render()
            }
            .show()
    }

    private fun exportCsv() {
        val stamp = SimpleDateFormat(
            "yyyyMMdd-HHmmss",
            Locale.US
        ).format(Date())

        startActivityForResult(
            Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                addCategory(Intent.CATEGORY_OPENABLE)
                type = "text/csv"
                putExtra(
                    Intent.EXTRA_TITLE,
                    "elantra-session-$stamp.csv"
                )
            },
            REQUEST_CSV
        )
    }

    private fun shareClusterReport() {
        startActivity(
            Intent.createChooser(
                Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(
                        Intent.EXTRA_SUBJECT,
                        "ELANTRA CODER cluster observation"
                    )
                    putExtra(
                        Intent.EXTRA_TEXT,
                        clusterStore.report()
                    )
                },
                "مشاركة تقرير الملاحظات"
            )
        )
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(
            requestCode,
            permissions,
            grantResults
        )

        if (requestCode != REQUEST_BLUETOOTH) return

        if (
            grantResults.isNotEmpty() &&
            grantResults.all { it == PackageManager.PERMISSION_GRANTED }
        ) {
            permissionAction?.invoke()
        } else {
            toast(
                "الاتصال يحتاج Nearby devices في Android 12+ أو الموقع للبحث في الإصدارات الأقدم"
            )
        }

        permissionAction = null
    }

    @Deprecated("Android platform API; no AndroidX dependency in this build")
    override fun onActivityResult(
        requestCode: Int,
        resultCode: Int,
        data: Intent?
    ) {
        super.onActivityResult(requestCode, resultCode, data)

        if (requestCode == REQUEST_CSV && resultCode == RESULT_OK) {
            val uri = data?.data ?: return

            try {
                contentResolver.openOutputStream(uri, "wt")
                    ?.bufferedWriter()
                    ?.use {
                        it.write(repository.sessionCsv())
                    }
                    ?: throw IllegalStateException("تعذر فتح الملف")

                toast("تم تصدير قراءات الجلسة الفعلية بصيغة CSV")
            } catch (error: Exception) {
                toast("فشل التصدير: ${error.message}")
            }
        }
    }

    private fun toast(message: String) {
        Toast.makeText(
            this,
            message,
            Toast.LENGTH_LONG
        ).show()
    }

    override fun onDestroy() {
        repository.removeListener(stateListener)
        repository.close()

        try {
            unregisterReceiver(bondReceiver)
        } catch (_: IllegalArgumentException) {
        }

        super.onDestroy()
    }

    companion object {
        private const val REQUEST_BLUETOOTH = 21
        private const val REQUEST_CSV = 44
    }
}
