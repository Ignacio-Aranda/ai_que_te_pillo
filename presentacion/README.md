# Presentación del Bloque III · AI que te pillo

Presentación en React con la estética de la app: la misma paleta (`ui/theme/Color.kt`), la fuente Lilita One y las mismas piezas de `ui/juego/Componentes.kt` (texto con contorno, botones con labio, pastillas, tarjetas y la barra de pestañas). Lleva modelos 3D hechos con primitivas (react-three-fiber), así que no carga nada de fuera.

## Arrancar

```bash
cd presentacion
npm install
npm run dev
```

Se abre en `http://localhost:5173`.

## Llevarla a clase

```bash
npm run build
```

Genera **un único fichero**, `dist/index.html` (unos 1,8 MB), con las fuentes, el 3D y las notas dentro. Se abre con doble clic desde un USB, sin servidor ni conexión. Si el ordenador del aula no tiene WebGL, los modelos 3D se sustituyen por su emoji y el resto funciona igual.

## Teclas

| Tecla | Acción |
|---|---|
| → · espacio · Av Pág · clic | Siguiente paso o diapositiva (los mandos de presentación funcionan) |
| ← · Re Pág | Anterior |
| 1 · 2 · 3 · 4 | Saltar al inicio de cada parte |
| F | Pantalla completa |
| P | Abrir la **vista de ponente** en otra ventana |
| N | Mostrar u ocultar las notas en la propia diapositiva |
| Inicio · Fin | Primera o última diapositiva |

La vista de ponente (también en `?ponente`) va sincronizada con la presentación: diapositiva actual y siguiente, notas y un cronómetro por parte con el tiempo previsto. Con el portátil en modo «pantalla extendida», la presentación va al proyector y la vista de ponente se queda en el portátil. El cronómetro arranca al avanzar por primera vez.

## Reparto y tiempos

| Parte | Presenta | Diapositivas | Previsto |
|---|---|---|---|
| 1 · El juego y sus enemigos (modelo de amenazas) | Jorge | 1–5 | 2:05 |
| 2 · P3.1 Datos en reposo + riesgos asumidos | Ale | 6–11 | 3:00 |
| 3 · P3.2 Datos en tránsito | Ignacio | 12–16 | 3:00 |
| 4 · P3.3 Superficie y resiliencia + qué haríamos distinto | Gonzalo | 17–23 | 3:10 |

Total previsto: unos 11:15, dentro de los 10–12 minutos. Las diapositivas no dicen quién presenta cada parte; el reparto solo aparece en la vista de ponente y en las notas.

## Dónde se cambia cada cosa

| Qué | Fichero |
|---|---|
| Orden de las diapositivas, pasos, tiempos y **notas de cada ponente** | `src/mazo.tsx` |
| Nombres, colores y presupuesto de tiempo por parte | `src/partes.ts` |
| Portada, pantallas de nivel y cierre | `src/diapositivas/Especiales.tsx` |
| Parte 1 (Jorge) | `src/diapositivas/Parte1.tsx` |
| Parte 2 (Ale) | `src/diapositivas/Parte2.tsx` |
| Parte 3 (Ignacio) | `src/diapositivas/Parte3.tsx` |
| Parte 4 (Gonzalo) | `src/diapositivas/Parte4.tsx` |
| Piezas con el estilo de la app | `src/componentes/Juego.tsx`, `src/estilos.css` |
| La app dentro del teléfono | `src/componentes/Telefono.tsx` |
| Modelos 3D | `src/tres/Modelos.tsx` |

Todo el contenido sale del documento de diseño de seguridad (`entregable/bloque3/documento_diseno_seguridad.md`). La diapositiva «Si empezáramos de nuevo…» recoge lo que el propio documento deja pendiente (tokens, autorización, cifrado de Room, dominio público, una resiliencia que reaccione); repasadla y ajustadla a lo que de verdad pensáis.

## Licencias

Lilita One y Nunito (OFL) y JetBrains Mono (OFL). La de Lilita One está en `licencias/LilitaOne-OFL.txt`.
