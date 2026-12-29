export const { sin, cos, hypot, abs, max, min, PI, sqrt, floor, atan2 } = Math
export const clamp = (v, a = 0, b = 1) => max(a, min(v, b))
export const mix = (a, b, k) => a + (b - a) * k
export const smooth = (a, b, x) => {
  let k = clamp((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}
export const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt))
export const angle = (a, b) => atan2(sin(b - a), cos(b - a))
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function hash(x, y) {
  let a = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0
  a = Math.imul(a ^ (a >>> 13), 1274126177)
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296
}
export function noise(x, y) {
  const i = floor(x),
    j = floor(y),
    u = smooth(0, 1, x - i),
    v = smooth(0, 1, y - j)
  return mix(
    mix(hash(i, j), hash(i + 1, j), u),
    mix(hash(i, j + 1), hash(i + 1, j + 1), u),
    v,
  )
}
export function distanceToSegment(x, z, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    f = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))
  return hypot(x - a[0] - dx * f, z - a[1] - dz * f)
}
