import { random, clamp, sin, cos, PI } from './math.js'
export const names = [
  'Озёра',
  'Дремучий лес',
  'Город',
  'Океан',
  'Большая комната',
]
export const summits = [
  'Хрустальный пик',
  'Крона исполина',
  'Крыша небоскрёба',
  'Старый маяк',
  'Верхняя полка',
]
export const paths = [
  ['Камни', 'Мостки', 'Пороги'],
  ['Грибы', 'Ветви', 'Пни'],
  ['Балки', 'Лифты', 'Крыши'],
  ['Бочки', 'Плоты', 'Паруса'],
  ['Кубики', 'Книги', 'Клавиши'],
]
export const hints = [
  'Прыгай вверх по каскаду. Мокрые камни двигаются.',
  'Не задерживайся на опорах с крестом.',
  'На лифт прыгай внизу, с него — наверху.',
  'Следи за волной. Лови попутное движение.',
  'Двойная стрелка на пружине усиливает прыжок.',
]
// After the opening climbs, special sections alternate with standard ones.
export function challenge(l, n) {
  if (n < 3 || n === count) return ''
  const variant = n % 8
  if (variant === 3 || variant === 7)
    return [
      'Быстрина · камни расходятся в стороны',
      'Листопад · хрупкие опоры идут парами',
      'Этажи · череда грузовых лифтов',
      'Шторм · короткие быстрые волны',
      'Батуты · две пружины подряд',
    ][l]
  if (variant === 5)
    return [
      'Переправа · опоры движутся вверх и вниз',
      'Лианы · качание в такт',
      'Стройка · перепрыгивай перекладины',
      'Прилив · движение поперёк волны',
      'Лестница · пружины ближе к финишу',
    ][l]
  return ''
}
export const count = 128
export const laneColor = ['#367266', '#bd7d26', '#a4422c']
export const baseY = [8, 10, 17, 9, 12]
export const gain = [8, 9, 10, 10, 14]
export const top = (l) => gain[l] * count
export const laneGap = 7.5
export const point = (o, side, fwd) => ({
  x: o.x + cos(o.a) * side + sin(o.a) * fwd,
  z: o.z + sin(o.a) * side - cos(o.a) * fwd,
})
// Orthonormal horizontal frames indexed by continuous checkpoint number.
export function pathFrame(l, t) {
  let x = 0,
    z = 0,
    a = 0
  if (l === 0) {
    x = 8 * sin(1.13 * t)
    z = -46 * t
    a = Math.atan2(9.04 * cos(1.13 * t), 46)
  } else if (l === 1) {
    a = (t * PI * 2) / 5
    x = 34 * (1 - cos(a))
    z = -34 * sin(a)
  } else if (l === 2) {
    x = 7 * cos(t * PI)
    z = -42 * t
    a = Math.atan2(-7 * PI * sin(PI * t), 42)
  } else if (l === 3) {
    // Alternating port and starboard arcs. Match the tangent at each join.
    const n = Math.floor(t),
      sgn = n % 2 === 0 ? 1 : -1
    a = sgn * (t - n - 0.5) * 1.36
    x = sgn * 32 * (cos(0.68) - cos(a))
    z = -32 * ((2 * n + 1) * sin(0.68) + sgn * sin(a))
  } else {
    // Staircase around a book tower with four straight and four rounded sides.
    const side = Math.floor(t / 2),
      u = t - 2 * side,
      b = (-side * PI) / 2
    const turn = (Math.max(0, u - 1) * PI) / 2
    a = b - turn
    const dx = 26 * (cos(turn) - 1),
      dz = -42 * Math.min(u, 1) - 26 * sin(turn)
    x = -47 + cos(b) * (47 + dx) - sin(b) * (21 + dz)
    z = -21 + sin(b) * (47 + dx) + cos(b) * (21 + dz)
  }
  return { x, z, a, y: baseY[l] + gain[l] * t, t }
}
export const checkpoint = (l, n) => ({
  ...pathFrame(l, n),
  deck: true,
  id: 'd' + n,
  n,
  w: 22.8,
  d: 6.8,
})
export function inside(p, x, z, margin = 0) {
  const dx = x - p.x,
    dz = z - p.z
  if (p.round) return dx * dx + dz * dz <= (p.w * 0.5 + margin) ** 2
  const a = p.a || 0
  return (
    Math.abs(dx * cos(a) + dz * sin(a)) <= p.w / 2 + margin &&
    Math.abs(dz * cos(a) - dx * sin(a)) <= p.d / 2 + margin
  )
}
export function sample(p, t) {
  const u = t * p.rate + p.phase,
    d = p.slide * sin(u)
  p.x = p.cx + d * cos(p.a)
  p.z = p.cz + d * sin(p.a)
  p.y = p.cy + p.bob * cos(u)
  if (p.brokenAt !== undefined && t > p.brokenAt + 2.5) delete p.brokenAt
  p.gone = p.brokenAt !== undefined && t >= p.brokenAt
}
const stepCounts = [
  [14, 15, 12],
  [16, 14, 13],
  [14, 15, 13],
  [13, 14, 16],
  [16, 15, 13],
]
export function segment(l, n) {
  const rng = random(583110 + l * 14871991 + n * 32771),
    hard = clamp(0.09 * l + (0.65 * n) / count)
  const tiles = [checkpoint(l, n)]
  if (n === count) return tiles
  for (let k = 0; k < 3; k++) {
    const steps = stepCounts[l][k],
      ph = rng() * 2 * PI
    const pattern = n % 4 === 3 ? 1 : n % 8 === 5 ? 2 : 0
    const springs =
      l === 4
        ? [
            [2, 6, 10],
            [3, 4, 9],
            [5, 8, 11],
          ][pattern]
        : []
    // The three boost jumps span a larger vertical gap than a regular jump.
    const normalRise = (gain[l] - 1.47 * springs.length) / steps
    for (let i = 1; i < steps; i++) {
      const inner =
        (l === 4 && n % 2 && k === 0) ||
        (l === 1 && k === 2) ||
        (l === 3 && k === (n % 2 ? 0 : 2))
      const u = i / steps,
        f = inner ? 0.105 + 0.79 * u : 0.073 + 0.854 * u,
        frame = pathFrame(l, n + f)
      let shift = 0,
        mode = 'static',
        bob = 0,
        slide = 0,
        rate = 1.1 + rng() * 0.8,
        phase = rng() * PI * 2
      const interior = i >= 2 && i < steps - 1,
        index = i + n
      let round = false
      let w = 2.12 - 0.41 * hard + rng() * 0.21,
        d = 1.9 - 0.38 * hard + rng() * 0.24
      if (l === 0) {
        shift = [
          sin(i * 1.96 + ph) * 1.18,
          sin(u * PI * 2 + ph) * 0.78,
          sin(i * 1.14 + ph) * 0.91,
        ][k]
        if (k === 1) {
          w = 1.56 - 0.42 * hard
          d += 0.34
        }
        if (interior && index % 4 === 0) {
          mode = 'bob'
          bob = 0.23
        } else if (interior && index % 4 === 2) {
          mode = k === 1 ? 'crack' : 'slide'
          slide = k === 1 ? 0 : 0.79
        }
      } else if (l === 1) {
        shift = [
          1.31 * sin(i * 1.07 + ph),
          i % 2 ? 0.62 : -0.62,
          1.72 * sin(u * PI * 2.6 + ph),
        ][k]
        round = k !== 1
        if (round) {
          w = 2.52 - hard * 0.51
          d = w
        } else {
          w = 2.82
          d = 1.45 - hard * 0.28
        }
        if (interior && (index % 3 === 0 || (k === 0 && index % 2 === 0)))
          mode = 'crack'
        else if (interior && index % 4 === 1) {
          mode = 'slide'
          slide = 0.72
        }
      } else if (l === 2) {
        shift =
          k === 0
            ? sin(PI * 2 * u + ph)
            : k === 1
              ? sin(ph + i * 0.7) * 1.04
              : i % 4 < 2
                ? 0.74
                : -0.74
        if (k === 0) {
          w = 1.16 - 0.23 * hard
          d = 2.45
        }
        if (interior && i % 4 === 2) {
          mode = 'lift'
          bob = 0.74
          rate = 1.84 + 0.24 * hard
        } else if (interior && i % 4 === 0) {
          mode = k === 2 ? 'sweep' : 'slide'
          slide = k === 2 ? 0 : 0.93
        }
      } else if (l === 3) {
        shift = sin(u * PI * (k + 2) + ph) * (k === 2 ? 1.29 : 0.92)
        round = k === 0
        if (round) d = w = 2.18 - hard * 0.33
        if (k === 2) {
          d = 1.5
          w = 2.68
        }
        if (interior) {
          mode = 'wave'
          bob = 0.23 + 0.08 * hard
          rate = 1.82 + 0.38 * hard
          phase = n + i * 0.69
          slide = [0.62, 1.17, 0.87][k]
          if (index % 5 === 0) {
            mode = 'sweep'
            slide = 0
            bob = 0
          }
        }
      } else {
        shift =
          k === 0
            ? i % 2
              ? 0.94
              : -0.94
            : k === 1
              ? 1.15 * sin(i * 0.82 + ph)
              : 0.47 * sin(i * 1.6 + ph)
        if (k === 2) {
          d = 2.16
          w = 1.51
        }
        if (springs.includes(i)) {
          mode = 'spring'
          w = 2.47
          d = 2.07
        } else if (interior && i % 4 === 0) {
          mode = k === 1 ? 'slide' : 'crack'
          slide = k === 1 ? 0.7 : 0
        }
      }
      if (interior && pattern) {
        if (l === 0) {
          if (pattern === 1) {
            mode = 'slide'
            slide = 0.58 + 0.28 * hard
            bob = 0
            phase = PI * i
            rate = 1.53 + hard * 0.41
          } else {
            mode = 'bob'
            slide = 0
            bob = 0.28
            phase = i * 1.2
            rate = 1.92
          }
        } else if (l === 1) {
          if (pattern === 1) {
            mode = i % 4 < 2 ? 'crack' : 'static'
            slide = 0
          } else {
            mode = 'slide'
            phase = ph
            rate = 1.93
            slide = 0.86
          }
        } else if (l === 2) {
          if (pattern === 1 && i % 2 === 0) {
            mode = 'lift'
            slide = 0
            rate = 1.98
            bob = 0.74
            phase = i * 1.5
          }
          if (pattern === 2 && i % 3 === 0) {
            mode = 'sweep'
            slide = 0
            bob = 0
          }
        } else if (l === 3 && mode === 'wave') {
          if (pattern === 1) {
            rate = 2.53 + hard * 0.24
            phase = i * 1.08
            bob = 0.32
          } else {
            rate = 1.67
            phase = ph - i * 0.74
            slide = 1.18
          }
        }
      }
      const pos = point(frame, (k - 1) * laneGap + shift, 0)
      let cy =
        tiles[0].y + i * normalRise + springs.filter((j) => i > j).length * 1.47
      if (l < 4) cy += 0.105 * sin(i * 0.81 + ph)
      if (mode === 'lift') cy += 0.67
      const p = {
        ...pos,
        y: cy,
        cx: pos.x,
        cz: pos.z,
        cy,
        n,
        k,
        i,
        id: [l, n, k, i].join('.'),
        a: frame.a,
        t: frame.t,
        w,
        d,
        round,
        mode,
        slide,
        bob,
        phase,
        rate,
        coin: (i - 1) % 3 === 0 || i === steps - 1,
      }
      sample(p, 0)
      tiles.push(p)
    }
  }
  return tiles
}
export function damage(drop) {
  return Math.min(100, Math.max(0, Math.round((drop - 3) * 5)))
}
export class Course {
  constructor(level) {
    this.level = level
    this.sectors = new Map()
    this.cfg = { zoom: 5.8, water: 0, spawn: [0, 0] }
    this.bearing = 0
    this.t = 0
    this.stream(0)
  }
  stream(n) {
    if (this.center === n) return
    this.center = n
    for (const key of this.sectors.keys())
      if (key < n - 1 || key > n + 2) this.sectors.delete(key)
    for (let i = Math.max(0, n - 1); i <= Math.min(n + 2, count); i++)
      if (!this.sectors.has(i)) this.sectors.set(i, segment(this.level, i))
    this.all = Array.from(this.sectors.values()).flat()
  }
  at(x, z, feet = Infinity, r = 0.14) {
    let best
    for (const p of this.all) {
      if (
        !p.gone &&
        Math.abs(z - p.z) < (p.w + p.d) * 0.5 + 2 * r &&
        p.y <= feet + 0.025 &&
        inside(p, x, z, r)
      )
        if (!best || p.y > best.y) best = p
    }
    return best
  }
  floorAt(x, z) {
    return this.at(x, z)?.y ?? -50
  }
  height(x, z) {
    return this.floorAt(x, z)
  }
  shore() {
    return [0, 3].includes(this.level) ? 3 : 20
  }
  nearby() {
    return []
  }
  respawn(p, n, lane = 1) {
    this.stream(n)
    const d = this.sectors.get(n)[0]
    Object.assign(p, point(d, (lane - 1) * laneGap, -0.55))
    p.y = d.y
    p.vx = p.vy = p.vz = p.yaw = p.speed = 0
    p.peak = p.y
    p.grounded = true
    p.yaw = this.bearing = d.a
    this.lastStep = n
    p.on = d
    p.grace = 0.085
    p.buffer = 0
    for (const o of this.all) {
      if (!o.deck) {
        delete o.brokenAt
        sample(o, this.t)
      }
    }
  }
  step(dt, p) {
    this.t += dt
    const o = p.on,
      ox = o?.x,
      oz = o?.z,
      oy = o?.y
    for (const block of this.all) if (!block.deck) sample(block, this.t)
    if (o && !o.deck && p.grounded) {
      p.x += o.x - ox
      p.z += o.z - oz
      p.y += o.y - oy
      if (o.gone) {
        p.on = null
        p.grounded = false
        p.grace = 0
      }
    }
  }
  collision(p, dt) {
    const oldY = p.y
    p.x += p.vx * dt
    p.z += p.vz * dt
    p.vy -= 19.6 * dt
    p.y += p.vy * dt
    p.peak = Math.max(p.peak, p.y)
    const tile = this.at(p.x, p.z, oldY)
    if (tile && p.vy <= 0 && p.y <= tile.y + 0.001) {
      p.y = tile.y
      p.vy = 0
      p.grounded = true
      p.on = tile
      p.grace = 0.085
      if (tile.mode === 'crack' && tile.brokenAt === undefined)
        tile.brokenAt = this.t + 1.14
      const loss = damage(p.peak - p.y)
      p.peak = p.y
      if (loss) p.impact = loss
    } else {
      p.grounded = false
      p.on = null
      p.grace = Math.max(0, (p.grace || 0) - dt)
      if (p.y <= Math.max(0, p.peak - 15)) {
        p.impact = damage(Math.min(15, p.peak))
        p.fell = true
      }
    }
  }
}
