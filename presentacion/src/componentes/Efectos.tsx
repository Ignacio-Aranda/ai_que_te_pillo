import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion, animate } from 'motion/react'
import confetti from 'canvas-confetti'

/* ==========================================================================
   EFECTOS: fondo, rayos, destello, texto revuelto, contador, confeti,
   bloque de código y terminal con tecleo.
   ========================================================================== */

/** Estrella de cinco puntas como la de FondoJuego (radio interior 0,45). */
function rutaEstrella(cx: number, cy: number, r: number) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const radio = i % 2 === 0 ? r : r * 0.45
    const a = (Math.PI / 5) * i - Math.PI / 2
    d += `${i === 0 ? 'M' : 'L'}${(cx + radio * Math.cos(a)).toFixed(2)},${(cy + radio * Math.sin(a)).toFixed(2)}`
  }
  return d + 'Z'
}

const patronEstrellas = (() => {
  // Misma trama que la app: filas alternas desplazadas medio paso.
  const p = 115
  const r = 16
  const estrellas = [
    rutaEstrella(p / 2, p / 2, r),
    rutaEstrella(p * 1.5, p / 2, r),
    rutaEstrella(0, p * 1.5, r),
    rutaEstrella(p, p * 1.5, r),
    rutaEstrella(p * 2, p * 1.5, r),
  ]
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${p * 2}' height='${p * 2}'><path fill='white' fill-opacity='0.075' d='${estrellas.join('')}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
})()

export function Fondo() {
  return (
    <div className="fondo">
      <div className="fondo-estrellas" style={{ backgroundImage: patronEstrellas }} />
      <div className="fondo-vineta" />
    </div>
  )
}

export function Rayos({ x = '50%', y = '50%', opacidad = 1 }: { x?: string; y?: string; opacidad?: number }) {
  return <div className="rayos" style={{ left: x, top: y, opacity: opacidad }} />
}

/** Fogonazo blanco, como el flash de la cámara al pillar a alguien. */
export function Destello({ retraso = 0, fuerza = 0.85 }: { retraso?: number; fuerza?: number }) {
  return (
    <motion.div
      className="destello"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, fuerza, 0] }}
      transition={{ duration: 0.55, times: [0, 0.12, 1], delay: retraso, ease: 'easeOut' }}
    />
  )
}

const SIGNOS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='

/**
 * Texto que se revuelve de `de` a `a` cuando `activo` pasa a verdadero.
 * Con `alMontar`, la transformación arranca sola tras `retraso` segundos.
 */
export function Revuelto({
  de,
  a,
  activo,
  alMontar = false,
  retraso = 0,
  duracion = 1.1,
  className,
}: {
  de: string
  a: string
  activo: boolean
  alMontar?: boolean
  retraso?: number
  duracion?: number
  className?: string
}) {
  const [texto, setTexto] = useState(alMontar ? de : activo ? a : de)
  const primera = useRef(true)

  useEffect(() => {
    const esPrimera = primera.current
    primera.current = false
    if (esPrimera && !alMontar) return
    const origen = activo ? de : a
    const destino = activo ? a : de
    const largo = Math.max(origen.length, destino.length)
    let marco = 0
    let inicio = 0
    const espera = window.setTimeout(() => {
      inicio = performance.now()
      const paso = (t: number) => {
        const p = Math.min(1, (t - inicio) / (duracion * 1000))
        let s = ''
        for (let i = 0; i < largo; i++) {
          const umbral = i / largo
          if (p >= 0.35 + umbral * 0.65) s += destino[i] ?? ''
          else if (p >= umbral * 0.5) s += SIGNOS[Math.floor(Math.random() * SIGNOS.length)]
          else s += origen[i] ?? ''
        }
        setTexto(s)
        if (p < 1) marco = requestAnimationFrame(paso)
      }
      marco = requestAnimationFrame(paso)
    }, esPrimera ? retraso * 1000 : 0)
    return () => {
      clearTimeout(espera)
      cancelAnimationFrame(marco)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo])

  return <span className={className}>{texto}</span>
}

/** Número que cuenta hasta su valor. */
export function Contador({
  hasta,
  desde = 0,
  duracion = 1.2,
  decimales = 0,
  retraso = 0,
  sufijo = '',
}: {
  hasta: number
  desde?: number
  duracion?: number
  decimales?: number
  retraso?: number
  sufijo?: string
}) {
  const [valor, setValor] = useState(desde)
  useEffect(() => {
    const control = animate(desde, hasta, {
      duration: duracion,
      delay: retraso,
      ease: 'easeOut',
      onUpdate: setValor,
    })
    return () => control.stop()
  }, [desde, hasta, duracion, retraso])
  return (
    <>
      {valor.toFixed(decimales).replace('.', ',')}
      {sufijo}
    </>
  )
}

const COLORES_CONFETI = ['#FFC93C', '#F79A2E', '#6BD85A', '#E5484D', '#ECE8FF', '#C3B8F7']

/** Lluvia de confeti y estrellas con los colores del juego. */
export function lanzarConfeti() {
  const base = { colors: COLORES_CONFETI, ticks: 260, gravity: 0.9, scalar: 1.3, zIndex: 80 }
  confetti({ ...base, particleCount: 120, spread: 100, startVelocity: 55, origin: { x: 0.5, y: 0.55 } })
  confetti({ ...base, particleCount: 60, angle: 60, spread: 70, startVelocity: 70, origin: { x: 0, y: 0.8 } })
  confetti({ ...base, particleCount: 60, angle: 120, spread: 70, startVelocity: 70, origin: { x: 1, y: 0.8 } })
  setTimeout(() => {
    confetti({ ...base, particleCount: 50, spread: 160, shapes: ['star'], scalar: 2, startVelocity: 40, origin: { x: 0.5, y: 0.3 } })
  }, 350)
}

/* --------------------------------------------------------------------------
   Bloque de código XML con resaltado de líneas
   -------------------------------------------------------------------------- */

function colorearXml(linea: string): ReactNode[] {
  const piezas: ReactNode[] = []
  const re = /(<!--.*?-->)|(<\/?[\w:-]+)|([\w:-]+=)|("[^"]*")|(\/?>)/g
  let ultimo = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(linea))) {
    if (m.index > ultimo) piezas.push(linea.slice(ultimo, m.index))
    const clase = m[1] ? 'x-comentario' : m[2] || m[5] ? 'x-etiqueta' : m[3] ? 'x-atributo' : 'x-cadena'
    piezas.push(
      <span key={k++} className={clase}>
        {m[0]}
      </span>,
    )
    ultimo = m.index + m[0].length
  }
  if (ultimo < linea.length) piezas.push(linea.slice(ultimo))
  return piezas
}

export function Codigo({
  lineas,
  resaltar = [],
  titulo,
  atenuar = true,
  tam,
  style,
}: {
  lineas: string[]
  resaltar?: number[]
  titulo?: string
  atenuar?: boolean
  tam?: number
  style?: React.CSSProperties
}) {
  const hayResalte = resaltar.length > 0
  return (
    <div className="codigo" style={{ fontSize: tam, ...style }}>
      {titulo && <div className="codigo-titulo">{titulo}</div>}
      {lineas.map((l, i) => {
        const r = resaltar.includes(i)
        return (
          <motion.div
            key={i}
            className={`codigo-linea ${r ? 'resaltada' : ''}`}
            animate={{ opacity: !hayResalte || r || !atenuar ? 1 : 0.38 }}
            transition={{ duration: 0.3 }}
          >
            <span>{colorearXml(l)}</span>
          </motion.div>
        )
      })}
    </div>
  )
}

/* --------------------------------------------------------------------------
   Terminal con tecleo
   -------------------------------------------------------------------------- */

export interface BloqueTerminal {
  orden: string
  salida?: string[]
  pie?: ReactNode
}

function Tecleo({ texto, velocidad, onFin }: { texto: string; velocidad: number; onFin: () => void }) {
  const [n, setN] = useState(0)
  const fin = useRef(onFin)
  fin.current = onFin
  useEffect(() => {
    if (n >= texto.length) {
      fin.current()
      return
    }
    const t = window.setTimeout(() => setN((x) => Math.min(texto.length, x + 2)), velocidad)
    return () => clearTimeout(t)
  }, [n, texto, velocidad])
  return (
    <>
      {texto.slice(0, n)}
      {n < texto.length && <span className="cursor" />}
    </>
  )
}

function Bloque({ b, animar, velocidad }: { b: BloqueTerminal; animar: boolean; velocidad: number }) {
  const [tecleado, setTecleado] = useState(!animar)
  const listo = tecleado || !animar
  return (
    <div className="t-bloque">
      <div className="t-orden">
        <span className="t-prompt">$ </span>
        {!listo ? <Tecleo texto={b.orden} velocidad={velocidad} onFin={() => setTecleado(true)} /> : b.orden}
      </div>
      {listo &&
        b.salida?.map((s, i) => (
          <motion.div
            key={i}
            className="t-salida"
            initial={animar ? { opacity: 0, x: -10 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: animar ? 0.15 + i * 0.12 : 0 }}
          >
            {s}
          </motion.div>
        ))}
      {listo && b.pie && (
        <motion.div
          initial={animar ? { opacity: 0, scale: 1.6 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16, delay: animar ? 0.25 + (b.salida?.length ?? 0) * 0.12 : 0 }}
          style={{ marginTop: 10, transformOrigin: 'left center' }}
        >
          {b.pie}
        </motion.div>
      )}
    </div>
  )
}

/** Terminal que muestra `visibles` bloques; solo el último visible se teclea. */
export function Terminal({
  titulo,
  bloques,
  visibles,
  velocidad = 16,
  style,
  tam,
}: {
  titulo: string
  bloques: BloqueTerminal[]
  visibles: number
  velocidad?: number
  style?: React.CSSProperties
  tam?: number
}) {
  // El bloque más reciente se teclea solo si se ha llegado avanzando.
  const anterior = useRef(visibles)
  const avanzando = visibles > anterior.current || anterior.current === visibles
  useEffect(() => {
    anterior.current = visibles
  }, [visibles])
  const mostrados = useMemo(() => bloques.slice(0, visibles), [bloques, visibles])
  return (
    <div className="terminal" style={{ fontSize: tam, ...style }}>
      <div className="terminal-barra">
        <i style={{ background: 'var(--rojo)' }} />
        <i style={{ background: 'var(--amarillo)' }} />
        <i style={{ background: 'var(--verde)' }} />
        <span style={{ marginLeft: 12 }}>{titulo}</span>
      </div>
      <div className="terminal-cuerpo">
        {mostrados.map((b, i) => (
          <Bloque key={i} b={b} animar={avanzando && i === mostrados.length - 1} velocidad={velocidad} />
        ))}
      </div>
    </div>
  )
}
