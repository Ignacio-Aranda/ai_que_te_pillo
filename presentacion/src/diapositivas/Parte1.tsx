import { motion } from 'motion/react'
import { Aparece, Chip, Lamina, Medallon, Tarjeta, TextoJuego } from '../componentes/Juego'
import { Telefono, type PantallaTel } from '../componentes/Telefono'

/* ==========================================================================
   NIVEL 1: el juego y el modelo de amenazas
   ========================================================================== */

const PASOS_JUEGO = [
  { icono: '🤖', titulo: 'La IA inventa misiones', texto: 'Con el contexto del grupo: «fin de semana en una casa rural».' },
  { icono: '📸', titulo: 'Haces la foto en la app', texto: 'Con la cámara de la app, nunca desde la galería.' },
  { icono: '🧠', titulo: 'La IA la comprueba', texto: 'Compara la foto con el selfie de registro del objetivo.' },
  { icono: '🏆', titulo: '+1, +3 o +5 puntos', texto: 'Según la dificultad, y a la clasificación del grupo.' },
]

const PANTALLAS: PantallaTel[] = ['mision', 'camara', 'comprobando', 'conseguida', 'conseguida']

export function Juego({ paso }: { paso: number }) {
  return (
    <Lamina titulo="EL JUEGO" sub="«Pilla a Luis bebiendo agua»: así se juega una misión">
      <div className="col" style={{ width: 1130, gap: 16 }}>
        {PASOS_JUEGO.map((p, i) => (
          <Aparece key={i} paso={paso} en={i} desde="izquierda">
            <motion.div
              animate={{ scale: paso === i ? 1.03 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              style={{ transformOrigin: 'left center' }}
            >
              <Tarjeta
                fina
                fondo={paso === i ? 'var(--morado-oscuro)' : 'var(--morado-panel)'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  padding: '14px 24px',
                  borderColor: paso === i ? 'var(--amarillo)' : 'var(--tinta)',
                }}
              >
                <Medallon icono={p.icono} tam={84} fondo={paso === i ? 'var(--amarillo)' : 'var(--morado-claro)'} />
                <div>
                  <TextoJuego tam={40}>
                    <span className="amarillo">{i + 1}.</span> {p.titulo}
                  </TextoJuego>
                  <div className="texto peq" style={{ marginTop: 2 }}>
                    {p.texto}
                  </div>
                </div>
              </Tarjeta>
            </motion.div>
          </Aparece>
        ))}
        <Aparece paso={paso} en={4} style={{ marginTop: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {[
              ['📱', 'App Android'],
              ['🐍', 'Backend propio'],
              ['🤖', 'IA · OpenRouter'],
            ].map(([e, t], i) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {i > 0 && (
                  <div style={{ textAlign: 'center' }}>
                    <div className="flecha">⇄</div>
                    <div className="texto peq" style={{ fontSize: 18, color: 'var(--verde)', fontWeight: 900 }}>
                      HTTPS
                    </div>
                  </div>
                )}
                <Tarjeta fina fondo="var(--tinta)" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="emoji" style={{ fontSize: 40 }}>
                    {e}
                  </span>
                  <TextoJuego tam={28} style={{ whiteSpace: 'nowrap' }}>
                    {t}
                  </TextoJuego>
                </Tarjeta>
              </div>
            ))}
          </div>
          <div className="texto peq" style={{ marginTop: 10 }}>
            🔑 La clave de la IA <b>solo vive en el servidor</b>: la app no guarda ningún secreto.
          </div>
        </Aparece>
      </div>
      <Telefono pantalla={PANTALLAS[Math.min(paso, PANTALLAS.length - 1)]} style={{ right: 40, top: -160 }} />
    </Lamina>
  )
}

const ACTIVOS = [
  {
    icono: '🤳',
    titulo: 'Fotos de personas',
    texto: 'El selfie es un dato biométrico (art. 9 RGPD) y las fotos pueden pillar a alguien en un mal momento.',
    nivel: 1,
    color: 'var(--rojo)',
  },
  { icono: '🎟️', titulo: 'La sesión', texto: 'Permite jugar y ver los grupos en tu nombre.', nivel: 0.74, color: 'var(--naranja)' },
  { icono: '🔑', titulo: 'La contraseña', texto: 'Abre la cuenta entera. No se guarda, pero viaja al entrar.', nivel: 0.56, color: 'var(--amarillo)' },
  { icono: '📜', titulo: 'Las misiones', texto: 'Nombran a personas reales: «pilla a Luis…».', nivel: 0.36, color: 'var(--lavanda)' },
]

export function Activos({ paso }: { paso: number }) {
  return (
    <Lamina titulo="¿QUÉ PROTEGEMOS?" sub="Los activos, de más a menos grave">
      <div className="col" style={{ gap: 20 }}>
        {ACTIVOS.map((a, i) => (
          <Aparece key={i} paso={paso} retraso={i * 0.14} desde="derecha">
            <Tarjeta fina style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '16px 30px' }}>
              <Medallon icono={`${i + 1}`} letra tam={86} fondo={a.color} />
              <span className="emoji" style={{ fontSize: 72 }}>
                {a.icono}
              </span>
              <div style={{ flex: 1 }}>
                <TextoJuego tam={46}>{a.titulo}</TextoJuego>
                <div className="texto" style={{ fontSize: 27 }}>
                  {a.texto}
                </div>
              </div>
              <div style={{ width: 380 }}>
                <div className="texto peq" style={{ fontSize: 19, letterSpacing: 2, fontWeight: 900, color: 'var(--lavanda-clara)' }}>
                  GRAVEDAD
                </div>
                <div className="xp" style={{ margin: '6px 0 0', height: 36, flex: 'none' }}>
                  <motion.div
                    className="xp-relleno"
                    style={{ background: a.color }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${a.nivel * 100}%` }}
                    transition={{ duration: 1, delay: 0.4 + i * 0.15, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </Tarjeta>
          </Aparece>
        ))}
      </div>
    </Lamina>
  )
}

const NIVEL_COLOR: Record<string, string> = {
  'Nivel 2': 'var(--verde)',
  'Nivel 3': 'var(--naranja)',
  'Nivel 4': 'var(--rojo)',
  Servidor: 'var(--lavanda)',
}

const ADVERSARIOS = [
  { icono: '🥷', nombre: 'Ladrón oportunista', texto: 'Casas rurales y fiestas: el móvil pasa de mano en mano.', donde: ['Nivel 2'] },
  { icono: '👾', nombre: 'App maliciosa', texto: 'Invoca los componentes y enlaces que exportamos.', donde: ['Nivel 4'] },
  { icono: '📡', nombre: 'Atacante de red', texto: 'Las partidas se juegan en wifis compartidas.', donde: ['Nivel 3'] },
  { icono: '🦹', nombre: 'Jugador con root', texto: 'Modifica la app o lee lo que guarda. En depuración basta adb y run-as.', donde: ['Nivel 2', 'Nivel 4', 'Servidor'] },
  { icono: '🔬', nombre: 'Analista con el APK', texto: 'Le basta el artefacto para buscar secretos y estudiar la API.', donde: ['Nivel 3', 'Nivel 4'] },
  { icono: '📦', nombre: 'Cadena de suministro', texto: 'AndroidX, CameraX, Room, Retrofit, OkHttp… y lo que traen ellas.', donde: ['Nivel 4'] },
]

export function Adversarios({ paso }: { paso: number }) {
  return (
    <Lamina titulo="SEIS ENEMIGOS" sub="Los seis adversarios de la sesión 3.1, y dónde los combatimos">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26, perspective: 1400 }}>
        {ADVERSARIOS.map((a, i) => (
          <Aparece key={i} paso={paso} retraso={i * 0.1} desde="giro">
            <Tarjeta style={{ height: 316, display: 'flex', flexDirection: 'column', gap: 12, padding: '24px 28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <Medallon icono={a.icono} tam={96} fondo="var(--morado-oscuro)" />
                <TextoJuego tam={40}>{a.nombre}</TextoJuego>
              </div>
              <div className="texto" style={{ fontSize: 27 }}>
                {a.texto}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 'auto', flexWrap: 'wrap' }}>
                {a.donde.map((d) => (
                  <Chip key={d} fondo={NIVEL_COLOR[d]} style={{ fontSize: 22 }}>
                    → {d}
                  </Chip>
                ))}
              </div>
            </Tarjeta>
          </Aparece>
        ))}
      </div>
      {paso >= 1 && (
        <motion.div
          initial={{ scale: 3, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: -8 }}
          transition={{ type: 'spring', stiffness: 380, damping: 16 }}
          style={{
            position: 'absolute',
            left: '50%',
            top: '46%',
            translate: '-50% -50%',
            padding: '20px 54px 26px',
            border: '10px solid var(--tinta)',
            borderRadius: 34,
            background: 'var(--rojo)',
            boxShadow: '0 16px 0 rgba(38,26,87,.6)',
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          <TextoJuego tam={86}>¡NINGUNO DESCARTADO!</TextoJuego>
          <div className="texto" style={{ fontSize: 28, fontWeight: 900 }}>
            el móvil se comparte · la wifi es de todos · hay tramposos · el APK se reparte
          </div>
        </motion.div>
      )}
    </Lamina>
  )
}
