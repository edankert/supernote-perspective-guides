package com.perspectiveguides

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Decodes the template picture natively. Android's own PNG decoder replaces the JavaScript unpack and row unfilter,
 * which took about 26 s on the tablet (FEAT-0016). The ink rule is the one in src/pixels.ts: a pixel is ink when its
 * alpha is above 128 and 299r + 587g + 114b is below 128000; a cell of cell x cell pixels is ink when any pixel in it is.
 */
class TemplateDecoderModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  override fun getName(): String = "PerspectiveTemplateDecoder"

  /**
   * Resolves { width, height, cols, rows, cell, bits, ms }. "bits" is a base64 string: cell index i = row * cols + col
   * is bit (i % 8) of byte (i / 8), counting from the lowest bit (src/pixels.ts, unpackInkBits, reads it back).
   */
  @ReactMethod
  fun inkMapFromPng(path: String, cell: Int, promise: Promise) {
    // Off the JS thread: the decode takes a moment and the screen must keep redrawing.
    Thread {
      try {
        promise.resolve(decode(path, cell))
      } catch (t: Throwable) {
        promise.reject("E_TEMPLATE_DECODE", t.message ?: t.toString(), t)
      }
    }.start()
  }

  private fun decode(path: String, cell: Int) = run {
    require(cell > 0) { "cell must be positive" }
    val started = System.nanoTime()
    val options = BitmapFactory.Options().apply {
      inPreferredConfig = Bitmap.Config.ARGB_8888
      inPremultiplied = false
    }
    val bitmap = BitmapFactory.decodeFile(path, options) ?: throw IllegalStateException("BitmapFactory could not decode " + path)
    try {
      val width = bitmap.width
      val height = bitmap.height
      val cols = (width + cell - 1) / cell
      val rows = (height + cell - 1) / cell
      val bytes = ByteArray((cols * rows + 7) / 8)
      val band = 64
      val pixels = IntArray(width * band)
      var y0 = 0
      while (y0 < height) {
        val n = minOf(band, height - y0)
        bitmap.getPixels(pixels, 0, width, 0, y0, width, n)
        for (dy in 0 until n) {
          val rowStart = ((y0 + dy) / cell) * cols
          val base = dy * width
          for (x in 0 until width) {
            val p = pixels[base + x]
            val a = p ushr 24
            if (a > 128) {
              val r = (p shr 16) and 0xFF
              val g = (p shr 8) and 0xFF
              val b = p and 0xFF
              if (299 * r + 587 * g + 114 * b < 128000) {
                val i = rowStart + x / cell
                bytes[i shr 3] = (bytes[i shr 3].toInt() or (1 shl (i and 7))).toByte()
              }
            }
          }
        }
        y0 += n
      }
      Arguments.createMap().apply {
        putInt("width", width)
        putInt("height", height)
        putInt("cols", cols)
        putInt("rows", rows)
        putInt("cell", cell)
        putString("bits", Base64.encodeToString(bytes, Base64.NO_WRAP))
        putDouble("ms", (System.nanoTime() - started) / 1_000_000.0)
      }
    } finally {
      bitmap.recycle()
    }
  }
}
