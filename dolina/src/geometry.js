import * as T from 'three'
import { sin, cos, PI, mix, random } from './math.js'
export const color = (c) => new T.Color(c)
export const clock = { value: 0 }
export function matte(wind = false) {
  const m = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  if (wind)
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = clock
      s.vertexShader =
        'uniform float uTime; attribute float sway;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n transformed.x+=sway*(sin(position.z*0.87+position.x*.43+uTime*1.8)+.4*sin(position.x*1.7+uTime*2.2));',
        )
    }
  m.customProgramCacheKey = () => (wind ? 'wind' : 'rigid')
  return m
}
const shapes = {
  stone: new T.DodecahedronGeometry(1, 0),
  box: new T.BoxGeometry().toNonIndexed(),
  ball: new T.IcosahedronGeometry(1, 0),
}
const vec = new T.Vector3(),
  rotation = new T.Euler()
export class Batch {
  constructor() {
    this.p = []
    this.c = []
    this.w = []
  }
  point(p, c, s = 0) {
    this.p.push(...p)
    this.c.push(c.r, c.g, c.b)
    this.w.push(s)
  }
  tri(a, b, c, t, wind = 0) {
    this.point(a, t, wind)
    this.point(b, t, wind)
    this.point(c, t, wind)
  }
  build(mat, cast = true, receive = true) {
    const g = new T.BufferGeometry()
    for (const [n, A, k] of [
      ['position', this.p, 3],
      ['color', this.c, 3],
      ['sway', this.w, 1],
    ])
      g.setAttribute(n, new T.Float32BufferAttribute(A, k))
    g.computeVertexNormals()
    const obj = new T.Mesh(g, mat)
    obj.castShadow = cast
    obj.receiveShadow = receive
    return obj
  }
  shape(type, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, wind = 0) {
    const points = shapes[type].attributes.position
    rotation.set(rx, ry, rz)
    const t = color(c)
    const q = new T.Quaternion().setFromEuler(rotation)
    for (let i = 0; i < points.count; i++) {
      vec
        .fromBufferAttribute(points, i)
        .multiply(new T.Vector3(w, h, d))
        .applyQuaternion(q)
      this.point([x + vec.x, y + vec.y, z + vec.z], t, wind)
    }
  }
  box(...v) {
    this.shape('box', ...v)
  }
  tube(x, y, z, r1, r2, h, c, n = 7) {
    const t = color(c)
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        b = ((i + 1) * 2 * PI) / n
      const p = [x + cos(a) * r1, y, z + sin(a) * r1],
        q = [x + cos(b) * r1, y, z + sin(b) * r1],
        u = [x + cos(a) * r2, y + h, z + sin(a) * r2],
        v = [x + cos(b) * r2, y + h, z + sin(b) * r2]
      this.tri(p, u, q, t)
      this.tri(q, u, v, t)
      this.tri(u, [x, y + h, z], v, t)
    }
  }
}
function pine(batch, o, rng) {
  const { x, y, z, scale: h } = o,
    wide = o.type === 'pine'
  batch.tube(x, y - 0.6, z, h * 0.034, h * 0.008, h * 0.94, '#66503a')
  const base = color(wide ? '#36553b' : '#304d3e').lerp(
    color('#637d43'),
    rng() * 0.62,
  )
  const levels = wide ? 5 : 7
  for (let i = 0; i < levels; i++) {
    const f = i / levels,
      r = h * (0.17 - 0.112 * f) * (wide ? 1 : 0.88),
      by = y + h * ((wide ? 0.245 : 0.16) + f * (wide ? 0.6 : 0.71))
    const peak = [x, Math.min(y + h, by + h * (wide ? 0.32 : 0.255)), z]
    const ring = [],
      n = 16,
      offset = rng() * 6
    for (let j = 0; j < n; j++) {
      const a = offset + (2 * PI * j) / n,
        s = r * (j % 2 ? 0.75 : 1) * (0.88 + rng() * 0.26)
      ring.push([
        x + s * cos(a),
        by + r * (rng() * 0.26 + (j % 2 ? 0.21 : 0)),
        z + s * sin(a),
      ])
    }
    for (let j = 0; j < n; j++) {
      const a = ring[j],
        b = ring[(j + 1) % n]
      const c = base.clone().multiplyScalar(0.78 + f * 0.52 + rng() * 0.18)
      batch.tri(a, peak, b, c, 0.025 + 0.06 * f)
      batch.tri(a, b, [x, by + r * 0.35, z], c.multiplyScalar(0.59), 0.02)
    }
  }
}
function birch(batch, o, rng) {
  const { x, y, z, scale: h } = o
  batch.tube(x, y - 0.6, z, h * 0.025, 0.045, h * 0.91, '#c8bea1')
  for (let i = 0; i < 9; i++)
    batch.tube(
      x,
      y + h * i * 0.058,
      z,
      h * (0.026 - i * 0.0014),
      h * (0.026 - i * 0.0014),
      0.075,
      '#665c49',
    )
  const base = color('#829744').lerp(color('#b8b644'), rng() * 0.68)
  for (let i = 0; i < 12; i++) {
    const f = i / 12,
      a = i * 2.4,
      r = h * (0.145 - f * 0.11)
    const u = x + cos(a) * r,
      v = z + sin(a) * r
    batch.shape(
      'ball',
      u,
      y + h * (0.5 + 0.4 * f),
      v,
      h * 0.14,
      h * 0.18,
      h * 0.135,
      base.clone().multiplyScalar(0.77 + rng() * 0.28 + f * 0.29),
      rng(),
      a,
      0.1,
      0.074,
    )
  }
}
export function prop(batch, o, rng, world) {
  const { x, y, z, scale: s, type } = o
  if (o.build) return o.build(batch, o, world)
  if (type === 'pine' || type === 'fir') pine(batch, o, rng)
  if (type === 'birch') birch(batch, o, rng)
  if (type === 'rock') {
    batch.shape(
      'stone',
      x,
      y + 0.16 * s,
      z,
      s * 1.12,
      s * 0.79,
      s * 1.03,
      color('#78766b').lerp(color('#a39e89'), rng()),
      0.17,
      rng() * 5,
      0.1,
    )
  }
  if (type === 'bush') {
    for (let i = 0; i < 5; i++)
      batch.shape(
        'ball',
        x + cos(i * 2.4) * s * 0.57,
        y + s * (i === 4 ? 0.51 : 0.27),
        z + sin(i * 2.4) * s * 0.48,
        s * 0.59,
        s * 0.62,
        s * 0.66,
        color('#506435').lerp(color('#80953f'), rng()),
        rng(),
        rng(),
        0.5,
        0.04,
      )
  }
  const wood = '#765032',
    beam = '#523a26'
  const box = (a, b, c, w, h, d, t, rx = 0, ry = 0, rz = 0) =>
    batch.box(x + a, y + b, z + c, w, h, d, t, rx, ry, rz)
  if (type === 'sign') {
    box(0, 0.92, 0, 0.14, 2.45, 0.14, beam)
    for (let j = 0; j < 2; j++) {
      const h = 1.89 - j * 0.36,
        k = j ? 1 : -1
      box(0, h, 0.09, 1.25, 0.26, 0.095, j ? '#9a6b3d' : '#84532e')
      box(0, h, 0.145, 0.71, 0.035, 0.015, '#eadbb1')
      for (const m of [-1, 1])
        box(
          k * 0.328,
          h + 0.052 * m,
          0.145,
          0.18,
          0.038,
          0.017,
          '#eadbb1',
          0,
          0,
          -k * m * 0.7,
        )
    }
  }
  if (type === 'fence') {
    for (let i = 0; i <= 3; i++) {
      const a = -i * 1.58,
        b = -i * 0.84,
        dy = world.height(x + a, z + b) - y
      box(a, dy + 0.47, b, 0.145, 1.48, 0.15, wood, 0, -0.48)
      if (i < 3) {
        const slope = world.height(x + a - 1.58, z + b - 0.84) - y - dy
        for (const h of [0.39, 0.86])
          box(
            a - 0.79,
            dy + h + slope / 2,
            b - 0.42,
            1.89,
            0.13,
            0.1,
            wood,
            0,
            -0.489,
            -Math.atan2(slope, 1.79),
          )
      }
    }
  }
  if (type === 'tower') {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        box(i * 1.5, 2.1, j * 1.5, 0.32, 7.8, 0.32, beam)
        box(i * 1.5, 3, 0, 0.15, 5.8, 0.17, wood, j * 0.56)
        box(0, 3, j * 1.5, 0.16, 5.8, 0.16, wood, 0, 0, i * 0.56)
      }
    box(0, 6, 0, 5, 0.3, 5, wood)
    box(0, 7.5, 0, 3.65, 2.8, 3.65, '#aa703b')
    box(0, 8, 0, 3.7, 1, 3.7, '#374043')
    for (const i of [-1, 1]) {
      box(i * 1.17, 9.35, 0, 2.93, 0.24, 5.3, '#884632', 0, 0, -i * 0.45)
      for (let j = -2; j <= 2; j++) {
        box(j * 0.87, 7.9, i * 1.88, 0.12, 1.47, 0.12, beam)
        box(i * 1.88, 7.9, j * 0.87, 0.12, 1.47, 0.12, beam)
      }
    }
    box(1.1, 9.7, -1, 0.38, 2, 0.44, beam)
  }
}
