// Vorgeschalteter Vorschau-Schutz für intern.html & admin.html solange der
// Mitgliederbereich noch im Demo-Modus ohne Hetzner-Backend läuft.
// Speichert kein Klartext-Passwort im Code, sondern prüft per SHA-256 (Web Crypto).

const GATE_SALT = 'tk-riezlern-preview-2026';
const EXPECTED_HASH = '5139326b4360c17506262daf421a82385bf9e590673afa999fb52ecdda696e7d';
const GATE_STORAGE_KEY = 'tk_intern_preview_unlocked';

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function isUnlocked() {
  try {
    return sessionStorage.getItem(GATE_STORAGE_KEY) === EXPECTED_HASH;
  } catch {
    return false;
  }
}

function setUnlocked() {
  try {
    sessionStorage.setItem(GATE_STORAGE_KEY, EXPECTED_HASH);
  } catch {
    // ignore storage errors
  }
}

function initPreviewGate() {
  const main = document.querySelector('main.intern-page');
  if (!main) return;

  if (isUnlocked()) {
    main.hidden = false;
    return;
  }

  main.hidden = true;

  const gate = document.createElement('section');
  gate.className = 'intern-login-section';
  gate.id = 'previewGateSection';
  gate.innerHTML = `
    <div class="intern-login-card">
      <div class="section-label">Vorschau-Zugang</div>
      <h1 class="intern-login-title">Mitgliederbereich im Aufbau</h1>
      <p class="intern-login-sub">Der interne Mitgliederbereich befindet sich derzeit in der Abstimmung. Bitte melde dich mit dem Vorschau-Zugang an.</p>
      <form id="previewGateForm" class="intern-form" autocomplete="off">
        <div class="intern-field">
          <label for="gateUser">Benutzername</label>
          <input type="text" id="gateUser" required autocomplete="username" />
        </div>
        <div class="intern-field">
          <label for="gatePass">Passwort</label>
          <input type="password" id="gatePass" required autocomplete="current-password" />
        </div>
        <button type="submit" class="btn btn-green intern-btn-full">Zugang freischalten</button>
      </form>
      <div class="intern-alert intern-alert-error" id="gateError" hidden></div>
    </div>
  `;

  main.parentNode.insertBefore(gate, main);

  const form = gate.querySelector('#previewGateForm');
  const errBox = gate.querySelector('#gateError');
  const userInput = gate.querySelector('#gateUser');
  const passInput = gate.querySelector('#gatePass');

  userInput.focus();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;

    const user = userInput.value.trim();
    const pass = passInput.value;

    try {
      const hash = await sha256Hex(`${GATE_SALT}:${user}:${pass}`);
      if (hash === EXPECTED_HASH) {
        setUnlocked();
        gate.remove();
        main.hidden = false;
      } else {
        errBox.textContent = 'Benutzername oder Passwort ist nicht korrekt.';
        errBox.hidden = false;
        passInput.value = '';
        passInput.focus();
      }
    } catch {
      errBox.textContent = 'Zugangsprüfung erfordert HTTPS oder localhost.';
      errBox.hidden = false;
    }
  });
}

initPreviewGate();
