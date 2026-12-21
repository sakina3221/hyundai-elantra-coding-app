package com.elantracoder.app.ui

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.StateListDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.Space
import android.widget.TextView

object Palette {
    val background: Int = Color.rgb(5, 7, 10)
    val panel: Int = Color.rgb(11, 16, 23)
    val raised: Int = Color.rgb(17, 25, 35)
    val electric: Int = Color.rgb(22, 139, 255)
    val cyan: Int = Color.rgb(92, 196, 255)
    val text: Int = Color.rgb(234, 241, 248)
    val muted: Int = Color.rgb(137, 153, 170)
    val success: Int = Color.rgb(64, 211, 164)
    val warning: Int = Color.rgb(245, 184, 75)
    val danger: Int = Color.rgb(255, 100, 110)
}

fun View.dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

fun text(context: Context, value: String, size: Float = 15f, color: Int = Palette.text, bold: Boolean = false): TextView =
    TextView(context).apply {
        text = value
        textSize = size
        setTextColor(color)
        gravity = Gravity.RIGHT
        textDirection = View.TEXT_DIRECTION_LOCALE
        layoutDirection = View.LAYOUT_DIRECTION_RTL
        setLineSpacing(0f, 1.18f)
        if (bold) typeface = Typeface.create(typeface, Typeface.BOLD)
    }

fun card(context: Context): LinearLayout = LinearLayout(context).apply {
    orientation = LinearLayout.VERTICAL
    setPadding(dp(16), dp(16), dp(16), dp(16))
    background = GradientDrawable().apply {
        setColor(Palette.panel)
        cornerRadius = dp(16).toFloat()
        setStroke(dp(1), Color.rgb(29, 44, 59))
    }
    layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
        setMargins(0, 0, 0, dp(12))
    }
}

fun actionButton(context: Context, label: String, enabled: Boolean = true, primary: Boolean = false, onClick: () -> Unit): Button =
    Button(context).apply {
        text = label
        textSize = 13f
        isAllCaps = false
        isEnabled = enabled
        setTextColor(if (primary) Color.WHITE else Palette.cyan)
        typeface = Typeface.create(typeface, Typeface.BOLD)
        val normal = GradientDrawable().apply {
            setColor(if (primary) Palette.electric else Palette.raised)
            cornerRadius = dp(12).toFloat()
            setStroke(dp(1), if (primary) Palette.electric else Color.rgb(40, 73, 103))
        }
        val pressed = GradientDrawable().apply {
            setColor(Color.rgb(18, 86, 148)); cornerRadius = dp(12).toFloat()
        }
        background = StateListDrawable().apply {
            addState(intArrayOf(android.R.attr.state_pressed), pressed)
            addState(intArrayOf(), normal)
        }
        alpha = if (enabled) 1f else 0.42f
        setOnClickListener { onClick() }
    }

fun verticalGap(context: Context, height: Int = 10): Space = Space(context).apply {
    layoutParams = LinearLayout.LayoutParams(1, dp(height))
}

fun labelValue(context: Context, label: String, value: String): TextView =
    text(context, "$label\n$value", 14f).apply {
        setPadding(0, dp(6), 0, dp(6))
    }
