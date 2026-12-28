// Mitgliederbereich (intern.html): Login, Probenplan, Termin-Details, Abwesenheiten & ICS-Abo.

import { escapeHtml, parseDatum } from './util.js';
import {
  ABSENCE_REASONS,
  API_CONFIG,
  canReceiveWhatsapp,
  cancelAbsence,
  generatePersonalIcs,
  getMe,
  getMemberCloudScope,
  getMemberEvents,
  getReasonLabel,
  getRegisterName,
  getRoleLabel,
  logout,
  previewRecipientsForEvent,
  requestLoginCode,
  resetDemoState,
  rotateIcsToken,
  saveAbsence,
  saveAbsenceBatch,
  updateMyProfile,
  verifyLoginCode,
} from './intern-api.js?v=20261223';

let _me = null;
let _events = [];
let _activeFilter = 'mine';
let _loginEmail = '';

const TYPE_LABELS = {
  probe: 'Probe',
  auftritt: 'Auftritt',
  intern: 'Intern',
};

function googleMapsUrl(ort = '') {
  const n = String(ort).toLowerCase();
  if (!n.trim()) return '';
  let q = ort;
  if (n.includes('gemeindeamt') || n.includes('gemeindeplatz')) q = 'Walserstraße 52, 6991 Riezlern';
  else if (n.includes('walserhaus') || n.includes('hirschegg') || n.includes('probelokal')) q = 'Walserstraße 264, 6992 Hirschegg';
  else if (n.includes('kirche riezlern')) q = 'Walserstraße 132, 6991 Riezlern';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function formatDateLong(dateStr) {
  const p = parseDatum({ datum: dateStr });
  return `${p.weekday}, ${p.day}. ${p.monthLong} ${p.year}`;
}

function formatTimeRange(ev) {
  if (!ev.startTime) return 'Ganztags';
  return ev.endTime ? `${ev.startTime} – ${ev.endTime} Uhr` : `${ev.startTime} Uhr`;
}

function targetLabel(ev) {
  if (ev.targetAllRegisters) return ev.type === 'probe' ? 'Tutti (alle Register)' : 'Alle Mitglieder';
  return ev.targetRegisterIds.map(getRegisterName).join(', ');
}

function showToast(html, whatsappShareText = '') {
  const toast = document.getElementById('planToast');
  if (!toast) return;
  const waBtn = whatsappShareText
    ? `<a class="intern-wa-share" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(whatsappShareText)}">Zusätzlich in WhatsApp teilen</a>`
    : '';
  toast.innerHTML = `<div class="intern-toast-body">${html}</div>${waBtn}`;
  toast.hidden = false;
  toast.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.hidden = true;
  if (!document.querySelector('.intern-modal-backdrop:not([hidden])')) {
    document.body.style.overflow = '';
  }
}

// ── LOGIN-FLOW ───────────────────────────────────────────────────────────────
function showLoginError(msg) {
  const box = document.getElementById('loginError');
  if (!box) return;
  if (!msg) {
    box.hidden = true;
    box.textContent = '';
  } else {
    box.textContent = msg;
    box.hidden = false;
  }
}

function initLoginHandlers() {
  const emailForm = document.getElementById('loginEmailForm');
  const codeForm = document.getElementById('loginCodeForm');
  const backBtn = document.getElementById('loginBackBtn');

  emailForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoginError('');
    const emailInput = document.getElementById('loginEmail');
    _loginEmail = emailInput.value.trim();
    if (!_loginEmail) return;

    const res = await requestLoginCode(_loginEmail);
    const hint = document.getElementById('loginCodeHint');
    if (API_CONFIG.mode === 'demo' && res.demoMatched) {
      hint.innerHTML = `
        <strong>Simulierte E-Mail an ${escapeHtml(_loginEmail)} (${escapeHtml(res.demoMemberName)}):</strong><br/>
        Dein 6-stelliger Anmeldecode lautet: <code class="intern-demo-code">${escapeHtml(res.demoCode.slice(0, 3))} ${escapeHtml(res.demoCode.slice(3))}</code>
        <br/><button type="button" class="intern-text-btn" id="demoMagicLinkBtn" style="margin-top:6px;">→ Oder Magic Link (1 Klick) simulieren</button>
      `;
      document.getElementById('demoMagicLinkBtn')?.addEventListener('click', async () => {
        document.getElementById('loginCode').value = res.demoCode;
        codeForm.requestSubmit();
      });
    } else if (API_CONFIG.mode === 'demo') {
      hint.innerHTML = `
        Falls <strong>${escapeHtml(_loginEmail)}</strong> hinterlegt ist, wurde ein Anmeldecode gesendet.<br/>
        <span style="font-size:0.82rem;opacity:0.85;">(Demo-Hinweis: Admin: <code>manuel@trachtenkapelle-riezlern.at</code> · Mitglied: <code>felix@trachtenkapelle-riezlern.at</code>)</span>
      `;
    } else {
      hint.innerHTML = `Falls <strong>${escapeHtml(_loginEmail)}</strong> hinterlegt ist, haben wir dir einen 6-stelligen Code und einen Magic Link gesendet.`;
    }

    emailForm.hidden = true;
    codeForm.hidden = false;
    document.getElementById('loginCode').value = '';
    document.getElementById('loginCode').focus();
  });

  codeForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoginError('');
    try {
      const code = document.getElementById('loginCode').value;
      const remember = document.getElementById('loginRemember').checked;
      await verifyLoginCode(_loginEmail, code, remember);
      await renderAuthenticated();
    } catch (err) {
      showLoginError(err.message);
    }
  });

  backBtn?.addEventListener('click', () => {
    showLoginError('');
    codeForm.hidden = true;
    emailForm.hidden = false;
  });
}

// ── PROBENPLAN RENDERN ───────────────────────────────────────────────────────
function renderEventList() {
  const container = document.getElementById('planList');
  if (!container) return;

  const filtered = _events.filter((ev) => {
    if (_activeFilter === 'mine') return ev.appliesToMe;
    if (_activeFilter === 'auftritt') return ev.type === 'auftritt';
    if (_activeFilter === 'absent') return Boolean(ev.myAbsence);
    return true;
  });

  if (!filtered.length) {
    container.innerHTML = `<div class="intern-empty">In dieser Ansicht gibt es aktuell keine Termine.</div>`;
    return;
  }

  let lastMonth = '';
  container.innerHTML = filtered.map((ev) => {
    const p = parseDatum({ datum: ev.date });
    const monthHeading = `${p.monthLong} ${p.year}`;
    const divider = monthHeading !== lastMonth
      ? `<div class="intern-month-divider">${escapeHtml(monthHeading)}</div>`
      : '';
    lastMonth = monthHeading;

    const myAbs = ev.myAbsence;
    let statusHtml = `<span class="intern-status intern-status-ok">Dabei</span>`;
    if (ev.isCancelled) {
      statusHtml = `<span class="intern-status intern-status-cancelled">Abgesagt</span>`;
    } else if (myAbs?.status === 'absent') {
      statusHtml = `<span class="intern-status intern-status-absent">Abgemeldet</span>`;
    } else if (myAbs?.status === 'partial') {
      statusHtml = `<span class="intern-status intern-status-partial">${escapeHtml(myAbs.timeNote || 'Später / früher')}</span>`;
    }

    const regCount = ev.registerAbsences.length;
    const regHint = regCount > 0
      ? `<span class="intern-reg-hint">${regCount} aus deinem Register ${regCount === 1 ? 'fehlt' : 'fehlen'}</span>`
      : '';

    const hasInternal = Boolean(ev.meetingTime || ev.dressCode || ev.sheetMusic || ev.internalNotes);
    const typeClass = ev.type === 'auftritt' ? 'intern-pill-gold' : ev.type === 'intern' ? 'intern-pill-muted' : 'intern-pill-green';

    return `
      ${divider}
      <article class="intern-event-card${myAbs ? ' is-absent' : ''}${ev.isCancelled ? ' is-cancelled' : ''}">
        <div class="intern-event-date">
          <div class="intern-date-day">${p.day}</div>
          <div class="intern-date-mon">${escapeHtml(p.month)}</div>
          <div class="intern-date-wd">${escapeHtml(p.weekday.slice(0, 2))}</div>
        </div>

        <div class="intern-event-main">
          <div class="intern-event-top">
            <span class="intern-pill ${typeClass}">${escapeHtml(TYPE_LABELS[ev.type] || ev.type)}</span>
            <span class="intern-event-target">${escapeHtml(targetLabel(ev))}</span>
            ${statusHtml}
          </div>
          <h3 class="intern-event-title">${escapeHtml(ev.title)}</h3>
          <div class="intern-event-meta">
            <span>🕒 ${escapeHtml(formatTimeRange(ev))}</span>
            ${ev.meetingTime ? `<span>· Treffpunkt ${escapeHtml(ev.meetingTime)} Uhr</span>` : ''}
            ${ev.location ? `<span>· 📍 ${escapeHtml(ev.location)}</span>` : ''}
          </div>
          <div class="intern-event-foot">
            ${ev.dressCode ? `<span class="intern-chip">Tracht: ${escapeHtml(ev.dressCode)}</span>` : ''}
            ${hasInternal ? `<span class="intern-chip intern-chip-info">Interne Infos</span>` : ''}
            ${regHint}
          </div>
        </div>

        <div class="intern-event-actions">
          <button type="button" class="btn btn-outline-dark intern-btn-sm" data-action="detail" data-event-id="${escapeHtml(ev.id)}">Infos</button>
          ${(_me?.role === 'admin' || _me?.role === 'kapellmeister') && !ev.isCancelled ? `
            <a class="btn btn-outline-dark intern-btn-sm" href="admin.html?event=${encodeURIComponent(ev.id)}">Anwesenheit</a>
          ` : ''}
          ${ev.isCancelled ? '' : `
            <button type="button" class="btn ${myAbs ? 'btn-gold-outline' : 'btn-green'} intern-btn-sm" data-action="absence" data-event-id="${escapeHtml(ev.id)}">
              ${myAbs ? 'Abmeldung ändern' : 'Abmelden'}
            </button>
          `}
        </div>
      </article>
    `;
  }).join('');
}

// ── TERMIN-DETAIL-MODAL ──────────────────────────────────────────────────────
function openDetailModal(eventId) {
  const ev = _events.find((e) => e.id === eventId);
  if (!ev) return;

  const mapUrl = googleMapsUrl(ev.location);
  const myAbs = ev.myAbsence;

  const regListHtml = ev.registerAbsences.length
    ? `<ul class="intern-reg-list">
        ${ev.registerAbsences.map((r) => `
          <li>
            <strong>${escapeHtml(r.name)}</strong> –
            ${r.status === 'partial'
              ? `<span>${escapeHtml(r.timeNote || 'kommt später / geht früher')}</span>`
              : `<span>abgemeldet</span>`}
            ${r.reason ? `<span class="intern-reg-reason">(${escapeHtml(getReasonLabel(r.reason))}${r.comment ? `: ${escapeHtml(r.comment)}` : ''})</span>` : ''}
          </li>
        `).join('')}
      </ul>`
    : `<p class="intern-muted">Aus deinem Register hat sich bislang niemand abgemeldet.</p>`;

  document.getElementById('detailModalBody').innerHTML = `
    <div class="section-label">${escapeHtml(TYPE_LABELS[ev.type] || ev.type)} · ${escapeHtml(targetLabel(ev))}</div>
    <h2 id="detailModalTitle" class="intern-modal-title">${escapeHtml(ev.title)}</h2>
    <p class="intern-modal-sub">${escapeHtml(formatDateLong(ev.date))} · ${escapeHtml(formatTimeRange(ev))}</p>

    <div class="intern-detail-grid">
      <div class="intern-detail-box">
        <span class="intern-detail-label">Ort</span>
        <strong>${escapeHtml(ev.location || '–')}</strong>
        ${mapUrl ? `<a class="tc-map-link" href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener">In Google Maps öffnen →</a>` : ''}
      </div>
      <div class="intern-detail-box">
        <span class="intern-detail-label">Treffpunkt / Einspielen</span>
        <strong>${ev.meetingTime ? `${escapeHtml(ev.meetingTime)} Uhr` : 'Wie Beginnzeit'}</strong>
      </div>
      <div class="intern-detail-box">
        <span class="intern-detail-label">Kleidung / Tracht</span>
        <strong>${escapeHtml(ev.dressCode || 'Zivil / keine besondere Vorgabe')}</strong>
      </div>
      <div class="intern-detail-box">
        <span class="intern-detail-label">Noten / Mappen</span>
        <strong>${escapeHtml(ev.sheetMusic || '–')}</strong>
        <a class="tc-map-link" href="musik.html">Zum Musikarchiv →</a>
      </div>
    </div>

    ${ev.internalNotes ? `
      <div class="intern-info-box" style="margin-top:16px;">
        <strong>Interne Hinweise:</strong><br/>${escapeHtml(ev.internalNotes)}
      </div>
    ` : ''}

    ${ev.publicDescription ? `
      <p class="about-text" style="margin-top:14px;">${escapeHtml(ev.publicDescription)}</p>
    ` : ''}

    <div class="intern-detail-section">
      <h3>Abgemeldet im eigenen Register</h3>
      ${regListHtml}
    </div>

    <div class="intern-modal-actions" style="margin-top:22px;">
      ${ev.isCancelled ? '' : `
        <button type="button" class="btn btn-green" id="detailToAbsenceBtn">
          ${myAbs ? 'Meine Abmeldung bearbeiten' : 'Für diesen Termin abmelden'}
        </button>
      `}
      <button type="button" class="btn btn-outline-dark" data-close-modal="detailModal">Schließen</button>
    </div>
  `;

  document.getElementById('detailToAbsenceBtn')?.addEventListener('click', () => {
    closeModal('detailModal');
    openAbsenceModal(ev.id);
  });

  openModal('detailModal');
}

// ── ABWESENHEITS-MODAL ───────────────────────────────────────────────────────
async function openAbsenceModal(eventId) {
  const ev = _events.find((e) => e.id === eventId);
  if (!ev) return;

  const existing = ev.myAbsence;
  document.getElementById('absenceEventId').value = ev.id;
  document.getElementById('absenceModalTitle').textContent = existing ? 'Abmeldung bearbeiten' : 'Abwesenheit melden';
  document.getElementById('absenceModalEventInfo').textContent = `${ev.title} · ${formatDateLong(ev.date)} (${formatTimeRange(ev)})`;

  const statusVal = existing?.status || 'absent';
  document.querySelectorAll('input[name="absenceStatus"]').forEach((r) => {
    r.checked = r.value === statusVal;
  });
  const timeWrap = document.getElementById('absenceTimeWrap');
  const timeInput = document.getElementById('absenceTimeNote');
  timeWrap.hidden = statusVal !== 'partial';
  timeInput.value = existing?.timeNote || '';

  const reasonGrid = document.getElementById('absenceReasonGrid');
  const selectedReason = existing?.reason || 'work';
  reasonGrid.innerHTML = ABSENCE_REASONS.map((r) => `
    <label class="intern-reason-pill">
      <input type="radio" name="absenceReason" value="${escapeHtml(r.id)}" ${r.id === selectedReason ? 'checked' : ''} />
      <span>${escapeHtml(r.label)}</span>
    </label>
  `).join('');

  document.getElementById('absenceComment').value = existing?.comment || '';
  document.getElementById('cancelAbsenceBtn').hidden = !existing;

  // Live-Vorschau der Empfänger laut Admin-Benachrichtigungsregeln
  const recipients = await previewRecipientsForEvent(ev.id);
  const preview = document.getElementById('absenceRecipientsPreview');
  if (recipients.length) {
    preview.innerHTML = `
      <div class="intern-recipients-title">Wird laut Admin-Regeln automatisch informiert:</div>
      <ul>
        ${recipients.map((r) => `<li><strong>${escapeHtml(r.recipientName)}</strong> <span>(${escapeHtml(r.channels.join(', '))})</span></li>`).join('')}
      </ul>
    `;
  } else {
    preview.innerHTML = `<div class="intern-recipients-title">Aktuell sind keine Sofort-Benachrichtigungen für diesen Termin-Typ aktiv.</div>`;
  }

  openModal('absenceModal');
}

// ── ZEITRAUM-MODAL ───────────────────────────────────────────────────────────
function openBatchModal() {
  const fromInput = document.getElementById('batchFrom');
  const toInput = document.getElementById('batchTo');
  const today = new Date().toISOString().slice(0, 10);
  const startBase = _events[0]?.date || today;
  const startMs = new Date(`${startBase}T00:00:00`).getTime();
  const inThreeWeeks = new Date(startMs + 21 * 86400000).toISOString().slice(0, 10);

  if (!fromInput.value) fromInput.value = startBase;
  if (!toInput.value) toInput.value = inThreeWeeks;

  const reasonSel = document.getElementById('batchReason');
  reasonSel.innerHTML = ABSENCE_REASONS.map((r) =>
    `<option value="${escapeHtml(r.id)}" ${r.id === 'vacation' ? 'selected' : ''}>${escapeHtml(r.label)}</option>`
  ).join('');
  document.getElementById('batchComment').value = '';

  renderBatchEvents();
  openModal('batchModal');
}

function renderBatchEvents() {
  const from = document.getElementById('batchFrom').value;
  const to = document.getElementById('batchTo').value;
  const box = document.getElementById('batchEventChecks');
  const submitBtn = document.getElementById('batchSubmitBtn');

  const matches = _events.filter((ev) =>
    ev.appliesToMe && !ev.isCancelled && (!from || ev.date >= from) && (!to || ev.date <= to)
  );

  if (!matches.length) {
    box.innerHTML = `<p class="intern-muted">Keine deiner Termine in diesem Zeitraum gefunden.</p>`;
    submitBtn.disabled = true;
    return;
  }

  submitBtn.disabled = false;
  box.innerHTML = matches.map((ev) => `
    <label class="intern-check intern-batch-item">
      <input type="checkbox" name="batchEventIds" value="${escapeHtml(ev.id)}" checked />
      <span><strong>${escapeHtml(formatDateLong(ev.date))}</strong> · ${escapeHtml(ev.title)} (${escapeHtml(ev.startTime)} Uhr)</span>
    </label>
  `).join('');
}

// ── ABO & PROFIL RENDERN ─────────────────────────────────────────────────────
function renderAboAndProfile() {
  if (!_me) return;
  const base = API_CONFIG.baseUrl.replace(/\/$/, '');
  const mineUrl = `${base}/ics.php?token=${encodeURIComponent(_me.icsToken)}&scope=mine`;
  const allUrl = `${base}/ics.php?token=${encodeURIComponent(_me.icsToken)}&scope=all`;

  document.getElementById('icsUrlMine').value = mineUrl;
  document.getElementById('icsUrlAll').value = allUrl;

  const regList = _me.registers
    .map((r) => `${getRegisterName(r.registerId)}${r.isLeader ? ' (Registerführer)' : ''}`)
    .join(', ');

  const cloudScope = getMemberCloudScope(_me);
  const cloudGuideLink = `<a href="assets/Nextcloud_Anleitung.pdf" target="_blank" rel="noopener">Anleitung (PDF)</a>`;
  const cloudRowHtml = cloudScope === 'full'
    ? `<dt>Vereins-Cloud</dt><dd>Freigeschaltet (<code>cloud.</code>) · ${cloudGuideLink}</dd>`
    : cloudScope === 'media'
      ? `<dt>Medien-Cloud</dt><dd>Freigeschaltet über Social Media (<code>media.</code>) · ${cloudGuideLink}</dd>`
      : '';

  document.getElementById('profileDetails').innerHTML = `
    <dt>Name</dt><dd>${escapeHtml(_me.firstName)} ${escapeHtml(_me.lastName)}</dd>
    <dt>E-Mail (Login)</dt><dd>${escapeHtml(_me.email)}</dd>
    <dt>Register</dt><dd>${escapeHtml(regList || '–')}</dd>
    <dt>Funktionen</dt><dd>${escapeHtml(_me.tags.length ? _me.tags.join(', ') : 'Mitglied')}</dd>
    <dt>Rolle</dt><dd>${escapeHtml(getRoleLabel(_me.role))}</dd>
    ${cloudRowHtml}
  `;

  document.getElementById('profilePushToggle').checked = Boolean(_me.pushEnabled);
  const waCard = document.getElementById('profileWhatsappCard');
  if (waCard) waCard.hidden = !canReceiveWhatsapp(_me);
  document.getElementById('profilePhone').value = _me.phone || '';
  document.getElementById('profileWaOptIn').checked = Boolean(_me.whatsappOptIn);
}

async function downloadIcs(scope) {
  const icsText = await generatePersonalIcs(scope);
  const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = scope === 'all' ? 'tk-riezlern-gesamtplan.ics' : 'tk-riezlern-mein-probenplan.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ── EINGELOGGTE ANSICHT INITIALISIEREN ───────────────────────────────────────
async function renderAuthenticated() {
  _me = await getMe();
  const loginView = document.getElementById('loginView');
  const appView = document.getElementById('appView');

  if (!_me) {
    loginView.hidden = false;
    appView.hidden = true;
    return;
  }

  loginView.hidden = true;
  appView.hidden = false;

  document.getElementById('memberGreeting').textContent = `Hallo ${_me.firstName}!`;
  const badges = [
    ..._me.registers.map((r) => `<span class="intern-pill intern-pill-green">${escapeHtml(getRegisterName(r.registerId))}${r.isLeader ? ' ★' : ''}</span>`),
    ..._me.tags.map((t) => `<span class="intern-pill intern-pill-gold">${escapeHtml(t)}</span>`),
  ];
  document.getElementById('memberBadges').innerHTML = badges.join('');

  const cloudScope = getMemberCloudScope(_me);
  const adminBtn = document.getElementById('adminLinkBtn');
  const cloudBtn = document.getElementById('cloudLinkBtn');
  const cloudGuideBtn = document.getElementById('cloudGuideBtn');

  adminBtn.hidden = _me.role !== 'admin' && _me.role !== 'kapellmeister';
  if (_me.role === 'kapellmeister') {
    adminBtn.textContent = 'Abwesenheiten & Anwesenheit';
  } else {
    adminBtn.textContent = 'Admin-Bereich';
  }
  cloudBtn.hidden = cloudScope === 'none';
  if (cloudGuideBtn) cloudGuideBtn.hidden = cloudScope === 'none';
  if (cloudScope === 'media') {
    cloudBtn.textContent = 'Medien-Cloud';
  } else if (cloudScope === 'full') {
    cloudBtn.textContent = 'Vereins-Cloud';
  }

  _events = await getMemberEvents();
  renderEventList();
  renderAboAndProfile();
}

function initAppHandlers() {
  // Tabs
  document.querySelectorAll('.intern-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.intern-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.intern-tab-panel').forEach((panel) => {
        panel.hidden = panel.id !== `tab-${target}`;
      });
    });
  });

  // Plan-Filter
  document.getElementById('planFilters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    _activeFilter = btn.dataset.filter;
    document.querySelectorAll('#planFilters .filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderEventList();
  });

  // Event-Karten Aktionen
  document.getElementById('planList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'detail') openDetailModal(btn.dataset.eventId);
    if (btn.dataset.action === 'absence') openAbsenceModal(btn.dataset.eventId);
  });

  // Status-Radio im Abmelde-Modal
  document.querySelectorAll('input[name="absenceStatus"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      document.getElementById('absenceTimeWrap').hidden = radio.value !== 'partial';
    });
  });

  // Abmeldung speichern
  document.getElementById('absenceForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const eventId = document.getElementById('absenceEventId').value;
    const status = document.querySelector('input[name="absenceStatus"]:checked')?.value || 'absent';
    const timeNote = document.getElementById('absenceTimeNote').value;
    const reason = document.querySelector('input[name="absenceReason"]:checked')?.value || 'other';
    const comment = document.getElementById('absenceComment').value;

    const ev = _events.find((x) => x.id === eventId);
    const res = await saveAbsence({ eventId, status, timeNote, reason, comment });
    closeModal('absenceModal');
    _events = await getMemberEvents();
    renderEventList();

    const names = res.notifications.map((n) => `${escapeHtml(n.recipientName)} (${escapeHtml(n.channels.join(', '))})`).join(' · ');
    const waText = `Kurze Info: Ich kann bei „${ev?.title || 'Termin'}“ am ${ev ? formatDateLong(ev.date) : ''} leider nicht dabei sein${status === 'partial' && timeNote ? ` (${timeNote})` : ''}.`;
    showToast(
      `<strong>Abmeldung gespeichert!</strong>${names ? `<br/>Benachrichtigt: ${names}` : ''}`,
      waText
    );
  });

  // Abmeldung zurückziehen
  document.getElementById('cancelAbsenceBtn')?.addEventListener('click', async () => {
    const eventId = document.getElementById('absenceEventId').value;
    await cancelAbsence(eventId);
    closeModal('absenceModal');
    _events = await getMemberEvents();
    renderEventList();
    showToast('<strong>Abmeldung zurückgezogen.</strong> Du bist wieder als „Dabei“ eingetragen.');
  });

  // Zeitraum-Abmeldung
  document.getElementById('openBatchModalBtn')?.addEventListener('click', openBatchModal);
  document.getElementById('batchFrom')?.addEventListener('change', renderBatchEvents);
  document.getElementById('batchTo')?.addEventListener('change', renderBatchEvents);
  document.getElementById('batchForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ids = [...document.querySelectorAll('input[name="batchEventIds"]:checked')].map((i) => i.value);
    if (!ids.length) return;
    const reason = document.getElementById('batchReason').value;
    const comment = document.getElementById('batchComment').value;
    const res = await saveAbsenceBatch({ eventIds: ids, reason, comment });
    closeModal('batchModal');
    _events = await getMemberEvents();
    renderEventList();
    const names = res.notifications.map((n) => escapeHtml(n.recipientName)).join(', ');
    showToast(`<strong>${res.count} Termine abgemeldet!</strong>${names ? ` Gebündelte Info an: ${names}.` : ''}`);
  });

  // Kalender kopieren / laden / Token rotieren
  document.querySelectorAll('button[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const input = document.getElementById(btn.dataset.copyTarget);
      if (!input) return;
      try { await navigator.clipboard.writeText(input.value); } catch { input.select(); document.execCommand('copy'); }
      const orig = btn.textContent;
      btn.textContent = 'Kopiert ✓';
      setTimeout(() => { btn.textContent = orig; }, 1800);
    });
  });
  document.getElementById('downloadIcsMineBtn')?.addEventListener('click', () => downloadIcs('mine'));
  document.getElementById('downloadIcsAllBtn')?.addEventListener('click', () => downloadIcs('all'));
  document.getElementById('rotateTokenBtn')?.addEventListener('click', async () => {
    await rotateIcsToken();
    _me = await getMe();
    renderAboAndProfile();
  });

  // Profil & Push speichern
  document.getElementById('profilePushToggle')?.addEventListener('change', async (e) => {
    _me = await updateMyProfile({ pushEnabled: e.target.checked });
  });
  document.getElementById('profileForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    _me = await updateMyProfile({
      phone: document.getElementById('profilePhone').value,
      whatsappOptIn: document.getElementById('profileWaOptIn').checked,
    });
    const msg = document.getElementById('profileSaveMsg');
    msg.hidden = false;
    setTimeout(() => { msg.hidden = true; }, 2000);
  });

  // Vereins-Cloud / Medien-Cloud direkt in neuem Tab öffnen
  document.getElementById('cloudLinkBtn')?.addEventListener('click', () => {
    const scope = getMemberCloudScope(_me);
    const targetUrl = scope === 'media' ? API_CONFIG.mediaCloudUrl : API_CONFIG.cloudUrl;
    window.open(targetUrl, '_blank', 'noopener');
  });

  // Logout & Demo Reset
  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await logout();
    document.getElementById('loginCodeForm').hidden = true;
    document.getElementById('loginEmailForm').hidden = false;
    await renderAuthenticated();
  });
  document.getElementById('resetDemoBtn')?.addEventListener('click', async () => {
    await resetDemoState();
    document.getElementById('loginCodeForm').hidden = true;
    document.getElementById('loginEmailForm').hidden = false;
    await renderAuthenticated();
  });

  // Modals schließen
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.intern-modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(bd.id); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.intern-modal-backdrop:not([hidden])').forEach((bd) => closeModal(bd.id));
    }
  });
}

async function init() {
  if (API_CONFIG.mode === 'demo') {
    document.getElementById('internDemoBanner').hidden = false;
    document.getElementById('demoAccountsHint').hidden = false;
  }
  initLoginHandlers();
  initAppHandlers();
  await renderAuthenticated();
}

init();
