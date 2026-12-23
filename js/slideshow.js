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
