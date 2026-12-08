# Descripción de la aplicación

**AI que te pillo** · Grupo L · Seguridad en Entornos Móviles, curso 2026/27 · Bloque III

Este documento describe qué hace la aplicación, cómo está construida y cómo funciona, para que el grupo auditor pueda comprenderla antes de analizarla. Las decisiones de seguridad se justifican en el documento de diseño de seguridad, al que se remite cuando procede; la instalación y la ejecución se describen en la nota de puesta en marcha.

## 1. Propósito

*AI que te pillo* es un juego para grupos de amigos que pasan juntos unas horas o unos días: una casa rural, un viaje, una clase o una fiesta. Cada jugador recibe misiones generadas por un modelo de inteligencia artificial y adaptadas al contexto del grupo, del tipo «pilla a Luis bebiendo agua». Para completar una misión, el jugador hace una foto con la cámara de la aplicación y el mismo modelo comprueba que la foto cumple la misión, comparándola con el selfie que el objetivo se hizo al registrarse. Cada misión vale 1, 3 o 5 puntos según su dificultad, y los puntos forman la clasificación del grupo.

El sistema consta de dos partes: la aplicación Android (paquete `es.uma.aiquetepillo`) y un backend propio en Python, que guarda usuarios, grupos, misiones y puntuaciones y es el único que se comunica con el proveedor de IA (OpenRouter). La aplicación no contiene ninguna clave del proveedor.

## 2. Funcionalidades

**Registro.** Una cuenta nueva exige nombre de usuario, nombre visible, contraseña y un selfie hecho en ese momento con la cámara frontal, dentro de la propia aplicación. El selfie se envía con la petición de registro y se borra del dispositivo. Las cuentas de ejemplo del backend (`ana` y `luis`) no tienen selfie; su titular puede hacérselo desde la lista de miembros del grupo, tocando su propia fila.

**Acceso y sesión.** El usuario entra con su nombre y su contraseña, y el backend devuelve un token de sesión. Tras el acceso, la aplicación pide la huella para guardar la sesión cifrada; en las aperturas siguientes pide la huella para desbloquearla y arranca directamente en la pantalla principal. Si se registra una huella nueva o se retira el bloqueo de pantalla, la sesión guardada deja de poder descifrarse: la aplicación la descarta, borra los datos locales del usuario y vuelve a pedir el acceso.

**Grupos.** Cualquier jugador puede crear un grupo indicando un nombre y un contexto (por ejemplo, «fin de semana en una casa rural en la sierra»), que el modelo de IA usa para inventar misiones adecuadas. Cada grupo tiene un código de invitación de seis caracteres. El botón «INVITAR» comparte, mediante el selector del sistema, un texto con el código y el enlace `aiquetepillo://unirse/{codigo}`. Para unirse se escribe el código o se abre el enlace; en ambos casos la aplicación muestra antes el grupo y solo realiza la unión cuando el usuario pulsa «UNIRSE».

**Partida.** Quien crea el grupo pulsa «EMPEZAR PARTIDA» cuando hay al menos dos miembros. El backend genera entonces una misión para cada jugador, cuyo objetivo es otro miembro del grupo. Quien se une a una partida ya empezada recibe también su misión.

**Misiones.** La pestaña de misiones muestra la misión activa de cada grupo, con su título, descripción, objetivo y puntos. El jugador pulsa «HACER FOTO», hace la foto con la cámara trasera y la envía con «ENVIAR FOTO». Si el modelo la da por válida, se suman los puntos y se genera una misión nueva; si no, la aplicación muestra el motivo y el jugador puede repetirla. Saltar una misión resta un punto y también genera otra.

**Clasificación.** La pestaña «Ranking» ordena a los miembros de cada grupo por puntos, con su selfie como avatar. Cada jugador ve su propio selfie y los de quienes comparten grupo con él.

**Cierre de sesión.** El botón «Salir» borra la sesión guardada, la copia local de las misiones del usuario y todas las fotos del dispositivo.

## 3. Pantallas y navegación

La interfaz está construida con Jetpack Compose y una única actividad. La pantalla principal tiene tres pestañas (misiones, grupo y clasificación); el resto de pantallas se abre desde ella.

| Ruta | Pantalla | Se llega desde |
|---|---|---|
| `login` | Acceso con usuario y contraseña | Inicio sin sesión guardada; cierre de sesión |
| `registro`, `selfie` | Alta de cuenta y selfie de registro | Enlace «REGÍSTRATE» del acceso |
| `lista` | Pantalla principal con sus tres pestañas | Inicio con sesión guardada; tras el acceso o el registro |
| `mision/{id}` | Detalle de una misión | Lista de misiones; enlace `aiquetepillo://mision/{id}` |
| `camara/{id}` | Cámara para la foto de una misión | «HACER FOTO» |
| `grupo/{id}` | Miembros, código de invitación e inicio de la partida | Pestaña de grupo |
| `subir-selfie` | Selfie de una cuenta que no lo tiene | Fila propia en la lista de miembros |
| `nuevo-grupo` | Creación de un grupo | «CREAR GRUPO» |
| `unirse?codigo={codigo}` | Vista previa de una invitación y unión | «UNIRSE CON CÓDIGO»; enlace `aiquetepillo://unirse/{codigo}` |

Toda la navegación está envuelta por una puerta biométrica: mientras la sesión guardada esté bloqueada, no se compone ninguna pantalla. La ventana entera está marcada como segura, de modo que no aparece en la vista de recientes ni admite capturas, porque casi todas las pantallas muestran rostros de los jugadores.

## 4. Arquitectura de la aplicación

La aplicación sigue la arquitectura recomendada para Android: una capa de interfaz que solo dibuja estados, un modelo de vista que los publica y un repositorio que es la única puerta a los datos.

```
MainActivity ── comprobación de la firma, FLAG_SECURE
  └─ PuertaBiometrica ── desbloquea la sesión guardada
       └─ Navegacion ── pantallas Compose
            └─ VistaModelo ── estados observables (StateFlow<EstadoUi>)
                 └─ Repositorio
                      ├─ ApiServicio (Retrofit + OkHttp) ── backend por HTTPS
                      ├─ MisionDao (Room) ── copia local de las misiones
                      ├─ SesionLocal + Cripto ── sesión cifrada (Keystore, huella)
                      └─ AlmacenFotos + CifradoFotos ── fotos cifradas (Keystore)
```

| Componente | Responsabilidad |
|---|---|
| `MainActivity` | Única actividad. Comprueba la firma del artefacto, marca la ventana como segura y construye una sola instancia de la sesión y del repositorio por proceso, compartida por la puerta biométrica y el modelo de vista. Es `singleTask`: un enlace profundo abierto con la aplicación en marcha llega a esta misma instancia, que lo guarda hasta que la navegación lo abre. |
| `PuertaBiometrica` | Pide la huella para guardar la sesión tras el acceso y para desbloquearla en cada apertura, mediante `BiometricPrompt` con un `Cipher` ligado a la autenticación. |
| `Navegacion` y pantallas | Rutas, argumentos y enlaces profundos. Lo que llega por un enlace se valida antes de usarlo (apartado 4.3 del documento de diseño). Cada pantalla recibe un estado y devuelve eventos; no contiene lógica de negocio. |
| `VistaModelo` | Lanza las operaciones en corrutinas y publica su resultado como `EstadoUi` (reposo, cargando, éxito o error con su motivo). Sobrevive a las recreaciones de la actividad. |
| `Repositorio` | Coordina la red, la base de datos, la sesión y las fotos. Añade el token a cada petición, rechaza sin llamar al servidor los códigos de invitación que no tienen la forma de un código, guarda la copia local de las misiones y recurre a ella si falla la red, y borra los datos locales al cerrar o descartar la sesión. |
| `ApiServicio`, `ClienteRed` | Interfaz Retrofit con una función por *endpoint* y cliente OkHttp único. La política de red (TLS obligatorio, anclas de confianza y anclaje de claves) se declara en la configuración de seguridad de red, no en el código. |
| `SesionLocal`, `Cripto` | Mantienen el token en memoria y lo guardan en `SharedPreferences` cifrado con AES-GCM y una clave del Android Keystore que exige autenticación biométrica en cada uso. |
| `AlmacenFotos`, `CifradoFotos` | Guardan selfies y fotos de misiones en el directorio privado, cifradas con AES-GCM y una segunda clave del Keystore, utilizable solo con el terminal desbloqueado. |
| `BaseDatos`, `MisionDao` | Base de datos Room con la tabla de misiones, marcada con el usuario propietario. |
| `Registro` | Registros de depuración; en la variante de publicación no escribe nada. |
| `Resiliencia` | Compara el resumen SHA-256 del certificado de firma con el del grupo y registra el resultado. |

**Datos locales.** La aplicación guarda en el dispositivo la sesión (token, usuario y nombre, cifrados), la copia de las misiones en Room (en claro; el documento de diseño justifica esta decisión), el selfie propio hasta que se sube, los selfies de los compañeros de grupo y la foto de la misión activa (cifrados). La copia de seguridad en la nube está desactivada con `allowBackup="false"`, y las reglas de extracción excluyen la sesión y la base de datos tanto de la copia en la nube como de la transferencia entre terminales.

**Bibliotecas principales.** Jetpack Compose con Material 3, Navigation Compose, Lifecycle (ViewModel), Room 2.8, Retrofit 2.11 con OkHttp 4.12 y kotlinx.serialization, CameraX 1.4 y AndroidX Biometric 1.1. El inventario completo de dependencias está en el apartado 4.6 del documento de diseño.

## 5. Backend

El backend es un único fichero Python (`servidor.py`) basado en `http.server` de la biblioteca estándar, con el SDK de OpenRouter como única dependencia externa. Se sirve por TLS en el puerto 8443 con el certificado del laboratorio; sin certificado, se sirve por HTTP en el 8080, modo que la aplicación no admite. Todo su estado vive en memoria: cada reinicio vuelve a los datos de ejemplo, que incluyen las cuentas `ana` y `luis`, el grupo «Casa rural» (código `K7P2QX`) con la partida empezada y una misión activa para cada jugador.

| Método y ruta | Función |
|---|---|
| `GET /api/salud` | Comprobación de que el servicio está activo |
| `POST /api/registro` | Alta de cuenta con selfie; devuelve un token |
| `POST /api/login` | Acceso; devuelve un token |
| `POST /api/selfie` | Selfie de una cuenta que aún no lo tiene |
| `GET /api/usuarios/{usuario}/selfie` | Selfie de un usuario, solo para él mismo y para quien comparte grupo con él |
| `GET /api/misiones`, `GET /api/misiones/{id}` | Misiones activas del usuario y detalle de una misión |
| `GET /api/grupos`, `POST /api/grupos` | Grupos del usuario con miembros y puntos; creación de un grupo |
| `GET /api/invitaciones/{codigo}` | Vista previa del grupo al que corresponde un código |
| `POST /api/grupos/unirse` | Unión a un grupo por su código |
| `POST /api/grupos/{id}/empezar` | Inicio de la partida, solo para quien creó el grupo |
| `POST /api/misiones/{id}/foto`, `POST /api/misiones/{id}/saltar` | Envío de la foto de una misión para su comprobación, o abandono de la misión |

Todas las rutas salvo la de salud, el registro y el acceso exigen la cabecera `Authorization: Bearer <token>`. Las fotos viajan como JPEG codificado en Base64 dentro del cuerpo JSON.

**Uso del modelo de IA.** El backend llama al modelo `anthropic/claude-haiku-5.5` a través de OpenRouter en dos momentos. Para generar una misión, envía el contexto del grupo, el nombre del cazador, los posibles objetivos y las misiones ya propuestas, y recibe una respuesta estructurada con objetivo, título, descripción y dificultad. Para comprobar una foto, envía la misión, el selfie del objetivo si existe y la foto, y recibe un veredicto con su motivo. Sin clave de OpenRouter, el backend funciona en un modo sin IA: toma las misiones de una lista fija y acepta todas las fotos sin comprobarlas.

**Debilidades intencionadas.** El backend parte del material común de la asignatura y conserva debilidades destinadas al análisis del Bloque IV: contraseñas en claro, tokens predecibles y sin caducidad, ausencia de límite de intentos, mensajes de error que distinguen un usuario inexistente de una contraseña incorrecta y un detalle de misión que no comprueba la propiedad. El apartado 5 del documento de diseño recoge los riesgos que esto supone.

## 6. Funcionamiento

**Primera apertura.** Sin sesión guardada, la aplicación muestra el acceso. Tras validar las credenciales, el backend devuelve el token y la aplicación muestra «Proteger tu sesión»: al confirmar con la huella, el token se cifra con la clave biométrica y se guarda. La pantalla principal carga entonces las misiones y los grupos, y descarga los selfies de los compañeros.

**Aperturas siguientes.** La puerta biométrica detecta la sesión guardada y pide la huella. La autenticación desbloquea la clave del Keystore, que descifra el token y lo deja en memoria; la navegación arranca directamente en la pantalla principal. La sesión permanece desbloqueada mientras dura el proceso, de modo que un enlace profundo abierto con la aplicación en marcha no vuelve a pedir la huella.

**Enlaces profundos.** Un enlace `aiquetepillo://mision/{id}` o `aiquetepillo://unirse/{codigo}` se abre una sola vez y con la sesión iniciada. Si no la hay, espera a que se entre o se cree la cuenta; si está bloqueada, a que se desbloquee con la huella. No se vuelve a abrir al cerrar sesión y entrar de nuevo ni al volver a la aplicación desde recientes.

**Sesión caducada.** El backend guarda las sesiones en memoria, así que al reiniciarse deja de reconocer los tokens. Cuando responde que el token no vale, la aplicación cierra la sesión como el botón «Salir» y vuelve al acceso con el aviso «La sesión ha caducado. Vuelve a entrar.».

**Completar una misión.** El jugador abre la cámara desde la misión activa. CameraX entrega la foto en memoria, la aplicación la cifra y la guarda en el directorio privado, y la muestra en la misión. Al pulsar «ENVIAR FOTO», el repositorio la descifra, la codifica en Base64 y la envía al backend, que consulta al modelo y responde con el veredicto y los puntos. Si la misión se da por cumplida o se salta, la aplicación borra su foto y recarga las misiones para mostrar la nueva.

**Sin conexión.** Si el backend no responde, la lista de misiones se muestra desde la copia local de Room, que guarda las misiones activas de la última descarga. El resto de operaciones requieren conexión y muestran un mensaje genérico de error con la opción de reintentar.

## 7. Características técnicas

| Característica | Valor |
|---|---|
| Lenguaje y herramientas | Kotlin 2.2, Android Gradle Plugin 9.2, Gradle con catálogo de versiones |
| Versiones de Android | `minSdk` 26 (Android 8.0), `targetSdk` 36, `compileSdk` 37 |
| Permisos | El proyecto declara `INTERNET` y `CAMERA`; la cámara se solicita en tiempo de ejecución y, si se deniega, la aplicación sigue funcionando sin ella. `androidx.biometric` añade `USE_BIOMETRIC` y `USE_FINGERPRINT` |
| Componentes exportados | Del proyecto, solo `MainActivity`, con los enlaces profundos `aiquetepillo://mision/{id}` y `aiquetepillo://unirse/{codigo}`. El inventario del manifiesto fusionado está en el apartado 4.2 del documento de diseño |
| Variante de depuración | Registros activos y confianza adicional en el almacén de certificados del usuario, para inspeccionar el tráfico propio |
| Variante de publicación | Firmada con la clave del grupo, reducida y ofuscada con R8, sin registros, con la copia en la nube cerrada y la sesión y la base de datos excluidas de la transferencia entre terminales |
| Dirección del backend | `https://10.0.2.2:8443/`, el equipo anfitrión visto desde el emulador |
| Requisitos del dispositivo | PIN de bloqueo y una huella registrada, necesarios para guardar la sesión |
