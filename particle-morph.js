/* =================================================
   PARTICLE MORPH V2 — interactive Three.js surprise
   Default: Happy Birthday Mona Nabila Yang ke 18
   Features: text morph, manual shapes, color themes, swipe rotate
   ================================================= */
(() => {
  let scene, camera, renderer, particles;
  let geometry, material;
  let positions, targets, velocities, colors;
  let ambientPositions, ambientColors, ambientParticles, ambientGeometry, ambientMaterial;
  let starPositions, starColors, starParticles, starGeometry, starMaterial;  let initialized = false;
  let rafId = null;
  let currentShape = 'default';
  let currentTheme = 'sakura';

  const isMobile = window.innerWidth < 640;
  const PARTICLE_COUNT = isMobile ? 15000 : 18000;

  const DEFAULT_TEXT = `Happy Birthday
Mona Nabila
Yang ke 18`;

  const THEMES = {
    sakura: ['#ff7fbd', '#ffc1dd', '#ffffff', '#ffdef0', '#d6a4ff'],
    galaxy: ['#9b7bff', '#55d6ff', '#ff77d9', '#ffffff', '#3a2bff'],
    gold: ['#ffd166', '#fff1a6', '#ffffff', '#ff9f1c', '#ffcf5c'],
    ocean: ['#55d6ff', '#8af5ff', '#ffffff', '#2f80ed', '#b3ecff']
  };

  const imageShapes = {
  flower: 'assets/shapes/flower.png',
  cat: 'assets/shapes/cat.png',
  rabbit: 'assets/shapes/rabbit.png',
  star: 'assets/shapes/star.png',
  planet: 'assets/shapes/saturn.png',
  blackhole: 'assets/shapes/blackhole.jpg'
  };

  const SHAPE_LABELS = {
    default: 'HBD',
    flower: 'bunga',
    star: 'bintang',
    blackhole: 'blackhole',
    heart: 'hati',
    cat: 'kucing',
    rabbit: 'kelinci',
    planet: 'planet'
  };

  const IMAGE_SHAPES = {
    flower: 'assets/shapes/flower.png',
    cat: 'assets/shapes/cat.png',
    rabbit: 'assets/shapes/rabbit.png',
    star: 'assets/shapes/star.png',
    planet: 'assets/shapes/saturn.png',
    blackhole: 'assets/shapes/blackhole.jpg',
    moon: 'assets/shapes/moon.jpg',
    whale: 'assets/shapes/whale.jpg',
    jellyfish: 'assets/shapes/jellyfish.png',
    spaceCat: 'assets/shapes/space_cat.jpg'
  };

  const imagePointCache = {};

  const rotation = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  const zoom = {
  current: isMobile ? 135 : 120,
  target: isMobile ? 135 : 120,
  min: 65,
  max: 210
  };

  function $(selector) {
    return document.querySelector(selector);
  }

  function $all(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function initParticleMorph() {
    if (initialized) {
      morphToDefault();
      return;
    }

    if (!window.THREE) {
      console.warn('Three.js belum kebaca.');
      return;
    }

    const canvas = document.getElementById('particle-canvas');
    if (!canvas) {
      console.warn('Canvas particle tidak ketemu.');
      return;
    }

    initialized = true;

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = isMobile ? 135 : 120;

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    positions = new Float32Array(PARTICLE_COUNT * 3);
    targets = new Float32Array(PARTICLE_COUNT * 3);
    velocities = new Float32Array(PARTICLE_COUNT * 3);
    colors = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const a = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.55) * (isMobile ? 150 : 180);

      positions[i3] = Math.cos(a) * r;
      positions[i3 + 1] = Math.sin(a) * r * 0.65;
      positions[i3 + 2] = (Math.random() - 0.5) * 160;

      targets[i3] = positions[i3];
      targets[i3 + 1] = positions[i3 + 1];
      targets[i3 + 2] = positions[i3 + 2];
    }

    geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    material = new THREE.PointsMaterial({
      size: isMobile ? 1.0 : 0.90,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
    createAmbientParticles();

    setupUI();
    setupDragRotate();
    setTheme('sakura');
    morphToDefault();

    window.addEventListener('resize', onResize, { passive: true });

    animate();
  }
  function createAmbientParticles() {
    const AMBIENT_COUNT = isMobile ? 2200 : 3600;
    const STAR_COUNT = isMobile ? 90 : 150;

    ambientPositions = new Float32Array(AMBIENT_COUNT * 3);
    ambientColors = new Float32Array(AMBIENT_COUNT * 3);

    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const i3 = i * 3;
      const a = Math.random() * Math.PI * 2;
      const r = 40 + Math.random() * 185;

      ambientPositions[i3] = Math.cos(a) * r;
      ambientPositions[i3 + 1] = Math.sin(a) * r * 0.7;
      ambientPositions[i3 + 2] = (Math.random() - 0.5) * 150;

      ambientColors[i3] = 1;
      ambientColors[i3 + 1] = 0.55;
      ambientColors[i3 + 2] = 0.85;
    }

    ambientGeometry = new THREE.BufferGeometry();
    ambientGeometry.setAttribute('position', new THREE.BufferAttribute(ambientPositions, 3));
    ambientGeometry.setAttribute('color', new THREE.BufferAttribute(ambientColors, 3));

    ambientMaterial = new THREE.PointsMaterial({
      size: isMobile ? 1.05 : 0.9,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    ambientParticles = new THREE.Points(ambientGeometry, ambientMaterial);
    scene.add(ambientParticles);

    starPositions = new Float32Array(STAR_COUNT * 3);
    starColors = new Float32Array(STAR_COUNT * 3);

    for (let i = 0; i < STAR_COUNT; i++) {
      const i3 = i * 3;
      const a = Math.random() * Math.PI * 2;
      const r = 80 + Math.random() * 210;

      starPositions[i3] = Math.cos(a) * r;
      starPositions[i3 + 1] = Math.sin(a) * r * 0.75;
      starPositions[i3 + 2] = -60 + Math.random() * 130;

      starColors[i3] = 1;
      starColors[i3 + 1] = 0.92;
      starColors[i3 + 2] = 1;
    }

    starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    starMaterial = new THREE.PointsMaterial({
      size: isMobile ? 2.4 : 2.0,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    starParticles = new THREE.Points(starGeometry, starMaterial);
    scene.add(starParticles);
  }

  function setupUI() {
    const input = document.getElementById('particle-text-input');
    const btnMorph = document.getElementById('btn-text-morph');
    const btnOpenPanel = document.getElementById('btn-open-text-panel');
    const btnClosePanel = document.getElementById('btn-close-text-panel');
    const panel = document.getElementById('particle-text-panel');
    const shapeSelect = document.getElementById('particle-shape-select');
    const themeSelect = document.getElementById('particle-theme-select');

    if (shapeSelect) {
      shapeSelect.addEventListener('change', () => {
        const shape = shapeSelect.value;

        currentShape = shape;

        if (shape === 'default') morphToDefault();
        else morphToShape(shape);
      });
    }

    if (themeSelect) {
      themeSelect.addEventListener('change', () => {
        setTheme(themeSelect.value);
      });
    }

    if (btnOpenPanel && panel) {
      btnOpenPanel.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.remove('hidden');
        setTimeout(() => input && input.focus(), 80);
      });
    }

    if (btnClosePanel && panel) {
      btnClosePanel.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.add('hidden');
      });
    }

    if (btnMorph && input) {
      btnMorph.addEventListener('click', (e) => {
        e.stopPropagation();
        const value = input.value.trim();

        if (!value) {
          morphToDefault();
        } else {
          morphToText(value);
        }

        if (panel) panel.classList.add('hidden');
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          btnMorph.click();
        }
      });
    }

    $all('.particle-shape-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shape = btn.dataset.shape;
        if (!shape) return;

        currentShape = shape;
        activateShapeButton(shape);

        if (shape === 'default') morphToDefault();
        else morphToShape(shape);
      });
    });

    $all('.particle-theme-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const theme = btn.dataset.theme || 'sakura';
        setTheme(theme);
      });
    });

    activateShapeButton('default');
    activateThemeButton('sakura');
  }

  function setupDragRotate() {
    const page = document.getElementById('page-particle');
    if (!page) return;

    page.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, input, .particle-text-panel')) return;

      rotation.dragging = true;
      rotation.lastX = e.clientX;
      rotation.lastY = e.clientY;

      try {
        page.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    page.addEventListener('pointermove', (e) => {
      if (!rotation.dragging) return;

      const dx = e.clientX - rotation.lastX;
      const dy = e.clientY - rotation.lastY;

      rotation.targetY += dx * 0.008;
      rotation.targetX += dy * 0.008;

      rotation.targetX = clamp(rotation.targetX, -1.15, 1.15);

      rotation.lastX = e.clientX;
      rotation.lastY = e.clientY;
    });

    function endDrag(e) {
      rotation.dragging = false;
      try {
        page.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }

    page.addEventListener('pointerup', endDrag);
    page.addEventListener('pointercancel', endDrag);
    page.addEventListener('pointerleave', () => {
      rotation.dragging = false;
    });

    page.addEventListener('wheel', (e) => {
  e.preventDefault();

  zoom.target += e.deltaY * 0.08;
  zoom.target = clamp(zoom.target, zoom.min, zoom.max);
  }, { passive: false });

  let pinchStartDistance = 0;
  let pinchStartZoom = zoom.target;

  page.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;

      pinchStartDistance = Math.sqrt(dx * dx + dy * dy);
      pinchStartZoom = zoom.target;
    }
  }, { passive: true });

  page.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchStartDistance > 0) {
      e.preventDefault();

      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      const diff = pinchStartDistance - distance;
      zoom.target = clamp(pinchStartZoom + diff * 0.35, zoom.min, zoom.max);
    }
  }, { passive: false });

  page.addEventListener('dblclick', () => {
    zoom.target = isMobile ? 135 : 120;
    rotation.targetX = 0;
    rotation.targetY = 0;
  });
  }

  function activateShapeButton(shape) {
    $all('.particle-shape-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.shape === shape);
    });
  }

  function activateThemeButton(theme) {
    $all('.particle-theme-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.theme === theme);
    });
  }

  function setTheme(theme) {
    currentTheme = THEMES[theme] ? theme : 'sakura';
    activateThemeButton(currentTheme);

    const palette = THEMES[currentTheme].map((c) => new THREE.Color(c));

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const c = palette[Math.floor(Math.random() * palette.length)];

      const glowMix = Math.random() * 0.22;
      colors[i3] = Math.min(1, c.r + glowMix);
      colors[i3 + 1] = Math.min(1, c.g + glowMix);
      colors[i3 + 2] = Math.min(1, c.b + glowMix);
    }

    if (geometry) geometry.attributes.color.needsUpdate = true;
  }

  function morphToDefault() {
    currentShape = 'default';
    activateShapeButton('default');
    morphToText(DEFAULT_TEXT, true);
  }

  function morphToText(text, isDefault = false) {
    currentShape = isDefault ? 'default' : 'text';
    if (!isDefault) activateShapeButton('');

    const cleanText = String(text).trim();

    const lines = isDefault
      ? DEFAULT_TEXT.split('\n')
      : splitTextSmart(cleanText);

    applyPoints(createTextPoints(lines));
  }

  async function morphToShape(shape) {
    let points;

    if (IMAGE_SHAPES[shape]) {
      points = await createImagePoints(IMAGE_SHAPES[shape], shape);
    } else if (shape === 'heart') {
      points = createHeartPoints();
    } else {
      points = createTextPoints([SHAPE_LABELS[shape] || shape]);
    }

    applyPoints(points);
  }

  function applyPoints(points) {
    if (!points || !points.length) points = createNebulaPoints();

    // Shuffle points sedikit supaya morph tidak terlalu grid/kaku
    shuffle(points);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = points[i % points.length];
      const i3 = i * 3;

      targets[i3] = p.x;
      targets[i3 + 1] = p.y;
      targets[i3 + 2] = p.z || 0;
    }
  }

  function animate(time = 0) {
    rafId = requestAnimationFrame(animate);
    const t = time * 0.001;

    if (!particles) return;

    const settle = currentShape === 'default' || currentShape === 'text' ? 0.024 : 0.021;
    const damping = currentShape === 'default' || currentShape === 'text' ? 0.82 : 0.835;
    const noiseAmount = currentShape === 'default' || currentShape === 'text' ? 0.018 : 0.055;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      const px = positions[i3];
      const py = positions[i3 + 1];
      const pz = positions[i3 + 2];

      const tx = targets[i3];
      const ty = targets[i3 + 1];
      const tz = targets[i3 + 2];

      const wave =
        Math.sin(t * 1.15 + i * 0.031) +
        Math.cos(t * 0.92 + i * 0.017);

      velocities[i3] += (tx - px) * settle;
      velocities[i3 + 1] += (ty - py) * settle;
      velocities[i3 + 2] += (tz - pz) * settle;

      velocities[i3] *= damping;
      velocities[i3 + 1] *= damping;
      velocities[i3 + 2] *= damping;

      positions[i3] += velocities[i3] + Math.sin(wave) * noiseAmount;
      positions[i3 + 1] += velocities[i3 + 1] + Math.cos(wave) * noiseAmount;
      positions[i3 + 2] += velocities[i3 + 2] + Math.sin(t + i * 0.01) * noiseAmount;
    }

    rotation.x += (rotation.targetX - rotation.x) * 0.09;
    rotation.y += (rotation.targetY - rotation.y) * 0.09;

    const idleY = Math.sin(t * 0.18) * 0.10;
    const idleX = Math.cos(t * 0.14) * 0.045;

    particles.rotation.x = rotation.x + idleX;
    particles.rotation.y = rotation.y + idleY;
    particles.rotation.z = Math.sin(t * 0.11) * 0.018;

    geometry.attributes.position.needsUpdate = true;

    zoom.current += (zoom.target - zoom.current) * 0.08;
    camera.position.z = zoom.current;

    if (ambientParticles) {
      const hue = Number(document.getElementById('particle-hue')?.value || 320);
      const glow = Number(document.getElementById('particle-glow')?.value || 1.2);
      const size = Number(document.getElementById('particle-size')?.value || 1.4);

      const color = new THREE.Color(`hsl(${hue}, 95%, 72%)`);

      for (let i = 0; i < ambientPositions.length / 3; i++) {
        const i3 = i * 3;

        const x = ambientPositions[i3];
        const y = ambientPositions[i3 + 1];

        ambientPositions[i3] += Math.sin(t * 0.38 + i * 0.029) * 0.075;
        ambientPositions[i3 + 1] += Math.cos(t * 0.31 + i * 0.021) * 0.075;
        ambientPositions[i3 + 2] += Math.sin(t * 0.24 + i * 0.011) * 0.055;

        const drift = Math.sqrt(x * x + y * y);
        if (drift > 235) {
          const a = Math.random() * Math.PI * 2;
          const r = 40 + Math.random() * 70;
          ambientPositions[i3] = Math.cos(a) * r;
          ambientPositions[i3 + 1] = Math.sin(a) * r * 0.7;
          ambientPositions[i3 + 2] = (Math.random() - 0.5) * 120;
        }

        ambientColors[i3] = color.r;
        ambientColors[i3 + 1] = color.g;
        ambientColors[i3 + 2] = color.b;
      }

      ambientMaterial.opacity = 0.16 + glow * 0.22;
      ambientMaterial.size = size * (isMobile ? 0.85 : 0.7);

      ambientGeometry.attributes.position.needsUpdate = true;
      ambientGeometry.attributes.color.needsUpdate = true;

      ambientParticles.rotation.x = particles.rotation.x * 0.42;
      ambientParticles.rotation.y = particles.rotation.y * 0.42;
    }

    if (starParticles) {
      const hue = Number(document.getElementById('particle-hue')?.value || 320);
      const glow = Number(document.getElementById('particle-glow')?.value || 1.2);

      const starColor = new THREE.Color(`hsl(${hue}, 100%, 88%)`);

      for (let i = 0; i < starPositions.length / 3; i++) {
        const i3 = i * 3;

        starPositions[i3] += Math.sin(t * 0.18 + i * 0.17) * 0.018;
        starPositions[i3 + 1] += Math.cos(t * 0.16 + i * 0.13) * 0.018;

        const twinkle = 0.65 + Math.sin(t * 1.6 + i) * 0.25;

        starColors[i3] = starColor.r * twinkle;
        starColors[i3 + 1] = starColor.g * twinkle;
        starColors[i3 + 2] = starColor.b * twinkle;
      }

      starMaterial.opacity = 0.25 + glow * 0.22;
      starMaterial.size = isMobile ? 2.2 : 1.9;

      starGeometry.attributes.position.needsUpdate = true;
      starGeometry.attributes.color.needsUpdate = true;

      starParticles.rotation.x = particles.rotation.x * 0.25;
      starParticles.rotation.y = particles.rotation.y * 0.25;
    }

    renderer.render(scene, camera);
  }

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function createImagePoints(src, shapeName = 'image') {
  const cacheKey = `${src}-${PARTICLE_COUNT}`;

  if (imagePointCache[cacheKey]) {
    return imagePointCache[cacheKey];
  }

  const img = await loadImage(src);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  canvas.width = 520;
  canvas.height = 520;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const ratio = Math.min(
    canvas.width * 0.82 / img.width,
    canvas.height * 0.82 / img.height
  );

  const w = img.width * ratio;
  const h = img.height * ratio;
  const x0 = (canvas.width - w) / 2;
  const y0 = (canvas.height - h) / 2;

  ctx.drawImage(img, x0, y0, w, h);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const candidates = [];

  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      const idx = (y * canvas.width + x) * 4;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      const brightness = (r + g + b) / 3;

      const isTransparentObject = a > 40;
      const isNotWhiteBg = brightness < 238;
      const isNotBlackBg = brightness > 18;

      let keep = false;

      if (a < 40) {
        keep = false;
      } else if (shapeName === 'blackhole') {
        keep = brightness > 35;
      } else if (shapeName === 'moon') {
        keep = brightness < 210 && brightness > 25;
      } else if (shapeName === 'jellyfish') {
        const blueDominant = b > r + 10 && b > g - 10;
        const notPaperBg = !(r > 205 && g > 205 && b > 195);
        keep = a > 40 && notPaperBg && blueDominant;
      } else {
        keep = isTransparentObject && isNotWhiteBg;
      }

      if (keep) {
        candidates.push({
          x,
          y,
          brightness,
          r,
          g,
          b
        });
      }
    }
  }

  if (!candidates.length) {
    return createNebulaPoints();
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  candidates.forEach((p) => {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  });

  const boxW = maxX - minX || 1;
  const boxH = maxY - minY || 1;
  const centerX = minX + boxW / 2;
  const centerY = minY + boxH / 2;

  const maxDim = Math.max(boxW, boxH);
  const targetSize = isMobile ? 72 : 86;
  const scale = targetSize / maxDim;

  const pts = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = candidates[Math.floor(Math.random() * candidates.length)];

    const thickness =
      shapeName === 'planet' || shapeName === 'blackhole'
        ? 18
        : 9;

    pts.push({
      x: (p.x - centerX) * scale,
      y: -(p.y - centerY) * scale,
      z: (Math.random() - 0.5) * thickness
    });
  }

  imagePointCache[cacheKey] = pts;
  return pts;
}

function createTextPoints(text) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  canvas.width = 1100;
  canvas.height = 520;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = Array.isArray(text)
    ? text.map(line => String(line).trim()).filter(Boolean)
    : String(text).split('\n').map(line => line.trim()).filter(Boolean);

  const finalLines = lines.length ? lines : ['Happy Birthday', 'Mona Nabila', 'Yang ke 18'];

  const fontSize = finalLines.length >= 3 ? 95 : 140;
  ctx.font = `900 ${fontSize}px Arial, sans-serif`;

  const lineHeight = fontSize * 1.08;
  const startY = canvas.height / 2 - ((finalLines.length - 1) * lineHeight) / 2;

  finalLines.forEach((line, i) => {
    ctx.fillText(line, canvas.width / 2, startY + i * lineHeight);
  });

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const pixels = [];

  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      const idx = (y * canvas.width + x) * 4;
      if (data[idx + 3] > 80) {
        pixels.push({ x, y });
      }
    }
  }

  const pts = [];
  const scale = 0.078;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = pixels[Math.floor(Math.random() * pixels.length)];

    pts.push({
      x: (p.x - canvas.width / 2) * scale,
      y: -(p.y - canvas.height / 2) * scale,
      z: (Math.random() - 0.5) * 1.2
    });
  }

  return pts;
}

  function splitTextSmart(text) {
    if (!text) return DEFAULT_TEXT.split('\n');

    if (text.includes('\n')) {
      return text.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 3);
    }

    const words = text.split(' ').filter(Boolean);

    if (text.length <= 12 || words.length <= 2) return [text];

    const lines = [];
    let line = '';

    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (test.length > 12 && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });

    if (line) lines.push(line);

    return lines.slice(0, 3);
  }

  function createNebulaPoints() {
    const pts = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.55) * (isMobile ? 78 : 92);

      pts.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.68,
        z: (Math.random() - 0.5) * 2
      });
    }

    return pts;
  }

  function createStemFlowerPoints() {
    const pts = [];

    // stem
    for (let i = 0; i < PARTICLE_COUNT * 0.18; i++) {
      const y = -44 + Math.random() * 58;
      pts.push({
        x: Math.sin((y + 44) * 0.08) * 2 + (Math.random() - 0.5) * 2.5,
        y,
        z: (Math.random() - 0.5) * 6
      });
    }

    // leaves
    for (let i = 0; i < PARTICLE_COUNT * 0.18; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      pts.push({
        x: side * (10 + Math.cos(a) * 14 * r),
        y: -22 + Math.sin(a) * 7 * r + side * 2,
        z: (Math.random() - 0.5) * 9
      });
    }

    // flower head petals
    for (let i = 0; i < PARTICLE_COUNT * 0.58; i++) {
      const a = Math.random() * Math.PI * 2;
      const petal = Math.abs(Math.sin(5 * a));
      const r = 9 + petal * 31 + Math.random() * 5;
      pts.push({
        x: Math.cos(a) * r,
        y: 25 + Math.sin(a) * r,
        z: (petal - 0.5) * 18 + (Math.random() - 0.5) * 8
      });
    }

    // center
    for (let i = 0; i < PARTICLE_COUNT * 0.06; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 8;
      pts.push({
        x: Math.cos(a) * r,
        y: 25 + Math.sin(a) * r,
        z: 8 + (Math.random() - 0.5) * 6
      });
    }

    return pts;
  }

  function createStarPoints() {
    const pts = [];
    const outer = isMobile ? 42 : 48;
    const inner = outer * 0.42;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const arm = Math.floor(Math.random() * 5);
      const local = (Math.random() - 0.5) * 0.55;
      const a = (arm / 5) * Math.PI * 2 - Math.PI / 2 + local;
      const mix = Math.random();
      const r = inner + (outer - inner) * Math.pow(mix, 0.35);

      pts.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: (Math.random() - 0.5) * 18
      });
    }

    return pts;
  }

  function createBlackholePoints() {
    const pts = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = i / PARTICLE_COUNT;
      const a = t * Math.PI * 2 * 7 + Math.random() * 0.25;
      const r = 8 + Math.pow(t, 0.72) * 58 + Math.random() * 5;

      pts.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.62,
        z: Math.sin(a * 2.1) * 18 + (Math.random() - 0.5) * 12
      });
    }

    return pts;
  }

  function createHeartPoints() {
    const pts = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = Math.random() * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);

      const scale = isMobile ? 2.0 : 2.3;

      pts.push({
        x: x * scale,
        y: y * scale - 7,
        z: (Math.random() - 0.5) * 20
      });
    }

    return pts;
  }

  function createCatPoints() {
    const pts = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const part = Math.random();

      if (part < 0.56) {
        // body/head oval
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random());
        pts.push({
          x: Math.cos(a) * 30 * rr,
          y: Math.sin(a) * 24 * rr - 8,
          z: (Math.random() - 0.5) * 14
        });
      } else if (part < 0.72) {
        // left ear
        pts.push({
          x: -22 + Math.random() * 16,
          y: 14 + Math.random() * 25,
          z: (Math.random() - 0.5) * 12
        });
      } else if (part < 0.88) {
        // right ear
        pts.push({
          x: 6 + Math.random() * 18,
          y: 14 + Math.random() * 25,
          z: (Math.random() - 0.5) * 12
        });
      } else {
        // tail curve
        const a = Math.random() * Math.PI * 1.4;
        pts.push({
          x: 28 + Math.cos(a) * 13,
          y: -12 + Math.sin(a) * 18,
          z: 2 + (Math.random() - 0.5) * 8
        });
      }
    }

    return pts;
  }

  function createRabbitPoints() {
    const pts = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const part = Math.random();

      if (part < 0.54) {
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random());
        pts.push({
          x: Math.cos(a) * 26 * rr,
          y: Math.sin(a) * 24 * rr - 13,
          z: (Math.random() - 0.5) * 12
        });
      } else if (part < 0.76) {
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random());
        pts.push({
          x: -13 + Math.cos(a) * 8 * rr,
          y: 20 + Math.sin(a) * 31 * rr,
          z: (Math.random() - 0.5) * 10
        });
      } else if (part < 0.96) {
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random());
        pts.push({
          x: 13 + Math.cos(a) * 8 * rr,
          y: 20 + Math.sin(a) * 31 * rr,
          z: (Math.random() - 0.5) * 10
        });
      } else {
        const a = Math.random() * Math.PI * 2;
        pts.push({
          x: 29 + Math.cos(a) * 6,
          y: -8 + Math.sin(a) * 6,
          z: 5
        });
      }
    }

    return pts;
  }

  function createPlanetPoints() {
    const pts = [];

    // sphere
    for (let i = 0; i < PARTICLE_COUNT * 0.62; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 28 + Math.random() * 4;

      pts.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi)
      });
    }

    // ring
    for (let i = 0; i < PARTICLE_COUNT * 0.38; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 38 + Math.random() * 20;

      pts.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.24,
        z: Math.sin(a) * 11 + (Math.random() - 0.5) * 4
      });
    }

    return pts;
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function onResize() {
    if (!camera || !renderer) return;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  window.startParticleExperience = function () {
    initParticleMorph();
  };
})();
