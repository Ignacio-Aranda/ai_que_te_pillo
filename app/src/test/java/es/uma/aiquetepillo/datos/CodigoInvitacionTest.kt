package es.uma.aiquetepillo.datos

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Validación del código de invitación que llega por el enlace
 * aiquetepillo://unirse/{codigo} o se escribe a mano (P3.3, paso 4).
 */
class CodigoInvitacionTest {

    @Test
    fun aceptaUnCodigoBienFormado() {
        assertEquals("K7P2QX", codigoDeInvitacion("K7P2QX"))
    }

    @Test
    fun normalizaEspaciosYMinusculas() {
        assertEquals("K7P2QX", codigoDeInvitacion("  k7p2qx \n"))
    }

    @Test
    fun rechazaLongitudesDistintasDeSeis() {
        assertNull(codigoDeInvitacion(""))
        assertNull(codigoDeInvitacion("K7P2Q"))
        assertNull(codigoDeInvitacion("K7P2QXX"))
        assertNull(codigoDeInvitacion("A".repeat(67)))
    }

    @Test
    fun rechazaSimbolosYRecorridos() {
        assertNull(codigoDeInvitacion("K7'2QX"))
        assertNull(codigoDeInvitacion("\"K7P2Q"))
        assertNull(codigoDeInvitacion("../../"))
        assertNull(codigoDeInvitacion("K7P 2Q"))
        assertNull(codigoDeInvitacion("K7P%2F"))
    }

    @Test
    fun rechazaLetrasQueNoSonAscii() {
        // uppercase() convertiría la «ı» turca en «I» y la «ſ» en «S»
        assertNull(codigoDeInvitacion("k7p2qı"))
        assertNull(codigoDeInvitacion("K7P2Qſ"))
        assertNull(codigoDeInvitacion("ÑÑÑÑÑÑ"))
    }
}
