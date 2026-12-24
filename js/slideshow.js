// Wechselnde Titelbilder auf der Startseite.

function initSlideshow() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots   = document.querySelectorAll('.hero-dot');
  if (!slides.length) return;
  let current = 0, interval;
  function goTo(n) {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }
  dots.forEach(dot => dot.addEventListener('click', () => {
    clearInterval(interval); goTo(+dot.dataset.index);
    interval = setInterval(() => goTo(current + 1), 5500);
  }));
  interval = setInterval(() => goTo(current + 1), 5500);
}

initSlideshow();

// Dynamischer Notenschlüssel hinter „Zääma Musiziira“:
// Wechselt beim Scrollen weich durch die Vereinsfarben (Gold → Trachten-Rot → Vereinsgrün → Hellgold).
function initHeroClefScroll() {
  const clef = document.getElementById('heroClefBg');
  const hero = document.querySelector('.hero');
  if (!clef || !hero) return;

  const stops = [
    { t: 0.00, rgb: [201, 168, 76] },  // Logo-Gold (#c9a84c)
    { t: 0.38, rgb: [214, 48, 56] },   // Trachten-Rot (#d63038)
    { t: 0.72, rgb: [82, 178, 114] },  // Vereinsgrün (#52b272)
    { t: 1.00, rgb: [238, 206, 116] }, // Warmes Hellgold (#eece74)
  ];

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = 0;

  function interpolateRgb(progress) {
    const p = Math.max(0, Math.min(1, progress));
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (p >= a.t && p <= b.t) {
        const local = (p - a.t) / (b.t - a.t);
        return [
          Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * local),
          Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * local),
          Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * local),
        ];
      }
    }
    return stops[stops.length - 1].rgb;
  }

  function update() {
    rafId = 0;
    const travel = Math.max(240, hero.offsetHeight * 0.72);
    const progress = Math.max(0, Math.min(1, window.scrollY / travel));
    const [r, g, b] = interpolateRgb(progress);

    clef.style.setProperty('--clef-color', `rgb(${r}, ${g}, ${b})`);
    clef.style.setProperty('--clef-glow', `rgba(${r}, ${g}, ${b}, 0.5)`);
    if (!reduceMotion) {
      clef.style.setProperty('--clef-shift', `${(progress * 26).toFixed(1)}px`);
      clef.style.setProperty('--clef-rot', `${(-6 + progress * 10).toFixed(2)}deg`);
    }
  }

  function onScroll() {
    if (!rafId) rafId = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

initHeroClefScroll();

// Easter Egg: „Zeitreise …“ bei 1816 – dramatischer Zeitsprung ins historische 1816-Archiv.
function initTimeTravel1816() {
  const btn = document.getElementById('timeTravelBtn');
  if (!btn) return;

  const aboutImg = document.querySelector('.about-section .about-img-wrap img');
  const origAboutSrc = aboutImg?.getAttribute('src') || '';
  const origAboutAlt = aboutImg?.getAttribute('alt') || '';
  const historicSrc = 'images/general/damals.jpg';
  const historicAlt = 'Historische Aufnahme der Trachtenkapelle Riezlern';

  let overlay = null;
  let frame = null;
  let banner = null;
  let warp = null;
  let warpRaf = 0;
  let warpTimeout = 0;

  function clearWarp() {
    if (warpRaf) cancelAnimationFrame(warpRaf);
    if (warpTimeout) clearTimeout(warpTimeout);
    warpRaf = 0;
    warpTimeout = 0;
    warp?.remove();
    warp = null;
  }

  function stopTimeTravel() {
    clearWarp();
    document.documentElement.classList.remove('time-travel-1816');
    btn.textContent = 'Zeitreise …';
    btn.setAttribute('aria-pressed', 'false');
    if (aboutImg && origAboutSrc) {
      aboutImg.setAttribute('src', origAboutSrc);
      aboutImg.setAttribute('alt', origAboutAlt);
    }
    overlay?.remove();
    frame?.remove();
    banner?.remove();
    overlay = null;
    frame = null;
    banner = null;
  }

  function mountArchiveLook() {
    document.documentElement.classList.add('time-travel-1816');
    btn.textContent = 'Zurück ins Heute';
    btn.setAttribute('aria-pressed', 'true');
    if (aboutImg) {
      aboutImg.setAttribute('src', historicSrc);
      aboutImg.setAttribute('alt', historicAlt);
    }

    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'timetravel-sepia-layer';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '<div class="timetravel-scratches"></div>';
      document.body.appendChild(overlay);
    }

    if (!frame) {
      frame = document.createElement('div');
      frame.className = 'timetravel-frame';
      frame.setAttribute('aria-hidden', 'true');
      frame.innerHTML = `
        <span class="ttf-corner ttf-tl">❦</span>
        <span class="ttf-corner ttf-tr">❦</span>
        <span class="ttf-corner ttf-bl">❦</span>
        <span class="ttf-corner ttf-br">❦</span>
        <span class="ttf-stamp">ANNO 1816 · ARCHIV</span>
      `;
      document.body.appendChild(frame);
    }

    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'timetravel-banner';
      banner.setAttribute('role', 'status');
      banner.innerHTML = `
        <div class="timetravel-banner-text">
          <span class="timetravel-badge">ANNO 1816</span>
          <span><strong>Historische Chronik-Ansicht</strong> · Damals begann alles mit 8 bis 10 Bläsern in Riezlern.</span>
        </div>
        <button type="button" class="timetravel-close-btn">Zurück ins Heute</button>
      `;
      banner.querySelector('.timetravel-close-btn')?.addEventListener('click', stopTimeTravel);
      document.body.appendChild(banner);
    }
  }

  function startTimeTravel() {
    clearWarp();
    // Historisches Foto vorladen, damit es nach dem Blitz sofort sichtbar ist
    const preload = new Image();
    preload.src = historicSrc;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      mountArchiveLook();
      return;
    }

    // Dramatischer Zeitsprung-Countdown von heute rückwärts bis 1816
    const startYear = new Date().getFullYear();
    const targetYear = 1816;
    const duration = 1150;

    warp = document.createElement('div');
    warp.className = 'timetravel-warp';
    warp.setAttribute('aria-hidden', 'true');
    warp.innerHTML = `
      <div class="timetravel-warp-inner">
        <div class="timetravel-warp-label">✦ Zeitreise ins Kleinwalsertal ✦</div>
        <div class="timetravel-warp-year">${startYear}</div>
        <div class="timetravel-warp-sub">Rückspulen in die Gründungszeit …</div>
      </div>
    `;
    document.body.appendChild(warp);

    const yearEl = warp.querySelector('.timetravel-warp-year');
    const subEl = warp.querySelector('.timetravel-warp-sub');
    const t0 = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      // Ease-out: rast durch die Jahrzehnte und bremst kurz vor 1816 ab
      const eased = 1 - Math.pow(1 - p, 3);
      const currentYear = Math.round(startYear - (startYear - targetYear) * eased);
      if (yearEl) yearEl.textContent = String(currentYear);

      if (p < 1) {
        warpRaf = requestAnimationFrame(tick);
      } else {
        if (yearEl) yearEl.textContent = '1816';
        if (subEl) subEl.textContent = 'Willkommen im Jahr 1816 · Riezlern';
        mountArchiveLook();
        warp.classList.add('is-flash');
        warpTimeout = setTimeout(() => {
          warp?.classList.add('is-leaving');
          warpTimeout = setTimeout(clearWarp, 420);
        }, 320);
      }
    }

    warpRaf = requestAnimationFrame(tick);
  }

  btn.addEventListener('click', () => {
    if (document.documentElement.classList.contains('time-travel-1816') || warp) {
      stopTimeTravel();
    } else {
      startTimeTravel();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (document.documentElement.classList.contains('time-travel-1816') || warp)) {
      stopTimeTravel();
    }
  });
}

initTimeTravel1816();

// Easter Egg #5: Klick auf „Zääma Musiziira“ lässt den Notenschlüssel im Takt schwingen & sendet eine goldene Noten-Welle.
function initZaemaBeatEasterEgg() {
  const headline = document.getElementById('zaemaHeadline');
  const clef = document.getElementById('heroClefBg');
  const hero = document.querySelector('.hero');
  if (!headline || !clef || !hero) return;

  const waveLayer = document.createElement('div');
  waveLayer.className = 'hero-note-wave';
  waveLayer.setAttribute('aria-hidden', 'true');
  hero.appendChild(waveLayer);

  const badge = document.createElement('div');
  badge.className = 'hero-beat-badge';
  badge.setAttribute('aria-live', 'polite');
  headline.closest('.hero-text-backdrop')?.appendChild(badge);

  const glyphs = ['♪', '♫', '♩', '♬', '𝄞'];
  let modeIdx = 0; // wechselt zwischen 4/4 Marschtakt und 3/4 Walzertakt
  let activeTimers = [];

  function clearRun() {
    activeTimers.forEach(t => clearTimeout(t));
    activeTimers = [];
    clef.classList.remove('is-conducting', 'beat-march', 'beat-waltz');
    headline.classList.remove('is-beating', 'beat-march', 'beat-waltz');
    badge.classList.remove('is-visible');
  }

  function spawnWaveNotes(count, isWaltz) {
    const heroRect = hero.getBoundingClientRect();
    const headRect = headline.getBoundingClientRect();
    const originX = headRect.left - heroRect.left + headRect.width / 2;
    const originY = headRect.top - heroRect.top + headRect.height * 0.48;

    for (let i = 0; i < count; i++) {
      const note = document.createElement('span');
      note.className = 'hero-wave-note';
      note.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];

      // Fächerförmige Welle nach links, rechts und oben aus der Überschrift
      const spreadX = (Math.random() - 0.5) * Math.min(headRect.width * 0.85, 340);
      const startX = originX + spreadX;
      const startY = originY + (Math.random() - 0.5) * 44;

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * (isWaltz ? 2.1 : 2.5);
      const dist = 120 + Math.random() * 190;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 35;
      const rot = Math.round((Math.random() - 0.5) * 64);
      const size = (1.1 + Math.random() * 1.15).toFixed(2);
      const dur = (1.9 + Math.random() * 1.1).toFixed(2);

      note.style.left = `${startX.toFixed(1)}px`;
      note.style.top = `${startY.toFixed(1)}px`;
      note.style.setProperty('--wnx', `${dx.toFixed(1)}px`);
      note.style.setProperty('--wny', `${dy.toFixed(1)}px`);
      note.style.setProperty('--wnrot', `${rot}deg`);
      note.style.fontSize = `${size}rem`;
      note.style.animationDuration = `${dur}s`;

      waveLayer.appendChild(note);
      setTimeout(() => note.remove(), parseFloat(dur) * 1000 + 100);
    }
  }

  function triggerBeat() {
    clearRun();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isWaltz = modeIdx % 2 === 1;
    modeIdx += 1;

    const modeClass = isWaltz ? 'beat-waltz' : 'beat-march';
    badge.textContent = isWaltz ? '♫  3/4 Walzertakt' : '♩  4/4 Marschtakt';

    // Reflow erzwingen, damit erneuter Klick die Animation sauber neu startet
    void clef.offsetWidth;
    clef.classList.add('is-conducting', modeClass);
    headline.classList.add('is-beating', modeClass);
    badge.classList.add('is-visible');

    if (!reduced) {
      // Noten-Salven exakt im Takt (Marsch: 4 Schläge à 450ms, Walzer: 2 Takte à 3 Schläge)
      const beatTimes = isWaltz ? [0, 380, 760, 1140, 1520, 1900] : [0, 440, 880, 1320, 1760];
      beatTimes.forEach((ms, idx) => {
        const count = idx === 0 || idx === 3 ? 6 : 4;
        activeTimers.push(setTimeout(() => spawnWaveNotes(count, isWaltz), ms));
      });
    }

    const totalMs = isWaltz ? 2600 : 2500;
    activeTimers.push(setTimeout(clearRun, totalMs));
  }

  headline.addEventListener('click', triggerBeat);
  headline.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerBeat();
    }
  });
}

initZaemaBeatEasterEgg();
