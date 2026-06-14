/* ================================================
   BIRTHDAY WEBSITE — script.js
   Typing effect, music player, page transitions
   ================================================ */

// ---- Track list ----
// Ganti nama track sesuai nama lagu aslinya
const TRACKS = [
  {
    file: 'assets/music/selamat_ulang_tahun.mp3',
    name: 'Selamat Ulang Tahun',
    cover: 'assets/covers/ulang_tahun.jpg'
  },
  {
    file: 'assets/music/Feast - Tarot.mp3',
    name: 'Tarot',
    cover: 'assets/covers/tarot.jpg'
  },
  {
    file: 'assets/music/Bruno Major - Nothing.mp3',
    name: 'Nothing',
    cover: 'assets/covers/nothing.jpg'
  },
  {
    file: 'assets/music/Bruno Major - The Most Beautiful Thing.mp3',
    name: 'The Most Beautiful Thing',
    cover: 'assets/covers/the_most_thing.jpg'
  },
  {
    file: 'assets/music/Dewa 19 - Aku Milikmu.mp3',
    name: 'Aku Milikmu',
    cover: 'assets/covers/aku_milikmu.jpg'
  },
  {
    file: 'assets/music/Dewa 19 - Pupus.mp3',
    name: 'Pupus',
    cover: 'assets/covers/pupus.jpg'
  },
  {
    file: 'assets/music/Hindia - Cincin.mp3',
    name: 'Cincin',
    cover: 'assets/covers/cincin.jpg'
  },
  {
    file: 'assets/music/Hindia - Everything U Are.mp3',
    name: 'Everything U Are',
    cover: 'assets/covers/every_thing_you_are.jpg'
  },
  {
    file: 'assets/music/Hindia ft. Rara Sekar - Membasuh.mp3',
    name: 'Membasuh',
    cover: 'assets/covers/membasuh.jpg'
  },
  {
    file: 'assets/music/Iqbaal Ramadhan - Hello You - Ost. #TemanTapiMenikahmp3',
    name: 'Hello You',
    cover: 'assets/covers/hello_you.jpg'
  },
  {
    file: 'assets/music/JVKE - Pretty.mp3',
    name: 'Pretty',
    cover: 'assets/covers/pretty.jpg'
  },
  {
    file: 'assets/music/Sheila On 7 - Pemuja Rahasia.mp3',
    name: 'Pemuja Rahasia',
    cover: 'assets/covers/pemuja_rahasia.jpg'
  },
  {
    file: 'assets/music/Taylor Swift - Enchanted.mp3',
    name: 'Enchanted',
    cover: 'assets/covers/enhanted.jpg'
  },
  {
    file: 'assets/music/The 1975 - About You.mp3',
    name: 'About You',
    cover: 'assets/covers/about_you.jpg'
  },
  {
    file: 'assets/music/Wave To Earth - Love.mp3',
    name: 'Love',
    cover: 'assets/covers/love.jpg'
  },
  {
    file: 'assets/music/Wave To Earth - Seasons.mp3',
    name: 'Seasons',
    cover: 'assets/covers/season.jpg'
  },
  {
    file: 'assets/music/Yahya - Keepyousafe.mp3',
    name: 'Keepyousafe',
    cover: 'assets/covers/keepyousave.jpg'
  }
];

// ---- State ----
let currentTrack = 0;
let isPlaying    = false;

// ---- DOM refs ----
const audio         = document.getElementById('audio-player');
const btnPlay       = document.getElementById('btn-play');
const btnPrev       = document.getElementById('btn-prev');
const btnNext       = document.getElementById('btn-next');
const iconPlay      = document.getElementById('icon-play');
const iconPause     = document.getElementById('icon-pause');
const trackNameEl   = document.getElementById('track-name');
const trackNumEl    = document.getElementById('track-num');
const progressFill  = document.getElementById('progress-fill');
const timeCurrent   = document.getElementById('time-current');
const timeTotal     = document.getElementById('time-total');
const dotsWrap      = document.getElementById('player-dots');
const btnLanjut     = document.getElementById('btn-lanjut');
const musicSection  = document.getElementById('music-section');
const textHai       = document.getElementById('text-hai');
const textSesuatu   = document.getElementById('text-sesuatu');
const player        = document.querySelector('.player');


if (dotsWrap) {
  dotsWrap.innerHTML = '';

  TRACKS.forEach((_, index) => {
    const dot = document.createElement('button');

    dot.className = index === 0 ? 'dot dot--active' : 'dot';
    dot.dataset.track = index;
    dot.type = 'button';

    dotsWrap.appendChild(dot);
  });
}

const dots = document.querySelectorAll('.dot');

/* ================================================
   TYPING EFFECT
   ================================================ */

/**
 * Types text character by character into an element.
 * Returns a Promise that resolves when typing is done.
 */
function typeText(el, text, speed = 68) {
  return new Promise(resolve => {
    let i = 0;

    // Add blinking cursor
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    el.appendChild(cursor);

    function tick() {
      if (i < text.length) {
        // Insert char before cursor
        cursor.insertAdjacentText('beforebegin', text[i]);
        i++;
        setTimeout(tick, speed + Math.random() * 30); // slight human variation
      } else {
        resolve();
      }
    }

    setTimeout(tick, speed);
  });
}

/**
 * Remove cursor from an element
 */
function removeCursor(el) {
  const cursor = el.querySelector('.cursor');
  if (cursor) cursor.remove();
}

/**
 * Main opening sequence
 */
async function runOpeningSequence() {
  // Small initial pause — cinematic breath
  await delay(700);

  // Type "Hai Mon"
  await typeText(textHai, 'Hai Mon', 80);

  await delay(500);
  removeCursor(textHai);

  await delay(300);

  // Type "Aku ada sesuatu buat kamu.."
  await typeText(textSesuatu, 'Aku ada sesuatu buat kamu..', 55);

  await delay(400);
  removeCursor(textSesuatu);

  // Show music section
  await delay(700);

  textHai.style.opacity = '0';
  textHai.style.transform = 'translateY(-20px)';

  textSesuatu.style.opacity = '0';
  textSesuatu.style.transform = 'translateY(-20px)';

  setTimeout(() => {
    textHai.style.display = 'none';
    textSesuatu.style.display = 'none';
  }, 500);

  musicSection.classList.remove('hidden');
}

/* ================================================
   MUSIC PLAYER
   ================================================ */

/** Load and optionally play a track by index */
function loadTrack(index, autoplay = false) {
  currentTrack = index;
  const track = TRACKS[index];

  const albumCover = document.getElementById('album-cover');

  audio.src = track.file;
  trackNameEl.textContent = track.name;
  trackNumEl.textContent = `${index + 1} / ${TRACKS.length}`;

  if (albumCover && track.cover) {
    albumCover.src = track.cover;
  }

  // Update dots
  dots.forEach((d, i) => d.classList.toggle('dot--active', i === index));

  // Reset progress
  progressFill.style.width = '0%';
  timeCurrent.textContent = '0:00';
  timeTotal.textContent = '0:00';

  if (autoplay) {
    audio.play().then(() => setPlayingState(true)).catch(() => {});
  } else {
    setPlayingState(false);
  }
}

/** Toggle playing UI state */
function setPlayingState(playing) {
  isPlaying = playing;
  iconPlay.classList.toggle('hidden', playing);
  iconPause.classList.toggle('hidden', !playing);
  player.classList.toggle('player--playing', playing);
}

/** Format seconds → m:ss */
function formatTime(secs) {
  if (isNaN(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// Play / Pause
btnPlay.addEventListener('click', () => {
  if (!audio.src || audio.src === window.location.href) {
    loadTrack(currentTrack, true);
    return;
  }
  if (isPlaying) {
    audio.pause();
    setPlayingState(false);
  } else {
    audio.play().then(() => setPlayingState(true)).catch(() => {});
  }
});

// Previous track
btnPrev.addEventListener('click', () => {
  const prev = (currentTrack - 1 + TRACKS.length) % TRACKS.length;
  loadTrack(prev, isPlaying);
});

// Next track
btnNext.addEventListener('click', () => {
  const next = (currentTrack + 1) % TRACKS.length;
  loadTrack(next, isPlaying);
});

// Dot selectors
dots.forEach(dot => {
  dot.addEventListener('click', () => {
    const idx = parseInt(dot.dataset.track);
    loadTrack(idx, isPlaying);
  });
});

// Progress update
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = pct + '%';
  timeCurrent.textContent  = formatTime(audio.currentTime);
  timeTotal.textContent    = formatTime(audio.duration);
});

// Loaded metadata
audio.addEventListener('loadedmetadata', () => {
  timeTotal.textContent = formatTime(audio.duration);
});

// Auto next
audio.addEventListener('ended', () => {
  const next = (currentTrack + 1) % TRACKS.length;
  loadTrack(next, true);
});

// Click progress bar to seek
document.querySelector('.player__progress-bar').addEventListener('click', (e) => {
  if (!audio.duration) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  audio.currentTime = ratio * audio.duration;
});

/* ================================================
   LANJUT BUTTON — Candle Scene Transition
   ================================================ */
function getTransitionOverlay() {
  let overlay = document.getElementById('transition-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'transition-overlay';
    document.body.appendChild(overlay);
  }
  return overlay;
}

function switchPage(fromId, toId, afterShow) {
  const overlay = getTransitionOverlay();
  overlay.classList.remove('fade-out');
  overlay.classList.add('fade-in');

  setTimeout(() => {
    const fromPage = document.getElementById(fromId);
    const toPage = document.getElementById(toId);

    if (fromPage) fromPage.classList.remove('page--active');
    if (toPage) toPage.classList.add('page--active');

    if (typeof afterShow === 'function') afterShow();

    overlay.classList.remove('fade-in');
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.classList.remove('fade-out'), 900);
  }, 900);
}

let candlePageStarted = false;
let birthdayPageStarted = false;
let alreadyBlown = false;
let micStream = null;

const candleCss = document.getElementById('candle-css');
const cake = document.getElementById('cake');
const candleColors = [
  'green-candle',
  'purple-candle',
  'blue-candle',
  'yellow-candle',
];

function createCandles(count = 5) {
  if (!cake) return;

  cake.innerHTML = '';

  const CAKE_VISUAL_WIDTH = 35;
  const CANDLE_VISUAL_WIDTH = 2;
  const candlesPerRow = 5;
  const shiftAmount = 3;

  for (let i = 0; i < count; i++) {
    const candle = document.createElement('div');
    candle.classList.add('candle');
    candle.classList.add(candleColors[i % candleColors.length]);

    const row = Math.floor(i / candlesPerRow);
    const col = i % candlesPerRow;
    const totalCandlesInRow = Math.min(candlesPerRow, count - row * candlesPerRow);
    const rowSpacing = CAKE_VISUAL_WIDTH / (totalCandlesInRow + 1);
    const leftBase = rowSpacing * (col + 1) - CANDLE_VISUAL_WIDTH / 2 + 5;
    const rowShift = row % 2 === 0 ? 0 : shiftAmount;

    candle.style.position = 'absolute';
    candle.style.top = `${10 + row * 3}px`;
    candle.style.left = `${leftBase - rowShift + 4}px`;

    cake.appendChild(candle);
  }
}

function stopMicStream() {
  if (!micStream) return;
  micStream.getTracks().forEach(track => track.stop());
  micStream = null;
}

function showCandlesPage() {
  if (candlePageStarted) return;

  candlePageStarted = true;
  birthdayPageStarted = false;
  alreadyBlown = false;

  if (candleCss) candleCss.disabled = false;

  const subTitle = document.getElementById('subTitle');
  if (subTitle) subTitle.textContent = 'semoga aja  kamu suka model kue nya';

  createCandles(18);
  switchPage('page-opening', 'page-candles', () => {
    setTimeout(startMicDetection, 500);
  });
}

function showBirthdayPage() {
  if (birthdayPageStarted) return;

  birthdayPageStarted = true;
  stopMicStream();

  switchPage('page-candles', 'page-birthday', () => {
    if (candleCss) candleCss.disabled = true;
    setTimeout(launchConfetti, 300);
    window.dispatchEvent(new CustomEvent('birthday-page-shown'));
  });
}

function blowOutCandles() {
  if (alreadyBlown) return;

  alreadyBlown = true;
  const candles = document.querySelectorAll('#page-candles .candle');

  candles.forEach((candle) => {
    const delay = Math.random() * 850;
    setTimeout(() => {
      candleColors.forEach((color) => {
        if (candle.classList.contains(color)) {
          candle.classList.add('blown');
        }
      });
    }, delay);
  });

  setTimeout(() => {
    const subTitle = document.getElementById('subTitle');
    if (subTitle) {
      subTitle.textContent = 'yeay, wish-nya udah dikirim. sebentar lagi masuk yaa 🎉';
    }

    setTimeout(showBirthdayPage, 1250);
  }, 1100);
}

async function startMicDetection() {
  if (alreadyBlown || birthdayPageStarted) return;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.log('Mic API tidak tersedia di browser ini.');
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    micStream = stream;

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();

    analyser.fftSize = 512;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    function detectBlow() {
      if (alreadyBlown || birthdayPageStarted) {
        try { audioContext.close(); } catch (e) {}
        return;
      }

      analyser.getByteFrequencyData(dataArray);

      let highFreqSum = 0;
      let lowFreqSum = 0;
      const midpoint = dataArray.length / 2;

      for (let i = 0; i < dataArray.length; i++) {
        if (i < midpoint) lowFreqSum += dataArray[i];
        else highFreqSum += dataArray[i];
      }

      const highAvg = highFreqSum / midpoint;
      const lowAvg = lowFreqSum / midpoint;
      const ratio = highAvg / (lowAvg + 1);

      if (ratio > 0.18 || highAvg > 18) {
        blowOutCandles();
        return;
      }

      requestAnimationFrame(detectBlow);
    }

    detectBlow();
  } catch (err) {
    console.log('Mic tidak aktif:', err);
  }
}

btnLanjut.addEventListener('click', () => {
  showCandlesPage();
});

const manualBlowBtn = document.getElementById('manualBlowBtn');
if (manualBlowBtn) {
  manualBlowBtn.addEventListener('click', blowOutCandles);
}

const btnSkipCandles = document.getElementById('btn-skip-candles');
if (btnSkipCandles) {
  btnSkipCandles.addEventListener('click', showBirthdayPage);
}


/* ================================================
   CONFETTI — lightweight canvas implementation
   ================================================ */

function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  const W      = canvas.width  = window.innerWidth;
  const H      = canvas.height = window.innerHeight;

  // Soft pastel palette matching birthday page
  const COLORS = [
    '#f9c5d1', '#fde2e8', '#d4a8e8', '#f5c6ec',
    '#b4e0fa', '#ffd6a5', '#caffbf', '#fdffb6'
  ];

  const count  = 110;
  const pieces = [];

  for (let i = 0; i < count; i++) {
    pieces.push({
      x:     Math.random() * W,
      y:     -20 - Math.random() * 200,
      size:  4 + Math.random() * 7,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rot:   Math.random() * Math.PI * 2,
      rotV:  (Math.random() - 0.5) * 0.12,
      vx:    (Math.random() - 0.5) * 2.2,
      vy:    1.4 + Math.random() * 2.2,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      alpha: 0.85 + Math.random() * 0.15,
    });
  }

  let frame;
  let done = false;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    let alive = 0;

    pieces.forEach(p => {
      if (p.y > H + 30) return;
      alive++;
      p.x   += p.vx;
      p.y   += p.vy;
      p.rot += p.rotV;
      p.vy  += 0.035; // gentle gravity

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    if (alive > 0) {
      frame = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, W, H);
      done = true;
    }
  }

  draw();

  // Stop after 5s to save resources
  setTimeout(() => {
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, W, H);
  }, 5000);
}

function typeElement(el, speed = 12) {
  const fullText = el.dataset.text;

  el.textContent = '';

  let i = 0;

  const timer = setInterval(() => {
    el.textContent += fullText.charAt(i);

    i++;

    if (i >= fullText.length) {
      clearInterval(timer);
      el.classList.remove('typing-text');
    }
  }, speed);
}

/* ================================================
   UTILITY
   ================================================ */
function delay(ms) {
  return new Promise(res => setTimeout(res, ms));
}

/* ================================================
   INIT
   ================================================ */
window.addEventListener('DOMContentLoaded', () => {
  // Pre-select first track info (no autoplay yet)
  trackNameEl.textContent = TRACKS[0].name;
  trackNumEl.textContent  = `1 / ${TRACKS.length}`;

  // Start the opening sequence
  runOpeningSequence();
});

/* ================================================
   FADE-UP ON SCROLL — Message Bubbles
   ================================================ */

function initFadeUpObserver() {
  const targets = document.querySelectorAll('.fade-up');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger each bubble sedikit
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  // Tambahkan stagger delay otomatis
  targets.forEach((el, i) => {
    el.dataset.delay = i * 80; // 80ms antar elemen
    observer.observe(el);
  });
}

// Jalankan observer setelah halaman birthday aktif
window.addEventListener('birthday-page-shown', () => {
  setTimeout(initFadeUpObserver, 300);
});

// Fallback: init langsung kalau page-birthday sudah aktif dari awal
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('page-birthday').classList.contains('page--active')) {
    initFadeUpObserver();
  }
});

/* ================================================
   SCRAPBOOK PHOTOS — subtle entrance
   Float photos fade in saat page birthday aktif
   ================================================ */

function initFloatPhotos() {
  // Float photos muncul pelan setelah halaman terbuka
  document.querySelectorAll('.float-photo').forEach((el, i) => {
    setTimeout(() => {
      el.style.opacity = el.classList.contains('float-photo--1') ? '0.13' : '0.1';
    }, 800 + i * 400);
  });
}

// Jalankan setelah halaman birthday benar-benar muncul
window.addEventListener('birthday-page-shown', () => {
  setTimeout(initFloatPhotos, 700);
});

/* ================================================
   DREAMY BG PHOTO — fade in saat halaman birthday aktif
   ================================================ */
function initBgPhoto() {
  const bgPhoto = document.querySelector('.bday-bg-photo img');
  if (!bgPhoto) return;

  // Mulai dari invisible
  bgPhoto.style.opacity = '0';
  bgPhoto.style.transition = 'opacity 2.2s ease';

  // Fade in pelan setelah halaman terbuka
  setTimeout(() => {
    // Kembalikan ke opacity yang sudah di-set CSS per breakpoint
    // Pakai cara ini supaya tetap responsive
    bgPhoto.style.opacity = '';
    bgPhoto.style.transition = 'opacity 2.2s ease';

    // Setelah transition selesai, hapus inline style
    // biar CSS breakpoint bisa kontrol lagi
    setTimeout(() => {
      bgPhoto.style.transition = '';
    }, 2400);
  }, 600);
}

// Jalankan setelah halaman birthday benar-benar muncul
window.addEventListener('birthday-page-shown', () => {
  setTimeout(initBgPhoto, 700);
});

/* ================================================
   SCRAPBOOK ENTRANCE — fade in saat page birthday aktif
   ================================================ */
function initScrapEntrance() {
  const mainPhoto = document.querySelector('.main-photo');
  const scraps    = document.querySelectorAll('.scrap');

  // Main photo: fade + slide up
  if (mainPhoto) {
    mainPhoto.style.cssText += 'opacity:0; transform:translateY(20px);transition:opacity 1s ease, transform 1s ease;';
    setTimeout(() => {
      mainPhoto.style.opacity   = '';
      mainPhoto.style.transform = '';
    }, 300);
    setTimeout(() => {
      mainPhoto.style.transition = '';
      mainPhoto.style.cssText = mainPhoto.style.cssText
        .replace('opacity:0;','')
        .replace('transform:translateY(20px);','');
    }, 1400);
  }

  // Scraps: stagger satu per satu
  scraps.forEach((el, i) => {
    const originalOpacity = getComputedStyle(el).opacity;
    el.style.opacity    = '0';
    el.style.transition = `opacity 0.8s ease ${0.4 + i * 0.12}s`;
    setTimeout(() => {
      el.style.opacity = originalOpacity;
    }, 50);
    setTimeout(() => {
      el.style.transition = '';
    }, 1800 + i * 120);
  });
}

// Jalankan setelah halaman birthday benar-benar muncul
window.addEventListener('birthday-page-shown', () => {
  setTimeout(initScrapEntrance, 750);
});

/* ================================================
   LANDSCAPE COLLAGE
   1. Fade-in entrance saat halaman birthday aktif
   2. Parallax ringan saat scroll
   ================================================ */

function initLandscapeCollage() {
  const wraps = document.querySelectorAll('.ls-wrap');
  if (!wraps.length) return;

  /* -- 1. ENTRANCE: fade + slide up stagger -- */
  wraps.forEach((el, i) => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.9s ease ${0.2 + i * 0.18}s,
                           transform 0.9s ease ${0.2 + i * 0.18}s`;

    // Trigger reflow lalu fade in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.opacity   = '';
        el.style.transform = '';
      });
    });

    // Hapus inline style setelah animasi selesai
    // supaya CSS animation (floating) bisa jalan normal
    setTimeout(() => {
      el.style.transition = '';
      el.style.opacity    = '';
      el.style.transform  = '';
    }, 1400 + i * 180);
  });

  /* -- 2. PARALLAX: gerak sedikit saat scroll -- */
  const page = document.getElementById('page-birthday');
  if (!page) return;

  // Faktor parallax per landscape (kecil supaya subtle)
  const factors = [0.04, -0.03, 0.035];

  function onScroll() {
    const scrollY = page.scrollTop;

    wraps.forEach((el, i) => {
      // Hitung offset parallax
      const offset = scrollY * factors[i];

      // Gabung dengan rotate yang sudah ada via CSS var trick
      // — pakai translateY saja, rotate tetap dari CSS
      el.style.setProperty('--ls-parallax', `${offset}px`);
    });
  }

  // Tambahkan CSS var ke transform lewat inline style
  // supaya tidak konflik dengan animation
  wraps.forEach(el => {
    // Sisipkan custom property sebagai tambahan
    el.style.translate = '0 var(--ls-parallax, 0px)';
  });

  page.addEventListener('scroll', onScroll, { passive: true });
}

/* Jalankan setelah halaman birthday benar-benar muncul */
window.addEventListener('birthday-page-shown', () => {
  setTimeout(initLandscapeCollage, 850);
});

/* ================================================
   FLOWER SURPRISE — peonia iframe
   ================================================ */
const btnOpenFlower = document.getElementById('btn-open-flower');
const btnBackBirthday = document.getElementById('btn-back-birthday');
const flowerFrame = document.getElementById('flower-frame');
const btnOpenParticle = document.getElementById('btn-open-particle');

function showFlowerPage() {
  if (flowerFrame && flowerFrame.dataset.src && flowerFrame.getAttribute('src') === 'about:blank') {
    flowerFrame.setAttribute('src', flowerFrame.dataset.src);
  }

  switchPage('page-birthday', 'page-flower');
}

function backToBirthdayFromFlower() {
  switchPage('page-flower', 'page-birthday', () => {
    window.dispatchEvent(new CustomEvent('birthday-page-shown'));
  });
}

function showParticlePage() {
  switchPage('page-flower', 'page-particle', () => {
    if (window.startParticleExperience) {
      window.startParticleExperience();
    }
  });
}

if (btnOpenFlower) {
  btnOpenFlower.addEventListener('click', showFlowerPage);
}

if (btnBackBirthday) {
  btnBackBirthday.addEventListener('click', backToBirthdayFromFlower);
}

if (btnOpenParticle) {
  btnOpenParticle.addEventListener('click', showParticlePage);
}

const btnBackFromParticle = document.getElementById('btn-back-from-particle');

if (btnBackFromParticle) {
  btnBackFromParticle.addEventListener('click', () => {
    switchPage('page-particle', 'page-flower');
  });
}

let birthdayTypingStarted = false;

function startBirthdayTyping() {
  if (birthdayTypingStarted) return;
  birthdayTypingStarted = true;

  document.querySelectorAll('.typing-text').forEach(el => {
    typeElement(el, 18);
  });
}

window.addEventListener('birthday-page-shown', () => {
  setTimeout(startBirthdayTyping, 700);
});

const openPhotoAlbum = document.getElementById('open-photo-album');
const photoAlbumOverlay = document.getElementById('photo-album-overlay');
const photoAlbumBack = document.getElementById('photo-album-back');
const photoAlbumBoard = document.querySelector('.photo-album-board');
const photoViewer = document.getElementById('photo-viewer');
const photoViewerImg = document.getElementById('photo-viewer-img');

function closePhotoViewer() {
  if (photoViewer) photoViewer.classList.add('hidden');
  if (photoViewerImg) photoViewerImg.src = '';
  photoAlbumBoard?.classList.remove('viewer-open');
}

function closePhotoAlbum() {
  closePhotoViewer();
  if (photoAlbumOverlay) photoAlbumOverlay.classList.add('hidden');
}

if (openPhotoAlbum && photoAlbumOverlay) {
  openPhotoAlbum.addEventListener('click', () => {
    photoAlbumOverlay.classList.remove('hidden');
  });
}

if (photoAlbumBack) {
  photoAlbumBack.addEventListener('click', closePhotoAlbum);
}

document.querySelectorAll('.album-photo').forEach(photo => {
  photo.addEventListener('click', () => {
    const img = photo.querySelector('img');
    if (!img || !photoViewer || !photoViewerImg) return;

    photoViewerImg.src = img.src;
    photoViewer.classList.remove('hidden');
    photoAlbumBoard?.classList.add('viewer-open');
  });
});

if (photoViewer) {
  photoViewer.addEventListener('click', closePhotoViewer);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (photoViewer && !photoViewer.classList.contains('hidden')) {
      closePhotoViewer();
    } else if (photoAlbumOverlay && !photoAlbumOverlay.classList.contains('hidden')) {
      closePhotoAlbum();
    }
  }
});
