import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Borde, Toon } from './Escena'

/* ==========================================================================
   MODELOS 3D
   Todos se construyen con primitivas: no hay ficheros que cargar, así que la
   presentación funciona sin conexión y desde un único HTML.
   ========================================================================== */

const C = {
  amarillo: '#FFC93C',
  naranja: '#F79A2E',
  verde: '#6BD85A',
  rojo: '#E5484D',
  blanco: '#FFFFFF',
  lavandaClara: '#ECE8FF',
  lavanda: '#C3B8F7',
  morado: '#7564D6',
  moradoOscuro: '#4A3B9E',
  tinta: '#261A57',
}

const suave = (x: number) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3)

/** Inclina el grupo hacia el puntero, con un vaivén lento de fondo. */
function useInclinacion(ref: React.RefObject<THREE.Group | null>, fuerza = 0.45, vaiven = 0.25) {
  useFrame(({ pointer, clock }) => {
    const g = ref.current
    if (!g) return
    const t = clock.elapsedTime
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.x * fuerza + Math.sin(t * 0.55) * vaiven, 0.06)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.y * fuerza * 0.6 + 0.06, 0.06)
  })
}

/** Destello de cuatro puntas del icono (la «IA»). */
function geometriaDestello(r = 0.7, c = 0.1, fondo = 0.22) {
  const s = new THREE.Shape()
  s.moveTo(0, r)
  s.quadraticCurveTo(c, c, r, 0)
  s.quadraticCurveTo(c, -c, 0, -r)
  s.quadraticCurveTo(-c, -c, -r, 0)
  s.quadraticCurveTo(-c, c, 0, r)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: fondo,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
    curveSegments: 24,
  })
  g.center()
  return g
}

/* --------------------------------------------------------------------------
   El icono de la aplicación: cámara con punto de mira y destello de IA
   -------------------------------------------------------------------------- */

export function CamaraIcono({ escala = 1 }: { escala?: number }) {
  const grupo = useRef<THREE.Group>(null)
  const destello = useRef<THREE.Group>(null)
  const punto = useRef<THREE.Mesh>(null)
  const flash = useRef<THREE.MeshBasicMaterial>(null)
  const geoDestello = useMemo(() => geometriaDestello(0.72, 0.1), [])
  const t0 = useRef<number | null>(null)
  useInclinacion(grupo)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (t0.current === null) t0.current = t
    const dt = t - t0.current
    // Entrada con rebote
    const e = Math.min(1, dt / 0.9)
    const rebote = e < 1 ? 1 + Math.sin(e * Math.PI) * 0.18 * (1 - e) - (1 - suave(e)) : 1
    if (grupo.current) grupo.current.scale.setScalar(escala * Math.max(0.01, rebote))
    if (destello.current) {
      destello.current.rotation.z = Math.sin(t * 1.4) * 0.35
      destello.current.scale.setScalar(1 + Math.sin(t * 3.2) * 0.12)
    }
    if (punto.current) punto.current.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.6)) * 0.45)
    if (flash.current) {
      const ciclo = (dt % 4) / 4
      flash.current.color.set(ciclo > 0.92 ? '#FFF7C2' : C.blanco)
    }
  })

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.9}>
      <group ref={grupo}>
        {/* Cuerpo */}
        <RoundedBox args={[4.4, 3.0, 1.5]} radius={0.55} smoothness={6}>
          <Toon color={C.amarillo} />
          <Borde g={0.07} />
        </RoundedBox>
        {/* Visor */}
        <RoundedBox args={[1.5, 0.8, 1.05]} radius={0.24} smoothness={4} position={[-0.38, 1.55, -0.05]}>
          <Toon color={C.naranja} />
          <Borde g={0.06} />
        </RoundedBox>
        {/* Flash */}
        <mesh position={[1.56, 0.95, 0.76]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.08, 32]} />
          <meshBasicMaterial ref={flash} color={C.blanco} />
        </mesh>
        {/* Objetivo: aro oscuro */}
        <mesh position={[0, 0, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.22, 1.26, 0.5, 64]} />
          <Toon color={C.tinta} />
          <Borde g={0.04} />
        </mesh>
        {/* Cristal */}
        <mesh position={[0, 0, 1.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 0.04, 64]} />
          <meshBasicMaterial color={C.blanco} />
        </mesh>
        {/* Punto de mira */}
        <group position={[0, 0, 1.075]}>
          {[
            [0, 0.52, 0.11, 0.34],
            [0, -0.52, 0.11, 0.34],
            [0.52, 0, 0.34, 0.11],
            [-0.52, 0, 0.34, 0.11],
          ].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]}>
              <boxGeometry args={[w, h, 0.03]} />
              <meshBasicMaterial color={C.rojo} />
            </mesh>
          ))}
          <mesh ref={punto}>
            <circleGeometry args={[0.16, 32]} />
            <meshBasicMaterial color={C.rojo} />
          </mesh>
        </group>
        {/* Destello de IA */}
        <group ref={destello} position={[1.6, 2.2, 0.35]}>
          <mesh geometry={geoDestello}>
            <Toon color={C.blanco} emisivo={0.25} />
            <Borde g={0.045} />
          </mesh>
        </group>
      </group>
    </Float>
  )
}

/* --------------------------------------------------------------------------
   Nivel 1: diana con un dardo que se clava («te pillo»)
   -------------------------------------------------------------------------- */

export function Diana() {
  const grupo = useRef<THREE.Group>(null)
  const dardo = useRef<THREE.Group>(null)
  const t0 = useRef<number | null>(null)
  const desde = useMemo(() => new THREE.Vector3(5, 4, 9), [])
  const hasta = useMemo(() => new THREE.Vector3(0.18, 0.12, 1.25), [])
  useInclinacion(grupo, 0.4, 0.3)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (t0.current === null) t0.current = t
    const dt = t - t0.current
    const d = dardo.current
    if (!d) return
    const p = suave((dt - 0.45) / 0.4)
    d.position.lerpVectors(desde, hasta, p)
    d.visible = dt > 0.45
    const temblor = dt > 0.85 ? Math.sin((dt - 0.85) * 38) * 0.16 * Math.exp(-(dt - 0.85) * 4.5) : 0
    d.rotation.set(-0.35 + temblor, 0.5, temblor * 0.6)
  })

  const anillos: [number, string][] = [
    [2.3, C.rojo],
    [1.85, C.blanco],
    [1.4, C.rojo],
    [0.95, C.blanco],
    [0.5, C.rojo],
  ]

  return (
    <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.7}>
      <group ref={grupo}>
        {anillos.map(([r, color], i) => (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, i * 0.035]}>
            <cylinderGeometry args={[r, r, 0.42, 64]} />
            <Toon color={color} />
            <Borde g={i === 0 ? 0.07 : 0.035} />
          </mesh>
        ))}
        {/* Dardo: apunta hacia -z */}
        <group ref={dardo}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 1.7, 16]} />
            <Toon color={C.amarillo} />
            <Borde g={0.03} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.0]}>
            <coneGeometry args={[0.12, 0.38, 16]} />
            <Toon color={C.lavandaClara} />
            <Borde g={0.03} />
          </mesh>
          {[0, Math.PI / 2].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]} position={[0, 0, 0.72]}>
              <boxGeometry args={[0.62, 0.04, 0.42]} />
              <Toon color={C.verde} />
              <Borde g={0.025} />
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  )
}

/* --------------------------------------------------------------------------
   Nivel 2: candado que se cierra, con una llave en órbita
   -------------------------------------------------------------------------- */

export function Candado() {
  const grupo = useRef<THREE.Group>(null)
  const giro = useRef<THREE.Group>(null)
  const arco = useRef<THREE.Group>(null)
  const cuerpo = useRef<THREE.Group>(null)
  const orbita = useRef<THREE.Group>(null)
  const t0 = useRef<number | null>(null)
  useInclinacion(grupo, 0.4, 0.3)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (t0.current === null) t0.current = t
    const dt = t - t0.current
    // Abierto → gira → baja → «clic»
    const girar = suave((dt - 0.5) / 0.45)
    const bajar = suave((dt - 1.0) / 0.25)
    if (giro.current) giro.current.rotation.y = (1 - girar) * Math.PI * 0.85
    if (arco.current) arco.current.position.y = 0.75 * (1 - bajar)
    if (cuerpo.current) {
      const clic = dt > 1.25 ? Math.sin((dt - 1.25) * 22) * 0.08 * Math.exp(-(dt - 1.25) * 6) : 0
      cuerpo.current.scale.set(1 + clic, 1 - clic, 1 + clic)
    }
    if (orbita.current) orbita.current.rotation.y = t * 0.9
  })

  return (
    <Float speed={1.8} rotationIntensity={0.15} floatIntensity={0.8}>
      <group ref={grupo} position={[0, -0.4, 0]}>
        <group ref={cuerpo}>
          <RoundedBox args={[2.9, 2.3, 1.15]} radius={0.38} smoothness={6}>
            <Toon color={C.amarillo} />
            <Borde g={0.07} />
          </RoundedBox>
          <mesh position={[0, 0.15, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.27, 0.27, 0.06, 32]} />
            <meshBasicMaterial color={C.tinta} />
          </mesh>
          <mesh position={[0, -0.2, 0.58]}>
            <boxGeometry args={[0.17, 0.5, 0.06]} />
            <meshBasicMaterial color={C.tinta} />
          </mesh>
        </group>
        {/* Arco: gira alrededor de la pata izquierda */}
        <group position={[-0.82, 1.15, 0]}>
          <group ref={giro}>
            <group ref={arco} position={[0.82, 0, 0]}>
              <mesh position={[0, 0.62, 0]}>
                <torusGeometry args={[0.82, 0.22, 20, 48, Math.PI]} />
                <Toon color={C.lavandaClara} />
                <Borde g={0.05} />
              </mesh>
              {[-0.82, 0.82].map((x) => (
                <mesh key={x} position={[x, 0.28, 0]}>
                  <cylinderGeometry args={[0.22, 0.22, 0.7, 20]} />
                  <Toon color={C.lavandaClara} />
                  <Borde g={0.05} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
        {/* Llave en órbita */}
        <group ref={orbita}>
          <group position={[2.8, 0.3, 0]} rotation={[0, 0, 0.3]}>
            <mesh>
              <torusGeometry args={[0.34, 0.12, 14, 32]} />
              <Toon color={C.naranja} />
              <Borde g={0.035} />
            </mesh>
            <mesh position={[0.95, 0, 0]}>
              <boxGeometry args={[1.2, 0.17, 0.17]} />
              <Toon color={C.naranja} />
              <Borde g={0.035} />
            </mesh>
            {[1.2, 1.45].map((x) => (
              <mesh key={x} position={[x, -0.2, 0]}>
                <boxGeometry args={[0.15, 0.3, 0.15]} />
                <Toon color={C.naranja} />
                <Borde g={0.03} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </Float>
  )
}

/* --------------------------------------------------------------------------
   Nivel 3: escudo con candado y paquetes en órbita
   -------------------------------------------------------------------------- */

function formaEscudo(k = 1) {
  const s = new THREE.Shape()
  s.moveTo(0, 2.25 * k)
  s.quadraticCurveTo(1.0 * k, 1.85 * k, 1.95 * k, 2.0 * k)
  s.lineTo(1.9 * k, 0.4 * k)
  s.quadraticCurveTo(1.65 * k, -1.45 * k, 0, -2.45 * k)
  s.quadraticCurveTo(-1.65 * k, -1.45 * k, -1.9 * k, 0.4 * k)
  s.lineTo(-1.95 * k, 2.0 * k)
  s.quadraticCurveTo(-1.0 * k, 1.85 * k, 0, 2.25 * k)
  return s
}

export function Escudo() {
  const grupo = useRef<THREE.Group>(null)
  const orbita = useRef<THREE.Group>(null)
  const t0 = useRef<number | null>(null)
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(formaEscudo(1), {
      depth: 0.45,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 4,
      curveSegments: 32,
    })
    g.center()
    return g
  }, [])
  const geoInterior = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(formaEscudo(0.72), { depth: 0.1, bevelEnabled: false, curveSegments: 32 })
    g.center()
    return g
  }, [])
  useInclinacion(grupo, 0.4, 0.3)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (t0.current === null) t0.current = t
    const dt = t - t0.current
    if (orbita.current) orbita.current.rotation.z = -t * 0.7
    if (grupo.current) {
      const e = suave(dt / 0.7)
      grupo.current.scale.setScalar(0.3 + 0.7 * e + Math.sin(Math.min(1, dt / 0.9) * Math.PI) * 0.08)
    }
  })

  const colores = [C.amarillo, C.lavandaClara, C.naranja, C.lavanda, C.amarillo, C.lavandaClara, C.naranja, C.lavanda]

  return (
    <Float speed={1.7} rotationIntensity={0.15} floatIntensity={0.8}>
      <group ref={grupo}>
        <mesh geometry={geo}>
          <Toon color={C.verde} />
          <Borde g={0.08} />
        </mesh>
        <mesh geometry={geoInterior} position={[0, 0.02, 0.32]}>
          <Toon color={C.lavandaClara} />
          <Borde g={0.035} />
        </mesh>
        {/* Candado del emblema */}
        <group position={[0, -0.15, 0.48]} scale={0.62}>
          <RoundedBox args={[1.8, 1.45, 0.5]} radius={0.22} smoothness={4}>
            <Toon color={C.amarillo} />
            <Borde g={0.06} />
          </RoundedBox>
          <mesh position={[0, 1.08, 0]}>
            <torusGeometry args={[0.55, 0.16, 16, 40, Math.PI]} />
            <Toon color={C.tinta} />
          </mesh>
          {[-0.55, 0.55].map((x) => (
            <mesh key={x} position={[x, 0.86, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.45, 16]} />
              <Toon color={C.tinta} />
            </mesh>
          ))}
          <mesh position={[0, 0.05, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.04, 24]} />
            <meshBasicMaterial color={C.tinta} />
          </mesh>
        </group>
        {/* Paquetes cifrados en órbita */}
        <group rotation={[1.15, 0.25, 0]}>
          <group ref={orbita}>
            {colores.map((color, i) => {
              const a = (i / colores.length) * Math.PI * 2
              return (
                <group key={i} position={[Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0]} rotation={[0, 0, a]}>
                  <RoundedBox args={[0.55, 0.38, 0.26]} radius={0.08} smoothness={3}>
                    <Toon color={color} />
                    <Borde g={0.035} />
                  </RoundedBox>
                </group>
              )
            })}
          </group>
        </group>
      </group>
    </Float>
  )
}

/* --------------------------------------------------------------------------
   Nivel 4: el artefacto (un teléfono con la app) y el sello de la firma
   -------------------------------------------------------------------------- */

function Plano({ w, h, x = 0, y = 0, z = 0.17, color }: { w: number; h: number; x?: number; y?: number; z?: number; color: string }) {
  return (
    <mesh position={[x, y, z]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

export function TelefonoSello() {
  const grupo = useRef<THREE.Group>(null)
  const sello = useRef<THREE.Group>(null)
  const t0 = useRef<number | null>(null)
  useInclinacion(grupo, 0.4, 0.3)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (t0.current === null) t0.current = t
    const dt = t - t0.current
    const s = sello.current
    if (!s) return
    const p = suave((dt - 0.55) / 0.3)
    s.visible = dt > 0.55
    s.position.z = 0.42 + (1 - p) * 4
    const golpe = dt > 0.85 ? Math.sin((dt - 0.85) * 20) * 0.1 * Math.exp(-(dt - 0.85) * 5) : 0
    s.scale.setScalar(1 + (1 - p) * 1.6 + golpe)
    s.rotation.z = -0.25 + Math.sin(t * 1.3) * 0.06
  })

  return (
    <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.8}>
      <group ref={grupo} rotation={[0, -0.25, 0]}>
        <RoundedBox args={[2.55, 4.95, 0.32]} radius={0.3} smoothness={5}>
          <Toon color="#3B2C86" />
          <Borde g={0.07} />
        </RoundedBox>
        <Plano w={2.25} h={4.55} color={C.morado} />
        {/* Barra superior */}
        <Plano w={0.62} h={0.24} x={-0.68} y={1.98} z={0.175} color={C.moradoOscuro} />
        <Plano w={0.62} h={0.24} x={0.02} y={1.98} z={0.175} color={C.moradoOscuro} />
        {/* Tarjeta de misión */}
        <Plano w={1.95} h={1.75} y={0.82} z={0.175} color={C.moradoOscuro} />
        <mesh position={[0, 1.22, 0.18]}>
          <circleGeometry args={[0.34, 32]} />
          <meshBasicMaterial color={C.amarillo} />
        </mesh>
        <Plano w={1.45} h={0.17} y={0.65} z={0.18} color={C.blanco} />
        <Plano w={1.15} h={0.1} y={0.4} z={0.18} color={C.lavanda} />
        <Plano w={0.7} h={0.2} y={0.13} z={0.18} color={C.amarillo} />
        {/* Botones */}
        <Plano w={1.95} h={0.48} y={-0.4} z={0.175} color={C.verde} />
        <Plano w={1.95} h={0.4} y={-1.02} z={0.175} color={C.rojo} />
        {/* Pestañas */}
        <Plano w={2.25} h={0.5} y={-2.02} z={0.175} color={C.lavanda} />
        <Plano w={0.9} h={0.58} y={-1.98} z={0.178} color={C.lavandaClara} />
        {/* Sello de la firma */}
        <group ref={sello} position={[1.2, -1.45, 0.42]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.88, 0.95, 0.24, 48]} />
            <Toon color={C.rojo} />
            <Borde g={0.06} />
          </mesh>
          <mesh position={[0, 0, 0.13]}>
            <torusGeometry args={[0.62, 0.05, 12, 48]} />
            <meshBasicMaterial color="#B8343A" />
          </mesh>
          {/* Marca de verificación: trazo corto hacia abajo y largo hacia arriba */}
          <mesh position={[-0.22, -0.1, 0.15]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.42, 0.14, 0.05]} />
            <meshBasicMaterial color={C.blanco} />
          </mesh>
          <mesh position={[0.13, 0.07, 0.15]} rotation={[0, 0, 0.88]}>
            <boxGeometry args={[0.8, 0.14, 0.05]} />
            <meshBasicMaterial color={C.blanco} />
          </mesh>
        </group>
      </group>
    </Float>
  )
}
