import * as T from 'three'
import { Game } from './Game.js'
import { InputManager } from './InputManager.js'
import { UI } from './UI.js'
import { clock } from './geometry.js'
const el = (id) => document.getElementById(id)
function boot() {
  const canvas = el('game')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const game = new Game(renderer)
  const input = (game.input = new InputManager(canvas, game.cam))
  game.ui = new UI(game)
  input.touchRun = matchMedia('(pointer:coarse)').matches
  input.reset()
  game.quality = game.s.quality ?? (input.touchRun ? 0 : 1)
  el('quality').value = game.quality
  const resize = (game.resize = () => {
    const limit = [900, 1512, 2260][game.quality]
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        [1, 1.25, 1.7][game.quality],
        limit / Math.max(innerWidth, innerHeight),
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    game.cam.camera.aspect = innerWidth / innerHeight
    game.cam.camera.updateProjectionMatrix()
  })
  window.addEventListener('resize', resize)
  resize()
  el('quality').onchange = (e) => {
    game.quality = game.s.quality = +e.target.value
    game.save()
    resize()
  }
  let last,
    acc = 0
  function frame(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016
    last = now
    if (!input.paused && !document.hidden) {
      clock.value += dt
      acc += dt
      while (acc >= 1 / 90 && !input.paused) {
        game.tick(1 / 90)
        acc -= 1 / 90
      }
      game.draw(dt, clock.value)
      el('load').hidden = true
    }
    requestAnimationFrame(frame)
  }
  frame(performance.now())
}
try {
  boot()
} catch (e) {
  console.error(e)
  el('status').textContent = /webgl/i.test(e.message)
    ? 'Для запуска нужен WebGL. Открой файл в браузере с аппаратным ускорением.'
    : 'Ошибка запуска · ' + e.message
}
