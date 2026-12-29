export const sites = {
  camp: { name: 'Лейла', x: 2.95, z: 17.8 },
  boat: { name: 'Лодка', x: 20, z: 17 },
  house: { name: 'Кордон', x: -37, z: -18 },
  radio: { name: 'Вышка', x: 30, z: -23.8 },
  box: { name: 'Столб № 7', x: 78, z: -48 },
  pass: { name: 'Тимур', x: 147, z: 6 },
}
export const animalsRU = { deer: 'Олень', fox: 'Лиса', hare: 'Заяц' }
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
