# Documento de diseño de seguridad

**AI que te pillo** · Grupo L · Seguridad en Entornos Móviles, curso 2026/27 · Bloque III  
Iniciado en P3.1 (10 de noviembre de 2026) · apartado 3 completado en P3.2 (18 de noviembre de 2026) · apartados 4 y 5 cerrados en P3.3 (1 de diciembre de 2026)

Este documento describe cómo protege la aplicación los datos que maneja y qué ha decidido no proteger. Parte del documento de alcance que el grupo entregó en el Bloque II y se completa a lo largo del Bloque III: el apartado 2 corresponde a P3.1, el 3 a P3.2, y el 4 y el 5 a P3.3. Donde se cita un fichero del código fuente, el fichero se podrá consultar en la fase de réplica, cuando se abra el repositorio.

## 1. La aplicación y su modelo de amenazas

*AI que te pillo* es un juego para grupos de amigos. Cada jugador recibe misiones generadas por un modelo de IA, del tipo «pilla a Luis bebiendo agua», y las completa con una foto que el mismo modelo compara con el selfie que el objetivo se hizo al registrarse. La aplicación habla con un backend propio por HTTPS; el backend guarda usuarios, grupos y misiones y es el único que conoce la clave del proveedor de IA.

Los activos, por orden de gravedad, son las fotos de personas (el selfie de registro es un dato biométrico, art. 9 del RGPD, y las fotos de las misiones pueden mostrar a alguien en situaciones comprometidas), la sesión del usuario, que permite jugar y ver los grupos en su nombre, la contraseña, y el contenido de las misiones, que nombra a personas reales.

De los seis adversarios de la sesión 3.1, se consideran los siguientes:

| Adversario | Por qué aplica | Dónde se trata |
|---|---|---|
| Ladrón oportunista | El juego se usa en casas rurales y fiestas, con el teléfono a mano de otros | Apartado 2 |
| Aplicación maliciosa | Puede invocar los componentes y enlaces exportados. Los ficheros privados ya los protege el aislamiento entre aplicaciones del sistema, no el cifrado | Apartado 4 |
| Atacante de red | Las partidas se juegan en wifis compartidas | Apartado 3 |
| Usuario con privilegios totales | Un jugador tramposo puede modificar la aplicación o leer lo que guarda. En la variante depurable basta adb con `run-as` para ejecutar órdenes con la identidad de la aplicación | Apartados 2 y 4; la autorización, en el servidor |
| Analista con el artefacto | Basta el APK para buscar secretos y estudiar la API | Apartados 3 y 4 |
| Cadena de suministro | Las bibliotecas que incluye la aplicación (AndroidX, CameraX, Room, Retrofit, OkHttp, kotlinx.serialization) y las que añaden ellas mismas | Apartado 4.6 |

No se descarta ninguno de los seis: el terminal se comparte en las partidas, se juega en redes compartidas, la aplicación se instala junto a otras, un jugador puede querer hacer trampas, el artefacto se reparte y su código depende de bibliotecas ajenas. Los escenarios de partida son los cuatro del documento de alcance: quien accede a un grupo sin invitación, quien tiene el móvil en la mano o comparte la wifi, quien busca las fotos para difundirlas y el jugador tramposo.

## 2. Datos en reposo

### 2.1 Qué se cifra

La sesión del usuario (token, nombre de usuario y nombre visible) se guarda cifrada en `shared_prefs/sesion.xml`, en un único campo `datos`. El valor contiene el nonce y el texto cifrado en base64, separados por dos puntos. Los tres valores van en un solo paquete porque cada operación con la clave exige una autenticación: tres campos exigirían tres autenticaciones.

Las fotos se guardan cifradas en `cache/fotos`: el selfie de registro hasta que se sube, los selfies descargados de los miembros de los grupos hasta el cierre de sesión y la foto de cada misión hasta que se consigue o se salta. Cada fichero (`selfie.cifrada`, `selfie_<usuario>.cifrada`, `mision_<id>.cifrada`) contiene el nonce de 12 bytes seguido del texto cifrado y su etiqueta. El nombre del fichero se incluye como dato asociado de GCM: no se cifra, pero queda cubierto por la etiqueta, de modo que una foto no puede sustituirse por otra renombrando ficheros.

### 2.2 Con qué clave y con qué condiciones

El cifrado es AES-256 en modo GCM, sin relleno y con etiqueta de autenticación de 128 bits. La clave la genera el Android Keystore con el alias `clave_datos` y los propósitos de cifrar y descifrar; la aplicación solo recibe una referencia y el material nunca sale del almacén. El nonce lo genera el almacén en cada cifrado, y se guarda junto al texto cifrado porque hace falta para descifrar y no es secreto.

La clave se crea con dos condiciones. `setUserAuthenticationRequired(true)`, sin ventana de validez, obliga a autenticar al usuario con biometría fuerte en cada operación. `setInvalidatedByBiometricEnrollment(true)` invalida la clave en cuanto se registra una huella nueva en el terminal. Las dos las aplica keystore2, no la aplicación: sin un token de autenticación asociado a la operación, el cifrado falla con `KEY_USER_NOT_AUTHENTICATED`.

Las fotos usan el mismo algoritmo con una segunda clave, `clave_fotos`, porque sus condiciones de uso son otras. Las fotos se leen continuamente mientras se juega (avatares, miniaturas y el envío al servidor), y pedir la huella en cada lectura haría la aplicación inutilizable. Una ventana de validez tras la huella tampoco sirve, ya que una partida dura horas. Esta clave no exige autenticación por uso, pero se crea con `setUnlockedDeviceRequired(true)` (Android 9 o superior): el almacén solo la usa con el terminal desbloqueado. En terminales sin bloqueo de pantalla la condición no restringe nada; en ellos la aplicación no pasa del acceso (apartado 2.4), de modo que la única foto que puede llegar a guardarse es el selfie de registro antes de subirlo. En Android 8 (API 26 y 27), que la aplicación admite, la condición no existe y la clave de las fotos se crea sin ninguna restricción de uso.

Ninguna de las dos claves exige StrongBox. Que residan en un entorno de ejecución seguro depende del terminal, y esta versión no lo comprueba.

### 2.3 Cómo se usa

Al iniciar sesión o registrarse, la sesión queda en memoria y la aplicación pide la huella para guardarla. Al abrir la aplicación con una sesión guardada, pide la huella para desbloquearla antes de mostrar nada. En los dos casos el cifrador se entrega a `BiometricPrompt` dentro de un `CryptoObject`, y solo se usa el que devuelve el diálogo tras una autenticación correcta. La pantalla de desbloqueo no es el control: si se modifica la aplicación para saltarla, no hay un cifrador habilitado con el que descifrar.

Las fotos no pasan nunca por el disco en claro. La cámara entrega la imagen en memoria; la aplicación la gira según la orientación del sensor, la reduce a 1280 píxeles de lado, la comprime como JPEG sin metadatos y la cifra antes de escribirla. Los selfies descargados se cifran al recibirlos. Para mostrar o subir una foto se descifra en memoria, fuera del hilo principal.

Mientras la sesión está bloqueada no se compone ninguna pantalla de la aplicación, tampoco las que abren los enlaces `aiquetepillo://mision/{id}` y `aiquetepillo://unirse/{codigo}`: el enlace se atiende después de desbloquear.

### 2.4 Casos de error

| Situación | Comportamiento |
|---|---|
| Se registra una huella nueva | La clave queda invalidada. Al desbloquear, el diálogo no llega a aparecer: se borran la sesión cifrada y la clave y se vuelve a la pantalla de acceso. Se borran también la copia local de las misiones y todas las fotos, porque eran del usuario anterior y quien entre después puede ser otra persona. El siguiente acceso crea una clave nueva |
| Se retira el bloqueo de pantalla | El sistema destruye la clave y el resultado es el mismo. Mientras el terminal no tenga bloqueo de pantalla y una huella, no se puede crear una clave nueva: la aplicación se niega a continuar después del acceso y pide configurarlos. Se ha preferido este comportamiento a funcionar con la sesión sin cifrar |
| Falla la apertura por otro motivo | Solo se descarta la sesión ante un fallo definitivo: clave invalidada o inexistente, paquete guardado sin el formato esperado (sin separador o con un nonce que no es base64 válido) o etiqueta de GCM que no coincide tras la autenticación. Ante cualquier otro fallo no se descarta, porque descartarla borraría también las misiones y las fotos: se avisa y se permite reintentar. La pantalla de desbloqueo ofrece además «Cerrar sesión», que descarta la sesión guardada y los datos locales, para que un fallo que se repita, como un paquete con otra forma de malformación, no deje al usuario sin salida |
| Se cancela el diálogo al desbloquear | No se hace ninguna operación. La aplicación permanece en la pantalla de la puerta, sin mostrar datos, y permite reintentar |
| Se cancela el diálogo al proteger una sesión recién iniciada | La sesión no se escribe en disco: existe solo en memoria y la aplicación permanece en la pantalla «Proteger tu sesión», sin mostrar contenido, hasta que se confirma con la huella. Si se cierra la aplicación, la sesión se pierde y hay que volver a entrar. Se ha decidido no permitir el juego con una sesión que no ha quedado protegida |
| El cifrado falla pese a una autenticación correcta | Se borra la clave, la sesión sigue pendiente de guardar y se avisa. El siguiente intento crea una clave nueva |
| Hay una sesión en claro de una versión anterior | Se borra al arrancar y hay que volver a entrar. Las filas de la tabla `misiones` de ese usuario permanecen hasta su siguiente cierre de sesión |
| Una foto cifrada se ha modificado, se ha renombrado o su clave ya no existe | GCM rechaza la etiqueta y el fichero se borra; si faltaba la clave, el almacén ha creado otra con la que la etiqueta no coincide. Un selfie se vuelve a descargar; la foto de una misión hay que repetirla. Cualquier otro fallo de lectura, como un rechazo del almacén porque el terminal se ha bloqueado, deja el fichero intacto |
| Hay fotos en claro (`.jpg`) de una versión anterior | Se borran al arrancar |

### 2.5 Registros

La línea que registraba la respuesta de acceso completa, con el token, solo indica ahora que el acceso ha sido correcto. El interceptor de registro de OkHttp en nivel `BODY` se sustituye por uno propio que escribe el verbo HTTP, el nombre de la operación de la API y el código de respuesta, por ejemplo `GET grupos -> 200`. El nivel `BASIC` del interceptor estándar no es suficiente, porque imprime la URL completa y en la ruta viajan el código de invitación de un grupo (`api/invitaciones/{codigo}`) y los nombres de usuario de los miembros (`api/usuarios/{usuario}/selfie`).

Con ello dejan de aparecer en logcat la contraseña, el token, la cabecera `Authorization`, los selfies y fotos en base64, el contenido de misiones y grupos, los códigos de invitación y los nombres de usuario. Los fallos de las operaciones criptográficas, de la descarga de selfies, del guardado de fotos y, desde P3.2, de las llamadas de red registran el tipo y el mensaje de la excepción, que no contienen datos del usuario. Desde P3.3, todos esos registros solo se escriben en la variante de depuración (apartado 4.4).

### 2.6 Qué queda fuera

| Dato | Estado | Motivo |
|---|---|---|
| Token descifrado | En la memoria del proceso mientras la sesión está abierta, en la sesión y en el resultado del acceso que conserva el modelo de vista | Es necesario para hablar con el servidor. Quien tenga privilegios totales con la sesión abierta puede leerlo. El servidor no tiene una operación de cierre de sesión, así que el token sigue siendo válido después de salir |
| Token reconstruible | El token es el base64 de `usuario:segundo de emisión`. El usuario está en claro en la columna `propietario` de Room, y el momento de emisión se aproxima por la fecha de modificación de `sesion.xml` | Quien tenga los ficheros puede reconstruirlo sin la clave probando unos pocos valores. Ver apartado 5 |
| Misiones y usuario propietario en Room | `databases/aiquetepillo.db`, en claro | Ver apartado 5 |
| Fotos descifradas | En la memoria del proceso mientras se muestran o se suben | Igual que el token |
| Fotos cifradas con el terminal desbloqueado | Quien ejecute código como la aplicación puede pedir al almacén que las descifre. En la variante depurable, basta adb con `run-as` | Ver apartado 5 |
| Fotos en Android 8 | La clave de las fotos no tiene ninguna condición de uso | La condición de terminal desbloqueado no existe antes de Android 9 |
| Reversión de `sesion.xml` | Una copia anterior del fichero, del mismo terminal, se descifra sin error | GCM detecta la modificación, no la reversión. Solo devuelve una sesión que el usuario ya tuvo |
| Copia de seguridad | Cerrada en P3.3: `allowBackup="false"` y reglas que excluyen las preferencias y la base de datos en la nube y en la transferencia entre terminales (apartado 4.4) | — |
| Estructura de `sesion.xml` y de `cache/fotos` | Se ve que existe una sesión guardada, cuántas fotos hay, de qué misiones y de qué usuarios, y su tamaño aproximado | El cifrado protege el contenido, no los nombres ni la existencia de los ficheros |
| Registros de red | Verbo, operación y código de cada llamada, o el tipo y el mensaje de la excepción si falla | Permiten saber qué hace el usuario y cuándo, pero no con qué datos. Desde P3.3 solo se escriben en la variante de depuración |

### 2.7 Antes y después de P3.1

La tabla refleja el estado al terminar P3.1. Lo relativo al tránsito por HTTP se cierra en P3.2 (apartado 3).

| Dato | Antes de P3.1 | Después de P3.1 | Qué sigue sin proteger |
|---|---|---|---|
| Token de sesión | En claro en `sesion.xml` y completo en logcat | Cifrado con AES-256-GCM y una clave ligada a la huella; fuera de logcat | La memoria del proceso; se puede reconstruir a partir del usuario y la hora; viaja por HTTP |
| Usuario y nombre visible | En claro en `sesion.xml` | Cifrados junto al token | El usuario sigue en claro en la columna `propietario` de Room |
| Misiones | En claro en Room y su contenido en logcat | En claro en Room; fuera de logcat | Todo su contenido para quien obtenga los ficheros o la copia de seguridad |
| Selfies y fotos de las misiones | JPEG en claro en `cache/fotos` y en base64 en logcat | Cifrados con AES-256-GCM y una clave que exige el terminal desbloqueado; fuera de logcat | Quien ejecute código como la aplicación con el terminal desbloqueado; Android 8; el tránsito por HTTP |
| Contraseña | No se guarda; en logcat, en el cuerpo del acceso | Fuera de logcat | Viaja en claro por HTTP |
| Códigos de invitación y usuarios en las URL | En logcat | Fuera de logcat | Viajan en claro por HTTP |
| Registros de la aplicación | Contraseña, token, cabecera `Authorization`, URL completas y cuerpos, con las fotos en base64, en logcat | Solo el verbo, el nombre de la operación y el código de respuesta | Qué operaciones hace el usuario y cuándo |

### 2.8 Comprobación

Las tres comprobaciones de P3.1 se han repetido sobre la versión entregada, compilada en su variante de depuración, la única que admite `run-as`, en un emulador con Android 17, tras iniciar sesión con la cuenta `ana` y confirmar con la huella.

| Comprobación | Orden | Resultado |
|---|---|---|
| Sesión guardada | `adb shell run-as es.uma.aiquetepillo cat shared_prefs/sesion.xml` | Una única entrada `datos` con el nonce y el texto cifrado en base64, separados por dos puntos (`2Zg6ZRXCi00YiM9J:q47fPFB3…`). El token, el usuario y el nombre no aparecen en claro |
| Base de datos | `sqlite3 aiquetepillo.db "SELECT * FROM misiones"` sobre una copia de `databases/` extraída con `run-as` | Se lee en claro: `1\|Pilla a Luis bebiendo agua\|Haz una foto a Luis con un vaso de agua en la mano.\|1\|2026-11-04\|ana`. Es el riesgo asumido del apartado 5 |
| Registros | `adb logcat` durante el acceso y la carga de la pantalla principal | Solo líneas del tipo `POST login -> 200`, `GET grupos -> 200` y `GET misiones -> 200`. No aparecen la contraseña, el token ni la cabecera `Authorization`. En la variante de publicación no se escribe ninguna de estas líneas (apartado 4.4) |

## 3. Datos en tránsito

### 3.1 Política de red declarada

La política de red está declarada en `res/xml/network_security_config.xml` y referenciada desde el manifiesto con `android:networkSecurityConfig`. El atributo `usesCleartextTraffic` se ha retirado: cuando hay una configuración declarada, el sistema lo ignora, y mantenerlo dejaría un control aparente que no controla nada. La política la aplica la plataforma, antes de abrir la conexión, a todo el tráfico que pasa por su pila de red, también el de las bibliotecas que la usan, como OkHttp. Una biblioteca que abriera sus propios sockets o validara los certificados con su propio código quedaría fuera; la aplicación no incluye ninguna que lo haga.

| Elemento | Variante de publicación | Variante de depuración |
|---|---|---|
| Tráfico en claro | Prohibido para cualquier destino (`cleartextTrafficPermitted="false"`) | Igual |
| Anclas de confianza | Las autoridades del sistema; para el dominio del backend, además, la autoridad del laboratorio | Las mismas y, en el bloque `debug-overrides`, el almacén del usuario |
| Anclaje del backend (`10.0.2.2`) | Resumen SHA-256 de la clave pública del certificado en uso y del de reserva, con caducidad el 30 de junio de 2027 | El mismo. Las cadenas que terminan en el almacén del usuario quedan exentas |

La autoridad del laboratorio, que firma el certificado del backend, es un ancla del dominio del backend también en la variante de publicación. Es una excepción deliberada: el artefacto que se entrega para la auditoría es el de publicación, y tiene que poder conectar con el backend del laboratorio, que no tiene un certificado de una autoridad pública. Queda limitada a ese dominio, y el anclaje se sigue aplicando a sus cadenas, porque fuera de `debug-overrides` las anclas no lo desactivan. En producción esa línea desaparecería y el backend presentaría un certificado de una autoridad pública.

La única excepción de desarrollo es el almacén del usuario, que permite inspeccionar el tráfico propio con un proxy de intercepción. Está en el bloque `debug-overrides`, que el sistema solo aplica cuando la aplicación es depurable, y en un fichero del conjunto de fuentes `src/debug`, que sustituye al de `src/main` solo en las compilaciones de depuración: la variante de publicación no lo lleva, como se ha comprobado sobre el artefacto con `aapt2 dump`. En ese bloque las anclas desactivan por omisión el anclaje para las cadenas que terminan en ellas, que es lo que permite interceptar en depuración. El coste de separar los ficheros es que la parte común de la configuración está escrita dos veces y cada cambio debe llevarse a los dos.

El backend sirve por TLS 1.2 o superior en el puerto 8443. El guion `backend/generar_certificado.sh` crea una autoridad de laboratorio y dos certificados de servidor firmados por ella, el que se sirve y el de reserva, válidos para `10.0.2.2`, `127.0.0.1`, `localhost` y `api.local`. Las claves privadas no están en el repositorio y se distribuyen entre los miembros del grupo por fuera de él, igual que la clave del proveedor de IA. Para la auditoría del Bloque IV se entregan con el artefacto, junto al backend, los dos certificados con sus claves (`cert.pem` y `clave.pem`, `cert_reserva.pem` y `clave_reserva.pem`) y la autoridad (`ca.pem`), porque el anclaje es de la clave pública: sin esas claves privadas no se puede emitir ningún certificado que la aplicación acepte. El par de reserva se entrega para que el grupo auditor pueda comprobar que el pin de reserva funciona. No se entrega la clave de la autoridad, que solo sirve para emitir certificados; la consecuencia de entregar las otras está en el apartado 5. El guion conserva las claves existentes y solo vuelve a emitir los certificados, de modo que puede ejecutarse de nuevo (por ejemplo, para añadir la IP de un dispositivo físico) sin cambiar los resúmenes anclados. Una clave nueva solo se crea retirando antes su fichero, como parte del procedimiento de rotación.

En la variante de depuración, los fallos de conexión se registran en logcat con el tipo y el mensaje de la excepción, por ejemplo `POST login -> SSLHandshakeException: Pin verification failed`. La pantalla muestra en todos los casos el mismo mensaje genérico. La variante de publicación no escribe registros (apartado 4.4).

### 3.2 Comprobación

Se ha comprobado en el emulador, con mitmproxy como proxy de intercepción y su autoridad instalada en el almacén del usuario. Todas las filas corresponden a la configuración actual; las de publicación, al artefacto firmado con la clave del grupo y reducido.

| Variante y situación | Resultado |
|---|---|
| Depuración, sin proxy | Acceso, grupos y misiones funcionan por HTTPS |
| Depuración, con proxy | El proxy lee el tráfico: es la excepción de depuración del almacén del usuario |
| Depuración, backend con el certificado de reserva | Funciona: la clave de reserva está anclada |
| Depuración, backend con otro certificado firmado por la autoridad del laboratorio | `Pin verification failed`: el anclaje se aplica a las cadenas de la autoridad del laboratorio |
| Publicación, sin proxy | Acceso, grupos, clasificación, misiones y envío de una foto funcionan por HTTPS |
| Publicación, con proxy | El acceso falla y el proxy registra que el cliente no confía en su certificado (`Client TLS handshake failed`); no recibe ninguna petición |
| Publicación, backend con otro certificado firmado por la autoridad del laboratorio | El acceso falla: aunque la autoridad del laboratorio es un ancla, la clave del certificado no está anclada |

En la variante de publicación, lo que detiene al proxy es que su autoridad no está entre las anclas. El anclaje es la segunda barrera, frente a un certificado que sí emita una autoridad de confianza, incluida la del laboratorio, como muestra la última fila.

### 3.3 Decisión sobre el anclaje en producción

El grupo aplicaría anclaje de certificados en la versión de producción. Por el canal viajan contraseñas, el token de sesión y, sobre todo, fotografías del rostro de los jugadores, que el servidor usa para identificarlos en las misiones, y fotos que pueden mostrar a alguien en una situación comprometida. El certificado del servidor lo administraría el responsable del backend y procedería de Let's Encrypt, cuyos certificados tienen una vida corta y se renuevan automáticamente. Anclar el certificado o una autoridad intermedia obligaría a publicar una versión en cada renovación o cada vez que la autoridad cambie de intermedia, así que se anclaría la clave pública del servidor, configurando la renovación para que la conserve (Let's Encrypt genera una clave nueva en cada renovación si no se indica lo contrario), junto con una clave de reserva generada y guardada fuera del servidor. Publicar una versión de emergencia supone días de revisión en la tienda, y una parte de los jugadores abre la aplicación solo cuando hay partida, a veces con semanas de diferencia. Por eso el anclaje lleva una caducidad de entre tres y seis meses desde la publicación de cada versión, que la siguiente amplía: si la rotación falla, quien no haya actualizado recupera el servicio, sin anclaje, como mucho seis meses después de instalar su versión. La fecha del laboratorio, el 30 de junio de 2027, es más lejana porque debe cubrir el curso y la auditoría.

### 3.4 Procedimiento de rotación

| Dato | Valor |
|---|---|
| Dominio anclado | `10.0.2.2` en el laboratorio; en producción, el dominio del servidor |
| Caducidad del anclaje | 30 de junio de 2027, para cubrir el curso y la auditoría del Bloque IV |
| Responsable del certificado | El responsable del backend (José Ignacio Aranda, según el reparto de trabajo) |
| Responsable de la publicación | Jorge Varea Durán, custodio de la clave de firma (apartado 4.1) |

1. **Antelación.** La versión publicada ancla la clave en uso (A) y la de reserva (B). Pasar de A a B no exige publicar nada: en el laboratorio basta con arrancar el backend con `CERT=cert_reserva.pem CLAVE=clave_reserva.pem`. Por eso B permite reaccionar en minutos si A se ve comprometida, y en ese caso de emergencia el cambio se hace sin esperar. En una rotación planificada, el cambio deja a las versiones instaladas sin reserva, así que se prepara antes una nueva: el día T−45 se emite un nuevo par C, firmado por la misma autoridad sin tocar A ni B (basta con ejecutar el guion en una carpeta fuera del repositorio que solo contenga `ca.pem` y `ca-clave.pem`, y tomar uno de los dos certificados que emite), y se publica una versión que ancla A, B y C y amplía la caducidad. Se cuentan 7 días para la revisión de la tienda, 30 para que la nueva versión alcance al 95 % de los usuarios activos y 8 de margen. El servidor pasa a B en T, cuando se alcanza ese umbral: el umbral no protege el paso a B, que todas las versiones aceptan, sino la reserva que queda después.
2. **Quién avisa a quién.** En T−45 el responsable del backend abre una incidencia en el repositorio del grupo con el resumen de la clave C, y el responsable de la publicación la cierra indicando el número de versión que la incluye. En T−1 el responsable del backend anuncia el cambio en la misma incidencia, y el de la publicación confirma en ella que se ha alcanzado el umbral. Sin esa confirmación no se cambia la clave.
3. **Usuarios que no actualizan.** En el paso a B no pierden el servicio, porque su versión ya ancla B. Lo que pierden es la reserva: si B tuviera que cambiar antes de que actualicen, el siguiente cambio les haría fallar con `Pin verification failed`, y solo verían el mensaje genérico de conexión. Serían alrededor del 5 % de los usuarios activos en T, según la estimación anterior. Recuperan el servicio al actualizar o cuando caduque su anclaje.
4. **Detección.** El backend tendría que registrar por hora los accesos correctos y los saludos TLS que el cliente aborta; hoy no registra lo segundo. Si en la hora siguiente a T los accesos caen más de un 20 % respecto a la misma hora de la semana anterior, o los saludos abortados superan el 1 % de las conexiones, el despliegue se da por erróneo (por ejemplo, un certificado emitido con una clave no anclada) y se vuelve a la clave anterior, que se conserva durante 7 días, en menos de 15 minutos.
5. **Caducidad sin intervención.** Una vez alcanzada la fecha declarada, el sistema deja de aplicar el anclaje y la conexión se valida solo contra las anclas de confianza: las del sistema y la autoridad del laboratorio en la variante de publicación, y además el almacén del usuario en la de depuración. La aplicación no deja de funcionar, pero pierde el anclaje sin que nadie lo advierta.

### 3.5 Lo que el canal no protege

| Qué | Por qué |
|---|---|
| Frente a quien controla el dispositivo | Puede descompilar la aplicación, retirar el anclaje, añadir su propia autoridad y volver a firmarla, o instrumentar el proceso para que acepte cualquier certificado. También puede leer los datos en memoria antes de cifrarlos. El anclaje solo encarece ese análisis |
| La variante de depuración | Confía en el almacén del usuario, de modo que quien instale una autoridad en el terminal lee todo el tráfico. No es la que se entrega: la auditoría recibe la de publicación |
| La autorización del servidor | El canal cifrado llega a un servidor que acepta un token predecible (base64 de `usuario:segundo de emisión`), sin caducidad ni revocación; que no limita los intentos de acceso ni los de los códigos de invitación; y que entrega la misión de otro usuario a quien pida su id. Nada de eso cambia con TLS: se aborda en el Bloque IV |
| Los datos en el servidor | Contraseñas, selfies y grupos están en claro en la memoria del backend. TLS protege el trayecto, no el destino |
| El tramo hacia el proveedor de IA | El backend reenvía las fotos y los selfies a OpenRouter por su propia conexión TLS, fuera de esta configuración. Es un tercero que recibe datos biométricos |
| Los metadatos | Quien observa la red ve la dirección y el puerto del backend, la versión de TLS, los instantes y el tamaño de cada conexión. El envío de una foto, de cientos de kilobytes, se distingue del resto de llamadas. Con un nombre de dominio se añadirían la consulta DNS y el nombre del servidor (SNI) |
| La autoridad del laboratorio | Es un ancla del dominio del backend en el artefacto publicado (apartado 3.1). Quien tenga su clave privada puede emitir certificados que la aplicación acepta como de confianza; el anclaje los rechaza mientras su clave no sea una de las ancladas, y deja de hacerlo cuando el anclaje caduca. En producción harían falta un dominio, un certificado de una autoridad pública y el anclaje de sus claves |

## 4. Superficie y endurecimiento

Todo este apartado se ha comprobado sobre el artefacto de publicación (`app-release.apk`), firmado con la clave del grupo y reducido, y no sobre el proyecto: es lo único que tendrá delante quien audite.

### 4.1 Firma y custodia de la clave

El artefacto se firma con una clave RSA de 2048 bits del grupo (`CN=AI que te pillo, OU=Grupo L`, válida diez años), no con la de depuración. El resumen SHA-256 de su certificado es `ea03064647ffabf68d45acbf65d95b73634ca1c87ac60b18a7c719762f7c7ecb`. El almacén (`claves-grupo.jks`) y su contraseña (`claves.properties`) están en la raíz del proyecto y excluidos de git; se ha comprobado que ninguno aparece en el estado ni en el histórico del repositorio. Sin `claves.properties`, la variante de publicación se construye igualmente, pero sin firmar, de modo que un clon recién hecho compila.

| Pregunta | Respuesta |
|---|---|
| Quién guarda el almacén y dónde | Jorge Varea Durán, en su carpeta de trabajo del proyecto, excluido de git. José Ignacio Aranda guarda una copia cifrada |
| Qué pasa si esa persona no está el día de la entrega | José Ignacio Aranda firma con su copia, con la contraseña del gestor de contraseñas compartido del grupo |
| Dónde está la contraseña | En `claves.properties` del custodio y en el gestor de contraseñas compartido del grupo. No está en el repositorio ni en el chat del grupo |

Perder el almacén impediría publicar actualizaciones con la misma firma: Android no instala una versión firmada con otra clave encima de la existente.

### 4.2 Manifiesto del artefacto

El manifiesto fusionado usa cinco permisos, de los que el proyecto escribe dos, declara además uno propio que añade una biblioteca, y tiene cinco componentes, de los que el proyecto escribe uno. El origen de cada elemento ajeno se ha localizado en el informe de fusión:

| Elemento | Origen | Exposición y justificación |
|---|---|---|
| `INTERNET` | Proyecto | Comunicación con el backend |
| `CAMERA` | Proyecto | Selfie de registro y foto de cada misión con CameraX; se pide en tiempo de ejecución y la aplicación funciona si se deniega |
| `USE_BIOMETRIC`, `USE_FINGERPRINT` | `androidx.biometric` 1.1.0 | Desbloqueo de la sesión con la huella (P3.1); el segundo solo se usa en Android 9 y anteriores |
| `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | `androidx.core` 1.18.0 | Permiso propio con el nombre del paquete, declarado y usado para proteger los receptores registrados en ejecución |
| `MainActivity` | Proyecto | Exportada: la abren el lanzador y los enlaces profundos |
| `ProfileInstallReceiver` | `androidx.profileinstaller` 1.4.0 | Exportado, protegido por `android.permission.DUMP`, que solo tienen el sistema y `adb shell` |
| `InitializationProvider` | `androidx.emoji2` 1.4.0 (`startup`), fusionado con el de `androidx.lifecycle:lifecycle-process` 2.11.0 | No exportado. Ejecuta al arrancar, antes que el código propio, los inicializadores de `emoji2`, `lifecycle-process` y `profileinstaller` |
| `MultiInstanceInvalidationService` | `androidx.room` 2.8.5 | No exportado |
| `MetadataHolderService` | `androidx.camera` 1.4.2 | No exportado |

El artefacto no declara `android:debuggable`, declara `allowBackup="false"` y lleva la configuración de red del apartado 3. Las dos actividades que exportaban las bibliotecas de Compose en depuración no están en la variante de publicación.

### 4.3 Entradas desde fuera

Los dos enlaces profundos, `aiquetepillo://mision/{id}` y `aiquetepillo://unirse/{codigo}`, son las únicas entradas de datos desde fuera, y lo que llega por ellos se comprueba antes de usarlo:

- `mision/{id}`: el tipo entero de la ruta descarta lo que no es un entero (`../../etc/passwd`, un número que no cabe en un entero) antes de llegar al código, y la ruta descarta además los identificadores que no son positivos: la aplicación vuelve a la pantalla anterior sin pedir nada al servidor. Un entero positivo que no existe, o que es de otro usuario, llega a la pantalla de la misión, que muestra el número en el título y un error genérico que no distingue entre inexistente y ajeno. No se fija un máximo: los identificadores los asigna el servidor en orden, y un límite fijo acabaría rechazando misiones legítimas.
- `unirse/{codigo}`: el código solo se acepta si, sin espacios y en mayúsculas, son seis letras o cifras. Si no, no se copia al campo de texto ni se envía al servidor, y la pantalla muestra el mismo mensaje que para un código que no existe. Un código válido se busca en el servidor y se enseña el grupo; unirse exige siempre pulsar «UNIRSE».

Se ha probado en un emulador con Android 14, sin sesión y con ella, con los identificadores 1, 0, -1, 999999, `../../etc/passwd` y uno que no cabe en un entero, y con códigos válidos en mayúsculas y en minúsculas, con comillas, de 67 caracteres, `..` y con una letra que no es ASCII. Ninguna llamada cierra la aplicación. Con sesión, el 0 y el -1 dejan la aplicación en la pantalla anterior, y de todos los códigos solo los dos válidos llegan al servidor, como muestra su registro. Esas pruebas se hicieron con una compilación firmada con otra clave de una versión anterior del código. La versión entregada cambia después el tratamiento de los enlaces, que se abren una sola vez y solo con la sesión iniciada, así que sobre el artefacto entregado se han repetido con sesión los identificadores 1, 0, -1, uno que no cabe en un entero y `../../etc/passwd`, y los códigos válidos en mayúsculas y en minúsculas, uno de 67 caracteres y uno con letras que no son ASCII: el identificador 1 abre su misión y ninguna llamada cierra la aplicación.

Tras corregir el tratamiento de los enlaces (se abren una sola vez y solo con la sesión iniciada), la misma batería se repitió sobre la variante de publicación de ese código, firmada con otra clave, en un emulador con Android 16. Con sesión, los resultados son los mismos; sin sesión, ningún enlace abre pantalla, y el último se atiende después de entrar con la misma validación. Ninguna llamada cierra la aplicación.

Las demás rutas de la aplicación, como la cámara o el selfie, no tienen enlace profundo. Navigation admite además unos extras internos en el Intent (`android-support-nav:controller:deepLinkIds`) que llevan a cualquier destino del grafo, pero la versión que usa la aplicación (2.10.2) solo los atiende si la llamada viene de la propia aplicación y rechaza los Intents que declaran un remitente con `EXTRA_REFERRER`; se ha comprobado en el código de la biblioteca (`NavController.shouldTrustIntent`).

Con la aplicación cerrada y una sesión guardada, cualquier enlace abre primero la pantalla de desbloqueo con la huella. Sin sesión iniciada, el enlace no abre ninguna pantalla: espera en el acceso y se abre después de entrar o de crear la cuenta. Cada enlace se abre una sola vez: no se repite al cerrar sesión y volver a entrar, quizá con otro usuario, ni al volver a la aplicación desde recientes; y como `MainActivity` es `singleTask`, un enlace abierto con la aplicación en marcha llega a la misma instancia en lugar de crear otra con su propio estado de sesión. Con la sesión ya desbloqueada, en cambio, el enlace abre la pantalla sin volver a pedirla, porque la aplicación mantiene una sola sesión por proceso y sigue abierta mientras el proceso vive (apartado 5).

Ningún componente reenvía Intents recibidos ni usa `PendingIntent`. La única salida es la invitación, que el usuario comparte con el selector del sistema (`ACTION_SEND` con el código y el enlace como texto).

### 4.4 Las cinco fugas

| Fuga | Medida y comprobación |
|---|---|
| Pantalla | `FLAG_SECURE` en toda la ventana: la vista de recientes no guarda miniatura y no se admiten capturas. Se aplica a toda la ventana, y no a pantallas concretas, porque casi todas muestran rostros: la principal (selfie de la cabecera, avatares de la clasificación y foto de la misión), la del grupo, la del registro y la cámara, cuya vista previa enseña en directo a la persona fotografiada. El detalle de una misión y la invitación muestran el contenido de las misiones, que nombra a personas reales, y los miembros de un grupo. Solo el acceso y la creación de un grupo no muestran nada sensible; no se exceptúan porque marcar pantalla a pantalla obliga a acordarse en cada pantalla nueva, y un olvido deja fotos en la vista de recientes. El coste es que el usuario tampoco puede hacer capturas. No protege de una foto hecha con otro teléfono ni de un servicio de accesibilidad. Comprobado sobre el artefacto firmado en un emulador con Android 14: tras salir a la pantalla de inicio, la vista de recientes muestra la tarjeta de la aplicación vacía, y `adb exec-out screencap` con la aplicación delante no produce imagen |
| Registros | En la variante de publicación el código propio no escribe registros: toda la aplicación escribe a través de un objeto que solo llama a `Log` en depuración, y el interceptor de red solo se añade en depuración. La única excepción es la medida de resiliencia (apartado 4.7). Comprobado con logcat sobre el artefacto, filtrando por el proceso, durante el acceso, la carga de misiones y grupos y el envío de una foto: solo aparecen líneas de las bibliotecas (CameraX, autorrelleno, teclado), y ninguna contiene contraseñas, tokens, direcciones, nombres de usuario ni contenido de las misiones |
| Copias de seguridad | `allowBackup="false"` cierra la copia en la nube; las reglas de `data_extraction_rules.xml` (Android 12 y posteriores) excluyen las preferencias y la base de datos tanto en `cloud-backup` como en `device-transfer`, porque en algunos terminales la bandera no cierra la transferencia directa; `backup_rules.xml` hace lo mismo para Android 11 y anteriores. Las fotos están en la caché, que no se copia. Declarado y verificado en el manifiesto y los recursos del artefacto; no verificado mediante una restauración real |
| Portapapeles | No aplica: la búsqueda de `Clipboard`, `setPrimaryClip` y `SelectionContainer` no devuelve nada, con las apariciones de `Composable` como control positivo. La aplicación no escribe en el portapapeles y sus textos no son seleccionables; el usuario sí puede copiar lo que él mismo escribe en los campos de texto |
| Notificaciones | No aplica: la aplicación no emite notificaciones ni declara `POST_NOTIFICATIONS` |

### 4.5 Reducción y ofuscación

La variante de publicación se construye con R8 (`isMinifyEnabled` e `isShrinkResources`; con AGP 9.2.1 el bloque `optimization` exige una opción experimental). El artefacto decompilado tiene más de 3800 clases, y el código propio aparece renombrado salvo lo que se conserva por necesidad. El proyecto escribe tres grupos de reglas (siete directivas), cada uno con su motivo escrito junto a la regla: los atributos de firma y los tipos genéricos que necesita Retrofit, el paquete `modelo`, porque la serialización funciona por nombre, y la clase de la base de datos, porque Room busca su implementación por nombre. R8 aplica en total 170 directivas: el resto procede de las reglas de la plataforma y de las reglas de consumo de cada biblioteca. No se conserva la medida de resiliencia, para no dejar su nombre en claro, y el mapa de R8 confirma que la clase desaparece; pero R8 integra su código en `MainActivity.onCreate`, y `MainActivity` conserva su nombre porque la declara el manifiesto. La comprobación queda así en la clase por la que empieza cualquier análisis. jadx 1.5.0 no decompila ese método con sus opciones por omisión, y hace falta `--show-bad-code` para verla; es un fallo de la herramienta, no una protección.

Lo que la ofuscación no oculta, comprobado en el artefacto decompilado: la dirección del backend (`https://10.0.2.2:8443/`) y los dos esquemas de enlace profundo; el modelo de datos completo, con los nombres de sus clases y campos (`PeticionLogin`, `PeticionSelfie`, `Mision`, `Grupo`); `MainActivity` y `BaseDatos` con su nombre; la comprobación de firma, con la etiqueta `RESILIENCIA` y el resumen esperado como cadenas; y todos los textos de la interfaz. Ofuscar encarece entender el código, no encontrar la entrada, que el manifiesto anuncia.

### 4.6 Dependencias

El proyecto declara 23 dependencias y en el árbol de la variante de publicación aparecen 330 coordenadas distintas, que corresponden a unos 154 módulos (la cuenta de coordenadas incluye versiones solicitadas y restricciones). Todas las versiones declaradas son fijas, las del catálogo y las de los dos plugins que se declaran fuera de él (KSP y el de serialización), aunque varias se resuelven a versiones superiores porque las sube una dependencia transitiva: `androidx.core:core-ktx`, declarada en la 1.10.1, se resuelve a la 1.18.0. Las que añaden superficie sin que nadie las eligiera son `androidx.profileinstaller`, que trae el único componente exportado que el proyecto no escribió, `androidx.emoji2` (con `startup`), que añade un proveedor no exportado, y `androidx.core`, que declara un permiso con el nombre del paquete. CameraX, que se declara directamente, añade además un servicio no exportado. Ninguna dependencia está asociada a publicidad, analítica o telemetría.

### 4.7 Medida de resiliencia: la firma del artefacto

Al arrancar, la aplicación compara el resumen SHA-256 del certificado con el que está firmada con el del certificado del grupo, y registra el resultado.

| Aspecto | Descripción |
|---|---|
| Contra qué adversario | Quien modifica el APK (para quitar el anclaje, activar los registros o cambiar el backend) y lo redistribuye: tiene que volver a firmarlo, y sin la clave del grupo la firma es otra. La medida lo detecta, pero no lo impide: solo registra, así que el artefacto modificado funciona igual |
| Comprobación | En el artefacto de publicación registra «Firma correcta»; con la variante de depuración, firmada con otra clave, «FIRMA DISTINTA DE LA ESPERADA» con los dos resúmenes |
| Cuánto cuesta eludirla | Se ha eludido desempaquetando el artefacto con apktool, sustituyendo el resumen esperado por el de otra clave, reconstruyéndolo y firmándolo con esa clave: el artefacto modificado registra «Firma correcta». Localizarla no exige análisis: el resumen y la etiqueta `RESILIENCIA` aparecen como cadenas, y R8 deja el código en `MainActivity.onCreate` (apartado 4.5). Con las órdenes ya escritas, la elusión tarda 9 segundos. Hacerla a mano y desde cero, con jadx, apktool y apksigner, lleva unos 10 minutos |
| Qué pasa si se elude | Nada: ningún dato depende de ella. Como no reacciona, tampoco frena a quien vuelve a firmar sin estudiar la aplicación: su artefacto funciona y solo cambia una línea del registro de su propio terminal. Su valor es demostrar que la detección funciona y servir de base a una reacción en una versión posterior |

No reacciona por decisión. Cerrar la aplicación es lo más fácil de parchear, porque basta con quitar la llamada, y dejaría fuera la variante de depuración, firmada con otra clave. Avisar al servidor exigiría una operación nueva en la API, y el servidor no puede fiarse de lo que le cuente un cliente modificado. Escribe con `Log` directamente para poder observarla en la variante publicada, y con ello anuncia que existe y cómo se llama su etiqueta. Se acepta ese precio.

### 4.8 Lista de verificación

| Punto | Estado | Justificación o riesgo asumido |
|---|---|---|
| El artefacto se firma con la clave del grupo, no con la de depuración | Cumplido | Comprobado con `apksigner`; custodia en el apartado 4.1 |
| El artefacto publicado no declara `android:debuggable` | Cumplido | Ausente en el manifiesto del artefacto |
| El artefacto publicado no lleva anclas de confianza de laboratorio | No aplicado | Lleva la autoridad del laboratorio para el dominio del backend, con el anclaje activo, para que el artefacto auditado pueda conectar (apartado 3.1). El almacén del usuario solo está en depuración |
| Ningún componente innecesario está exportado | Cumplido | Dos exportados: `MainActivity` (lanzador y enlaces) y `ProfileInstallReceiver` (protegido por `DUMP`) |
| Cada permiso tiene justificación en una frase | Cumplido | Apartado 4.2 |
| El manifiesto fusionado del artefacto se ha revisado entero | Cumplido | Volcado con `aapt2` y cada elemento ajeno rastreado en el informe de fusión |
| Las entradas por Intent y enlace profundo se validan y se han probado con datos anómalos | Cumplido | El id de misión tiene que ser un entero positivo y el código de invitación seis letras o cifras; lo demás se descarta sin llegar al servidor (apartado 4.3). La validación no resuelve de quién es cada misión: eso lo comprueba, o no, el servidor (apartado 5) |
| Ningún componente reenvía Intents sin comprobar destino | Cumplido | No se reenvía ningún Intent; la invitación se comparte con el selector del sistema. Navigation solo atiende sus extras internos de navegación si la llamada viene de la propia aplicación |
| Los testigos de acción son inmutables y con destino explícito | No aplica | La aplicación no usa `PendingIntent` |
| Las copias de seguridad están controladas, en las dos versiones de las reglas | Cumplido | `allowBackup="false"` y exclusiones en los dos formatos; no verificado con una restauración real |
| No hay registros con información sensible en la versión publicada | Cumplido | Ningún registro del código propio, salvo la línea de la medida de resiliencia; las bibliotecas registran su estado sin datos del usuario |
| Las pantallas sensibles no aparecen en la vista de recientes | Cumplido | `FLAG_SECURE` en toda la ventana, con su justificación en el apartado 4.4 |
| El portapapeles y las notificaciones se han revisado, aunque sea para declarar que no aplican | Cumplido | Revisados, y no aplican: la aplicación no escribe en el portapapeles, sus textos no son seleccionables y no emite notificaciones (apartado 4.4) |
| Las dependencias tienen versión fija y están inventariadas | Cumplido | Apartado 4.6 |
| La reducción de código está activa y cada regla de conservación tiene su motivo | Cumplido | Apartado 4.5 |
| La medida de resiliencia está documentada con su límite y con el tiempo medido | Cumplido | Apartado 4.7 |

## 5. Riesgos asumidos

**Base de datos de misiones sin cifrar.** La tabla `misiones` guarda las misiones que el servidor devuelve al usuario, con su título, descripción, puntos, fecha y propietario. Las filas se reemplazan al recargar y no se eliminan hasta el cierre de sesión o el descarte de una sesión irrecuperable. Es una copia de datos que están en el servidor: su pérdida no tiene coste, y cifrarla exigiría una biblioteca de cifrado transparente y una clave con ventana de validez para no pedir la huella en cada consulta. Se asume en esta versión, con el coste de que quien obtenga los ficheros ve a quién tiene que fotografiar el jugador y en qué situación. La copia de seguridad ya no la incluye (apartado 4.4).

**Clave de las fotos sin autenticación por uso.** Ligar las fotos a la huella, como la sesión, exigiría una autenticación en cada lectura. Se ha optado por una clave que solo funciona con el terminal desbloqueado. Protege frente a quien copia los ficheros (con `run-as` o con un volcado del almacenamiento; la caché no entra en la copia de seguridad) y frente a quien tiene el terminal bloqueado. No protege frente a quien, con el terminal desbloqueado, ejecuta código con la identidad de la aplicación: quien tiene privilegios totales y, en la variante depurable, cualquiera con adb y `run-as`. En Android 8 tampoco protege frente al terminal bloqueado.

**Memoria del proceso.** El token descifrado es necesario mientras se juega. Se asume que quien tiene privilegios totales sobre un terminal con la sesión abierta puede leerlo.

**Token predecible.** El servidor emite como token el base64 de `usuario:segundo de emisión`. Cifrar `sesion.xml` no impide que quien tenga los ficheros lo reconstruya, porque el usuario está en claro en Room y el momento de emisión se acota con la fecha de modificación del fichero. La corrección corresponde al servidor, que debe emitir tokens aleatorios y permitir revocarlos, y se aborda con la autorización en el Bloque IV.

**Autoridad del laboratorio en el artefacto publicado.** El artefacto que se entrega confía en la autoridad del laboratorio para el dominio del backend, porque sin ella no podría conectar con el backend de la auditoría (apartado 3.1). Quien tenga la clave privada de esa autoridad puede emitir certificados que la aplicación acepta como de confianza; el anclaje los rechaza mientras su clave no sea una de las ancladas, es decir, hasta el 30 de junio de 2027. Se asume mientras el backend no tenga dominio ni certificado de una autoridad pública, y en producción esa ancla desaparece.

**Claves ancladas en manos del grupo auditor.** Para que el grupo auditor pueda desplegar un backend que la aplicación acepte, y comprobar también el pin de reserva, recibe los dos certificados con sus claves privadas (apartado 3.1). Con cualquiera de ellas puede suplantar al backend frente a la aplicación en su propia red, y el anclaje no lo detecta, porque las dos claves son las ancladas; frente a él, la reserva no ofrece ninguna protección. Es inevitable en el laboratorio, donde el backend lo despliega quien usa la aplicación. En producción las claves no salen del servidor y de su custodio, y una clave expuesta se retira con el procedimiento de rotación del apartado 3.4. No se entrega la clave de la autoridad.

**Variante de depuración interceptable.** La variante de depuración confía en el almacén del usuario para poder inspeccionar el tráfico durante el desarrollo: quien la tenga y controle el terminal puede leer su tráfico instalando una autoridad propia. Se asume porque no es la que se publica ni la que se entrega para la auditoría.

**Sesión abierta mientras vive el proceso.** Una vez desbloqueada con la huella, la sesión sigue abierta mientras el proceso de la aplicación está vivo, y los enlaces profundos abren sus pantallas sin pedir de nuevo la huella (apartado 4.3). Es la consecuencia de mantener una sola sesión por proceso, que evita que la sesión se divida cuando el sistema recrea la actividad. Pedir la huella en cada enlace obligaría a volver a cifrar la sesión en cada apertura desde fuera.

**Autorización en el servidor.** El enlace profundo acepta cualquier identificador positivo, la API cualquier identificador con un token válido, y el servidor devuelve la misión de otro usuario sin comprobar a quién pertenece. La aplicación no puede corregirlo: quien audita no usa sus pantallas, usa la API. Se aborda en el Bloque IV, junto con el token predecible.

Como la aplicación también escribe en el backend, que el grupo ha ampliado, estas son las operaciones de escritura y lo que el servidor comprueba en cada una (`backend/servidor.py`):

| Operación | Quién puede | Qué comprueba el servidor |
|---|---|---|
| `POST /api/registro` | Cualquiera, sin token | Formato del usuario, contraseña no vacía, nombre y selfie JPEG; que el usuario no exista. Ninguna política de contraseñas ni límite de tamaño del selfie |
| `POST /api/selfie` | El propio usuario | Token válido; que aún no tenga selfie |
| `POST /api/grupos` | Cualquier usuario | Token válido y nombre no vacío; el creador queda como único miembro |
| `POST /api/grupos/unirse` | Cualquier usuario con el código | Token válido y código existente. No limita los intentos, así que los códigos se pueden adivinar |
| `POST /api/grupos/{id}/empezar` | El creador del grupo | Token válido, pertenencia al grupo, que sea el creador, al menos dos miembros y que no haya empezado |
| `POST /api/misiones/{id}/foto` y `/saltar` | El dueño de la misión | Token válido y que la misión sea de ese usuario y de una partida; la foto, un JPEG sin límite de tamaño |
| `POST /api/misiones` | Cualquier usuario | Solo el token: crea una misión libre para quien la pide. Es un resto del proyecto base que la aplicación no usa |

**Lo que la ofuscación no oculta.** El artefacto reducido sigue mostrando la dirección del backend, los esquemas de los enlaces profundos, el modelo de datos completo, la comprobación de firma dentro de `MainActivity` y los textos de la interfaz (apartado 4.5). La ofuscación encarece el análisis, pero no protege ningún secreto, y la aplicación no contiene ninguno: la clave del proveedor de IA está solo en el servidor.

**Portapapeles y notificaciones.** No aplican: la aplicación no escribe en el portapapeles, sus textos no son seleccionables salvo lo que el usuario escribe en los campos de texto, y no emite notificaciones (apartado 4.4).
