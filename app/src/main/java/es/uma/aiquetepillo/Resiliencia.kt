package es.uma.aiquetepillo

import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.util.Log
import java.security.MessageDigest

/* ==========================================================================
   MEDIDA DE RESILIENCIA: LA FIRMA DEL PROPIO ARTEFACTO (P3.3)

   Al arrancar, la aplicación calcula el resumen SHA-256 del certificado con
   el que está firmada y lo compara con el del certificado del grupo.

   Contra qué protege: contra quien toma el APK, lo modifica (quita el
   anclaje, activa los registros, cambia la dirección del backend) y lo
   redistribuye. Para instalarlo tiene que volver a firmarlo, y sin la clave
   del grupo la firma es otra.

   Su límite: el resumen esperado es una cadena legible en el artefacto, igual
   que la etiqueta RESILIENCIA. Quien ya va a volver a firmar puede sustituir
   esa cadena por el resumen de su propia clave, o borrar la llamada de
   MainActivity. No protege ningún dato y no bloquea: solo registra.

   Escribe con Log directamente, y no con Registro, para poder observarla en
   la variante publicada. El precio es que el artefacto anuncia en el
   registro que la medida existe.
   ========================================================================== */
object Resiliencia {

    private const val ETIQUETA = "RESILIENCIA"

    /** Resumen SHA-256 del certificado del grupo (apksigner verify --print-certs). */
    private const val FIRMA_ESPERADA = "ea03064647ffabf68d45acbf65d95b73634ca1c87ac60b18a7c719762f7c7ecb"

    fun comprobar(contexto: Context) {
        val actual = resumenDeLaFirma(contexto)
        when {
            actual == null -> Log.w(ETIQUETA, "No se ha podido leer la firma del artefacto")
            actual.equals(FIRMA_ESPERADA, ignoreCase = true) -> Log.w(ETIQUETA, "Firma correcta")
            else -> {
                // Se registra y no se bloquea: cerrar la aplicación sería lo más
                // fácil de parchear y dejaría fuera las compilaciones de
                // depuración, firmadas con otra clave.
                Log.w(ETIQUETA, "FIRMA DISTINTA DE LA ESPERADA")
                Log.w(ETIQUETA, "  esperada: $FIRMA_ESPERADA")
                Log.w(ETIQUETA, "  real:     $actual")
            }
        }
    }

    private fun resumenDeLaFirma(contexto: Context): String? = try {
        val gestor = contexto.packageManager
        val firmas = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            gestor.getPackageInfo(contexto.packageName, PackageManager.GET_SIGNING_CERTIFICATES)
                .signingInfo?.apkContentsSigners
        } else {
            @Suppress("DEPRECATION")
            gestor.getPackageInfo(contexto.packageName, PackageManager.GET_SIGNATURES).signatures
        }
        firmas?.firstOrNull()?.let { firma ->
            MessageDigest.getInstance("SHA-256")
                .digest(firma.toByteArray())
                .joinToString("") { "%02x".format(it) }
        }
    } catch (e: Exception) {
        Log.w(ETIQUETA, "Error al leer la firma: ${e.javaClass.simpleName}")
        null
    }
}
