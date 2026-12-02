# =============================================================================
#  Reglas de conservación de R8 (P3.3)
#
#  Cada regla lleva su motivo. Las de AndroidX, OkHttp, Retrofit y kotlinx no
#  se escriben aquí: las bibliotecas traen las suyas y R8 las aplica solo (se
#  ven todas en app/build/outputs/mapping/release/configuration.txt).
#
#  No se conserva nada "por si acaso": cada nombre conservado queda en claro
#  en el artefacto que se publica.
# =============================================================================


# 1. Retrofit construye ApiServicio por reflexión y lee las firmas genéricas
#    de sus métodos suspend para saber qué tipo deserializar. Sin estos
#    atributos falla con un error de tipo genérico.
-keepattributes Signature, InnerClasses, EnclosingMethod
-keepattributes RuntimeVisibleAnnotations, AnnotationDefault

-keep,allowobfuscation,allowshrinking interface retrofit2.Call
-keep,allowobfuscation,allowshrinking class kotlin.coroutines.Continuation


# 2. El modelo se serializa por nombre: kotlinx.serialization escribe y lee
#    el JSON con el nombre de cada propiedad, y el backend espera esos
#    nombres. Consecuencia, declarada en el documento de diseño: en el
#    artefacto reducido el modelo de datos se lee entero, con sus nombres.
-keep,includedescriptorclasses class es.uma.aiquetepillo.modelo.** { *; }
-keepclassmembers class es.uma.aiquetepillo.modelo.** {
    *** Companion;
}


# 3. Room genera la implementación de BaseDatos (BaseDatos_Impl) y la busca
#    por su nombre a partir del de la clase original.
-keep class * extends androidx.room.RoomDatabase { <init>(); }


# No se añade -keep para la medida de resiliencia: no se usa por reflexión, y
# conservarla dejaría su nombre y el de sus métodos en claro en el artefacto.
