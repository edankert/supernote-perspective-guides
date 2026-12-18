package com.perspectiveguides

/**
 * The pixel loop of the template decode, with no Android classes in it so a JUnit test can run it on a computer
 * (TASK-0102). The rule is the one in src/pixels.ts: a pixel is ink when its alpha is above 128 and 299r + 587g + 114b
 * is below 128000; a cell of cell x cell pixels is ink when any pixel in it is. Cell index i = row * cols + col is bit
 * (i % 8) of byte (i / 8), counting from the lowest bit.
 */
object InkCells {

  /** True when the ARGB pixel (the layout of android.graphics.Bitmap.getPixels, not premultiplied) is ink. */
  fun isInk(argb: Int): Boolean {
    val a = argb ushr 24
    if (a <= 128) return false
    val r = (argb shr 16) and 0xFF
    val g = (argb shr 8) and 0xFF
    val b = argb and 0xFF
    return 299 * r + 587 * g + 114 * b < 128000
  }

  /** How many cells of size cell cover length pixels. */
  fun cellsAcross(length: Int, cell: Int): Int = (length + cell - 1) / cell

  /** The size of the answer for a picture: one bit per cell, rounded up to whole bytes. */
  fun byteCount(width: Int, height: Int, cell: Int): Int = (cellsAcross(width, cell) * cellsAcross(height, cell) + 7) / 8

  /**
   * Sets the bits of the cells that hold ink in n rows of the picture, starting at picture row y0. pixels holds those
   * rows one after another, width ints each. The picture can be passed in bands of rows: the cell grid is counted from
   * the top of the picture, not from the band.
   */
  fun packRows(pixels: IntArray, width: Int, y0: Int, n: Int, cell: Int, bytes: ByteArray) {
    val cols = cellsAcross(width, cell)
    for (dy in 0 until n) {
      val rowStart = ((y0 + dy) / cell) * cols
      val base = dy * width
      for (x in 0 until width) {
        if (isInk(pixels[base + x])) {
          val i = rowStart + x / cell
          bytes[i shr 3] = (bytes[i shr 3].toInt() or (1 shl (i and 7))).toByte()
        }
      }
    }
  }

  /** The whole picture at once: width x height ARGB ints, row by row. Returns the packed bits. */
  fun pack(pixels: IntArray, width: Int, height: Int, cell: Int): ByteArray {
    require(cell > 0) { "cell must be positive" }
    val bytes = ByteArray(byteCount(width, height, cell))
    packRows(pixels, width, 0, height, cell, bytes)
    return bytes
  }
}
