export const clamp = (v, min, max) => Math.min(max, Math.max(min, v)),
  round = (n) => Math.round(n * 1000) / 1000,
  fmt = (n) => +n.toFixed(2),
  esc = (t) =>
    String(t)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

export const ease = (x) => {
  const t = clamp(x, 0, 1)
  return t * t * (3 - 2 * t)
}
export const phase = (r, a, b) => ease((r - a) / (b - a))
export const mix = (a, b, r) => a + (b - a) * r
