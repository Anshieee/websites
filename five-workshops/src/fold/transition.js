import { camera } from './camera.js'
import { clamp, mix } from '../core/math.js'

// Interpolate camera parameters, never the projected paper. Resolve both
// endpoints at the current time so a moving fold continues during the turn.
export function cameraBetween(k, t, from, to, progress) {
  if (progress >= 1) return to
  if (progress <= 0) return from
  const previous = camera(k, t, from, 1, 1)
  const next = camera(k, t, to, 1, 1)
  const delta = next.yaw - previous.yaw
  const arc = Math.atan2(Math.sin(delta), Math.cos(delta))
  const u = clamp(progress, 0, 1)
  const amount = u * u * (3 - 2 * u)
  return {
    auto: false,
    yaw: previous.yaw + arc * amount,
    pitch: mix(previous.pitch, next.pitch, amount),
    zoom: mix(from.zoom, to.zoom, amount),
    guided: to.guided,
    focusWeight: mix(from.focusWeight ?? Number(!!from.guided), Number(!!to.guided), amount),
  }
}
