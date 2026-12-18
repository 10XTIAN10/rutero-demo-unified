# Implementación de Amplitude — Rutero (demo turismo/tours)

## Datos del proyecto

| Campo | Valor |
|---|---|
| Proyecto Amplitude (API Key) | `458dd9d688f8cf55b1df31bd22217671` |
| Repositorio GitHub | https://github.com/10XTIAN10/rutero-demo-unified |
| URL pública (GitHub Pages) | https://10xtian10.github.io/rutero-demo-unified/ |
| Rama / deploy | `main` (deploy directo desde raíz, GitHub Pages) |

## SDK utilizado
**Unified Script** (CDN, sin bundler) — API Key: `458dd9d6...`

Instalación en el `<head>`, en este orden:
```html
<script src="https://cdn.amplitude.com/script/API_KEY.js"></script>
<script src="https://cdn.amplitude.com/script/API_KEY.engagement.js"></script>
<script src="https://unpkg.com/@amplitude/experiment-js-client@1.21.3/dist/experiment.umd.js"></script>
```

## Productos activos

| Producto | Estado | Cómo está implementado |
|---|---|---|
| Analytics | ✅ Activo | Unified Script + `autocapture` completo |
| Session Replay | ✅ Activo | `window.amplitude.add(window.sessionReplay.plugin({ sampleRate: 1 }))`, antes de `init()` |
| Guides & Surveys | ✅ Activo (habilitado por el usuario en el proyecto) | Script `API_KEY.engagement.js` + `window.amplitude.add(window.engagement.plugin({ locale: LOCALE.lang }))`, con el idioma de la URL (`es`/`en`). Ver «Idioma en Guides & Surveys» |
| Web Experiment | ✅ Activo | Incluido por defecto en el Unified Script, sin snippet anti-flicker adicional |
| Feature Experiment | ✅ Activo — **modo REMOTE** (evaluación real de Amplitude) | Bundle UMD standalone `@amplitude/experiment-js-client@1.21.3` (expone `window.Experiment`) + `Experiment.initializeWithAmplitudeAnalytics()` con Deployment Key real |

## Experimento pre-armado (Feature Experiment)
- **Flujo/botón**: "Confirmar reserva" en el paso de revisión del checkout (Checkout Review)
- **Tipo de cambio**: color del botón
- **Flag key**: `checkout-confirm-button-color`
- **Deployment Key usada**: `client-NxBG69gFBrMFlHdML7ZD0swgy8bgDkru` (validada en vivo antes de implementar: `GET https://api.lab.amplitude.com/sdk/v2/vardata` con `Authorization: Api-Key ...` devolvió `200 {}` — key correcta, sin flags creados todavía)
- **Modo actual**: **REMOTE** — `experiment.fetch()` real contra Amplitude. Como todavía no existe el flag `checkout-confirm-button-color` en el proyecto, `variant()` devuelve el `fallbackVariant` (`control`, color verde `#1E6F5C`, el color original del botón) hasta que se cree el flag
- El evento `Feature Flag Exposed` (con `flag_key` y `variant`) se manda a Amplitude Analytics en cada carga, para poder ver en el proyecto qué variante recibió cada sesión

### Cómo activar el experimento de verdad (crear las variantes en Amplitude)
1. Ir a **Amplitude → Experiment → Feature Flags** y crear un flag nuevo con key **exacto** `checkout-confirm-button-color`
2. Crear dos variantes:
   - `control` → payload `{ "buttonColor": "#1E6F5C" }` (verde original)
   - `treatment` → payload `{ "buttonColor": "#E8874A" }` (naranja, el acento de la marca) — o cualquier otro color que se quiera testear
3. Asociar el flag a la deployment cuya key es `client-NxBG69gFBrMFlHdML7ZD0swgy8bgDkru`
4. Activar el flag (Start/Resume) y definir el rollout (ej: 50/50)
5. Recargar la demo — a partir de ahí `experiment.fetch()` trae la asignación real por usuario, sin tocar el código de `index.html`

## Cómo activar Guides & Surveys
El usuario indicó que Guides & Surveys ya está habilitado en el proyecto. El plugin (`window.engagement.plugin()`) ya está corriendo en la demo. Para ver contenido real:
1. **Amplitude → Guides & Surveys → Create Guide/Survey**
2. Definir el targeting (ej: mostrar en la vista "Mis viajes" para usuarios con al menos 1 reserva)
3. Publicar — no requiere ningún cambio de código en `index.html`

## Header persistente + selector de idioma/moneda

Desde agosto 2026 hay un único `<header>` fuera de las vistas (antes vivía duplicado
dentro de landing/search/mytrips), así que queda visible y sticky en las 7 páginas,
incluido el flujo de checkout.

- **Selector combinado de idioma y moneda**: 2 idiomas (Español/English) + 2 monedas
  (ARS/USD), en un único dropdown (`#locale-switcher`), igual al patrón de tur.com/es.
  El ícono (`#locale-currency-icon`, 🌐) es un nodo **estático que nunca se re-renderiza**
  (a diferencia del resto de la UI, que se reescribe con `innerHTML`), así que queda
  disponible como target estable para Web Experiment / Feature Experiment por selector
  CSS si más adelante se quiere correr un experimento sobre ese control.
- La conversión de moneda es solo de **display** (`formatPrice()`, tasa fija
  `FX_ARS_PER_USD = 1000`). Los valores numéricos que se mandan a Amplitude
  (`amount`, `total_price`, etc.) siguen siempre en ARS — no cambian según el idioma
  de la sesión, para no fragmentar los datos entre monedas en los charts.
- **El idioma vive en la URL** (`/es/…`, `/en/…`, ver «Idioma en la URL»). Solo la
  moneda se persiste en `localStorage` (`rutero_locale`). Ambos se reflejan en Amplitude
  como **user properties** `language` y `currency` (vía `Identify`), no como propiedad de
  cada evento — así cualquier chart/cohort existente puede filtrar por idioma sin tocar
  el schema de eventos.

## Idioma en la URL (`/es/`, `/en/`)

Desde diciembre 2026 todas las URLs llevan el prefijo de idioma, y **la URL es la fuente
de verdad del idioma**:

- Sin prefijo → se normaliza a **`/es/`** (default) con `history.replaceState`, en un
  script del `<head>` que corre **antes** de cargar Amplitude, así autocapture, Session
  Replay y Guides & Surveys ya registran la URL final (`/rutero-demo-unified/es/`).
  Los links viejos sin idioma (ej. `/tour/<slug>`) siguen funcionando y caen en `/es/`.
- Cambiar el idioma en el selector hace `pushState` a la misma página con el otro prefijo
  (`/es/buscar?destino=Cusco` → `/en/buscar?destino=Cusco`). Cambiar solo la moneda no
  toca la URL.
- Back/forward que cruza de `/en/` a `/es/` cambia el idioma de la UI, la user property
  `language` y el locale de G&S (sin disparar `Locale Changed`, que queda reservado para
  la acción del usuario en el selector).
- Los slugs no se traducen (`/en/buscar`, `/en/mis-viajes`): solo cambia el prefijo, así
  `page_path` es comparable entre idiomas quitando los primeros 3 caracteres.
- `404.html` no cambió: `/rutero-demo-unified/en/tour/x` rebota igual que antes.

## Idioma en Guides & Surveys

- **Al iniciar**: `engagement.plugin({ locale: LOCALE.lang })` con el idioma de la URL
  (`es` o `en`), según la doc de localización de G&S.
- **Al cambiar de idioma sin recargar**: `engagement.updateLanguage(lang)`. Es un método
  del SDK de G&S (bundle `engagement-browser`) que no figura en la doc pública: actualiza
  el locale y recarga las guías/encuestas con la traducción nueva. Está envuelto en
  `try/catch` y chequea que exista, así que si Amplitude lo cambia la demo no se rompe
  (en el peor caso, el idioma nuevo de G&S se aplica al recargar la página).
- Códigos: se usan `es` y `en`. El SDK los matchea directo contra los idiomas del
  proyecto, y un código regional (ej. `es-AR`) cae a su idioma base.
- **Requisito en Amplitude**: Project Settings › Guides and Surveys › Localization,
  habilitar la localización y agregar **Spanish** e **English**. Después, traducir cada
  guía/encuesta (o usar la traducción automática). Sin eso G&S muestra el idioma default
  del proyecto según el fallback configurado.

## URLs reales por página (routing con History API)

Cada vista ahora tiene una URL propia y navegable (antes todo vivía en `/` con vistas
togleadas por CSS, sin cambiar la URL):

| Página | URL |
|---|---|
| Landing | `/<lang>/` |
| Resultados de búsqueda | `/<lang>/buscar?destino=<nombre>` |
| Detalle de tour | `/<lang>/tour/<slug>` |
| Revisión de checkout | `/<lang>/tour/<slug>/checkout` |
| Pago | `/<lang>/tour/<slug>/checkout/pago` |
| Confirmación | `/<lang>/tour/<slug>/checkout/confirmacion` |
| Mis viajes | `/<lang>/mis-viajes` |

`<lang>` = `es` (default) o `en`.

Implementado con `history.pushState`/`popstate` (sin recargar la página). Como GitHub
Pages no tiene rewrites de servidor, se agregó `404.html` con la técnica
[spa-github-pages](https://github.com/rafgraph/spa-github-pages): cualquier URL directa
o refrescada (ej. compartir un link a `/tour/trekking-cerro-catedral/checkout`) rebota
por `404.html`, que reescribe la URL y redirige a `index.html`, el cual la restaura vía
`history.replaceState` antes de que arranque el router. Si el slug del tour no existe o
se entra directo a `/confirmacion` sin haber pagado en esa sesión, la app cae a una
vista de fallback razonable y corrige la URL para que coincida con lo que se ve.

Efecto secundario positivo: como ahora la URL cambia de verdad en cada navegación, el
`pageViews` de `autocapture` (ya estaba habilitado) empieza a capturar datos reales de
navegación además del evento manual `Page Viewed` — antes, al no cambiar nunca la URL,
prácticamente no tenía nada que capturar.

## Eventos trackeados (33 eventos)

| Evento | Cuándo se dispara | Propiedades |
|---|---|---|
| `Page Viewed` | Cada cambio de vista (landing, search, tour-detail, checkout-review, payment, confirmation, mytrips) | `page_name`, `is_back_navigation`, `page_path` (incluye el prefijo `/es/` o `/en/`) |
| `Nav Link Clicked` | Click en links del nav | `link_name` |
| `CTA Clicked` | Click en botones de call-to-action (nav, buscar) | `cta_name` |
| `Destination Card Clicked` | Click en una tarjeta de destino popular de la landing | `destination` |
| `Wishlist Toggled` | Click en el corazón de favoritos de una tarjeta de tour | `tour_name`, `state` |
| `Tour Card Clicked` | Click en una tarjeta de tour (landing o resultados) | `tour_name`, `price` |
| `Search Field Focused` | Foco en cualquier campo del buscador del hero | `field_name` |
| `Search Travelers Changed` | 400ms después de cambiar el número de viajeros en el buscador del hero | `travelers_count` |
| `Search Performed` | Al tocar "Buscar" en el hero | `destination`, `date`, `travelers` |
| `Search Results Viewed` | Al renderizar la lista de resultados | `destination`, `results_count`, `filter` |
| `Search Filter Applied` | Click en un chip de filtro (Trekking, Gastronomía, Aventura, Todos) | `filter_name` |
| `Empty State Viewed` | Si un filtro no devuelve resultados, o "Mis viajes" está vacío | `context` |
| `Tour Detail Viewed` | Al abrir el detalle de un tour | `tour_name`, `price` |
| `Date Selected` | Al cambiar la fecha en el detalle del tour | `tour_name`, `date` |
| `Travelers Changed` | Al usar el stepper +/− de viajeros en el detalle | `tour_name`, `travelers_count` |
| `Price Breakdown Viewed` | Cada vez que se recalcula el precio total en el detalle | `tour_name`, `total_price` |
| `Booking Started` | Al tocar "Reservar ahora" en el detalle del tour | `tour_name`, `date`, `travelers`, `price` |
| `Traveler Info Entered` | Al tocar "Confirmar reserva" (se valida el formulario) | `has_name`, `has_email`, `has_phone` |
| `Booking Error` | Si falta nombre o email al confirmar | `step_name`, `error_type` |
| `Checkout Reviewed` | Al validar correctamente los datos del viajero | `tour_name`, `total_price` |
| `Reservation Confirmed` | Al confirmar la reserva y pasar a pago (botón del experimento) | `tour_name`, `total_price`, `button_variant` |
| `Feature Flag Exposed` | Al resolverse la variante del experimento del botón de confirmar reserva | `flag_key`, `variant` |
| `Booking Cancelled` | Al cancelar en el paso de revisión o de pago | `step` |
| `Payment Method Selected` | Al elegir un método de pago | `method` |
| `Payment Submitted` | Al tocar "Pagar" | `method`, `amount` |
| `Booking Completed` | Inmediatamente después de un pago simulado exitoso | `booking_id`, `tour_name`, `amount` |
| `My Trips Viewed` | Al entrar a la sección "Mis viajes" | `trips_count` |
| `Trip Item Clicked` | Click en una reserva puntual dentro de "Mis viajes" | `tour_name`, `booking_id` |
| `Notification Bell Clicked` | Click en el ícono de notificaciones | — |
| `Profile Menu Opened` | Click en el avatar | — |
| `Logout Clicked` | Al tocar "Cerrar sesión" | — |
| `Locale Selector Opened` | Al abrir el dropdown de idioma/moneda del header | `language`, `currency` (valores antes del cambio) |
| `Locale Changed` | Al elegir un idioma o moneda en el dropdown | `language`, `currency` (valores nuevos) |

## User properties

| Propiedad | Cuándo se setea | Valores posibles |
|---|---|---|
| `language` | Al bootear la app y cada vez que cambia el idioma (selector o back/forward entre `/es/` y `/en/`) | `es`, `en` |
| `currency` | Al bootear la app y cada vez que cambia en el selector | `ARS`, `USD` |

## Estructura de la web

- **Landing**: hero con buscador (destino, fecha, viajeros), destinos populares, experiencias destacadas, stats de social proof
- **Búsqueda y reserva** (flujo profundo, 5 pasos): resultados de búsqueda con filtros → detalle del tour (fecha + viajeros) → revisión del checkout (datos del viajero + botón del experimento) → selección de método de pago → confirmación
- **Mis viajes**: dashboard post-reserva con el listado de reservas hechas en la sesión

## Nota sobre esta demo
Este `index.html` fue generado con la skill `amplitude-demo-generator-unified`, usando un proyecto real de Amplitude del usuario y una Deployment Key real de Feature Experiment (validada en vivo contra el endpoint oficial antes de usarla). El experimento corre en modo REMOTE real — hasta que se cree el flag en Amplitude, `variant()` devuelve el fallback documentado oficialmente (`control`), sin que esto implique ningún error.

## Landing «Descarga nuestra app» + Web Experiment `landing-descarga-app` (dic 2026)

Test de redirección (split URL): las dos versiones son páginas alojadas en este repo.

| Versión | Variante en Amplitude | URL | Archivo |
|---|---|---|---|
| A | `control` (sin cambios) | `/es/app/` | `es/app/index.html` — estilo Rutero, crema/verde, texto + mockup de teléfono, botones App Store / Google Play |
| B | `version-b` (acción **URL Redirect**) | `/es/app/b/` | `es/app/b/index.html` — fondo oscuro, serif, botones «Tengo iPhone» / «Tengo Android» |

- La URL de entrada del experimento es `/es/app/`: a la mitad de los usuarios Amplitude los redirige a `/es/app/b/`.
  Quien entra directo a `/es/app/b/` no queda en el experimento.
- Son archivos estáticos fuera del SPA (GitHub Pages los sirve directo).
- **Eventos (los mismos en A y B, sin eventos nuevos)** — los manda `es/app/landing.js`, que cargan las dos páginas
  justo después del Unified Script (también hace el `init`). Los botones sólo llevan `data-app-store="ios|android"`:
  - `Page Viewed` `{ page_name: 'app-download', is_back_navigation: false, page_path }` al cargar (`page_path` = `/es/app/` o `/es/app/b/`)
  - `CTA Clicked` `{ cta_name: 'app_download_ios' | 'app_download_android' }` al tocar un botón; espera a que el
    evento salga (máx. 1 s) y redirige a https://www.google.com
  - La versión que vio cada usuario la registra el propio Web Experiment (`$impression` / user property del experimento).
- Métrica principal del experimento: «Descarga app - CTA Clicked (iOS o Android)» (`lwnye6a9`), usuarios únicos.
