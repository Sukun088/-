import { count } from './Course.js'
import { skins } from './Skins.js'
export const storageKey = 'dolina.runs.4'
export function fresh() {
  return {
    level: 0,
    open: 0,
    done: false,
    bank: 0,
    hp: 100,
    outfit: 0,
    owned: [0, 1, 2],
    taken: {},
    progress: [0, 0, 0, 0, 0],
    seconds: [0, 0, 0, 0, 0],
    falls: 0,
    seen: [],
    visited: [],
    sound: true,
    first: false,
    quality: null,
  }
}
export function restore(raw) {
  try {
    const s = JSON.parse(raw)
    if (
      s &&
      Number.isInteger(s.open) &&
      s.open >= 0 &&
      s.open < 5 &&
      Number.isInteger(s.level) &&
      s.level >= 0 &&
      s.level <= s.open &&
      s.progress?.length === 5 &&
      s.progress.every((n) => Number.isInteger(n) && n >= 0 && n <= count) &&
      s.owned.includes(s.outfit) &&
      skins[s.outfit] &&
      s.bank >= 0 &&
      s.hp > 0
    )
      return { ...fresh(), ...s }
  } catch {}
  return fresh()
}
export function collect(s, p) {
  if (!p.coin || s.taken[p.id]) return false
  s.taken[p.id] = 1
  s.bank++
  return true
}
export function purchase(s, id) {
  if (!skins[id]) return false
  if (!s.owned.includes(id)) {
    if (id === 3 || s.bank < skins[id][1]) return false
    s.bank -= skins[id][1]
    s.owned.push(id)
  }
  s.outfit = id
  return true
}
export function advance(s, n) {
  if (n !== s.progress[s.level] + 1 || n > count) return false
  s.progress[s.level] = n
  s.hp = Math.min(100, s.hp + 15)
  return true
}
export function cross(s, player) {
  const dx = player.x - (player.on?.x || 0),
    dz = player.z - (player.on?.z || 0),
    a = player.on?.a || 0
  if (
    s.progress[s.level] !== count ||
    player.on?.n !== count ||
    !player.on.deck ||
    Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) > 2.2 ||
    Math.abs(dz * Math.cos(a) - dx * Math.sin(a) + 0.7) > 0.87
  )
    return false
  if (s.level === 4) s.done = true
  else s.open = Math.max(s.open, s.level + 1)
  s.hp = 100
  return true
}
