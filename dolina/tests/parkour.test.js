import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  Course,
  checkpoint,
  damage,
  segment,
  count,
  sample,
  point,
  pathFrame,
  gain,
} from '../src/Course.js'
import { Player } from '../src/Player.js'
import {
  advance,
  collect,
  cross,
  fresh,
  restore,
  purchase,
} from '../src/Profile.js'

test('Все порталы требуют финишную площадку и ведут по порядку', () => {
  const s = fresh()
  for (let l = 0; l < 5; l++) {
    s.level = l
    assert.equal(advance(s, count), false)
    const d = checkpoint(l, count)
    const p = { ...point(d, 0, 0.7), on: d }
    assert.equal(cross(s, p), false)
    for (let n = 1; n <= count; n++) assert.ok(advance(s, n))
    assert.equal(cross(s, { ...p, ...point(d, 3, 0.7) }), false)
    assert.ok(cross(s, p))
    assert.equal(s.open, Math.min(l + 1, 4))
  }
  assert.ok(s.done)
})
test('Монета учитывается один раз, скин приобретается навсегда', () => {
  const s = fresh()
  assert.equal(purchase(s, 4), false)
  for (let i = 0; i < 12; i++) {
    const p = { coin: true, id: 'coin' + i }
    assert.ok(collect(s, p))
    assert.ok(!collect(s, p))
  }
  assert.equal(s.bank, 12)
  assert.ok(purchase(s, 4))
  assert.equal(s.bank, 0)
  assert.ok(purchase(s, 0))
  assert.ok(purchase(s, 4))
  const again = restore(JSON.stringify(s))
  assert.equal(again.outfit, 4)
  assert.ok(!collect(again, { coin: true, id: 'coin1' }))
})
test('Урон зависит от высоты, провал и возврат к флагу', () => {
  assert.equal(damage(2.8), 0)
  assert.equal(damage(9), 30)
  assert.equal(damage(50), 100)
  const w = new Course(0),
    p = new Player(w)
  w.respawn(p, 0)
  Object.assign(p, point(p.on, 0, 3.92))
  const input = { axes: () => ({ right: 0, forward: 0, run: false }) }
  for (let t = 0; t < 200 && !p.fell; t++) {
    w.step(1 / 90, p)
    p.update(1 / 90, input, 0)
  }
  assert.equal(p.impact, 25)
  w.respawn(p, 5)
  assert.ok(p.grounded)
  assert.equal(p.on.n, 5)
})
// Reachability audit. Drive the normal player one jump at a time, with sprint
// and analog steering. Test landing geometry separately from damage by bars.
const dt = 1 / 90
const vLimit = (f) => (f - 9.8 * dt) ** 2 / 39.2
function jump(w, p, target, k) {
  const dest = target.deck
    ? { ...target, ...point(target, (k - 1) * 7.5, -2.55) }
    : { ...target }
  const force = p.on.mode === 'spring' ? 11.1 : 7.5
  let frames = force > 8 ? 81 : 55
  for (let rep = 0; rep < 3; rep++) {
    if (!dest.deck) sample(dest, w.t + dt * frames)
    const delta = dest.y - p.y
    if (delta > vLimit(force)) return false
    const v = force - 9.8 * dt
    frames = Math.ceil((v + Math.sqrt(v * v - 39.2 * delta)) / 19.6 / dt)
  }
  for (let j = 0; j < 110; j++) {
    w.step(dt, p)
    const seconds = Math.max(0.1, (frames - j) * dt)
    const inertia = 0.105 * (1 - Math.exp(-9 * seconds))
    const x = (dest.x - p.x - p.vx * inertia) / (seconds - inertia)
    const z = (dest.z - p.z - p.vz * inertia) / (seconds - inertia)
    const scale = Math.max(7.4, Math.hypot(x, z))
    p.update(
      dt,
      {
        jump: j === 0,
        axes: () => ({ right: x / scale, forward: -z / scale, run: true }),
      },
      0,
    )
    if (p.grounded) return p.on === target
  }
  return false
}
test('Все 5 локаций × 128 участков × 3 маршрута имеют достижимые опоры', () => {
  const bad = []
  let checks = 0,
    coins = 0
  for (let l = 0; l < 5; l++) {
    const w = new Course(l),
      p = new Player(w)
    for (let n = 0; n < count; n++)
      for (let k = 0; k < 3; k++) {
        const [deck, ...rows] = segment(l, n)
        const route = [
          deck,
          ...rows.filter((o) => o.k === k),
          checkpoint(l, n + 1),
        ]
        coins += route.filter((o) => o.coin).length
        for (let j = 1; j < route.length; j++) {
          const start = route[j - 1],
            dest = route[j]
          w.all = [deck, ...rows, route.at(-1)]
          let success = false
          for (let delay = 0; delay < 18 && !success; delay++) {
            w.t = delay * 0.29
            for (const tile of w.all)
              if (!tile.deck) {
                delete tile.brokenAt
                sample(tile, w.t)
              }
            Object.assign(p, {
              on: start,
              grounded: true,
              peak: start.y,
              ...point(
                start,
                start.deck ? (k - 1) * 7.5 : 0,
                start.deck ? 2.8 : 0.22,
              ),
              y: start.y,
              vx: start.deck ? 7.4 * Math.sin(start.a) : 0,
              vz: start.deck ? -7.4 * Math.cos(start.a) : 0,
            })
            success = jump(w, p, dest, k)
          }
          checks++
          if (!success) bad.push([l, n, k, j])
        }
      }
  }
  console.log(
    'Прыжки',
    checks,
    'монеты',
    coins,
    'проблемные прыжки',
    bad.length,
    bad.slice(0, 8),
  )
  assert.equal(bad.length, 0)
})
import { Game } from '../src/Game.js'
test('Обычный разбег, первый прыжок, монета, падение, смерть и восстановление', () => {
  const g = Object.create(Game.prototype)
  const w = (g.world = new Course(0)),
    p = (g.player = new Player(w))
  const s = (g.s = fresh())
  g.ui = { toast() {}, flash() {}, pop() {} }
  g.sound = { noise() {} }
  g.save = () => {}
  g.cam = { yaw: 0, zoom: 5 }
  g.cp = 0
  g.lane = 1
  g.respawn()
  let forward = 1
  g.input = {
    reset() {
      forward = 0
    },
    axes: () => ({ forward, right: 0, run: true }),
  }
  for (let i = 0; i < 126; i++) {
    forward = +(i < 82)
    g.input.jump = i === 34
    g.tick(dt)
  }
  assert.equal(p.on?.id, '0.0.1.1')
  assert.equal(s.bank, 1)
  for (let i = 0; i < 5; i++) {
    forward = 1
    for (let j = 0; j < 400 && s.falls <= i; j++) g.tick(dt)
    assert.equal(s.falls, i + 1)
    for (let j = 0; j < 160; j++) g.tick(dt)
    assert.ok(p.on?.deck)
    assert.equal(s.bank, 1)
    if (i === 3) assert.equal(s.hp, 100)
  }
})

test('Повёрнутые площадки держат игрока по всей ширине и поднимаются к вершине', () => {
  for (let l = 0; l < 5; l++) {
    const w = new Course(l)
    for (let n = 0; n <= count; n++) {
      const d = checkpoint(l, n)
      w.all = [d]
      assert.equal(d.y - pathFrame(l, 0).y, n * gain[l])
      for (const side of [-11, 11])
        for (const dist of [-3.2, 3.2]) {
          const q = point(d, side, dist)
          assert.equal(w.at(q.x, q.z, d.y), d)
        }
    }
  }
})
