# AI que te pillo

Proyecto de grupo de la asignatura Seguridad en Entornos Móviles (Universidad de Málaga, curso 2026/27).

## Equipo

**Grupo L**

- José Ignacio Aranda Gómez-Guillamón
- Jorge Varea Durán
- Alejandro Galán Rita
- Gonzalo Ramos Tarifa

**Dominio asignado (P2.1, sección 5.1):** Enlace, mensajería local entre dispositivos. El equipo definió en su lugar un dominio propio, el juego que se describe a continuación, y lo presentó al profesorado.

## La aplicación

Juego de fiesta para grupos de amigos. Cada jugador recibe misiones generadas por IA del tipo «pilla a Ignacio bebiendo agua», adaptadas al contexto del grupo, y las completa con una foto que una IA valida comparándola con el selfie de registro del objetivo. Los puntos de cada misión van a una clasificación del grupo.

El dato más sensible son las fotos de personas: el selfie de registro es un dato biométrico, y las fotos de las misiones se suben al servidor y se envían a un proveedor de IA externo. El detalle funcional y el plan de trabajo están en [TODO.md](TODO.md).

## Requisitos técnicos mínimos

| Requisito | Cómo se cumple |
|---|---|
| Autenticación de usuarios | Inicio de sesión contra el backend, que devuelve un token de sesión |
| Almacenamiento local de datos sensibles | Sesión (token, usuario y nombre) en `SharedPreferences`, cifrada con una clave del Android Keystore ligada a la huella; selfies y fotos de las misiones cifrados con una segunda clave del Keystore; copia local de las misiones en una base de datos Room |
| Llamada a una API remota | Retrofit contra el backend propio, que a su vez llama al proveedor de IA (OpenRouter) para generar las misiones y comprobar las fotos |
| Permiso peligroso justificado | `CAMERA`, solicitado en tiempo de ejecución, para el selfie de registro y las fotos de las misiones |

## Estado actual

El código parte del proyecto base de las prácticas P2.2 y P2.3, con sus cambios aplicados:

- Inicio de sesión, listado de misiones y pantalla de detalle con Jetpack Compose, navegación con argumentos de ruta y enlace profundo `aiquetepillo://mision/{id}`.
- Persistencia local con Room y sesión en `SharedPreferences`: la sesión se mantiene entre aperturas (si hay una sesión guardada, la aplicación pide la huella para desbloquearla y arranca en la lista) y el cierre de sesión borra también la copia local (P2.2, sección 5.6).
- Registro con selfie: la cuenta nueva exige un selfie hecho en el momento con la cámara frontal de la aplicación. Se sube con el registro y se borra del dispositivo. Las cuentas de ejemplo, que no tienen selfie, pueden hacérselo tocando su propia fila en la lista de miembros del grupo. Los selfies se ven en la cabecera, en la lista de miembros y en la clasificación: cada jugador ve el suyo y los de quienes comparten grupo con él.
- Foto de la misión activa con CameraX dentro de la aplicación: el permiso de cámara se pide en tiempo de ejecución al pulsar «HACER FOTO» (o «HACER SELFIE») y, si se deniega, la aplicación sigue funcionando sin esa función. La foto se guarda cifrada en el directorio privado, se muestra en la misión y se envía al servidor con «ENVIAR FOTO».
- Partida con IA: quien crea el grupo pulsa «EMPEZAR PARTIDA» y el backend pide al modelo `anthropic/claude-haiku-5.5` (OpenRouter) una misión para cada jugador, adaptada al contexto del grupo. Al enviar la foto, el modelo la compara con la misión y con el selfie del objetivo: si la da por buena, suma los puntos (1, 3 o 5 según la dificultad) y genera otra misión; si no, explica por qué. Saltar una misión resta un punto.
- Clasificación de cada grupo por puntos, en la pestaña «Ranking».
- Grupos en la pestaña «Grupo»: crear un grupo con nombre y contexto (el creador entra como miembro), ver sus miembros y su código de invitación de seis caracteres, e invitar compartiendo el código y el enlace `aiquetepillo://unirse/{codigo}` con el selector de Android. Para unirse se escribe el código o se abre el enlace; en los dos casos la aplicación enseña antes el grupo y solo une al pulsar «UNIRSE».
- La ventana está marcada como segura (`FLAG_SECURE`): no aparece en recientes ni admite capturas, porque casi todas las pantallas muestran fotografías del rostro de los jugadores.
- Sesión cifrada (P3.1): al entrar, la aplicación pide la huella para guardar la sesión cifrada con AES-GCM y una clave del Android Keystore que exige autenticación biométrica en cada uso; al abrirla de nuevo, pide la huella para desbloquearla. Si se registra una huella nueva o se retira el bloqueo de pantalla, la sesión guardada se descarta y hay que volver a entrar. Los selfies y las fotos de las misiones se guardan cifrados con AES-GCM y otra clave del Keystore, que no pide la huella en cada uso pero solo funciona con el terminal desbloqueado; la cámara entrega la foto en memoria, así que nunca llega al disco en claro. Si la sesión guardada se descarta, se borran también la copia local de las misiones y las fotos. Los registros ya no incluyen la respuesta de acceso, y la red registra solo el verbo, el nombre de la operación y el código de respuesta, sin la URL. Para probarlo en el emulador hace falta un PIN y una huella registrada (`adb emu finger touch 1` simula el dedo).
- Canal cifrado (P3.2): la aplicación solo habla con el backend por HTTPS. La política de red prohíbe el tráfico en claro, confía solo en las autoridades del sistema y ancla la clave pública del certificado del servidor y la de uno de reserva. Para el dominio del backend confía además en la autoridad del laboratorio, que firma su certificado, también en la variante de publicación, para que el artefacto que se audita pueda conectar. La variante de depuración confía además en el almacén del usuario, para poder inspeccionar el tráfico propio con un proxy.
- Endurecimiento (P3.3): la variante de publicación se firma con la clave del grupo, se reduce y ofusca con R8, cierra la copia en la nube (`allowBackup="false"`) y excluye la sesión y la base de datos de la copia y de la transferencia entre terminales (reglas en los dos formatos) y no escribe registros. Los enlaces profundos validan lo que reciben: el id de misión tiene que ser positivo y el código de invitación seis letras o cifras. Al arrancar comprueba que su firma es la del grupo y lo registra.

El modelo de datos está adaptado al dominio: la aplicación y el backend trabajan con misiones (`Mision`: título, descripción, puntos según la dificultad, fecha, grupo y objetivo) y grupos (`Grupo`, con sus `Miembro` y los puntos de cada uno). Quedan como opcionales la proximidad entre cazador y objetivo y el historial de misiones completadas.

La aplicación fue **deliberadamente insegura** en el Bloque II: guardaba el token y los datos en claro, registraba las peticiones completas en logcat y usaba HTTP sin cifrar. El Bloque III corrige esos puntos uno a uno; tras P3.1 la sesión y las fotos están cifradas y los registros ya no llevan secretos, pero la base de datos sigue en claro; tras P3.2 el tráfico va por HTTPS con anclaje de certificados, y tras P3.3 la variante de publicación está firmada, reducida y sin registros, con la copia en la nube cerrada y la sesión y la base de datos excluidas de la transferencia entre terminales. El detalle está en el [documento de diseño de seguridad](entregable/bloque3/documento_diseno_seguridad.md). No debe usarse fuera del aula ni exponerse a Internet.

## Convenciones del equipo

| Convención | Valor | Justificación |
|---|---|---|
| Nombre de paquete | `es.uma.aiquetepillo` | Android exige al menos un punto en el `applicationId` |
| `minSdk` | 26 (Android 8.0) | El del proyecto base de la asignatura; cubre la práctica totalidad de los dispositivos en uso |
| `targetSdk` | 36 (Android 16) | La versión más reciente con la que la aplicación funciona contra el backend: con 37, la conexión a `10.0.2.2` agota el tiempo de espera, previsiblemente por la protección de red local de Android 17. Se subirá cuando se resuelva ese acceso |
| `compileSdk` | 37 | Lo exigen las versiones actuales de las bibliotecas de AndroidX |
| Ramas | `main` + una rama por funcionalidad, integrada mediante *pull request* | `main` siempre compila y se ejecuta |
| Responsables | Uno por cada requisito técnico mínimo | Ver [Reparto de trabajo](#reparto-de-trabajo) |
| Secretos | Ninguna clave, almacén de claves ni contraseña en el repositorio | La clave del proveedor de IA vive solo en el backend, como variable de entorno |

## Compilar y ejecutar

Requisitos: Android Studio con el SDK de la plataforma 37 y un emulador, y [uv](https://docs.astral.sh/uv/) (o Python 3.10 o posterior con `pip install openrouter==1.3.211`) para el backend.

1. Poner la clave de OpenRouter en `backend/.env`, que está excluido del repositorio:

   ```
   OPENROUTER_API_KEY=sk-or-...
   ```

   Sin este fichero el backend funciona en modo sin IA: misiones de una lista fija y fotos aceptadas sin comprobarlas.

2. Poner en `backend/` el material criptográfico del laboratorio, que tampoco está en el repositorio: `ca.pem`, `cert.pem`, `clave.pem`, `cert_reserva.pem` y `clave_reserva.pem` (y `ca-clave.pem`, que solo hace falta para emitir certificados). Se comparten dentro del grupo, igual que `.env`. Si se generasen con `generar_certificado.sh` sin las claves del grupo, saldrían claves nuevas que no coinciden con las ancladas en la aplicación, y esta no podría conectar (ver [backend/LEEME.md](backend/LEEME.md)).

3. Arrancar el backend en el ordenador, en modo TLS:

   ```bash
   cd backend
   PUERTO=8443 CERT=cert.pem CLAVE=clave.pem uv run servidor.py
   ```

   Escucha en el puerto 8443. Los usuarios de prueba están en [backend/LEEME.md](backend/LEEME.md); también se puede crear una cuenta desde la aplicación.

4. Abrir el proyecto en Android Studio y ejecutarlo en el emulador, o desde la línea de comandos:

   ```bash
   ./gradlew assembleDebug
   adb install -r app/build/outputs/apk/debug/app-debug.apk
   ```

   La variante de publicación (`./gradlew assembleRelease`) se firma con la clave del grupo, que no está en el repositorio: hacen falta `claves-grupo.jks` y `claves.properties` en la raíz del proyecto, que guarda el custodio de la clave (ver el apartado 4.1 del documento de diseño). Sin ellos se construye igualmente, pero sin firmar. Las dos variantes llevan firmas distintas, así que para cambiar de una a otra en el emulador hay que desinstalar antes la que esté.

   Desde la línea de comandos, Gradle necesita saber dónde está el SDK: la variable `ANDROID_HOME` o un fichero `local.properties` con `sdk.dir=...` (Android Studio lo crea solo y está excluido del repositorio).

   Desde el emulador, el backend está en `https://10.0.2.2:8443/`. Para un dispositivo físico haría falta la IP del ordenador en `ClienteRed.BASE_URL` (`ApiServicio.kt`), en el dominio de las dos configuraciones de red (`app/src/main/res/xml` y `app/src/debug/res/xml`) y en el certificado del backend, que se vuelve a emitir con `EXTRA=<IP> ./generar_certificado.sh`. El guion conserva las claves, así que el anclaje no cambia.

## Reconocimiento de una aplicación real (P2.1, sección 5.4)

App analizada: **Frunk** (`com.frunk_ignacioaranda`, versionName "Version 3", versionCode 3), una app de minijuegos para grupos (ruleta, dado, moneda, trivial…). Instalada desde Google Play (`installerPackageName=com.android.vending`) en un Pixel 7a. Los APK se sacaron con `adb pull` de las rutas que devuelve `pm path`.

| Qué mirar | Con qué | Observación |
|---|---|---|
| Permisos declarados | `aapt2 dump permissions` | 12 `uses-permission`. Peligrosos: `CAMERA` y `WRITE_EXTERNAL_STORAGE` (este último sin `maxSdkVersion`, pero con `targetSdk` 34 no da nada a partir de Android 11). Normales: `INTERNET`, `ACCESS_NETWORK_STATE`, `VIBRATE`, `WAKE_LOCK`, `FOREGROUND_SERVICE`. Publicidad: `AD_ID` y `ACCESS_ADSERVICES_AD_ID`/`_ATTRIBUTION`/`_TOPICS`, que añade el SDK de Google Mobile Ads al fusionar manifiestos. El último es `com.frunk_ignacioaranda.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, que la app declara y usa ella misma (lo genera AndroidX para los receptores dinámicos). |
| Componentes exportados | `apktool` + lectura del manifiesto | 43 componentes (24 actividades, 8 servicios, 8 receptores, 3 proveedores); solo 3 exportados: `ActividadHome` (la del lanzador, `MAIN`/`LAUNCHER`), `SystemJobService` de WorkManager (protegido con `BIND_JOB_SERVICE`) y `DiagnosticsReceiver` de WorkManager (protegido con `DUMP`). Ninguno queda abierto a otras apps salvo la actividad de inicio. Los 3 proveedores (Firebase, Mobile Ads, AndroidX Startup) son `exported="false"`. Otros datos del manifiesto: `allowBackup="true"` con reglas de copia vacías (se copia todo), no es `debuggable` y no declara `networkSecurityConfig`. |
| Esquemas de firma | `apksigner verify --print-certs` | Firma v2 y v3; v1 (JAR), v3.1 y v4 no. Un firmante, RSA 4096, certificado `CN=Android, OU=Android, O=Google Inc.`: es la clave de Play App Signing, así que Google firma la app, no el desarrollador. SHA-256 del certificado: `8141a9d0…e6c64397`. Lleva también *Source Stamp* de Google Play. |
| `minSdk` y `targetSdk` | `aapt2 dump badging` | `minSdk` 26 (Android 8.0), `targetSdk` 34 (Android 14), `compileSdk` 34. |
| Número de piezas instaladas | `adb shell pm path` | 5 piezas, porque se instaló como App Bundle desde Play: `base.apk` (25 MB, con 3 `classes*.dex`) y 4 *splits* de configuración: `split_config.arm64_v8a.apk` (ABI), `split_config.xxhdpi.apk` (densidad), `split_config.en.apk` y `split_config.es.apk` (idiomas). |

**¿Pide algún permiso que no sabríamos justificar a partir de lo que hace?** Sí. Frunk es un juego de minijuegos para grupos con una pantalla de cámara (`ActividadCamara`) y música de fondo (`MusicService`), así que `CAMERA`, `INTERNET`, `VIBRATE` y `WAKE_LOCK` se entienden. No se justifican por la función:

- `WRITE_EXTERNAL_STORAGE`: con `targetSdk` 34 no concede nada desde Android 11, y en Android 8 a 10 daría escritura sobre todo el almacenamiento compartido. Al no llevar `maxSdkVersion` parece un resto de una versión antigua.
- `AD_ID` y los tres `ACCESS_ADSERVICES_*`: sirven para publicidad y atribución, no para jugar. No los escribió el desarrollador: los trae el SDK de Google Mobile Ads al fusionar manifiestos.
- `FOREGROUND_SERVICE`: el único servicio propio (`MusicService`) no declara `foregroundServiceType`, que es obligatorio con `targetSdk` 34 para ejecutarse en primer plano, así que el permiso no parece usarse.

**¿Cuántos componentes tiene exportados?** 3 de 43: `ActividadHome`, que es la del lanzador, y dos de WorkManager (`SystemJobService` y `DiagnosticsReceiver`) protegidos con permisos que solo tiene el sistema (`BIND_JOB_SERVICE` y `DUMP`). En la práctica, otra aplicación solo puede abrir la pantalla de inicio.

**Lo que nos llevamos para la nuestra:** revisar el manifiesto fusionado y no solo el que escribimos, porque las bibliotecas añaden permisos y componentes; declarar solo los permisos que se usan, y no dejar `allowBackup="true"` con reglas vacías, que es lo que tiene Frunk y lo que tuvimos nosotros hasta P3.3.

## Inventario de datos sensibles (P2.2, sección 6.2)

Iniciado en P2.2 y actualizado tras P3.1, P3.2 y P3.3, tal como está el código hoy. La última columna recoge los controles aplicados al dato en reposo (P3.1), en tránsito (P3.2) y frente a las copias de seguridad y los registros (P3.3), y lo que queda pendiente.

| Dato | Dónde se guarda hoy | Quién puede leerlo hoy | Cómo se protege |
|---|---|---|---|
| Token de sesión | `shared_prefs/sesion.xml`, cifrado con AES-256-GCM junto al usuario y el nombre en un único campo `datos`; descifrado solo vive en la memoria del proceso mientras la sesión está abierta. Ya no se escribe en logcat. Viaja por HTTPS en la cabecera `Authorization` de cada petición | Descifrar el fichero exige la huella del dueño: la clave está en el Android Keystore y pide autenticación biométrica en cada uso. Pero el token es predecible (Base64 de `usuario:hora`), y quien tenga los ficheros puede reconstruirlo con el usuario de la tabla `misiones` y la fecha de modificación de `sesion.xml`. Con la sesión abierta, quien tenga privilegios totales puede leerlo en la memoria del proceso. En la red, solo con la variante de depuración y una autoridad instalada en el terminal. Sigue siendo válido en el servidor después de cerrar sesión | En reposo (P3.1): cifrado con clave ligada a la huella e invalidada al registrar una huella nueva; protege el fichero frente al ladrón del terminal y al usuario con privilegios mientras la sesión está cerrada. Frente a una aplicación maliciosa protege el aislamiento del sistema, no el cifrado. No protege la memoria del proceso ni la reconstrucción del token. En tránsito (P3.2): TLS con la clave del servidor anclada; protege frente al atacante de red, también si ha conseguido que el terminal confíe en su autoridad, pero no frente a quien controla el dispositivo ni en la variante de depuración. Pendiente: predecibilidad y revocación en el servidor (Bloque IV) |
| Contraseña | No se guarda en el dispositivo. Viaja por HTTPS en el cuerpo de `POST /api/login`; ya no queda en logcat. En el backend está en claro, en memoria | Quien tenga acceso al servidor; en la red, solo con la variante de depuración y una autoridad instalada en el terminal | Registros (P3.1): fuera de logcat, que ya no registra cuerpos; protege frente a quien lea los registros con adb o con privilegios. En reposo no hay nada que proteger. En tránsito (P3.2): TLS con anclaje, igual que el token. No protege frente a quien controle el servidor. Pendiente: almacenamiento con resumen y sal en el servidor (sesión 3.3) |
| Nombre de usuario y nombre visible | Cifrados con el token en `sesion.xml`. El usuario sigue en claro en la columna `propietario` de la tabla `misiones` | El de `sesion.xml`, igual que el token. El de la base de datos, en la variante depurable, cualquiera con adb y `run-as`; en cualquier variante, quien tenga privilegios totales | `sesion.xml` (P3.1): cifrado con la sesión. Base de datos: riesgo asumido en esta versión, igual que las misiones |
| Misiones (título, descripción, puntos, fecha) | `databases/aiquetepillo.db` y sus ficheros `-wal` y `-shm`, sin cifrar. Ya no quedan en logcat. Las descripciones nombran a personas reales («Pilla a Luis…») | En la variante depurable, cualquiera con adb y `run-as`; en cualquier variante, quien tenga privilegios totales. El servidor entrega la misión de otro usuario a quien pida su id | Registros (P3.1): ya no salen los cuerpos. Base de datos: riesgo asumido en esta versión, sin protección frente a quien obtenga los ficheros con `run-as` en la variante depurable ni frente al usuario con privilegios; la copia de seguridad ya no la incluye (P3.3). El patrón para cifrarla es una contraseña aleatoria cifrada con el Keystore y una biblioteca de cifrado transparente. Se borra al cerrar sesión y al descartar una sesión irrecuperable. En tránsito (P3.2): TLS con anclaje. Copia de seguridad (P3.3): excluida. Pendiente: autorización en el servidor (Bloque IV) |
| Selfie de registro | En el dispositivo, `cache/fotos/selfie.cifrada`, cifrado con AES-256-GCM, hasta que se sube con el registro (o desde el grupo, en las cuentas de ejemplo), y después se borra. Viaja en Base64 dentro del JSON de `POST /api/registro` o de `POST /api/selfie`, por HTTPS; ya no queda en logcat. En el backend, en memoria y sin cifrar, y se envía al proveedor de IA en cada comprobación de una foto en la que sea el objetivo. Los selfies de los miembros de los grupos se descargan con `GET /api/usuarios/{usuario}/selfie` y se guardan cifrados en `cache/fotos/selfie_<usuario>.cifrada` hasta el cierre de sesión. Es un dato biométrico, categoría especial del art. 9 del RGPD | Los miembros de los grupos de su dueño; en el dispositivo, solo quien ejecute código como la aplicación con el terminal desbloqueado (en la variante depurable, cualquiera con adb y `run-as`), porque los ficheros copiados no se pueden descifrar fuera de ella; quien tenga acceso al servidor; y un tercero, el proveedor de IA | En reposo (P3.1): AES-256-GCM con una clave del Keystore que exige el terminal desbloqueado; protege frente a quien copie los ficheros y frente al terminal bloqueado. No protege frente a quien ejecute código como la aplicación con el terminal desbloqueado, ni en Android 8, donde la clave no tiene condiciones. Registros (P3.1): ya no salen, tampoco los nombres de usuario de las URL. En tránsito (P3.2): TLS con anclaje; el tamaño de la conexión sigue delatando que se sube o descarga una foto |
| Fotos de las misiones | `cache/fotos/mision_<id>.cifrada` en el directorio privado, cifradas con AES-256-GCM; se borran al conseguir o saltar la misión y al cerrar sesión. Al enviarlas viajan en Base64 por HTTPS; ya no quedan en logcat. El backend no las guarda: las reenvía al proveedor de IA (OpenRouter) para validarlas | En el dispositivo, solo quien ejecute código como la aplicación con el terminal desbloqueado; y un tercero, el proveedor de IA | En reposo (P3.1): igual que los selfies, y la cámara entrega la foto en memoria para que no llegue al disco en claro. Registros (P3.1): ya no salen. En tránsito (P3.2): TLS con anclaje, igual que los selfies |
| Grupos: nombre, contexto, miembros y código de invitación | En el backend, en memoria y en claro. En el dispositivo no se guardan; viajan por HTTPS y ya no quedan en logcat, ni siquiera el código de invitación que va en la URL de `GET /api/invitaciones/{codigo}`. El código va también en el texto que se comparte al invitar | Cualquier miembro del grupo; quien reciba la invitación; y quien adivine un código de 6 caracteres, porque `GET /api/invitaciones/{codigo}` no limita los intentos y responde 404 a los que no existen | Registros (P3.1): ya no salen, tampoco el código de invitación de la URL; protege frente a quien lea los registros. En reposo no se guardan. En tránsito (P3.2): TLS con anclaje. No protege frente a la fuerza bruta contra la API. Pendiente: límite de intentos (Bloque IV) |
| Clave del proveedor de IA | Solo en el backend, en `backend/.env` (excluido del repositorio por `.gitignore`) o en la variable `OPENROUTER_API_KEY`. Nunca en el APK ni en el repositorio | Quien tenga acceso al servidor. Si llegase al APK, cualquiera que lo decompile con jadx y gaste a costa del proyecto | Fuera del dispositivo por diseño; no le afectan P3.1 ni P3.2 |

## Inventario de la superficie expuesta (P2.3, sección 5)

En nuestro manifiesto solo declaramos exportada `MainActivity`, pero el manifiesto fusionado de la variante de depuración exporta cuatro componentes: `MainActivity`, dos actividades que añaden las bibliotecas de Compose y un receptor de AndroidX. Las dos actividades vienen de dependencias `debugImplementation` y desaparecen en la variante de publicación, pero el APK de depuración es el que se instala con `adb` durante el desarrollo; en el Bloque IV se audita la variante de publicación, que no las lleva. Se comprueba con `aapt2 dump xmltree --file AndroidManifest.xml app-debug.apk` o con `adb shell dumpsys package es.uma.aiquetepillo`.

| Vía de entrada | Cómo se invoca hoy | Qué comprueba hoy | Se trata en |
|---|---|---|---|
| `MainActivity` exportada | `adb shell am start -n es.uma.aiquetepillo/.MainActivity`, o cualquier aplicación con un `Intent` explícito | Nada | Sesión 3.4 |
| `androidx.compose.ui.tooling.PreviewActivity` exportada (solo en depuración) | `adb shell am start -n es.uma.aiquetepillo/androidx.compose.ui.tooling.PreviewActivity`, o cualquier aplicación con un `Intent` explícito | Nada: está exportada sin permiso. La añade `ui-tooling` y dibuja el *composable* cuyo nombre recibe en el `Intent`, sin pasar por la navegación de la app | Sesión 3.4 |
| `androidx.activity.ComponentActivity` exportada (solo en depuración) | `adb shell am start -n es.uma.aiquetepillo/androidx.activity.ComponentActivity`, o cualquier aplicación con un `Intent` explícito | Nada: está exportada sin permiso. La añade `ui-test-manifest` para las pruebas de Compose y abre una actividad vacía | Sesión 3.4 |
| `androidx.profileinstaller.ProfileInstallReceiver` exportado (depuración y publicación) | Un *broadcast* dirigido al receptor | Exige `android.permission.DUMP`, que solo tienen el sistema y `adb shell`; ninguna otra aplicación puede invocarlo | Sesión 3.4 |
| Enlace profundo `aiquetepillo://mision/{id}` | `adb shell am start -a android.intent.action.VIEW -d "aiquetepillo://mision/3" es.uma.aiquetepillo`, o un enlace en un mensaje, una web u otra app | Sin sesión iniciada, el enlace espera a que se entre; si hay una sesión guardada, primero hay que desbloquearla con la huella. Se abre una sola vez. Desde P3.3 descarta lo que no sea un entero positivo y vuelve a la pantalla anterior; un id positivo abre el detalle y carga la misión de ese id aunque sea de otro usuario | Sesión 3.4 · P3.3 |
| Llamadas a la API | `curl` con un token válido, por ejemplo `curl --cacert backend/ca.pem -H "Authorization: Bearer <token>" https://localhost:8443/api/misiones/3` | Solo la presencia del token, que además es predecible. No comprueba de quién es la misión (`/api/misiones/{id}`), y el inicio de sesión dice si el usuario existe | Sesión 3.5 · Bloque IV (la autorización); cifrar el canal no lo cambia |
| Canal de red | Cualquiera en la misma red o con un proxy entre el móvil y el backend | Desde P3.2, TLS con la clave del servidor anclada: la variante de publicación rechaza el certificado del proxy. La variante de depuración confía en el almacén del usuario, así que se intercepta instalando una autoridad en el terminal. Quien modifique la aplicación puede quitar el anclaje | Sesión 3.5 · P3.2 |
| Almacenamiento local | `adb shell run-as es.uma.aiquetepillo`, y desde ahí `shared_prefs/sesion.xml`, `databases/aiquetepillo.db` (con `-wal` y `-shm`) y `cache/fotos` | La sesión está cifrada y solo se descifra con la huella; las fotos, cifradas con una clave que exige el terminal desbloqueado (P3.1). La base de datos sigue en claro | Sesión 3.3 · P3.1 |
| Copia de seguridad | Copia automática en la nube de Google, o `adb backup` sobre la variante de depuración | Desde P3.3, `allowBackup="false"`, y las reglas excluyen las preferencias y la base de datos en la nube y en la transferencia entre terminales, en los dos formatos (Android 12 o posterior y anteriores). La caché, con las fotos, no se copia | Sesión 3.3 · P3.3 |
| Registros | `adb logcat -s Repositorio Red SesionLocal CifradoFotos` | Desde P3.1 solo salen el verbo, el nombre de la operación y el código de cada llamada, y desde P3.2 el tipo y el mensaje de la excepción cuando falla; ya no la URL, el usuario, la contraseña, el token, el código de invitación ni los cuerpos. Desde P3.3 todo esto solo se escribe en la variante de depuración; la de publicación solo registra la comprobación de su firma (etiqueta `RESILIENCIA`) | Sesión 3.6 · P3.3 |
| Vista de recientes y capturas | Botón de recientes del sistema, o una captura de pantalla | Protegida: `FLAG_SECURE` en `MainActivity` deja la miniatura vacía y bloquea las capturas | Sesión 3.6 |
| Permiso de cámara | Botones «HACER SELFIE» del registro y «HACER FOTO» de la misión activa | El sistema pide el permiso en tiempo de ejecución y la app sigue funcionando si se deniega. Se usa para hacer el selfie de registro (cámara frontal) y la foto de la misión (cámara trasera) con CameraX dentro de la app; la pantalla de la cámara vuelve a comprobar el permiso y no tiene enlace profundo | Bloque III · Bloque IV |
| Enlace profundo `aiquetepillo://unirse/{codigo}` | `adb shell am start -a android.intent.action.VIEW -d "aiquetepillo://unirse/K7P2QX" es.uma.aiquetepillo`, o el texto que se comparte con «INVITAR» | Enseña el grupo y solo une al pulsar «UNIRSE». Igual que el enlace de misión, espera a que se entre o exige desbloquear la sesión guardada con la huella, y después usa ese token. Desde P3.3 solo acepta un código de seis letras o cifras: lo demás ni se muestra ni se envía al servidor. El código se puede probar por fuerza bruta contra la API: sin límite de intentos y con 404 para los que no existen | Sesión 3.4 · P3.3 · Bloque IV |
| Subida de fotos y envío al proveedor de IA | «ENVIAR FOTO» en la app, o `curl` contra `POST /api/misiones/{id}/foto` con la foto en Base64 | Que haya token, que la misión sea del usuario y que sea un JPEG. No limita el tamaño ni el número de intentos, y el modelo puede ser engañado con una foto trucada o con texto escrito en ella; el contexto del grupo, que escribe su creador, también llega al modelo | Sesión 3.5 · Bloque IV |

## Reparto de trabajo

Cada miembro es responsable de un requisito técnico mínimo de principio a fin: lo construye en el Bloque II, lo protege en el Bloque III y responde de él en la auditoría del Bloque IV. Como la API remota es el bloque más grande (el backend entero, más la integración con el proveedor de IA), su responsable no lleva nada más; los otros tres suman una tarea de tamaño parecido, elegida para que caiga en la misma práctica de protección que su requisito.

| Miembro | Requisito técnico mínimo | Además | Lo protege en |
|---|---|---|---|
| José Ignacio Aranda Gómez-Guillamón | Llamada a una API remota: backend de grupos, misiones y clasificación; generación y verificación con el proveedor de IA | — | P3.2 (TLS y anclaje de certificados) |
| Jorge Varea Durán | Autenticación de usuarios: registro e inicio de sesión en app y backend, gestión del token y cierre de sesión | Coordinar el documento de alcance | Sesión 3.5 · Bloque IV (tokens y autorización) |
| Alejandro Galán Rita | Almacenamiento local de datos sensibles: sesión, caché de Room de grupos y misiones, borrado al cerrar sesión | Pantalla de clasificación | P3.1 (cifrado en reposo) |
| Gonzalo Ramos Tarifa | Permiso peligroso justificado: cámara con CameraX para el selfie de registro y las fotos de las misiones | Enlace profundo `aiquetepillo://unirse/{codigo}` y su pantalla de confirmación | P3.3 (componentes, permisos y fugas) |
