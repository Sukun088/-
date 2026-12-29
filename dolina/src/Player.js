import { sin, cos, atan2, angle, damp, hypot, min } from './math.js'
export class Player {
  constructor(world) {
    this.world = world
    ;[this.x, this.z] = world.cfg.spawn
    this.y = world.height(this.x, this.z)
    this.vx = this.vy = this.vz = this.yaw = this.phase = 0
    this.grounded = true
    this.r = 0.31
    this.speed = 0
    this.peak = this.y
    this.impact = 0
  }
  update(dt, input, yaw) {
    const { forward, right, run } = input.axes()
    const speed =
      (run ? 7.4 : 3.65) * (this.y < this.world.cfg.water ? 0.59 : 1)
    const rate = this.world.collision
      ? this.grounded
        ? 21
        : 9
      : this.grounded
        ? 15
        : 4
    this.vx = damp(
      this.vx,
      (sin(yaw) * forward + cos(yaw) * right) * speed,
      rate,
      dt,
    )
    this.vz = damp(
      this.vz,
      (-cos(yaw) * forward + sin(yaw) * right) * speed,
      rate,
      dt,
    )
    this.buffer = input.jump ? 0.115 : Math.max(0, (this.buffer || 0) - dt)
    if (this.buffer > 0 && (this.grounded || this.grace > 0)) {
      this.buffer = 0
      this.grace = 0
      this.vy = this.on?.mode === 'spring' ? 11.1 : 7.5
      this.on = null
      this.grounded = false
    }
    input.jump = false
    const px = this.x,
      pz = this.z
    if (this.world.collision) this.world.collision(this, dt)
    else {
      this.world.move(this, this.vx * dt, this.vz * dt, this.r)
      const floor = this.world.floorAt(this.x, this.z, this.r)
      this.vy -= 19.6 * dt
      this.y += this.vy * dt
      this.peak = Math.max(this.peak, this.y)
      if (this.y <= floor || (this.grounded && this.y - floor < 0.16)) {
        this.impact = Math.max(0, Math.round((this.peak - floor - 3) * 5))
        this.peak = floor
        this.y = floor
        this.vy = 0
        this.grounded = true
      } else this.grounded = false
    }
    const v = min(8, hypot(this.x - px, this.z - pz) / dt)
    this.speed = damp(this.speed, v, 15, dt)
    if (v > 0.08)
      this.yaw +=
        angle(this.yaw, atan2(this.x - px, pz - this.z)) *
        (1 - Math.exp(-15 * dt))
    this.phase += dt * (this.speed * 1.65 + min(1, this.speed) * 3)
  }
}
