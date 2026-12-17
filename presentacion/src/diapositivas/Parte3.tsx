import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Aparece, Aviso, Chip, Lamina, Medallon, Tarjeta, TextoJuego } from '../componentes/Juego'
import { Codigo } from '../componentes/Efectos'

/* ==========================================================================
   NIVEL 3 · IGNACIO: datos en tránsito (P3.2)
   ========================================================================== */

const XML = [
  '<network-security-config>',
  '  <base-config cleartextTrafficPermitted="false">',
  '    <trust-anchors><certificates src="system" /></trust-anchors>',
  '  </base-config>',
  '  <domain-config>',
  '    <domain includeSubdomains="false">10.0.2.2</domain>',
  '    <trust-anchors>',
  '      <certificates src="system" />',
  '      <certificates src="@raw/cert_laboratorio" />',
  '    </trust-anchors>',
  '    <pin-set expiration="2027-06-30">',
  '      <pin digest="SHA-256">aicFsxfroGSe…</pin> <!-- en uso -->',
  '      <pin digest="SHA-256">SSWWqbgVUkm3…</pin> <!-- reserva -->',
  '    </pin-set>',
  '  </domain-config>',
  '</network-security-config>',
]

const RESALTES = [[1, 2, 3], [5, 6, 7, 8, 9], [10, 11, 12, 13], []]

const NOTAS_RED: { icono: string; titulo: string; texto: ReactNode }[] = [
  {
    icono: '🚫',
    titulo: 'Nada en claro, a ningún destino',
    texto: (
      <>
        Quitamos <code className="cod">usesCleartextTraffic</code>: con una política declarada se ignora. Era un control aparente.
      </>
    ),
  },
  {
    icono: '🏛️',
    titulo: 'Anclas: sistema + CA del laboratorio',
    texto: <>Solo para el backend (10.0.2.2). Sin ella, el APK que se audita no podría conectar.</>,
  },
  {
    icono: '📌',
    titulo: 'Anclamos la clave pública',
    texto: <>La que está en uso y una de reserva. Caduca el 30/06/2027. Sobrevive a renovar el certificado si se conserva la clave.</>,
  },
  {
    icono: '🐞',
    titulo: 'El almacén del usuario, solo en depuración',
    texto: (
      <>
        <code className="cod">{'<debug-overrides>'}</code> en <code className="cod">src/debug</code>: la de publicación no lo lleva
        (comprobado con <code className="cod">aapt2 dump</code>).
      </>
    ),
  },
]

export function PoliticaRed({ paso }: { paso: number }) {
  return (
    <Lamina titulo="LA RED, DECLARADA" sub="network_security_config.xml: la aplica la plataforma antes de abrir la conexión, también a OkHttp">
      <div className="fila" style={{ gap: 34 }}>
        <Aparece paso={paso} desde="izquierda" style={{ width: 1010, flex: 'none' }}>
          <Codigo titulo="res/xml/network_security_config.xml · publicación" lineas={XML} resaltar={RESALTES[paso] ?? []} tam={24} />
        </Aparece>
        <div className="col" style={{ flex: 1, gap: 16 }}>
          {NOTAS_RED.map((n, i) => (
            <Aparece key={i} paso={paso} en={i} desde="derecha">
              <motion.div animate={{ opacity: paso === i ? 1 : 0.55, scale: paso === i ? 1 : 0.97 }} style={{ transformOrigin: 'left center' }}>
                <Tarjeta
                  fina
                  fondo={paso === i ? 'var(--morado-oscuro)' : 'var(--morado-panel)'}
                  style={{ borderColor: paso === i ? 'var(--amarillo)' : 'var(--tinta)', padding: '16px 22px' }}
                >
                  <TextoJuego tam={32}>
                    <span className="emoji">{n.icono}</span> {n.titulo}
                  </TextoJuego>
                  <div className="texto" style={{ fontSize: 24, marginTop: 6 }}>
                    {n.texto}
                  </div>
                </Tarjeta>
              </motion.div>
            </Aparece>
          ))}
        </div>
      </div>
    </Lamina>
  )
}

/* --------------------------------------------------------------------------
   El ataque: cinco escenarios contra el canal
   -------------------------------------------------------------------------- */

type Resultado = 'ok' | 'anclas' | 'pin' | 'leido'

interface Escenario {
  pestana: string
  variante: 'PUBLICACIÓN' | 'DEPURACIÓN'
  atacante?: string
  clave: string
  resultado: Resultado
  titulo: string
  mono: string
  texto: string
}

const ESCENARIOS: Escenario[] = [
  {
    pestana: 'Normal',
    variante: 'PUBLICACIÓN',
    clave: '🔑 A',
    resultado: 'ok',
    titulo: 'Todo por HTTPS',
    mono: 'POST login -> 200',
    texto: 'Acceso, grupos, clasificación, misiones y envío de una foto: todo por TLS, al puerto 8443.',
  },
  {
    pestana: '+ mitmproxy',
    variante: 'PUBLICACIÓN',
    atacante: 'mitmproxy',
    clave: '🔑 A',
    resultado: 'anclas',
    titulo: 'Barrera 1: las anclas',
    mono: 'Client TLS handshake failed',
    texto: 'La autoridad del proxy no está entre las anclas. El proxy no llega a recibir ni una petición.',
  },
  {
    pestana: 'Otra clave, misma CA',
    variante: 'PUBLICACIÓN',
    atacante: 'cert. de la CA del lab',
    clave: '🔑 A',
    resultado: 'pin',
    titulo: 'Barrera 2: el anclaje',
    mono: 'Pin verification failed',
    texto: 'Lo firma una autoridad en la que confiamos… pero su clave no es ninguna de las ancladas.',
  },
  {
    pestana: 'Certificado de reserva',
    variante: 'PUBLICACIÓN',
    clave: '🔑 B',
    resultado: 'ok',
    titulo: 'La reserva funciona',
    mono: 'CERT=cert_reserva.pem → 200',
    texto: 'La clave B también está anclada: si A se ve comprometida, el servidor cambia en minutos sin publicar nada.',
  },
  {
    pestana: 'Depuración + proxy',
    variante: 'DEPURACIÓN',
    atacante: 'mitmproxy',
    clave: '🔑 A',
    resultado: 'leido',
    titulo: 'La excepción de depuración',
    mono: '<certificates src="user" />',
    texto: 'Para inspeccionar nuestro propio tráfico. No es la variante que se publica ni la que se entrega.',
  },
]

const X_APP = 150
const X_ANCLAS = 330
const X_PIN = 450
const X_ATACANTE = 860
const X_SERVIDOR = 1600
const Y_LINEA = 190

function Puerta({ x, icono, texto, estado }: { x: number; icono: string; texto: string; estado: 'neutro' | 'ok' | 'mal' | 'off' }) {
  const fondo = { neutro: 'var(--lavanda)', ok: 'var(--verde)', mal: 'var(--rojo)', off: '#8a82b5' }[estado]
  return (
    <div style={{ position: 'absolute', left: x - 50, top: Y_LINEA - 50, width: 100, textAlign: 'center' }}>
      <motion.div
        animate={estado === 'mal' ? { scale: [1, 1.25, 1], rotate: [0, -8, 8, 0] } : estado === 'ok' ? { scale: [1, 1.15, 1] } : { scale: 1 }}
        transition={{ duration: 0.5, repeat: estado === 'mal' || estado === 'ok' ? Infinity : 0, repeatDelay: 1.6 }}
      >
        <Medallon icono={icono} tam={100} fondo={fondo} />
      </motion.div>
      <div style={{ marginTop: 14 }}>
        <TextoJuego tam={22}>{texto}</TextoJuego>
      </div>
    </div>
  )
}

function Viajero({ desde, hasta, retraso = 0, duracion = 1.6, repetir = true, children, rebote = false }: { desde: number; hasta: number; retraso?: number; duracion?: number; repetir?: boolean; children: ReactNode; rebote?: boolean }) {
  return (
    <motion.div
      style={{ position: 'absolute', top: Y_LINEA - 30, left: 0, zIndex: 3 }}
      initial={{ x: desde, opacity: 0 }}
      animate={
        rebote
          ? { x: [desde, hasta, hasta + 50, hasta + 90], opacity: [0, 1, 1, 0], rotate: [0, 0, 30, 70], scale: [1, 1, 1.3, 0.6] }
          : { x: [desde, hasta], opacity: [0, 1, 1, 0] }
      }
      transition={{ duration: duracion, delay: retraso, repeat: repetir ? Infinity : 0, repeatDelay: 0.5, ease: 'easeInOut', times: rebote ? [0, 0.6, 0.8, 1] : undefined }}
    >
      {children}
    </motion.div>
  )
}

function Paquete({ texto = '🔒', fondo = 'var(--amarillo)' }: { texto?: string; fondo?: string }) {
  return (
    <span
      className="emoji"
      style={{
        display: 'grid',
        placeItems: 'center',
        width: 60,
        height: 60,
        borderRadius: 16,
        background: fondo,
        border: '5px solid var(--tinta)',
        fontSize: 30,
        boxShadow: '0 5px 0 rgba(38,26,87,.6)',
      }}
    >
      {texto}
    </span>
  )
}

function Certificado({ texto, fondo = 'var(--lavanda-clara)' }: { texto: string; fondo?: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 16px',
        borderRadius: 16,
        background: fondo,
        border: '5px solid var(--tinta)',
        color: 'var(--tinta)',
        fontSize: 24,
        whiteSpace: 'nowrap',
        boxShadow: '0 5px 0 rgba(38,26,87,.6)',
      }}
    >
      <span className="emoji">📜</span>
      {texto}
    </span>
  )
}

function Ruedo({ e }: { e: Escenario }) {
  const r = e.resultado
  const tunel = r === 'ok' ? 'var(--verde)' : r === 'leido' ? 'var(--naranja)' : 'var(--rojo)'
  const estadoAnclas = r === 'leido' ? 'off' : r === 'anclas' ? 'mal' : 'ok'
  const estadoPin = r === 'leido' ? 'off' : r === 'pin' ? 'mal' : r === 'anclas' ? 'neutro' : 'ok'
  return (
    <div style={{ position: 'relative', height: 360 }}>
      {/* Túnel */}
      <motion.div
        animate={{ background: tunel }}
        style={{
          position: 'absolute',
          left: X_APP,
          width: X_SERVIDOR - X_APP,
          top: Y_LINEA - 22,
          height: 44,
          borderRadius: 22,
          border: '6px solid var(--tinta)',
          opacity: 0.9,
          backgroundImage: r === 'ok' ? undefined : 'repeating-linear-gradient(90deg, rgba(255,255,255,.25) 0 26px, transparent 26px 52px)',
        }}
      />
      {/* Aplicación */}
      <div style={{ position: 'absolute', left: X_APP - 95, top: Y_LINEA - 95, width: 190, textAlign: 'center', zIndex: 2 }}>
        <Medallon icono="📱" tam={190} fondo="var(--amarillo)" />
        <div style={{ marginTop: 14 }}>
          <Chip fondo={e.variante === 'DEPURACIÓN' ? 'var(--naranja)' : 'var(--verde)'} style={{ fontSize: 22 }}>
            {e.variante}
          </Chip>
        </div>
      </div>
      <Puerta x={X_ANCLAS} icono="🏛️" texto="ANCLAS" estado={estadoAnclas} />
      <Puerta x={X_PIN} icono="📌" texto="PIN" estado={estadoPin} />
      {/* Servidor */}
      <div style={{ position: 'absolute', left: X_SERVIDOR - 95, top: Y_LINEA - 95, width: 190, textAlign: 'center', zIndex: 2 }}>
        <Medallon icono="🖥️" tam={190} fondo="var(--lavanda)" />
        <div style={{ marginTop: 14 }}>
          <Chip fondo="var(--tinta)" color="var(--amarillo)" style={{ fontSize: 22 }}>
            :8443 · {e.clave}
          </Chip>
        </div>
      </div>
      {/* Atacante */}
      <AnimatePresence>
        {e.atacante && (
          <motion.div
            key="atacante"
            initial={{ y: -260, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -260, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            style={{ position: 'absolute', left: X_ATACANTE - 80, top: Y_LINEA - 80, width: 160, textAlign: 'center', zIndex: 4 }}
          >
            <motion.div animate={r === 'leido' ? { scale: [1, 1.12, 1] } : {}} transition={{ duration: 0.8, repeat: Infinity }}>
              <Medallon icono={r === 'leido' ? '👁️' : '🕵️'} tam={160} fondo="var(--rojo)" />
            </motion.div>
            <div style={{ marginTop: 12 }}>
              <TextoJuego tam={26}>{e.atacante}</TextoJuego>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Lo que viaja */}
      {r === 'ok' && (
        <>
          <Viajero desde={X_SERVIDOR - 140} hasta={X_APP + 60} duracion={1.2} repetir={false}>
            <Certificado texto={`clave ${e.clave.slice(-1)}`} />
          </Viajero>
          {[0, 1, 2, 3].map((i) => (
            <Viajero key={i} desde={X_PIN + 40} hasta={X_SERVIDOR - 140} retraso={1.3 + i * 0.55} duracion={2}>
              <Paquete />
            </Viajero>
          ))}
        </>
      )}
      {(r === 'anclas' || r === 'pin') && (
        <Viajero desde={X_ATACANTE - 120} hasta={(r === 'anclas' ? X_ANCLAS : X_PIN) + 40} duracion={1.6} retraso={0.5} rebote>
          <Certificado texto={r === 'anclas' ? 'CA de mitmproxy' : 'CA del lab · otra clave'} fondo="#ffd0d2" />
        </Viajero>
      )}
      {r === 'leido' && (
        <>
          {[0, 1, 2].map((i) => (
            <Viajero key={`a${i}`} desde={X_PIN + 40} hasta={X_ATACANTE - 120} retraso={0.6 + i * 0.6} duracion={1.2}>
              <Paquete texto="🔓" fondo="var(--naranja)" />
            </Viajero>
          ))}
          {[0, 1, 2].map((i) => (
            <Viajero key={`b${i}`} desde={X_ATACANTE + 60} hasta={X_SERVIDOR - 140} retraso={1.1 + i * 0.6} duracion={1.2}>
              <Paquete texto="🔓" fondo="var(--naranja)" />
            </Viajero>
          ))}
        </>
      )}
    </div>
  )
}

export function Ataque({ paso }: { paso: number }) {
  const e = ESCENARIOS[Math.min(paso, ESCENARIOS.length - 1)]
  const bien = e.resultado === 'ok'
  return (
    <Lamina titulo="¡INTENTA PILLARNOS!" sub="Probado en el emulador, con mitmproxy y su autoridad instalada en el almacén del usuario">
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: -6 }}>
        {ESCENARIOS.map((s, i) => (
          <motion.div key={i} animate={{ y: i === paso ? -4 : 0, scale: i === paso ? 1.06 : 1 }}>
            <Chip
              fondo={i === paso ? 'var(--amarillo)' : i < paso ? 'var(--lavanda)' : 'rgba(38,26,87,.45)'}
              color={i <= paso ? 'var(--tinta)' : 'var(--lavanda)'}
              style={{ fontSize: 24 }}
            >
              {i + 1}. {s.pestana}
            </Chip>
          </motion.div>
        ))}
      </div>
      <Ruedo key={paso} e={e} />
      <AnimatePresence mode="wait">
        <motion.div
          key={paso}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.25 }}
        >
          <Tarjeta
            fondo={bien ? 'var(--verde-oscuro)' : e.resultado === 'leido' ? '#9a5a12' : 'var(--rojo-oscuro)'}
            style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '20px 34px' }}
          >
            <span className="emoji" style={{ fontSize: 92 }}>
              {bien ? '✅' : e.resultado === 'leido' ? '👁️' : '⛔'}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                <TextoJuego tam={48}>{e.titulo}</TextoJuego>
                <code className="cod" style={{ fontSize: 26 }}>
                  {e.mono}
                </code>
              </div>
              <div className="texto" style={{ fontSize: 29, marginTop: 6 }}>
                {e.texto}
              </div>
            </div>
          </Tarjeta>
        </motion.div>
      </AnimatePresence>
    </Lamina>
  )
}

/* --------------------------------------------------------------------------
   Rotación de claves
   -------------------------------------------------------------------------- */

const HITOS = [
  { pos: 0, icono: '📦', titulo: 'T − 45 días', texto: 'Emitir la clave C y publicar una versión que ancla A + B + C', arriba: false },
  { pos: 7 / 45, icono: '🏪', titulo: '+7 días', texto: 'Revisión de la tienda', arriba: true },
  { pos: 37 / 45, icono: '📈', titulo: '+30 días', texto: 'El 95 % de los activos ya la tiene', arriba: false },
  { pos: 1, icono: '⭐', titulo: 'T (+8 de margen)', texto: 'El servidor pasa de A a B', arriba: true },
]

export function Rotacion({ paso }: { paso: number }) {
  const ancho = 1560
  return (
    <Lamina titulo="ROTAR SIN DEJAR A NADIE FUERA" sub="En producción: Let's Encrypt, anclando la clave pública (renovar sin cambiarla) y una de reserva fuera del servidor">
      <div style={{ position: 'relative', height: 280, marginTop: -10, marginLeft: 100, width: ancho }}>
        <div className="xp" style={{ position: 'absolute', left: 0, right: 0, top: 128, height: 40, margin: 0 }}>
          <motion.div className="xp-relleno" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.4, ease: 'easeInOut', delay: 0.3 }} />
        </div>
        {HITOS.map((h, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.3 + h.pos * 2.4 }}
            style={{ position: 'absolute', left: h.pos * ancho - 50, top: 98, width: 100, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <Medallon icono={h.icono} tam={100} fondo={i === 3 ? 'var(--amarillo)' : 'var(--lavanda-clara)'} />
            <div
              style={{
                position: 'absolute',
                width: 360,
                textAlign: 'center',
                ...(h.arriba ? { bottom: 118 } : { top: 118 }),
              }}
            >
              <TextoJuego tam={32} color="var(--amarillo)">
                {h.titulo}
              </TextoJuego>
              <div className="texto" style={{ fontSize: 24 }}>
                {h.texto}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="fila" style={{ marginTop: 34 }}>
        <Aparece paso={paso} en={1} desde="izquierda" style={{ flex: 1 }}>
          <Tarjeta fondo="var(--rojo-oscuro)" style={{ height: '100%' }}>
            <TextoJuego tam={36}>🚨 ¿Clave A comprometida?</TextoJuego>
            <div className="texto" style={{ marginTop: 8 }}>
              El servidor pasa a <b>B en minutos</b>, sin publicar nada: todas las versiones instaladas ya la anclan.
            </div>
          </Tarjeta>
        </Aparece>
        <Aparece paso={paso} en={1} retraso={0.15} desde="derecha" style={{ flex: 1.25 }}>
          <Tarjeta fondo="var(--morado-oscuro)" style={{ height: '100%' }}>
            <TextoJuego tam={36}>📉 ¿Ha ido mal el cambio?</TextoJuego>
            <div className="texto" style={{ marginTop: 8 }}>
              Si en la hora siguiente los accesos caen <b>más de un 20 %</b> o los saludos TLS abortados pasan del <b>1 %</b>,
              volvemos a la clave anterior en <b>menos de 15 minutos</b>.
            </div>
          </Tarjeta>
        </Aparece>
      </div>
      <Aparece paso={paso} en={2} desde="golpe" style={{ marginTop: 22 }}>
        <Aviso fondo="var(--amarillo)" style={{ color: 'var(--tinta)', fontSize: 30 }}>
          ⏳ El pin caduca a los 3–6 meses en producción: si una rotación falla, nadie se queda fuera para siempre.
        </Aviso>
      </Aparece>
    </Lamina>
  )
}

/* --------------------------------------------------------------------------
   Lo que el canal no protege
   -------------------------------------------------------------------------- */

const LIMITES = [
  { icono: '🦹', titulo: 'Quien controla el móvil', texto: 'Recompila sin el pin o instrumenta el proceso. El anclaje solo lo encarece.' },
  { icono: '🧾', titulo: 'La autorización', texto: 'Token predecible, sin límite de intentos, misiones ajenas por id.' },
  { icono: '🗄️', titulo: 'El destino', texto: 'Contraseñas y selfies, en claro en la memoria del backend.' },
  { icono: '🤖', titulo: 'El tramo a la IA', texto: 'OpenRouter recibe los selfies: un tercero con datos biométricos.' },
  { icono: '📏', titulo: 'Los metadatos', texto: 'IP, horas y tamaños: una foto de cientos de KB se distingue.' },
]

export function LimitesTls({ paso }: { paso: number }) {
  return (
    <Lamina titulo="TLS PROTEGE EL TRAYECTO, NO EL DESTINO" sub="Lo que el canal cifrado no arregla">
      <div className="fila" style={{ gap: 22, height: 470 }}>
        {LIMITES.map((l, i) => (
          <Aparece key={i} paso={paso} retraso={i * 0.12} desde="giro" style={{ flex: 1, perspective: 1200 }}>
            <Tarjeta style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '28px 22px' }}>
              <Medallon icono={l.icono} tam={120} fondo={i === 1 ? 'var(--amarillo)' : 'var(--morado-oscuro)'} />
              <TextoJuego tam={38}>{l.titulo}</TextoJuego>
              <div className="texto" style={{ fontSize: 26 }}>
                {l.texto}
              </div>
            </Tarjeta>
          </Aparece>
        ))}
      </div>
      <Aparece paso={paso} retraso={0.9} style={{ marginTop: 30, textAlign: 'center' }}>
        <TextoJuego tam={40} color="var(--amarillo)">
          La autorización y los tokens → Bloque IV
        </TextoJuego>
      </Aparece>
    </Lamina>
  )
}
