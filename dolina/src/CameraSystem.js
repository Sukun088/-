import * as T from 'three'
import { max, min, hypot, clamp, damp, sin, cos, mix, smooth } from './math.js'
export class CameraSystem {
  constructor(world, p) {
    this.world = world
    this.camera = new T.PerspectiveCamera(
      world.collision ? 62 : 54,
      1,
      0.045,
      650,
    )
    this.yaw = this.heading = 0
    this.pitch = this.tilt = world.collision ? 0.35 : 0.113
    this.zoom = this.dist = this.range = world.cfg.zoom
    this.x = p.x
    this.y = p.y
    this.z = p.z
    this.first = false
    this.blend = 0
  }
  toggle() {
    this.first = !this.first
  }
  // Sphere sweep along the boom against terrain, water, crowns and trunks.
  limit(x, y, z, dx, dy, dz, length) {
    const w = this.world
    for (let t = 0.08; t <= length + 0.099; t += 0.1) {
      const d = min(t, length),
        a = x + dx * d,
        b = y + dy * d,
        c = z + dz * d
      if (
        b <
        max(
          w.collision ? w.at(a, c, b + 0.5)?.y || 0 : w.height(a, c),
          w.cfg.water,
        ) +
          0.2
      )
        return max(0, d - 0.16)
      for (const o of w.nearby(a, c)) {
        const h = b - o.y,
          r = hypot(a - o.x, c - o.z)
        if (h < o.h + 0.2 && h > -0.55 && r < o.r + 0.2) return max(0, d - 0.18)
        if (
          o.crown &&
          h > o.h * 0.23 &&
          h < o.h + 0.2 &&
          r <
            o.crown * (o.type === 'birch' ? 1 : clamp((1 - h / o.h) * 1.55)) +
              0.2
        )
          return max(0, d - 0.18)
      }
      if (d === length) break
    }
    return length
  }
  update(dt, p, input) {
    const k = input.sensitivity
    this.heading += input.dx * 0.0031 * k
    this.tilt = clamp(this.tilt + input.dy * 0.0027 * k, -1.17, 1.34)
    this.zoom = clamp(this.zoom + input.scroll * 0.007, 1.65, 12)
    input.dx = input.dy = input.scroll = 0
    this.yaw = damp(this.yaw, this.heading, 23, dt)
    this.pitch = damp(this.pitch, this.tilt, 22, dt)
    this.blend = damp(this.blend, +this.first, 8.8, dt)
    const f = smooth(0, 1, this.blend)
    this.dist = damp(this.dist, this.zoom, 10, dt)
    this.x = damp(this.x, p.x, 13, dt)
    this.y = damp(this.y, p.y, 17, dt)
    this.z = damp(this.z, p.z, 13, dt)
    const x = mix(this.x, p.x, f),
      y = mix(this.y + 1.36, p.y + 1.64, f),
      z = mix(this.z, p.z, f)
    const pitch = this.pitch - 0.042 * f
    const dx = -sin(this.yaw) * cos(pitch),
      dy = sin(pitch),
      dz = cos(this.yaw) * cos(pitch)
    const limit = this.limit(x, y, z, dx, dy, dz, this.dist * (1 - f))
    this.range = min(limit, damp(this.range, limit, 8, dt))
    this.camera.position.set(
      x + dx * this.range,
      y + dy * this.range,
      z + dz * this.range,
    )
    this.camera.rotation.set(-pitch, -this.yaw, 0, 'YXZ')
    this.visible = this.range > 0.83
  }
}
