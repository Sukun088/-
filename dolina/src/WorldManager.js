import { settings } from './config.js'
import {
  random,
  min,
  max,
  abs,
  hypot,
  noise,
  smooth,
  clamp,
  sin,
  cos,
  PI,
  distanceToSegment,
  floor,
} from './math.js'

// All modules use the same surface sampler and broad-phase collision grid.
export class WorldManager {
  constructor(cfg = settings) {
    this.cfg = cfg
    this.tiles = []
    this.lookup = new Map()
    this.cells = new Map()
    this.edges = []
    this.props = []
    this.ponds = []
    this.trails = []
    const size = cfg.tile
    for (const zone of cfg.zones) {
      this.ponds.push(...(zone.ponds || []))
      this.trails.push(...(zone.trails || []))
      for (let i = 0; i < zone.tiles[0]; i++)
        for (let j = 0; j < zone.tiles[1]; j++) {
          const x = zone.origin[0] + i * size,
            z = zone.origin[1] + j * size,
            key = x + ',' + z
          if (x % size || z % size || this.lookup.has(key))
            throw Error('Проверь сетку зоны ' + zone.id)
          const tile = {
            x,
            z,
            zone,
            seed: (cfg.seed + Math.imul(x, 93113) + Math.imul(z, 31337)) >>> 0,
          }
          this.tiles.push(tile)
          this.lookup.set(key, tile)
        }
    }
    for (const { x, z } of this.tiles) {
      for (const [dx, dz] of [
        [-1, 0],
        [1, 0],
        [0, 1],
        [0, -1],
      ]) {
        if (this.lookup.has([x + dx * size, z + dz * size].join(','))) continue
        const a = x + (dx > 0 ? size : 0),
          b = z + (dz > 0 ? size : 0)
        this.edges.push([
          [a, b],
          [a + abs(dz) * size, b + abs(dx) * size],
        ])
      }
    }
    for (const z of cfg.zones) this.populate(z)
  }
  tileAt(x, z) {
    const s = this.cfg.tile
    return this.lookup.get(floor(x / s) * s + ',' + floor(z / s) * s)
  }
  border(x, z) {
    let d = 1e4
    for (const [a, b] of this.edges) {
      const dx = max(a[0] - x, x - b[0], 0),
        dz = max(a[1] - z, z - b[1], 0)
      d = min(d, dx * dx + dz * dz)
    }
    return Math.sqrt(d) * (this.tileAt(x, z) ? 1 : -1)
  }
  shore(x, z) {
    let d = 1e4
    for (const p of this.ponds) {
      const f = hypot((x - p.x) / p.rx, (z - p.z) / p.rz)
      d = min(
        d,
        (f - 1) * min(p.rx, p.rz) +
          1.6 * (noise(x * 0.18, z * 0.18) - 0.5) +
          1.1 * sin(x * 0.4 + z * 0.22),
      )
    }
    return d
  }
  trail(x, z) {
    let d = 1e4
    for (const path of this.trails)
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          b = path[i]
        if (
          x < min(a[0], b[0]) - 3 ||
          x > max(a[0], b[0]) + 3 ||
          z < min(a[1], b[1]) - 3 ||
          z > max(a[1], b[1]) + 3
        )
          continue
        d = min(d, distanceToSegment(x, z, a, b))
      }
    return d + 0.36 * (noise(x * 0.7, z * 0.7) - 0.5)
  }
  raw(x, z) {
    const d = this.shore(x, z),
      e = this.border(x, z)
    const hill =
      1.5 +
      noise(x * 0.025 + 11, z * 0.025 + 7) * 8 +
      noise(x * 0.062, z * 0.062) * 2 +
      noise(x * 0.16, z * 0.16) * 0.42
    const coast = 0.19 * d + 0.09 * sin(x * 0.7 + z * 0.15)
    return (
      this.cfg.water +
      max(-0.78, coast * (1 - smooth(7, 31, d)) + hill * smooth(7, 31, d)) +
      (11 + 11 * noise(x * 0.09, z * 0.09)) * smooth(18, -3, e)
    )
  }
  // Match the two triangles of each terrain quad even at cliff edges.
  height(x, z) {
    const s = this.cfg.step,
      a = floor(x / s) * s,
      b = floor(z / s) * s,
      u = (x - a) / s,
      v = (z - b) / s
    const tile = this.tileAt(a, b)
    if (tile?.heights) {
      const n = this.cfg.tile / s + 1,
        i = (a - tile.x) / s + ((b - tile.z) / s) * n,
        h = tile.heights
      return u + v <= 1
        ? h[i] * (1 - u - v) + u * h[i + 1] + v * h[i + n]
        : h[i + n + 1] * (u + v - 1) + (1 - v) * h[i + 1] + (1 - u) * h[i + n]
    }
    const p = this.raw(a + s, b),
      q = this.raw(a, b + s)
    return u + v <= 1
      ? this.raw(a, b) * (1 - u - v) + u * p + v * q
      : this.raw(a + s, b + s) * (u + v - 1) + (1 - v) * p + (1 - u) * q
  }
  nearby(x, z) {
    return this.cells.get(floor(x / 6) + ',' + floor(z / 6)) || []
  }
  add(type, x, z, scale, r, h, extra = {}) {
    const o = { type, x, z, y: this.height(x, z), scale, r, h, ...extra }
    this.props.push(o)
    if (r > 0) {
      const span = max(r, extra.crown || 0) + 2.5
      for (let i = floor((x - span) / 6); i <= floor((x + span) / 6); i++)
        for (let j = floor((z - span) / 6); j <= floor((z + span) / 6); j++) {
          let k = i + ',' + j
          if (!this.cells.has(k)) this.cells.set(k, [])
          this.cells.get(k).push(o)
        }
    }
  }
  blocked(x, z, r, animal = false) {
    if (this.border(x, z) < 4 + r || (animal && this.shore(x, z) < 1 + r))
      return true
    return this.nearby(x, z).some(
      (o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + r) ** 2,
    )
  }
  populate(zone) {
    const [a, b] = zone.origin,
      w = this.cfg.tile * zone.tiles[0],
      l = this.cfg.tile * zone.tiles[1]
    const rng = random(this.cfg.seed + Math.imul(a, 871) + b)
    const species = this.cfg.biomes[zone.biome].trees
    const tree = (t, x, z, h) =>
      this.add(t, x, z, h, h * 0.034, h, {
        crown: h * (t === 'birch' ? 0.235 : 0.185),
      })
    const rock = (x, z, r) =>
      this.add('rock', x, z, r, r, r * 0.91, { stand: true })
    for (const obj of zone.objects || []) {
      this.add('custom', obj.x, obj.z, 1, obj.radius, obj.height, {
        build: obj.build,
      })
    }
    for (const [t, x, z] of zone.landmarks || []) {
      if (t === 'fence') {
        for (let i = 0; i < 6; i++)
          this.add(
            i ? 'rail' : 'fence',
            x - i * 0.79,
            z - i * 0.42,
            1,
            0.47,
            1.15,
          )
      } else
        this.add(
          t,
          x,
          z,
          1,
          t === 'tower' ? 2.9 : 0.23,
          t === 'tower' ? 10 : 2.2,
        )
    }
    for (const v of zone.grove || []) tree(...v)
    for (const v of zone.stones || []) rock(...v)
    const [sx, sz] = this.cfg.spawn
    for (const kind of ['trees', 'rocks', 'bushes']) {
      let count = 0
      for (let j = 0; j < zone[kind] * 30 && count < zone[kind]; j++) {
        const x = a + rng() * w,
          z = b + rng() * l
        if (
          this.shore(x, z) < (kind === 'rocks' ? -0.4 : 1.5) ||
          this.trail(x, z) < 1.8 ||
          hypot(x - sx, z - sz) < 7 ||
          this.border(x, z) < 0.2
        )
          continue
        if (zone.clearings?.some(([u, v, r]) => hypot(x - u, z - v) < r))
          continue
        if (this.nearby(x, z).some((o) => hypot(x - o.x, z - o.z) < o.r + 1.35))
          continue
        const density = noise(x * 0.047 + 3, z * 0.047)
        if (kind === 'trees') {
          if (density < 0.42 && rng() > 0.13 && this.border(x, z) > 15) continue
          tree(
            species[floor(rng() * species.length)],
            x,
            z,
            4 + rng() * 7 + density * 2,
          )
        } else if (kind === 'rocks') rock(x, z, 0.32 + rng() ** 2 * 1.8)
        else this.add('bush', x, z, 0.4 + rng() * 0.86, 0, 0)
        count++
      }
    }
  }
  // Slide along a wall. A descending player may land on a low rock.
  move(body, dx, dz, r, animal = false) {
    let x = body.x + dx,
      z = body.z + dz
    for (let pass = 0; pass < 3; pass++) {
      for (const o of this.nearby(x, z)) {
        const d = hypot(x - o.x, z - o.z),
          limit = r + o.r
        if (d >= limit || (!animal && o.stand && body.y >= o.y + o.h - 0.12))
          continue
        if (d < 1e-7) return false
        x = o.x + ((x - o.x) * limit) / d
        z = o.z + ((z - o.z) * limit) / d
      }
    }
    if (
      this.border(x, z) < 4 + r ||
      (animal && this.blocked(x, z, r - 0.001, true))
    )
      return false
    body.x = x
    body.z = z
    return true
  }
  floorAt(x, z, r) {
    let h = this.height(x, z)
    for (const o of this.nearby(x, z))
      if (o.stand && hypot(x - o.x, z - o.z) < o.r + r - 0.001)
        h = max(h, o.y + o.h)
    return h
  }
}
