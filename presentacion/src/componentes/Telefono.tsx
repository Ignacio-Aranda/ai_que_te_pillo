import type { CSSProperties, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Aviso, BotonGrande, Medallon, Pastilla, Redondo, TextoJuego } from './Juego'
import { Contador } from './Efectos'
import './telefono.css'

/* ==========================================================================
   LA APP DENTRO DE UN TELÉFONO
   Réplica de PantallaLista (pestaña de misiones) y PantallaCamara, con los
   mismos textos y medidas en dp que la aplicación.
   ========================================================================== */

export type PantallaTel = 'mision' | 'camara' | 'comprobando' | 'conseguida'

function Barra({ puntos }: { puntos: ReactNode }) {
  return (
    <div className="tel-barra">
      <Pastilla icono="🎯" tam={16}>
        1
      </Pastilla>
      <Pastilla icono="⭐" tam={16}>
        {puntos}
      </Pastilla>
      <span style={{ flex: 1 }} />
      <Redondo icono="🔄" tam={44} />
      <Redondo icono="🚪" tam={44} />
    </div>
  )
}

function Jugador() {
  return (
    <div className="tel-tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Medallon icono="🙂" tam={50} fondo="var(--amarillo)" />
      <div>
        <TextoJuego tam={21}>Ana</TextoJuego>
        <div className="tel-txt" style={{ color: 'var(--amarillo)', fontFamily: 'var(--juego)', fontWeight: 400, fontSize: 15 }}>
          Cazadora
        </div>
      </div>
    </div>
  )
}

function Escena({ tam = 54 }: { tam?: number }) {
  return (
    <span className="emoji" style={{ fontSize: tam, lineHeight: 1 }}>
      🧍‍♂️🥛
    </span>
  )
}

function Mision({ foto, children }: { foto?: boolean; children?: ReactNode }) {
  return (
    <div className="tel-tarjeta" style={{ background: 'var(--morado-oscuro)', textAlign: 'center', position: 'relative' }}>
      <div style={{ color: 'var(--amarillo)', fontSize: 14 }}>MISIÓN ACTIVA</div>
      <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
        <Medallon icono="🕵️" tam={foto ? 58 : 82} fondo="var(--morado-claro)" />
      </div>
      <TextoJuego tam={21}>Pilla a Luis bebiendo agua</TextoJuego>
      <div className="tel-txt" style={{ marginTop: 5 }}>
        Haz una foto a Luis con un vaso de agua en la mano.
      </div>
      <div className="tel-txt" style={{ color: 'var(--lavanda)', fontSize: 12, marginTop: 5 }}>
        🎯 Objetivo: Luis &nbsp; 👥 Casa rural
      </div>
      <div style={{ marginTop: 6 }}>
        <Pastilla icono="⭐" tam={15}>
          +3
        </Pastilla>
      </div>
      {foto && (
        <div className="tel-foto" style={{ height: 120, marginTop: 8 }}>
          <Escena tam={58} />
        </div>
      )}
      {children}
    </div>
  )
}

function Pestanas() {
  return (
    <div className="tel-pestanas">
      <div className="tel-pestana">
        <div>👥</div>
      </div>
      <div className="tel-pestana activa">
        <div>
          🎯
          <TextoJuego tam={13}>MISIONES</TextoJuego>
        </div>
      </div>
      <div className="tel-pestana">
        <div>🏆</div>
      </div>
    </div>
  )
}

const cambio = {
  initial: { opacity: 0, x: 60 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -60 },
  transition: { duration: 0.32 },
}

function Vista({ p }: { p: PantallaTel }) {
  if (p === 'camara') {
    return (
      <motion.div className="tel-camara" {...cambio}>
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <Pastilla icono="🎯" tam={15}>
            Pilla a Luis bebiendo agua
          </Pastilla>
        </div>
        <div style={{ position: 'absolute', inset: '150px 30px 210px', display: 'grid', placeItems: 'center' }}>
          <motion.div animate={{ x: [0, 14, -8, 0], y: [0, -6, 4, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <Escena tam={120} />
          </motion.div>
          {[
            { top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5, borderTopLeftRadius: 14 },
            { top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5, borderTopRightRadius: 14 },
            { bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5, borderBottomLeftRadius: 14 },
            { bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5, borderBottomRightRadius: 14 },
          ].map((s, i) => (
            <span key={i} className="tel-esquina" style={s as CSSProperties} />
          ))}
          <span style={{ position: 'absolute', width: 34, height: 34, border: '4px solid var(--rojo)', borderRadius: '50%' }} />
        </div>
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 50 }}>
          <BotonGrande texto="DISPARAR" alto={62} tam={26} hundido />
        </div>
      </motion.div>
    )
  }
  return (
    <motion.div className="tel-vista" {...cambio}>
      <Barra puntos={p === 'conseguida' ? <Contador desde={12} hasta={15} retraso={0.4} duracion={0.8} /> : '12'} />
      <Jugador />
      {p === 'conseguida' ? (
        <>
          <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.2 }}>
            <Aviso fondo="var(--verde-oscuro)" style={{ fontSize: 15, borderWidth: 3, borderRadius: 14, padding: '10px 12px' }}>
              ¡Misión conseguida! +3. Luis sale con un vaso de agua en la mano.
            </Aviso>
          </motion.div>
          <div className="tel-tarjeta" style={{ background: 'var(--morado-oscuro)', textAlign: 'center' }}>
            <div style={{ color: 'var(--amarillo)', fontSize: 14 }}>NUEVA MISIÓN</div>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
              <Medallon icono="🕵️" tam={64} fondo="var(--morado-claro)" />
            </div>
            <TextoJuego tam={20}>Pilla a Marta con gafas de sol</TextoJuego>
            <div style={{ marginTop: 6 }}>
              <Pastilla icono="⭐" tam={15}>
                +5
              </Pastilla>
            </div>
          </div>
          {[...Array(7)].map((_, i) => (
            <motion.span
              key={i}
              className="emoji"
              style={{ position: 'absolute', left: '50%', top: 190, fontSize: 30 }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
              animate={{ x: Math.cos((i / 7) * Math.PI * 2) * 150, y: Math.sin((i / 7) * Math.PI * 2) * 110 - 40, opacity: 0, scale: 1.4 }}
              transition={{ duration: 1.1, delay: 0.25, ease: 'easeOut' }}
            >
              ⭐
            </motion.span>
          ))}
        </>
      ) : (
        <>
          <Mision foto={p === 'comprobando'}>
            {p === 'comprobando' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 20,
                  background: 'rgba(38,26,87,.72)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                }}
              >
                <div className="tel-giro" />
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Medallon icono="🙂" tam={52} fondo="var(--amarillo)" />
                  <TextoJuego tam={22} color="var(--amarillo)">
                    ⇄
                  </TextoJuego>
                  <div className="tel-foto" style={{ width: 60, height: 60, borderRadius: 30 }}>
                    <Escena tam={22} />
                  </div>
                </div>
                <div className="tel-txt" style={{ fontSize: 15, padding: '0 18px' }}>
                  🤖 Comparando con el selfie de Luis…
                </div>
              </motion.div>
            )}
          </Mision>
          <BotonGrande
            texto={p === 'comprobando' ? 'COMPROBANDO...' : 'HACER FOTO'}
            alto={56}
            tam={22}
            apagado={p === 'comprobando'}
          />
          <BotonGrande texto="SALTAR (-1)" alto={46} tam={18} color="var(--rojo)" oscuro="var(--rojo-oscuro)" apagado={p === 'comprobando'} />
        </>
      )}
      <Pestanas />
    </motion.div>
  )
}

export function Telefono({ pantalla, style }: { pantalla: PantallaTel; style?: CSSProperties }) {
  return (
    <div className="tel-marco" style={style}>
      <div className="tel-pantalla">
        <div className="tel-isla" />
        <AnimatePresence mode="popLayout" initial={false}>
          <Vista key={pantalla} p={pantalla} />
        </AnimatePresence>
        <AnimatePresence>
          {pantalla === 'comprobando' && (
            <motion.div
              key="flash"
              style={{ position: 'absolute', inset: 0, background: '#fff', pointerEvents: 'none', zIndex: 9 }}
              initial={{ opacity: 0.95 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
