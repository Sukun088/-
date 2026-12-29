import * as T from 'three'
import { Batch, color, clock } from './geometry.js'
import { sin, cos, PI, noise, random, smooth, max, min, abs } from './math.js'
const shaderNoise = `
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
`
const vertexShader = `varying vec3 vP; varying vec4 clip;
void main(){vP=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(vP,1.);gl_Position=clip;}`
function sky() {
  return new T.Mesh(
    new T.SphereGeometry(490, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { time: clock },
      vertexShader,
      fragmentShader:
        `varying vec3 vP;uniform float time;
 ` +
        shaderNoise +
        `
 void main(){
 vec3 dir=normalize(vP-cameraPosition);float h=max(.001,dir.y);
 vec3 air=mix(vec3(.81,.86,.84),vec3(.20,.46,.72),pow(smoothstep(.0,.53,h),.44));
 vec2 p=dir.xz/(h+.06)*1.14+vec2(time*.007,0.);
 float c=noise(p)*.55+noise(p*2.4)*.26+noise(p*4.8)*.13+noise(p*10.)*.06;
 air=mix(air,vec3(.98,.96,.9),smoothstep(.5,.72,c)*.88*smoothstep(.02,.16,h));
 gl_FragColor=vec4(air,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
}
// Distant rings follow the observer. The walkable rim belongs to WorldManager.
function mountains(layer) {
  const b = new Batch(),
    rng = random(4456 + layer),
    N = 210
  function point(i, j) {
    const a = (i * PI * 2) / N,
      u = cos(a),
      v = sin(a),
      t = j / 10
    const broad = noise(u * 6 + layer * 8, v * 6)
    const h =
      (layer ? 28 : 10) +
      (layer ? 53 : 27) * broad +
      14 * noise(u * 17, v * 17) +
      7 * noise(u * 53, v * 53)
    const r = 151 + layer * 76 + t * 75 + 14 * noise(u * 18 + t * 3, v * 18)
    return [
      u * r,
      -15 + (h + 15) * t + noise(u * 40 + t, v * 40 + t) * 5,
      v * r,
    ]
  }
  const paint = (p, q, r) => {
    const y = (p[1] + q[1] + r[1]) / 3
    const v = new T.Vector3(...p),
      n = new T.Vector3(...q)
        .sub(v)
        .cross(new T.Vector3(...r).sub(v))
        .normalize()
    if (n.y < 0) n.negate()
    const sun = max(0, n.dot(new T.Vector3(0.7, 0.5, 0.4)))
    const c = color(layer ? '#778d9e' : '#586e70').lerp(
      color(layer ? '#c3c7c6' : '#90a098'),
      sun * 0.74,
    )
    if (layer && y > 63 + n.y * -9 + rng() * 10)
      c.lerp(color('#e7e6db'), 0.63 + sun * 0.36)
    c.lerp(color('#d7ded7'), 0.06 + 0.56 * (1 - smooth(0, 52, y)))
    b.tri(p, q, r, c)
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < 10; j++) {
      const a = point(i, j),
        d = point(i + 1, j),
        c = point(i, j + 1),
        e = point(i + 1, j + 1)
      paint(a, d, c)
      paint(d, e, c)
    }
  return b.build(
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      fog: false,
    }),
    false,
    false,
  )
}
export class Atmosphere {
  constructor(scene, world, renderer) {
    this.scene = scene
    this.renderer = renderer
    scene.background = color('#dae1db')
    scene.fog = new T.FogExp2('#d2dbd7', 0.0102)
    this.back = [sky(), mountains(1), mountains(0)]
    scene.add(...this.back)
    scene.add(new T.HemisphereLight('#fff7ea', '#ada283', 1.98))
    const sun = (this.sun = new T.DirectionalLight('#fff1d5', 2.14))
    scene.add(sun, sun.target)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, {
      left: -31,
      right: 31,
      bottom: -31,
      top: 31,
      near: 1,
      far: 140,
    })
    sun.shadow.mapSize.set(1536, 1536)
    sun.shadow.bias = -0.00028
    sun.shadow.normalBias = 0.032
    sun.shadow.radius = 2
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    this.level = world.cfg.water
    this.target = new T.WebGLRenderTarget(448, 256)
    this.mirror = new T.PerspectiveCamera()
    this.clip = new T.Plane(new T.Vector3(0, 1, 0), -this.level - 0.025)
    this.waterMat = new T.ShaderMaterial({
      vertexShader,
      uniforms: {
        time: clock,
        reflection: { value: this.target.texture },
        reflectAmount: { value: 0 },
      },
      fragmentShader:
        `varying vec3 vP;varying vec4 clip;
 uniform float time,reflectAmount;uniform sampler2D reflection;
 ` +
        shaderNoise +
        `
 void main(){
 vec2 uv=clip.xy/clip.w*.5+.5;
 vec2 a=vP.xz*vec2(1.35,7.);
 float n=noise(a+vec2(time*.3,time*.65))*.65+noise(a*1.74-vec2(time*.34,.0))*.35;
 vec2 wave=vec2((n-.5)*.012,(n-.5)*.062);
 vec3 ref=mix(vec3(.54,.63,.62),texture2D(reflection,vec2(uv.x,1.-uv.y)+wave).rgb,reflectAmount);
 float f=abs(normalize(cameraPosition-vP).y);
 vec3 lake=mix(vec3(.082,.188,.193),vec3(.115,.237,.228),n);
 vec3 lit=mix(lake,ref,.13+.5*pow(1.-f,3.));
 lit+=smoothstep(.79,.88,n)*.118;
 lit=mix(lit,vec3(.81,.86,.84),smoothstep(900.,8500.,distance(cameraPosition,vP)));
 gl_FragColor=vec4(lit,1.);
 #include <colorspace_fragment>
 }`,
    })
    this.waters = world.ponds.map((p) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(p.rx * 2 + 7, p.rz * 2 + 7),
        this.waterMat,
      )
      m.rotation.x = -PI / 2
      m.position.set(p.x, this.level, p.z)
      scene.add(m)
      return m
    })
    this.frustum = new T.Frustum()
  }
  draw(cam, p, quality) {
    const r = this.renderer,
      s = this.scene,
      l = this.sun
    this.back.forEach((o) =>
      o.position.set(cam.position.x, cam.position.y, cam.position.z),
    )
    l.target.position.set(Math.round(p.x), Math.round(p.y), Math.round(p.z))
    l.position.copy(l.target.position).add(new T.Vector3(46, 54, -21))
    const size = [768, 1536, 2048][quality]
    if (l.shadow.mapSize.x !== size) {
      l.shadow.mapSize.set(size, size)
      l.shadow.map?.dispose()
      l.shadow.map = null
    }
    const range = quality ? 31 : 19
    if (l.shadow.camera.right !== range) {
      Object.assign(l.shadow.camera, {
        left: -range,
        right: range,
        top: range,
        bottom: -range,
      })
      l.shadow.camera.updateProjectionMatrix()
    }
    cam.layers.enable(1)
    cam.updateMatrixWorld()
    this.frustum.setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(
        cam.projectionMatrix,
        cam.matrixWorldInverse,
      ),
    )
    const mirror =
      quality > 0 &&
      this.waters.some((w) => {
        w.updateMatrixWorld()
        return (
          this.frustum.intersectsObject(w) &&
          w.position.distanceTo(cam.position) < 75
        )
      })
    if (mirror) {
      const m = this.mirror
      m.copy(cam)
      m.layers.set(0)
      m.position.y = 2 * this.level - cam.position.y
      m.rotation.set(-cam.rotation.x, cam.rotation.y, 0, 'YXZ')
      this.waters.forEach((w) => (w.visible = false))
      r.clippingPlanes = [this.clip]
      r.setRenderTarget(this.target)
      r.shadowMap.autoUpdate = false
      r.shadowMap.needsUpdate = false
      r.render(s, m)
      r.setRenderTarget(null)
      r.clippingPlanes = []
      r.shadowMap.autoUpdate = true
      this.waters.forEach((w) => (w.visible = true))
    }
    this.waterMat.uniforms.reflectAmount.value = +mirror
    r.render(s, cam)
  }
}
