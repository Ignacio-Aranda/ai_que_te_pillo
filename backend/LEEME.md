# Backend · AI que te pillo

Parte del backend común de la asignatura, ampliado para el juego: registro con
selfie, grupos con código de invitación, partidas con misiones generadas por IA,
verificación de las fotos y clasificación. Los elementos del proyecto base son
ahora misiones (`/api/misiones`). Sin certificado arranca en **HTTP sin cifrar**,
el punto de partida de la práctica P3.2; desde esa práctica la aplicación solo
habla con él en **modo TLS**, en el puerto 8443 (ver más abajo).

## Requisitos

    servidor.py      requiere Python 3.10 o posterior y el SDK de OpenRouter (`openrouter`)

La asignatura entrega también una versión equivalente en Java; el equipo amplía
solo la de Python.

La IA (generación de misiones y comprobación de fotos) usa el modelo
`anthropic/claude-haiku-5.5` a través de OpenRouter. La clave se pone en un
fichero `backend/.env`, que está excluido del repositorio:

    OPENROUTER_API_KEY=sk-or-...

Sin clave, el servidor arranca en **modo sin IA**: las misiones salen de una
lista fija y las fotos se aceptan sin comprobarlas.

## Puesta en marcha

Con uv, que instala el SDK la primera vez (lo declara la cabecera del script),
en modo TLS, que es el que espera la aplicación:

    PUERTO=8443 CERT=cert.pem CLAVE=clave.pem uv run servidor.py

Sin las variables `CERT` y `CLAVE` arranca en HTTP sin cifrar en el 8080
(`uv run servidor.py`), útil para comparar los dos modos.

Con Python y pip, con las mismas variables para el modo TLS:

    pip install openrouter==1.3.211
    PUERTO=8443 CERT=cert.pem CLAVE=clave.pem python3 servidor.py      # Linux y macOS
    $env:PUERTO=8443; $env:CERT="cert.pem"; $env:CLAVE="clave.pem"; py servidor.py   # Windows

Con Docker, también en modo TLS (`docker-compose.yml` monta esta carpeta en
el contenedor, que lee de ella `cert.pem` y `clave.pem`; tienen que estar
antes de arrancarlo):

    docker compose up --build

Comprobación:

    curl --cacert ca.pem https://localhost:8443/api/salud       # Linux y macOS
    curl.exe --cacert ca.pem https://localhost:8443/api/salud   # Windows

En PowerShell, `curl` es un alias de `Invoke-WebRequest` y no acepta las mismas
opciones: hay que escribir `curl.exe`.

Para cambiar el puerto, la variable `PUERTO` (la aplicación espera el 8443).

## Dirección desde el dispositivo

| Entorno | Dirección base |
|---|---|
| Emulador de Android | `https://10.0.2.2:8443` |
| Dispositivo físico en la misma red | `https://<IP_del_ordenador>:8443`, con el certificado emitido para esa IP (`EXTRA=<IP>`). Exige además recompilar la aplicación con esa dirección en `BASE_URL` y en el dominio de las dos configuraciones de red, y disponer de la clave privada de la autoridad, que no se entrega: el artefacto entregado solo funciona en el emulador |
| Navegador del ordenador | `https://localhost:8443` |

El emulador tiene su propia interfaz de red: `localhost` dentro del emulador es
el propio emulador, no el ordenador. Por eso se usa `10.0.2.2`.

## Usuarios de prueba

| Usuario | Contraseña |
|---|---|
| `ana` | `Practica2024` |
| `luis` | `Practica2024` |

`ana` y `luis` comparten el grupo «Casa rural» (código `K7P2QX`), con la partida
empezada y una misión cada uno. Las cuentas nuevas se crean desde la aplicación
o con `POST /api/registro`. Todos los datos viven en memoria y se pierden al
reiniciar el servidor.

## Endpoints

| Método | Ruta | Autenticación | Descripción |
|---|---|---|---|
| GET | `/api/salud` | no | Comprobación de disponibilidad |
| POST | `/api/registro` | no | Recibe `{usuario, clave, nombre, selfie}` con el selfie en Base64; crea la cuenta y devuelve lo mismo que el acceso |
| POST | `/api/selfie` | Bearer | Recibe `{selfie}` en Base64 y lo guarda si la cuenta aún no tiene (las de ejemplo). 409 si ya tiene |
| GET | `/api/usuarios/{usuario}/selfie` | Bearer | Devuelve el selfie (JPEG) a su dueño y a quien comparte un grupo con él; 404 para el resto o si no tiene |
| POST | `/api/login` | no | Recibe `{usuario, clave}`; devuelve `{token, usuario, nombre}` |
| GET | `/api/misiones` | Bearer | Lista las misiones activas del usuario autenticado, una por grupo con la partida empezada |
| POST | `/api/misiones` | Bearer | Crea una misión a partir de `{titulo, descripcion, puntos}` |
| GET | `/api/misiones/{id}` | Bearer | Devuelve una misión por su identificador |
| GET | `/api/grupos` | Bearer | Lista los grupos del usuario autenticado, con sus miembros |
| POST | `/api/grupos` | Bearer | Crea un grupo a partir de `{nombre, contexto}`; el creador entra como miembro y se genera un código de invitación |
| GET | `/api/invitaciones/{codigo}` | Bearer | Vista previa del grupo de un código, para confirmar antes de unirse |
| POST | `/api/grupos/unirse` | Bearer | Une al usuario autenticado al grupo de `{codigo}`; si la partida ya ha empezado, le genera su misión |
| POST | `/api/grupos/{id}/empezar` | Bearer | Empieza la partida (solo quien creó el grupo, con dos jugadores o más): la IA genera una misión para cada miembro |
| POST | `/api/misiones/{id}/foto` | Bearer | Recibe `{foto}` en Base64; la IA la compara con la misión y con el selfie del objetivo y devuelve `{valida, motivo, puntos}`. Si es válida, suma los puntos y genera otra misión |
| POST | `/api/misiones/{id}/saltar` | Bearer | Resta un punto y genera otra misión |

Ejemplo:

    TOKEN=$(curl -s --cacert ca.pem -X POST https://localhost:8443/api/login \
      -H 'Content-Type: application/json' \
      -d '{"usuario":"ana","clave":"Practica2024"}' | grep -o '"token": "[^"]*' | cut -d'"' -f4)

    curl --cacert ca.pem https://localhost:8443/api/misiones -H "Authorization: Bearer $TOKEN"

## Modo TLS (a partir de la práctica P3.2)

`generar_certificado.sh` crea una autoridad de laboratorio y dos certificados
de servidor firmados por ella:

| Fichero | Qué es | ¿En el repositorio? |
|---|---|---|
| `ca.pem` | La autoridad del laboratorio. La aplicación la lleva en `app/src/main/res/raw/cert_laboratorio.pem`, como ancla del dominio del backend | Solo esa copia |
| `ca-clave.pem` | Su clave privada; solo hace falta para emitir certificados | No |
| `cert.pem`, `clave.pem` | El certificado que sirve el backend (hoja seguida de la autoridad) y su clave | No |
| `cert_reserva.pem`, `clave_reserva.pem` | El certificado de reserva, firmado por la misma autoridad | No |

Los certificados valen para `api.local`, `localhost`, `127.0.0.1` y `10.0.2.2`,
y llevan el identificador de la clave de la autoridad que los firma
(*Authority Key Identifier*). Los clientes estrictos, como Python 3.13 o
posterior, rechazan un certificado sin él; la aplicación y `curl` lo aceptan. Los
emitidos antes de añadirlo al guion se actualizan volviendo a ejecutarlo, sin
cambiar las claves.
El guion imprime al terminar el resumen SHA-256 de la clave pública de los dos
certificados, que es lo que la aplicación ancla en su configuración de red.

**Las claves se conservan.** El guion necesita `ca.pem` y `ca-clave.pem`: si está la autoridad pero no su clave privada, se detiene sin emitir nada, para no sustituirla. Si `clave.pem` o `clave_reserva.pem` ya existen,
el guion vuelve a emitir el certificado con la misma clave, de modo que los
resúmenes anclados no cambian: se puede ejecutar de nuevo, por ejemplo con otra
IP en `EXTRA`. Solo se crea una clave nueva si se retira antes su fichero, y
entonces la aplicación deja de aceptar ese certificado (`Pin verification
failed`) hasta que una versión ancle la clave nueva. Para emitir una clave nueva
sin tocar las actuales, el guion se ejecuta en una carpeta fuera del
repositorio que solo contenga `ca.pem` y `ca-clave.pem`. Emitir una clave nueva
es un paso del procedimiento de rotación del apartado 3.4 del documento de
diseño de seguridad. Las claves privadas no están en el repositorio
(`.gitignore` excluye los `.pem` de `backend/`) y se comparten dentro del
grupo, igual que `.env`.

Para pasar a la clave de reserva sin publicar una versión de la aplicación:

    PUERTO=8443 CERT=cert_reserva.pem CLAVE=clave_reserva.pem uv run servidor.py

Comprobación desde el ordenador, y la cadena completa que sirve el backend:

    curl --cacert ca.pem https://localhost:8443/api/salud
    openssl s_client -showcerts -connect localhost:8443 </dev/null

Sin `--cacert`, la conexión debe fallar: ninguna autoridad del sistema respalda
el certificado.

## Debilidades intencionadas

Este servidor es material docente y contiene fallos puestos a propósito. Se usan
en el Bloque III para razonar sobre defensas y en el Bloque IV como hallazgos a
localizar. **No debe usarse fuera del aula.**

| Debilidad | Dónde se trata |
|---|---|
| Todo el tráfico viaja en claro (modo por defecto, que la aplicación ya no acepta) | P3.2 · sesión 3.5 |
| Contraseñas almacenadas sin resumen ni sal | sesión 3.3 |
| Token predecible: `base64(usuario:tiempo)` | Bloque IV |
| El token no caduca ni se puede revocar | Bloque IV |
| Sin límite de intentos de autenticación | Bloque IV |
| El error distingue «usuario inexistente» de «contraseña incorrecta» | sesión 2.4 · Bloque IV |
| El certificado del modo TLS lo firma una autoridad de laboratorio | Aceptable en el laboratorio, nunca en producción |
| El registro confirma qué usuarios existen (409), no exige ninguna política de contraseñas y no limita el tamaño del selfie ni de las fotos | Bloque IV |
| El contexto del grupo y las fotos llegan al modelo de IA: se pueden usar para inyectarle instrucciones (texto escrito en la foto, contexto manipulado) | Bloque IV |
| En modo sin IA, cualquier foto se da por buena | Solo para desarrollo |
| Los códigos de invitación se generan con un generador no criptográfico, no caducan y se pueden probar sin límite: `/api/invitaciones/{codigo}` responde 404 a los que no existen | Bloque IV |
| `/api/misiones/{id}` no comprueba la propiedad de la misión | Bloque IV |

La última es una referencia directa a la idea de que la autorización debe
comprobarse donde la operación se ejecuta, no donde se ofrece.
