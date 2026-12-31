import { phase, clamp, mix } from '../core/math.js'
const { sin, cos, PI } = Math
export function tote({ panel, t, mm }) {
  const folded = phase(t, 0.261, 0.496),
    join = phase(t, 0.54, 0.663),
    open = phase(t, 0.57, 0.867)
  const g = mm / 10 + 0.045
  if (folded < 0.05) panel(1, 1, (u, v) => [36 * u, 36 + v * 0.18, 0.022, 0, 0, 1, u * 22], 7)
  for (let front of [false, true]) {
    const side = front ? 1 : -1,
      hem = front ? phase(t, 0.148, 0.223) : phase(t, 0.093, 0.167)
    function cloth(x, d, extra = 0) {
      const u = x / 36,
        v = d / 36
      const q = front ? folded : 0,
        lag = front ? (0.34 + 0.13 * u) * sin(PI * q) * v : 0,
        A = PI * q - 0.5 * lag
      const dist = d * (1 - (lag * lag) / 24)
      const rim = clamp(Math.min(x, 36 - x) / 2, 0, 1)
      // A gathered rim, pillowed centre and two soft ripples across the cloth.
      const lobe = sin(PI * u) ** 0.8
      let waves = (0.27 * sin(u * 7 * PI + v * 2) + 0.15 * sin(u * 15 * PI - v)) * v
      const depth = open * side * rim * (lobe * (2 + v * 1.3) * phase(v, 0, 0.5) + waves)
      const topRipple = (0.16 * cos(u * 12 * PI) + 0.2 * sin(9 * PI * u)) * v * open
      const narrow = open * (u - 0.5) * (0.9 + 0.45 * sin(6 * v) + 0.51 * v)
      return [
        x - narrow,
        36 + side * dist * cos(A) + topRipple + g * sin(A),
        dist * sin(A) + depth + g * (1 - cos(A)) + extra,
        x,
        38 - side * d,
        1 - 0.14 * open * (1 - rim) - 0.12 * hem * Math.exp(-Math.abs(d - 34.4) * 2.5),
      ]
    }
    panel(46, 32, (u, v) => cloth(u * 36, 36 * (front ? v : 1 - v)))
    panel(46, 12, (u, v) => {
      const l = (front ? v : 1 - v) * 2,
        q = cloth(36 * u, 36)
      const A = front ? PI * folded : 0
      const C = PI * hem + (-0.06 * u - (0.4 * l) / 2) * sin(PI * hem)
      const along = l * cos(C) + g * sin(C),
        rise = l * sin(C) + g * (1 - cos(C))
      q[1] += side * along * cos(A) - rise * sin(A)
      q[2] += along * sin(A) + rise * cos(A)
      q[4] = 38 - side * (36 + l)
      return q
    })
    if (hem < 0.02)
      panel(1, 1, (u, v) => [36 * u, 36 + side * 36 + v * 0.16, 0.022, 0, 0, 1, u * 22], 7)
    if (hem > 0.97)
      panel(
        64,
        1,
        (u, v) => {
          let q = cloth(36 * u, 34.34 + v * 0.11, (front && folded > 0.5 ? 1 : -1) * 0.045)
          q[6] = u * 62
          return q
        },
        5,
      )
    if (join > 0)
      for (let x0 of [1, 35])
        panel(
          1,
          60,
          (u, v) => {
            let q = cloth(x0 + 0.14 * (u - 0.5), v * 36 * join, side * 0.045)
            q[6] = v * 64 * join
            return q
          },
          5,
        )
    const loopQ = front ? phase(t, 0.748, 0.849) : phase(t, 0.687, 0.79)
    if (loopQ > 0) {
      const R = 9.75,
        L = (55 - PI * R) / 2
      function handle(u, v) {
        const l = v * 55,
          a = clamp((l - L) / R, 0, PI),
          offset = 2.5 * (u - 0.5)
        const x = 18 - (R + offset) * cos(a),
          y = 5 - (l < L ? l : l > 55 - L ? 55 - l : L) - (R + offset) * sin(a)
        const contact = cloth(x, 36 - clamp(y, 0, 5))
        const hanging = phase(-y, 0, 6)
        const depth = mix(
          contact[2] + side * 0.107,
          side * (3.18 + 0.85 * sin(v * PI) + offset * 0.15),
          hanging,
        )
        // Construct the two loops continuously from end to end. No detached handles.
        return [
          mix(contact[0], x, hanging),
          y + mix(contact[1] - clamp(y, 0, 5), side * 0.38, hanging),
          depth,
          u * 2.5,
          l,
          0.95 + 0.035 * cos(2 * PI * u) - 0.09 * sin(2 * a),
          u,
        ]
      }
      function ribbon(u, v) {
        return handle(u, v * loopQ)
      }
      panel(10, 88, ribbon, 2)
      for (let edge of [0.085, 0.89])
        panel(
          1,
          90,
          (u, v) => {
            let q = ribbon(edge + u * 0.031, v)
            q[2] += side * 0.044
            q[6] = v * 92 * loopQ
            return q
          },
          6,
        )
      const stitch = phase(t, 0.86, 0.966)
      if (stitch > 0)
        for (let end of [0, 1])
          for (let inv of [0, 1])
            panel(
              1,
              24,
              (u, v) => {
                let n = v * stitch,
                  l = 0.32 + n * 4.32,
                  q = handle(0.084 + 0.805 * (inv ? 1 - n : n) + u * 0.033, end ? 1 - l / 55 : l / 55)
                q[2] += side * 0.064
                q[6] = n * 14
                return q
              },
              6,
            )
    }
  }
}
