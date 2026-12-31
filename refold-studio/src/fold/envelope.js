import { motion, stock } from './motion.js'
import { wings } from './wings.js'
import { pocket } from './fastener.js'
export function envelope({ p, t, mm, panel }) {
  const m = motion(t),
    material = stock(p, mm)
  const { w, h, foot, a, U, V } = p
  panel(8, 12, (u, v) => [w * u, h * v, 0, a + w * u, foot - h * v])
  const ctx = { panel, m, p, stock: material }
  wings(ctx)
  pocket(ctx)
  function line(x, y, width, height, strength) {
    if (strength < 0.015) return
    panel(
      1,
      1,
      (u, v) => [x + u * width, y + v * height, 0.012, 0, 0, 1, (width > height ? u : v) * 18],
      7,
    )
  }
  const pen = w * 0.009
  line(0, foot - V, pen * m.leftMark, V - U, m.leftMark)
  line(w - pen * m.rightMark, foot - V, pen * m.rightMark, V - U, m.rightMark)
  line(0, h - pen * m.frontMark, w, pen * m.frontMark, m.frontMark)
  line(0, 0, w, pen * m.lidMark, m.lidMark)
}
