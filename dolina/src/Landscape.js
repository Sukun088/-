import * as T from 'three'
import { Batch, color, matte, prop } from './geometry.js'
import {
  noise,
  sin,
  cos,
  abs,
  min,
  max,
  random,
  smooth,
  hypot,
  clamp,
} from './math.js'
const dirt = color('#b79868'),
  rock = color('#7c796c'),
  sand = color('#c0ad81'),
  bottom = color('#5f7460')
// Coarser interiors keep every boundary vertex so adjoining levels never crack.
function coarseIndex(n) {
  const indices = [],
    s = n % 4 === 0 ? 4 : 1
  if (s === 1) return null
  const id = (i, j) => i + j * (n + 1)
  for (let i = 0; i < n; i += s)
    for (let j = 0; j < n; j += s) {
      const ring = []
      for (let k = 0; k < s; k += j === 0 ? 1 : s) ring.push(id(i + k, j))
      for (let k = 0; k < s; k += i + s === n ? 1 : s)
        ring.push(id(i + s, j + k))
      for (let k = 0; k < s; k += j + s === n ? 1 : s)
        ring.push(id(i + s - k, j + s))
      for (let k = 0; k < s; k += i === 0 ? 1 : s) ring.push(id(i, j + s - k))
      for (let k = 0; k < ring.length; k++)
        indices.push(
          id(i + s / 2, j + s / 2),
          ring[(k + 1) % ring.length],
          ring[k],
        )
    }
  return new T.Uint16BufferAttribute(indices, 1)
}
function terrain(world, tile, material, rng) {
  const { x, z, zone } = tile,
    { step, tile: size } = world.cfg,
    n = size / step
  const [a, b, c] = world.cfg.biomes[zone.biome].grass.map(color)
  const g = new T.PlaneGeometry(size, size, n, n)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position,
    colors = []
  const heights = new Float32Array(p.count)
  for (let i = 0; i < p.count; i++) {
    const u = x + size / 2 + p.getX(i),
      v = z + size / 2 + p.getZ(i)
    const y = world.raw(u, v),
      d = world.shore(u, v),
      f = world.trail(u, v),
      e = world.border(u, v)
    p.setXYZ(i, u, y, v)
    heights[i] = y
    const shade = a
      .clone()
      .lerp(b, noise(u * 0.21, v * 0.21) * 0.68)
      .lerp(c, noise(u * 0.067 + 8, v * 0.067))
    shade
      .lerp(dirt, 1 - smooth(0.74, 1.53, f))
      .lerp(sand, 1 - smooth(0.11, 1.33, d))
      .lerp(bottom, 1 - smooth(-2, 0, d))
    shade.lerp(rock, 1 - smooth(4, 14, e))
    let ao = 1
    for (const o of world.nearby(u, v)) {
      const dx = o.x - u,
        dz = o.z - v
      ao = min(
        ao,
        0.57 +
          0.43 *
            smooth(
              o.r * 0.42,
              o.r * 1.65 + (o.crown || 0.48),
              Math.sqrt(dx * dx + dz * dz),
            ),
      )
    }
    shade.multiplyScalar(
      ao * (0.87 + rng() * 0.14 + 0.13 * noise(u * 0.54, v * 0.54)),
    )
    colors.push(shade.r, shade.g, shade.b)
  }
  tile.heights = heights
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const m = new T.Mesh(g, material)
  m.receiveShadow = true
  return m
}
function grass(world, tile, material, rng) {
  const b = new Batch(),
    size = world.cfg.tile
  const density = world.cfg.biomes[tile.zone.biome].grassDensity
  const pale = color('#b6bb63'),
    dark = color('#697f3a')
  for (let i = 0; i < size * size * 2.15 * density; i++) {
    const x = tile.x + rng() * size,
      z = tile.z + rng() * size
    const d = world.shore(x, z),
      f = world.trail(x, z)
    if (d < -0.56 || f < 0.94 + rng() * 0.52) continue
    const y = world.height(x, z) - 0.05,
      reed = d < 0.53
    const field = noise(x * 0.54, z * 0.54)
    if (reed && field < 0.57) continue
    const h = reed ? 0.45 + rng() * 0.62 : 0.1 + rng() * 0.19 + field * 0.125
    const shade = dark.clone().lerp(pale, 0.26 + 0.65 * rng())
    const root = shade.clone().multiplyScalar(0.47)
    const flower = !reed && field > 0.52 && rng() < 0.135
    for (let j = 0; j < (reed ? 7 : 4); j++) {
      const a = j * 2.4 + field * 6,
        u = x + cos(a) * 0.12,
        v = z + sin(a) * 0.12
      const w = 0.022 + rng() * 0.035
      b.point([u + sin(a) * w, y, v - cos(a) * w], root)
      b.point([u - sin(a) * w, y, v + cos(a) * w], root)
      b.point(
        [u + cos(a) * 0.13, y + h * (0.62 + rng() * 0.53), v + sin(a) * 0.13],
        shade,
        h * 0.155,
      )
    }
    if (flower) {
      const t = rng() < 0.56 ? '#ffefc4' : '#e3ad36'
      for (let j = 0; j < 3; j++) {
        const a = j * 2.4,
          u = x + cos(a) * 0.134,
          v = z + sin(a) * 0.134
        b.shape(
          'ball',
          u,
          y + h * (0.71 + rng() * 0.33),
          v,
          0.053,
          0.035,
          0.055,
          t,
          0.4,
          a,
          0.4,
          h * 0.155,
        )
      }
    }
    if (rng() < 0.02)
      b.shape('ball', x, y, z, 0.25, 0.16, 0.21, '#8b896e', 0, x, 0)
  }
  // Scattered small stones break up the trail.
  for (let i = 0; i < 3800; i++) {
    const x = tile.x + rng() * size,
      z = tile.z + rng() * size
    if (world.trail(x, z) > 1.55 && abs(world.shore(x, z)) > 1.4) continue
    const r = 0.036 + rng() ** 3 * 0.133
    b.shape(
      'ball',
      x,
      world.height(x, z),
      z,
      r,
      r * 0.48,
      r * 0.72,
      rng() > 0.5 ? '#918266' : '#cab58c',
      0.1,
      x,
      0.1,
    )
  }
  return b.build(material, false)
}
export class Landscape {
  constructor(world, scene) {
    this.world = world
    this.scene = scene
    this.near = []
    this.distant = []
    this.wind = matte(true)
    const rigid = matte()
    this.simple = coarseIndex(world.cfg.tile / world.cfg.step)
    for (const tile of world.tiles) {
      const rng = random(tile.seed),
        ground = terrain(world, tile, rigid, rng)
      const group = new Batch(),
        low = new Batch()
      for (const o of world.props)
        if (world.tileAt(o.x, o.z) === tile) {
          prop(group, o, rng, world)
          const { x, y, z, scale: h, type } = o
          if (o.crown) {
            low.tube(x, y - 0.65, z, h * 0.034, 0.04, h * 0.72, '#614d39', 5)
            if (type === 'birch')
              low.shape(
                'ball',
                x,
                y + h * 0.69,
                z,
                h * 0.233,
                h * 0.342,
                h * 0.232,
                '#929d43',
              )
            else
              for (let i = 0; i < 3; i++)
                low.tube(
                  x,
                  y + h * (0.2 + i * 0.18),
                  z,
                  h * (0.174 - i * 0.032),
                  0,
                  h * 0.44,
                  type === 'fir' ? '#36533e' : '#46613a',
                  7,
                )
          } else if (type !== 'bush') prop(low, o, random(tile.seed + x), world)
        }
      const trees = group.build(this.wind)
      const far = low.build(rigid, false, false)
      scene.add(ground, trees, far)
      this.distant.push({
        tile,
        ground,
        trees,
        far,
        full: ground.geometry.index,
      })
    }
  }
  update(p, quality) {
    const s = this.world.cfg.tile
    for (const { tile, ground, trees, far, full } of this.distant) {
      const d = hypot(
        max(0, abs(p.x - tile.x - s / 2) - s / 2),
        max(0, abs(p.z - tile.z - s / 2) - s / 2),
      )
      ground.visible = d < 161
      ground.geometry.setIndex(
        this.simple && d > [19, 34, 55][quality] ? this.simple : full,
      )
      trees.visible = d < [30, 58, 83][quality]
      far.visible = ground.visible && !trees.visible
      trees.castShadow = d < 45
      if (d < [13, 23, 32][quality]) {
        if (!tile.detail) {
          tile.detail = grass(
            this.world,
            tile,
            this.wind,
            random(tile.seed + 734267),
          )
          tile.detail.layers.set(1)
          this.scene.add(tile.detail)
        }
        tile.detail.visible = true
      } else if (tile.detail) {
        tile.detail.visible = false
        if (d > 60) {
          this.scene.remove(tile.detail)
          tile.detail.geometry.dispose()
          tile.detail = null
        }
      }
    }
  }
}
