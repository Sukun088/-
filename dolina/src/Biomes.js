import * as T from 'three'
import { Batch, color, prop, clock } from './geometry.js'
import { random, cos, sin, PI } from './math.js'
import { pathFrame, point, count, gain, baseY } from './Course.js'
const timber = '#75523a',
  white = '#f1e4c8',
  roof = '#aa4934',
  brass = '#dc9e39'
const palette = [
  '#ac4333',
  '#486666',
  '#cf9137',
  '#4a6743',
  '#876170',
  '#39506a',
]
const fir = (b, x, y, z, h, r) =>
  prop(b, { x, y, z, type: r() < 0.2 ? 'fir' : 'pine', scale: h }, r)
const flow = new T.ShaderMaterial({
  uniforms: { time: clock },
  side: T.DoubleSide,
  vertexShader:
    'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float time;varying vec2 v;
 void main(){float streak=sin(v.x*237.+2.*sin(v.y*5.+time*1.4))*.06+sin(v.x*86.-v.y*3.)*.08;
 float foam=smoothstep(.8,1.,1.-v.y)+smoothstep(.93,1.,v.y)+.17*sin(v.y*29.+time*7.+v.x*93.);
 gl_FragColor=vec4(mix(vec3(.20,.407,.44),vec3(.89,.93,.85),clamp(.27+foam+streak,0.,1.)),1.);
 #include <colorspace_fragment>
 }`,
})
function waterfall(b, g, n, sky, r) {
  const z = -46 * n,
    y = n * 8
  const plane = new T.Mesh(new T.PlaneGeometry(112, 46.1), sky.waterMat)
  plane.rotation.x = -PI / 2
  plane.position.set(0, y, z - 23)
  g.add(plane)
  const falls = new T.Mesh(new T.PlaneGeometry(22, 8.15), flow)
  falls.position.set(0, y + 4, z - 45.7)
  g.add(falls)
  b.box(0, y - 6, z - 46, 109, 28, 0.28, '#757568')
  for (let i = 0; i < 50; i++)
    b.shape(
      'ball',
      r() * 22 - 11,
      y + 0.12,
      z - 45.6 + r(),
      0.64 + r(),
      0.27 + r() * 0.45,
      0.77,
      '#d4e3d8',
    )
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = s * (31 + r() * 4),
        zz = z - 5.7 * i
      b.shape('stone', x, y + 2, zz, 11, 6 + r() * 4, 9, '#7c8854')
      b.shape('stone', x - s * 9, y, zz, 3 + r() * 2, 3 + r() * 3, 4, '#787b6c')
      for (let j = 0; j < 4; j++)
        fir(b, x + r() * 11 - 5, y + 5, zz + r() * 5, 6 + r() * 16, r)
    }
    for (let i = 0; i < 7; i++)
      b.shape(
        'stone',
        s * (13 + i * 2),
        y + 4,
        z - 46,
        2 + r() * 2,
        4 + r() * 4,
        2,
        '#777e71',
        r() * 0.23,
        r(),
      )
    const h = 34 + 28 * r() + Math.max(0, n - 90) * 0.44
    b.shape('ball', s * 53, y - 7, z - 33, 31, h, 31, '#8d9688')
    if (n > 54)
      b.shape('ball', s * 53, y + h * 0.66, z - 33, 10, h * 0.31, 10, '#e6e8dc')
  }
}
function tree(b, n, r) {
  // One trunk shared by every flight. Only the surrounding vertical bands stream.
  const y = n * 9
  b.tube(34, y - 10, 0, 14.8, 14.8, 10.2, '#624531', 24)
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12
    b.tube(
      34 + cos(a) * 14.4,
      y - 10,
      sin(a) * 14.4,
      1.14,
      1.22,
      10.2,
      i % 3 ? '#785239' : '#583a28',
      6,
    )
  }
  for (let j = 0; j < 5; j++) {
    const a = r() * 6.28
    b.shape(
      'ball',
      34 + cos(a) * 15.8,
      y - 2 - j * 1.4,
      sin(a) * 15.8,
      3.3,
      1.6,
      3.1,
      j % 2 ? '#677f3a' : '#849b47',
      0,
      a,
      0,
      0.045,
    )
  }
  for (let j = 0; j < 38; j++) {
    const a = j * 2.4,
      rad = 61 + (j % 5) * 10,
      x = 34 + sin(a) * rad,
      z = cos(a) * rad
    b.tube(x, y - 10, z, 1.8, 1.8, 10.2, '#66472f', 6)
    if (j % 3 === n % 3)
      for (let i = 0; i < 3; i++)
        b.shape(
          'ball',
          x + r() * 5,
          y - 8 + r() * 8,
          z + r() * 5,
          10,
          6,
          9,
          i % 2 ? '#557642' : '#455f3c',
          r(),
          a,
          0.1,
          0.07,
        )
  }
  if (n === 0) b.box(34, -1, 0, 250, 2, 250, '#657048')
  if (n === count)
    for (let j = 0; j < 36; j++)
      b.shape(
        'ball',
        34 + cos(j) * r() * 19,
        y + 6 + r() * 5,
        sin(j) * r() * 19,
        9,
        7,
        9,
        j % 2 ? '#799543' : '#547438',
      )
}
function city(b, n, r) {
  const z = -42 * n,
    y = n * 10
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = s * (31 + j * 16),
        zz = z - 22 + (j % 2) * 14,
        h = y + 7 + r() * 46
      const w = 15 + j * 5,
        d = 26 + r() * 12
      b.box(
        x,
        h - 70,
        zz,
        w,
        140,
        d,
        ['#82675d', '#797f83', '#ad905f'][(j + n + 3) % 3] || '#868d88',
      )
      b.box(x, h, zz, w + 0.52, 0.57, d + 0.63, '#d2c6a9')
      for (let k = 2; k < 95; k += 3.6) {
        b.box(x - s * w * 0.501, h - k, zz, 0.13, 2, d - 0.8, '#435663')
        b.box(x, h - k, zz + d * 0.501, w - 0.8, 2, 0.12, '#455662')
      }
      for (let k = -3; k <= 3; k++)
        b.box(
          x - s * (w * 0.5 + 0.14),
          h - 49,
          zz + (d * k) / 7,
          0.34,
          98,
          0.39,
          '#b2a893',
        )
      b.box(x, h + 1.2, zz, 9, 2.6, 10, '#838e89')
      for (let k = 0; k < 3; k++)
        b.tube(x + 3 * k - 3, h + 2.4, zz, 1.15, 1.15, 1.3, '#586168')
    }
    if ((n + s + 6) % 4 === 0) {
      const x = s * 20
      b.box(x, y + 2, z, 2.2, 61, 2.2, brass)
      b.box(x - s * 5, y + 22, z, 27, 1.1, 1.35, brass)
      b.box(x, y + 23, z, 3.1, 3.1, 3.1, '#4d5c63')
      for (let i = -2; i <= 2; i++)
        b.box(x - i * 4 - s * 5, y + 23, z, 0.28, 4, 0.24, brass, 0, 0, 0.78)
    }
  }
  b.box(0, -0.24, z, 200, 0.43, 43, '#505860')
}
function ocean(b, n, r) {
  const f = pathFrame(3, n + 0.52),
    y = f.y
  for (const s of [-1, 1]) {
    const x = s * (35 + r() * 16),
      z = f.z
    if ((n + s + 2) % 3 === 0) {
      b.shape('stone', x, y - 36, z, 13, 41, 12, '#747a75')
      if (y > 40) b.tube(x, 0, z, 10, 6, y - 19, '#69716a', 9)
      b.tube(x, y - 1, z, 3.7, 2.4, 19, white, 14)
      for (let i = 1; i < 5; i += 2)
        b.tube(
          x,
          y - 1 + i * 3.7,
          z,
          3.8 - 0.26 * i,
          3.55 - 0.26 * i,
          3.7,
          roof,
          14,
        )
      b.tube(x, y + 18, z, 3.53, 3.53, 0.47, '#45443e')
      b.tube(x, y + 18.4, z, 2.1, 2.1, 3.4, '#b6c6b4')
      b.tube(x, y + 21.8, z, 3, 0.1, 2.3, roof)
    } else {
      b.shape('stone', x, 1, z, 5, 2.6, 12, '#985734')
      b.tube(x, 1, z, 0.29, 0.19, y + 8, timber)
      b.tri([x, y + 8, z], [x, y - 10, z + 11], [x, y - 10, z], color(white))
      b.tri(
        [x, y + 5, z],
        [x, y - 10, z - 8],
        [x, y - 10, z - 0.6],
        color(roof),
      )
    }
  }
  if (n > 6 && n % 2 === 0)
    for (let j = 0; j < 10; j++)
      b.shape(
        'ball',
        r() * 110 - 55,
        y - 38 + r() * 6,
        f.z + r() * 15,
        14,
        4,
        10,
        '#dee6e2',
      )
}
function room(b, n, r) {
  const y = n * 14
  if (n === 0) b.box(-47, -1, -21, 270, 2, 270, '#ab7850')
  const c = palette[(n + 6) % 6]
  // Books piled in the middle of a single room.
  for (let j = 0; j < 2; j++) {
    b.box(-47, y + j * 7 + 3.5, -21, 52, 6.8, 52, '#d3c69d')
    for (const s of [-1, 1])
      b.box(
        -47,
        y + j * 7 + 3.5 + s * 3.3,
        -21,
        54,
        0.54,
        54,
        j ? c : '#654438',
      )
    b.box(
      -47,
      y + j * 7 + 3.5,
      -21 + 26 * (2 * j - 1),
      53,
      6.78,
      2,
      j ? c : '#654438',
    )
  }
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2
    const at = (v, h, d, w, t, l, col) =>
      b.box(
        -47 + cos(a) * d + sin(a) * v,
        y + h,
        -21 + sin(a) * d - cos(a) * v,
        l,
        t,
        w,
        col,
        0,
        -a,
      )
    at(0, 7, 93, 186, 14.1, 1.5, '#c9b68e')
    at(0, 1, 80, 154, 1.8, 24, timber)
    for (let i = -8; i <= 8; i++) {
      const h = 7 + r() * 5,
        j = i * 8
      at(j, h * 0.5 + 1.9, 79, 7.6, h, 17, palette[Math.floor(r() * 6)])
      for (const Y of [h + 1, 3.1]) at(j, Y, 70.4, 7.6, 0.26, 0.3, '#e6c484')
    }
  }
}
// Signature structure just beyond the final landing.
function summit(b, l) {
  const f = pathFrame(l, count),
    y = f.y
  const box = (side, h, d, w, t, len, c) => {
    const q = point(f, side, d)
    b.box(q.x, y + h, q.z, w, t, len, c, 0, -f.a)
  }
  const back = point(f, 0, l === 0 ? 18 : 12)
  if (l === 0) {
    b.shape('stone', back.x, y - 9, back.z, 19, 10, 15, '#88887b')
    b.shape('stone', back.x, y - 2, back.z, 15, 4, 10, '#f1f1e6')
  } else if (l === 1) {
    for (let i = -2; i <= 2; i++) box(i * 2, 1, 11, 1.78, 4, 3, timber)
    box(0, 3.6, 11, 11, 0.68, 5, '#695439')
  } else if (l === 2) {
    box(0, -7, 12, 32, 14, 18, '#62696d')
    b.tube(back.x, y, back.z, 1.1, 0.2, 23, '#616e70')
    for (let i = 0; i < 4; i++)
      box(0, 5 + i * 4, 12, 11 - i * 2, 0.32, 0.32, roof)
  } else if (l === 3) {
    b.tube(back.x, y - 26, back.z, 7, 5, 26, white, 16)
    b.tube(back.x, y, back.z, 5.6, 5.6, 1, roof, 16)
    b.tube(back.x, y + 1, back.z, 4.4, 4.4, 6, '#c4b578', 14)
    b.tube(back.x, y + 7, back.z, 6, 0.12, 4, roof, 16)
  } else {
    box(0, -1, 8, 28, 1.94, 16, timber)
    for (let i = 0; i < 3; i++) box(-7 + i * 7, 3, 9, 6.3, 6, 6, palette[i])
  }
  for (const i of [-1, 1]) {
    box(i * 4.4, 3, 1, 0.12, 6, 0.12, timber)
    box(i * 5.3, 5, 1, 1.82, 1.4, 0.09, roof)
    box(i * 5.3, 5, 1.05, 0.31, 1.14, 0.09, white)
  }
}

// Continuous backing for the two helical courses. Detail layers still stream.
export function backdrop(l, mat) {
  const b = new Batch(),
    h = gain[l] * count + baseY[l]
  if (l === 1) {
    b.tube(34, -10, 0, 14.4, 14.4, h + 18, '#5e412d', 24)
    for (let j = 0; j < 38; j++) {
      const a = j * 2.4,
        rad = 61 + (j % 5) * 10
      b.tube(
        34 + sin(a) * rad,
        -10,
        cos(a) * rad,
        1.71,
        1.71,
        h + 14,
        '#60442f',
        6,
      )
    }
    b.box(34, -3, 0, 300, 3, 300, '#44583d')
  } else if (l === 4) {
    b.box(-47, h / 2, -21, 51, h, 51, '#896849')
    for (const s of [-1, 1]) {
      b.box(-47 + s * 95, h / 2, -21, 1, h + 54, 192, '#cab390')
      b.box(-47, h / 2, -21 + s * 95, 192, h + 54, 1, '#cab390')
    }
    b.box(-47, h + 25, -21, 200, 1, 200, '#e2d8b8')
    b.box(-47, -4, -21, 200, 1, 200, '#ac7756')
  } else return
  return b.build(mat, false, false)
}
export function scenery(l, n, mat, sky) {
  const b = new Batch(),
    g = new T.Group(),
    r = random(73 + l * 91 + n * 7317)
  if (n >= -1 && n <= count) {
    if (l === 0) waterfall(b, g, n, sky, r)
    if (l === 1) tree(b, n, r)
    if (l === 2) city(b, n, r)
    if (l === 3) ocean(b, n, r)
    if (l === 4) room(b, n, r)
    if (n === count) summit(b, l)
  }
  if (b.p.length) g.add(b.build(mat, false))
  return g
}
