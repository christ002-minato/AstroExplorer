import * as THREE from "three"

type RGB = [number, number, number]

function hash2(x: number, y: number, seed: number): number {
  let h = seed * 374761393 + x * 668265263 + y * 2246822519
  h = (h ^ (h >>> 13)) * 1274126177
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = smooth(xf)
  const v = smooth(yf)
  const a = hash2(xi, yi, seed)
  const b = hash2(xi + 1, yi, seed)
  const c = hash2(xi, yi + 1, seed)
  const d = hash2(xi + 1, yi + 1, seed)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let amp = 1
  let freq = 1
  let sum = 0
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq, seed + i * 131)
    norm += amp
    amp *= 0.5
    freq *= 2
  }
  return sum / norm
}

function hex(h: string): RGB {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function mix(a: RGB, b: RGB, t: number): RGB {
  const k = Math.max(0, Math.min(1, t))
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ]
}

function lighten(c: RGB, t: number): RGB {
  const f = Math.max(-1, Math.min(1, t))
  return [
    f > 0 ? c[0] + (255 - c[0]) * f : c[0] * (1 + f),
    f > 0 ? c[1] + (255 - c[1]) * f : c[1] * (1 + f),
    f > 0 ? c[2] + (255 - c[2]) * f : c[2] * (1 + f),
  ].map((v) => Math.max(0, Math.min(255, v))) as RGB
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function bandColor(v: number, stops: Array<[number, string]>): RGB {
  const vv = clamp01(v)
  if (vv <= stops[0][0]) return hex(stops[0][1])
  for (let i = 0; i < stops.length - 1; i++) {
    const [s0, c0] = stops[i]
    const [s1, c1] = stops[i + 1]
    if (vv <= s1) return mix(hex(c0), hex(c1), (vv - s0) / (s1 - s0))
  }
  return hex(stops[stops.length - 1][1])
}

type Painter = (x: number, y: number, u: number, v: number) => RGB

function makeTexture(w: number, h: number, paint: Painter): THREE.Texture {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const v = (y + 0.5) / h
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w
      const c = paint(x, y, u, v)
      const i = (y * w + x) * 4
      img.data[i] = c[0]
      img.data[i + 1] = c[1]
      img.data[i + 2] = c[2]
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function paintSun(u: number, v: number): RGB {
  const n = fbm(u * 8, v * 8, 111, 5)
  let c = mix(hex("#ffcc33"), hex("#ff8f00"), n * 0.5)
  c = mix(c, hex("#fff3c4"), Math.max(0, fbm(u * 4, v * 4, 113, 4) - 0.7) * 1.6)
  const gran = fbm(u * 20, v * 20, 115, 3)
  c = lighten(c, (gran - 0.5) * 0.12)
  const spots: Array<[number, number, number]> = [
    [0.3, 0.36, 0.055],
    [0.7, 0.62, 0.045],
    [0.5, 0.16, 0.035],
  ]
  for (const [su, sv, sr] of spots) {
    const du = (u - su) * 6
    const dv = (v - sv) * 6
    const d = Math.sqrt(du * du + dv * dv)
    if (d < sr) c = scale(c, 1 - (1 - d / sr) * 0.55)
  }
  return c
}

function paintMercury(u: number, v: number): RGB {
  const n = fbm(u * 4, v * 4, 31, 5)
  const detail = fbm(u * 10 + 7, v * 10, 33, 4)
  let c = mix(hex("#b9b9b9"), hex("#7d7d7d"), n * 0.7)
  c = mix(c, hex("#9a9a9a"), Math.max(0, detail - 0.5) * 1.4)
  const crater = fbm(u * 24, v * 24, 41, 3)
  if (crater > 0.66) c = scale(c, 1 - (crater - 0.66) * 1.7)
  const ray = fbm(u * 3, v * 3, 43, 2)
  c = mix(c, hex("#dcdcdc"), Math.max(0, ray - 0.72) * 0.65)
  return c
}

function paintVenus(u: number, v: number): RGB {
  const warp = fbm(u * 2 + 3, v * 3, 51, 4) - 0.5
  const n = fbm(u * 3 + warp * 2, v * 4, 53, 5)
  let c = mix(hex("#f3e3b8"), hex("#d9ae6e"), n * 0.8 + 0.1)
  c = mix(c, hex("#c99a5b"), Math.max(0, fbm(u * 6, v * 6, 55, 3) - 0.55) * 1.4)
  return c
}

function paintEarth(u: number, v: number): RGB {
  const lat = (0.5 - v) * Math.PI
  const absLat = Math.abs(lat)
  const n1 = fbm(u * 3, v * 3, 11, 5)
  const n2 = fbm(u * 7 + 5, v * 7, 13, 4)
  const elev = n1 * 0.7 + n2 * 0.3
  const oceanDepth = fbm(u * 2 + 3, v * 2, 17, 3)
  let c = mix(hex("#8a1809"), hex("#2f7cd6"), oceanDepth)
  if (elev > 0.62) {
    const h = (elev - 0.62) / 0.38
    c = mix(hex("#2e7d32"), hex("#6d9e3f"), clamp01(h * 0.8))
    if (h > 0.55) c = mix(c, hex("#8a6f45"), (h - 0.55) / 0.45)
    if (h > 0.8) c = mix(c, hex("#b0a08a"), (h - 0.8) / 0.2)
  }
  const iceEdge = 0.85 + fbm(u * 4, v * 4, 19, 3) * 0.06
  if (absLat > iceEdge)
    c = mix(c, hex("#68b6d4"), clamp01((absLat - iceEdge) / 0.14))
  const cloud = fbm(u * 4 + 9, v * 4 + 2, 23, 5)
  if (cloud > 0.68)
    c = mix(c, hex("#0c5f10"), clamp01((cloud - 0.68) / 0.22) * 1.7)
  return c
}

function paintMars(u: number, v: number): RGB {
  const lat = (0.5 - v) * Math.PI
  const absLat = Math.abs(lat)
  const n = fbm(u * 3, v * 3, 61, 5)
  const detail = fbm(u * 8 + 5, v * 8, 63, 4)
  let c = mix(hex("#b92f1d"), hex("#a33a2a"), n * 0.5)
  c = mix(c, hex("#e07a58"), Math.max(0, detail - 0.55) * 1.6)
  const dark = fbm(u * 2 + 2, v * 2 + 1, 65, 4)
  if (dark > 0.6) c = mix(c, hex("#fd624e"), (dark - 0.6) * 2.2)
  const cap = 1.42 + fbm(u * 5, v * 5, 67, 3) * 0.05
  if (absLat > cap) c = mix(c, hex("#ec6341"), clamp01((absLat - cap) / 0.1))
  return c
}

function paintMoon(u: number, v: number): RGB {
  const n = fbm(u * 4, v * 4, 201, 5)
  const detail = fbm(u * 12 + 3, v * 12, 203, 4)
  let c = mix(hex("#c9c9c9"), hex("#9a9a9a"), n * 0.7)
  c = mix(c, hex("#b2b2b2"), Math.max(0, detail - 0.5) * 1.3)
  const crater = fbm(u * 22, v * 22, 205, 3)
  if (crater > 0.66) c = scale(c, 1 - (crater - 0.66) * 1.8)
  const maria = fbm(u * 3 + 1, v * 3 + 2, 207, 3)
  if (maria > 0.62) c = mix(c, hex("#7a7a7a"), (maria - 0.62) * 2)
  const ray = fbm(u * 3, v * 3, 209, 2)
  c = mix(c, hex("#e2e2e2"), Math.max(0, ray - 0.72) * 0.5)
  return c
}

const JUPITER_BANDS: Array<[number, string]> = [
  [0.0, "#eccf9a"],
  [0.08, "#ddb077"],
  [0.16, "#e8c088"],
  [0.24, "#c98a52"],
  [0.6, "#a86e38"],
  [0.66, "#e0b878"],
  [0.74, "#cd9150"],
  [0.82, "#bf8548"],
  [0.9, "#d49c5e"],
  [1.0, "#eccf9a"],
]

function paintJupiter(u: number, v: number): RGB {
  const warp = (fbm(u * 3, v * 2, 71, 3) - 0.5) * 0.12
  const bv = clamp01(v + warp)
  let c = bandColor(bv, JUPITER_BANDS)
  const streak = fbm(u * 6 + bv * 3, v * 16, 73, 3)
  c = mix(c, lighten(c, 0.22), Math.abs(streak - 0.5) * 0.7)
  const lon = (u - 0.6) * 2
  const latv = (v - 0.56) * 4.2
  const d = Math.sqrt(lon * lon + latv * latv)
  if (d < 0.22) {
    const t = d / 0.22
    const spot = mix(hex("#e2573a"), hex("#8f2f1d"), t)
    c = mix(c, spot, 1 - t * t)
    c = mix(c, hex("#f09a6a"), (1 - t) * (1 - t) * 0.5)
  }
  return c
}

const SATURN_BANDS: Array<[number, string]> = [
  [0.0, "#f0e3c2"],
  [0.15, "#e8d6a8"],
  [0.3, "#f5ecd2"],
  [0.45, "#ded29c"],
  [0.55, "#efe0b8"],
  [0.7, "#e4d191"],
  [0.85, "#f2e6c6"],
  [1.0, "#ead8a8"],
]

function paintSaturn(u: number, v: number): RGB {
  const warp = (fbm(u * 2, v * 2, 81, 3) - 0.5) * 0.08
  const bv = clamp01(v + warp)
  let c = bandColor(bv, SATURN_BANDS)
  const streak = fbm(u * 5 + bv * 2, v * 12, 83, 3)
  c = mix(c, lighten(c, 0.15), Math.abs(streak - 0.5) * 0.55)
  return c
}

function paintUranus(u: number, v: number): RGB {
  const warp = (fbm(u * 2, v * 2, 91, 2) - 0.5) * 0.04
  const bv = clamp01(v + warp)
  const c1 = mix(hex("#a5eef0"), hex("#8adfe2"), bv)
  return mix(
    c1,
    hex("#6fcfd6"),
    Math.max(0, fbm(u * 3, v * 5, 93, 2) - 0.55) * 0.8,
  )
}

function paintNeptune(u: number, v: number): RGB {
  const warp = (fbm(u * 2, v * 2, 101, 3) - 0.5) * 0.1
  const bv = clamp01(v + warp)
  let c = mix(hex("#4a70e6"), hex("#3350c4"), bv * 0.6)
  c = mix(c, hex("#5c7df0"), Math.max(0, fbm(u * 4, v * 8, 103, 2) - 0.6) * 0.8)
  const lon = (u - 0.62) * 2
  const latv = (v - 0.58) * 3
  const d = Math.sqrt(lon * lon + latv * latv)
  if (d < 0.14) c = mix(c, hex("#22307f"), 1 - (d / 0.14) * (d / 0.14) * 0.7)
  return c
}

function scale(c: RGB, f: number): RGB {
  return [
    Math.max(0, Math.min(255, c[0] * f)),
    Math.max(0, Math.min(255, c[1] * f)),
    Math.max(0, Math.min(255, c[2] * f)),
  ]
}

function createRingTexture(kind: "saturn" | "uranus"): THREE.Texture {
  const w = 256
  const h = 64
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const r = y / h
    let a: number
    if (kind === "saturn") {
      a = 0.12 + 0.75 * Math.exp(-Math.pow((r - 0.55) / 0.38, 2))
      if (r > 0.62 && r < 0.72)
        a *= 0.2 + 0.8 * Math.abs(Math.sin((r - 0.62) * Math.PI * 9))
      if (r < 0.25) a *= 0.5
      if (r > 0.92) a *= 0.35
    } else {
      a =
        0.3 * Math.exp(-Math.pow((r - 0.72) / 0.08, 2)) +
        0.2 * Math.exp(-Math.pow((r - 0.5) / 0.05, 2))
    }
    const shade = kind === "saturn" ? 0.82 + 0.18 * Math.sin(r * 90) : 0.85
    const base = kind === "saturn" ? [220, 198, 160] : [170, 215, 220]
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      img.data[i] = base[0] * shade
      img.data[i + 1] = base[1] * shade
      img.data[i + 2] = base[2] * shade
      img.data[i + 3] = 255 * Math.max(0, Math.min(1, a))
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function createGlowTexture(): THREE.Texture {
  const s = 128
  const canvas = document.createElement("canvas")
  canvas.width = s
  canvas.height = s
  const ctx = canvas.getContext("2d")!
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0, "rgba(255,255,255,1)")
  g.addColorStop(0.25, "rgba(255,240,200,0.55)")
  g.addColorStop(0.6, "rgba(255,190,110,0.16)")
  g.addColorStop(1, "rgba(255,190,110,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const cache = new Map<string, THREE.Texture>()

export function createPlanetTexture(id: string): THREE.Texture {
  const hit = cache.get(id)
  if (hit) return hit

  const W = 384
  const H = 192
  let tex: THREE.Texture
  switch (id) {
    case "sun":
      tex = makeTexture(W, H, paintSun)
      break
    case "mercury":
      tex = makeTexture(W, H, paintMercury)
      break
    case "venus":
      tex = makeTexture(W, H, paintVenus)
      break
    case "earth":
      tex = makeTexture(W * 2, H * 2, paintEarth)
      break
    case "moon":
      tex = makeTexture(W, H, paintMoon)
      break
    case "mars":
      tex = makeTexture(W, H, paintMars)
      break
    case "jupiter":
      tex = makeTexture(W, H, paintJupiter)
      break
    case "saturn":
      tex = makeTexture(W, H, paintSaturn)
      break
    case "uranus":
      tex = makeTexture(W, H, paintUranus)
      break
    case "neptune":
      tex = makeTexture(W, H, paintNeptune)
      break
    default:
      tex = makeTexture(W, H, () => hex("#888888"))
  }
  cache.set(id, tex)
  return tex
}

export { createRingTexture, createGlowTexture }
