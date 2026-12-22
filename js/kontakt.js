// Direkter Nachrichtenversand über die Website ohne E-Mail-Programm.
// Nutzt den statischen Formular-Endpunkt (FormSubmit) per AJAX-POST.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function initKontaktForm() {
  const form = document.getElementById('kontaktForm');
  if (!form) return;

  const nameInput = document.getElementById('kontaktName');
  const emailInput = document.getElementById('kontaktEmail');
  const subjectInput = document.getElementById('kontaktBetreff');
  const messageInput = document.getElementById('kontaktNachricht');
  const honeyInput = document.getElementById('kontaktHoney');
  const submitBtn = document.getElementById('kontaktSubmitBtn');
  const feedbackEl = document.getElementById('formFeedback');

  function showFeedback(type, text, showFallbackMail = false) {
    if (!feedbackEl) return;
    feedbackEl.className = `kontakt-feedback kontakt-feedback-${type}`;
    feedbackEl.replaceChildren();

    const msgSpan = document.createElement('span');
    msgSpan.textContent = text;
    feedbackEl.appendChild(msgSpan);

    if (showFallbackMail) {
      const mailNote = document.createElement('span');
      mailNote.textContent = ' Alternativ erreichst du uns direkt unter ';
      const mailLink = document.createElement('a');
      mailLink.href = 'mailto:info@trachtenkapelle-riezlern.at';
      mailLink.textContent = 'info@trachtenkapelle-riezlern.at';
      feedbackEl.append(mailNote, mailLink, document.createTextNode('.'));
    }

    feedbackEl.hidden = false;
  }

  function hideFeedback() {
    if (!feedbackEl) return;
    feedbackEl.hidden = true;
    feedbackEl.replaceChildren();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideFeedback();

    // Spam-Schutz (Honeypot)
    if (honeyInput && honeyInput.value.trim() !== '') {
      form.reset();
      showFeedback('success', 'Vielen Dank! Deine Nachricht wurde übermittelt.');
      return;
    }

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const subject = subjectInput ? subjectInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !email || !message) {
      showFeedback('error', 'Bitte fülle Name, E-Mail-Adresse und Nachricht aus.');
      if (!name && nameInput) nameInput.focus();
      else if (!email && emailInput) emailInput.focus();
      else if (!message && messageInput) messageInput.focus();
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      showFeedback('error', 'Bitte gib eine gültige E-Mail-Adresse an.');
      if (emailInput) emailInput.focus();
      return;
    }

    const endpoint =
      form.dataset.endpoint ||
      'https://formsubmit.co/ajax/info@trachtenkapelle-riezlern.at';

    const originalBtnText = submitBtn ? submitBtn.textContent : 'Nachricht senden';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Wird gesendet …';
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          Betreff: subject || 'Allgemeine Anfrage',
          Nachricht: message,
          _subject: subject
            ? `Kontaktanfrage (${subject}) von ${name}`
            : `Kontaktanfrage von ${name}`,
          _template: 'table',
          _honey: '',
        }),
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      const succeeded =
        response.ok &&
        (!payload || payload.success === true || payload.success === 'true');

      if (!succeeded) {
        const serverMessage =
          payload && typeof payload.message === 'string' ? payload.message : '';
        if (serverMessage.toLowerCase().includes('activate')) {
          showFeedback(
            'error',
            'Das Kontaktformular muss einmalig über die Bestätigungs-Mail an info@trachtenkapelle-riezlern.at aktiviert werden.',
            true,
          );
        } else {
          showFeedback(
            'error',
            'Die Nachricht konnte gerade nicht gesendet werden. Bitte versuche es in einem Moment erneut.',
            true,
          );
        }
        return;
      }

      form.reset();
      showFeedback(
        'success',
        '✓ Vielen Dank! Deine Nachricht wurde direkt an uns übermittelt. Wir melden uns so bald wie möglich bei dir.',
      );
    } catch {
      showFeedback(
        'error',
        'Verbindungsfehler beim Senden. Bitte prüfe deine Internetverbindung und versuche es erneut.',
        true,
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

initKontaktForm();
