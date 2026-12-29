import * as T from 'three'
import { Hiker } from './Actors.js'
import { Player } from './Player.js'
// A second view of the actual rig, using the same WebGL context as the world.
export class Portrait {
  constructor(renderer, world) {
    this.renderer = renderer
    this.model = new Player(world)
    this.model.x = 0
    this.model.z = 0
    this.model.y = 0
    this.scene = new T.Scene()
    this.cache = {}
    this.scene.add(new T.HemisphereLight('#fff8eb', '#dbbc96', 1.82))
    const sun = new T.DirectionalLight('#ffefd4', 2.45)
    sun.position.set(-3, 5, -3)
    this.scene.add(sun)
    this.rt = new T.WebGLRenderTarget(320, 420, {
      colorSpace: T.SRGBColorSpace,
    })
    this.pixels = new Uint8Array(320 * 420 * 4)
  }
  paint(canvas, role, s, turn = 0.41, close = false) {
    const r = this.renderer
    for (const rig of Object.values(this.cache)) rig.root.visible = false
    const hero = (this.cache[role] ??= new Hiker(this.scene, role))
    this.model.yaw = turn
    hero.sync(this.model, 1.83, true)
    hero.root.position.set(0, 0, 0)
    hero.shadow.visible = false
    if (role === 'player') hero.dress(s.outfit, !!s.done)
    const h = close ? 0.59 : 1.12,
      w = (h * 320) / 420,
      y = close ? (role === 'leila' ? 1.43 : 1.56) : 0.94
    const cam = new T.OrthographicCamera(-w, w, h, -h, 0.1, 10)
    cam.position.set(0, y + 0.12, -4)
    cam.lookAt(0, y, 0)
    const clear = r.getClearColor(new T.Color()),
      alpha = r.getClearAlpha()
    r.setClearColor(0, 0)
    r.setRenderTarget(this.rt)
    r.render(this.scene, cam)
    r.readRenderTargetPixels(this.rt, 0, 0, 320, 420, this.pixels)
    r.setRenderTarget(null)
    r.setClearColor(clear, alpha)
    canvas.width = 320
    canvas.height = 420
    const g = canvas.getContext('2d'),
      image = g.createImageData(320, 420)
    for (let j = 0; j < 420; j++)
      image.data.set(
        this.pixels.subarray(j * 1280, (j + 1) * 1280),
        (419 - j) * 1280,
      )
    g.putImageData(image, 0, 0)
  }
}
