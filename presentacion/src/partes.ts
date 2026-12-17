/* ==========================================================================
   LAS CUATRO PARTES Y QUIÉN PRESENTA CADA UNA
   El reparto sigue al de responsabilidades del README: cada uno presenta la
   práctica de la que fue responsable, y Jorge, que coordinó el documento de
   alcance, abre con el juego y el modelo de amenazas.
   ========================================================================== */

export interface Miembro {
  corto: string
  completo: string
  inicial: string
  color: string
  rol: string
  extra: string
}

export interface Parte {
  nivel: number
  icono: string
  corto: string
  titulo: string
  extra?: string
  practica: string
  ponente: Miembro
  /** Tiempo previsto, en segundos. */
  presupuesto: number
}

export const JORGE: Miembro = {
  corto: 'Jorge',
  completo: 'Jorge Varea Durán',
  inicial: 'J',
  color: 'var(--amarillo)',
  rol: 'Autenticación: registro, acceso, token y cierre de sesión',
  extra: 'Custodio de la clave de firma',
}

export const ALE: Miembro = {
  corto: 'Ale',
  completo: 'Alejandro Galán Rita',
  inicial: 'A',
  color: 'var(--verde)',
  rol: 'Almacenamiento local: sesión, Room y borrado al salir',
  extra: 'P3.1 · cifrado en reposo',
}

export const IGNACIO: Miembro = {
  corto: 'Ignacio',
  completo: 'José Ignacio Aranda',
  inicial: 'I',
  color: 'var(--naranja)',
  rol: 'Backend, grupos, misiones y la IA (OpenRouter)',
  extra: 'P3.2 · TLS y anclaje · responsable del certificado',
}

export const GONZALO: Miembro = {
  corto: 'Gonzalo',
  completo: 'Gonzalo Ramos Tarifa',
  inicial: 'G',
  color: 'var(--rojo)',
  rol: 'Cámara con CameraX y enlace de invitación',
  extra: 'P3.3 · componentes, permisos y fugas',
}

export const MIEMBROS = [JORGE, ALE, IGNACIO, GONZALO]

export const PARTES: Parte[] = [
  {
    nivel: 1,
    icono: '🎯',
    corto: 'AMENAZAS',
    titulo: 'El juego y sus enemigos',
    practica: 'Modelo de amenazas',
    ponente: JORGE,
    presupuesto: 125,
  },
  {
    nivel: 2,
    icono: '🔐',
    corto: 'REPOSO',
    titulo: 'Datos en reposo',
    extra: '+ los riesgos que aceptamos',
    practica: 'P3.1',
    ponente: ALE,
    presupuesto: 180,
  },
  {
    nivel: 3,
    icono: '📡',
    corto: 'TRÁNSITO',
    titulo: 'Datos en tránsito',
    practica: 'P3.2',
    ponente: IGNACIO,
    presupuesto: 180,
  },
  {
    nivel: 4,
    icono: '🛡️',
    corto: 'SUPERFICIE',
    titulo: 'Superficie y resiliencia',
    extra: '+ qué haríamos distinto',
    practica: 'P3.3',
    ponente: GONZALO,
    presupuesto: 180,
  },
]
