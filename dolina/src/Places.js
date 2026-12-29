import * as T from 'three'
import { Batch, matte, color } from './geometry.js'
import { Hiker } from './Actors.js'
import { Player } from './Player.js'
import { sites } from './FreeMap.js'
import { random } from './math.js'

const wood = '#805239',
  dark = '#493426',
  cream = '#e2c58d',
  red = '#a3432c',
  green = '#4b5b49',
  tin = '#75786d'
function object(x, z, radius, height, fn) {
  return {
    x,
    z,
    radius,
    height,
    build(b, o) {
      const box = (u, y, v, ...args) => b.box(x + u, o.y + y, z + v, ...args)
      const stone = (u, y, v, ...args) =>
        b.shape('stone', x + u, o.y + y, z + v, ...args)
      fn(box, stone)
    },
  }
}
function cottage(x, z) {
  return object(x, z, 4.35, 5.8, (box) => {
    box(0, 0.03, 0, 6.8, 2.2, 5.5, dark)
    for (let i = 0; i < 12; i++)
      box(0, 0.31 + i * 0.24, 0, 6.6, 0.235, 5.4, i % 2 ? wood : '#945e3e')
    for (let i = 0; i < 9; i++)
      box(0, 3.16 + i * 0.23, 0, 6.6 - i * 0.76, 0.235, 5.4, wood)
    for (const s of [-1, 1]) {
      box(s * 1.91, 4.14, 0, 4.7, 0.22, 6.6, red, 0, 0, -s * 0.53)
      for (let j = -3; j <= 3; j++)
        box(s * 1.91, 4.26, j, 4.65, 0.06, 0.05, '#7c3829', 0, 0, -s * 0.53)
      for (const t of [-1, 1])
        box(s * 3.26, 1.47, t * 2.67, 0.24, 3.24, 0.25, dark)
      box(s * 1.98, 1.83, 2.76, 1.51, 1.41, 0.12, cream)
      box(s * 1.98, 1.83, 2.84, 1.34, 1.25, 0.1, '#37474a')
      box(s * 1.98, 1.83, 2.92, 0.067, 1.33, 0.08, cream)
      box(s * 1.98, 1.83, 2.92, 1.43, 0.067, 0.08, cream)
    }
    box(0, 1.37, 2.85, 1.39, 2.55, 0.15, dark)
    box(0.51, 1.4, 2.97, 0.09, 0.09, 0.11, cream)
    box(2, 4.63, -1.3, 0.75, 3, 0.72, '#615548')
    box(2, 6.1, -1.3, 0.98, 0.16, 0.89, dark)
  })
}
export const buildings = [
  cottage(-37, -22),
  object(-37, -18, 0.61, 0.96, (box, stone) => {
    box(0, 0.3, 0, 1, 0.78, 0.76, wood)
    box(0, 0.7, 0, 1.1, 0.08, 0.84, cream)
    for (let i = 0; i < 5; i++)
      stone(0, 0.8 + i * 0.043, 0, 0.31, 0.066, 0.32, i % 2 ? red : dark)
  }),
  object(20, 17, 1.72, 1, (box, stone) => {
    stone(0, 0.09, 0, 2.28, 0.46, 0.83, wood)
    box(0, 0.39, 0, 3.59, 0.12, 1.24, dark)
    for (const s of [-1, 1]) {
      box(0, 0.52, s * 0.62, 3.5, 0.27, 0.1, '#c4844c')
      box(s, 0.58, 0, 0.36, 0.09, 1.26, cream)
      box(s * 1.89, 0.49, 0, 0.58, 0.27, 1.01, wood)
    }
    box(0, 0.68, 0, 0.73, 0.48, 0.54, green)
    box(0, 0.92, 0, 0.76, 0.07, 0.57, dark)
    for (const s of [-1, 1])
      box(s * 0.23, 1, 0, 0.08, 0.13, 0.09, s > 0 ? red : tin)
  }),
  object(30, -23.8, 0.7, 1.8, (box, stone) => {
    box(0, 0.37, 0, 1.18, 1.02, 0.75, wood)
    box(0, 1.22, 0, 1.13, 0.64, 0.59, green)
    box(0, 1.22, 0.32, 0.99, 0.5, 0.05, dark)
    for (let j = 0; j < 6; j++)
      box(-0.2, 1.05 + j * 0.058, 0.37, 0.43, 0.024, 0.05, tin)
    box(0.26, 1.32, 0.37, 0.34, 0.14, 0.05, cream)
    stone(0.27, 1.12, 0.38, 0.1, 0.09, 0.09, tin)
    box(0.4, 2.12, 0, 0.044, 1.45, 0.042, dark, 0, 0, -0.19)
  }),
  object(78, -48, 0.56, 2.7, (box) => {
    box(0, 1.17, 0, 0.27, 3.1, 0.26, wood)
    box(0, 1.39, 0.16, 1.07, 0.86, 0.52, green)
    box(0, 1.83, 0.16, 1.4, 0.09, 0.83, tin)
    box(0, 2.35, 0, 0.64, 0.69, 0.37, red)
    for (const k of [-1, 1]) {
      box(0, 2.54, k * 0.19, 0.33, 0.065, 0.03, cream)
      box(0, 2.32, k * 0.19, 0.061, 0.43, 0.03, cream, 0, 0, -k * 0.56)
    }
  }),
  object(6.9, 21, 1.58, 2, (box) => {
    for (const s of [-1, 1]) {
      box(s * 0.77, 0.95, 0, 2.56, 0.065, 3.3, '#bb813f', 0, 0, -s * 0.91)
      box(s * 0.76, 0.94, -1.56, 2.55, 0.08, 0.105, dark, 0, 0, -s * 0.91)
    }
    box(0, 0.04, 0, 3, 0.095, 3.31, green)
    box(0, 1, 1.6, 0.08, 2, 0.08, dark)
  }),
  object(2.95, 17.8, 0.32, 1.82, () => {}),
]
export function leila({ scene, world }) {
  const m = new Hiker(scene, 'leila'),
    p = new Player(world)
  p.x = sites.camp.x
  p.z = sites.camp.z
  p.y = world.height(p.x, p.z)
  return {
    update(dt, player) {
      p.yaw = Math.atan2(player.x - p.x, p.z - player.z)
    },
    sync(t, player) {
      m.sync(p, t, Math.hypot(player.x - p.x, player.z - p.z) < 95)
    },
  }
}
export class Details {
  constructor(scene, w) {
    const rng = random(630),
      b = new Batch()
    const y = w.height(-37, -22)
    b.tube(-32.4, y - 1, -21, 0.086, 0.06, 8.6, dark)
    b.box(-31.5, y + 7, -21, 1.8, 1, 0.04, red)
    b.box(-31.5, y + 7, -21, 0.23, 0.69, 0.08, cream)
    b.box(-31.5, y + 7, -21, 0.69, 0.23, 0.08, cream)
    this.flag = b.build(matte())
    scene.add(this.flag)
    const garden = new Batch()
    for (let i = 0; i < 130; i++) {
      const x = 2 + rng() * 3,
        z = 18 + rng() * 3,
        y = w.height(x, z)
      const h = 0.32 + rng() * 0.25
      garden.tube(x, y, z, 0.018, 0.012, h, '#616a37', 4)
      garden.shape(
        'ball',
        x,
        y + h,
        z,
        0.082,
        0.086,
        0.08,
        [red, cream, '#d89739'][i % 3],
        0,
        0,
        0,
        0.064,
      )
    }
    this.garden = garden.build(matte(true))
    scene.add(this.garden)
    this.birds = Array.from({ length: 6 }, (_, i) => {
      const bird = new T.Group()
      for (const s of [-1, 1]) {
        const wing = new Batch()
        wing.tri(
          [0, 0, 0.17],
          [s * 0.84, 0.09, 0.23],
          [0, 0, -0.18],
          color('#3d4037'),
        )
        wing.tri(
          [s * 0.84, 0.09, 0.23],
          [s * 0.35, 0.05, 0.29],
          [0, 0, 0.17],
          color('#3d4037'),
        )
        bird.add(wing.build(matte(), false, false))
      }
      scene.add(bird)
      return bird
    })
  }
  sync(t, state) {
    this.flag.visible = true
    this.garden.visible = true
    this.birds.forEach((bird, i) => {
      const a = t * 0.14 + 0.31 + 0.083 * i
      bird.position.set(
        13 + Math.cos(a) * (36 + i * 1.14),
        12 + i * 0.76 + Math.sin(a * 4),
        -12 - Math.sin(a) * (36 + i * 0.4),
      )
      bird.rotation.y = a
      bird.children.forEach(
        (w, k) =>
          (w.rotation.z = (k ? 1 : -1) * (0.18 + Math.sin(t * 6 + i) * 0.35)),
      )
    })
  }
}
