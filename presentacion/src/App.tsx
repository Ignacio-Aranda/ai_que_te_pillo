import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { DIAPOS } from './mazo'
import { PARTES } from './partes'
import { useNavegacion, useTeclado } from './navegacion'
import { Fondo } from './componentes/Efectos'
import { Pastilla, TextoJuego } from './componentes/Juego'

/* ==========================================================================
   LA PRESENTACIÓN
   Escenario fijo de 1920×1080 escalado a la ventana, con los marcadores de
   arriba (nivel y experiencia) y las pestañas de abajo de la app.

   Teclas: → / espacio / Re Pág avanzan · ← / Av Pág retroceden ·
   1-4 saltan a cada parte · F pantalla completa · P vista de ponente ·
   N notas aquí mismo · Inicio / Fin.
   ========================================================================== */

function useEscala(ancho = 1920, alto = 1080) {
  const calcular = () => Math.min(window.innerWidth / ancho, window.innerHeight / alto)
  const [escala, setEscala] = useState(calcular)
  useEffect(() => {
    const f = () => setEscala(calcular())
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return escala
}

/** Primera diapositiva de cada parte (su pantalla de nivel). */
export const INICIO_PARTE = PARTES.map((_, p) => DIAPOS.findIndex((d) => d.parte === p && d.limpia && d.titulo.startsWith('Nivel')))

function Marcadores({ indice }: { indice: number }) {
  const d = DIAPOS[indice]
  const p = PARTES[d.parte]
  const progreso = (indice + 1) / DIAPOS.length
  return (
    <div className="hud-arriba">
      <motion.div key={`n${d.parte}`} initial={{ y: -80 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
        <Pastilla icono={p.icono} tam={30}>
          NIVEL {p.nivel} · {p.corto}
        </Pastilla>
      </motion.div>
      <div className="xp">
        <motion.div className="xp-relleno" animate={{ width: `${progreso * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
      </div>
      <Pastilla icono="⭐" tam={30}>
        {indice + 1} / {DIAPOS.length}
      </Pastilla>
    </div>
  )
}

function Pestanas({ indice, ir }: { indice: number; ir: (i: number) => void }) {
  const actual = DIAPOS[indice].parte
  return (
    <div className="pestanas">
      {PARTES.map((p, i) => (
        <div
          key={p.corto}
          data-interactivo
          className={`pestana ${i === actual ? 'activa' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            ir(INICIO_PARTE[i])
          }}
        >
          <div className="pestana-cara">
            <span className="pestana-icono emoji">{p.icono}</span>
            {i === actual && (
              <motion.span initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}>
                <TextoJuego tam={30}>{p.corto}</TextoJuego>
              </motion.span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Abre la vista de ponente; devuelve false si el navegador no deja abrir ventanas. */
export function abrirPonente() {
  const url = `${window.location.pathname}${window.location.search ? window.location.search + '&' : '?'}ponente${window.location.hash}`
  try {
    return !!window.open(url, 'ai-que-te-pillo-ponente', 'width=1400,height=860')
  } catch {
    return false
  }
}

export default function App() {
  const escala = useEscala()
  const { pos, siguiente, anterior, ir } = useNavegacion({ escribirHash: true })
  const [notas, setNotas] = useState(false)
  const [ayuda, setAyuda] = useState(true)
  const [direccion, setDireccion] = useState(1)

  useEffect(() => {
    const t = setTimeout(() => setAyuda(false), 6000)
    return () => clearTimeout(t)
  }, [])

  // Para que la transición sepa si vamos hacia delante o hacia atrás.
  const [ultimo, setUltimo] = useState(pos.indice)
  if (pos.indice !== ultimo) {
    setDireccion(pos.indice > ultimo ? 1 : -1)
    setUltimo(pos.indice)
  }

  useTeclado({
    siguiente,
    anterior,
    ir,
    extra: (e) => {
      const k = e.key.toLowerCase()
      if (k === 'f') {
        const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
        p?.catch(() => {})
        return true
      }
      if (k === 'p') {
        // Donde no se pueden abrir ventanas, las notas se muestran aquí mismo.
        if (!abrirPonente()) setNotas((n) => !n)
        return true
      }
      if (k === 'n') {
        setNotas((n) => !n)
        return true
      }
      if (['1', '2', '3', '4'].includes(k)) {
        ir(INICIO_PARTE[Number(k) - 1])
        return true
      }
      return false
    },
  })

  const d = DIAPOS[pos.indice]
  const { Componente } = d

  return (
    <div className="ventana">
      <div
        className="escenario"
        style={{ transform: `translate(-50%, -50%) scale(${escala})` }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('[data-interactivo]')) return
          siguiente()
        }}
      >
        <Fondo />
        <AnimatePresence mode="wait" custom={direccion}>
          <motion.div
            key={pos.indice}
            className="capa"
            custom={direccion}
            variants={{
              entra: (dir: number) => ({ opacity: 0, x: dir * 140, scale: 0.97 }),
              quieta: { opacity: 1, x: 0, scale: 1 },
              sale: (dir: number) => ({ opacity: 0, x: dir * -140, scale: 0.97 }),
            }}
            initial="entra"
            animate="quieta"
            exit="sale"
            transition={{ type: 'spring', stiffness: 260, damping: 30, opacity: { duration: 0.22 } }}
          >
            <Componente paso={pos.paso} alEmpezar={siguiente} />
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {!d.limpia && (
            <motion.div key="hud" className="capa" style={{ pointerEvents: 'none' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Marcadores indice={pos.indice} />
              <div style={{ pointerEvents: 'auto' }}>
                <Pestanas indice={pos.indice} ir={ir} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {notas && (
            <motion.div key="notas" className="notas-panel" data-interactivo initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}>
              <div style={{ color: 'var(--amarillo)', fontFamily: 'var(--juego)', fontSize: 30, marginBottom: 8 }}>
                {d.titulo} · paso {pos.paso + 1}/{d.pasos}
              </div>
              {d.notas}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {ayuda && (
            <motion.div key="ayuda" className="ayuda" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              → avanzar · ← volver · F pantalla completa · P vista de ponente · N notas · 1-4 partes
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
