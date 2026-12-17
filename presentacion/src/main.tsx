import { createRoot } from 'react-dom/client'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/jetbrains-mono/latin-700.css'
import './estilos.css'
import App from './App'
import Presentador from './presentador/Presentador'

const esPonente = new URLSearchParams(window.location.search).has('ponente')
document.title = esPonente ? 'Ponente · AI que te pillo' : document.title

// La fuente del juego tiene que estar lista antes del primer dibujo: los
// textos con contorno superponen dos capas y se descuadran si cambia la fuente.
document.fonts.load('40px "Lilita One"').finally(() => {
  createRoot(document.getElementById('raiz')!).render(esPonente ? <Presentador /> : <App />)
})
