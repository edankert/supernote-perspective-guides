package com.perspectiveguides

import java.util.Base64
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest (TASK-0102). Only BitmapFactory stays tablet-only. */
class InkCellsTest {

  private fun argb(a: Int, r: Int, g: Int, b: Int) = (a shl 24) or (r shl 16) or (g shl 8) or b

  private val paper = argb(255, 255, 255, 255)

  /** A width x height picture of paper with the given pixels (x, y to colour) replaced. */
  private fun picture(width: Int, height: Int, vararg set: Triple<Int, Int, Int>): IntArray {
    val p = IntArray(width * height) { paper }
    for ((x, y, c) in set) p[y * width + x] = c
    return p
  }

  @Test
  fun inkRuleAtAlphaEdge() {
    assertFalse(InkCells.isInk(argb(128, 0, 0, 0)))
    assertTrue(InkCells.isInk(argb(129, 0, 0, 0)))
    assertFalse(InkCells.isInk(argb(0, 0, 0, 0)))
  }

  @Test
  fun inkRuleAtGreyEdge() {
    // 299 + 587 + 114 = 1000 per grey level, so grey 127 weighs 127000 and grey 128 weighs 128000.
    assertTrue(InkCells.isInk(argb(255, 127, 127, 127)))
    assertFalse(InkCells.isInk(argb(255, 128, 128, 128)))
    assertFalse(InkCells.isInk(paper))
    assertTrue(InkCells.isInk(argb(255, 0, 0, 0)))
  }

  @Test
  fun inkRuleWeighsGreenMoreThanBlue() {
    // 299*0 + 587*218 + 114*0 = 127966 is ink; 587*219 = 128553 is not. Blue 1122 gives 127908, 1123 gives 128022.
    assertTrue(InkCells.isInk(argb(255, 0, 218, 0)))
    assertFalse(InkCells.isInk(argb(255, 0, 219, 0)))
    assertTrue(InkCells.isInk(argb(255, 0, 0, 255)))
  }

  @Test
  fun aCellIsInkWhenAnyOnePixelIs() {
    val ink = argb(255, 0, 0, 0)
    // Cell 0 gets its ink in the bottom right pixel; cell 1 (columns 4 to 7) has none.
    val bytes = InkCells.pack(picture(8, 4, Triple(3, 3, ink)), 8, 4, 4)
    assertArrayEquals(byteArrayOf(0b01), bytes)
  }

  @Test
  fun anAlmostInkPixelMakesNoCell() {
    val bytes = InkCells.pack(picture(8, 4, Triple(1, 1, argb(128, 0, 0, 0)), Triple(5, 1, argb(255, 128, 128, 128))), 8, 4, 4)
    assertArrayEquals(byteArrayOf(0), bytes)
  }

  @Test
  fun thePartialLastRowAndColumnOfCellsCount() {
    val ink = argb(255, 0, 0, 0)
    // 10 x 6 with cell 4 is 3 columns x 2 rows. The last pixel (9, 5) lies in the partial cell (col 2, row 1) = index 5.
    val bytes = InkCells.pack(picture(10, 6, Triple(9, 5, ink)), 10, 6, 4)
    assertArrayEquals(byteArrayOf((1 shl 5).toByte()), bytes)
  }

  @Test
  fun bitOrderIsLowestBitFirstAndByteByByte() {
    val ink = argb(255, 0, 0, 0)
    // 40 x 4 with cell 4 is 10 cells in one row. Cells 0, 7, 8 and 9 hold ink: byte 0 = bits 0 and 7, byte 1 = bits 0 and 1.
    val bytes = InkCells.pack(picture(40, 4, Triple(0, 0, ink), Triple(28, 0, ink), Triple(32, 0, ink), Triple(36, 3, ink)), 40, 4, 4)
    assertEquals(2, bytes.size)
    assertEquals(0x81, bytes[0].toInt() and 0xFF)
    assertEquals(0x03, bytes[1].toInt() and 0xFF)
  }

  @Test
  fun bandsGiveTheSameAnswerAsTheWholePicture() {
    val ink = argb(255, 0, 0, 0)
    val width = 9
    val height = 11
    val whole = picture(width, height, Triple(0, 0, ink), Triple(8, 4, ink), Triple(3, 9, ink), Triple(8, 10, ink))
    val bands = ByteArray(InkCells.byteCount(width, height, 4))
    var y0 = 0
    while (y0 < height) {
      val n = minOf(3, height - y0)
      InkCells.packRows(whole.copyOfRange(y0 * width, (y0 + n) * width), width, y0, n, 4, bands)
      y0 += n
    }
    assertArrayEquals(InkCells.pack(whole, width, height, 4), bands)
  }

  @Test
  fun sameAnswerAsTheJavaScriptOnTheSharedFixture() {
    val lines = javaClass.classLoader!!.getResourceAsStream("ink-fixture.txt")!!.bufferedReader().readLines()
    val (width, height, cell) = lines[0].split(" ").map { it.toInt() }
    val hex = lines[1]
    assertEquals(width * height * 8, hex.length)
    val pixels = IntArray(width * height) { i ->
      val r = hex.substring(i * 8, i * 8 + 2).toInt(16)
      val g = hex.substring(i * 8 + 2, i * 8 + 4).toInt(16)
      val b = hex.substring(i * 8 + 4, i * 8 + 6).toInt(16)
      val a = hex.substring(i * 8 + 6, i * 8 + 8).toInt(16)
      argb(a, r, g, b)
    }
    val expected = Base64.getDecoder().decode(lines[2])
    assertArrayEquals(expected, InkCells.pack(pixels, width, height, cell))
  }
}
