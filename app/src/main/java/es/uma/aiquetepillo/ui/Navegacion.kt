package es.uma.aiquetepillo.ui

import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import androidx.navigation.NavController
import es.uma.aiquetepillo.VistaModelo
import es.uma.aiquetepillo.datos.Registro
import es.uma.aiquetepillo.modelo.EstadoUi
import es.uma.aiquetepillo.modelo.Grupo
import es.uma.aiquetepillo.modelo.MotivoError

/**
 * Navegación entre pantallas. ESTÁ TERMINADA: no hace falta tocarla en P2.2.
 *
 * En la práctica P2.3 se ampliará con argumentos de ruta y enlaces profundos,
 * y se comprobará que la navegación no es un control de seguridad (sesión 2.5.3).
 */
@Composable
fun Navegacion(vistaModelo: VistaModelo, enlace: Uri? = null, onEnlaceUsado: () -> Unit = {}) {
    val navController = rememberNavController()
    val estadoLogin by vistaModelo.estadoLogin.collectAsState()
    val estadoLista by vistaModelo.estadoLista.collectAsState()
    val estadoDetalle by vistaModelo.estadoDetalle.collectAsState()
    val fotos by vistaModelo.fotos.collectAsState()
    val estadoGrupos by vistaModelo.estadoGrupos.collectAsState()
    val estadoInvitacion by vistaModelo.estadoInvitacion.collectAsState()
    val estadoAltaGrupo by vistaModelo.estadoAltaGrupo.collectAsState()
    val estadoRegistro by vistaModelo.estadoRegistro.collectAsState()
    val selfie by vistaModelo.selfie.collectAsState()
    val estadoSelfie by vistaModelo.estadoSelfie.collectAsState()
    val selfies by vistaModelo.selfies.collectAsState()
    val estadoPartida by vistaModelo.estadoPartida.collectAsState()
    val estadoMision by vistaModelo.estadoMision.collectAsState()
    val usuario = (estadoLogin as? EstadoUi.Exito)?.datos?.usuario

    // Con una sesión guardada se empieza en la lista. Es también la pantalla a
    // la que se vuelve desde un enlace profundo abierto con la app cerrada.
    val inicio = remember { if (estadoLogin is EstadoUi.Exito) "lista" else "login" }
    val rutaActual = navController.currentBackStackEntryAsState().value?.destination?.route

    /*
     * Enlaces profundos aiquetepillo://mision/{id} y aiquetepillo://unirse/{codigo}.
     * No se declaran como navDeepLink porque la navegación los leería del intent
     * de la actividad cada vez que se crea, y se crea de nuevo tras la puerta
     * biométrica: al volver a entrar se abría otra vez un enlace ya usado, quizá
     * de otro usuario. El enlace llega de MainActivity, se abre una sola vez y,
     * si no hay sesión, espera a que se entre o se cree la cuenta.
     */
    LaunchedEffect(enlace, usuario, rutaActual) {
        val uri = enlace ?: return@LaunchedEffect
        if (usuario == null || rutaActual == null || rutaActual == "login" || rutaActual == "registro") return@LaunchedEffect
        onEnlaceUsado()
        destinoDeEnlace(uri)?.let { navController.navigate(it) }
    }

    // Si el servidor ya no reconoce la sesión (por ejemplo, porque se ha
    // reiniciado), el modelo de vista la cierra y aquí se vuelve al acceso
    LaunchedEffect(estadoLogin) {
        val caducada = (estadoLogin as? EstadoUi.Error)?.motivo == MotivoError.SesionCaducada
        val ruta = navController.currentDestination?.route
        if (caducada && ruta != null && ruta != "login") {
            navController.navigate("login") { popUpTo(navController.graph.id) { inclusive = true } }
        }
    }

    NavHost(navController = navController, startDestination = inicio) {

        composable("login") {
            PantallaLogin(
                estado = estadoLogin,
                onEntrar = { usuario, clave -> vistaModelo.entrar(usuario, clave) },
                onRegistro = {
                    vistaModelo.olvidarRegistro()
                    navController.navigate("registro")
                }
            )
            // La navegación es un efecto: dentro de LaunchedEffect se lanza una
            // sola vez por cambio de estado, no en cada redibujado de la pantalla.
            LaunchedEffect(estadoLogin) {
                if (estadoLogin is EstadoUi.Exito) {
                    navController.navigate("lista") {
                        popUpTo("login") { inclusive = true }
                    }
                }
            }
        }

        composable("registro") {
            PantallaRegistro(
                estado = estadoRegistro,
                selfie = selfie,
                onHacerSelfie = { navController.navigate("selfie") },
                onCrear = { usuario, clave, nombre -> vistaModelo.registrarse(usuario, clave, nombre) },
                onVolver = { navController.popBackStack() }
            )
            // Al crear la cuenta la sesión queda iniciada, como al entrar
            LaunchedEffect(estadoLogin) {
                if (estadoLogin is EstadoUi.Exito) {
                    navController.navigate("lista") {
                        popUpTo("login") { inclusive = true }
                    }
                }
            }
        }

        // Sin enlace profundo, igual que la cámara de las misiones
        composable("selfie") {
            PantallaCamara(
                fichero = vistaModelo.ficheroSelfie(),
                frontal = true,
                titulo = "¡SONRÍE!",
                onHecha = {
                    vistaModelo.selfieHecho()
                    navController.popBackStack()
                },
                onVolver = { navController.popBackStack() }
            )
        }

        // Selfie de una cuenta que no lo tiene: se sube en cuanto se hace
        composable("subir-selfie") {
            PantallaCamara(
                fichero = vistaModelo.ficheroSelfie(),
                frontal = true,
                titulo = "¡SONRÍE!",
                onHecha = {
                    vistaModelo.subirSelfie()
                    navController.popBackStack()
                },
                onVolver = { navController.popBackStack() }
            )
        }

        composable("lista") {
            PantallaLista(
                usuario = usuario.orEmpty(),
                nombre = (estadoLogin as? EstadoUi.Exito)?.datos?.nombre.orEmpty(),
                estado = estadoLista,
                fotos = fotos,
                selfies = selfies,
                grupos = estadoGrupos,
                resultado = estadoMision,
                onRecargar = {
                    vistaModelo.cargarMisiones()
                    vistaModelo.cargarGrupos()
                },
                onSalir = {
                    vistaModelo.salir()
                    navController.navigate("login") {
                        popUpTo("lista") { inclusive = true }
                    }
                },
                onAbrir = { identificador -> navController.navigate("mision/$identificador") },
                onHacerFoto = { identificador -> navController.navigate("camara/$identificador") },
                onEnviarFoto = { identificador -> vistaModelo.enviarFoto(identificador) },
                onElegir = { vistaModelo.olvidarResultadoMision() },
                onSaltar = { identificador -> vistaModelo.saltarMision(identificador) },
                onCrearGrupo = {
                    vistaModelo.olvidarAltaGrupo()
                    navController.navigate("nuevo-grupo")
                },
                onUnirse = {
                    vistaModelo.olvidarAltaGrupo()
                    navController.navigate("unirse")
                },
                onAbrirGrupo = { identificador ->
                    vistaModelo.olvidarAltaGrupo()
                    navController.navigate("grupo/$identificador")
                }
            )
        }

        composable(
            route = "grupo/{id}",
            arguments = listOf(navArgument("id") { type = NavType.IntType })
        ) { entrada ->
            val id = entrada.arguments?.getInt("id") ?: 0
            // Siempre al abrir: puede haber entrado alguien desde la última vez
            LaunchedEffect(Unit) { vistaModelo.cargarGrupos() }
            PantallaGrupo(
                grupo = (estadoGrupos as? EstadoUi.Exito)?.datos?.find { it.id == id },
                cargando = estadoGrupos is EstadoUi.Reposo || estadoGrupos is EstadoUi.Cargando,
                usuario = usuario,
                partida = estadoPartida,
                selfies = selfies,
                estadoSelfie = estadoSelfie,
                onEmpezar = { vistaModelo.empezarPartida(it) },
                onHacerSelfie = { navController.navigate("subir-selfie") },
                onVolver = { navController.popBackStack() }
            )
        }

        composable("nuevo-grupo") {
            PantallaCrearGrupo(
                estado = estadoAltaGrupo,
                onCrear = { nombre, contexto -> vistaModelo.crearGrupo(nombre, contexto) },
                onVolver = { navController.popBackStack() }
            )
            AbrirGrupoAlTerminar(estadoAltaGrupo, "nuevo-grupo", navController, vistaModelo)
        }

        /*
         * Destino del enlace de invitación (aiquetepillo://unirse/{codigo}). El
         * enlace solo rellena el código: la pantalla enseña el grupo y no une a
         * nadie hasta que se pulsa UNIRSE.
         */
        composable(
            route = "unirse?codigo={codigo}",
            arguments = listOf(navArgument("codigo") { type = NavType.StringType; defaultValue = "" })
        ) { entrada ->
            PantallaUnirse(
                codigoInicial = entrada.arguments?.getString("codigo").orEmpty(),
                usuario = (estadoLogin as? EstadoUi.Exito)?.datos?.usuario,
                invitacion = estadoInvitacion,
                union = estadoAltaGrupo,
                onBuscar = { vistaModelo.verInvitacion(it) },
                onUnirse = { vistaModelo.unirse(it) },
                onVolver = { navController.popBackStack() }
            )
            AbrirGrupoAlTerminar(estadoAltaGrupo, "unirse?codigo={codigo}", navController, vistaModelo)
        }

        // Sin enlace profundo: la cámara solo se abre desde la propia aplicación
        composable(
            route = "camara/{id}",
            arguments = listOf(navArgument("id") { type = NavType.IntType })
        ) { entrada ->
            val id = entrada.arguments?.getInt("id") ?: 0
            PantallaCamara(
                fichero = vistaModelo.ficheroFoto(id),
                onHecha = {
                    vistaModelo.fotoHecha(id)
                    navController.popBackStack()
                },
                onVolver = { navController.popBackStack() }
            )
        }

        // Destino también del enlace aiquetepillo://mision/{id}
        composable(
            route = "mision/{id}",
            arguments = listOf(navArgument("id") { type = NavType.IntType })
        ) { entrada ->
            // El id puede llegar de fuera, por el enlace profundo. El tipo entero
            // descarta lo que no es un número; aquí se descarta lo que no puede
            // ser el id de una misión (P3.3, paso 4). No se ignora en silencio:
            // se vuelve a la pantalla anterior sin pedir nada al servidor.
            val id = entrada.arguments?.getInt("id")?.takeIf { it > 0 }
            if (id == null) {
                LaunchedEffect(Unit) {
                    Registro.d("Navegacion", "Enlace de misión descartado: identificador no válido")
                    if (!navController.popBackStack()) navController.navigate(inicio)
                }
                return@composable
            }
            PantallaDetalle(
                id = id,
                estado = estadoDetalle,
                onCargar = { vistaModelo.cargarDetalle(it) },
                onVolver = { navController.popBackStack() }
            )
        }
    }
}

/**
 * La ruta a la que lleva un enlace profundo, o null si no es uno de los nuestros.
 * Como antes con navDeepLink, el id de una misión tiene que ser un entero.
 */
private fun destinoDeEnlace(uri: Uri): String? {
    if (uri.scheme != "aiquetepillo") return null
    val valor = uri.pathSegments.singleOrNull() ?: return null
    return when (uri.host) {
        "mision" -> valor.toIntOrNull()?.let { "mision/$it" }
        "unirse" -> "unirse?codigo=${Uri.encode(valor)}"
        else -> null
    }
}

/** Cuando se ha creado un grupo o se ha entrado en él, sustituye el formulario por el grupo. */
@Composable
private fun AbrirGrupoAlTerminar(
    estado: EstadoUi<Grupo>,
    rutaFormulario: String,
    navController: NavController,
    vistaModelo: VistaModelo
) {
    LaunchedEffect(estado) {
        if (estado is EstadoUi.Exito) {
            navController.navigate("grupo/${estado.datos.id}") {
                popUpTo(rutaFormulario) { inclusive = true }
            }
            vistaModelo.olvidarAltaGrupo()
        }
    }
}
