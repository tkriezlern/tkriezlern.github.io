// DSGVO- und TKG-2021-konforme Einwilligungsverwaltung für den Instagram-Feed.
// Speichert ausschließlich die Datenschutzauswahl lokal im Browser (localStorage).

export const CONSENT_STORAGE_KEY = 'tk_consent_instagram';
export const CONSENT_EVENT = 'tk-consent-change';

export function getInstagramConsent() {
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
  } catch {
    // Private Browsing oder deaktivierter Storage
  }
  return null;
}

export function setInstagramConsent(status) {
  if (status !== 'granted' && status !== 'denied') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, status);
  } catch {
    // Fallback: Auswahl gilt zumindest für die aktuelle Sitzung
  }
  hideConsentBanner();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { instagram: status } }));
}

function createBannerElement() {
  const existing = document.getElementById('cookieConsentBanner');
  if (existing) return existing;

  const banner = document.createElement('aside');
  banner.id = 'cookieConsentBanner';
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Cookie- und Datenschutzeinstellungen');
  banner.setAttribute('aria-live', 'polite');

  const inner = document.createElement('div');
  inner.className = 'cookie-banner-inner';

  const textWrap = document.createElement('div');
  textWrap.className = 'cookie-banner-text';

  const title = document.createElement('div');
  title.className = 'cookie-banner-title';
  title.textContent = 'Datenschutz & Instagram-Feed';

  const desc = document.createElement('p');
  desc.textContent =
    'Wir nutzen keine Tracking-Cookies. Optional kannst du der Anzeige unseres Instagram-Feeds (Meta Platforms Ireland Ltd.) zustimmen – deine Auswahl wird lokal gespeichert, damit du Instagram nicht bei jedem Besuch neu aktivieren musst. ';

  const link = document.createElement('a');
  link.href = 'impressum.html#datenschutz';
  link.textContent = 'Datenschutzerklärung';
  desc.appendChild(link);

  const statusNote = document.createElement('div');
  statusNote.className = 'cookie-banner-status';
  statusNote.id = 'cookieBannerStatus';

  textWrap.append(title, desc, statusNote);

  const actions = document.createElement('div');
  actions.className = 'cookie-banner-actions';

  const denyBtn = document.createElement('button');
  denyBtn.type = 'button';
  denyBtn.className = 'cookie-btn cookie-btn-secondary';
  denyBtn.id = 'cookieDenyBtn';
  denyBtn.textContent = 'Nur notwendige';
  denyBtn.addEventListener('click', () => setInstagramConsent('denied'));

  const allowBtn = document.createElement('button');
  allowBtn.type = 'button';
  allowBtn.className = 'cookie-btn cookie-btn-primary';
  allowBtn.id = 'cookieAllowBtn';
  allowBtn.textContent = 'Instagram erlauben';
  allowBtn.addEventListener('click', () => setInstagramConsent('granted'));

  actions.append(denyBtn, allowBtn);
  inner.append(textWrap, actions);
  banner.appendChild(inner);
  document.body.appendChild(banner);
  return banner;
}

export function openConsentBanner() {
  const banner = createBannerElement();
  const statusEl = banner.querySelector('#cookieBannerStatus');
  const current = getInstagramConsent();
  if (statusEl) {
    if (current === 'granted') {
      statusEl.textContent = 'Aktuelle Einstellung: Instagram-Feed dauerhaft erlaubt.';
      statusEl.hidden = false;
    } else if (current === 'denied') {
      statusEl.textContent = 'Aktuelle Einstellung: Nur notwendige Einstellungen (Instagram blockiert).';
      statusEl.hidden = false;
    } else {
      statusEl.textContent = '';
      statusEl.hidden = true;
    }
  }
  banner.classList.add('open');
}

export function hideConsentBanner() {
  const banner = document.getElementById('cookieConsentBanner');
  if (banner) banner.classList.remove('open');
}

export function initConsentBanner() {
  if (getInstagramConsent() === null) {
    openConsentBanner();
  }
}
