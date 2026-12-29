import {
  hypot,
  random,
  angle,
  sin,
  cos,
  PI,
  atan2,
  min,
  max,
  clamp,
  damp,
} from './math.js'
const traits = {
  deer: [0.56, 1.26, 6.9, 7.5],
  fox: [0.32, 1.03, 5.9, 4.3],
  hare: [0.21, 0.73, 4.8, 3.3],
}
export class AnimalAI {
  constructor(world, type, x, z, rng) {
    this.world = world
    this.type = type
    this.rng = rng
    ;[this.r, this.walk, this.sprint, this.alert] = traits[type]
    this.x = this.homeX = x
    this.z = this.homeZ = z
    this.y = world.height(x, z)
    this.yaw = rng() * PI * 2
    this.speed = 0
    this.phase = rng() * 6
    this.idle()
    this.timer += 3
  }
  idle() {
    this.state = 'Idle'
    this.timer = 2 + this.rng() * 5
  }
  wander() {
    for (let i = 0; i < 12; i++) {
      const a = this.rng() * PI * 2,
        d = 4 + this.rng() * 12
      const x = this.x + sin(a) * d,
        z = this.z - cos(a) * d
      if (!this.world.blocked(x, z, this.r, true)) {
        this.tx = x
        this.tz = z
        this.state = 'Wander'
        this.timer = 14
        return
      }
    }
    this.idle()
  }
  update(dt, p) {
    const w = this.world,
      d = hypot(this.x - p.x, this.z - p.z)
    this.timer -= dt
    if (d < this.alert) this.state = 'Flee'
    if (this.state === 'Flee' && d > this.alert + 9) this.idle()
    else if (this.state === 'Idle' && this.timer <= 0) this.wander()
    else if (
      this.state === 'Wander' &&
      (this.timer < 0 || hypot(this.x - this.tx, this.z - this.tz) < 0.6)
    )
      this.idle()
    const flee = this.state === 'Flee'
    let target = 0
    if (this.state !== 'Idle') {
      const dir = flee
        ? atan2(this.x - p.x, p.z - this.z)
        : atan2(this.tx - this.x, this.z - this.tz)
      let best = -Infinity,
        heading = dir
      for (const turn of [
        0,
        0.54,
        -0.54,
        1.12,
        -1.12,
        1.68,
        -1.68,
        2.4,
        -2.4,
        PI,
      ]) {
        const a = dir + turn
        let score = cos(turn) + 0.34 * cos(a - this.yaw)
        for (const step of [0.36, 1, 2.1]) {
          if (
            w.blocked(
              this.x + sin(a) * step,
              this.z - cos(a) * step,
              this.r + 0.06,
              true,
            )
          ) {
            score -= 1.6 / step
            break
          }
        }
        if (score > best) {
          best = score
          heading = a
        }
        if (score > 1.31) break
      }
      this.yaw +=
        angle(this.yaw, heading) * (1 - Math.exp(-(flee ? 10 : 5) * dt))
      target =
        (flee ? this.sprint : this.walk) * max(0.18, cos(this.yaw - heading))
    }
    this.speed = damp(this.speed, target, 8, dt)
    if (this.speed > 0.005) {
      if (
        !w.move(
          this,
          sin(this.yaw) * this.speed * dt,
          -cos(this.yaw) * this.speed * dt,
          this.r,
          true,
        )
      ) {
        this.yaw += 1.5
        if (!flee) this.idle()
      }
      this.y = w.height(this.x, this.z)
    }
    this.phase += dt * this.speed * (this.type === 'deer' ? 2.95 : 5.2)
  }
}
export function wildlife(world) {
  const list = []
  for (const zone of world.cfg.zones) {
    const [a, b] = zone.origin,
      rng = random(world.cfg.seed + 123 + a + b * 43)
    for (const [type, count] of Object.entries(zone.animals || {})) {
      for (let i = 0; i < count; i++) {
        let point = zone.sightings?.[type]?.[i]
        for (let n = 0; n < 200; n++) {
          const [x, z] = point || [
            a + rng() * zone.tiles[0] * world.cfg.tile,
            b + rng() * zone.tiles[1] * world.cfg.tile,
          ]
          point = null
          if (
            world.blocked(x, z, traits[type][0], true) ||
            list.some((o) => hypot(o.x - x, o.z - z) < 1.4)
          )
            continue
          list.push(new AnimalAI(world, type, x, z, rng))
          break
        }
      }
    }
  }
  return list
}
