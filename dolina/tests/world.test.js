import test from 'node:test'
import assert from 'node:assert/strict'
import { WorldManager } from '../src/WorldManager.js'
import { Player } from '../src/Player.js'
import { CameraSystem } from '../src/CameraSystem.js'
import { AnimalAI, wildlife } from '../src/AnimalAI.js'
import { random } from '../src/math.js'
import { settings as liveSettings } from '../src/config.js'
const settings = { ...liveSettings, zones: [liveSettings.zones[0]] }
const world = new WorldManager(settings)
const input = {
  jump: false,
  dx: 0,
  dy: 0,
  scroll: 0,
  sensitivity: 1,
  axes: () => ({ forward: 1, right: 0, run: true }),
}
const dt = 1 / 90
test('36 участков и открытие восточной границы при расширении', () => {
  assert.equal(world.tiles.length, 36)
  assert.ok(world.blocked(120, 0, 0.3))
  const zone = {
    id: 'east',
    origin: [120, -40],
    tiles: [2, 2],
    biome: 'taiga',
    trees: 20,
    rocks: 0,
    bushes: 0,
  }
  const next = new WorldManager({
    ...settings,
    zones: [...settings.zones, zone],
  })
  assert.equal(next.tiles.length, 40)
  assert.equal(next.tileAt(121, 4).zone.id, 'east')
  assert.ok(next.border(120, 0) > 35)
  assert.ok(next.height(120, 0) < world.height(120, 0) - 6)
  assert.ok(Math.abs(next.height(119.999, 0) - next.height(120.001, 0)) < 0.01)
})
test('прыжок, приземление, движение относительно камеры', () => {
  const p = new Player(world)
  const y = p.y,
    still = { ...input, jump: true, axes: () => ({ forward: 0, right: 0 }) }
  for (let i = 0; i < 34; i++) p.update(dt, still, 0)
  assert.ok(p.y > y + 1.3 && !p.grounded)
  for (let i = 0; i < 55; i++) p.update(dt, still, 0)
  assert.equal(p.y, y)
  assert.equal(p.grounded, true)
  for (let i = 0; i < 45; i++) p.update(dt, input, Math.PI / 2)
  assert.ok(p.x > 2.5 && Math.abs(p.z - 22) < 0.01)
})
test('ствол останавливает игрока и камеру, на камень можно приземлиться', () => {
  const w = new WorldManager(),
    p = new Player(w),
    cam = new CameraSystem(w, p)
  w.add('pine', 0, 24, 8, 0.48, 8)
  cam.update(dt, p, input)
  assert.ok(cam.range < 1.5)
  for (let i = 0; i < 90; i++) p.update(dt, input, Math.PI)
  assert.ok(p.z < 23.22)
  w.add('rock', 0, 22, 0.8, 0.8, 0.7, { stand: true })
  assert.equal(w.floorAt(0, 22, 0.3), w.height(0, 22) + 0.7)
})
test('интерполяция вида, скрытие героя и зум', () => {
  const p = new Player(world),
    cam = new CameraSystem(world, p)
  cam.toggle()
  cam.update(dt, p, input)
  assert.ok(cam.range > 0 && cam.range < cam.zoom)
  for (let i = 0; i < 80; i++) cam.update(dt, p, input)
  assert.ok(cam.range < 0.01 && !cam.visible)
  assert.ok(Math.abs(cam.camera.position.y - p.y - 1.64) < 0.01)
  cam.toggle()
  for (let i = 0; i < 80; i++)
    cam.update(dt, p, { ...input, scroll: i === 0 ? -200 : 0 })
  assert.ok(cam.visible && cam.range > 3.7 && cam.range < 4)
})
test('28 животных избегают воды, границы и препятствий при погоне', () => {
  const animals = wildlife(world)
  assert.equal(animals.length, 28)
  const states = new Set()
  for (const a of animals) {
    const player = { x: a.x - 2, z: a.z }
    for (let i = 0; i < 1100; i++) {
      if (i === 420) player.x += 1000
      a.update(1 / 45, player)
      states.add(a.state)
      assert.equal(world.blocked(a.x, a.z, a.r - 0.002, true), false)
      assert.equal(a.y, world.height(a.x, a.z))
    }
  }
  assert.deepEqual([...states].sort(), ['Flee', 'Idle', 'Wander'])
})
test('испуганная лиса набирает безопасную дистанцию', () => {
  const a = new AnimalAI(world, 'fox', 2.4, 18.5, random(44)),
    p = { x: 2.4, z: 16 }
  a.update(dt, p)
  assert.equal(a.state, 'Flee')
  for (let i = 0; i < 4 * 90; i++) a.update(dt, p)
  assert.ok(Math.hypot(a.x - p.x, a.z - p.z) > a.alert + 8)
  assert.notEqual(a.state, 'Flee')
})
import { east } from '../src/expansion.js'
import { Scene } from 'three'
import { Batch, prop } from '../src/geometry.js'
test('пример v2 добавляет скамью и лесника, граница проходима', () => {
  const cfg = { ...settings, zones: [settings.zones[0], east] }
  const w = new WorldManager(cfg)
  assert.equal(w.blocked(120, 0, 0.31), false)
  const bench = w.props.find((o) => o.type === 'custom')
  assert.ok(w.blocked(bench.x, bench.z, 0.31))
  const b = new Batch()
  prop(b, bench, random(1), w)
  assert.ok(b.p.length > 0)
  const scene = new Scene(),
    npc = east.npcs[0]({ scene, world: w }),
    p = new Player(w)
  npc.update(dt, p)
  npc.sync(0, p)
  assert.equal(scene.children.length, 1)
})
