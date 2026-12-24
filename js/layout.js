// Kopfzeile, Fußzeile und Menü. Wird auf jeder Seite geladen.
// Menüpunkte und Fußzeile hier ändern, dann gelten sie überall.

import { initConsentBanner, openConsentBanner } from './consent.js';
import { createAnimatedLogoSvg, initLogoFloatingNotes, initLogoIntro } from './logo-anim.js';

const HEADER_HTML = `<nav>
  <a class="nav-logo" href="index.html" aria-label="Trachtenkapelle Riezlern – Startseite">
    ${createAnimatedLogoSvg('nav-logo-img')}
  </a>
  <ul class="nav-links">
    <li><a href="index.html">Startseite</a></li>
    <li><a href="verein.html">Verein</a></li>
    <li><a href="termine.html">Termine</a></li>
    <li><a href="rueckblicke.html">Rückblicke</a></li>
    <li><a href="index.html#instagram">Instagram</a></li>
    <li><a href="intern.html">Intern</a></li>
    <li><a href="kontakt.html" class="nav-btn">Kontakt</a></li>
  </ul>
  <button class="nav-hamburger" id="hamburger" aria-label="Menü öffnen" aria-expanded="false">
    <span class="nh-line"></span>
    <span class="nh-line"></span>
    <span class="nh-line"></span>
    <span class="nh-line"></span>
    <span class="nh-line"></span>
    <svg class="nh-bassclef" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="6.2" cy="8.2" r="2.2" fill="currentColor" />
      <path d="M5.4 8.2 C5.4 4.2, 9.4 2.8, 12.6 4.4 C15.6 5.9, 15.8 10.6, 13.4 14.2 C11.4 17.2, 8.2 19.2, 4.4 20.8"
            stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="19.2" cy="6.2" r="1.45" fill="currentColor" />
      <circle cx="19.2" cy="11.2" r="1.45" fill="currentColor" />
    </svg>
  </button>
</nav>

<div class="mobile-menu" id="mobileMenu" role="navigation" aria-label="Mobile Navigation">
  <a href="index.html">Startseite</a>
  <a href="verein.html">Verein</a>
  <a href="termine.html">Termine</a>
  <a href="rueckblicke.html">Rückblicke</a>
  <a href="index.html#instagram">Instagram</a>
  <a href="intern.html">Intern (Mitglieder)</a>
  <a href="kontakt.html" class="m-btn">Kontakt</a>
</div>

<!-- <a href="geburtstagsfest.html" class="nav-birthday-pill" id="birthdayPill" aria-label="ZÄÄMA 2hundertzehn – Unser Geburtstagsfest">
  <span class="nbp-zaema">ZÄÄMA</span>
  <span class="nbp-zahl"><span class="nbp-2">2</span><span class="nbp-rest">hundert<br/>zehn</span></span>
  <span class="nbp-date">28. Juni 2026</span>
</a> -->`;

const FOOTER_HTML = `<footer>
  <div class="footer-inner">
    <div class="footer-brand">
      <div class="footer-brand-name">Trachtenkapelle Riezlern</div>
      <p>Die erste Kapelle des Kleinwalsertals – seit über 200 Jahren Musik, Gemeinschaft und Tradition in Riezlern, Vorarlberg.</p>
    </div>
    <div class="footer-col">
      <h4>Verein</h4>
      <ul>
        <li><a href="verein.html">Unser Verein</a></li>
        <li><a href="musikanten.html">Mitglieder</a></li>
        <li><a href="verein.html#vorstandschaft">Vorstand</a></li>
        <li><a href="verein.html#jugend">Jugendarbeit</a></li>
        <li><a href="verein.html#alphorn">Alphorn</a></li>
        <li><a href="geschichte.html">Geschichte</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Erleben</h4>
      <ul>
        <li><a href="index.html">Startseite</a></li>
        <li><a href="termine.html">Termine</a></li>
        <li><a href="rueckblicke.html">Rückblicke</a></li>
        <li><a href="index.html#instagram">Instagram</a></li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom">
    <span>© 2026 Trachtenkapelle Riezlern · Riezlern, Kleinwalsertal</span>
    <span><a href="intern.html">Mitgliederbereich</a> · <a href="musik.html">Musikarchiv</a> · <a href="kontakt.html">Kontakt</a> · <a href="impressum.html">Impressum &amp; Datenschutz</a> · <button type="button" class="footer-consent-btn" id="openCookieSettings">Cookie-Einstellungen</button></span>
  </div>
</footer>`;

function injectHeaderFooter() {
  const headerEl = document.getElementById('site-header');
  const footerEl = document.getElementById('site-footer');
  if (headerEl) headerEl.outerHTML = HEADER_HTML;
  if (footerEl) footerEl.outerHTML = FOOTER_HTML;

  const cookieBtn = document.getElementById('openCookieSettings');
  if (cookieBtn) {
    cookieBtn.addEventListener('click', () => openConsentBanner());
  }
}

function initHamburger() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hamburger || !mobileMenu) return;
  hamburger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });
  mobileMenu.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => { mobileMenu.classList.remove('open'); hamburger.classList.remove('open'); })
  );
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      mobileMenu.classList.remove('open'); hamburger.classList.remove('open');
    }
  });
}

function initActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const rueckblickePages = ['rueckblick.html'];
  const navPage = page === 'geschichte.html'
    ? 'verein.html'
    : page === 'admin.html'
      ? 'intern.html'
      : rueckblickePages.includes(page) ? 'rueckblicke.html' : page;

  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href') || '';
    // Anchor-only links (z.B. index.html#instagram) nicht als aktiv markieren
    const hrefPage = href.split('#')[0];
    if (hrefPage && hrefPage !== '' && navPage === hrefPage && !href.includes('#')) a.classList.add('active');
  });
}

function initBirthdayPill() {
  const pill = document.getElementById('birthdayPill');
  if (!pill) return;
  const NAV_HEIGHT = parseInt(getComputedStyle(document.documentElement)
    .getPropertyValue('--nav-height')) || 70;
  const THRESHOLD = NAV_HEIGHT + 20;

  function update() {
    if (window.scrollY > THRESHOLD) {
      pill.classList.add('pill-visible');
    } else {
      pill.classList.remove('pill-visible');
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

initLogoIntro();
injectHeaderFooter();
initLogoFloatingNotes();
initHamburger();
initActiveNav();
initBirthdayPill();
initConsentBanner();
