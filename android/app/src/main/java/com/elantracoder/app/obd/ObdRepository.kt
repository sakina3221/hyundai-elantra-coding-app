package com.elantracoder.app.obd

import android.bluetooth.BluetoothDevice
import android.content.Context
import android.os.Handler
import android.os.Looper
import com.elantracoder.app.bluetooth.BluetoothClassicTransport
import com.elantracoder.app.model.AdapterInfo
import com.elantracoder.app.model.EcuIdentity
import com.elantracoder.app.model.LiveSnapshot
import com.elantracoder.app.model.TroubleCode
import com.elantracoder.app.model.VehicleProfile
import com.elantracoder.app.util.CsvSessionLogger
import java.io.Closeable
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.Executors

class ObdRepository(context: Context) : Closeable {
    enum class LinkState { DISCONNECTED, CONNECTING, INITIALIZING, CONNECTED, LIVE, ERROR }

    data class State(
        val link: LinkState = LinkState.DISCONNECTED,
        val deviceName: String = "لم يُحدد محول",
        val vehicle: VehicleProfile = VehicleProfile(),
        val adapter: AdapterInfo = AdapterInfo(),
        val live: LiveSnapshot = LiveSnapshot(timestamp = 0L),
        val supportedPids: Set<Int> = emptySet(),
        val codes: List<TroubleCode> = emptyList(),
        val identity: EcuIdentity = EcuIdentity(),
        val message: String = "اختر محول ELM327 Bluetooth Classic للبدء",
        val samples: Int = 0,
    )

    private val worker = Executors.newSingleThreadExecutor { Thread(it, "diagnostics-worker") }
    private val liveWorker = Executors.newSingleThreadExecutor { Thread(it, "live-pid-worker") }
    private val main = Handler(Looper.getMainLooper())
    private val transport = BluetoothClassicTransport(context.applicationContext)
    private val listeners = CopyOnWriteArrayList<(State) -> Unit>()
    private val logger = CsvSessionLogger()
    @Volatile private var client: Elm327Client? = null
    @Volatile private var liveRequested = false
    @Volatile private var polling = false
    @Volatile private var closed = false
    @Volatile var state = State()
        private set

    fun addListener(listener: (State) -> Unit) {
        listeners += listener
        listener(state)
    }
    fun removeListener(listener: (State) -> Unit) { listeners -= listener }
    private fun emit(update: State.() -> State) {
        state = state.update()
        val snapshot = state
        main.post { listeners.forEach { it(snapshot) } }
    }

    fun discovery(): BluetoothClassicTransport = transport

    fun connect(device: BluetoothDevice) {
        if (closed) return
        liveRequested = false
        emit { copy(link = LinkState.CONNECTING, deviceName = safeName(device), message = "جارٍ فتح Bluetooth Classic RFCOMM…") }
        worker.execute {
            closeClient()
            try {
                val link = transport.connect(device)
                emit { copy(link = LinkState.INITIALIZING, message = "تم الاتصال بالمحول؛ جارٍ التحقق من ELM327 وOBD-II…") }
                val newClient = Elm327Client(link)
                client = newClient
                val adapter = newClient.initialize()
                emit { copy(adapter = adapter, message = "جارٍ قراءة PIDs المدعومة فعليًا…") }
                val supported = newClient.readSupportedPids()
                val identity = newClient.readIdentity()
                emit {
                    copy(link = LinkState.CONNECTED, adapter = adapter, supportedPids = supported,
                        identity = identity, message = "متصل بوحدة المحرك عبر OBD-II القياسي · ${supported.size} PID معلن")
                }
            } catch (error: Exception) {
                closeClient()
                emit { copy(link = LinkState.ERROR, message = error.message ?: "فشل الاتصال دون تفاصيل") }
            }
        }
    }

    private fun safeName(device: BluetoothDevice): String = try {
        "${device.name ?: "OBD2"} · ${device.address}"
    } catch (_: SecurityException) { device.address }

    fun startLive(intervalMs: Long = 650L) {
        if (client == null || polling || closed) return
        liveRequested = true
        polling = true
        emit { copy(link = LinkState.LIVE, message = "قراءة PIDs التي أعلنت وحدة المحرك دعمها فقط") }
        liveWorker.execute {
            try {
                while (liveRequested && client != null && !closed) {
                    val current = client ?: break
                    val next = current.readLive(state.supportedPids, state.live)
                    logger.record(next)
                    emit { copy(live = next, samples = logger.count()) }
                    Thread.sleep(intervalMs.coerceIn(350L, 5000L))
                }
                if (!closed && client != null && state.link == LinkState.LIVE) {
                    emit { copy(link = LinkState.CONNECTED, message = "توقفت القراءة الحية؛ الاتصال ما زال قائمًا") }
                }
            } catch (error: Exception) {
                if (liveRequested && !closed && client != null) {
                    liveRequested = false
                    emit { copy(link = LinkState.ERROR, message = "توقفت البيانات الحية: ${error.message}") }
                }
            } finally {
                polling = false
            }
        }
    }

    fun stopLive() { liveRequested = false }

    fun readDtc() {
        val current = client ?: return emit { copy(link = LinkState.ERROR, message = "اتصل بالسيارة قبل قراءة الأعطال") }
        emit { copy(message = "جارٍ قراءة أكواد الانبعاثات المخزنة والمعلقة من مجموعة الحركة…") }
        worker.execute {
            try {
                val codes = current.readStoredDtc() + current.readPendingDtc()
                emit { copy(codes = codes, message = if (codes.isEmpty()) "لم تُرجع مجموعة الحركة أكوادًا؛ هذا لا يثبت سلامة ABS/SRS/CLU" else "تم قراءة ${codes.size} كود من مجموعة الحركة") }
            } catch (error: Exception) {
                liveRequested = false
                emit { copy(link = LinkState.ERROR, message = "فشل قراءة DTC: ${error.message}") }
            }
        }
    }

    fun clearDtcAfterUserConfirmation() {
        val current = client ?: return emit { copy(link = LinkState.ERROR, message = "اتصل بالسيارة أولًا") }
        emit { copy(message = "جارٍ طلب Mode 04 لمسح أكواد الانبعاثات فقط…") }
        worker.execute {
            try {
                current.clearEmissionsDtc()
                emit { copy(codes = emptyList(), message = "أكدت الوحدة المسح. تم أيضًا تصفير readiness؛ أعد الفحص بعد إصلاح السبب ودورة قيادة مناسبة") }
            } catch (error: Exception) {
                emit { copy(link = LinkState.ERROR, message = "لم يتم مسح الأعطال: ${error.message}") }
            }
        }
    }

    fun disconnect() {
        liveRequested = false
        worker.execute {
            closeClient()
            if (!closed) emit {
                copy(link = LinkState.DISCONNECTED, deviceName = "لم يُحدد محول", adapter = AdapterInfo(),
                    live = LiveSnapshot(timestamp = 0L), supportedPids = emptySet(), codes = emptyList(),
                    identity = EcuIdentity(), samples = logger.count(), message = "تم فصل الاتصال بأمان")
            }
        }
    }

    private fun closeClient() {
        try { client?.close() } catch (_: Exception) { }
        client = null
    }

    fun sessionCsv(): String = logger.csv()
    fun clearSession() { logger.clear(); emit { copy(samples = 0) } }

    override fun close() {
        closed = true
        liveRequested = false
        closeClient()
        transport.close()
        worker.shutdownNow()
        liveWorker.shutdownNow()
    }
}
