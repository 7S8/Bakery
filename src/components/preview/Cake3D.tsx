import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { INSCRIPTION_FONTS, SIZES } from '../../data/options'
import { candleDigits } from '../../lib/pricing'
import { seeded } from '../../lib/random'
import type { CakeDesign } from '../../types'
import { unitOutline } from './geometry'
import { tierPalette } from './Tier'
import { useT } from '../../i18n'

/**
 * A real 3D cake (WebGL): drag to turn it, it slowly turns by itself until touched.
 * Units are centimetres. Rebuilt whenever the design changes; the camera stays where it is.
 */

const TIER_WIDTH = [1, 0.72, 0.5]
const TIER_HEIGHT: Record<number, number[]> = { 1: [11], 2: [10, 9], 3: [10, 9, 8] }

interface Props {
  design: CakeDesign
  className?: string
  /** Shown if WebGL is not available. */
  fallback?: React.ReactNode
}

export default function Cake3D({ design, className, fallback }: Props) {
  const mount = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!mount.current) return
    try {
      stage.current = createStage(mount.current)
    } catch {
      setFailed(true)
      return
    }
    return () => {
      stage.current?.dispose()
      stage.current = null
    }
  }, [])

  const t = useT()
  useEffect(() => {
    stage.current?.show(design)
  }, [design])

  if (failed) return <>{fallback}</>
  return <div ref={mount} className={className} role="img" aria-label={t('3D preview of your cake. Drag to turn it.')} style={{ touchAction: 'pan-y' }} />
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

interface Stage {
  show: (design: CakeDesign) => void
  dispose: () => void
}

function createStage(el: HTMLDivElement): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  // Neutral tone mapping keeps pastel colours true instead of washing them out.
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  el.appendChild(renderer.domElement)
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  renderer.domElement.style.display = 'block'

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  scene.environmentIntensity = 0.7

  const camera = new THREE.PerspectiveCamera(28, 1, 1, 500)
  camera.position.set(0, 34, 92)

  // Soft studio light from the upper left, with a gentle fill.
  // High and in front, like a softbox: short soft shadows that stay under the stand.
  const key = new THREE.DirectionalLight('#fff4e6', 2.1)
  key.position.set(-22, 115, 40)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 14
  key.shadow.blurSamples = 20
  key.shadow.bias = -0.0004
  const sc = key.shadow.camera
  sc.left = -60
  sc.right = 60
  sc.top = 60
  sc.bottom = -60
  sc.near = 1
  sc.far = 200
  scene.add(key)
  scene.add(new THREE.HemisphereLight('#fffaf5', '#d9c9bc', 0.65))
  const front = new THREE.DirectionalLight('#ffffff', 0.3)
  front.position.set(10, 25, 90)
  scene.add(front)
  const rim = new THREE.DirectionalLight('#ffffff', 0.6)
  rim.position.set(40, 30, -40)
  scene.add(rim)

  const floor = new THREE.Mesh(new THREE.CircleGeometry(220, 64), new THREE.ShadowMaterial({ opacity: 0.09, color: '#5a2a38' }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)
  // Soft contact shadow under the foot of the stand.
  const contactTex = canvasTexture((ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(60,40,30,0.38)')
    g.addColorStop(0.45, 'rgba(60,40,30,0.16)')
    g.addColorStop(1, 'rgba(60,40,30,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }, 256, 256)
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }))
  contact.rotation.x = -Math.PI / 2
  contact.position.y = 0.02
  scene.add(contact)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enablePan = false
  controls.enableZoom = false
  controls.enableDamping = true
  controls.minPolarAngle = 0.75
  controls.maxPolarAngle = 1.42
  controls.autoRotate = true
  controls.autoRotateSpeed = 0.7
  controls.addEventListener('start', () => (controls.autoRotate = false))

  let cake: THREE.Group | null = null
  let height = 30

  const frame = () => {
    // Frame the whole cake: aim at its middle and stand back far enough for its height.
    const target = new THREE.Vector3(0, height * 0.56, 0)
    controls.target.copy(target)
    const dist = Math.max(76, height * 2.85)
    const dir = camera.position.clone().sub(target).normalize()
    camera.position.copy(target.clone().add(dir.multiplyScalar(dist)))
    controls.update()
  }

  const resize = () => {
    const w = el.clientWidth || 1
    const h = el.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Keep the cake inside narrow views too.
    camera.fov = w / h < 0.9 ? 28 / Math.max(0.55, w / h / 0.9) : 28
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(el)
  resize()

  renderer.setAnimationLoop(() => {
    controls.update()
    renderer.render(scene, camera)
  })

  return {
    show(design) {
      if (cake) {
        scene.remove(cake)
        disposeTree(cake)
      }
      const built = buildCake(design)
      cake = built.group
      height = built.height
      scene.add(cake)
      frame()
    },
    dispose() {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      controls.dispose()
      if (cake) disposeTree(cake)
      floor.geometry.dispose()
      ;(floor.material as THREE.Material).dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}

function disposeTree(obj: THREE.Object3D) {
  obj.traverse((o) => {
    const m = o as THREE.Mesh
    m.geometry?.dispose()
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
    for (const mat of mats) {
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose()
      mat.dispose()
    }
  })
}

/* ------------------------------------------------------------------ */
/* Cake                                                                */
/* ------------------------------------------------------------------ */

function buildCake(design: CakeDesign) {
  const group = new THREE.Group()
  const size = SIZES.find((s) => s.id === design.size) ?? SIZES[1]
  const baseR = size.diameterCm / 2
  const heights = TIER_HEIGHT[design.tiers] ?? TIER_HEIGHT[1]

  const standH = 9
  group.add(stand(baseR + 3.2, standH))

  let y = standH
  for (let i = 0; i < design.tiers; i++) {
    const r = baseR * TIER_WIDTH[i]
    const h = heights[i]
    const tier = buildTier(design, i, r, h)
    tier.position.y = y
    group.add(tier)
    y += h
  }
  const topR = baseR * TIER_WIDTH[design.tiers - 1]
  const extras = topDecor(design, topR)
  extras.position.y = y
  group.add(extras)
  return { group, height: y + (design.candles.type !== 'none' ? 7 : 2) }
}

/** The tier outline in centimetres, as a closed THREE.Shape lying in x/−z. */
function outlineShape(shape: CakeDesign['shape'], r: number): THREE.Shape {
  const pts = unitOutline(shape)
  const s = new THREE.Shape()
  pts.forEach((p, i) => (i === 0 ? s.moveTo(p.x * r, -p.z * r) : s.lineTo(p.x * r, -p.z * r)))
  s.closePath()
  return s
}

/** Points along the tier's outline, evenly spaced. */
function rimPoints(shape: CakeDesign['shape'], r: number, spacing: number) {
  const pts = unitOutline(shape).map((p) => new THREE.Vector3(p.x * r, 0, p.z * r))
  const curve = new THREE.CatmullRomCurve3(pts, true)
  const n = Math.max(8, Math.round(curve.getLength() / spacing))
  return curve.getSpacedPoints(n).slice(0, n).map((p, i, all) => {
    const next = all[(i + 1) % all.length]
    return { p, angle: Math.atan2(next.x - p.x, next.z - p.z) }
  })
}

function tierBody(shape: CakeDesign['shape'], r: number, h: number): THREE.BufferGeometry {
  const edge = Math.min(0.6, h * 0.08)
  if (shape === 'round') {
    // Turned profile: flat bottom, straight side and a softly rounded top edge, like smoothed buttercream.
    const prof: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r, h - edge)]
    for (let k = 1; k <= 8; k++) {
      const a = (k / 8) * (Math.PI / 2)
      prof.push(new THREE.Vector2(r - edge + Math.cos(a) * edge, h - edge + Math.sin(a) * edge))
    }
    prof.push(new THREE.Vector2(0, h))
    return new THREE.LatheGeometry(prof, 160)
  }
  const g = new THREE.ExtrudeGeometry(outlineShape(shape, r - edge), {
    depth: h - edge * 2,
    bevelEnabled: true,
    bevelThickness: edge,
    bevelSize: edge,
    bevelSegments: 5,
    curveSegments: 1,
  })
  g.rotateX(-Math.PI / 2)
  g.translate(0, edge, 0)
  g.computeVertexNormals()
  return g
}

function buildTier(design: CakeDesign, i: number, r: number, h: number): THREE.Group {
  const g = new THREE.Group()
  const pal = tierPalette(design, i)
  const ganache = design.coating === 'ganache'
  const textured = design.finish === 'textured' && design.coating !== 'none'

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(pal.side),
    roughness: ganache ? (textured ? 0.45 : 0.16) : 0.55,
    // a touch of warmth in the shadows, as light scatters into real cream
    emissive: new THREE.Color(pal.side).multiplyScalar(ganache ? 0 : 0.05),
    clearcoat: ganache && !textured ? 0.7 : 0,
    clearcoatRoughness: 0.2,
    sheen: ganache ? 0 : 0.35,
    sheenColor: new THREE.Color('#ffffff'),
    sheenRoughness: 0.6,
  })
  const style = pal.coated ? (textured ? 'palette' : 'smooth') : design.frosting
  if (style === 'semi-naked') {
    mat.map = semiNakedTexture(pal.base, pal.sponge, i)
    mat.color.set('#ffffff')
  }
  mat.bumpMap = bumpTexture(style, i)
  mat.bumpScale = style === 'smooth' ? 1.4 : style === 'ruffles' ? 4 : 2.2
  if (design.extras.includes('shimmer')) {
    mat.sheen = 1
    mat.sheenColor = new THREE.Color('#f4e3b5')
    mat.iridescence = 0.25
  }

  const body = new THREE.Mesh(tierBody(design.shape, r, h), mat)
  body.castShadow = true
  body.receiveShadow = true
  g.add(body)

  if (design.coating === 'drip') g.add(drips(design, r, h, i))
  if (design.borderBottom !== 'none') g.add(border(design, design.borderBottom, r, 0.45, i * 2))
  if (design.borderTop !== 'none') g.add(border(design, design.borderTop, r * 0.97, h, i * 2 + 1))
  if (i === 0 && design.inscription.placement === 'front' && design.inscription.text.trim()) g.add(frontText(design, r, h))
  return g
}

function cream(color: string) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color('#fff'), sheenRoughness: 0.5 })
}

/** Piped border: beads, shells, rosettes or a ruffle, one by one around the edge. */
function border(design: CakeDesign, style: CakeDesign['borderTop'], r: number, y: number, seed: number) {
  const group = new THREE.Group()
  const rng = seeded(77 + seed)
  const mat = cream(design.pipingColor)
  const spacing = style === 'rosettes' ? 1.7 : style === 'ruffle' ? 1.3 : 1.1
  const geo =
    style === 'rosettes'
      ? new THREE.SphereGeometry(0.85, 20, 14)
      : style === 'ruffle'
        ? new THREE.TorusGeometry(0.55, 0.3, 10, 20)
        : new THREE.SphereGeometry(0.55, 18, 14)
  const pts = rimPoints(design.shape, r + 0.15, spacing)
  const mesh = new THREE.InstancedMesh(geo, mat, pts.length * (style === 'lambeth' ? 2 : 1))
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const s = new THREE.Vector3()
  let n = 0
  for (const { p, angle } of pts) {
    const j = 0.9 + rng() * 0.2
    q.setFromEuler(new THREE.Euler(0, angle, 0))
    if (style === 'shell') s.set(0.85 * j, 0.85 * j, 1.7 * j)
    else if (style === 'rosettes') s.set(j, 0.75 * j, j)
    else s.set(j, j, j)
    m.compose(new THREE.Vector3(p.x, y, p.z), q, s)
    mesh.setMatrixAt(n++, m)
    if (style === 'lambeth') {
      m.compose(new THREE.Vector3(p.x * 1.02, y - 1.1, p.z * 1.02), q, s.clone().multiplyScalar(0.7))
      mesh.setMatrixAt(n++, m)
    }
  }
  mesh.castShadow = true
  group.add(mesh)
  return group
}

/** Glossy chocolate: a poured top and drips running down the side. */
function drips(design: CakeDesign, r: number, h: number, i: number) {
  const group = new THREE.Group()
  const mat = new THREE.MeshPhysicalMaterial({ color: design.coatingColor, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 })
  const capR = r + 0.12
  const cap = new THREE.Mesh(tierBody(design.shape, capR, 0.9), mat)
  cap.position.y = h - 0.75
  cap.castShadow = true
  group.add(cap)
  const rng = seeded(201 + i * 31)
  for (const { p } of rimPoints(design.shape, capR, 1.25)) {
    if (rng() < 0.2) continue
    const len = 1 + Math.pow(rng(), 1.4) * h * 0.5
    const w = 0.3 + rng() * 0.18
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(w, len, 6, 12), mat)
    drip.scale.z = 0.6
    const out = p.clone().normalize().multiplyScalar(0.02)
    drip.position.set(p.x + out.x, h - 0.4 - len / 2, p.z + out.z)
    drip.lookAt(new THREE.Vector3(0, drip.position.y, 0))
    drip.castShadow = true
    group.add(drip)
    // a heavier bead at the end of each drip
    const bead = new THREE.Mesh(new THREE.SphereGeometry(w * 1.2, 14, 10), mat)
    bead.position.set(drip.position.x, h - 0.4 - len - w * 0.3, drip.position.z)
    bead.scale.z = 0.7
    bead.lookAt(new THREE.Vector3(0, bead.position.y, 0))
    group.add(bead)
  }
  return group
}

/* ------------------------------------------------------------------ */
/* On top: inscription, candles, sparkler                              */
/* ------------------------------------------------------------------ */

function topDecor(design: CakeDesign, r: number) {
  const group = new THREE.Group()
  const text = design.inscription.text.trim()
  if (design.inscription.placement === 'top' && text) {
    const tex = textTexture(text, design.inscription.color, fontFor(design), 1024, 512)
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(r * 1.5, r * 0.75),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, depthWrite: false }),
    )
    plane.rotation.x = -Math.PI / 2
    plane.position.set(0, 0.06, r * 0.18)
    group.add(plane)
  }

  const c = design.candles
  if (c.type === 'number') {
    const digits = candleDigits(c.number).split('')
    digits.forEach((d, k) => group.add(numberCandle(d, (k - (digits.length - 1) / 2) * 3.4, -r * 0.15)))
  } else if (c.type !== 'none') {
    const n = c.count
    const ringR = Math.min(r * 0.6, 1.4 + n * 0.45)
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + 0.3
      group.add(candle(c.type, Math.cos(a) * ringR, Math.sin(a) * ringR * 0.8 - r * 0.05, k))
    }
  }
  if (design.extras.includes('sparkler')) group.add(sparkler(-r * 0.35, -r * 0.3))
  return group
}

const CANDLE_COLORS = ['#F3EBDD', '#E9CEC6', '#C5D2DB', '#C7D0BB']

function candle(type: 'classic' | 'gold', x: number, z: number, i: number) {
  const g = new THREE.Group()
  const mat =
    type === 'gold'
      ? new THREE.MeshPhysicalMaterial({ color: '#D9B56C', metalness: 0.85, roughness: 0.25 })
      : new THREE.MeshPhysicalMaterial({ color: CANDLE_COLORS[i % CANDLE_COLORS.length], roughness: 0.4, clearcoat: 0.4 })
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 5.5, 20), mat)
  body.position.y = 2.75
  body.castShadow = true
  g.add(body, flame(5.5))
  g.position.set(x, 0, z)
  return g
}

function flame(y: number) {
  const g = new THREE.Group()
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), new THREE.MeshBasicMaterial({ color: '#2a1f18' }))
  wick.position.y = y + 0.25
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd27a' }))
  f.scale.set(1, 2.1, 1)
  f.position.y = y + 0.95
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff8e0' }))
  core.scale.set(1, 1.8, 1)
  core.position.y = y + 0.8
  g.add(wick, f, core)
  return g
}

function numberCandle(digit: string, x: number, z: number) {
  const g = new THREE.Group()
  // A solid gold numeral: the digit's outline, extruded with soft edges.
  const shape = digitShape(digit)
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false })
  geo.center()
  const mesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#D9B56C', metalness: 0.9, roughness: 0.22 }))
  geo.computeBoundingBox()
  const hgt = geo.boundingBox!.max.y - geo.boundingBox!.min.y
  mesh.position.y = hgt / 2
  mesh.castShadow = true
  g.add(mesh, flame(hgt))
  g.position.set(x, 0, z)
  return g
}

/** Traces a digit from a canvas into a THREE.Shape (outer outline and holes). */
function digitShape(digit: string): THREE.Shape[] {
  const W = 128
  const H = 192
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.font = `700 ${H * 0.95}px "Cormorant Garamond", serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(digit, W / 2, H / 2 + 4)
  const data = ctx.getImageData(0, 0, W, H).data
  // Built from thin horizontal strips, one per pixel row: fine enough to look smooth.
  const shapes: THREE.Shape[] = []
  const cell = 6.5 / H
  for (let yy = 0; yy < H; yy++) {
    let start = -1
    for (let xx = 0; xx <= W; xx++) {
      const on = xx < W && data[(yy * W + xx) * 4 + 3] > 128
      if (on && start < 0) start = xx
      if (!on && start >= 0) {
        const s = new THREE.Shape()
        const x0 = (start - W / 2) * cell
        const x1 = (xx - W / 2) * cell
        const y0 = (H - yy - 1) * cell
        const y1 = (H - yy) * cell
        s.moveTo(x0, y0)
        s.lineTo(x1, y0)
        s.lineTo(x1, y1)
        s.lineTo(x0, y1)
        s.closePath()
        shapes.push(s)
        start = -1
      }
    }
  }
  return shapes
}

function sparkler(x: number, z: number) {
  const g = new THREE.Group()
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 12, 6), new THREE.MeshStandardMaterial({ color: '#6b6b6b', metalness: 0.6, roughness: 0.4 }))
  stick.position.y = 6
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff3c4' }))
  spark.position.y = 12
  g.add(stick, spark)
  g.position.set(x, 0, z)
  return g
}

function frontText(design: CakeDesign, r: number, h: number) {
  const tex = textTexture(design.inscription.text.trim(), design.inscription.color, fontFor(design), 1024, 256)
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  const arc = Math.min(Math.PI * 0.8, (r * 1.6) / r)
  let mesh: THREE.Mesh
  if (design.shape === 'round') {
    const geo = new THREE.CylinderGeometry(r + 0.03, r + 0.03, h * 0.4, 64, 1, true, -arc / 2, arc)
    mesh = new THREE.Mesh(geo, mat)
  } else {
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.5, h * 0.4), mat)
    mesh.position.z = r * (design.shape === 'square' ? 0.95 : 0.7) + 0.05
  }
  mesh.position.y = h * 0.55
  return mesh
}

function fontFor(design: CakeDesign) {
  return INSCRIPTION_FONTS.find((f) => f.id === design.inscription.font)?.family ?? 'serif'
}

function textTexture(text: string, color: string, family: string, w: number, h: number) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')!
  let size = h * 0.55
  ctx.font = `600 ${size}px ${family}`
  while (ctx.measureText(text).width > w * 0.92 && size > 20) {
    size -= 4
    ctx.font = `600 ${size}px ${family}`
  }
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h / 2)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/* ------------------------------------------------------------------ */
/* Stand & textures                                                    */
/* ------------------------------------------------------------------ */

function stand(R: number, H: number) {
  const prof = [
    [0, 0], [5.8, 0], [6, 0.3], [5.9, 0.9], [4.6, 1.5], [2.2, 2.4], [1.6, 4], [1.4, H - 1.8], [2.4, H - 1.2],
    [R - 0.4, H - 1.0], [R, H - 0.7], [R, H - 0.2], [R - 0.3, H], [0, H],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const mesh = new THREE.Mesh(
    new THREE.LatheGeometry(prof, 128),
    new THREE.MeshPhysicalMaterial({ color: '#fbf6f6', roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.6 }),
  )
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function canvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 1024, h = 256) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!, w, h)
  const tex = new THREE.CanvasTexture(cv)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

/** Height map for the buttercream: spatula marks, comb lines, palette strokes or ruffles. */
function bumpTexture(style: string, seed: number) {
  const rng = seeded(13 + seed * 7 + style.length)
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, w, h)
    if (style === 'combed') {
      for (let y = 0; y < h; y += 10) {
        ctx.fillStyle = '#5a5a5a'
        ctx.fillRect(0, y, w, 4)
      }
    } else if (style === 'ruffles') {
      for (let y = 0; y < h; y += 24)
        for (let x = 0; x < w; x += 40) {
          const g = ctx.createRadialGradient(x + 20, y, 2, x + 20, y + 10, 26)
          g.addColorStop(0, '#d0d0d0')
          g.addColorStop(1, '#505050')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.ellipse(x + 20, y + 10, 22, 16, 0, 0, Math.PI)
          ctx.fill()
        }
    } else if (style === 'palette') {
      for (let k = 0; k < 140; k++) {
        ctx.strokeStyle = rng() > 0.5 ? '#a6a6a6' : '#666'
        ctx.lineWidth = 6 + rng() * 14
        ctx.lineCap = 'round'
        const x = rng() * w
        const y = rng() * h
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.quadraticCurveTo(x + 30, y - 10 + rng() * 20, x + 60 + rng() * 80, y + (rng() - 0.5) * 20)
        ctx.stroke()
      }
    } else {
      // smooth buttercream: soft uneven patches from the scraper, plus fine horizontal lines
      for (let k = 0; k < 260; k++) {
        const v = Math.round(110 + rng() * 36)
        ctx.fillStyle = `rgb(${v},${v},${v})`
        ctx.globalAlpha = 0.18
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, 20 + rng() * 70, 4 + rng() * 10, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let k = 0; k < 120; k++) {
        const v = Math.round(112 + rng() * 32)
        ctx.fillStyle = `rgb(${v},${v},${v})`
        ctx.globalAlpha = 0.3
        ctx.fillRect(rng() * w * 0.5, rng() * h, w * (0.3 + rng() * 0.7), 1 + rng() * 2)
      }
      ctx.globalAlpha = 1
    }
  })
}

/** Semi-naked: thin cream scraped over the sponge, which shows through in places. */
function semiNakedTexture(cream: string, sponge: string, seed: number) {
  const rng = seeded(5 + seed)
  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = sponge
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = cream
    ctx.globalAlpha = 0.85
    for (let k = 0; k < 400; k++) {
      ctx.beginPath()
      ctx.ellipse(rng() * w, rng() * h, 10 + rng() * 40, 3 + rng() * 6, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    for (const f of [0, 1 / 3, 2 / 3, 1]) ctx.fillRect(0, f * h - 10, w, 20)
  })
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
