// Short, filtered noise bursts. No audio files, score or network access.
export class Foley {
  constructor(state) {
    this.s = state
    const unlock = () => {
      if (!window.AudioContext || !this.s.sound) return
      if (!this.ctx) {
        const c = (this.ctx = new AudioContext())
        this.out = c.createGain()
        this.out.connect(c.destination)
        this.buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate)
        const data = this.buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        this.wind = this.noise(330, 0.068, 0)
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    document.addEventListener('visibilitychange', () => this.volume())
    this.unlock = unlock
  }
  volume() {
    if (this.ctx)
      this.out.gain.setTargetAtTime(
        this.s.sound && !document.hidden ? 1 : 0,
        this.ctx.currentTime,
        0.03,
      )
  }
  noise(freq, level, length) {
    if (!this.ctx || !this.s.sound) return
    const c = this.ctx,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain()
    n.buffer = this.buffer
    f.type = 'bandpass'
    f.frequency.value = freq
    f.Q.value = 0.82
    n.connect(f).connect(g).connect(this.out)
    const t = c.currentTime
    g.gain.value = level
    n.loop = !length
    n.start(t, Math.random() * 1.9)
    if (length) {
      g.gain.exponentialRampToValueAtTime(0.00001, t + length)
      n.stop(t + length)
    }
    return g
  }
  update(p, t) {
    if (!this.ctx) return
    const step = Math.floor(p.phase / Math.PI)
    this.wind.gain.setTargetAtTime(
      0.042 +
        0.017 * Math.sin(t * 1.3) +
        0.025 * Math.min(1, Math.max(0, 1 - p.world.shore(p.x, p.z) / 7)),
      this.ctx.currentTime,
      0.17,
    )
    if (p.grounded && (this.air || (this.last !== step && p.speed > 0.65))) {
      this.noise(
        p.y < 0 ? 1650 : 310 + Math.random() * 100,
        this.air ? 0.41 : 0.24,
        0.27,
      )
      this.noise(p.y < 0 ? 3100 : 1290, 0.08, 0.16)
    }
    this.air = !p.grounded
    this.last = step
  }
}
