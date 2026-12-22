// 2-Klick-Lösung mit dauerhafter Einwilligung für das Instagram-Embed (DSGVO-konform).
// Lädt das Instagram-Iframe automatisch, sobald der Nutzer einmal zugestimmt hat,
// und erlaubt jederzeit den Widerruf mit einem Klick.

import {
  CONSENT_EVENT,
  getInstagramConsent,
  setInstagramConsent,
} from './consent.js';

function initInstagramEmbed() {
  const wrap = document.getElementById('instaEmbedWrap');
  const statusBar = document.getElementById('instaConsentStatus');
  if (!wrap) return;

  const consentTemplate = wrap.firstElementChild
    ? wrap.firstElementChild.cloneNode(true)
    : null;

  function updateStatusBar(mode) {
    if (!statusBar) return;
    statusBar.replaceChildren();

    if (mode === 'granted') {
      const text = document.createElement('span');
      text.textContent = 'Instagram wird bei deinen Besuchen automatisch geladen.';

      const revokeBtn = document.createElement('button');
      revokeBtn.type = 'button';
      revokeBtn.className = 'insta-status-action';
      revokeBtn.textContent = 'Einwilligung widerrufen';
      revokeBtn.addEventListener('click', () => setInstagramConsent('denied'));

      statusBar.append(text, revokeBtn);
      statusBar.hidden = false;
    } else if (mode === 'once') {
      const text = document.createElement('span');
      text.textContent = 'Instagram wurde nur für diesen Besuch geladen.';

      const rememberBtn = document.createElement('button');
      rememberBtn.type = 'button';
      rememberBtn.className = 'insta-status-action';
      rememberBtn.textContent = 'Dauerhaft erlauben';
      rememberBtn.addEventListener('click', () => setInstagramConsent('granted'));

      statusBar.append(text, rememberBtn);
      statusBar.hidden = false;
    } else {
      statusBar.hidden = true;
    }
  }

  function mountIframe(mode) {
    const src = wrap.dataset.embedSrc;
    if (!src) return;

    if (!wrap.querySelector('iframe')) {
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = 'Instagram @trachtenkapelle_riezlern';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      wrap.replaceChildren(iframe);
    }
    updateStatusBar(mode);
  }

  function mountConsentCard() {
    if (consentTemplate) {
      wrap.replaceChildren(consentTemplate.cloneNode(true));
      bindConsentButtons();
    }
    updateStatusBar(null);
  }

  function bindConsentButtons() {
    const alwaysBtn = wrap.querySelector('#instaLoadBtn');
    const onceBtn = wrap.querySelector('#instaLoadOnceBtn');

    if (alwaysBtn) {
      alwaysBtn.addEventListener('click', () => {
        setInstagramConsent('granted');
      });
    }
    if (onceBtn) {
      onceBtn.addEventListener('click', () => {
        mountIframe('once');
      });
    }
  }

  bindConsentButtons();

  if (getInstagramConsent() === 'granted') {
    mountIframe('granted');
  }

  window.addEventListener(CONSENT_EVENT, (event) => {
    const status = event.detail?.instagram;
    if (status === 'granted') {
      mountIframe('granted');
    } else if (status === 'denied') {
      mountConsentCard();
    }
  });
}

initInstagramEmbed();
