import { Component, createContext, Suspense, useContext, type CSSProperties, type ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Outlines, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

/* ==========================================================================
   ESCENA 3D CON ESTÉTICA DE DIBUJO
   Sombreado por bandas (toon) y contorno de tinta, para que los modelos se
   parezcan al icono plano de la aplicación.
   ========================================================================== */

/** En las miniaturas de la vista de ponente no se crea ningún contexto WebGL. */
export const ContextoMiniatura = createContext(false)

export const TINTA = '#261A57'

const gradiente = (() => {
  const datos = new Uint8Array([95, 175, 255])
  const t = new THREE.DataTexture(datos, datos.length, 1, THREE.RedFormat)
  t.minFilter = THREE.NearestFilter
  t.magFilter = THREE.NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
})()

export function Toon({ color, emisivo }: { color: string; emisivo?: number }) {
  return (
    <meshToonMaterial
      color={color}
      gradientMap={gradiente}
      emissive={color}
      emissiveIntensity={emisivo ?? 0.08}
    />
  )
}

/**
 * Contorno de tinta. Outlines mide el grosor en píxeles del búfer de dibujo,
 * así que se multiplica por la densidad de píxeles para que se vea igual en
 * cualquier pantalla. `g` viene en «unidades de icono»: 0,05 ≈ 5,5 px.
 */
export function Borde({ g = 0.05 }: { g?: number }) {
  const dpr = useThree((s) => s.viewport.dpr)
  return <Outlines thickness={g * 110 * dpr} color={TINTA} />
}

/** Hay WebGL en este equipo? Si el ordenador del aula no lo tiene, se ven emojis. */
const hayWebGL = (() => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
})()

/** Si una escena 3D falla, la diapositiva sigue en pie con el emoji. */
class Salvavidas extends Component<{ sustituto: ReactNode; children: ReactNode }, { roto: boolean }> {
  state = { roto: false }
  static getDerivedStateFromError() {
    return { roto: true }
  }
  componentDidCatch(e: unknown) {
    console.warn('Escena 3D sustituida por su emoji:', e)
  }
  render() {
    return this.state.roto ? this.props.sustituto : this.props.children
  }
}

export function Escena({
  children,
  sustituto,
  camara = [0, 0, 10],
  fov = 35,
  chispas = true,
  sombra = -2.8,
  className = '',
  style,
}: {
  children: ReactNode
  /** Emoji que se muestra en lugar del modelo en las miniaturas. */
  sustituto: string
  camara?: [number, number, number]
  fov?: number
  chispas?: boolean
  sombra?: number | null
  className?: string
  style?: CSSProperties
}) {
  const miniatura = useContext(ContextoMiniatura)
  const plano = (
    <div className={`lienzo-3d emoji ${className}`} style={{ display: 'grid', placeItems: 'center', fontSize: 260, ...style }}>
      {sustituto}
    </div>
  )
  if (miniatura || !hayWebGL) return plano
  return (
    <Salvavidas sustituto={plano}>
    <div className={`lienzo-3d ${className}`} style={style}>
      <Canvas
        resize={{ offsetSize: true, scroll: false }}
        dpr={[1, 2]}
        camera={{ position: camara, fov }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[4, 6, 6]} intensity={2.2} />
        <directionalLight position={[-6, -2, 3]} intensity={0.7} color="#C3B8F7" />
        <Suspense fallback={null}>{children}</Suspense>
        {chispas && <Sparkles count={40} scale={[10, 7, 4]} size={9} speed={0.45} color="#FFC93C" opacity={0.9} />}
        {sombra !== null && (
          <ContactShadows position={[0, sombra, 0]} opacity={0.5} scale={14} blur={2.6} far={6} color={TINTA} />
        )}
      </Canvas>
    </div>
    </Salvavidas>
  )
}
