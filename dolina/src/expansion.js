// The second zone is part of the main story in version 2.0.
import { Hiker } from './Actors.js'
import { Player } from './Player.js'

function bench(x, z) {
  return {
    x,
    z,
    radius: 1.13,
    height: 1.04,
    build(batch, base) {
      for (const side of [-1, 1]) {
        batch.box(x + side * 0.72, base.y + 0.14, z, 0.12, 0.8, 0.56, '#564333')
        batch.box(
          x + side * 0.72,
          base.y + 0.67,
          z + 0.26,
          0.1,
          0.76,
          0.1,
          '#564333',
        )
      }
      for (const dz of [-0.18, 0, 0.18])
        batch.box(x, base.y + 0.5, z + dz, 2, 0.084, 0.16, '#9e774c')
      for (const dy of [0.77, 0.98])
        batch.box(x, base.y + dy, z + 0.24, 2, 0.165, 0.082, '#ac8353')
    },
  }
}
function ranger({ scene, world }) {
  const npc = new Player(world),
    model = new Hiker(scene, 'timur')
  npc.x = 147
  npc.z = 6
  npc.y = world.height(npc.x, npc.z)
  return {
    update(dt, p) {
      npc.yaw = Math.atan2(p.x - npc.x, npc.z - p.z)
    },
    sync(t, p) {
      model.sync(npc, t, Math.hypot(npc.x - p.x, npc.z - p.z) < 80)
    },
  }
}
export const east = {
  id: 'pass',
  name: 'Еловый перевал',
  origin: [120, -40],
  tiles: [2, 2],
  biome: 'taiga',
  trees: 100,
  rocks: 18,
  bushes: 32,
  animals: { deer: 2, fox: 1, hare: 4 },
  trails: [
    [
      [115, 0],
      [131, 0],
      [146, 4],
      [159, 11],
      [173, 7],
      [192, -12],
    ],
  ],
  clearings: [[148, 5, 9]],
  landmarks: [['sign', 134, 2.3]],
  objects: [
    bench(150, 7),
    { x: 147, z: 6, radius: 0.32, height: 1.8, build() {} },
  ],
  npcs: [ranger],
}
