package es.uma.aiquetepillo.datos

import android.util.Log
import es.uma.aiquetepillo.BuildConfig

/* ==========================================================================
   LOS REGISTROS DE LA APLICACIÓN (P3.3)

   En la variante que se publica no hay registros. Toda la aplicación escribe
   a través de este objeto, que solo llama a Log si la compilación es de
   depuración: así no depende de acordarse de quitar cada línea, y tampoco de
   que R8 elimine las llamadas, que no lo hace por sí mismo.

   Los mensajes ya no llevan datos del usuario (P3.1), pero sí el tipo y el
   mensaje de las excepciones, que en un fallo de TLS o del almacén de claves
   describen el entorno. Valen mientras se desarrolla y sobran en el artefacto
   publicado.

   La única excepción es la medida de resiliencia (Resiliencia.kt), que escribe
   con Log directamente para poder observarla en la variante publicada.
   ========================================================================== */
object Registro {

    fun d(etiqueta: String, mensaje: String) {
        if (BuildConfig.DEBUG) Log.d(etiqueta, mensaje)
    }

    fun w(etiqueta: String, mensaje: String) {
        if (BuildConfig.DEBUG) Log.w(etiqueta, mensaje)
    }
}
