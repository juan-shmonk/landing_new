/* ═══════════════════════════════════════════
   PORTAFOLIO ESPACIAL (inmersivo 3D)
   1. Escena Three.js: la cámara viaja hacia adelante
      a través de un campo de formas 3D al hacer scroll.
   2. Inclinación 3D de tarjetas con el ratón.
   3. Menú móvil, barra de progreso y apariciones.
   ═══════════════════════════════════════════ */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = window.matchMedia("(max-width: 639px)").matches;

// ── 1. Escena 3D ───────────────────────────
(function () {
  // Si el CDN de Three.js no cargó (sin internet), el fondo CSS hace de respaldo
  if (typeof THREE === "undefined") return;

  const canvas = document.getElementById("scene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));

  const scene = new THREE.Scene();
  // Niebla: las formas lejanas se funden con el fondo → sensación de profundidad
  scene.fog = new THREE.FogExp2(0x0a0a14, 0.035);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(0, 0, 6);

  // Luces
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const keyLight = new THREE.PointLight(0xffffff, 2.0, 60);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x8a8a8a, 1.4, 50);
  scene.add(fillLight);

  // ── Atmósferas por sección — paleta monocromática del portafolio
  // original (mylading): negros, grises y cremas; sin neones.
  // El "viaje" varía la luminosidad y calidez, no el matiz.
  const ATMOS = [
    { bg: "#0e0e0e", key: "#ffffff", fill: "#8a8a8a" }, // Inicio — negro neutro
    { bg: "#131313", key: "#e5e5e5", fill: "#9a9a9a" }, // Sobre nosotros — gris suave
    { bg: "#090909", key: "#d4d4d4", fill: "#6f6f6f" }, // Dónde operamos — negro profundo
    { bg: "#161616", key: "#f4f2ee", fill: "#a8a29e" }, // Servicios — crema cálida
    { bg: "#0f0f0f", key: "#ffffff", fill: "#78716c" }, // Proyectos — contraste alto
    { bg: "#181818", key: "#d8d4cc", fill: "#8c8c8c" }, // Tecnologías — gris pergamino
    { bg: "#0c0c0c", key: "#e7e5e4", fill: "#737373" }, // Clientes — gris piedra
    { bg: "#1a1a1a", key: "#ffffff", fill: "#a3a3a3" }, // Contacto — gris claro final
  ].map((a) => ({
    bg: new THREE.Color(a.bg),
    key: new THREE.Color(a.key),
    fill: new THREE.Color(a.fill),
  }));
  const atmoBg = new THREE.Color();
  // Vectores reutilizables para proyectar las etiquetas del globo
  const tmpCenter = new THREE.Vector3(), tmpPos = new THREE.Vector3(),
        tmpNormal = new THREE.Vector3(), tmpView = new THREE.Vector3();

  // ── Campo de formas abstractas repartidas en profundidad ──
  // La cámara recorre de z=6 a z≈-TRAVEL_DEPTH según el scroll.
  const TRAVEL_DEPTH = 110;
  const shapes = [];
  const geometries = [
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.TorusGeometry(0.8, 0.28, 12, 40),
    new THREE.TetrahedronGeometry(1, 0),
  ];

  const solidMat = new THREE.MeshStandardMaterial({
    color: 0x262626,
    metalness: 0.6,
    roughness: 0.4,
  });
  const wireMatA = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.4 });
  const wireMatB = new THREE.MeshBasicMaterial({ color: 0x8a8a8a, wireframe: true, transparent: true, opacity: 0.35 });

  const SHAPE_COUNT = isMobile ? 34 : 60;
  for (let i = 0; i < SHAPE_COUNT; i++) {
    const geo = geometries[Math.floor(Math.random() * geometries.length)];
    const mat = [solidMat, wireMatA, wireMatB][Math.floor(Math.random() * 3)];
    const mesh = new THREE.Mesh(geo, mat);

    // Posición: en anillo alrededor del eje de la cámara, dejando el centro
    // despejado para que el contenido siempre sea legible
    const angle = Math.random() * Math.PI * 2;
    const radius = 3.5 + Math.random() * 8;
    mesh.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.6,
      4 - Math.random() * (TRAVEL_DEPTH + 20)
    );

    const s = 0.35 + Math.random() * 1.1;
    mesh.scale.setScalar(s);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    mesh.userData.spin = {
      x: (Math.random() - 0.5) * 0.004,
      y: (Math.random() - 0.5) * 0.004,
    };

    shapes.push(mesh);
    scene.add(mesh);
  }

  // Partículas finas de "polvo" para reforzar la sensación de velocidad
  const dustCount = isMobile ? 250 : 500;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 30;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    dustPositions[i * 3 + 2] = 4 - Math.random() * (TRAVEL_DEPTH + 20);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0x8a8a8a, size: 0.05, transparent: true, opacity: 0.7 })
  );
  scene.add(dust);

  // ── Globo terráqueo interactivo (sección "Dónde operamos") ──
  // Vive dentro del viaje: está colocado a la profundidad de esa sección,
  // así que la cámara llega hasta él al hacer scroll. Se puede arrastrar para girarlo.
  const GLOBE_RADIUS = 5;
  const globe = new THREE.Group();
  scene.add(globe);

  // Esfera negra opaca: da el aspecto de "globo negro" y oculta
  // las líneas de la cara trasera para que el mapa se lea limpio
  globe.add(new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS - 0.08, 40, 28),
    new THREE.MeshBasicMaterial({ color: 0x0d0d0d })
  ));
  // Rejilla gris sutil — visible aunque el mapa no cargue
  globe.add(new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS - 0.03, 28, 18),
    new THREE.MeshBasicMaterial({ color: 0x555555, wireframe: true, transparent: true, opacity: 0.12 })
  ));

  // lat/lon → punto sobre la esfera
  function latLonToVec3(lat, lon, r) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  // Contorno de continentes desde world-atlas (igual que los mapas D3 de la landing original)
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
    .then((r) => r.json())
    .then((topo) => {
      if (typeof topojson === "undefined") return;
      const land = topojson.mesh(topo, topo.objects.countries);
      const positions = [];
      const addLine = (coords) => {
        for (let i = 0; i < coords.length - 1; i++) {
          const a = latLonToVec3(coords[i][1], coords[i][0], GLOBE_RADIUS);
          const b = latLonToVec3(coords[i + 1][1], coords[i + 1][0], GLOBE_RADIUS);
          positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      };
      if (land.type === "MultiLineString") land.coordinates.forEach(addLine);
      else addLine(land.coordinates);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
      globe.add(new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: 0xb5b5b0, transparent: true, opacity: 0.7 })
      ));
    })
    .catch(() => { /* sin internet: queda la esfera de rejilla */ });

  // Puntos de cobertura (los mismos de la landing original)
  // Puntos blancos sobre globo negro, como en los mapas de la landing original
  const LOCATIONS = [
    { name: "Cancún — Sede", lat: 21.16, lon: -86.85, color: 0xffffff, size: 0.14, region: "mx", sede: true },
    { name: "Mérida", lat: 20.97, lon: -89.62, color: 0xcccccc, size: 0.09, region: "mx" },
    { name: "Playa del Carmen", lat: 20.63, lon: -87.07, color: 0xcccccc, size: 0.09, region: "mx" },
    { name: "Lima", lat: -12.05, lon: -77.04, color: 0xdddddd, size: 0.1, region: "latam" },
    { name: "Santiago", lat: -33.45, lon: -70.67, color: 0xdddddd, size: 0.1, region: "latam" },
  ];
  const pulseRings = [];
  const markerParts = []; // puntos y anillos, para resaltar por región
  const labels = [];      // etiquetas HTML proyectadas sobre los puntos

  const labelLayer = document.createElement("div");
  labelLayer.className = "globe-labels";
  document.body.appendChild(labelLayer);

  for (const loc of LOCATIONS) {
    const pos = latLonToVec3(loc.lat, loc.lon, GLOBE_RADIUS + 0.02);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(loc.size, 12, 12),
      new THREE.MeshBasicMaterial({ color: loc.color })
    );
    dot.position.copy(pos);
    dot.userData = { baseColor: loc.color, region: loc.region };
    globe.add(dot);
    markerParts.push(dot);

    // Anillo pulsante orientado hacia afuera de la esfera
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(loc.size * 1.6, loc.size * 1.9, 24),
      new THREE.MeshBasicMaterial({ color: loc.color, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    );
    ring.position.copy(pos);
    ring.lookAt(pos.clone().multiplyScalar(2));
    ring.userData = { phase: Math.random(), baseColor: loc.color, region: loc.region };
    globe.add(ring);
    pulseRings.push(ring);
    markerParts.push(ring);

    // Etiqueta de ciudad (div HTML que sigue al punto en pantalla)
    const el = document.createElement("span");
    el.className = "globe-label" + (loc.sede ? " globe-label--sede" : "");
    el.textContent = loc.name;
    labelLayer.appendChild(el);
    labels.push({ el, dot });
  }

  // ── Arcos de conexión: de la sede (Cancún) a las ciudades remotas ──
  const arcPulses = [];
  const sedePos = latLonToVec3(LOCATIONS[0].lat, LOCATIONS[0].lon, GLOBE_RADIUS + 0.02);
  for (const loc of LOCATIONS.filter((l) => l.region === "latam")) {
    const end = latLonToVec3(loc.lat, loc.lon, GLOBE_RADIUS + 0.02);
    // Punto de control elevado a mitad de camino → el arco se despega de la esfera
    const mid = sedePos.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(GLOBE_RADIUS * 1.45);
    const curve = new THREE.QuadraticBezierCurve3(sedePos, mid, end);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 })
    );
    globe.add(line);
    // Destello que recorre el arco
    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })
    );
    globe.add(spark);
    arcPulses.push({ curve, spark, offset: Math.random() });
  }

  // ── Halo: resplandor tenue alrededor de la esfera ──
  const haloCanvas = document.createElement("canvas");
  haloCanvas.width = haloCanvas.height = 256;
  const hctx = haloCanvas.getContext("2d");
  const grad = hctx.createRadialGradient(128, 128, 70, 128, 128, 128);
  grad.addColorStop(0.0, "rgba(255,255,255,0)");
  grad.addColorStop(0.58, "rgba(255,255,255,0)");
  grad.addColorStop(0.68, "rgba(255,255,255,0.22)");
  grad.addColorStop(1.0, "rgba(255,255,255,0)");
  hctx.fillStyle = grad;
  hctx.fillRect(0, 0, 256, 256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(haloCanvas),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.8,
  }));
  halo.scale.setScalar(GLOBE_RADIUS * 3.1);
  globe.add(halo);

  // Resalta los puntos de una región (los demás se atenúan); null = todos normales
  function setFocusRegion(region) {
    for (const part of markerParts) {
      part.material.color.set(region && part.userData.region !== region ? 0x4a4a4a : part.userData.baseColor);
    }
  }

  // Coloca el globo a la profundidad real de la sección #cobertura
  // (las secciones tienen alturas distintas, así que se calcula midiendo el documento)
  let globeSectionP = 0.25;
  let globeScaleMin = 0.42, globeScaleRange = 0.33;
  const coverageSection = document.getElementById("cobertura");
  function positionGlobe() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0 || !coverageSection) return;
    const center = coverageSection.offsetTop + coverageSection.offsetHeight / 2 - window.innerHeight / 2;
    globeSectionP = center / max;
    // 13 unidades por delante de la cámara cuando ésta llega a la parada
    globe.position.z = 6 - globeSectionP * TRAVEL_DEPTH - 13;

    // Escritorio (layout flanqueado): globo grande en el centro, entre las tarjetas.
    // Móvil (apilado): más pequeño y elevado, en el hueco sobre las tarjetas.
    const flanked = window.matchMedia("(min-width: 960px)").matches;
    globe.position.y = flanked ? -0.4 : 0.9;
    globeScaleMin = flanked ? 0.5 : 0.42;
    globeScaleRange = flanked ? 0.42 : 0.33;
  }
  window.addEventListener("load", positionGlobe);
  positionGlobe();

  // Arrastrar para girar el mundo (con inercia)
  let dragging = false;
  let dragX = 0, dragY = 0, targetDragX = 0, targetDragY = 0;
  let lastPX = 0, lastPY = 0;

  function coverageInView() {
    const r = coverageSection.getBoundingClientRect();
    return r.top < window.innerHeight * 0.8 && r.bottom > window.innerHeight * 0.2;
  }

  window.addEventListener("pointerdown", (e) => {
    if (!coverageInView()) return;
    if (e.target.closest("a, button, .card, .nav")) return; // no interferir con la interfaz
    dragging = true;
    lastPX = e.clientX;
    lastPY = e.clientY;
    coverageSection.classList.add("grabbing");
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    targetDragY += (e.clientX - lastPX) * 0.005;
    targetDragX += (e.clientY - lastPY) * 0.003;
    targetDragX = Math.max(-0.8, Math.min(0.8, targetDragX));
    lastPX = e.clientX;
    lastPY = e.clientY;
  });
  function endDrag() {
    dragging = false;
    coverageSection.classList.remove("grabbing");
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag); // en móvil, si el gesto se convierte en scroll

  // ── Las tarjetas de cobertura dirigen el globo ──
  // Al pasar el cursor (o tocar) una tarjeta, el globo gira hacia su región,
  // se acerca un poco y resalta sus puntos; al salir, vuelve a la vista general.
  let focusZoom = 0, focusZoomTarget = 0;
  document.querySelectorAll("[data-globe-focus]").forEach((card) => {
    const lat = parseFloat(card.dataset.lat);
    const lon = parseFloat(card.dataset.lon);
    const focus = () => {
      // rotación que deja esa lat/lon mirando de frente a la cámara
      targetDragY = THREE.MathUtils.degToRad(-90 - lon);
      targetDragX = THREE.MathUtils.degToRad(lat);
      focusZoomTarget = 1;
      setFocusRegion(card.dataset.globeFocus);
    };
    const unfocus = () => {
      targetDragY = 0;
      targetDragX = 0;
      focusZoomTarget = 0;
      setFocusRegion(null);
    };
    card.addEventListener("pointerenter", focus);
    card.addEventListener("pointerleave", unfocus);
  });

  // ── Scroll → posición de la cámara (con suavizado) ──
  let scrollProgress = 0;   // 0 → 1 a lo largo de la página
  let smoothProgress = 0;

  function readScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = max > 0 ? window.scrollY / max : 0;
    document.getElementById("progressBar").style.width = (scrollProgress * 100).toFixed(1) + "%";
  }
  window.addEventListener("scroll", readScroll, { passive: true });

  // ── Ratón → paralaje sutil de la cámara ──
  let mouseX = 0, mouseY = 0, smoothMouseX = 0, smoothMouseY = 0;
  window.addEventListener("pointermove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    positionGlobe(); // la altura del documento cambia con el ancho de pantalla
  }
  window.addEventListener("resize", resize);
  resize();
  readScroll();

  // Sincroniza los acentos de la interfaz (barra, títulos, iconos)
  // con la atmósfera de la sección activa — solo cuando cambia de sección
  let lastAtmoIndex = -1;
  function syncUiAccent(progress) {
    const idx = Math.min(ATMOS.length - 1, Math.round(progress * (ATMOS.length - 1)));
    if (idx === lastAtmoIndex) return;
    lastAtmoIndex = idx;
    const root = document.documentElement.style;
    root.setProperty("--accent", "#" + ATMOS[idx].key.getHexString());
    root.setProperty("--accent-2", "#" + ATMOS[idx].fill.getHexString());
  }

  function animate() {
    // Suavizado: la cámara "persigue" el scroll y el ratón con inercia
    smoothProgress += (scrollProgress - smoothProgress) * 0.06;
    smoothMouseX += (mouseX - smoothMouseX) * 0.05;
    smoothMouseY += (mouseY - smoothMouseY) * 0.05;

    camera.position.z = 6 - smoothProgress * TRAVEL_DEPTH;
    camera.position.x = smoothMouseX * 0.8;
    camera.position.y = -smoothMouseY * 0.5;
    camera.lookAt(0, 0, camera.position.z - 10);

    // Las luces viajan con la cámara
    keyLight.position.set(camera.position.x + 4, 3, camera.position.z - 6);
    fillLight.position.set(camera.position.x - 5, -3, camera.position.z - 10);

    // ── Atmósfera: fundido continuo entre los colores de cada sección ──
    const t = smoothProgress * (ATMOS.length - 1);
    const i = Math.min(Math.floor(t), ATMOS.length - 2);
    const f = t - i;
    atmoBg.lerpColors(ATMOS[i].bg, ATMOS[i + 1].bg, f);
    scene.fog.color.copy(atmoBg);
    renderer.setClearColor(atmoBg, 1); // el fondo coincide con la niebla → profundidad creíble
    keyLight.color.lerpColors(ATMOS[i].key, ATMOS[i + 1].key, f);
    fillLight.color.lerpColors(ATMOS[i].fill, ATMOS[i + 1].fill, f);
    wireMatA.color.copy(keyLight.color);
    wireMatB.color.copy(fillLight.color);
    syncUiAccent(smoothProgress);

    if (!reducedMotion) {
      for (const m of shapes) {
        m.rotation.x += m.userData.spin.x;
        m.rotation.y += m.userData.spin.y;
      }
    }

    // ── Globo: giro con inercia + scroll + pulso de marcadores ──
    dragX += (targetDragX - dragX) * 0.08;
    dragY += (targetDragY - dragY) * 0.08;
    const now = performance.now() * 0.001;

    // Ampliación al llegar: crece al acercarse a la parada de Cobertura,
    // pero acotado para caber entre el encabezado y las tarjetas
    // (~40% de la altura de pantalla en su punto máximo)
    const nearness = 1 - Math.min(1, Math.abs(smoothProgress - globeSectionP) / 0.1);
    const eased = nearness * nearness * (3 - 2 * nearness); // suavizado (smoothstep)
    focusZoom += (focusZoomTarget - focusZoom) * 0.06; // acercamiento al enfocar una tarjeta
    globe.scale.setScalar((globeScaleMin + eased * globeScaleRange) * (1 + focusZoom * 0.14));
    // El giro ligado al scroll se desvanece al llegar a la parada (eased → 1),
    // así el globo queda "aparcado" mostrando América y los puntos de
    // cobertura. Una vez ahí, solo gira si el usuario lo arrastra.
    globe.rotation.y = (smoothProgress - globeSectionP) * 1.5 * (1 - eased) + dragY;
    globe.rotation.x = 0.15 * (1 - eased) + dragX;

    if (!reducedMotion) {
      for (const ring of pulseRings) {
        const p = (now * 0.6 + ring.userData.phase) % 1;
        ring.scale.setScalar(1 + p * 1.6);
        ring.material.opacity = 0.7 * (1 - p);
      }
      // Destellos recorriendo los arcos sede → ciudades remotas
      for (const a of arcPulses) {
        const p = (now * 0.16 + a.offset) % 1;
        a.spark.position.copy(a.curve.getPoint(p));
        a.spark.material.opacity = Math.sin(p * Math.PI); // aparece y se desvanece en los extremos
      }
    }

    // ── Etiquetas de ciudad: siguen a su punto en pantalla ──
    // Solo visibles cerca de la parada y cuando el punto mira a la cámara
    globe.getWorldPosition(tmpCenter);
    for (const { el, dot } of labels) {
      dot.getWorldPosition(tmpPos);
      tmpNormal.copy(tmpPos).sub(tmpCenter).normalize();
      tmpView.copy(camera.position).sub(tmpPos).normalize();
      const facing = tmpNormal.dot(tmpView);
      if (eased > 0.2 && facing > 0.25) {
        tmpPos.project(camera);
        const x = (tmpPos.x + 1) / 2 * window.innerWidth;
        const y = (1 - tmpPos.y) / 2 * window.innerHeight;
        el.style.transform = `translate(-50%, -150%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        el.style.opacity = Math.min(1, (facing - 0.25) * 4) * eased;
      } else {
        el.style.opacity = 0;
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

// ── 2. Inclinación 3D de tarjetas (solo con puntero fino) ──
(function () {
  if (isMobile || reducedMotion || !window.matchMedia("(hover: hover)").matches) return;

  document.querySelectorAll(".tilt").forEach((card) => {
    // Sustituye la transición larga de la animación de aparición por una corta,
    // para que la inclinación responda al instante
    card.addEventListener("pointerenter", () => {
      card.style.transition = "transform 0.15s ease-out, border-color 0.25s, box-shadow 0.25s";
    });
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateZ(6px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
})();

// ── 3. Menú móvil ──────────────────────────
(function () {
  const toggle = document.querySelector(".nav__toggle");
  const links = document.querySelector(".nav__links");

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });

  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );
})();

// ── 4. Aparición de paneles al llegar a ellos ──
(function () {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
})();

// ── 5. Barra de progreso también sin Three.js ──
(function () {
  if (typeof THREE !== "undefined") return; // ya la actualiza la escena
  const bar = document.getElementById("progressBar");
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0).toFixed(1) + "%";
  }, { passive: true });
})();
