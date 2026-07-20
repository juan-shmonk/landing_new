# Multifuncional León — Portafolio espacial inmersivo

Portafolio de una sola página con **diseño espacial inmersivo**: la cámara viaja por una escena 3D (Three.js) mientras haces scroll, atravesando 8 "paradas" — inicio, nosotros, cobertura, servicios, proyectos, tecnologías, clientes y contacto — cada una con su propia atmósfera monocromática.

**Multifuncional León** · Desarrollo web, sistemas a medida, automatización con IA, redes y asesoría tecnológica · Cancún, Quintana Roo, México.

## Características

- **Viaje 3D con scroll**: la cámara avanza por un túnel de formas geométricas con niebla y profundidad real; cada sección funde el fondo, las luces y las formas hacia su propia atmósfera de grises.
- **Globo terráqueo interactivo** en la sección de cobertura: continentes reales (world-atlas), marcadores pulsantes de las ciudades donde se opera, arcos animados sede → ciudades remotas, etiquetas de ciudad y arrastre para girarlo. Las tarjetas de México y Latinoamérica dirigen el globo al pasar el cursor.
- **Paleta monocromática** heredada de la identidad original: `#0E0E0E` fondo, `#141414` tarjetas, `#1E1E1E` bordes, blanco y cremas `#F4F2EE`/`#D8D4CC`.
- **Responsivo** (mobile-first): menú hamburguesa, rejillas adaptativas, menos geometría 3D en móvil por rendimiento, y soporte de `prefers-reduced-motion`.
- Sin build ni dependencias locales: HTML + CSS + JS vanilla. Three.js, topojson-client y el mapa mundial se cargan desde CDN.

## Estructura

```
/
├── index.html        ← estructura y contenido
├── css/
│   └── styles.css    ← todos los estilos (variables de paleta en :root)
├── js/
│   └── script.js     ← escena 3D, globo, atmósferas e interacciones
├── assets/
│   └── logo.png      ← logo optimizado (256px)
└── README.md
```

## Ver en local

Abre `index.html` directamente en el navegador — no necesita servidor.
Si prefieres un servidor local: `npx serve .` o `python -m http.server 8080`.

> El fondo 3D, el mapa del globo y las fuentes se cargan desde CDN, así que hace falta conexión a internet. Sin conexión la página sigue funcionando con el fondo de respaldo.

## Desplegar

**GitHub Pages**: Settings → Pages → Source: `main` / carpeta raíz → Save. La web queda en `https://TU_USUARIO.github.io/NOMBRE_DEL_REPO/`.

**Vercel / Netlify**: importa el repositorio, framework "Other", carpeta raíz `/`, deploy. Sin configuración extra.

## Personalización pendiente

| Qué | Dónde |
|---|---|
| Enlace de LinkedIn (ahora `#`) | `index.html`, sección contacto |
| Testimonios reales | Añadir sección cuando existan |
| Colores de atmósfera por sección | `js/script.js`, lista `ATMOS` |
| Ciudades del globo | `js/script.js`, lista `LOCATIONS` |
| Paleta global | `css/styles.css`, variables en `:root` |

## Créditos

- [Three.js](https://threejs.org/) — escena 3D
- [world-atlas](https://github.com/topojson/world-atlas) + [topojson-client](https://github.com/topojson/topojson-client) — cartografía del globo
- Fuente [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) — Google Fonts

---

*Multifuncional León · Cancún, Q.Roo · "No vendemos tecnología. Construimos resultados."*
