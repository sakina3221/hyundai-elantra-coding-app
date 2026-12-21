package com.elantracoder.app.bluetooth

import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothSocket
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import java.io.ByteArrayOutputStream
import java.io.Closeable
import java.io.IOException
import java.util.UUID

interface ElmLink : Closeable {
    fun send(text: String)
    fun readUntilPrompt(): String
}

class BluetoothClassicTransport(private val context: Context) : Closeable {
    private val manager = context.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
    val adapter: BluetoothAdapter? get() = manager.adapter
    private var receiver: BroadcastReceiver? = null

    fun bondedDevices(): List<BluetoothDevice> = try {
        adapter?.bondedDevices?.sortedBy { it.name ?: it.address } ?: emptyList()
    } catch (error: SecurityException) {
        throw IOException("إذن Nearby devices / Bluetooth Connect غير ممنوح", error)
    }

    fun startDiscovery(onDevice: (BluetoothDevice) -> Unit, onFinished: () -> Unit) {
        stopDiscovery()
        val currentAdapter = adapter ?: throw IOException("هذا الهاتف لا يوفر Bluetooth")
        val filter = IntentFilter().apply {
            addAction(BluetoothDevice.ACTION_FOUND)
            addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED)
        }
        val newReceiver = object : BroadcastReceiver() {
            override fun onReceive(c: Context?, intent: Intent?) {
                when (intent?.action) {
                    BluetoothDevice.ACTION_FOUND -> {
                        val device: BluetoothDevice? = if (Build.VERSION.SDK_INT >= 33) {
                            intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
                        } else {
                            @Suppress("DEPRECATION")
                            intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
                        }
                        device?.let(onDevice)
                    }
                    BluetoothAdapter.ACTION_DISCOVERY_FINISHED -> onFinished()
                }
            }
        }
        receiver = newReceiver
        if (Build.VERSION.SDK_INT >= 33) {
            context.registerReceiver(newReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            context.registerReceiver(newReceiver, filter)
        }
        try {
            if (!currentAdapter.startDiscovery()) {
                stopDiscovery()
                throw IOException("تعذر بدء البحث؛ تأكد من تفعيل Bluetooth والأذونات")
            }
        } catch (error: SecurityException) {
            stopDiscovery()
            throw IOException("إذن Bluetooth Scan / الموقع غير ممنوح", error)
        }
    }

    fun stopDiscovery() {
        try { adapter?.cancelDiscovery() } catch (_: SecurityException) { }
        receiver?.let {
            try { context.unregisterReceiver(it) } catch (_: IllegalArgumentException) { }
        }
        receiver = null
    }

    fun connect(device: BluetoothDevice): ElmLink {
        try { adapter?.cancelDiscovery() } catch (_: SecurityException) { }
        stopDiscovery()
        return try {
            val socket = device.createRfcommSocketToServiceRecord(SPP_UUID)
            try {
                socket.connect() // Blocking call: invoke from the repository worker.
                SocketElmLink(socket)
            } catch (error: Throwable) {
                try { socket.close() } catch (_: IOException) { }
                throw error
            }
        } catch (error: SecurityException) {
            throw IOException("إذن Bluetooth Connect غير ممنوح", error)
        } catch (error: IOException) {
            throw IOException("فشل RFCOMM. قرّب المحول، أكمل الاقتران، وتأكد أنه Bluetooth Classic SPP وليس BLE فقط.", error)
        }
    }

    override fun close() = stopDiscovery()

    private class SocketElmLink(private val socket: BluetoothSocket) : ElmLink {
        private val input = socket.inputStream
        private val output = socket.outputStream

        @Synchronized
        override fun send(text: String) {
            output.write((text.trim() + "\r").toByteArray(Charsets.US_ASCII))
            output.flush()
        }

        override fun readUntilPrompt(): String {
            val buffer = ByteArrayOutputStream()
            while (buffer.size() < 131072) {
                val value = input.read()
                if (value < 0) throw IOException("انقطع اتصال المحول أثناء القراءة")
                if (value == '>'.code) return buffer.toString("US-ASCII")
                buffer.write(value)
            }
            throw IOException("استجابة ELM327 تجاوزت الحد الآمن")
        }

        override fun close() {
            try { input.close() } catch (_: IOException) { }
            try { output.close() } catch (_: IOException) { }
            try { socket.close() } catch (_: IOException) { }
        }
    }

    companion object {
        // Standard Bluetooth Serial Port Profile; no vendor-specific service UUID.
        val SPP_UUID: UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    }
}
