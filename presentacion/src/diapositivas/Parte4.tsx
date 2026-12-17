import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Aparece, Chip, Cod, Lamina, Medallon, Tarjeta, TextoJuego } from '../componentes/Juego'
import { Contador, Terminal } from '../componentes/Efectos'

/* ==========================================================================
   NIVEL 4 · GONZALO: superficie y resiliencia (P3.3) y qué haríamos distinto
   ========================================================================== */

const PERMISOS = [
  ['INTERNET', 'proyecto', 'Hablar con el backend'],
  ['CAMERA', 'proyecto', 'Selfie y fotos; se pide al usarla'],
  ['USE_BIOMETRIC', 'androidx.biometric', 'Desbloquear con la huella'],
  ['USE_FINGERPRINT', 'androidx.biometric', 'Android 9 y anteriores'],
  ['…DYNAMIC_RECEIVER_NOT_EXPORTED…', 'androidx.core', 'Protege receptores dinámicos'],
]

const COMPONENTES: [string, string, string, 'si' | 'dump' | 'no'][] = [
  ['MainActivity', 'proyecto', 'Lanzador y enlaces', 'si'],
  ['ProfileInstallReceiver', 'profileinstaller', 'Protegido por DUMP', 'dump'],
  ['InitializationProvider', 'emoji2 · lifecycle', 'Corre al arrancar', 'no'],
  ['MultiInstanceInvalidationService', 'room', '', 'no'],
  ['MetadataHolderService', 'camera', '', 'no'],
]

function Origen({ o }: { o: string }) {
  const propio = o === 'proyecto'
  return (
    <Chip fondo={propio ? 'var(--amarillo)' : 'var(--lavanda)'} style={{ fontSize: 19, padding: '3px 12px', borderWidth: 3 }}>
      {propio ? '★ nuestro' : o}
    </Chip>
  )
}

function Fila({ nombre, origen, nota, extra, i, paso }: { nombre: string; origen: string; nota: string; extra?: React.ReactNode; i: number; paso: number }) {
  return (
    <Aparece paso={paso} en={1} retraso={i * 0.07} desde="derecha">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '4px 0', borderBottom: '3px dashed rgba(38,26,87,.35)' }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 700, width: 455, flex: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nombre}</span>
        <Origen o={origen} />
        <span className="texto" style={{ fontSize: 21, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {nota}
        </span>
        {extra}
      </div>
    </Aparece>
  )
}

export function Auditor({ paso }: { paso: number }) {
  const huella = 'ea03 0646 47ff abf6 8d45 acbf 65d9 5b73 634c a1c8 7ac6 0b18 a7c7 1976 2f7c 7ecb'
  return (
    <Lamina titulo="LO QUE VE EL AUDITOR" sub="Todo comprobado sobre app-release.apk, no sobre el proyecto: es lo único que tendrá delante">
      <div className="fila" style={{ gap: 30, alignItems: 'stretch', height: 640 }}>
        <Aparece paso={paso} desde="izquierda" style={{ width: 600, flex: 'none' }}>
          <Tarjeta style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Medallon icono="✍️" tam={92} fondo="var(--rojo)" />
              <div>
                <TextoJuego tam={46}>LA FIRMA</TextoJuego>
                <div className="texto peq">RSA 2048 · CN=AI que te pillo, OU=Grupo L</div>
              </div>
            </div>
            <div className="codigo" style={{ fontSize: 25, padding: '14px 22px', color: 'var(--amarillo)', lineHeight: 1.45 }}>
              <div style={{ fontSize: 18, color: 'var(--lavanda-media)', marginBottom: 4 }}>SHA-256 del certificado</div>
              {[0, 1, 2, 3].map((f) => (
                <motion.div key={f} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + f * 0.18 }}>
                  {huella.split(' ').slice(f * 4, f * 4 + 4).join(' ')}
                </motion.div>
              ))}
            </div>
            <div className="texto" style={{ fontSize: 25 }}>
              🗝️ El almacén y su contraseña, <b>fuera de git</b> y de su histórico, con una <b>copia cifrada</b> de reserva.
            </div>
            <div className="texto" style={{ fontSize: 25, color: 'var(--amarillo)', fontWeight: 900 }}>
              ⚠️ Perderlo = no poder volver a actualizar la app.
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto' }}>
              <Chip fondo="var(--verde)" style={{ fontSize: 21 }}>
                sin debuggable
              </Chip>
              <Chip fondo="var(--verde)" style={{ fontSize: 21 }}>
                allowBackup=false
              </Chip>
              <Chip fondo="var(--verde)" style={{ fontSize: 21 }}>
                R8 activo
              </Chip>
            </div>
          </Tarjeta>
        </Aparece>

        <Aparece paso={paso} en={1} desde="derecha" style={{ flex: 1 }}>
          <Tarjeta fondo="var(--morado-oscuro)" style={{ height: '100%', padding: '22px 30px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, whiteSpace: 'nowrap' }}>
              <TextoJuego tam={36}>📜 MANIFIESTO FUSIONADO</TextoJuego>
              <span className="texto peq">revisado entero con aapt2</span>
            </div>
            <div className="texto" style={{ fontWeight: 900, color: 'var(--amarillo)', margin: '10px 0 0', fontSize: 24 }}>
              5 PERMISOS · 2 nuestros
            </div>
            {PERMISOS.map(([n, o, d], i) => (
              <Fila key={n} nombre={n} origen={o} nota={d} i={i} paso={paso} />
            ))}
            <div className="texto" style={{ fontWeight: 900, color: 'var(--amarillo)', margin: '12px 0 0', fontSize: 24 }}>
              5 COMPONENTES · 1 nuestro · 2 exportados
            </div>
            {COMPONENTES.map(([n, o, d, e], i) => (
              <Fila
                key={n}
                nombre={n}
                origen={o}
                nota={d}
                i={i + 5}
                paso={paso}
                extra={
                  <Chip
                    fondo={e === 'si' ? 'var(--rojo)' : e === 'dump' ? 'var(--naranja)' : 'rgba(38,26,87,.5)'}
                    color={e === 'no' ? 'var(--lavanda)' : '#fff'}
                    style={{ fontSize: 18, padding: '3px 12px', borderWidth: 3 }}
                  >
                    {e === 'no' ? 'no exportado' : 'EXPORTADO'}
                  </Chip>
                }
              />
            ))}
          </Tarjeta>
        </Aparece>
      </div>
    </Lamina>
  )
}

/* --------------------------------------------------------------------------
   Fuzzing de los enlaces profundos
   -------------------------------------------------------------------------- */

type Veredicto = 'ok' | 'no' | 'aviso'

const MISION: [string, Veredicto, string][] = [
  ['1', 'ok', 'Abre su misión'],
  ['0', 'no', 'Vuelve atrás sin llamar al servidor'],
  ['-1', 'no', 'Vuelve atrás sin llamar al servidor'],
  ['999999', 'aviso', 'Error genérico: no dice si es ajena'],
  ['../../etc/passwd', 'no', 'No es un entero: ni llega al código'],
  ['99999999999', 'no', 'No cabe en un Int'],
]

const UNIRSE: [string, Veredicto, string][] = [
  ['K7P2QX', 'ok', 'Enseña el grupo; unirse exige «UNIRSE»'],
  ['k7p2qx', 'ok', 'Se pasa a mayúsculas'],
  ['"; DROP--', 'no', 'Ni al campo de texto ni al servidor'],
  ['AAAAAAAA…(67)', 'no', 'Demasiado largo'],
  ['ÑANDÚ1', 'no', 'No es ASCII'],
  ['..', 'no', 'Igual que un código inexistente'],
]

function Prueba({ entrada, v, texto, i, visible }: { entrada: string; v: Veredicto; texto: string; i: number; visible: boolean }) {
  const icono = v === 'ok' ? '✅' : v === 'aviso' ? '⚠️' : '🚫'
  const fondo = v === 'ok' ? 'var(--verde-oscuro)' : v === 'aviso' ? '#9a5a12' : 'var(--rojo-oscuro)'
  return (
    <motion.div
      initial={{ opacity: 0, x: -60 }}
      animate={visible ? { opacity: 1, x: 0 } : { opacity: 0, x: -60 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22, delay: visible ? i * 0.28 : 0 }}
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '7px 0' }}
    >
      <code className="cod" style={{ fontSize: 25, minWidth: 240, textAlign: 'center' }}>
        {entrada}
      </code>
      <span className="flecha" style={{ fontSize: 36 }}>
        ➜
      </span>
      <motion.span
        className="emoji"
        style={{ fontSize: 40 }}
        initial={{ scale: 0 }}
        animate={visible ? { scale: [0, 1.5, 1] } : { scale: 0 }}
        transition={{ delay: visible ? i * 0.28 + 0.3 : 0, duration: 0.35 }}
      >
        {icono}
      </motion.span>
      <span className="texto" style={{ fontSize: 23, background: fondo, padding: '4px 14px', borderRadius: 14, border: '3px solid var(--tinta)', whiteSpace: 'nowrap' }}>
        {texto}
      </span>
    </motion.div>
  )
}

export function Enlaces({ paso }: { paso: number }) {
  return (
    <Lamina titulo="FUZZING DE ENLACES" sub="Las dos únicas puertas desde fuera: lo que entra se valida antes de usarlo">
      <div className="fila" style={{ gap: 30 }}>
        {[
          { ruta: 'aiquetepillo://mision/{id}', regla: 'Un entero positivo', filas: MISION, en: 0 },
          { ruta: 'aiquetepillo://unirse/{codigo}', regla: 'Seis letras o cifras, sin espacios, en mayúsculas', filas: UNIRSE, en: 1 },
        ].map((c) => (
          <Aparece key={c.ruta} paso={paso} en={c.en} desde={c.en ? 'derecha' : 'izquierda'} style={{ flex: 1 }}>
            <Tarjeta style={{ padding: '22px 28px' }}>
              <TextoJuego tam={34} color="var(--amarillo)">
                {c.ruta}
              </TextoJuego>
              <div className="texto peq" style={{ marginBottom: 10 }}>
                Regla: <b>{c.regla}</b>
              </div>
              {c.filas.map(([e, v, t], i) => (
                <Prueba key={e} entrada={e} v={v} texto={t} i={i} visible={paso >= c.en} />
              ))}
            </Tarjeta>
          </Aparece>
        ))}
      </div>
      <Aparece paso={paso} en={2} style={{ marginTop: 26 }}>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
          {[
            '💥 Ninguno cierra la app',
            '🔐 Sin sesión, espera al acceso',
            '1️⃣ Cada enlace, una sola vez',
            '🪟 singleTask: una instancia',
          ].map((t, i) => (
            <motion.div key={t} initial={{ scale: 0 }} animate={{ scale: paso >= 2 ? 1 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 14, delay: i * 0.1 }}>
              <Chip fondo="var(--lavanda-clara)" style={{ fontSize: 26 }}>
                {t}
              </Chip>
            </motion.div>
          ))}
        </div>
      </Aparece>
    </Lamina>
  )
}

/* --------------------------------------------------------------------------
   Las cinco fugas
   -------------------------------------------------------------------------- */

const FUGAS: { icono: string; nombre: string; estado: 'CERRADA' | 'NO APLICA'; texto: React.ReactNode }[] = [
  {
    icono: '📱',
    nombre: 'Pantalla',
    estado: 'CERRADA',
    texto: (
      <>
        <Cod>FLAG_SECURE</Cod> en toda la ventana: recientes en blanco y <Cod>screencap</Cod> sin imagen. Casi todas las pantallas enseñan caras.
      </>
    ),
  },
  {
    icono: '📜',
    nombre: 'Registros',
    estado: 'CERRADA',
    texto: <>La variante de publicación no escribe nada propio… salvo la línea de RESILIENCIA.</>,
  },
  {
    icono: '☁️',
    nombre: 'Copias',
    estado: 'CERRADA',
    texto: (
      <>
        <Cod>allowBackup=false</Cod> y reglas para la nube y la transferencia entre móviles, en los dos formatos.
      </>
    ),
  },
  {
    icono: '📋',
    nombre: 'Portapapeles',
    estado: 'NO APLICA',
    texto: <>Buscamos <Cod>setPrimaryClip</Cod> y compañía: nada, con un control positivo para fiarnos de la búsqueda.</>,
  },
  {
    icono: '🔔',
    nombre: 'Notificaciones',
    estado: 'NO APLICA',
    texto: <>No emite ninguna ni pide <Cod>POST_NOTIFICATIONS</Cod>.</>,
  },
]

export function Fugas({ paso }: { paso: number }) {
  return (
    <Lamina titulo="CINCO FUGAS, CINCO TAPONES" sub="Revisadas todas, aunque sea para declarar que no aplican">
      <div className="fila" style={{ gap: 22, height: 450 }}>
        {FUGAS.map((f, i) => (
          <Aparece key={f.nombre} paso={paso} retraso={i * 0.12} desde="giro" style={{ flex: 1, perspective: 1200 }}>
            <Tarjeta style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 14, padding: '24px 20px' }}>
              <Medallon icono={f.icono} tam={110} fondo={f.estado === 'CERRADA' ? 'var(--amarillo)' : 'var(--lavanda)'} />
              <TextoJuego tam={40}>{f.nombre}</TextoJuego>
              <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: -4 }} transition={{ delay: 0.6 + i * 0.12, type: 'spring', stiffness: 360, damping: 12 }}>
                <Chip fondo={f.estado === 'CERRADA' ? 'var(--verde)' : 'var(--lavanda-clara)'} style={{ fontSize: 22 }}>
                  {f.estado === 'CERRADA' ? '✔ CERRADA' : '— NO APLICA'}
                </Chip>
              </motion.div>
              <div className="texto" style={{ fontSize: 23 }}>
                {f.texto}
              </div>
            </Tarjeta>
          </Aparece>
        ))}
      </div>
      <Aparece paso={paso} en={1} style={{ marginTop: 30 }}>
        <Tarjeta fondo="var(--tinta)" style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '20px 32px' }}>
          <span className="emoji" style={{ fontSize: 72 }}>
            🧩
          </span>
          <div>
            <TextoJuego tam={36}>
              R8: <span className="amarillo">+3800 clases</span>, el código propio renombrado, 7 directivas nuestras de 170
            </TextoJuego>
            <div className="texto" style={{ fontSize: 26, marginTop: 6 }}>
              Ofuscar encarece <b>entender</b>, no <b>encontrar la entrada</b>: la URL del backend, los enlaces y el modelo de datos siguen a la vista.
            </div>
          </div>
        </Tarjeta>
      </Aparece>
    </Lamina>
  )
}

/* --------------------------------------------------------------------------
   Resiliencia: la firma del propio artefacto
   -------------------------------------------------------------------------- */

const ELUSION = [
  { orden: 'apktool d app-release.apk -o app' },
  { orden: 'grep -rl ea03064647ff app/smali*', salida: ['app/smali/es/uma/aiquetepillo/MainActivity.smali'] },
  { orden: "sed -i 's/ea030646…7ecb/5c1f0e92…d04a/' app/smali/…/MainActivity.smali" },
  { orden: 'apktool b app -o mod.apk && apksigner sign --ks otra.jks mod.apk' },
  {
    orden: 'adb install mod.apk && adb logcat -s RESILIENCIA',
    salida: ['W RESILIENCIA: Firma correcta'],
    pie: <Chip fondo="var(--rojo)" color="#fff">🤡 Engañada</Chip>,
  },
]

export function Resiliencia({ paso }: { paso: number }) {
  const [n, setN] = useState(paso >= 1 ? ELUSION.length : 0)
  // Si se llega hacia atrás, el cronómetro ya está parado en 9.
  const [cronoDesde] = useState(paso >= 1 ? 9 : 0)
  useEffect(() => {
    if (paso < 1) {
      setN(0)
      return
    }
    if (n >= ELUSION.length) return
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? 300 : 1500)
    return () => clearTimeout(t)
  }, [paso, n])

  return (
    <Lamina titulo="¿Y SI ALGUIEN RE-FIRMA LA APP?" sub="Medida de resiliencia: al arrancar, la app comprueba su propia firma">
      <div className="fila" style={{ gap: 30, alignItems: 'stretch' }}>
        <Aparece paso={paso} desde="izquierda" style={{ width: 660, flex: 'none' }}>
          <Tarjeta style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
            <TextoJuego tam={36}>🚀 AL ARRANCAR</TextoJuego>
            <div className="codigo" style={{ fontSize: 24, padding: '14px 22px', color: '#fff' }}>
              SHA-256(certificado)
              <br />
              <span className="amarillo">== ea03…7ecb ?</span>
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <span className="emoji" style={{ fontSize: 50 }}>
                  ✅
                </span>
                <div className="codigo" style={{ fontSize: 21, padding: '10px 12px', background: 'var(--verde-oscuro)', marginTop: 6 }}>
                  Firma correcta
                </div>
              </div>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <span className="emoji" style={{ fontSize: 50 }}>
                  ⚠️
                </span>
                <div className="codigo" style={{ fontSize: 21, padding: '10px 12px', background: 'var(--rojo-oscuro)', marginTop: 6 }}>
                  FIRMA DISTINTA DE LA ESPERADA
                </div>
              </div>
            </div>
            <div className="texto" style={{ fontSize: 25 }}>
              Contra quien <b>modifica el APK</b> y lo redistribuye: sin nuestra clave, la firma es otra.
            </div>
          </Tarjeta>
        </Aparece>

        <div style={{ flex: 1, position: 'relative' }}>
          <Aparece paso={paso} en={1} desde="derecha">
            <Terminal titulo="Elusión · con las órdenes ya escritas" bloques={ELUSION} visibles={n} tam={22} velocidad={10} style={{ minHeight: 390 }} />
          </Aparece>
          {paso >= 1 && (
            <motion.div
              initial={{ scale: 0, rotate: 30 }}
              animate={{ scale: 1, rotate: 8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 13, delay: 0.3 }}
              style={{
                position: 'absolute',
                right: -26,
                top: -96,
                width: 200,
                height: 200,
                borderRadius: '50%',
                background: 'var(--amarillo)',
                border: '8px solid var(--tinta)',
                boxShadow: '0 12px 0 rgba(38,26,87,.6)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--tinta)',
              }}
            >
              <span className="emoji" style={{ fontSize: 44 }}>
                ⏱️
              </span>
              <span style={{ fontSize: 76, lineHeight: 1 }}>
                <Contador desde={cronoDesde} hasta={9} duracion={7.5} decimales={1} retraso={0.3} />
              </span>
              <span style={{ fontSize: 26 }}>segundos</span>
            </motion.div>
          )}
        </div>
      </div>
      <Aparece paso={paso} en={2} desde="golpe" style={{ marginTop: 22 }}>
        <Tarjeta fondo="var(--rojo-oscuro)" style={{ display: 'flex', alignItems: 'center', gap: 30, padding: '16px 32px' }}>
          <TextoJuego tam={50} color="var(--amarillo)" style={{ whiteSpace: 'nowrap' }}>
            DETECTA, NO IMPIDE
          </TextoJuego>
          <div className="texto" style={{ fontSize: 25 }}>
            A mano y desde cero, con jadx, apktool y apksigner: <b>unos 10 minutos</b>. No reacciona <b>por decisión</b>: cerrar la app es lo
            más fácil de parchear, y avisar al servidor exige fiarse de un cliente modificado.
          </div>
        </Tarjeta>
      </Aparece>
    </Lamina>
  )
}

/* --------------------------------------------------------------------------
   Qué haríamos distinto
   -------------------------------------------------------------------------- */

const DISTINTO = [
  { icono: '🎲', titulo: 'Tokens de verdad desde el día 1', texto: 'Aleatorios, con caducidad y revocación. base64(usuario:hora) se adivina, y cifrar el fichero no lo arregla.' },
  { icono: '🧾', titulo: 'Autorización en el servidor', texto: 'Comprobar de quién es cada misión y limitar los intentos de acceso y de códigos.' },
  { icono: '🗃️', titulo: 'Cifrar también Room', texto: 'SQLCipher con una clave del Keystore… o no guardar copia local de las misiones.' },
  { icono: '🌐', titulo: 'Dominio y certificado público', texto: 'Fuera la CA del laboratorio del APK, y la rotación del pin automatizada y vigilada.' },
  { icono: '🛡️', titulo: 'Una resiliencia que reaccione', texto: 'Atestación verificada por el servidor (Play Integrity) en lugar de una línea de log.' },
  { icono: '🏗️', titulo: 'Seguro desde el diseño', texto: 'El Bloque II fue inseguro a propósito: arreglarlo pieza a pieza cuesta más que hacerlo bien desde el principio.' },
]

export function Distinto({ paso }: { paso: number }) {
  return (
    <Lamina titulo="SI EMPEZÁRAMOS DE NUEVO…" sub="Lo que haríamos distinto">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoFlow: 'column', gridTemplateRows: 'repeat(3, 1fr)', gap: 22, height: 640 }}>
        {DISTINTO.map((d, i) => (
          <Aparece key={i} paso={paso} en={i < 3 ? 0 : 1} retraso={(i % 3) * 0.14} desde={i < 3 ? 'izquierda' : 'derecha'}>
            <Tarjeta fina style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 24, padding: '16px 26px' }}>
              <Medallon icono={d.icono} tam={100} fondo={['var(--amarillo)', 'var(--verde)', 'var(--naranja)', 'var(--lavanda)', 'var(--rojo)', 'var(--lavanda-clara)'][i]} />
              <div>
                <TextoJuego tam={38}>{d.titulo}</TextoJuego>
                <div className="texto" style={{ fontSize: 25, marginTop: 4 }}>
                  {d.texto}
                </div>
              </div>
            </Tarjeta>
          </Aparece>
        ))}
      </div>
    </Lamina>
  )
}
