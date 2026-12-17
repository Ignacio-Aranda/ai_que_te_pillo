import type { ComponentType } from 'react'
import { Final, Nivel, Portada } from './diapositivas/Especiales'
import { Activos, Adversarios, Juego } from './diapositivas/Parte1'
import { Comprobacion, DosClaves, PantallaNoEsControl, QueSeCifra, Riesgos } from './diapositivas/Parte2'
import { Ataque, LimitesTls, PoliticaRed, Rotacion } from './diapositivas/Parte3'
import { Auditor, Distinto, Enlaces, Fugas, Resiliencia } from './diapositivas/Parte4'

/* ==========================================================================
   EL MAZO
   Cada diapositiva dice a qué parte pertenece, cuántos pasos tiene (cada
   pulsación de → revela uno) y qué contar en ella. Las notas son un guion
   orientativo, con el tiempo previsto entre corchetes.
   ========================================================================== */

export interface PropsDiapo {
  paso: number
  alEmpezar?: () => void
}

export interface Diapositiva {
  titulo: string
  parte: number
  pasos: number
  /** Sin marcadores ni pestañas: portada, pantallas de nivel y cierre. */
  limpia?: boolean
  segundos: number
  notas: string
  Componente: ComponentType<PropsDiapo>
}

const nivel = (parte: number) => {
  const C = ({ paso }: PropsDiapo) => <Nivel parte={parte} paso={paso} />
  return C
}

export const DIAPOS: Diapositiva[] = [
  /* ------------------------------ JORGE ------------------------------ */
  {
    titulo: 'Portada',
    parte: 0,
    pasos: 1,
    limpia: true,
    segundos: 15,
    Componente: Portada,
    notas: `[15 s] Buenas tardes. Somos el grupo L y esto es «AI que te pillo».
Vamos a contar cómo protegemos los datos de la app en reposo, en tránsito y en su superficie.
Somos Jorge, Ale, Ignacio y Gonzalo.`,
  },
  {
    titulo: 'Nivel 1 · El juego y sus enemigos',
    parte: 0,
    pasos: 1,
    limpia: true,
    segundos: 5,
    Componente: nivel(0),
    notas: `[5 s] Empiezo yo con el juego y el modelo de amenazas.`,
  },
  {
    titulo: 'El juego',
    parte: 0,
    pasos: 5,
    segundos: 40,
    Componente: Juego,
    notas: `[40 s] Es un juego para grupos de amigos que pasan juntos unos días. Nos tocó «Enlace, mensajería local» y propusimos nuestro propio dominio.
(1) La IA inventa misiones con el contexto del grupo: «pilla a Luis bebiendo agua».
(2) La foto se hace con la cámara de la app, nunca desde la galería.
(3) El backend le pasa al modelo la foto y el selfie de registro de Luis, y decide si vale.
(4) Si vale: 1, 3 o 5 puntos según la dificultad.
(5) La app habla con nuestro backend por HTTPS, y solo el backend habla con la IA: la app no tiene ningún secreto.`,
  },
  {
    titulo: '¿Qué protegemos?',
    parte: 0,
    pasos: 1,
    segundos: 25,
    Componente: Activos,
    notas: `[25 s] Lo más grave son las fotos de personas: el selfie es un dato biométrico, categoría especial del artículo 9 del RGPD, y las fotos de las misiones pueden pillar a alguien en un mal momento.
Después la sesión, que permite jugar en tu nombre; la contraseña; y el contenido de las misiones, que nombra a personas reales.`,
  },
  {
    titulo: 'Seis enemigos',
    parte: 0,
    pasos: 2,
    segundos: 40,
    Componente: Adversarios,
    notas: `[40 s] Partimos de los seis adversarios de la sesión 3.1. Cada etiqueta dice en qué nivel lo combatimos:
- Ladrón oportunista: el móvil pasa de mano en mano en una fiesta → cifrado en reposo (Ale).
- Atacante de red: wifis compartidas → TLS con anclaje (Ignacio).
- App maliciosa, analista con el APK y cadena de suministro → superficie (Gonzalo).
- El jugador tramposo con root aparece en varios sitios, y parte de lo suyo solo se arregla en el servidor.
(→) No descartamos ninguno, y esto es lo que hicimos con cada uno. Te dejo con Ale.`,
  },

  /* ------------------------------- ALE ------------------------------- */
  {
    titulo: 'Nivel 2 · Datos en reposo',
    parte: 1,
    pasos: 1,
    limpia: true,
    segundos: 5,
    Componente: nivel(1),
    notas: `[5 s] Gracias, Jorge. Voy con los datos en reposo, la P3.1, y con los riesgos que aceptamos.`,
  },
  {
    titulo: '¿Qué se cifra?',
    parte: 1,
    pasos: 4,
    segundos: 40,
    Componente: QueSeCifra,
    notas: `[40 s] En el Bloque II la sesión estaba en claro en sesion.xml: token, usuario y nombre.
(→) Ahora es un único campo «datos» con el nonce y el texto cifrado. Uno solo porque cada uso de la clave pide la huella: tres campos serían tres huellas.
(→) Las fotos van cifradas en cache/fotos: nonce de 12 bytes, texto cifrado y etiqueta. El nombre del fichero va como dato asociado: no se puede cambiar una foto por otra renombrando.
(→) Y no tocan nunca el disco en claro: la cámara entrega la imagen en memoria, la giramos, reducimos, quitamos metadatos y ciframos antes de escribir.`,
  },
  {
    titulo: 'Dos claves, dos reglas',
    parte: 1,
    pasos: 3,
    segundos: 35,
    Componente: DosClaves,
    notas: `[35 s] Las dos claves las genera el Android Keystore; la app solo tiene un alias.
- clave_datos (sesión): huella en cada uso, sin ventana, y se invalida si alguien registra una huella nueva. Lo impone keystore2.
(→) - clave_fotos: las fotos se leen sin parar durante horas; pedir la huella en cada avatar sería injugable. Solo funciona con el móvil desbloqueado.
(→) Si se registra una huella nueva o se quita el bloqueo, borramos sesión, misiones y fotos y volvemos al acceso. Preferimos eso a funcionar sin cifrar.`,
  },
  {
    titulo: 'La pantalla no es el control',
    parte: 1,
    pasos: 2,
    segundos: 30,
    Componente: PantallaNoEsControl,
    notas: `[30 s] Un detalle importante: el cifrador va dentro del diálogo de huella, en un CryptoObject. Keystore2 asocia un token de autenticación a esa operación y solo usamos el cifrador que devuelve el diálogo.
(→) Si alguien parchea la app para saltarse la pantalla de desbloqueo, el cifrador no tiene token y el almacén responde KEY_USER_NOT_AUTHENTICATED. Quien decide es el Keystore, no la pantalla.`,
  },
  {
    titulo: 'Lo comprobamos',
    parte: 1,
    pasos: 3,
    segundos: 25,
    Componente: Comprobacion,
    notas: `[25 s] Repetimos las tres comprobaciones sobre la versión entregada:
- run-as sobre sesion.xml: solo el nonce y el texto cifrado.
(→) - La base de datos de misiones se lee en claro: es un riesgo asumido, ahora lo explico.
(→) - logcat: solo verbo, operación y código; ni contraseña, ni token, ni Authorization. Y en la variante de publicación no se escribe ni eso.`,
  },
  {
    titulo: 'Riesgos que aceptamos',
    parte: 1,
    pasos: 2,
    segundos: 45,
    Componente: Riesgos,
    notas: `[45 s] Lo que decidimos no proteger, y por qué:
- Misiones en claro: son una copia de lo que hay en el servidor; cifrarlas exige SQLCipher y otra clave. El coste: se ve a quién tienes que pillar.
- Fotos sin huella por uso, y el token en memoria: hacen falta para jugar.
- Token predecible: es base64 de usuario y segundo (se ve descifrándose). Cifrar el fichero no lo impide; se arregla en el servidor en el Bloque IV.
(→) En el canal: el APK publicado confía en la CA del laboratorio para poder conectar en la auditoría, y el auditor recibe las claves ancladas, así que puede suplantar el backend en su red. La variante de depuración es interceptable, pero no se entrega. Y la sesión sigue abierta mientras vive el proceso.
Te dejo con Ignacio para el tránsito.`,
  },

  /* ----------------------------- IGNACIO ----------------------------- */
  {
    titulo: 'Nivel 3 · Datos en tránsito',
    parte: 2,
    pasos: 1,
    limpia: true,
    segundos: 5,
    Componente: nivel(2),
    notas: `[5 s] Gracias. Voy con los datos en tránsito, la P3.2.`,
  },
  {
    titulo: 'La red, declarada',
    parte: 2,
    pasos: 4,
    segundos: 45,
    Componente: PoliticaRed,
    notas: `[45 s] La política está declarada en network_security_config: la aplica la plataforma antes de abrir la conexión, también a OkHttp.
- Nada en claro, para ningún destino. Quitamos usesCleartextTraffic, que con una política declarada se ignora: era un control aparente.
(→) - Anclas: las del sistema y, solo para el backend, la CA del laboratorio, porque si no el APK auditado no conectaría.
(→) - Anclamos el resumen de la clave pública del certificado en uso y el de uno de reserva, con caducidad el 30 de junio de 2027.
(→) - El almacén del usuario, para inspeccionar con un proxy, solo existe en src/debug; lo comprobamos con aapt2 sobre el APK de publicación.`,
  },
  {
    titulo: '¡Intenta pillarnos!',
    parte: 2,
    pasos: 5,
    segundos: 60,
    Componente: Ataque,
    notas: `[60 s] Lo probamos con mitmproxy en el emulador:
1. Sin proxy, todo funciona por HTTPS.
(→) 2. Con mitmproxy, la variante de publicación falla en el saludo: su autoridad no es un ancla. El proxy no recibe ni una petición. Primera barrera.
(→) 3. Un certificado firmado por nuestra propia CA, pero con otra clave: «Pin verification failed». Ahí actúa el anclaje, la segunda barrera.
(→) 4. Con el certificado de reserva funciona: podemos cambiar de clave en minutos sin publicar nada.
(→) 5. En depuración, el proxy lo lee todo: es la excepción del almacén del usuario. Por eso no es la variante que se entrega.`,
  },
  {
    titulo: 'Rotar sin dejar a nadie fuera',
    parte: 2,
    pasos: 3,
    segundos: 45,
    Componente: Rotacion,
    notas: `[45 s] En producción usaríamos Let's Encrypt anclando la clave pública, y renovando sin cambiarla.
Rotación planificada: 45 días antes emitimos una clave C y publicamos una versión que ancla A, B y C. 7 días de revisión, 30 para llegar al 95 % de usuarios, 8 de margen. Entonces el servidor pasa de A a B.
(→) Si A se compromete, se pasa a B en minutos. Si el cambio sale mal (accesos que caen más de un 20 %, o más del 1 % de saludos abortados), volvemos a la clave anterior en menos de 15 minutos.
(→) Y el pin caduca: si todo falla, nadie se queda fuera para siempre. El certificado es mío; la publicación, de Jorge.`,
  },
  {
    titulo: 'TLS protege el trayecto, no el destino',
    parte: 2,
    pasos: 1,
    segundos: 25,
    Componente: LimitesTls,
    notas: `[25 s] Y lo que el canal no arregla: quien controla el móvil puede quitar el pin; la autorización del servidor sigue siendo débil; los datos están en claro en el servidor; OpenRouter recibe selfies, que son biométricos; y los metadatos delatan cuándo se sube una foto.
La autorización y los tokens van al Bloque IV. Te dejo con Gonzalo.`,
  },

  /* ----------------------------- GONZALO ----------------------------- */
  {
    titulo: 'Nivel 4 · Superficie y resiliencia',
    parte: 3,
    pasos: 1,
    limpia: true,
    segundos: 5,
    Componente: nivel(3),
    notas: `[5 s] Gracias. Cierro con la superficie, la resiliencia y lo que haríamos distinto.`,
  },
  {
    titulo: 'Lo que ve el auditor',
    parte: 3,
    pasos: 2,
    segundos: 35,
    Componente: Auditor,
    notas: `[35 s] Todo lo comprobamos sobre el APK de publicación, que es lo que recibirá el auditor.
Está firmado con una RSA de 2048 bits del grupo. El almacén lo custodia Jorge, con una copia cifrada de Ignacio; perderlo significaría no poder volver a actualizar la app.
(→) Revisamos el manifiesto fusionado entero: de 5 permisos solo 2 son nuestros, y de 5 componentes, 1. Los exportados son MainActivity, por el lanzador y los enlaces, y un receptor de profileinstaller protegido por DUMP.`,
  },
  {
    titulo: 'Fuzzing de enlaces',
    parte: 3,
    pasos: 3,
    segundos: 35,
    Componente: Enlaces,
    notas: `[35 s] Las únicas entradas desde fuera son los dos enlaces profundos.
- mision/{id}: solo enteros positivos. 0, -1, rutas o números que no caben no llegan ni al servidor. Uno que no existe o es ajeno da el mismo error genérico.
(→) - unirse/{codigo}: seis letras o cifras; lo demás ni se copia al campo ni se envía, y unirse exige pulsar el botón.
(→) Ninguna llamada cierra la app; sin sesión, el enlace espera al acceso, y cada enlace se abre una sola vez.`,
  },
  {
    titulo: 'Cinco fugas, cinco tapones',
    parte: 3,
    pasos: 2,
    segundos: 30,
    Componente: Fugas,
    notas: `[30 s] Las cinco fugas: FLAG_SECURE en toda la ventana porque casi todas las pantallas enseñan caras; registros fuera en publicación; copias de seguridad cerradas en los dos formatos; y portapapeles y notificaciones, que no aplican, pero lo comprobamos.
(→) R8 reduce y renombra, pero ofuscar encarece entender, no encontrar la entrada: la URL del backend y el modelo de datos siguen visibles. Por eso no guardamos secretos en la app.`,
  },
  {
    titulo: '¿Y si alguien re-firma la app?',
    parte: 3,
    pasos: 3,
    segundos: 40,
    Componente: Resiliencia,
    notas: `[40 s] Nuestra medida de resiliencia: al arrancar, la app compara el SHA-256 de su certificado de firma con el del grupo. Va contra quien modifica el APK y lo redistribuye.
(→) La eludimos nosotros mismos: el resumen está como cadena, se sustituye, se reconstruye y se firma con otra clave. Con las órdenes escritas, 9 segundos; a mano, unos 10 minutos.
(→) Detecta, pero no impide, y es una decisión: cerrar la app es lo más fácil de parchear, y avisar al servidor obliga a fiarse de un cliente modificado.`,
  },
  {
    titulo: 'Si empezáramos de nuevo…',
    parte: 3,
    pasos: 2,
    segundos: 35,
    Componente: Distinto,
    notas: `[35 s] Lo que haríamos distinto:
- Tokens aleatorios, con caducidad y revocación, desde el primer día.
- Autorización real en el servidor y límite de intentos.
- Cifrar también la base de datos, o no guardar copia.
(→) - Un dominio con certificado público, sin la CA del laboratorio dentro del APK.
- Una resiliencia que reaccione con atestación verificada en el servidor.
- Y, sobre todo, diseñar seguro desde el principio: arreglar pieza a pieza cuesta más.
(Ajustad esta lista a lo que de verdad pensáis: es la diapositiva más personal.)`,
  },
  {
    titulo: '¡Misión cumplida!',
    parte: 3,
    pasos: 1,
    limpia: true,
    segundos: 10,
    Componente: Final,
    notas: `[10 s] Eso es todo. Muchas gracias. ¿Preguntas?`,
  },
]

export const TOTAL_SEGUNDOS = DIAPOS.reduce((s, d) => s + d.segundos, 0)
