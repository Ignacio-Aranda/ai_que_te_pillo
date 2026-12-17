import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DIAPOS } from './mazo'

/* ==========================================================================
   NAVEGACIÓN COMPARTIDA
   La ventana de la presentación y la de ponente se sincronizan por un
   BroadcastChannel: avanzar en cualquiera de las dos mueve las dos.
   La posición se guarda en el hash (#diapositiva.paso) para sobrevivir a una
   recarga.
   ========================================================================== */

export interface Posicion {
  indice: number
  paso: number
}

const CANAL = 'ai-que-te-pillo-presentacion'

export function leerHash(): Posicion {
  const m = /^#(\d+)(?:\.(\d+))?/.exec(window.location.hash)
  if (!m) return { indice: 0, paso: 0 }
  const indice = Math.min(DIAPOS.length - 1, Math.max(0, Number(m[1]) - 1))
  const paso = Math.min(DIAPOS[indice].pasos - 1, Math.max(0, Number(m[2] ?? 0)))
  return { indice, paso }
}

export function useNavegacion({ escribirHash }: { escribirHash: boolean }) {
  const [pos, setPos] = useState<Posicion>(leerHash)
  const ref = useRef(pos)
  const canal = useMemo(() => ('BroadcastChannel' in window ? new BroadcastChannel(CANAL) : null), [])

  const aplicar = useCallback(
    (nueva: Posicion, emitir = true) => {
      ref.current = nueva
      setPos(nueva)
      if (emitir) canal?.postMessage({ tipo: 'pos', ...nueva })
    },
    [canal],
  )

  useEffect(() => {
    if (!canal) return
    canal.onmessage = (e) => {
      const d = e.data
      if (d?.tipo === 'pos') aplicar({ indice: d.indice, paso: d.paso }, false)
      // Una ventana nueva pregunta dónde estamos; responde la de la presentación.
      if (d?.tipo === 'hola' && escribirHash) canal.postMessage({ tipo: 'pos', ...ref.current })
    }
    if (!escribirHash) canal.postMessage({ tipo: 'hola' })
    return () => {
      canal.onmessage = null
    }
  }, [canal, aplicar, escribirHash])

  useEffect(() => {
    if (!escribirHash) return
    const h = `#${pos.indice + 1}${pos.paso ? '.' + pos.paso : ''}`
    if (window.location.hash !== h) history.replaceState(null, '', h)
  }, [pos, escribirHash])

  const siguiente = useCallback(() => {
    const { indice, paso } = ref.current
    if (paso < DIAPOS[indice].pasos - 1) aplicar({ indice, paso: paso + 1 })
    else if (indice < DIAPOS.length - 1) aplicar({ indice: indice + 1, paso: 0 })
  }, [aplicar])

  const anterior = useCallback(() => {
    const { indice, paso } = ref.current
    if (paso > 0) aplicar({ indice, paso: paso - 1 })
    else if (indice > 0) aplicar({ indice: indice - 1, paso: DIAPOS[indice - 1].pasos - 1 })
  }, [aplicar])

  const ir = useCallback((indice: number, paso = 0) => aplicar({ indice, paso }), [aplicar])

  return { pos, siguiente, anterior, ir }
}

/** Atajos de teclado comunes a las dos ventanas. */
export function useTeclado(acciones: {
  siguiente: () => void
  anterior: () => void
  ir: (i: number) => void
  extra?: (e: KeyboardEvent) => boolean
}) {
  const a = useRef(acciones)
  a.current = acciones
  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (a.current.extra?.(e)) return
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
        case 'Enter':
          e.preventDefault()
          a.current.siguiente()
          break
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
        case 'Backspace':
          e.preventDefault()
          a.current.anterior()
          break
        case 'Home':
          a.current.ir(0)
          break
        case 'End':
          a.current.ir(DIAPOS.length - 1)
          break
      }
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [])
}
