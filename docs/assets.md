# Imágenes y vídeos utilizados

Solo se versionan recursos con consumidor en la web, en sus pruebas o en la generación del build. No se incluyen carpetas maestras de marca, stock de prototipos, capturas de auditoría ni vídeos en reserva.

## Originales de build

En `public/images/`; se conservan intactos. Los nombres aportados se mantienen para no perder su trazabilidad.

| Original | Uso / derivados generados |
| --- | --- |
| `harbor-health.png` | Logo aportado; `harbor-health-symbol.webp` para navegación y `favicon.png`. |
| `9c56b27b-189b-4bf5-b585-020fa04d786f.png` | Manos escribiendo: `home-preparation-1536.webp`, `home-preparation-960.webp`, `editorial-writing-1400.webp`. |
| `b87f262f-a492-4ef8-ac85-de128a1a4eef.png` | Documentos/cuaderno: `home-documents-1400.webp`, `editorial-notes-1400.webp`. |
| `98bbb4c4-4ab4-4b05-a495-fcfc87a9b568.png` | Preparación de preguntas: `editorial-questions-1400.webp`, hero del ejemplo. |
| `ad93f76a-3fe9-4a15-bbfe-bba72801806d.png` | Retrato ilustrativo: `home-professional-900.webp`, `editorial-clinician-1000.webp`. |
| `2154c642-f58e-4b4c-8ad8-96a1a357701d.png` | Agua de cierres: `home-water-800.webp`, `home-water-1600.webp`, `editorial-ocean-1600.webp`. |

`scripts/build-assets.mjs` y sus módulos de imágenes regeneran los derivados y las siete imágenes Open Graph `og-health*.png` desde los MDX. No necesitan archivos de carpetas hermanas ni servicios externos. También se incluyen los derivados actuales para disponer de ellos desde el primer checkout.

`harbor-living-wordmark.webp` es una reducción sin reencuadre del archivo aportado `LOGO/PNG/LIVING/HARBOR LIVING (1).png`; el build usa el WebP incluido.

### Fotografía de Harbor Living

`src/assets/living/` conserva las fuentes redimensionadas. Astro y Sharp generan WebP y `srcset` desde esas fuentes; el navegador no consulta Unsplash. Recursos editoriales para revisión visual, no instalaciones reales de Harbor ni testimonios. Revisar derechos y aprobar la selección antes de publicar.

| Archivo | Uso | Fuente |
| --- | --- | --- |
| `exterior.jpg` | Portada a todo el ancho | [Unsplash](https://images.unsplash.com/photo-1600585154340-be6161a56a0c) |
| `interior.jpg` | Interior de Harbor Family | [Unsplash](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0) |
| `afternoon.jpg` | Detalle de luz de Harbor Family | [Joshua Bartholomew / Unsplash](https://unsplash.com/photos/warm-sunlight-creates-sharp-shadows-in-a-room-with-plants-NJIf4tYJaGw) |
| `residences.jpg` | Fachada de la sección de organizaciones | [Unsplash](https://images.unsplash.com/photo-1460317442991-0ec209397118) |

### Fotografía de cierre de Harbor Health

`src/assets/health-notebook.jpg` muestra una libreta, una pluma y gafas ([Unsplash](https://images.unsplash.com/photo-1517842645767-c639042777db)). Es decorativa, no representa pacientes ni datos reales. Astro genera sus variantes WebP y las sirve desde el mismo origen. Revisar la selección antes de publicar.

## Vídeos y posters

| Clip en `public/videos/` | Consumidor | Poster en `public/images/` |
| --- | --- | --- |
| `health-workspace-720.mp4` | Portada de Health; marco 16:9, sin recorte. | `home-workspace-poster-{800,1600}.webp`. |
| `health-professional-720.mp4` | Hero de la página interior de profesionales. | `home-clinician-poster-{800,1600}.webp`. |

Los cuatro posters se conservan como recursos ya extraídos de los clips, a 0,5 segundos para evitar el inicio negro. Se sirven con `srcset`; no hace falta FFmpeg para construir. Si cambia un clip, sustituir también sus dos posters y ejecutar las pruebas de medios.

Los MP4 originales `harbor-line-visual.mp4` y `harbor-line-visual (1).mp4` se conservan intactos (14,4 y 9 MB). La web usa los derivados H.264 1280×720, sin audio, CRF 29, preset slow, `yuv420p` y `faststart` (1,38 y 0,92 MB). Los vídeos de portada conservan el metraje y se reproducen en bucle mientras están visibles. El pie permite pausarlos sin añadir controles sobre la imagen. En Profesionales el marco usa `object-fit: cover`. Compilar no requiere FFmpeg. Los clips `(2)` de ejercicio y `(3)` de tensión arterial no se integran ni acreditan prestaciones de Health.

Las fotografías de `ScenePhoto.astro` usan ocho variantes `cinematic-{preparation,documents,questions,clinician}-{480,800}.webp`, regeneradas desde los originales por `scripts/build-editorial-images.mjs`. El `sizes` de cada consumidor evita descargar el original de 1400 px en marcos pequeños. Las capturas profesionales y móvil también declaran el tamaño real de su composición.

`HealthAtmosphere.astro` usa cuatro imágenes editoriales generadas con GPT Images el 2 de diciembre de 2026: papel y luz en Cómo funciona, libros y gafas en Profesionales, un sobre y lápiz en Acceso, y una superficie de agua en el cierre de Fuentes y límites. Ninguna representa pacientes, instalaciones ni una interfaz del producto. Las imágenes anteriores se conservan intactas.

Cada motivo `health-atmosphere-*` tiene recortes 4:5 para móvil (480 y 720 px) y 16:9 para escritorio (800 y 1280 px); WebP preferente y JPEG progresivo de respaldo. El build sirve solo variantes locales optimizadas, no los PNG fuente ni una API de imágenes. Las capas tienen carga diferida, prioridad baja, máscara hacia el texto y menor opacidad en móvil. No deben contener información necesaria para entender la sección.

Las portadas de Cómo funciona y Ejemplo usan dos composiciones distintas generadas con GPT Images (`health-editorial-process-*` y `health-editorial-example-*`): escáner con papel en blanco y preparación de una libreta, respectivamente. Son imágenes ambientales: no describen equipos requeridos, usuarios ni datos reales. Se sirven como WebP de 640/1200 px o JPEG de respaldo. Las fotos interiores se asignan por identificador de sección en `src/lib/editorial-media.ts` y no se heredan entre rutas.

### Fondos de los CTA finales de Harbor Health

Los seis cierres usan una base azul y un fondo decorativo por vista. `HealthAtmosphere.astro` limita la opacidad al 27 % en escritorio y al 18 % en móvil, antes del desvanecido. Se conserva el mismo esquema de recortes WebP y respaldo JPEG.

| Vista | Fuente del motivo |
| --- | --- |
| Portada | `src/assets/health-notebook.jpg`, libreta de Unsplash documentada arriba. |
| Cómo funciona | `editorial-writing-1400.webp`, detalle de manos escribiendo. |
| Ejemplo | `editorial-questions-1400.webp`, la imagen original de preparación, reencuadrada para el cierre. |
| Fuentes y límites | `health-atmosphere-tide-*`, superficie de agua generada. |
| Profesionales | [Libro abierto junto a una planta · Pexels](https://www.pexels.com/photo/an-open-book-on-a-table-next-to-a-plant-15954750). |
| Acceso | [Luz de ventana sobre pared azul · Pexels](https://www.pexels.com/photo/sun-shining-on-blue-wall-through-sheer-curtain-16260994). |

Las dos imágenes de Pexels se usan con su [licencia de contenido](https://www.pexels.com/license/) y se sirven como derivados locales. Los fondos no son material clínico ni representan usuarios del producto.

**Vídeo de stock de los cierres:** [superficie marina](https://www.pexels.com/video/serene-blue-ocean-surface-in-slow-motion-33937706) en Fuentes y límites (`health-closing-water.mp4`), [escritura en una libreta](https://www.pexels.com/video/person-writing-on-a-notebook-8478110) en portada (`health-closing-notebook.mp4`) y [páginas de un libro](https://www.pexels.com/video/close-up-view-of-the-flipping-pages-of-an-old-book-13617608) en Profesionales (`health-closing-pages.mp4`). Se usan bajo la [licencia de Pexels](https://www.pexels.com/license/). Los derivados locales duran 4,2 segundos, son MP4 H.264 16:9 sin pista de audio, y se reproducen una sola vez al entrar en pantalla. Los planos de papel se suavizaron para que no se pueda leer el texto. La foto queda como respaldo con ahorro de datos, sin JavaScript o si el vídeo no se reproduce.

## Capturas de producto

`content/product-captures.json` contiene dimensiones, pies y textos alternativos de las ocho capturas integradas, además de los controles del visor en siete idiomas. Las capturas siguen en inglés, con `lang="en"`, sin simular traducciones de la interfaz. `ProductCapture.astro` proporciona carga diferida, fuentes responsive y enlaces a la imagen completa. Con JavaScript, `src/scripts/capture-viewer.ts` abre un diálogo en la misma página, con entrada/salida suave, zoom, desplazamiento de la imagen ampliada, Escape, cierre exterior y retorno del foco. La imagen completa se carga al abrir el visor. Sin JavaScript, el enlace conserva su destino en la misma pestaña; no abre ventanas nuevas.

Las imágenes de `public/images/product/source/` son fuentes recortadas y saneadas para el build, no copias de los originales privados. `scripts/build-product-images.mjs` genera los WebP de 480/960/1600 px cuando corresponde y una variante de tamaño completo, sin ampliaciones. No requiere las carpetas hermanas. Los originales aportados permanecen intactos fuera del repositorio comercial.

| Fuente aportada | Fuente saneada | Consumidor |
| --- | --- | --- |
| `01 Harbor Web/...174046.png` | `upload.png` | Fuente de referencia para el esquema HTML de carga. |
| `01 Harbor Web/...174058.png` | `results.png` | Home, documentos; sin barra de cuenta. |
| `01 Harbor Web/...174111.png` | `laboratory.png` | Visor opcional de la explicación en portada; valores, rangos y estados ocultos de forma irreversible. |
| `01 Harbor Web/...174159.png` | `questions.png` | Home, preparación de consulta; página de ejemplo. |
| `02 Harbor App/...170710.jpg` | `mobile-questions.png` | Archivo saneado conservado para las comprobaciones de recursos; ya no se muestra en el cierre. |
| `04 Portal Médico/...174540.png` | `medical-library.png` | Fuente de referencia para el esquema HTML de biblioteca y gobernanza. |
| `04 Portal Médico/...174725.png` | `medical-proposal.png` | Fuente de referencia para el esquema HTML de participación. |
| `04 Portal Médico/...174835.png` | `medical-status.png` | Fuente saneada conservada para las comprobaciones de recursos. |

No se incluyen nombres, correos de cuenta ni conversaciones personales. No se utilizan los logins de Developer o Superadmin como prueba de funciones internas, ni el portal editorial como atención de pacientes. Las capturas no acreditan por sí solas disponibilidad, validación clínica ni autorización de publicación; los bloqueos editoriales siguen vigentes.

## Fuentes y CSS

Lora/Poppins se instalan con npm y se incorporan al build local: no se suben carpetas maestras de fuentes ni `node_modules/`. GSAP y Lucide también se resuelven desde `package-lock.json`.

`public/assets/motion/motion.css` es el único recurso de la skill que carga la web; su copia se conserva en el repo, sin requerir `.agents/`. La política propia de Harbor está separada en `src/styles/motion-policy.css`. Ver [avisos de terceros](../THIRD_PARTY_NOTICES.md).

## Derechos y publicación

Las fotografías/vídeos son ilustrativos, no testimonios ni capturas de pacientes o del equipo de Harbor. Sus derechos, consentimiento de personas y aprobación final siguen pendientes. Mantener el bloqueo editorial de recursos antes de una publicación comercial.
