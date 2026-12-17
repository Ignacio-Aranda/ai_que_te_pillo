import { useEffect, useRef, useState } from 'react'
import { DIAPOS, TOTAL_SEGUNDOS } from '../mazo'
import { PARTES } from '../partes'
import { useNavegacion, useTeclado } from '../navegacion'
import { Fondo } from '../componentes/Efectos'
import { Medallon, TextoJuego } from '../componentes/Juego'
import { ContextoMiniatura } from '../tres/Escena'
import './presentador.css'

/* ==========================================================================
   VISTA DE PONENTE
   Se abre con la tecla P desde la presentación. Va sincronizada con ella:
   enseña la diapositiva actual y la siguiente, las notas, y un cronómetro
   por parte con el tiempo previsto para cada ponente.
   ========================================================================== */

function Miniatura({ indice, paso, ancho }: { indice: number; paso: number; ancho: number }) {
  const s = ancho / 1920
  if (indice >= DIAPOS.length) {
    return (
      <div className="pp-mini" style={{ width: ancho, height: 1080 * s, display: 'grid', placeItems: 'center' }}>
        <TextoJuego tam={28}>FIN</TextoJuego>
      </div>
    )
  }
  const { Componente } = DIAPOS[indice]
  return (
    <div className="pp-mini" style={{ width: ancho, height: 1080 * s }}>
      <div className="escenario" style={{ transform: `translate(-50%, -50%) scale(${s})`, pointerEvents: 'none' }}>
        <Fondo />
        <ContextoMiniatura.Provider value={true}>
          <Componente key={`${indice}`} paso={paso} />
        </ContextoMiniatura.Provider>
      </div>
    </div>
  )
}

const reloj = (s: number) => {
  const neg = s < 0
  s = Math.abs(Math.round(s))
  return `${neg ? '−' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function Presentador() {
  const { pos, siguiente, anterior, ir } = useNavegacion({ escribirHash: false })
  useTeclado({ siguiente, anterior, ir })
  const [ahora, setAhora] = useState(Date.now())
  const [inicio, setInicio] = useState<number | null>(null)
  const entradas = useRef<Record<number, number>>({})
  // Durante el primer segundo solo llega la posición de la otra ventana:
  // eso no cuenta como empezar a presentar.
  const montada = useRef(Date.now())

  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 250)
    return () => clearInterval(t)
  }, [])

  const d = DIAPOS[pos.indice]

  // El cronómetro arranca con el primer avance y anota cuándo empieza cada parte.
  useEffect(() => {
    const t = Date.now()
    if (t - montada.current < 1200) return
    setInicio((i) => i ?? t)
    if (entradas.current[d.parte] === undefined) entradas.current[d.parte] = t
  }, [pos.indice, pos.paso, d.parte])

  const total = inicio ? (ahora - inicio) / 1000 : 0
  const duracionParte = (p: number) => {
    const e = entradas.current[p]
    if (e === undefined) return 0
    const siguienteEntrada = Object.entries(entradas.current)
      .filter(([k]) => Number(k) > p)
      .map(([, v]) => v)
      .sort()[0]
    return ((siguienteEntrada ?? ahora) - e) / 1000
  }

  const p = PARTES[d.parte]
  const enParte = duracionParte(d.parte)
  const restanteParte = p.presupuesto - enParte

  const siguientePos =
    pos.paso < d.pasos - 1 ? { indice: pos.indice, paso: pos.paso + 1 } : { indice: pos.indice + 1, paso: 0 }

  return (
    <div className="pp">
      <header className="pp-cabecera">
        <Medallon icono={p.ponente.inicial} letra tam={64} fondo={p.ponente.color} />
        <div>
          <TextoJuego tam={34}>{p.ponente.completo}</TextoJuego>
          <div className="pp-sub">
            Nivel {p.nivel} · {p.titulo}
          </div>
        </div>
        <span style={{ flex: 1 }} />
        <div className={`pp-reloj ${restanteParte < 0 ? 'mal' : restanteParte < 30 ? 'justo' : ''}`}>
          <div className="pp-etiqueta">ESTA PARTE</div>
          {reloj(enParte)} <small>/ {reloj(p.presupuesto)}</small>
        </div>
        <div className={`pp-reloj ${total > 12 * 60 ? 'mal' : total > TOTAL_SEGUNDOS ? 'justo' : ''}`}>
          <div className="pp-etiqueta">TOTAL</div>
          {reloj(total)} <small>/ {reloj(TOTAL_SEGUNDOS)}</small>
        </div>
        <button
          className="pp-boton"
          onClick={() => {
            setInicio(null)
            entradas.current = {}
          }}
        >
          ⟲ Reiniciar
        </button>
      </header>

      <div className="pp-cuerpo">
        <div className="pp-col">
          <div className="pp-etiqueta">
            AHORA · {pos.indice + 1}/{DIAPOS.length} · paso {pos.paso + 1}/{d.pasos} · {d.titulo}
          </div>
          <Miniatura indice={pos.indice} paso={pos.paso} ancho={720} />
          <div className="pp-etiqueta" style={{ marginTop: 16 }}>
            DESPUÉS {siguientePos.indice < DIAPOS.length ? `· ${DIAPOS[siguientePos.indice].titulo}` : ''}
          </div>
          <Miniatura indice={siguientePos.indice} paso={siguientePos.paso} ancho={420} />
          <div className="pp-botones">
            <button className="pp-boton" onClick={anterior}>
              ◀ Anterior
            </button>
            <button className="pp-boton grande" onClick={siguiente}>
              Siguiente ▶
            </button>
          </div>
        </div>
        <div className="pp-notas">
          <div className="pp-etiqueta">NOTAS · previsto {d.segundos} s</div>
          <div className="pp-texto">{d.notas}</div>
          <div className="pp-partes">
            {PARTES.map((q, i) => (
              <div key={q.corto} className={`pp-parte ${i === d.parte ? 'activa' : ''}`}>
                <span className="emoji">{q.icono}</span> {q.ponente.corto}
                <b>
                  {reloj(duracionParte(i))} / {reloj(q.presupuesto)}
                </b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
