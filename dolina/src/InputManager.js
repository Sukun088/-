import { clamp, hypot } from './math.js'
export class InputManager {
  constructor(canvas, cam) {
    this.camera = cam
    this.keys = new Set()
    this.sensitivity = 1
    this.dx = this.dy = this.scroll = 0
    this.jump = false
    this.stick = [0, 0]
    this.touchRun = false
    this.paused = false
    const el = (id) => document.getElementById(id)
    let look = null,
      last,
      lockTime = 0
    const reset = () => {
      look = null
      this.dx = this.dy = 0
      this.keys.clear()
      this.jump = false
      el('run').classList.toggle('active', this.touchRun)
      this.stick = [0, 0]
      el('knob').style.transform = ''
    }
    this.reset = reset
    const menu = (state) => {
      el('distance').value = this.camera.zoom
      reset()
      this.paused = state
      el('menu').hidden = !state
      if (state) document.exitPointerLock?.()
    }
    const lock = () => {
      if (!document.pointerLockElement)
        try {
          canvas.requestPointerLock?.()?.catch(() => {})
        } catch {}
    }
    window.addEventListener('keydown', (e) => {
      if (this.modal) return
      if (e.code === 'Escape') {
        if (this.paused) menu(false)
        else document.exitPointerLock?.()
        return
      }
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
      if (e.code === 'KeyP') menu(!this.paused)
      if (this.paused) return
      if (e.code === 'KeyV') this.camera.toggle()
      if (e.code === 'Space') {
        e.preventDefault()
        this.jump = true
      }
      if (e.code === 'KeyH') document.body.classList.toggle('clean')
      this.keys.add(e.code)
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    window.addEventListener('blur', reset)
    document.addEventListener('pointerlockchange', () => {
      lockTime = performance.now()
      document.body.classList.toggle('locked', !!document.pointerLockElement)
      reset()
    })
    document.addEventListener('mousemove', (e) => {
      if (!this.paused && document.pointerLockElement === canvas) {
        if (
          performance.now() - lockTime < 70 ||
          Math.abs(e.movementX) > 400 ||
          Math.abs(e.movementY) > 400
        )
          return
        this.dx += e.movementX
        this.dy += e.movementY
      }
    })
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        this.scroll += clamp(e.deltaY * (e.deltaMode ? 24 : 1), -200, 200)
      },
      { passive: false },
    )
    canvas.onpointerdown = (e) => {
      if (this.paused) return
      if (e.pointerType === 'mouse') lock()
      if (look !== null || document.pointerLockElement) return
      look = e.pointerId
      last = e
      try {
        canvas.setPointerCapture(look)
      } catch {
        look = null
      }
    }
    canvas.onpointermove = (e) => {
      if (look !== e.pointerId || document.pointerLockElement) return
      const k = e.pointerType === 'mouse' ? 1 : 1.65
      this.dx += (e.clientX - last.clientX) * k
      this.dy += (e.clientY - last.clientY) * k
      last = e
    }
    canvas.onlostpointercapture =
      canvas.onpointerup =
      canvas.onpointercancel =
        (e) => {
          if (e.pointerId === look) look = null
        }
    el('gear').onclick = () => menu(true)
    el('resume').onclick = (e) => {
      menu(false)
      if (e.pointerType === 'mouse') lock()
    }
    el('sense').oninput = (e) => (this.sensitivity = Number(e.target.value))
    el('distance').oninput = (e) => (this.camera.zoom = Number(e.target.value))
    el('gear').addEventListener(
      'click',
      () => (el('distance').value = this.camera.zoom),
    )
    el('full').onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        el('full').textContent = 'Недоступно'
      }
    }
    if (!document.fullscreenEnabled) el('full').hidden = true
    const stick = el('stick')
    const steer = (e) => {
      const b = stick.getBoundingClientRect(),
        x = e.clientX - b.x - b.width / 2,
        y = e.clientY - b.y - b.height / 2,
        k = Math.max(37, hypot(x, y))
      this.stick = [x / k, -y / k]
      el('knob').style.transform =
        'translate(' + (x * 37) / k + 'px,' + (y * 37) / k + 'px)'
    }
    stick.onpointerdown = (e) => {
      stick.setPointerCapture(e.pointerId)
      steer(e)
    }
    stick.onpointermove = (e) => {
      if (stick.hasPointerCapture(e.pointerId)) steer(e)
    }
    stick.onlostpointercapture = () => {
      this.stick = [0, 0]
      el('knob').style.transform = ''
    }
    el('jump').onpointerdown = () => (this.jump = true)
    el('view').onpointerdown = () => this.camera.toggle()
    el('run').onpointerdown = () => {
      this.touchRun = !this.touchRun
      el('run').classList.toggle('active', this.touchRun)
    }
  }
  axes() {
    const key = (k) => +this.keys.has(k)
    const x = key('KeyD') - key('KeyA') + this.stick[0],
      y = key('KeyW') - key('KeyS') + this.stick[1]
    const k = Math.max(1, hypot(x, y))
    return {
      right: x / k,
      forward: y / k,
      run: this.touchRun || key('ShiftLeft') || key('ShiftRight'),
    }
  }
}
