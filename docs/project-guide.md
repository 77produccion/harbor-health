# Guía del proyecto

## Producto y alcance

Web comercial de Harbor Health, servicio de explicación general de resultados de laboratorio. No realiza pruebas, no es la aplicación autenticada ni sustituye una consulta clínica. Las vistas comerciales incluyen capturas del producto saneadas, sin datos identificables ni valores clínicos personales. No se suben documentos ni se atienden consultas médicas en la landing.

Hay seis vistas en siete idiomas (`es/en/nl/fr/pt/de/pap`): home, funcionamiento, ejemplo, conocimiento y límites, profesionales y acceso. La home editorial se escribe en español; las traducciones siguen en borrador. Idioma y mercado son dimensiones distintas: traducir una página no acredita cobertura clínica.

## Fuente de verdad

- `content/pages/{locale}/people.mdx`: ocho Scene MDX v2 de home. El cuerpo guarda copy, orden y acciones; el frontmatter conserva SEO y revisión.
- Los otros cinco MDX por idioma usan el esquema v1 y se presentan con `EditorialPage.astro`.
- `scripts/scene-content.mjs`: parser restringido, sin ejecución de JSX/imports.
- `content/site.json`: destinos/etiquetas CTA, avisos y configuración compartida.
- `content/home-ui.{locale}.json`: microcopy de controles y PDF.
- `content/health-editorial.json`: rótulos del índice, del visor y de las ilustraciones de Health.
- `content/product-illustrations.json`: etiquetas localizadas de los esquemas HTML del producto y del salto al proceso.
- `content/editorial/evidence.json`: referencias y pendientes usados por el validador. Los documentos externos citados son antecedentes, no archivos que haya que clonar para ejecutar la web.

No cambiar IDs al traducir. No duplicar copy público en componentes ni introducir aprobaciones ficticias. Las categorías de explicación L1/L2/L3 no demuestran planes, cobro ni acreditación médica.

## Marca y visuales

- Lora para títulos; Poppins para párrafos e interfaz, servidas localmente desde las dependencias de fuentes.
- Navy `#061a33`, teal `#01919f`, azul Health `#4971d1`; `#3558b0` es una adaptación funcional para acciones, no un color oficial nuevo.
- Harbor Living y Harbor Health tienen recorridos comerciales distintos. La vista de Living presenta el producto para el bienestar y la seguridad del hogar; Health explica resultados de laboratorio. No se usa Verified como certificación sin evidencia.
- Cabecera compacta existente: símbolo aportado + `BrandWordmark.astro`. Un lockup horizontal oficial sigue pendiente de aprobación.
- Sin badges de relleno, actividad clínica ficticia ni tarjetas repetidas por sistema. Iconografía necesaria desde Lucide.

Los recursos ilustrativos y sus originales están inventariados en [assets.md](assets.md). No se acredita propiedad, consentimiento de personas ni licencia de producción solo por disponer del archivo.

Las capturas se integran junto a la función que ilustran y permiten abrir el WebP completo sin JavaScript. El portal médico se presenta como espacio editorial, distinto del acceso profesional de lectura. No se muestran etiquetas de versión/prototipo en la interfaz; esto no modifica los estados de revisión, `noindex` ni los bloqueos de publicación.

## Movimiento y vídeos

### Inicio de Harbor Living

Rivian orienta la escala de portada y los cambios de encuadre; OpenBot, la explicación concreta del producto. Living abre con una fotografía panorámica, cambia a una composición exterior a la app para explicar el recorrido del aviso y cierra con una fachada de viviendas a todo el ancho. Las fotos son editoriales: no representan instalaciones, clientes ni un catálogo de dispositivos. No se reutiliza el vídeo de Health para representar Living.

`living-motion.ts` usa GSAP/ScrollTrigger para abrir el encuadre en portada, desplazar las fotografías a distinto ritmo del texto y revelar las tres figuras del aviso. La secuencia vive dentro del bloque de Harbor Family y no se fija al viewport: horizontal en escritorio, vertical en móvil. Los iconos son conceptuales, no hardware o pantallas reales. El scroll es nativo. El HTML, las fotos y los enlaces siguen disponibles sin JavaScript. El copy de los capítulos vive en `content/living.json`, en los siete idiomas.

El encabezado de Living permanece visible y el pie reúne enlaces rápidos, contacto y legales. `/{locale}/legal/privacy/` centraliza los artículos de privacidad y el correo confirmado; no se publica como política independiente ni sustituye las declaraciones aún pendientes.

### Portada comercial de Harbor Health

La portada presenta el beneficio y ofrece un enlace al recorrido en la propia página; el acceso a la aplicación sigue separado en la cabecera. Conserva el vídeo 16:9 sin recortarlo y añade una captura decorativa del informe. Las tres escenas de `HealthStory.astro` muestran el informe, una explicación de lectura clara y una pregunta de consulta como composiciones HTML. Las capturas saneadas del producto quedan detrás de un enlace explícito al visor y no se cargan allí hasta abrirlo. Los textos y enlaces se leen sin JavaScript.

- `src/scripts/health-editorial-motion.ts`: entrada ligera de la portada y cambios de encuadre reversibles con scroll nativo. El título no se divide al cambiar de tamaño y el fondo no se mueve al hacer scroll.
- La escena de confianza separa los datos del informe, la explicación educativa y el criterio del profesional. El diagrama acompaña el texto con GSAP sin ocultarlo; los detalles de procedencia siguen en la página interior de conocimiento y límites. El cierre combina una foto de preparación con un CTA principal a la app y un enlace profesional secundario.
- La sección profesional presenta dos rutas de acceso sin duplicar el vídeo ni la interfaz del portal. El vídeo profesional y el detalle del portal se reservan para la página interior. Después del FAQ, la portada usa un directorio breve de enlaces sin imágenes.
- La portada no ofrece un simulador. La página editorial de ejemplo anterior conserva su contenido y muestra una ilustración HTML, sin controles de simulación ni descarga interactiva.
- `ProductIllustration.astro` comparte esquemas HTML sin datos clínicos entre portada y vistas interiores. La cabecera compartida usa blanco translúcido con filtro estático y un fondo opaco como respaldo.
- «Cómo funciona» enlaza al proceso en la misma página. Los cuatro pasos permanecen en el flujo de lectura, con la revisión del informe destacada y el aviso de cobertura junto al contenido disponible.
- Las vistas interiores usan capas de foto estáticas en puntos concretos, no en cada bloque ni el mismo motivo en varias páginas. Reservar el primer plano para esquemas útiles, fotografía con propósito y vídeo de portada. `HealthAtmosphere.astro` selecciona recortes 4:5 y 16:9 en WebP con respaldo JPEG; el texto y las acciones no dependen de la imagen ni de JavaScript.
- Los cierres de portada, Profesionales y Fuentes y límites comparten la política de vídeo decorativo: el MP4 se solicita al entrar en pantalla, se reproduce una sola vez sin sonido y usa la misma capa azul con foto de respaldo.
- Los vídeos principales de portada y Profesionales se reproducen en bucle mientras están visibles. La pausa manual está en el pie compartido, fuera de la imagen; se conserva durante la sesión. El pie organiza marca, contacto y navegación por encima de los enlaces legales.
- `src/scripts/editorial-motion.ts`: SplitText, apertura fotográfica y refresh de geometría.
- `src/scripts/scene-motion.ts`: proceso sticky reversible y lectura progresiva en páginas interiores. En móvil/ventanas bajas conserva altura natural.
- `src/scripts/editorial-video.ts`: movimiento decorativo silenciado y sin controles superpuestos, limitado a 4,4 segundos sin bucle. Se pausa fuera de escena o con la pestaña oculta y conserva el poster con ahorro de datos/2G o si falla la reproducción. Portada conserva su marco 16:9; Profesionales usa un fondo a sangre con encuadre responsive.
- `src/styles/motion-policy.css`: excepción de Harbor al movimiento reducido. El responsable solicitó experiencia completa incluso con `prefers-reduced-motion: reduce`; **puede afectar a personas con sensibilidad vestibular y no equivale a aprobación de accesibilidad**.

Scroll nativo, sin scroll-jacking ni navegación dependiente de animaciones. No rotar/deformar el logo. Mantener lectura, enlaces y posters sin JavaScript.

## SEO, privacidad y medición

Sin `SITE_URL` real o aprobaciones, la preview queda noindex, sin canonical inventado y con sitemap público vacío. Los endpoints `llms.txt`/`llms-full.txt` no exportan borradores ni metadatos internos. No declarar precios, reseñas, certificaciones o funciones no verificadas en schema.

Las rutas `/{locale}/legal/harbor-health/` y `/{locale}/legal/harbor-living/` muestran interfaz y texto completo en los siete idiomas. Los originales ingleses de noviembre de 2026 están en `content/legal/`; las traducciones asistidas y versionadas están en `content/legal/translations/`. El selector cambia de versión en el mismo documento y cada traducción enlaza al original. No hay traducción en tiempo de ejecución ni necesidad de JavaScript para leer o imprimir. Las traducciones se mantienen sin indexar y fuera de `hreflang`, sitemap y `llms.txt` hasta su revisión legal; con dominio configurado cada traducción tiene un canonical propio. El reenvío a Part A conserva el idioma al enlazar al artículo 16 de Living. La parte de alquiler y los avisos de privacidad no forman parte de los documentos entregados. Las páginas de Living usan `/{locale}/harbor-living/`; la raíz lleva a Living, sin mover la app ni cambiar sus accesos.

La página `/{locale}/delete-account/` permite solicitar por correo la eliminación de una cuenta de Harbor Health y sus datos sin iniciar sesión ni instalar la app. El contenido de la página está en `content/legal/account-deletion.json`. Una vez desplegada en el sitio público, la URL en el idioma adecuado se puede registrar en Seguridad de los datos de Google Play Console. Las solicitudes llegan al correo de contacto que figura en los términos de Harbor Health.

El aviso y los ajustes de cookies están disponibles desde el pie de las páginas públicas. El aviso de `/{locale}/cookies/` usa el contenido de `content/legal/cookies.json`. La elección de medición se guarda en el almacenamiento local y tiene una vigencia de 180 días.

La medición está desactivada por defecto. La portada pública de Harbor Health puede cargar GA4 o GTM con un ID configurado, consentimiento válido y GPC/DNT inactivos. Los eventos admiten únicamente propiedades enumeradas y un clic de acceso mide el paso al portal. Antes de activar la medición, verifica el alcance, las cookies y los eventos de la configuración del proveedor en un navegador. Si se usa GTM, comprueba cada etiqueta del contenedor y refleja su inventario en el aviso.

Living y Health comparten preferencias de medición en el mismo origen (almacenamiento local, 180 días). Ambas landings muestran el aviso no modal si aún no hay elección vigente, incluso sin proveedor. La entrada y la salida se animan con GSAP; el aviso incluye un ajuste dentro de la página y un enlace a `/{locale}/legal/cookies/`. Si GPC/DNT indica rechazo, no se solicita aceptar. La integración de medición sigue limitada a la página principal de Health y no se amplía a Living, páginas legales ni subdominios autenticados. El control no borra cookies de otros servicios ni la caché del navegador.

En la portada de Health, hasta 979 px el aviso se coloca entre la llamada a la acción y el vídeo, sin superponerse a él; la bandera queda en la cabecera. En escritorio y en Living se mantiene la disposición flotante del aviso.

`vercel.json` separa la caché HTTP del consentimiento: el HTML localizado se revalida, los archivos de `/_astro/` con huella tienen caché inmutable y los archivos con nombres estables de `images`, `videos` y `assets` se revalidan después de una hora. La preview local de Astro no aplica encabezados de Vercel.

## Estado antes de lanzamiento

La revisión del rediseño incluye 29 pruebas unitarias y 64 de navegador. Check/build correctos no significan aprobación visual o accesible: el gate visual conserva **52 hallazgos abiertos** (ronda 2), con el detalle local en `.taste-skill/cinematic-gate.log`. No se han creado waivers para ocultarlos. Incluye reglas genéricas sobre alturas exactas, captions, geometría del logo, composición y detección del recorrido sticky, además de observaciones de jerarquía y alineación pendientes de revisión. El medidor de rendimiento mejoró a **0 FAIL / 5 WARN** después de optimizar los vídeos y añadir imágenes responsive; quedan avisos de transferencia total, clasificación del logo eager y agua sobredimensionada en móvil. Las mediciones son locales, no datos de usuarios ni una aprobación de producción.

Pendientes principales: aprobación visual y de recursos, optimización de MP4 y fuentes responsive, contraste/foco/controles en revisión manual, revisión nativa de traducciones, cobertura real por función/mercado, destino de contacto y validación clínica/legal. Conservar los bloqueos de `content/editorial/evidence.json` hasta resolverlos con evidencia.

`npm run build:publish` es una validación de publicación, **no un comando de despliegue**. Debe bloquear los borradores actuales. Este repositorio no configura hosting ni publica automáticamente.
