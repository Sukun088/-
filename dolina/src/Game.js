import * as T from 'three'
import { Player } from './Player.js'
import { CameraSystem } from './CameraSystem.js'
import { WorldManager } from './WorldManager.js'
import { wildlife } from './AnimalAI.js'
import { Landscape } from './Landscape.js'
import { Atmosphere } from './Atmosphere.js'
import { Hiker, Critter } from './Actors.js'
import { Details } from './Places.js'
import { sites, distance, animalsRU } from './FreeMap.js'
import { count, Course, laneGap } from './Course.js'
import { TrackView } from './TrackView.js'
import { restore, storageKey, collect, advance, cross } from './Profile.js'
import { Foley } from './Foley.js'

export class Game {
  constructor(renderer) {
    this.renderer = renderer
    try {
      this.s = restore(localStorage.getItem(storageKey))
    } catch {
      this.s = restore()
    }
    this.sound = new Foley(this.s)
    this.switchTo(this.s.level)
    this.save()
    window.addEventListener('pagehide', () => this.save())
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.save()
        this.input?.reset()
      }
    })
  }
  save() {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ ...this.s, hp: this.s.hp || 100 }),
      )
      this.saved = true
    } catch {
      this.saved = false
    }
  }
  switchTo(level, replay = false) {
    if (level > this.s.open) return
    this.ui?.close()
    if (this.scene) {
      const disposables = new Set()
      this.scene.traverse((obj) => {
        if (obj.geometry) disposables.add(obj.geometry)
        if (obj.material) disposables.add(obj.material)
      })
      for (const d of disposables) d.dispose()
      this.sky.target.dispose()
      this.sky.sun.shadow.dispose()
      this.land?.mat?.dispose()
      this.land?.plant?.dispose()
    }
    this.free = level === -1
    if (!this.free) this.s.level = level
    const scene = (this.scene = new T.Scene())
    const w = (this.world = this.free ? new WorldManager() : new Course(level))
    if (!this.free)
      w.ponds = level === 3 ? [{ x: 0, z: 0, rx: 150, rz: 150 }] : []
    this.player = new Player(w)
    this.cam = new CameraSystem(w, this.player)
    if (level === 3) {
      this.cam.camera.far = 14000
      this.cam.camera.updateProjectionMatrix()
    }
    this.cam.first = this.s.first
    this.cam.blend = +this.s.first
    this.hiker = new Hiker(scene)
    this.sky = new Atmosphere(scene, w, this.renderer)
    this.land = this.free
      ? new Landscape(w, scene)
      : new TrackView(w, scene, this.sky)
    this.animals = this.free
      ? wildlife(w).map((a) => new Critter(scene, a))
      : []
    this.npcs = this.free
      ? w.cfg.zones.flatMap((zone) =>
          (zone.npcs || []).map((create) => create({ world: w, scene, zone })),
        )
      : []
    this.details = this.free ? new Details(scene, w) : null
    this.lane = 1
    this.cool = 0
    this.modeTime = 0
    this.out = 0
    this.completed = false
    this.focus = null
    this.cp = replay ? 0 : this.s.progress[this.s.level]
    this.respawn()
    if (this.input) {
      this.input.camera = this.cam
      this.input.touchRun = !this.free && matchMedia('(pointer:coarse)').matches
      this.input.reset()
    }
    this.resize?.()
    this.save()
  }
  respawn() {
    const p = this.player,
      c = this.cam
    if (this.free) {
      const [x, z] = this.world.cfg.spawn
      this.place(x, z, 0)
    } else this.world.respawn(p, this.cp, this.lane)
    p.fell = false
    p.impact = 0
    p.peak = p.y
    this.input?.reset()
    c.x = p.x
    c.y = p.y
    c.z = p.z
    c.heading = c.yaw = this.free ? 0 : p.on.a
    c.pitch = c.tilt = this.free ? 0.15 : 0.285
    c.range = c.first ? 0 : c.zoom
    this.cool = 1.1
    this.out = 0
  }
  place(x, z, a) {
    const p = this.player,
      c = this.cam
    p.x = c.x = x
    p.z = c.z = z
    p.y = c.y = this.world.floorAt(x, z, p.r)
    p.peak = p.y
    p.yaw = c.yaw = c.heading = a
    p.vx = p.vy = p.vz = p.speed = 0
    p.grounded = true
  }
  travel(id) {
    if (!this.s.visited.includes(id)) {
      this.focus = id
      this.ui.close()
      return
    }
    const o = sites[id]
    for (let r = 3; r <= 7; r += 0.5)
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8,
          x = o.x - Math.sin(a) * r,
          z = o.z + Math.cos(a) * r
        if (this.world.height(x, z) > 0 && !this.world.blocked(x, z, 0.45)) {
          this.place(x, z, a)
          this.ui.close()
          return
        }
      }
  }
  hurt(loss, fall = false) {
    const s = this.s
    s.hp = Math.max(0, s.hp - loss)
    this.cool = 1.25
    this.ui.flash()
    this.sound.noise(130, 0.47, 0.36)
    if (fall || !s.hp) {
      s.falls++
      this.out = s.hp ? 0.64 : 1.4
      this.ui.toast(
        s.hp ? 'Падение   −' + loss + ' HP' : 'Здоровье на нуле · Возвращение',
        this.out * 1000,
      )
    } else this.ui.toast('−' + loss + ' HP', 900)
    this.save()
  }
  tick(dt) {
    const { world: w, player: p, s, cam: c, input } = this
    if (this.completed) return
    if (this.out > 0) {
      this.out -= dt
      input.jump = false
      if (this.out <= 0) {
        if (!s.hp) s.hp = 100
        this.respawn()
        this.save()
      }
      return
    }
    this.modeTime += dt
    this.cool -= dt
    if (this.modeTime > 12) {
      this.modeTime = 0
      this.save()
    }
    if (!this.free) {
      s.seconds[s.level] += dt
      w.step(dt, p)
    }
    const prev = p.on
    p.update(dt, input, c.yaw)
    if (p.on && p.on !== prev) {
      this.cool = Math.max(this.cool, 0.23)
      const change = p.on.a - w.bearing
      c.heading += Math.atan2(Math.sin(change), Math.cos(change))
      w.bearing = p.on.a
      w.lastStep = p.on.t
    }
    if (p.impact || p.fell) {
      this.hurt(p.impact, p.fell)
      p.impact = 0
      if (this.out) return
    }
    if (this.free) {
      for (const m of this.animals) m.a.update(dt, p)
      for (const npc of this.npcs) npc.update(dt, p)
      return
    }
    const o = p.on
    if (!o) return
    if (o.deck) {
      if (o.n === this.cp + 1) {
        this.cp = o.n
        w.stream(this.cp)
        if (advance(s, this.cp)) {
          this.ui.toast(
            this.cp === count
              ? 'Финиш · Войди в арку'
              : 'Флаг ' + this.cp + ' / ' + count + '   ·   +15 HP',
            1450,
          )
        }
        this.save()
      }
      if (o.n === this.cp)
        this.lane = Math.max(
          0,
          Math.min(
            2,
            Math.round(
              ((p.x - o.x) * Math.cos(o.a) + (p.z - o.z) * Math.sin(o.a)) /
                laneGap,
            ) + 1,
          ),
        )
      if (cross(s, p)) {
        this.save()
        this.completed = true
        this.ui.finish()
      }
      return
    }
    this.lane = o.k
    if (Math.hypot(o.x - p.x, o.z - p.z) < 0.98 && collect(s, o)) {
      this.sound.noise(3200, 0.23, 0.105)
      this.ui.pop()
      this.save()
    }
    if (o.mode === 'sweep' && this.cool <= 0) {
      const a = o.phase + w.t * o.rate - o.a,
        x = p.x - o.x,
        z = p.z - o.z
      if (
        Math.abs(x * Math.sin(a) + z * Math.cos(a)) < 0.28 &&
        Math.abs(x * Math.cos(a) - z * Math.sin(a)) < o.w * 0.71 + 0.18
      )
        this.hurt(14)
    }
  }
  act() {
    if (!this.free) return
    const id = this.observe
    if (!id || this.s.seen.includes(id)) return
    this.s.seen.push(id)
    if (this.s.seen.length === 3 && !this.s.owned.includes(3))
      this.s.owned.push(3)
    this.ui.toast(
      this.s.seen.length === 3
        ? 'Открыт «Песчаник»'
        : animalsRU[id] + ' · ' + this.s.seen.length + ' / 3',
    )
    this.save()
  }
  draw(dt, t) {
    const { player: p, s, cam: c, world: w } = this
    c.update(dt, p, this.input)
    if (s.first !== c.first) {
      s.first = c.first
      this.save()
    }
    this.hiker.dress(s.outfit, s.done)
    this.hiker.sync(p, t, c.visible)
    if (this.free) {
      this.details.sync(t, s)
      for (const m of this.animals) m.sync(t, p)
      for (const npc of this.npcs) npc.sync(t, p)
      this.land.update(p, this.quality)
    } else this.land.update(p, s)
    this.sound.update(p, t)
    this.sky.draw(c.camera, p, this.quality)
    if (this.free) {
      this.observe = null
      for (const id of Object.keys(sites))
        if (distance(p, sites[id]) < 3.3) {
          if (this.focus === id) this.focus = null
          if (!s.visited.includes(id)) {
            s.visited.push(id)
            this.save()
          }
        }
      for (const { a } of this.animals) {
        if (s.seen.includes(a.type) || distance(p, a) > 16) continue
        const u = new T.Vector3(a.x, a.y + 0.5, a.z).project(c.camera)
        if (
          Math.abs(u.x) < 0.88 &&
          Math.abs(u.y) < 0.88 &&
          u.z > 0 &&
          u.z < 1
        ) {
          this.observe = a.type
          break
        }
      }
    }
    this.ui.refresh()
  }
}
