# AI que te pillo · Nota de puesta en marcha

Grupo L · Seguridad en Entornos Móviles, curso 2026/27 · Entrega del Bloque III

## Artefacto

| Dato | Valor |
|---|---|
| Fichero | `app-release.apk` (publicación, firmada y reducida) · paquete `es.uma.aiquetepillo` 1.0 · Android 8.0 o posterior |
| SHA-256 del fichero | `9620e3faf8db902450107548f1914e9e974ef7f0612f34c0277efd0398279a4f` (`shasum -a 256 app-release.apk`; en Windows, `Get-FileHash`, ignorando mayúsculas) |
| SHA-256 del certificado | `ea03064647ffabf68d45acbf65d95b73634ca1c87ac60b18a7c719762f7c7ecb` (`CN=AI que te pillo, OU=Grupo L`; `apksigner verify --print-certs app-release.apk`, en build-tools del SDK) |

## 1. Backend

Con uv basta (la primera vez descarga el paquete `openrouter`, con conexión a Internet). Sin uv: Python 3.10 o posterior en un entorno virtual (`python3 -m venv .venv`, activarlo con `. .venv/bin/activate` o, en Windows, `.venv\Scripts\Activate.ps1`, y `pip install openrouter==1.3.211`). Desde la carpeta `backend`, que ya contiene los certificados:

    PUERTO=8443 CERT=cert.pem CLAVE=clave.pem uv run servidor.py                      # Linux y macOS (o python3 en lugar de uv run)
    $env:PUERTO=8443; $env:CERT="cert.pem"; $env:CLAVE="clave.pem"; py servidor.py    # Windows

Con Docker, en lugar de lo anterior: `docker compose up --build`, desde la misma carpeta.

En otra terminal, también desde `backend`: `curl --cacert ca.pem https://localhost:8443/api/salud` (en Windows, `curl.exe`) debe responder `{"estado": "ok", …}`. Sin clave de OpenRouter funciona en modo sin IA: misiones de una lista fija y fotos aceptadas sin comprobarlas; para usar el modelo, poned vuestra propia clave en `backend/.env` (`OPENROUTER_API_KEY=...`). Los datos viven en memoria: cada reinicio vuelve al estado inicial.

## 2. Emulador

La aplicación espera el backend en `https://10.0.2.2:8443/`, el ordenador anfitrión visto desde el emulador; en un dispositivo físico no conecta. Si la aplicación responde «No se ha podido conectar» con el backend en marcha, en Windows suele ser el cortafuegos o un adaptador de WSL, VirtualBox o Docker: permitid Python o Docker en las redes privadas. `adb` está en platform-tools del SDK.

- **PIN y huella.** El emulador necesita un PIN de bloqueo y una huella registrada (Ajustes › Seguridad: primero el PIN, después la huella, ejecutando `adb emu finger touch 1` durante el registro hasta completarlo).
- **Instalar.** `adb install app-release.apk`. Si falla con `INSTALL_FAILED_UPDATE_INCOMPATIBLE`, otra firma del mismo paquete está instalada: `adb uninstall es.uma.aiquetepillo` y repetir.
- **Proxy.** Si hay uno configurado, retirarlo con `adb shell settings put global http_proxy :0` (se deshace con `adb shell settings delete global http_proxy`).
- **Entrar.** Abrir «AI que te pillo» y entrar con las credenciales de abajo. La aplicación muestra «Proteger tu sesión»: pulsar Confirmar y, con el diálogo de huella del sistema en pantalla, ejecutar `adb emu finger touch 1` y después `adb emu finger remove 1`. Debe aparecer la misión activa («Pilla a Luis bebiendo agua» para `ana`) y, en la pestaña de grupos, «Casa rural».
- **Registro.** La aplicación no escribe registros propios salvo la comprobación de su firma: tras abrirla, `adb logcat -d -s RESILIENCIA` muestra `Firma correcta`.

## 3. Credenciales de prueba

`ana` / `Practica2024` y `luis` / `Practica2024`, que comparten el grupo «Casa rural» (código `K7P2QX`) con una misión activa cada uno. También se pueden crear cuentas con «REGÍSTRATE».

## 4. Certificado y anclaje

Para `10.0.2.2`, la aplicación confía en la autoridad del laboratorio (`ca.pem`) y ancla la clave pública del servidor: solo acepta la de `cert.pem` o la de `cert_reserva.pem`. Los certificados entregados cumplen las dos condiciones. No se entrega la clave privada de la autoridad, así que no se pueden emitir certificados nuevos que la aplicación acepte: `generar_certificado.sh` se detiene en esta carpeta, y en una carpeta vacía crea otra autoridad y otras claves, que la aplicación rechaza. Para probar el anclaje de reserva, detener el backend (Ctrl+C) y arrancarlo con `PUERTO=8443 CERT=cert_reserva.pem CLAVE=clave_reserva.pem uv run servidor.py` (Windows: `$env:PUERTO=8443; $env:CERT="cert_reserva.pem"; $env:CLAVE="clave_reserva.pem"; py servidor.py`; con Docker, cambiar en `docker-compose.yml` `CERT` y `CLAVE` por `/certificados/cert_reserva.pem` y `/certificados/clave_reserva.pem`); tras volver a entrar (`adb shell pm clear es.uma.aiquetepillo`), el acceso debe funcionar igual.
