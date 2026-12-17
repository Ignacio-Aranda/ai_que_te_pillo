import type { CSSProperties, ReactNode } from 'react'
import { motion } from 'motion/react'

/* ==========================================================================
   PIEZAS DEL JUEGO
   Las mismas que ui/juego/Componentes.kt, a escala de escenario (1920×1080).
   ========================================================================== */

type Vars = CSSProperties & Record<`--${string}`, string | number>

/** Texto grueso con contorno de tinta y sombra dura, como los títulos del juego. */
export function TextoJuego({
  children,
  tam = 48,
  color = '#fff',
  grosor,
  sombra = true,
  className = '',
  style,
}: {
  children: ReactNode
  tam?: number
  color?: string
  grosor?: number
  sombra?: boolean
  className?: string
  style?: CSSProperties
}) {
  const g = grosor ?? Math.max(4, Math.round(tam * 0.17))
  const estilo: Vars = {
    fontSize: tam,
    color,
    '--g': `${g}px`,
    '--s': sombra ? `${Math.max(2, Math.round(g * 0.55))}px` : '0px',
    ...style,
  }
  return (
    <span className={`tj ${className}`} style={estilo}>
      <span className="tj-borde" aria-hidden="true">
        {children}
      </span>
      <span className="tj-relleno">{children}</span>
    </span>
  )
}

/** Botón principal: grueso, con contorno y un labio inferior que se hunde al pulsarlo. */
export function BotonGrande({
  texto,
  color = 'var(--verde)',
  oscuro = 'var(--verde-oscuro)',
  alto = 120,
  ancho,
  tam,
  onClick,
  latido = false,
  apagado = false,
  hundido = false,
  className = '',
  style,
}: {
  texto: ReactNode
  color?: string
  oscuro?: string
  alto?: number
  ancho?: number | string
  tam?: number
  onClick?: () => void
  latido?: boolean
  apagado?: boolean
  hundido?: boolean
  className?: string
  style?: CSSProperties
}) {
  const labio = Math.max(4, Math.round(alto * 0.1))
  const estilo: Vars = {
    height: alto + labio,
    width: ancho ?? '100%',
    '--h': `${alto}px`,
    '--l': `${labio}px`,
    '--r': `${Math.round(alto * 0.33)}px`,
    '--b': `${Math.max(3, Math.round(alto * 0.05))}px`,
    '--c1': color,
    '--c2': oscuro,
    ...style,
  }
  return (
    <button
      type="button"
      data-interactivo
      className={`boton ${latido ? 'latido' : ''} ${apagado ? 'apagado' : ''} ${hundido ? 'hundido' : ''} ${className}`}
      style={estilo}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
    >
      <span className="boton-labio" />
      <span className="boton-cara">
        <span className="boton-brillo" />
        <TextoJuego tam={tam ?? Math.round(alto * 0.36)}>{texto}</TextoJuego>
      </span>
    </button>
  )
}

/** Marcador: pastilla translúcida con un icono grande que sobresale por la izquierda. */
export function Pastilla({
  icono,
  children,
  tam = 34,
  solida = false,
  className = '',
  style,
}: {
  icono: ReactNode
  children: ReactNode
  tam?: number
  solida?: boolean
  className?: string
  style?: CSSProperties
}) {
  const estilo: Vars = { '--t': `${tam}px`, ...style }
  return (
    <span className={`pastilla ${solida ? 'solida' : ''} ${className}`} style={estilo}>
      <span className="pastilla-cuerpo">
        <TextoJuego tam={tam}>{children}</TextoJuego>
      </span>
      <span className="pastilla-icono">{icono}</span>
    </span>
  )
}

/** Botón circular translúcido, como el de recargar o salir. */
export function Redondo({ icono, tam = 80 }: { icono: ReactNode; tam?: number }) {
  return (
    <span className="redondo" style={{ width: tam, height: tam, fontSize: tam * 0.5 }}>
      {icono}
    </span>
  )
}

/** Panel con contorno oscuro y esquinas muy redondeadas. */
export function Tarjeta({
  children,
  fondo,
  fina = false,
  className = '',
  style,
}: {
  children: ReactNode
  fondo?: string
  fina?: boolean
  className?: string
  style?: CSSProperties
}) {
  return (
    <div className={`tarjeta ${fina ? 'fina' : ''} ${className}`} style={{ background: fondo, ...style }}>
      {children}
    </div>
  )
}

/** Círculo con un emoji o una letra, para avatares e iconos grandes. */
export function Medallon({
  icono,
  tam = 120,
  fondo = 'var(--amarillo)',
  letra = false,
  style,
}: {
  icono: ReactNode
  tam?: number
  fondo?: string
  letra?: boolean
  style?: CSSProperties
}) {
  return (
    <span
      className={`medallon ${letra ? 'letra' : ''}`}
      style={{
        width: tam,
        height: tam,
        background: fondo,
        fontSize: tam * (letra ? 0.56 : 0.5),
        borderWidth: Math.max(4, Math.round(tam * 0.045)),
        ...style,
      }}
    >
      {letra ? <TextoJuego tam={tam * 0.56}>{icono}</TextoJuego> : icono}
    </span>
  )
}

/** Aviso destacado (errores y mensajes informativos). */
export function Aviso({
  children,
  fondo = 'var(--rojo)',
  className = '',
  style,
}: {
  children: ReactNode
  fondo?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <div className={`aviso ${className}`} style={{ background: fondo, ...style }}>
      {children}
    </div>
  )
}

/** Fragmento de código en línea. */
export function Cod({ children }: { children: ReactNode }) {
  return <code className="cod">{children}</code>
}

/** Etiqueta redondeada. */
export function Chip({
  children,
  fondo = 'var(--lavanda)',
  color = 'var(--tinta)',
  style,
}: {
  children: ReactNode
  fondo?: string
  color?: string
  style?: CSSProperties
}) {
  return (
    <span className="chip" style={{ background: fondo, color, ...style }}>
      {children}
    </span>
  )
}

/* --------------------------------------------------------------------------
   Apariciones por pasos
   -------------------------------------------------------------------------- */

const muelle = { type: 'spring', stiffness: 260, damping: 21 } as const

type Desde = 'abajo' | 'arriba' | 'izquierda' | 'derecha' | 'zoom' | 'giro' | 'golpe'

const ocultos: Record<Desde, Record<string, number>> = {
  abajo: { opacity: 0, y: 50, scale: 0.96 },
  arriba: { opacity: 0, y: -50, scale: 0.96 },
  izquierda: { opacity: 0, x: -80 },
  derecha: { opacity: 0, x: 80 },
  zoom: { opacity: 0, scale: 0.6 },
  giro: { opacity: 0, rotateY: 90, scale: 0.9 },
  golpe: { opacity: 0, scale: 2.4, rotate: -8 },
}

const visibles: Record<Desde, Record<string, number>> = {
  abajo: { opacity: 1, y: 0, scale: 1 },
  arriba: { opacity: 1, y: 0, scale: 1 },
  izquierda: { opacity: 1, x: 0 },
  derecha: { opacity: 1, x: 0 },
  zoom: { opacity: 1, scale: 1 },
  giro: { opacity: 1, rotateY: 0, scale: 1 },
  golpe: { opacity: 1, scale: 1, rotate: 0 },
}

/** Muestra su contenido a partir del paso `en` de la diapositiva. */
export function Aparece({
  paso,
  en = 0,
  desde = 'abajo',
  retraso = 0,
  children,
  className,
  style,
}: {
  paso: number
  en?: number
  desde?: Desde
  retraso?: number
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const visible = paso >= en
  return (
    <motion.div
      className={className}
      style={style}
      initial={ocultos[desde]}
      animate={visible ? visibles[desde] : ocultos[desde]}
      transition={{ ...muelle, delay: visible ? retraso : 0 }}
    >
      {children}
    </motion.div>
  )
}

/** Disposición común: título con contorno, subtítulo y cuerpo. */
export function Lamina({
  titulo,
  sub,
  children,
  tam = 80,
}: {
  titulo: ReactNode
  sub?: ReactNode
  children: ReactNode
  tam?: number
}) {
  return (
    <div className="lamina">
      <header className="lamina-cabecera">
        <motion.div
          initial={{ opacity: 0, x: -60, rotate: -2 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 240, damping: 18 }}
        >
          <TextoJuego tam={tam}>{titulo}</TextoJuego>
        </motion.div>
        {sub && (
          <motion.p
            className="lamina-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 0.95, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
          >
            {sub}
          </motion.p>
        )}
      </header>
      <div className="lamina-cuerpo">{children}</div>
    </div>
  )
}
