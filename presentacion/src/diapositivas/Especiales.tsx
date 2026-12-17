import { useContext, useEffect } from 'react'
import { motion } from 'motion/react'
import { Aparece, BotonGrande, Chip, Medallon, Pastilla, Tarjeta, TextoJuego } from '../componentes/Juego'
import { Destello, lanzarConfeti, Rayos } from '../componentes/Efectos'
import { ContextoMiniatura, Escena } from '../tres/Escena'
import { CamaraIcono, Candado, Diana, Escudo, TelefonoSello } from '../tres/Modelos'
import { MIEMBROS, PARTES } from '../partes'

/* ==========================================================================
   PORTADA, PANTALLAS DE NIVEL Y CIERRE
   ========================================================================== */

/** Título que cae letra a letra. */
function TituloCaida({ texto, tam, color, retraso = 0 }: { texto: string; tam: number; color: string; retraso?: number }) {
  return (
    <span style={{ display: 'inline-flex' }}>
      {[...texto].map((c, i) => (
        <motion.span
          key={i}
          style={{ display: 'inline-block', whiteSpace: 'pre' }}
          initial={{ y: -260, opacity: 0, rotate: (i % 2 ? 1 : -1) * 25 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 14, delay: retraso + i * 0.055 }}
        >
          <TextoJuego tam={tam} color={color}>
            {c}
          </TextoJuego>
        </motion.span>
      ))}
    </span>
  )
}

export function Portada({ alEmpezar }: { paso: number; alEmpezar?: () => void }) {
  return (
    <div className="capa">
      <Rayos x="500px" y="560px" />
      <Escena sustituto="📸" camara={[0, 0, 11]} style={{ left: 40, top: 110, width: 920, height: 860 }}>
        <CamaraIcono escala={1.08} />
      </Escena>

      <div style={{ position: 'absolute', left: 960, top: 120, width: 900 }}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Chip fondo="var(--tinta)" color="var(--lavanda-clara)" style={{ fontSize: 28, borderColor: 'var(--lavanda-media)' }}>
            Seguridad en Entornos Móviles · 2026/27
          </Chip>
        </motion.div>
        <div style={{ marginTop: 26, lineHeight: 0.95, transform: 'rotate(-3deg)', transformOrigin: 'left center' }}>
          <TituloCaida texto="AI QUE" tam={160} color="#fff" retraso={0.2} />
          <br />
          <TituloCaida texto="TE PILLO" tam={200} color="var(--amarillo)" retraso={0.55} />
        </div>
        <motion.p
          className="texto gde"
          style={{ margin: '34px 0 0', maxWidth: 820 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          Cómo protegemos un juego que consiste en <b>hacer fotos a tus amigos</b>.
        </motion.p>

        <div style={{ display: 'flex', gap: 14, marginTop: 40, flexWrap: 'wrap' }}>
          {MIEMBROS.map((m, i) => (
            <motion.div
              key={m.corto}
              initial={{ opacity: 0, y: 40, scale: 0.6 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 1.35 + i * 0.12 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: 'rgba(38,26,87,.45)',
                borderRadius: 999,
                padding: '8px 24px 8px 8px',
              }}
            >
              <Medallon icono={m.inicial} letra tam={70} fondo={m.color} />
              <TextoJuego tam={36}>{m.corto}</TextoJuego>
            </motion.div>
          ))}
        </div>

        <motion.div
          style={{ marginTop: 46, width: 560 }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 13, delay: 2 }}
        >
          <BotonGrande texto="EMPEZAR" alto={128} tam={56} latido onClick={alEmpezar} />
        </motion.div>
      </div>

      <Destello retraso={0.15} fuerza={0.7} />
    </div>
  )
}

const MODELOS = [
  { Modelo: Diana, sustituto: '🎯' },
  { Modelo: Candado, sustituto: '🔐' },
  { Modelo: Escudo, sustituto: '🛡️' },
  { Modelo: TelefonoSello, sustituto: '📱' },
]

export function Nivel({ parte }: { parte: number; paso: number }) {
  const p = PARTES[parte]
  const { Modelo, sustituto } = MODELOS[parte]
  return (
    <div className="capa">
      <Rayos x="540px" y="540px" />
      <Escena sustituto={sustituto} camara={[0, 0, 11]} style={{ left: 60, top: 80, width: 960, height: 900 }}>
        <Modelo />
      </Escena>

      <div style={{ position: 'absolute', left: 1010, top: 0, bottom: 0, width: 860, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <motion.div
          initial={{ scale: 3.2, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: -4 }}
          transition={{ type: 'spring', stiffness: 320, damping: 15, delay: 0.1 }}
          style={{ transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: '10px 28px', flexWrap: 'wrap' }}
        >
          <TextoJuego tam={130} color="var(--amarillo)" style={{ whiteSpace: 'nowrap' }}>
            NIVEL {p.nivel}
          </TextoJuego>
          <Chip fondo="var(--tinta)" color="var(--amarillo)" style={{ fontSize: 40, borderColor: 'var(--amarillo)', padding: '6px 22px' }}>
            {p.practica}
          </Chip>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 120 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.45 }}
          style={{ marginTop: 18 }}
        >
          <TextoJuego tam={116}>{p.titulo.toUpperCase()}</TextoJuego>
          {p.extra && (
            <div className="texto" style={{ fontSize: 46, color: 'var(--lavanda-clara)', marginTop: 10, fontWeight: 900 }}>
              {p.extra}
            </div>
          )}
        </motion.div>

      </div>

      <Destello retraso={0} fuerza={0.55} />
    </div>
  )
}

export function Final({ paso }: { paso: number }) {
  const miniatura = useContext(ContextoMiniatura)
  useEffect(() => {
    if (miniatura) return
    const t = setTimeout(lanzarConfeti, 450)
    return () => clearTimeout(t)
  }, [miniatura])
  return (
    <div className="capa">
      <Rayos x="960px" y="420px" />
      <div style={{ position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center' }}>
        <TituloCaida texto="¡MISIÓN CUMPLIDA!" tam={140} color="var(--amarillo)" />
      </div>

      <Escena sustituto="📸" camara={[0, 0, 11]} style={{ left: 40, top: 220, width: 760, height: 760 }}>
        <CamaraIcono />
      </Escena>

      <div style={{ position: 'absolute', left: 800, top: 240, width: 1050 }}>
        <Tarjeta fondo="var(--morado-oscuro)" style={{ padding: '26px 30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <TextoJuego tam={44}>🏆 CLASIFICACIÓN · GRUPO L</TextoJuego>
            <Pastilla icono="⭐" tam={28}>
              4 / 4
            </Pastilla>
          </div>
          {MIEMBROS.map((m, i) => (
            <motion.div
              key={m.corto}
              initial={{ opacity: 0, x: 140 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 + i * 0.15 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '12px 18px',
                marginTop: 10,
                borderRadius: 30,
                background: 'rgba(38,26,87,.45)',
              }}
            >
              <Medallon icono={m.inicial} letra tam={86} fondo={m.color} />
              <div style={{ flex: 1 }}>
                <TextoJuego tam={42}>{m.completo}</TextoJuego>
              </div>
              <span className="emoji" style={{ fontSize: 56 }}>
                {['🥇', '🥇', '🥇', '🥇'][i]}
              </span>
            </motion.div>
          ))}
        </Tarjeta>

        <Aparece paso={paso} retraso={1.3} desde="zoom" style={{ marginTop: 34, width: 640, marginLeft: 'auto', marginRight: 'auto' }}>
          <BotonGrande texto="¿PREGUNTAS?" alto={128} tam={58} color="var(--amarillo)" oscuro="var(--naranja)" latido />
        </Aparece>
      </div>
    </div>
  )
}
