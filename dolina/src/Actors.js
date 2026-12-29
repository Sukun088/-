import { skins } from './Skins.js'
import * as T from 'three'
import { sin, cos, min, max, clamp, PI } from './math.js'
import { matte, Batch } from './geometry.js'
const material = matte()
function part(parent, x, y, z, draw) {
  const b = new Batch()
  draw(b)
  const m = b.build(material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
function shadow(root, r) {
  const g = new T.CircleGeometry(r, 16)
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      color: 0x242212,
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
    }),
  )
  m.rotation.x = -PI / 2
  m.scale.y = 0.66
  root.add(m)
  return m
}
export class Hiker {
  constructor(scene, role = 'player') {
    this.role = role
    const leila = role === 'leila',
      old = role === 'timur',
      hero = role === 'player'
    const base = (this.root = new T.Group())
    scene.add(base)
    base.scale.setScalar(leila ? 0.956 : old ? 1.055 : 1)
    this.shadow = shadow(base, 0.42)
    const jacket = hero ? '#b44e29' : leila ? '#48715f' : '#54606b'
    const fold = hero ? '#81361e' : leila ? '#324f41' : '#373f48',
      pants = '#364047',
      strap = '#553623',
      boots = '#523525',
      leather = '#935a34',
      brass = '#d9ae68',
      hair = old ? '#82725d' : '#39241d',
      skin = '#c38963',
      scarf = hero ? '#ce9039' : old ? '#565e43' : '#a73c26'
    const body = (this.body = part(base, 0, 0.917, 0, (b) => {
      b.shape('stone', 0, 0.266, 0, 0.313, 0.357, 0.203, jacket)
      b.tube(0, 0.018, 0, 0.243, 0.238, 0.293, jacket, 12)
      b.tube(0, -0.023, 0, 0.245, 0.242, 0.067, fold, 12)
      b.box(0, 0.297, -0.24, 0.021, 0.509, 0.023, fold)
      b.box(0, 0.449, -0.257, 0.029, 0.043, 0.012, brass)
      b.tube(0, 0.485, 0, 0.12, 0.105, 0.186, skin)
      for (const s of [-1, 1]) {
        b.box(s * 0.17, 0.31, 0, 0.061, 0.527, 0.404, strap, 0, 0, -s * 0.12)
        b.box(s * 0.167, 0.343, -0.215, 0.072, 0.068, 0.022, brass)
        b.box(s * 0.167, 0.341, -0.228, 0.049, 0.04, 0.01, strap)
        b.box(
          s * 0.122,
          0.159,
          -0.196,
          0.122,
          0.019,
          0.015,
          fold,
          0,
          0,
          s * 0.5,
        )
        b.shape('stone', s * 0.233, 0.48, 0, 0.143, 0.132, 0.159, fold)
      }
      b.box(0, 0.281, -0.222, 0.336, 0.042, 0.035, strap)
      b.box(0.047, 0.281, -0.243, 0.07, 0.06, 0.024, '#302a20')
      b.tube(0, 0.482, 0, 0.243, 0.218, 0.092, scarf, 12)
      b.shape('stone', 0, 0.542, 0.025, 0.281, 0.079, 0.241, scarf)
      b.shape(
        'stone',
        -0.105,
        0.489,
        -0.175,
        0.144,
        0.075,
        0.109,
        scarf,
        0,
        0,
        -0.33,
      )
      if (hero) {
        b.shape('stone', 0, 0.272, 0.239, 0.276, 0.3, 0.18, strap)
        b.box(0, 0.264, 0.283, 0.381, 0.388, 0.22, leather)
        b.box(0, 0.154, 0.411, 0.288, 0.171, 0.079, '#b17645')
        b.box(0, 0.201, 0.459, 0.302, 0.056, 0.017, strap)
        b.shape('stone', 0, 0.383, 0.397, 0.227, 0.102, 0.058, '#ad7142')
        for (const s of [-1, 1]) {
          b.box(s * 0.142, 0.31, 0.441, 0.04, 0.207, 0.016, strap)
          b.box(s * 0.142, 0.282, 0.454, 0.052, 0.051, 0.015, brass)
          b.box(s * 0.142, 0.282, 0.466, 0.032, 0.024, 0.01, strap)
        }
        // Mountain badge, enamel canteen and rolled sleeping mat.
        b.box(0, 0.373, 0.46, 0.092, 0.089, 0.016, '#354c40', 0, 0, 0.785)
        for (const s of [-1, 1])
          b.box(
            s * 0.018,
            0.378,
            0.471,
            0.014,
            0.059,
            0.009,
            '#f4dba7',
            0,
            0,
            s * 0.58,
          )
        b.tube(0.244, 0.09, 0.285, 0.067, 0.065, 0.228, '#758885')
        b.tube(0.244, 0.32, 0.285, 0.035, 0.035, 0.056, strap)
        b.tube(0.244, 0.195, 0.285, 0.071, 0.072, 0.035, strap)
        for (let i = 0; i < 11; i++)
          b.shape(
            'stone',
            (i - 5) * 0.047,
            0.518,
            0.313,
            0.105,
            0.092,
            0.102,
            i === 2 || i === 8 ? strap : '#74816c',
          )
        for (const s of [-1, 1]) {
          b.box(s * 0.158, 0.521, 0.315, 0.044, 0.165, 0.193, strap)
          b.shape(
            'ball',
            s * 0.326,
            0.515,
            0.309,
            0.014,
            0.054,
            0.057,
            '#52634d',
          )
        }
      } else {
        b.box(0, 0.288, 0.229, 0.406, 0.438, 0.22, fold)
        b.box(0, 0.384, 0.374, 0.421, 0.175, 0.08, leather)
      }
    }))
    this.head = part(body, 0, 0.713, -0.012, (b) => {
      b.shape('stone', 0, 0, -0.016, 0.178, 0.202, 0.178, skin)
      for (const s of [-1, 1]) {
        b.shape('stone', s * 0.162, -0.012, 0, 0.037, 0.059, 0.037, skin)
        b.shape(
          'stone',
          s * 0.068,
          0.005,
          -0.17,
          0.021,
          0.023,
          0.012,
          '#2b211c',
        )
        b.box(
          s * 0.071,
          0.046,
          -0.17,
          0.071,
          0.015,
          0.017,
          hair,
          0,
          0,
          s * 0.11,
        )
        b.shape('stone', s * 0.144, 0.068, -0.034, 0.046, 0.099, 0.115, hair)
      }
      b.shape('stone', 0, -0.026, -0.189, 0.026, 0.04, 0.03, '#ae6c4b')
      b.box(0, -0.082, -0.171, 0.058, 0.011, 0.013, '#814932')
      b.shape('stone', 0, 0.073, 0.044, 0.205, 0.193, 0.193, hair)
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4
        b.shape(
          'stone',
          sin(a) * 0.131,
          0.136 + cos(a) * 0.019,
          cos(a) * 0.138,
          0.088,
          0.118,
          0.075,
          i % 3 === 0 && !old ? '#503326' : hair,
          -0.34,
          a,
          0.57,
        )
      }
      if (leila) {
        b.shape('stone', 0, 0.086, 0.224, 0.113, 0.112, 0.113, hair)
        b.shape('stone', 0, -0.033, 0.222, 0.077, 0.163, 0.092, hair)
      }
      if (old) {
        b.shape('stone', 0, -0.108, -0.087, 0.165, 0.102, 0.115, hair)
        b.tube(0, 0.144, 0, 0.318, 0.311, 0.034, '#655130', 12)
        b.tube(0, 0.166, 0, 0.194, 0.16, 0.127, '#867448', 12)
        b.tube(0, 0.172, 0, 0.2, 0.19, 0.039, strap, 12)
      }
    })
    this.tail = part(body, -0.218, 0.547, 0.126, (b) => {
      b.box(0, -0.165, 0, 0.125, 0.355, 0.03, scarf)
      b.box(0, -0.292, 0.018, 0.128, 0.017, 0.01, '#ffe1ab')
      b.box(0, -0.318, 0.018, 0.128, 0.008, 0.01, '#ffe1ab')
      for (let i = 0; i < 5; i++)
        b.box((i - 2) * 0.025, -0.366, 0, 0.014, 0.069, 0.019, scarf)
    })
    this.badge = part(body, 0, 0.137, 0.46, (b) => {
      for (const s of [-1, 1])
        b.box(s * 0.028, 0, 0, 0.076, 0.022, 0.02, brass, 0, 0, s * 0.61)
    })
    this.badge.visible = false
    this.limbs = [-1, 1].map((s) => {
      const arm = part(body, s * 0.276, 0.479, 0, (b) => {
        b.tube(0, -0.281, 0, 0.079, 0.102, 0.279, jacket, 9)
        b.shape('stone', 0, -0.009, 0, 0.105, 0.094, 0.108, jacket)
        b.tube(0, -0.251, 0, 0.088, 0.093, 0.057, fold, 9)
        b.box(s * 0.091, -0.109, 0, 0.025, 0.086, 0.088, '#3b4a38', 0.78)
        b.box(s * 0.106, -0.108, 0, 0.012, 0.052, 0.05, brass, 0.78)
      })
      const elbow = part(arm, 0, -0.272, 0, (b) => {
        b.shape('stone', 0, -0.009, 0, 0.084, 0.097, 0.089, fold)
        b.tube(0, -0.237, 0, 0.064, 0.082, 0.24, jacket, 9)
        b.tube(0, -0.252, 0, 0.071, 0.076, 0.046, fold, 9)
        b.shape('stone', 0, -0.324, 0, 0.069, 0.102, 0.076, strap)
        b.shape(
          'stone',
          -s * 0.031,
          -0.303,
          -0.052,
          0.037,
          0.061,
          0.053,
          leather,
        )
      })
      const leg = part(base, s * 0.123, 0.91, 0, (b) => {
        b.tube(0, -0.416, 0, 0.088, 0.123, 0.438, pants, 10)
        b.shape('stone', 0, -0.115, 0, 0.124, 0.212, 0.134, pants)
        b.box(0.091 * s, -0.238, 0.01, 0.063, 0.148, 0.149, '#435053')
        b.box(0.096 * s, -0.19, 0.01, 0.073, 0.045, 0.165, '#536061')
      })
      const knee = part(leg, 0, -0.414, 0, (b) => {
        b.shape('stone', 0, 0, -0.016, 0.097, 0.12, 0.099, '#424d4e')
        b.tube(0, -0.35, 0, 0.071, 0.092, 0.351, pants, 10)
        b.tube(0, -0.423, 0, 0.096, 0.093, 0.171, boots, 9)
        b.tube(0, -0.288, 0, 0.097, 0.101, 0.058, leather, 9)
        b.shape('stone', 0, -0.418, -0.059, 0.117, 0.097, 0.185, boots)
        b.box(0, -0.466, -0.055, 0.19, 0.047, 0.315, '#292822')
        for (let i = 0; i < 3; i++)
          b.box(
            0,
            -0.311 - 0.023 * i,
            -0.095 - i * 0.023,
            0.1,
            0.014,
            0.015,
            '#b4895b',
          )
      })
      return { s, arm, elbow, leg, knee }
    })
    this.dyes = []
    if (hero)
      base.traverse((m) => {
        if (!m.geometry?.attributes.color) return
        const attr = m.geometry.attributes.color
        for (const [hex, shade, channel] of [
          [jacket, 1, 2],
          [scarf, 1, 3],
          [pants, 1, 4],
          [fold, 0.52, 2],
        ]) {
          const c = new T.Color(hex),
            indices = []
          for (let i = 0; i < attr.count; i++)
            if (
              Math.abs(attr.getX(i) - c.r) +
                Math.abs(attr.getY(i) - c.g) +
                Math.abs(attr.getZ(i) - c.b) <
              0.0001
            )
              indices.push(i)
          if (indices.length) this.dyes.push({ attr, indices, shade, channel })
        }
      })
  }
  dress(id, medal) {
    this.badge.visible = medal
    if (this.coat === id) return
    this.coat = id
    if (this.hat) {
      this.head.remove(this.hat)
      this.hat.geometry.dispose()
      this.hat = null
    }
    const [, , coat, trim, , kind] = skins[id]
    if (kind)
      this.hat = part(this.head, 0, 0.174, 0, (b) => {
        if (kind === 'crown') {
          b.tube(0, -0.057, 0, 0.219, 0.227, 0.093, coat, 12)
          for (let i = 0; i < 8; i++)
            b.tube(
              0.19 * sin((i * PI) / 4),
              0.03,
              0.19 * cos((i * PI) / 4),
              0.066,
              0,
              0.101,
              coat,
              5,
            )
        } else {
          b.shape(
            'stone',
            0,
            0.013,
            0,
            0.254,
            0.164,
            0.258,
            kind === 'sail' ? trim : coat,
          )
          b.tube(
            0,
            -0.054,
            0,
            0.233,
            0.234,
            0.086,
            kind === 'knit' ? coat : trim,
            14,
          )
          if (kind === 'knit')
            b.shape('stone', 0, 0.18, 0, 0.073, 0.073, 0.073, trim)
          else if (kind === 'hat')
            b.tube(0, -0.069, 0, 0.338, 0.33, 0.036, coat, 16)
          else b.box(0, -0.041, -0.239, 0.337, 0.033, 0.199, coat)
        }
      })
    for (const { attr, indices, shade, channel } of this.dyes) {
      const c = new T.Color(skins[id][channel]).multiplyScalar(shade)
      for (const i of indices) attr.setXYZ(i, c.r, c.g, c.b)
      attr.needsUpdate = true
    }
  }
  sync(p, t, visible) {
    const a = clamp(p.speed / 3.4),
      run = clamp((p.speed - 3.6) / 3.7),
      jump = !p.grounded
    this.root.position.set(p.x, p.y, p.z)
    this.root.rotation.y = -p.yaw
    this.root.visible = visible
    this.body.position.y =
      0.917 +
      sin(t * 2.3) * 0.008 +
      (jump ? 0 : Math.abs(sin(p.phase)) * 0.045 * a)
    this.head.rotation.y = sin(t * 0.93) * 0.23 * (1 - a)
    this.head.rotation.x = 0.045 * cos(t * 1.6) + a * 0.06
    this.tail.rotation.x =
      -0.59 - 0.77 * a - 0.18 * sin(t * 3.8) - 0.13 * sin(p.phase)
    this.tail.rotation.z = -0.34 - 0.16 * sin(t * 2.84)
    this.body.rotation.z = 0.043 * cos(p.phase) * a
    this.body.rotation.x = -0.04 - a * 0.082 - run * 0.12
    this.body.rotation.y = sin(p.phase) * a * 0.107
    this.shadow.position.y = p.world.floorAt(p.x, p.z, p.r) - p.y + 0.022
    for (const { s, arm, elbow, leg, knee } of this.limbs) {
      const u = s * sin(p.phase),
        v = s * cos(p.phase)
      leg.rotation.x = jump
        ? s > 0
          ? 1
          : -0.21
        : u * a * (0.51 + 0.29 * run) + 0.09 * a
      knee.rotation.x = jump
        ? -0.83
        : -max(0, v) * a * (0.64 + 0.59 * run) - 0.08
      arm.rotation.x = jump ? s * 0.97 : -u * a * (0.53 + 0.37 * run) - 0.1
      arm.rotation.z = s * (jump ? 0.59 : 0.105)
      elbow.rotation.x = 0.19 + run * 0.94 + a * 0.28
    }
  }
}
export class Critter {
  constructor(scene, a) {
    this.a = a
    const root = (this.root = new T.Group())
    scene.add(root)
    const deer = a.type === 'deer',
      fox = a.type === 'fox'
    this.shadow = shadow(root, deer ? 0.65 : fox ? 0.4 : 0.27)
    const fur = deer ? '#a16a3e' : fox ? '#bb5322' : '#957b63',
      dark = deer ? '#573b25' : '#3e322b',
      pale = '#ead9b6'
    const h = deer ? 0.97 : fox ? 0.423 : 0.236,
      L = deer ? 0.68 : fox ? 0.44 : 0.26
    this.h = h
    this.L = L
    const body = (this.body = part(root, 0, h, 0, (b) => {
      b.shape('stone', 0, 0, 0, L * 0.47, h * 0.36, L, fur)
      b.shape(
        'ball',
        0,
        -h * 0.153,
        -L * 0.26,
        L * 0.4,
        h * 0.236,
        L * 0.695,
        pale,
      )
      if (deer) {
        b.shape('stone', 0, 0.24, -0.53, 0.208, 0.511, 0.213, fur, -0.48)
        b.shape('ball', 0, 0.067, 0.61, 0.141, 0.207, 0.123, pale)
        for (const s of [-1, 1])
          for (let j = 0; j < 5; j++)
            b.shape(
              'ball',
              s * (0.274 - 0.018 * Math.abs(j - 2)),
              0.103 + (j % 2) * 0.044,
              0.37 - j * 0.144,
              0.035,
              0.032,
              0.029,
              pale,
            )
      } else if (!fox) b.shape('ball', 0, 0.07, L, 0.072, 0.076, 0.064, pale)
    }))
    this.head = part(
      body,
      0,
      deer ? 0.606 : fox ? 0.158 : 0.132,
      -L * (deer ? 1.03 : 0.83),
      (b) => {
        const s = deer ? 1 : fox ? 0.78 : 0.563
        b.shape('stone', 0, 0, -0.044 * s, 0.181 * s, 0.192 * s, 0.217 * s, fur)
        b.shape(
          'stone',
          0,
          -0.071 * s,
          -0.211 * s,
          0.121 * s,
          0.109 * s,
          0.181 * s,
          fox ? pale : fur,
        )
        b.shape(
          'ball',
          0,
          -0.036 * s,
          -0.362 * s,
          0.076 * s,
          0.055 * s,
          0.043 * s,
          dark,
        )
        for (const m of [-1, 1]) {
          b.shape(
            'ball',
            m * 0.135 * s,
            0.025 * s,
            -0.156 * s,
            0.041 * s,
            0.039 * s,
            0.038 * s,
            '#241f1a',
          )
          b.shape(
            'ball',
            m * 0.149 * s,
            0.191 * s,
            0,
            0.087 * s,
            (deer ? 0.174 : fox ? 0.144 : 0.321) * s,
            0.064 * s,
            deer ? fur : dark,
            0.29,
            0,
            -m * (deer ? 0.88 : 0.3),
          )
          if (deer) {
            b.box(
              m * 0.169,
              0.321,
              0,
              0.043,
              0.547,
              0.044,
              '#654828',
              0.13,
              0,
              -m * 0.41,
            )
            b.box(
              m * 0.29,
              0.565,
              0.012,
              0.032,
              0.21,
              0.032,
              '#654828',
              -0.41,
              0,
              -m * 0.19,
            )
            b.box(
              m * 0.163,
              0.467,
              -0.044,
              0.033,
              0.235,
              0.035,
              '#654828',
              -0.69,
              0,
              m * 0.32,
            )
            b.box(
              m * 0.29,
              0.462,
              -0.044,
              0.034,
              0.244,
              0.035,
              '#654828',
              -0.67,
              0,
              -m * 0.73,
            )
          }
        }
      },
    )
    if (fox)
      this.tail = part(body, 0, 0.05, 0.287, (b) => {
        b.shape('stone', 0, -0.118, 0.266, 0.135, 0.124, 0.339, fur, 0.32)
        b.shape('ball', 0, -0.201, 0.529, 0.096, 0.092, 0.173, pale, 0.24)
      })
    this.legs = []
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const leg = part(
          body,
          s * L * 0.235,
          -h * 0.078,
          k * L * 0.625,
          (b) => {
            b.shape(
              'stone',
              0,
              -h * 0.221,
              0,
              h * 0.113,
              h * 0.304,
              h * 0.139,
              fur,
            )
            b.box(
              0,
              -h * 0.626,
              0.012,
              h * 0.078,
              h * 0.52,
              h * 0.083,
              fox ? dark : fur,
            )
            b.box(0, -h * 0.865, -0.005, h * 0.108, h * 0.11, h * 0.138, dark)
          },
        )
        this.legs.push({ leg, s, k })
      }
  }
  sync(t, p) {
    const a = this.a
    this.root.visible = (p.x - a.x) ** 2 + (p.z - a.z) ** 2 < 95 ** 2
    if (!this.root.visible) return
    this.root.position.set(a.x, a.y, a.z)
    this.root.rotation.y = -a.yaw
    this.shadow.position.y = 0.024
    const f = clamp(a.speed / a.sprint),
      w = clamp(a.speed / a.walk)
    const hop =
      a.type === 'hare'
        ? max(0, sin(a.phase)) * 0.18
        : Math.abs(sin(a.phase)) * 0.045
    const reach = this.L * 0.625,
      dx = sin(a.yaw) * reach,
      dz = -cos(a.yaw) * reach
    const front = a.world.height(a.x + dx, a.z + dz),
      back = a.world.height(a.x - dx, a.z - dz)
    const slope = clamp(Math.atan2(front - back, 2 * reach), -0.65, 0.65)
    this.body.rotation.x = slope
    this.body.position.z = this.h * sin(slope)
    this.body.position.y =
      this.h * cos(slope) + hop * w + (front + back) * 0.5 - a.y
    this.shadow.rotation.x = -PI / 2 + slope
    this.head.rotation.y = sin(t * 1.5 + a.homeX) * 0.57 * (1 - w)
    this.head.rotation.x = -0.15 + 0.17 * sin(t * 2 + a.homeZ)
    if (this.tail) this.tail.rotation.y = sin(t * 3) * 0.33
    for (const { leg, s, k } of this.legs)
      leg.rotation.x = sin(a.phase) * s * k * (0.38 * w + 0.48 * f)
  }
}
