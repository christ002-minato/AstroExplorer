import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html, OrbitControls, Stars } from "@react-three/drei"
import * as THREE from "three"
import solarData from "@/data/solarSystem.json"
import type { SolarBody } from "@/types/solarSystem"
import {
  createPlanetTexture,
  createRingTexture,
  createGlowTexture,
} from "@/utils/planetTextures"

const bodies = solarData as SolarBody[]
const PLANETS = bodies.filter((b) => b.type === "planet")
const SUN = bodies.find((b) => b.type === "star")!
const MOON = bodies.find((b) => b.type === "moon")

const ORBIT_SCALE = 0.55

const RADIUS: Record<string, number> = {
  sun: 30,
  mercury: 5,
  venus: 8,
  earth: 8.5,
  mars: 6.5,
  jupiter: 20,
  saturn: 17,
  uranus: 11,
  neptune: 10.5,
}

// Axial tilt in radians (relative to the ecliptic).
const TILT: Record<string, number> = {
  mercury: 0.03,
  venus: 3.1,
  earth: 0.41,
  mars: 0.44,
  jupiter: 0.05,
  saturn: 0.47,
  uranus: 1.71,
  neptune: 0.49,
}

interface RigState {
  getTarget: () => THREE.Vector3
  dist: number
  end: number
  follow: boolean
}

function useHoverHandlers(
  onHover: (id: string | null) => void,
  onSelect: (b: SolarBody) => void,
  body: SolarBody,
) {
  return {
    onClick: (e: any) => {
      e.stopPropagation()
      onSelect(body)
    },
    onPointerOver: (e: any) => {
      e.stopPropagation()
      onHover(body.id)
      document.body.style.cursor = "pointer"
    },
    onPointerOut: () => {
      onHover(null)
      document.body.style.cursor = "auto"
    },
  }
}

function PlanetLabel({
  text,
  color,
  glow,
  y,
}: {
  text: string
  color: string
  glow: string
  y: number
}) {
  return (
    <Html
      position={[0, y, 0]}
      center
      distanceFactor={90}
      zIndexRange={[50, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div
        className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold whitespace-nowrap select-none"
        style={{
          color,
          background: "rgba(8,16,38,0.85)",
          border: `1px solid ${glow}`,
          boxShadow: `0 0 10px ${glow}`,
        }}
      >
        {text}
      </div>
    </Html>
  )
}

function Sun({
  hoveredId,
  onHover,
  onSelect,
}: {
  hoveredId: string | null
  onHover: (id: string | null) => void
  onSelect: (b: SolarBody) => void
}) {
  const tex = useMemo(() => createPlanetTexture("sun"), [])
  const glow = useMemo(() => createGlowTexture(), [])
  const radius = RADIUS.sun
  const isHovered = hoveredId === "sun"
  const handlers = useHoverHandlers(onHover, onSelect, SUN)

  return (
    <group {...handlers}>
      <pointLight intensity={2.4} decay={0} color="#fff3d6" />
      <mesh>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <sprite scale={[radius * 5.5, radius * 5.5, 1]}>
        <spriteMaterial
          map={glow}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      {isHovered && (
        <PlanetLabel
          text={SUN.name}
          color="#FDB813"
          glow="rgba(253,184,19,0.6)"
          y={radius * 1.7}
        />
      )}
    </group>
  )
}

function Rings({ id, radius }: { id: string radius: number }) {
  const tex = useMemo(
    () => createRingTexture(id === "saturn" ? "saturn" : "uranus"),
    [id],
  )
  if (id === "saturn") {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 1.45, radius * 2.35, 128, 1]} />
        <meshBasicMaterial
          map={tex}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          opacity={0.95}
        />
      </mesh>
    )
  }
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 1.5, radius * 1.85, 128, 1]} />
      <meshBasicMaterial
        map={tex}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        opacity={0.8}
      />
    </mesh>
  )
}

function Atmosphere({ id, radius }: { id: string radius: number }) {
  const color =
    id === "earth"
      ? "#4aa8ff"
      : id === "venus"
        ? "#f2e2b8"
        : id === "mars"
          ? "#ff9a5c"
          : null
  const opacity = id === "earth" ? 0.16 : id === "venus" ? 0.2 : 0.1
  if (!color) return null
  return (
    <mesh scale={1.05}>
      <sphereGeometry args={[radius, 32, 32]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  )
}

function Planet({
  body,
  index,
  speed,
  hoveredId,
  selectedId,
  reducedMotion,
  setPlanetRef,
  onHover,
  onSelect,
}: {
  body: SolarBody
  index: number
  speed: number
  hoveredId: string | null
  selectedId: string | null
  reducedMotion: boolean
  setPlanetRef: (id: string) => (g: THREE.Group | null) => void
  onHover: (id: string | null) => void
  onSelect: (b: SolarBody) => void
}) {
  const orbitRef = useRef<THREE.Group>(null)
  const spinRef = useRef<THREE.Mesh>(null)
  const angle = useRef((index / PLANETS.length) * Math.PI * 2)
  const radius = RADIUS[body.id] ?? 8
  const R = body.orbitRadius * ORBIT_SCALE
  const tex = useMemo(() => createPlanetTexture(body.id), [body.id])
  const spinSpeed = 0.4 + (body.size % 20) / 40
  const angularSpeed = body.orbitalPeriod
    ? ((Math.PI * 2) / body.orbitalPeriod) * 0.6 * speed
    : 0
  const isHovered = hoveredId === body.id
  const isSelected = selectedId === body.id
  const glow = useMemo(() => createGlowTexture(), [])
  const handlers = useHoverHandlers(onHover, onSelect, body)

  useFrame((_, delta) => {
    angle.current += angularSpeed * delta
    if (orbitRef.current) {
      orbitRef.current.position.set(
        Math.cos(angle.current) * R,
        0,
        Math.sin(angle.current) * R,
      )
    }
    if (spinRef.current && !reducedMotion)
      spinRef.current.rotation.y += delta * spinSpeed
  })

  return (
    <group
      ref={(g) => {
        setPlanetRef(body.id)(g)
        orbitRef.current = g
      }}
    >
      <group rotation={[0, 0, TILT[body.id] ?? 0]}>
        <mesh ref={spinRef} {...handlers}>
          <sphereGeometry args={[radius, 48, 48]} />
          <meshStandardMaterial map={tex} roughness={0.95} metalness={0} />
        </mesh>
        <Atmosphere id={body.id} radius={radius} />
        {(body.id === "saturn" || body.id === "uranus") && (
          <Rings id={body.id} radius={radius} />
        )}
      </group>

      {body.id === "earth" && MOON && (
        <Moon
          body={MOON}
          speed={speed}
          hoveredId={hoveredId}
          selectedId={selectedId}
          reducedMotion={reducedMotion}
          setPlanetRef={setPlanetRef}
          onHover={onHover}
          onSelect={onSelect}
        />
      )}

      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.6, radius * 1.8, 48, 1]} />
          <meshBasicMaterial
            color={body.color}
            transparent
            opacity={0.8}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {isHovered && (
        <sprite scale={[radius * 4.5, radius * 4.5, 1]}>
          <spriteMaterial
            map={glow}
            color={body.color}
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      )}

      {isHovered && (
        <PlanetLabel
          text={body.name}
          color={body.color}
          glow={body.glowColor}
          y={radius * 1.9}
        />
      )}
    </group>
  )
}

const MOON_RADIUS = 2.3
const MOON_DIST = 30

function Moon({
  body,
  speed,
  hoveredId,
  selectedId,
  reducedMotion,
  setPlanetRef,
  onHover,
  onSelect,
}: {
  body: SolarBody
  speed: number
  hoveredId: string | null
  selectedId: string | null
  reducedMotion: boolean
  setPlanetRef: (id: string) => (g: THREE.Group | null) => void
  onHover: (id: string | null) => void
  onSelect: (b: SolarBody) => void
}) {
  const ref = useRef<THREE.Group>(null)
  const spinRef = useRef<THREE.Mesh>(null)
  const angle = useRef(0)
  const tex = useMemo(() => createPlanetTexture("moon"), [])
  const isHovered = hoveredId === body.id
  const isSelected = selectedId === body.id
  const glow = useMemo(() => createGlowTexture(), [])
  const handlers = useHoverHandlers(onHover, onSelect, body)
  const angularSpeed = ((Math.PI * 2) / 27.3) * 0.6 * speed
  const spinSpeed = 0.3

  useFrame((_, delta) => {
    angle.current += angularSpeed * delta
    if (ref.current) {
      ref.current.position.set(
        Math.cos(angle.current) * MOON_DIST,
        0,
        Math.sin(angle.current) * MOON_DIST,
      )
    }
    if (spinRef.current && !reducedMotion)
      spinRef.current.rotation.y += delta * spinSpeed
  })

  return (
    <group
      ref={(g) => {
        setPlanetRef(body.id)(g)
        ref.current = g
      }}
    >
      <group rotation={[0, 0, 0.11]}>
        <mesh ref={spinRef} {...handlers}>
          <sphereGeometry args={[MOON_RADIUS, 32, 32]} />
          <meshStandardMaterial map={tex} roughness={1} metalness={0} />
        </mesh>
      </group>

      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[MOON_RADIUS * 1.6, MOON_RADIUS * 1.8, 48, 1]} />
          <meshBasicMaterial
            color={body.color}
            transparent
            opacity={0.8}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {isHovered && (
        <sprite scale={[MOON_RADIUS * 4.5, MOON_RADIUS * 4.5, 1]}>
          <spriteMaterial
            map={glow}
            color={body.color}
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      )}

      {isHovered && (
        <PlanetLabel
          text={body.name}
          color={body.color}
          glow={body.glowColor}
          y={MOON_RADIUS * 2.1}
        />
      )}
    </group>
  )
}

function OrbitLine({
  orbitRadius,
  hovered,
  selected,
}: {
  orbitRadius: number
  hovered: boolean
  selected: boolean
}) {
  const { positions, segments } = useMemo(() => {
    const pts: number[] = []
    const R = orbitRadius * ORBIT_SCALE
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2
      pts.push(Math.cos(a) * R, 0, Math.sin(a) * R)
    }
    return { positions: new Float32Array(pts), segments: 129 }
  }, [orbitRadius])

  const matRef = useRef<THREE.LineBasicMaterial | null>(null)

  useEffect(() => {
    if (!matRef.current) return
    matRef.current.color.set(
      selected ? "#7dd3fc" : hovered ? "#7dd3fc" : "#94b1e0",
    )
    matRef.current.opacity = selected ? 0.9 : hovered ? 0.6 : 0.3
  }, [hovered, selected])

  return (
    <line frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attachObject={["attributes", "position"]}
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial
        ref={matRef as any}
        color="#94b1e0"
        transparent
        opacity={0.3}
        toneMapped={false}
      />
    </line>
  )
}

function FocusRig({
  rigRef,
}: {
  rigRef: React.MutableRefObject<RigState | null>
}) {
  const { camera } = useThree()
  const controls = useThree((s: any) => s.controls) as any

  useFrame(() => {
    const rig = rigRef.current
    if (!rig || !controls) return
    const now = performance.now()
    if (!rig.follow && now > rig.end) {
      rigRef.current = null
      return
    }
    const target = rig.getTarget()
    const zooming = now < rig.end
    controls.target.lerp(target, zooming ? 0.09 : 0.06)
    if (zooming) {
      const dir = camera.position.clone().sub(controls.target).normalize()
      camera.position.lerp(
        controls.target.clone().add(dir.multiplyScalar(rig.dist)),
        0.09,
      )
    }
    controls.update()
  })

  return null
}

function SceneContent({
  speed,
  selectedId,
  autoRotate,
  reducedMotion,
  resetSignal,
  onSelect,
  rigRef,
}: {
  speed: number
  selectedId: string | null
  autoRotate: boolean
  reducedMotion: boolean
  resetSignal: number
  onSelect: (b: SolarBody) => void
  rigRef: React.MutableRefObject<RigState | null>
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const planetRefs = useRef<Record<string, THREE.Group | null>>({})
  const setPlanetRef = (id: string) => (g: THREE.Group | null) => {
    planetRefs.current[id] = g
  }

  useEffect(() => {
    if (!selectedId) {
      rigRef.current = null
      return
    }
    if (selectedId === "sun") {
      rigRef.current = {
        getTarget: () => new THREE.Vector3(0, 0, 0),
        dist: 140,
        end: performance.now() + 1800,
        follow: true,
      }
      return
    }
    const g = planetRefs.current[selectedId]
    if (!g) return
    rigRef.current = {
      getTarget: () => g.getWorldPosition(new THREE.Vector3()),
      dist: Math.max(45, (RADIUS[selectedId] ?? 8) * 7),
      end: performance.now() + 2200,
      follow: true,
    }
  }, [selectedId, rigRef])

  useEffect(() => {
    if (!resetSignal) return
    rigRef.current = {
      getTarget: () => new THREE.Vector3(0, 0, 0),
      dist: 620,
      end: performance.now() + 1500,
      follow: false,
    }
  }, [resetSignal, rigRef])

  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight intensity={0.45} color="#cfe2ff" groundColor="#0a1128" />
      <Stars
        radius={1400}
        depth={200}
        count={3500}
        factor={8}
        saturation={0}
        fade
        speed={0.8}
      />

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={40}
        maxDistance={900}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={0.5}
      />

      <Sun hoveredId={hoveredId} onHover={setHoveredId} onSelect={onSelect} />

      {PLANETS.map((p, i) => (
        <Planet
          key={p.id}
          body={p}
          index={i}
          speed={speed}
          hoveredId={hoveredId}
          selectedId={selectedId}
          reducedMotion={reducedMotion}
          setPlanetRef={setPlanetRef}
          onHover={setHoveredId}
          onSelect={onSelect}
        />
      ))}

      {PLANETS.map((p) => (
        <OrbitLine
          key={`orbit-${p.id}`}
          orbitRadius={p.orbitRadius}
          hovered={hoveredId === p.id}
          selected={selectedId === p.id}
        />
      ))}

      <FocusRig rigRef={rigRef} />
    </>
  )
}

export default function SolarSystem3D(props: {
  speed: number
  selectedId: string | null
  autoRotate: boolean
  reducedMotion: boolean
  resetSignal: number
  onSelect: (b: SolarBody) => void
}) {
  const rigRef = useRef<RigState | null>(null)

  return (
    <Canvas
      camera={{ fov: 45, position: [0, 300, 540], near: 1, far: 5000 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <SceneContent {...props} rigRef={rigRef} />
    </Canvas>
  )
}
