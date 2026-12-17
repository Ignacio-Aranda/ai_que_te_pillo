import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Aparece, Aviso, Chip, Cod, Lamina, Medallon, Tarjeta, TextoJuego } from '../componentes/Juego'
import { Revuelto, Terminal } from '../componentes/Efectos'

/* ==========================================================================
   NIVEL 2 · ALE: datos en reposo (P3.1) y riesgos asumidos
   ========================================================================== */

function Sello({ texto, fondo }: { texto: string; fondo: string }) {
  return (
    <motion.span
      key={texto}
      initial={{ scale: 2.2, opacity: 0, rotate: -14 }}
      animate={{ scale: 1, opacity: 1, rotate: -6 }}
      transition={{ type: 'spring', stiffness: 360, damping: 15 }}
      style={{ display: 'inline-block' }}
    >
      <Chip fondo={fondo} color="#fff" style={{ fontSize: 26 }}>
        <TextoJuego tam={26}>{texto}</TextoJuego>
      </Chip>
    </motion.span>
  )
}

const ANTES = [
  '<string name="token">YW5hOjE3OTQ4MTczMjU=</string>',
  '<string name="usuario">ana</string>',
  '<string name="nombre">Ana</string>',
]
const DESPUES = ['<string name="datos">', '  2Zg6ZRXCi00YiM9J:q47fPFB3Xk9w…', '</string>']

const TUBERIA = [
  ['📷', 'Cámara'],
  ['🧠', 'Memoria'],
  ['🔄', 'Girar · 1280 px · JPEG sin metadatos'],
  ['🔒', 'Cifrar'],
  ['💾', 'Disco'],
]

export function QueSeCifra({ paso }: { paso: number }) {
  const cifrado = paso >= 1
  return (
    <Lamina titulo="¿QUÉ SE CIFRA?" sub="La sesión y todas las fotos, con AES-256-GCM">
      <div className="fila" style={{ alignItems: 'stretch', height: 450 }}>
        <Aparece paso={paso} desde="izquierda" style={{ flex: 1 }}>
          <Tarjeta style={{ height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'space-between' }}>
              <TextoJuego tam={46}>🎟️ LA SESIÓN</TextoJuego>
              <AnimatePresence mode="wait">
                {cifrado ? <Sello key="s" texto="CIFRADA" fondo="var(--verde-oscuro)" /> : <Sello key="n" texto="EN CLARO" fondo="var(--rojo)" />}
              </AnimatePresence>
            </div>
            <div className="texto peq" style={{ margin: '4px 0 14px' }}>
              <Cod>shared_prefs/sesion.xml</Cod>
            </div>
            <div className="codigo" style={{ padding: '18px 0', fontSize: 26 }}>
              {ANTES.map((l, i) => (
                <div key={i} className="codigo-linea" style={{ color: cifrado ? (i === 1 ? 'var(--amarillo)' : '#b7a8ff') : '#ffb4b6' }}>
                  <Revuelto de={l} a={DESPUES[i]} activo={cifrado} duracion={1.2} />
                </div>
              ))}
            </div>
            <AnimatePresence>
              {cifrado && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 1.1 }}
                  className="texto peq"
                  style={{ marginTop: 16 }}
                >
                  <span className="amarillo">nonce</span> <b>:</b> <span className="verde">texto cifrado + etiqueta</span>, en un único campo:
                  cada uso de la clave pide la huella, y <b>tres campos serían tres huellas</b>.
                </motion.div>
              )}
            </AnimatePresence>
          </Tarjeta>
        </Aparece>

        <Aparece paso={paso} en={2} desde="derecha" style={{ flex: 1 }}>
          <Tarjeta style={{ height: '100%' }}>
            <TextoJuego tam={46}>🤳 LAS FOTOS</TextoJuego>
            <div className="texto peq" style={{ margin: '4px 0 22px' }}>
              <Cod>cache/fotos/selfie.cifrada</Cod> <Cod>mision_7.cifrada</Cod>
            </div>
            <div style={{ position: 'relative', paddingTop: 44 }}>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                }}
                className="texto peq"
              >
                <span className="amarillo" style={{ fontSize: 22, fontWeight: 900 }}>
                  la etiqueta firma también el nombre ↓
                </span>
              </div>
              <div style={{ display: 'flex', height: 84, border: '5px solid var(--tinta)', borderRadius: 22, overflow: 'hidden' }}>
                {[
                  ['nonce · 12 B', 'var(--amarillo)', '22%'],
                  ['texto cifrado (JPEG)', 'var(--morado-claro)', '54%'],
                  ['etiqueta · 16 B', 'var(--verde)', '24%'],
                ].map(([t, c, w], i) => (
                  <motion.div
                    key={t}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: paso >= 2 ? 1 : 0 }}
                    transition={{ delay: 0.3 + i * 0.25, duration: 0.45 }}
                    style={{
                      width: w,
                      background: c,
                      transformOrigin: 'left',
                      display: 'grid',
                      placeItems: 'center',
                      borderLeft: i ? '4px solid var(--tinta)' : undefined,
                      color: 'var(--tinta)',
                      fontSize: 24,
                    }}
                  >
                    {t}
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="texto peq" style={{ marginTop: 20 }}>
              El nombre del fichero va como <b>dato asociado</b> de GCM: no se cifra, pero lo cubre la etiqueta.
              <br />
              <span className="amarillo">¿Cambiar una foto por otra renombrando? La etiqueta no cuadra.</span>
            </div>
          </Tarjeta>
        </Aparece>
      </div>

      <Aparece paso={paso} en={3} style={{ marginTop: 34 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
          {TUBERIA.map(([e, t], i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {i > 0 && (
                <motion.span
                  className="flecha"
                  animate={{ x: [0, 8, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                >
                  ➜
                </motion.span>
              )}
              <Tarjeta
                fina
                fondo={i === 3 ? 'var(--verde-oscuro)' : i === 4 ? 'var(--tinta)' : 'var(--morado-oscuro)'}
                style={{ padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 12 }}
              >
                <span className="emoji" style={{ fontSize: 42 }}>
                  {e}
                </span>
                <TextoJuego tam={i === 2 ? 26 : 32}>{t}</TextoJuego>
              </Tarjeta>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <TextoJuego tam={36} color="var(--amarillo)">
            Las fotos nunca tocan el disco en claro
          </TextoJuego>
        </div>
      </Aparece>
    </Lamina>
  )
}

function Regla({ icono, children }: { icono: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
      <span className="emoji" style={{ fontSize: 38, lineHeight: 1.1 }}>
        {icono}
      </span>
      <div className="texto" style={{ fontSize: 27 }}>
        {children}
      </div>
    </div>
  )
}

function Caja() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div
        style={{
          position: 'relative',
          width: 230,
          height: 230,
          borderRadius: '50%',
          border: '8px solid var(--tinta)',
          background: 'radial-gradient(circle at 40% 35%, #b9aef5, var(--morado-oscuro))',
          boxShadow: '0 12px 0 rgba(38,26,87,.6)',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <div style={{ position: 'absolute', inset: 22, borderRadius: '50%', border: '5px dashed rgba(38,26,87,.55)' }} />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
          style={{ position: 'relative', width: 120, height: 120 }}
        >
          {[0, 60, 120].map((a) => (
            <span
              key={a}
              style={{
                position: 'absolute',
                left: 52,
                top: 0,
                width: 16,
                height: 120,
                borderRadius: 8,
                background: 'var(--amarillo)',
                border: '4px solid var(--tinta)',
                transform: `rotate(${a}deg)`,
              }}
            />
          ))}
          <span
            style={{
              position: 'absolute',
              left: 34,
              top: 34,
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'var(--naranja)',
              border: '5px solid var(--tinta)',
            }}
          />
        </motion.div>
      </div>
      <TextoJuego tam={34}>ANDROID KEYSTORE</TextoJuego>
    </div>
  )
}

export function DosClaves({ paso }: { paso: number }) {
  return (
    <Lamina titulo="DOS CLAVES, DOS REGLAS" sub="Las dos las genera el Android Keystore: AES-256 en modo GCM con etiqueta de 128 bits">
      <div className="fila" style={{ alignItems: 'stretch', gap: 30, height: 500 }}>
        <Aparece paso={paso} desde="izquierda" style={{ flex: 1 }}>
          <Tarjeta style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Medallon icono="🔑" tam={92} />
              <div>
                <TextoJuego tam={48}>clave_datos</TextoJuego>
                <div className="texto peq amarillo" style={{ fontWeight: 900 }}>
                  LA SESIÓN
                </div>
              </div>
            </div>
            <Regla icono="👆">
              <b>Huella en cada uso</b>, sin ventana de validez
            </Regla>
            <Regla icono="🆕">
              Se <b>invalida</b> si se registra una huella nueva
            </Regla>
            <Regla icono="⚙️">
              Lo impone <b>keystore2</b>, no la app: sin autenticación, <Cod>KEY_USER_NOT_AUTHENTICATED</Cod>
            </Regla>
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, fontSize: 28 }}>
              <Cod>setUserAuthenticationRequired(true)</Cod>
              <Cod>setInvalidatedByBiometricEnrollment(true)</Cod>
            </div>
          </Tarjeta>
        </Aparece>

        <div style={{ width: 330, display: 'grid', placeItems: 'center', position: 'relative' }}>
          <Aparece paso={paso} desde="zoom">
            <Caja />
          </Aparece>
          {[0, 1].map((i) => (
            <motion.span
              key={i}
              className="emoji"
              style={{ position: 'absolute', top: 120, left: 140, fontSize: 64 }}
              initial={{ x: i ? 520 : -520, opacity: 0, rotate: i ? 40 : -40 }}
              animate={paso >= i ? { x: 0, opacity: [0, 1, 1, 0], rotate: 0, scale: [1, 1.2, 0.4] } : {}}
              transition={{ duration: 1.2, delay: 0.4 }}
            >
              {i ? '🗝️' : '🔑'}
            </motion.span>
          ))}
        </div>

        <Aparece paso={paso} en={1} desde="derecha" style={{ flex: 1 }}>
          <Tarjeta style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Medallon icono="🗝️" tam={92} fondo="var(--naranja)" />
              <div>
                <TextoJuego tam={48}>clave_fotos</TextoJuego>
                <div className="texto peq amarillo" style={{ fontWeight: 900 }}>
                  LAS FOTOS
                </div>
              </div>
            </div>
            <Regla icono="🔓">
              Solo con el <b>móvil desbloqueado</b> (Android 9+)
            </Regla>
            <Regla icono="🔁">
              <b>Sin huella por uso</b>: avatares, miniaturas y envíos se leen sin parar, y una partida dura horas
            </Regla>
            <Regla icono="🏷️">El nombre del fichero, firmado como dato asociado</Regla>
            <div style={{ marginTop: 'auto', fontSize: 28 }}>
              <Cod>setUnlockedDeviceRequired(true)</Cod>
            </div>
          </Tarjeta>
        </Aparece>
      </div>
      <Aparece paso={paso} en={2} desde="golpe" style={{ marginTop: 30 }}>
        <Aviso fondo="var(--naranja)" style={{ color: 'var(--tinta)', fontSize: 30 }}>
          ¿Huella nueva o sin bloqueo de pantalla? → se borran sesión, misiones y fotos, y vuelta al acceso.{' '}
          <b>Preferimos eso a funcionar sin cifrar.</b>
        </Aviso>
      </Aparece>
    </Lamina>
  )
}

function Huella() {
  const arcos = [18, 30, 42, 54, 66, 78]
  return (
    <div style={{ position: 'relative', width: 150, height: 150, borderRadius: '50%', overflow: 'hidden', background: 'var(--tinta)', border: '6px solid var(--tinta)' }}>
      <svg viewBox="0 0 180 180" width="100%" height="100%">
        {arcos.map((r, i) => (
          <path
            key={r}
            d={`M ${90 - r} ${100 + (i % 2) * 6} A ${r} ${r * 1.15} 0 0 1 ${90 + r} ${100 - (i % 3) * 4}`}
            fill="none"
            stroke="var(--lavanda)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={i % 2 ? '60 14' : '200 0'}
          />
        ))}
        <path d="M 90 100 L 90 150" stroke="var(--lavanda)" strokeWidth="7" strokeLinecap="round" />
      </svg>
      <motion.div
        animate={{ top: ['8%', '86%', '8%'] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: 8,
          background: 'var(--verde)',
          boxShadow: '0 0 24px 8px rgba(107,216,90,.7)',
        }}
      />
    </div>
  )
}

function Nodo({ icono, titulo, sub, color = 'var(--morado-oscuro)', ancho = 300 }: { icono: ReactNode; titulo: string; sub?: ReactNode; color?: string; ancho?: number }) {
  return (
    <Tarjeta fina fondo={color} style={{ width: ancho, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 8, padding: '18px 16px' }}>
      {typeof icono === 'string' ? (
        <span className="emoji" style={{ fontSize: 66, lineHeight: 1 }}>
          {icono}
        </span>
      ) : (
        icono
      )}
      <TextoJuego tam={30}>{titulo}</TextoJuego>
      {sub && (
        <div className="texto peq" style={{ fontSize: 21 }}>
          {sub}
        </div>
      )}
    </Tarjeta>
  )
}

function Flecha({ retraso = 0, color = 'var(--amarillo)' }: { retraso?: number; color?: string }) {
  return (
    <div style={{ position: 'relative', width: 70, height: 14, borderRadius: 7, background: 'rgba(38,26,87,.5)', flex: 'none' }}>
      <motion.span
        style={{ position: 'absolute', top: -7, width: 28, height: 28, borderRadius: '50%', background: color, border: '4px solid var(--tinta)' }}
        animate={{ left: [-10, 52], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 1, repeat: Infinity, delay: retraso, repeatDelay: 0.6 }}
      />
    </div>
  )
}

export function PantallaNoEsControl({ paso }: { paso: number }) {
  return (
    <Lamina titulo="LA PANTALLA NO ES EL CONTROL" sub="El cifrador va dentro del diálogo de huella: BiometricPrompt + CryptoObject">
      <Aparece paso={paso}>
        <div className="texto" style={{ fontWeight: 900, color: 'var(--verde)', marginBottom: 12, letterSpacing: 2 }}>
          ✅ EL CAMINO NORMAL
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Nodo icono={<Huella />} titulo="Tu huella" ancho={250} />
          <Flecha />
          <Nodo icono="💬" titulo="BiometricPrompt" sub={<>con el <b>Cipher</b> dentro de un CryptoObject</>} />
          <Flecha retraso={0.3} />
          <Nodo icono="⚙️" titulo="keystore2" sub="asocia un token de autenticación a esa operación" />
          <Flecha retraso={0.6} />
          <Nodo icono="🔓" titulo="Cipher habilitado" sub="el que devuelve el diálogo" color="var(--verde-oscuro)" ancho={270} />
          <Flecha retraso={0.9} />
          <Nodo icono="🎟️" titulo="Sesión" sub="descifrada en memoria" ancho={220} />
        </div>
      </Aparece>

      <Aparece paso={paso} en={1} style={{ marginTop: 34 }}>
        <div className="texto" style={{ fontWeight: 900, color: '#ff9da0', marginBottom: 12, letterSpacing: 2 }}>
          🦹 ¿Y SI PARCHEO LA APP PARA SALTARME LA PANTALLA?
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Nodo icono="🩹" titulo="App parcheada" sub="sin diálogo de huella" color="var(--rojo-oscuro)" ancho={300} />
          <Flecha color="var(--rojo)" />
          <Nodo icono="🔒" titulo="Cipher sin token" sub="nadie se ha autenticado" color="var(--rojo-oscuro)" ancho={300} />
          <Flecha color="var(--rojo)" retraso={0.3} />
          <motion.div
            animate={paso >= 1 ? { x: [0, -10, 10, -6, 6, 0] } : {}}
            transition={{ delay: 0.9, duration: 0.5 }}
            style={{ flex: 1 }}
          >
            <Aviso style={{ textAlign: 'left', fontSize: 28 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 26 }}>KEY_USER_NOT_AUTHENTICATED</span>
              <br />
              Sin un token del almacén no hay cifrador con el que descifrar: <b>quien decide es el Keystore, no la pantalla.</b>
            </Aviso>
          </motion.div>
        </div>
      </Aparece>
    </Lamina>
  )
}

export function Comprobacion({ paso }: { paso: number }) {
  return (
    <Lamina titulo="LO COMPROBAMOS" sub="Sobre la versión entregada, en un emulador con Android 17, con la cuenta ana">
      <Terminal
        titulo="adb · emulador Android 17 · variante de depuración (la única que admite run-as)"
        visibles={paso + 1}
        tam={26}
        bloques={[
          {
            orden: 'adb shell run-as es.uma.aiquetepillo cat shared_prefs/sesion.xml',
            salida: ['<string name="datos">2Zg6ZRXCi00YiM9J:q47fPFB3…</string>'],
            pie: <Chip fondo="var(--verde)">✅ Ni token, ni usuario, ni nombre en claro</Chip>,
          },
          {
            orden: 'sqlite3 aiquetepillo.db "SELECT * FROM misiones"',
            salida: ['1|Pilla a Luis bebiendo agua|Haz una foto a Luis con un vaso de agua en la mano.|1|2026-11-04|ana'],
            pie: <Chip fondo="var(--naranja)">⚠️ En claro: es un riesgo asumido (ahora vamos)</Chip>,
          },
          {
            orden: 'adb logcat',
            salida: ['POST login -> 200', 'GET grupos -> 200', 'GET misiones -> 200'],
            pie: <Chip fondo="var(--verde)">✅ Sin contraseña, token ni Authorization · en publicación, ni siquiera esto</Chip>,
          },
        ]}
      />
    </Lamina>
  )
}

const RIESGOS = [
  {
    icono: '🗃️',
    titulo: 'Misiones en claro',
    porque: 'Son una copia de lo que ya está en el servidor. Cifrarlas pide SQLCipher y otra clave con ventana.',
    coste: 'Se ve a quién tienes que pillar',
  },
  {
    icono: '🖼️',
    titulo: 'Fotos sin huella por uso',
    porque: 'Pedir la huella en cada avatar haría el juego injugable.',
    coste: 'Código con la identidad de la app y el móvil desbloqueado',
  },
  {
    icono: '🧠',
    titulo: 'Token en memoria',
    porque: 'Tiene que existir descifrado para hablar con el servidor.',
    coste: 'Root con la sesión abierta lo lee',
  },
  {
    icono: '🎲',
    titulo: 'Token predecible',
    porque: '',
    coste: 'Se arregla en el servidor → Bloque IV',
  },
  {
    icono: '🏛️',
    titulo: 'CA del laboratorio en el APK',
    porque: 'Sin ella, el artefacto que se audita no conecta. El anclaje sigue activo.',
    coste: 'En producción desaparece',
  },
  {
    icono: '🗝️',
    titulo: 'Claves ancladas, al auditor',
    porque: 'Tiene que desplegar un backend que la app acepte, y probar la reserva.',
    coste: 'Puede suplantarlo en su red',
  },
  {
    icono: '🐞',
    titulo: 'Depuración interceptable',
    porque: 'Confía en el almacén del usuario para ver nuestro tráfico.',
    coste: 'No es la que se entrega',
  },
  {
    icono: '⏳',
    titulo: 'Sesión abierta con el proceso',
    porque: 'Una sola sesión por proceso: no se parte cuando el sistema recrea la actividad.',
    coste: 'Un enlace no vuelve a pedir la huella',
  },
]

export function Riesgos({ paso }: { paso: number }) {
  return (
    <Lamina titulo="RIESGOS QUE ACEPTAMOS" sub="Lo que no protegemos, por qué, y lo que cuesta">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22 }}>
        {RIESGOS.map((r, i) => (
          <Aparece key={i} paso={paso} en={i < 4 ? 0 : 1} retraso={(i % 4) * 0.1} desde="giro" style={{ perspective: 1200 }}>
            <Tarjeta fina style={{ height: 292, display: 'flex', flexDirection: 'column', gap: 8, padding: '18px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <Medallon icono={r.icono} tam={66} fondo={i < 4 ? 'var(--morado-oscuro)' : 'var(--tinta)'} />
                <TextoJuego tam={31}>{r.titulo}</TextoJuego>
              </div>
              {r.porque ? (
                <div className="texto" style={{ fontSize: 23 }}>
                  {r.porque}
                </div>
              ) : (
                <div>
                  <div className="texto" style={{ fontSize: 23 }}>
                    El token es <b>base64(usuario:segundo)</b>:
                  </div>
                  <div className="codigo" style={{ fontSize: 24, padding: '8px 0', borderRadius: 18, borderWidth: 4, marginTop: 6 }}>
                    <div className="codigo-linea" style={{ color: 'var(--amarillo)', padding: '0 14px' }}>
                      <Revuelto de="YW5hOjE3OTQ4MTczMjU=" a="ana:1794817325" activo alMontar retraso={1.6} duracion={1.1} />
                    </div>
                  </div>
                </div>
              )}
              <div className="texto" style={{ marginTop: 'auto', fontSize: 21, color: 'var(--amarillo)', fontWeight: 900 }}>
                ⚠️ {r.coste}
              </div>
            </Tarjeta>
          </Aparece>
        ))}
      </div>
      <Aparece paso={paso} en={1} retraso={0.5} style={{ marginTop: 20, textAlign: 'center' }}>
        <div className="texto" style={{ fontSize: 27 }}>
          🧾 Y en el servidor: misiones ajenas por id, códigos e intentos sin límite → <b className="amarillo">Bloque IV</b>
        </div>
      </Aparece>
    </Lamina>
  )
}
