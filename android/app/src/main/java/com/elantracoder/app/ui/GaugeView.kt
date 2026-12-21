package com.elantracoder.app.ui

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.util.AttributeSet
import android.view.View
import java.util.Locale

class GaugeView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
) : View(context, attrs) {
    private var value: Double? = null
    private var maximum: Double = 100.0
    private var unit: String = ""
    private var title: String = ""
    private val arc = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND }
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER; typeface = android.graphics.Typeface.create(android.graphics.Typeface.DEFAULT, android.graphics.Typeface.BOLD) }

    fun configure(label: String, max: Double, units: String) {
        title = label; maximum = max; unit = units; invalidate()
    }

    fun update(next: Double?) { value = next; invalidate() }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val width = MeasureSpec.getSize(widthMeasureSpec).coerceAtLeast(dp(130))
        setMeasuredDimension(width, (width * 0.78f).toInt())
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val stroke = dp(8).toFloat()
        val box = RectF(stroke * 2, stroke * 2, width - stroke * 2, height - stroke * 0.5f)
        arc.strokeWidth = stroke
        arc.color = Color.rgb(30, 46, 62)
        canvas.drawArc(box, 150f, 240f, false, arc)
        val progress = ((value ?: 0.0) / maximum).coerceIn(0.0, 1.0).toFloat()
        arc.color = if (value == null) Palette.muted else Palette.electric
        canvas.drawArc(box, 150f, 240f * progress, false, arc)
        paint.color = Palette.muted
        paint.textSize = dp(13).toFloat()
        canvas.drawText(title, width / 2f, dp(26).toFloat(), paint)
        paint.color = if (value == null) Palette.muted else Palette.text
        paint.textSize = dp(28).toFloat()
        val shown = value?.let { if (it % 1.0 == 0.0) it.toInt().toString() else String.format(Locale.US, "%.1f", it) } ?: "—"
        canvas.drawText(shown, width / 2f, height * 0.60f, paint)
        paint.color = Palette.cyan
        paint.textSize = dp(11).toFloat()
        canvas.drawText(unit, width / 2f, height * 0.75f, paint)
    }
}
