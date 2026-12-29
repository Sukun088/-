import * as T from 'three'
import { Batch, matte, color } from './geometry.js'
import { scenery, backdrop } from './Biomes.js'
import { count, laneColor, laneGap } from './Course.js'
import { sin, cos, PI } from './math.js'
const plank = '#aa7141',
  end = '#e9d4a1'
const tops = [plank, '#936439', '#818886', '#b78050', '#c87443']
function arrow(b, x, y, z, s, c) {
  for (const j of [-1, 1])
    b.box(
      x + j * 0.16 * s,
      y + 0.02,
      z,
      0.13 * s,
      0.026,
      0.58 * s,
      c,
      0,
      j * 0.85,
    )
}
function surface(b, p, l) {
  const { w, d, k, mode } = p,
    c = laneColor[k]
  if (l === 0 && k !== 1) {
    b.shape(
      'stone',
      0,
      -0.46,
      0,
      w * 0.65,
      0.42,
      d * 0.66,
      k === 0 ? '#736f61' : '#606765',
      0,
      0.18,
      0.09,
    )
    b.box(0, -0.12, 0, w, 0.235, d, k === 0 ? '#90a162' : '#9d9a83')
    for (let i = 0; i < 4; i++)
      b.shape(
        'ball',
        (i - 1.5) * w * 0.23,
        -0.23,
        d * 0.41,
        0.16,
        0.16,
        0.14,
        '#868273',
      )
  } else if (l === 1 && p.round) {
    const r = w * 0.5,
      cap = k === 0
    b.tube(
      0,
      -1.58,
      0,
      r * 0.24,
      r * 0.32,
      1.22,
      cap ? '#decf9f' : '#60422e',
      10,
    )
    b.tube(0, -0.66, 0, r * 0.41, r, 0.48, cap ? '#d4b58c' : '#865636', 14)
    b.tube(0, -0.18, 0, r, r, 0.18, cap ? '#b85231' : '#bf9154', 16)
    if (cap)
      for (let i = 0; i < 8; i++)
        b.tube(
          r * 0.75 * cos(i * 0.79),
          0,
          r * 0.75 * sin(i * 0.79),
          0.098,
          0.1,
          0.012,
          '#f3d5a4',
        )
    else
      for (let i = 0; i < 3; i++)
        b.tube(
          0,
          0.003 * i,
          0,
          r * (0.83 - i * 0.21),
          r * (0.83 - i * 0.21),
          0.004,
          i % 2 ? '#a57d45' : '#d9b87b',
          16,
        )
  } else if (l === 2) {
    b.box(0, -0.34, 0, w, 0.62, d, k === 0 ? '#ae6737' : '#515b61')
    b.box(
      0,
      -0.055,
      0,
      w + 0.03,
      0.105,
      d + 0.03,
      mode === 'lift' ? '#d49736' : '#a9acad',
    )
    if (mode === 'lift') {
      b.box(0, -0.46, 0, w * 0.7, 0.81, d * 0.7, '#394042')
      for (let i = -2; i <= 2; i++)
        b.box(i * w * 0.175, 0.01, 0, 0.12, 0.02, d * 0.86, '#403627', 0, -0.24)
    } else
      for (const side of [-1, 1])
        b.box(side * 0.37 * w, -0.31, d * 0.509, 0.09, 0.36, 0.04, '#959b9b')
  } else if (l === 3 && p.round) {
    b.tube(0, -1.32, 0, w * 0.43, w * 0.5, 1.32, '#9e532e', 12)
    for (const y of [-1.03, -0.31])
      b.tube(0, y, 0, w * 0.51, w * 0.51, 0.15, '#4a5958', 12)
    b.tube(0, -0.057, 0, w * 0.5, w * 0.5, 0.057, '#d19d65', 12)
  } else if (l === 4) {
    const col = ['#ac4531', '#556f67', '#396283', '#be8138'][(p.i + p.n) % 4]
    if (k === 0) {
      b.box(0, -w * 0.44, 0, w, w * 0.88, d, col)
      b.box(0, -w * 0.435, d * 0.501, w * 0.71, w * 0.58, 0.04, end)
      b.box(0, -w * 0.435, d * 0.518, w * 0.32, w * 0.31, 0.04, col)
    } else if (k === 1) {
      b.box(0, -0.28, 0, w, 0.51, d, '#e6d6ab')
      for (const y of [-0.058, -0.56])
        b.box(0, y, 0, w + 0.09, 0.112, d + 0.09, col)
      b.box(-w * 0.5, -0.28, 0, 0.12, 0.55, d, col)
    } else {
      b.box(0, -0.34, 0, w, 0.68, d, '#3c3633')
      b.box(0, -0.115, 0, w, 0.23, d, '#f2ead2')
      b.box(0.24, -0.005, -0.36, 0.68, 0.05, 0.14, '#414041')
    }
  } else {
    const logs = l === 1
    for (let i = 0; i < 5; i++)
      b.box(
        0,
        -0.117,
        (i - 2) * d * 0.2,
        w,
        0.23,
        d * 0.195,
        logs ? '#8d623e' : plank,
      )
    for (const j of [-1, 1]) {
      b.box(j * w * 0.36, -0.25, 0, 0.156, 0.21, d + 0.16, '#694b32')
      if (logs) {
        b.tube(j * w * 0.46, -0.55, 0, 0.056, 0.043, 0.98, '#84734d', 5)
        b.shape('ball', j * w * 0.47, 0.39, 0, 0.13, 0.12, 0.23, '#628845')
      }
    }
  }
  if (!p.round)
    for (const side of [-1, 1])
      b.box(0, -0.056, side * d * 0.5, w, 0.119, 0.068, c)
  if (mode === 'spring') {
    b.tube(0, -0.064, 0, 0.88, 0.88, 0.08, '#276657', 16)
    for (const j of [-0.27, 0.22]) arrow(b, 0, 0.026, j, 1.3, '#fff2ba')
  } else if (mode === 'crack') {
    for (const side of [-1, 1])
      b.box(
        0,
        0.022,
        0,
        0.092,
        0.02,
        Math.min(w, d) * 0.88,
        '#ffe5b8',
        0,
        side * 0.78,
      )
  } else if (mode === 'slide' || mode === 'wave') {
    for (const side of [-1, 1])
      b.box(side * 0.24, 0.019, 0, 0.13, 0.023, 0.4, end)
  } else if (mode === 'sweep') {
    for (const side of [-1, 1])
      b.box(0, 0.022, side * 0.42, w * 0.8, 0.025, 0.134, '#be4624')
  }
}
function board(b, p, l) {
  if (!p.deck) return surface(b, p, l)
  const { w, d, k } = p,
    c = p.deck ? '#f2e0ac' : laneColor[k],
    top = tops[l]
  b.box(0, -0.32, 0, w, 0.42, d, '#5e4839')
  const num = [12, 9, 5, 14, 8][l]
  for (let i = 0; i < num; i++) {
    const mat =
      l === 4 ? ['#866447', '#936e4f', '#b38555', '#ac7c4f'][i % 4] : top
    b.box(
      0,
      -0.095,
      ((i + 0.5) * d) / num - d * 0.5,
      w,
      0.19,
      d / num - 0.017,
      color(mat).multiplyScalar(i % 2 ? 0.98 : 1.07),
    )
  }
  for (const s of [-1, 1]) {
    b.box(0, -0.04, s * (d / 2 - 0.056), w, 0.1, 0.11, c)
    b.box(s * (w / 2 - 0.05), -0.214, 0, 0.103, 0.44, d, c)
  }
  if (l === 1) {
    for (let j = -4; j <= 4; j++) {
      b.tube(2.4 * j, -1.8, 0, 1.25, 1.2, 1.28, '#62402b', 9)
      for (const sign of [-1, 1])
        b.shape(
          'ball',
          2.4 * j,
          -0.64,
          sign * 3.29,
          0.93,
          0.42,
          0.57,
          j % 2 ? '#63733b' : '#788646',
        )
    }
  } else if (l === 2) {
    for (const sign of [-1, 1]) {
      b.box(sign * 10.2, 0.009, 0, 1.02, 0.016, d - 0.24, '#cc9834')
      for (let j = -4; j <= 4; j++)
        b.box(sign * 10.2, 0.02, 0.66 * j, 0.97, 0.01, 0.26, '#3c413f', 0, 0.4)
      for (let j = -3; j <= 3; j++)
        b.box(sign * 5.2, 0.008, j * 0.92, 0.11, 0.011, 0.6, '#ebd8ac')
    }
  } else if (l === 3) {
    for (let j = -4; j <= 4; j++) {
      b.tube(2.4 * j, -1.92, 0, 0.91, 0.96, 1.4, '#98552e', 12)
      b.tube(2.4 * j, -1.58, 0, 0.98, 0.98, 0.18, '#474a43', 12)
    }
    for (const s of [-1, 1]) {
      b.tube(s * 10, 0, 0, 0.63, 0.63, 0.096, '#b24e32', 20)
      b.tube(s * 10, 0.096, 0, 0.42, 0.42, 0.012, '#eedaae', 20)
      b.tube(s * 10, 0.108, 0, 0.25, 0.25, 0.012, plank, 20)
    }
  } else if (l === 4) {
    b.box(0, -1, 0, w * 0.99, 1, d * 0.98, '#dece9c')
    b.box(0, -1.56, 0, w, 0.2, d, '#855337')
    for (let j = -11; j <= 11; j++)
      b.box(j * 0.91, 0.016, 2.84, 0.86, 0.023, 1.03, '#eadfbd')
    for (let j = -10; j <= 10; j++)
      if (![2, 6].includes((j + 14) % 7))
        b.box(j * 0.91 + 0.45, 0.032, 2.56, 0.36, 0.033, 0.59, '#3e342d')
  }
  for (const s of [-1, 1]) {
    for (const j of [-1, 1])
      b.tube(s * 10.97, -4.7, j * 2.45, 0.31, 0.31, 5.12, '#6b4935')
    b.tube(s * 10.89, 0, -2.41, 0.075, 0.061, 4.1, '#735238')
    for (let j = 0; j < 5; j++)
      b.box(
        s * (10.91 + 0.21 * j),
        3.47,
        -2.41 + 0.103 * sin(j * 1.46),
        0.24,
        1.04,
        0.05,
        j === 1 ? end : '#b95333',
      )
  }
  if (p.n === count) arrow(b, 0, 0.006, 1.63, 1.72, '#fff5d8')
  if (p.n < count)
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * laneGap
      b.box(x, 0.004, -1.46, 2.36, 0.017, 2.9, laneColor[k])
      arrow(b, x, 0.006, -2.11, 1.34, end)
      arrow(b, x, 0.006, -1.52, 1.34, end)
    }
}
function portal() {
  const g = new T.Group()
  const frame = new T.Mesh(
    new T.TorusGeometry(2.48, 0.24, 8, 40),
    new T.MeshLambertMaterial({ color: 0xb98444 }),
  )
  const mist = new T.Mesh(
    new T.CircleGeometry(2.39, 48),
    new T.MeshBasicMaterial({
      color: 0xe2d7af,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.53,
    }),
  )
  g.add(frame, mist)
  for (let j = 0; j < 3; j++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(2.23 - j * 0.24, 0.043, 6, 36, 4.8),
      new T.MeshBasicMaterial({ color: 0xffedba }),
    )
    ring.rotation.z = j * 2.09
    g.add(ring)
  }
  return g
}
export class TrackView {
  constructor(course, scene, sky) {
    this.world = course
    this.scene = scene
    this.sky = sky
    this.slices = new Map()
    this.terrain = new Map()
    this.mat = matte()
    this.plant = matte(true)
    const l = course.level
    this.coin = new T.CylinderGeometry(0.34, 0.34, 0.116, 18)
    this.coin.rotateX(PI / 2)
    this.gold = new T.MeshStandardMaterial({
      color: 0xffbf30,
      roughness: 0.72,
      metalness: 0.05,
    })
    this.line = new T.TorusGeometry(0.255, 0.022, 5, 20)
    this.trim = new T.MeshBasicMaterial({ color: 0xffe895 })
    this.pin = new T.BoxGeometry(0.098, 0.302, 0.02)
    this.bar = new T.BoxGeometry(1, 0.17, 0.18)
    this.red = new T.MeshLambertMaterial({ color: '#cc4327' })
    scene.fog = new T.FogExp2(
      ['#d6dfdc', '#9ea894', '#c6ced1', '#cedce4', '#e2ceb2'][l],
      [0.012, 0.021, 0.013, 0.0095, 0.014][l],
    )
    if (l === 3 || l === 4)
      sky.back.slice(1).forEach((m) => (m.visible = false))
    if (l === 4) sky.sun.intensity = 1.6
    if (l === 3) {
      sky.waters.forEach((w) => w.scale.setScalar(74))
      sky.back[0].scale.setScalar(12)
    }
    if (l === 1 || l === 4) {
      scene.fog.density = 0.016
      scene.add(backdrop(l, this.plant))
    }
  }
  build(n, tiles) {
    const group = new T.Group(),
      items = []
    for (const p of tiles) {
      const b = new Batch()
      board(b, p, this.world.level)
      const obj = b.build(this.mat)
      group.add(obj)
      let coin, bar, gate
      if (p.coin) {
        coin = new T.Mesh(this.coin, this.gold)
        const ring = new T.Mesh(this.line, this.trim),
          mark = new T.Mesh(this.pin, this.trim)
        ring.position.z = 0.062
        mark.position.z = 0.068
        coin.add(ring, mark)
        obj.add(coin)
      }
      if (p.mode === 'sweep') {
        bar = new T.Mesh(this.bar, this.red)
        bar.scale.x = 1.42 * p.w
        obj.add(bar)
      }
      if (p.deck && n === count) {
        gate = portal()
        gate.position.set(0, 2.23, -0.7)
        obj.add(gate)
      }
      items.push({ p, obj, coin, bar, gate })
    }
    this.scene.add(group)
    this.slices.set(n, { group, items })
  }
  drop(n) {
    const { group, items } = this.slices.get(n)
    this.scene.remove(group)
    for (const { obj, gate } of items) {
      obj.geometry.dispose()
      if (gate)
        gate.children.forEach((m) => {
          m.geometry.dispose()
          m.material.dispose()
        })
    }
    this.slices.delete(n)
  }
  update(player, s) {
    const w = this.world,
      t = w.t
    for (const n of this.slices.keys()) if (!w.sectors.has(n)) this.drop(n)
    for (const [n, tiles] of w.sectors)
      if (!this.slices.has(n)) this.build(n, tiles)
    for (const [k, m] of this.terrain)
      if (Math.abs(k - w.center) > 3) {
        this.scene.remove(m)
        m.traverse((o) => o.geometry?.dispose())
        this.terrain.delete(k)
      }
    for (let j = w.center - 3; j <= w.center + 3; j++)
      if (!this.terrain.has(j)) {
        const mesh = scenery(w.level, j, this.plant, this.sky)
        this.terrain.set(j, mesh)
        this.scene.add(mesh)
      }
    for (const { items } of this.slices.values())
      for (const { p, obj, coin, bar, gate } of items) {
        obj.position.set(p.x, p.y, p.z)
        obj.rotation.y = -p.a
        obj.visible = !p.gone && Math.abs(player.z - p.z) < 109
        obj.rotation.z =
          p.brokenAt && !p.gone
            ? sin(t * 43) * 0.043
            : p.mode === 'wave'
              ? 0.052 * sin(p.phase + w.t * p.rate)
              : 0
        if (coin) {
          coin.visible = !s.taken[p.id]
          coin.position.y = 0.96 + 0.115 * sin(t * 2.3 + p.i)
          coin.rotation.y = sin(t * 1.85 + p.i * 0.45) * 1.18
        }
        if (bar) {
          bar.position.y = 0.32
          bar.rotation.y = p.rate * t + p.phase
        }
        if (gate) gate.rotation.z = t * 0.82
      }
    for (const water of this.sky.waters) water.position.z = player.z
  }
}
