// Admin-Bereich (admin.html): Ausfall-Übersicht, Benachrichtigungsregeln, Termine & Mitglieder.

import { escapeHtml, parseDatum } from './util.js';
import {
  API_CONFIG,
  FUNCTION_TAGS,
  REGISTERS,
  adminDeleteEvent,
  adminDeleteRule,
  adminExportAbsencesCsv,
  adminSaveEvent,
  adminSaveMember,
  adminSaveRule,
  adminSyncGoogleSheet,
  getAdminOverview,
  getMe,
  getMemberCloudScope,
  getReasonLabel,
  getRegisterName,
  getRoleLabel,
  logout,
  resetDemoState,
} from './intern-api.js';

let _me = null;
let _data = null;
let _selectedEventId = null;

const SCOPE_LABELS = {
  all: 'Alle Termine',
  probe: 'Nur Proben',
  auftritt: 'Nur Auftritte',
  intern: 'Interne Termine',
};

function formatDateShort(dateStr) {
  const p = parseDatum({ datum: dateStr });
  return `${p.weekday.slice(0, 2)}, ${p.day}. ${p.month} ${p.year}`;
}

function showAdminToast(html) {
  const toast = document.getElementById('adminToast');
  if (!toast) return;
  toast.innerHTML = `<div class="intern-toast-body">${html}</div>`;
  toast.hidden = false;
  setTimeout(() => { toast.hidden = true; }, 4500);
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

// ── TAB 1: AUSFALL-ÜBERSICHT ─────────────────────────────────────────────────
function renderAbsencesTab() {
  const select = document.getElementById('absenceEventSelect');
  const events = _data.events;
  if (!events.length) {
    select.innerHTML = '<option value="">Keine kommenden Termine</option>';
    document.getElementById('registerMatrix').innerHTML = '';
    document.getElementById('absenceTableWrap').innerHTML = '<p class="intern-muted">Keine Termine vorhanden.</p>';
    return;
  }

  if (!_selectedEventId || !events.some((e) => e.id === _selectedEventId)) {
    const firstWithAbs = events.find((e) => _data.absences.some((a) => a.eventId === e.id));
    _selectedEventId = (firstWithAbs || events[0]).id;
  }

  select.innerHTML = events.map((ev) => {
    const count = _data.absences.filter((a) => a.eventId === ev.id).length;
    const badge = count > 0 ? ` — ${count} Abmeldung${count === 1 ? '' : 'en'}` : '';
    return `<option value="${escapeHtml(ev.id)}" ${ev.id === _selectedEventId ? 'selected' : ''}>
      ${escapeHtml(formatDateShort(ev.date))} · ${escapeHtml(ev.title)} (${escapeHtml(ev.startTime)} Uhr)${escapeHtml(badge)}
    </option>`;
  }).join('');

  const ev = events.find((e) => e.id === _selectedEventId);
  const evAbsences = _data.absences.filter((a) => a.eventId === ev.id);

  // Register-Matrix bauen
  const activeMembers = _data.members.filter((m) => m.isActive);
  const relevantRegs = ev.targetAllRegisters
    ? REGISTERS.filter((r) => activeMembers.some((m) => m.registers.some((mr) => mr.registerId === r.id)))
    : REGISTERS.filter((r) => ev.targetRegisterIds.includes(r.id));

  const matrix = document.getElementById('registerMatrix');
  matrix.innerHTML = relevantRegs.map((reg) => {
    const inReg = activeMembers.filter((m) => m.registers.some((mr) => mr.registerId === reg.id));
    const missing = inReg.filter((m) => evAbsences.some((a) => a.memberId === m.id));
    const ratio = inReg.length ? missing.length / inReg.length : 0;
    const stateClass = ratio >= 0.5 ? 'is-warn' : missing.length > 0 ? 'is-info' : 'is-ok';

    return `
      <div class="intern-reg-tile ${stateClass}">
        <div class="intern-reg-tile-name">${escapeHtml(reg.name)}</div>
        <div class="intern-reg-tile-stat">${missing.length} / ${inReg.length} <span>fehlen</span></div>
      </div>
    `;
  }).join('');

  document.getElementById('absenceListHeading').textContent = `Abmeldungen: ${ev.title} (${formatDateShort(ev.date)})`;
  const wrap = document.getElementById('absenceTableWrap');

  if (!evAbsences.length) {
    wrap.innerHTML = `<p class="intern-muted">Für diesen Termin liegen aktuell keine Abmeldungen vor.</p>`;
    return;
  }

  wrap.innerHTML = `
    <table class="intern-table">
      <thead>
        <tr>
          <th>Mitglied</th>
          <th>Register</th>
          <th>Status</th>
          <th>Grund</th>
          <th>Kommentar</th>
        </tr>
      </thead>
      <tbody>
        ${evAbsences.map((abs) => {
          const m = _data.members.find((x) => x.id === abs.memberId);
          const regs = m ? m.registers.map((r) => getRegisterName(r.registerId)).join(', ') : '–';
          const statusLabel = abs.status === 'partial'
            ? `<span class="intern-status intern-status-partial">${escapeHtml(abs.timeNote || 'Später / früher')}</span>`
            : `<span class="intern-status intern-status-absent">Abwesend</span>`;
          return `
            <tr>
              <td><strong>${escapeHtml(m ? `${m.firstName} ${m.lastName}` : abs.memberId)}</strong></td>
              <td>${escapeHtml(regs)}</td>
              <td>${statusLabel}</td>
              <td>${escapeHtml(getReasonLabel(abs.reason))}</td>
              <td>${escapeHtml(abs.comment || '–')}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

// ── TAB 2: BENACHRICHTIGUNGSREGELN ───────────────────────────────────────────
function formatRuleRecipient(rule) {
  if (rule.recipientType === 'tag') return `Funktion: ${rule.recipientValue}`;
  if (rule.recipientType === 'register_leaders') return 'Registerführer (dynamisch)';
  if (rule.recipientType === 'register_peers') return 'Registerkollegen (dynamisch)';
  if (rule.recipientType === 'member') {
    const m = _data.members.find((x) => x.id === rule.recipientValue);
    return m ? `${m.firstName} ${m.lastName}` : 'Einzelperson';
  }
  return '–';
}

function renderRulesTab() {
  const list = document.getElementById('rulesList');
  list.innerHTML = _data.rules.map((r) => {
    const channels = [
      r.channelPush ? 'Push (PWA)' : null,
      r.channelEmail ? 'E-Mail' : null,
      r.channelWhatsapp ? 'WhatsApp' : null,
    ].filter(Boolean);

    return `
      <article class="intern-rule-card${r.isActive ? '' : ' is-inactive'}">
        <div class="intern-rule-main">
          <div class="intern-event-top">
            <span class="intern-pill ${r.isActive ? 'intern-pill-green' : 'intern-pill-muted'}">${r.isActive ? 'Aktiv' : 'Pausiert'}</span>
            <span class="intern-pill intern-pill-gold">${escapeHtml(SCOPE_LABELS[r.eventScope] || r.eventScope)}</span>
            <span class="intern-event-target">${r.mode === 'digest' ? 'Sammel-Übersicht (Cron)' : 'Sofort-Meldung'}</span>
          </div>
          <h3>${escapeHtml(r.name)}</h3>
          <p class="intern-muted">
            <strong>Empfänger:</strong> ${escapeHtml(formatRuleRecipient(r))} ·
            <strong>Kanäle:</strong> ${escapeHtml(channels.length ? channels.join(', ') : 'Keine')}
          </p>
        </div>
        <div class="intern-event-actions">
          <button type="button" class="btn btn-outline-dark intern-btn-sm" data-edit-rule="${escapeHtml(r.id)}">Bearbeiten</button>
          <button type="button" class="btn btn-danger-outline intern-btn-sm" data-delete-rule="${escapeHtml(r.id)}">Löschen</button>
        </div>
      </article>
    `;
  }).join('') || `<div class="intern-empty">Noch keine Benachrichtigungsregeln hinterlegt.</div>`;

  // Versandprotokoll
  const logsWrap = document.getElementById('logsTableWrap');
  if (!_data.logs.length) {
    logsWrap.innerHTML = `<p class="intern-muted">Noch keine Benachrichtigungen in dieser Sitzung ausgelöst.</p>`;
    return;
  }
  logsWrap.innerHTML = `
    <table class="intern-table">
      <thead>
        <tr><th>Zeit</th><th>Auslöser</th><th>Termin</th><th>Empfänger</th><th>Kanäle</th></tr>
      </thead>
      <tbody>
        ${_data.logs.map((l) => `
          <tr>
            <td>${escapeHtml(new Date(l.sentAt).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' }))}</td>
            <td><strong>${escapeHtml(l.actorName)}</strong><br/><span class="intern-muted">${escapeHtml(l.actionLabel)}</span></td>
            <td>${escapeHtml(l.eventTitle)}</td>
            <td>${escapeHtml(l.recipientName)}</td>
            <td>${escapeHtml(l.channels.join(', '))}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function updateRuleRecipientOptions(type, selectedValue = '') {
  const wrap = document.getElementById('ruleRecipientValueWrap');
  const sel = document.getElementById('ruleRecipientValue');
  if (type === 'register_leaders' || type === 'register_peers') {
    wrap.hidden = true;
    sel.innerHTML = '';
    return;
  }
  wrap.hidden = false;
  if (type === 'tag') {
    sel.innerHTML = FUNCTION_TAGS.map((t) =>
      `<option value="${escapeHtml(t)}" ${t === selectedValue ? 'selected' : ''}>${escapeHtml(t)}</option>`
    ).join('');
  } else {
    sel.innerHTML = _data.members.map((m) =>
      `<option value="${escapeHtml(m.id)}" ${m.id === selectedValue ? 'selected' : ''}>${escapeHtml(m.firstName)} ${escapeHtml(m.lastName)}</option>`
    ).join('');
  }
}

function openRuleModal(ruleId = null) {
  const rule = ruleId ? _data.rules.find((r) => r.id === ruleId) : null;
  document.getElementById('ruleModalTitle').textContent = rule ? 'Regel bearbeiten' : 'Neue Benachrichtigungsregel';
  document.getElementById('ruleId').value = rule?.id || '';
  document.getElementById('ruleName').value = rule?.name || '';
  document.getElementById('ruleScope').value = rule?.eventScope || 'probe';
  document.getElementById('ruleMode').value = rule?.mode || 'instant';
  const recType = rule?.recipientType || 'tag';
  document.getElementById('ruleRecipientType').value = recType;
  updateRuleRecipientOptions(recType, rule?.recipientValue || 'Dirigent');
  document.getElementById('rulePush').checked = rule ? Boolean(rule.channelPush) : true;
  document.getElementById('ruleEmail').checked = rule ? Boolean(rule.channelEmail) : true;
  document.getElementById('ruleWhatsapp').checked = rule ? Boolean(rule.channelWhatsapp) : false;
  document.getElementById('ruleActive').checked = rule ? Boolean(rule.isActive) : true;
  openModal('ruleModal');
}

// ── TAB 3: TERMINE & INTERNE INFOS ───────────────────────────────────────────
function renderEventsTab() {
  const syncDate = _data.lastSheetSync
    ? new Date(_data.lastSheetSync).toLocaleString('de-AT')
    : '–';
  document.getElementById('sheetSyncInfo').textContent = `Letzter Google-Sheet-Abgleich: ${syncDate} · ${_data.events.length} kommende Termine`;

  const list = document.getElementById('adminEventsList');
  list.innerHTML = _data.events.slice(0, 40).map((ev) => {
    const absCount = _data.absences.filter((a) => a.eventId === ev.id).length;
    const regLabel = ev.targetAllRegisters ? 'Alle Register' : ev.targetRegisterIds.map(getRegisterName).join(', ');
    return `
      <article class="intern-event-card${ev.isCancelled ? ' is-cancelled' : ''}">
        <div class="intern-event-main">
          <div class="intern-event-top">
            <span class="intern-pill ${ev.source === 'google_sheet' ? 'intern-pill-muted' : 'intern-pill-green'}">${ev.source === 'google_sheet' ? 'Google Sheet' : 'Manuell'}</span>
            <span class="intern-pill ${ev.type === 'auftritt' ? 'intern-pill-gold' : 'intern-pill-green'}">${escapeHtml(ev.type)}</span>
            <span class="intern-event-target">${escapeHtml(regLabel)}</span>
            ${absCount ? `<span class="intern-status intern-status-absent">${absCount} abgemeldet</span>` : ''}
          </div>
          <h3 class="intern-event-title">${escapeHtml(ev.title)}</h3>
          <div class="intern-event-meta">
            <span>📅 ${escapeHtml(formatDateShort(ev.date))}</span>
            <span>· 🕒 ${escapeHtml(ev.startTime)}${ev.endTime ? `–${escapeHtml(ev.endTime)}` : ''} Uhr</span>
            <span>· 📍 ${escapeHtml(ev.location || '–')}</span>
          </div>
          <div class="intern-event-foot">
            ${ev.meetingTime ? `<span class="intern-chip">Treffpunkt: ${escapeHtml(ev.meetingTime)}</span>` : ''}
            ${ev.dressCode ? `<span class="intern-chip">Tracht: ${escapeHtml(ev.dressCode)}</span>` : ''}
            ${ev.sheetMusic ? `<span class="intern-chip">Noten: ${escapeHtml(ev.sheetMusic)}</span>` : ''}
            ${ev.manualOverrides?.length ? `<span class="intern-chip intern-chip-info">Lokal überschrieben</span>` : ''}
          </div>
        </div>
        <div class="intern-event-actions">
          <button type="button" class="btn btn-outline-dark intern-btn-sm" data-edit-event="${escapeHtml(ev.id)}">Bearbeiten</button>
        </div>
      </article>
    `;
  }).join('');
}

function openEventModal(eventId = null) {
  const ev = eventId ? _data.events.find((e) => e.id === eventId) : null;
  document.getElementById('eventModalTitle').textContent = ev ? 'Termin & interne Infos bearbeiten' : 'Neuen Termin anlegen';
  document.getElementById('evId').value = ev?.id || '';
  document.getElementById('evTitle').value = ev?.title || '';
  document.getElementById('evType').value = ev?.type || 'probe';
  document.getElementById('evDate').value = ev?.date || new Date().toISOString().slice(0, 10);
  document.getElementById('evStart').value = ev?.startTime || '20:00';
  document.getElementById('evEnd').value = ev?.endTime || '22:00';
  document.getElementById('evLocation').value = ev?.location || 'Walserhaus';
  document.getElementById('evMeeting').value = ev?.meetingTime || '';
  document.getElementById('evDress').value = ev?.dressCode || '';
  document.getElementById('evMusic').value = ev?.sheetMusic || '';
  document.getElementById('evNotes').value = ev?.internalNotes || '';
  document.getElementById('evCancelled').checked = Boolean(ev?.isCancelled);

  const allChk = document.getElementById('evAllRegisters');
  const regGrid = document.getElementById('evRegistersGrid');
  allChk.checked = ev ? Boolean(ev.targetAllRegisters) : true;
  regGrid.hidden = allChk.checked;

  const selectedRegs = new Set(ev?.targetRegisterIds || []);
  regGrid.innerHTML = REGISTERS.map((r) => `
    <label class="intern-check">
      <input type="checkbox" name="evRegs" value="${escapeHtml(r.id)}" ${selectedRegs.has(r.id) ? 'checked' : ''} />
      <span>${escapeHtml(r.name)}</span>
    </label>
  `).join('');

  document.getElementById('deleteEventBtn').hidden = !ev || ev.source === 'google_sheet';
  openModal('eventModal');
}

// ── TAB 4: MITGLIEDER & CLOUD ────────────────────────────────────────────────
function renderMembersTab() {
  const wrap = document.getElementById('membersTableWrap');
  wrap.innerHTML = `
    <table class="intern-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Register</th>
          <th>Funktionen</th>
          <th>Rolle</th>
          <th>Cloud</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${_data.members.map((m) => {
          const scope = getMemberCloudScope(m);
          const cloudBadge = scope === 'full'
            ? '<span class="intern-pill intern-pill-green">cloud.</span>'
            : scope === 'media'
              ? '<span class="intern-pill intern-pill-gold">media.</span>'
              : '<span class="intern-pill intern-pill-muted">Nein</span>';
          const roleBadgeClass = m.role === 'admin'
            ? 'intern-pill-gold'
            : m.role === 'leader'
              ? 'intern-pill-green'
              : 'intern-pill-muted';
          return `
          <tr class="${m.isActive ? '' : 'is-inactive'}">
            <td><strong>${escapeHtml(m.firstName)} ${escapeHtml(m.lastName)}</strong><br/><span class="intern-muted">${escapeHtml(m.email)}</span></td>
            <td>${escapeHtml(m.registers.map((r) => `${getRegisterName(r.registerId)}${r.isLeader ? ' ★' : ''}`).join(', ') || '–')}</td>
            <td>${escapeHtml(m.tags.join(', ') || '–')}</td>
            <td><span class="intern-pill ${roleBadgeClass}">${escapeHtml(getRoleLabel(m.role))}</span></td>
            <td>${cloudBadge}</td>
            <td>${m.isActive ? 'Aktiv' : 'Gesperrt'}</td>
            <td><button type="button" class="btn btn-outline-dark intern-btn-sm" data-edit-member="${escapeHtml(m.id)}">Bearbeiten</button></td>
          </tr>
        `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function openMemberModal(memberId = null) {
  const m = memberId ? _data.members.find((x) => x.id === memberId) : null;
  document.getElementById('memberModalTitle').textContent = m ? 'Mitglied bearbeiten' : 'Neues Mitglied anlegen';
  document.getElementById('memId').value = m?.id || '';
  document.getElementById('memFirst').value = m?.firstName || '';
  document.getElementById('memLast').value = m?.lastName || '';
  document.getElementById('memEmail').value = m?.email || '';
  document.getElementById('memRole').value = m?.role || 'member';
  document.getElementById('memCloudAccess').checked = Boolean(m?.cloudAccess);
  document.getElementById('memActive').checked = m ? Boolean(m.isActive) : true;

  const regMap = new Map((m?.registers || []).map((r) => [r.registerId, r.isLeader]));
  document.getElementById('memRegistersList').innerHTML = REGISTERS.map((r) => {
    const has = regMap.has(r.id);
    const isLeader = Boolean(regMap.get(r.id));
    return `
      <div class="intern-mem-reg-row">
        <label class="intern-check">
          <input type="checkbox" name="memReg" value="${escapeHtml(r.id)}" ${has ? 'checked' : ''} />
          <span>${escapeHtml(r.name)}</span>
        </label>
        <label class="intern-check intern-leader-check">
          <input type="checkbox" name="memLeader" value="${escapeHtml(r.id)}" ${isLeader ? 'checked' : ''} />
          <span>Registerführer ★</span>
        </label>
      </div>
    `;
  }).join('');

  const tagSet = new Set(m?.tags || []);
  document.getElementById('memTagsGrid').innerHTML = FUNCTION_TAGS.map((t) => `
    <label class="intern-check">
      <input type="checkbox" name="memTag" value="${escapeHtml(t)}" ${tagSet.has(t) ? 'checked' : ''} />
      <span>${escapeHtml(t)}</span>
    </label>
  `).join('');

  openModal('memberModal');
}

// ── INIT & EVENT-HANDLER ─────────────────────────────────────────────────────
async function refreshAdminView() {
  _me = await getMe();
  const denied = document.getElementById('adminDeniedView');
  const app = document.getElementById('adminAppView');

  if (!_me || _me.role !== 'admin') {
    denied.hidden = false;
    app.hidden = true;
    return;
  }

  denied.hidden = true;
  app.hidden = false;
  document.getElementById('adminUserInfo').innerHTML = `
    <span class="intern-pill intern-pill-gold">Eingeloggt als ${escapeHtml(_me.firstName)} ${escapeHtml(_me.lastName)}</span>
    ${_me.tags.map((t) => `<span class="intern-pill intern-pill-green">${escapeHtml(t)}</span>`).join('')}
  `;

  _data = await getAdminOverview();
  renderAbsencesTab();
  renderRulesTab();
  renderEventsTab();
  renderMembersTab();
}

function bindHandlers() {
  // Tabs
  document.querySelectorAll('.intern-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.intern-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.intern-tab-panel').forEach((p) => {
        p.hidden = p.id !== `tab-${target}`;
      });
    });
  });

  // Logout / Reset
  document.getElementById('adminLogoutBtn')?.addEventListener('click', async () => {
    await logout();
    location.href = 'intern.html';
  });
  document.getElementById('adminResetDemoBtn')?.addEventListener('click', async () => {
    await resetDemoState();
    location.href = 'intern.html';
  });

  // Tab 1: Termin-Auswahl & CSV-Export
  document.getElementById('absenceEventSelect')?.addEventListener('change', (e) => {
    _selectedEventId = e.target.value;
    renderAbsencesTab();
  });
  document.getElementById('exportCsvBtn')?.addEventListener('click', async () => {
    const csv = await adminExportAbsencesCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tk-riezlern-abwesenheiten-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  // Tab 2: Regeln
  document.getElementById('newRuleBtn')?.addEventListener('click', () => openRuleModal());
  document.getElementById('ruleRecipientType')?.addEventListener('change', (e) => {
    updateRuleRecipientOptions(e.target.value);
  });
  document.getElementById('rulesList')?.addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-edit-rule]');
    if (editBtn) return openRuleModal(editBtn.dataset.editRule);
    const delBtn = e.target.closest('[data-delete-rule]');
    if (delBtn) {
      await adminDeleteRule(delBtn.dataset.deleteRule);
      await refreshAdminView();
      showAdminToast('Benachrichtigungsregel gelöscht.');
    }
  });
  document.getElementById('ruleForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const recType = document.getElementById('ruleRecipientType').value;
    await adminSaveRule({
      id: document.getElementById('ruleId').value || undefined,
      name: document.getElementById('ruleName').value.trim(),
      eventScope: document.getElementById('ruleScope').value,
      mode: document.getElementById('ruleMode').value,
      recipientType: recType,
      recipientValue: (recType === 'tag' || recType === 'member') ? document.getElementById('ruleRecipientValue').value : '',
      channelPush: document.getElementById('rulePush').checked,
      channelEmail: document.getElementById('ruleEmail').checked,
      channelWhatsapp: document.getElementById('ruleWhatsapp').checked,
      isActive: document.getElementById('ruleActive').checked,
    });
    closeModal('ruleModal');
    await refreshAdminView();
    showAdminToast('<strong>Benachrichtigungsregel gespeichert.</strong> Sie wirkt sofort bei neuen Abmeldungen.');
  });

  // Tab 3: Termine
  document.getElementById('newEventBtn')?.addEventListener('click', () => openEventModal());
  document.getElementById('evAllRegisters')?.addEventListener('change', (e) => {
    document.getElementById('evRegistersGrid').hidden = e.target.checked;
  });
  document.getElementById('adminEventsList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-edit-event]');
    if (btn) openEventModal(btn.dataset.editEvent);
  });
  document.getElementById('eventForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const targetAllRegisters = document.getElementById('evAllRegisters').checked;
    const targetRegisterIds = [...document.querySelectorAll('input[name="evRegs"]:checked')].map((i) => i.value);
    await adminSaveEvent({
      id: document.getElementById('evId').value || undefined,
      title: document.getElementById('evTitle').value,
      type: document.getElementById('evType').value,
      date: document.getElementById('evDate').value,
      startTime: document.getElementById('evStart').value,
      endTime: document.getElementById('evEnd').value,
      location: document.getElementById('evLocation').value,
      meetingTime: document.getElementById('evMeeting').value,
      dressCode: document.getElementById('evDress').value,
      sheetMusic: document.getElementById('evMusic').value,
      internalNotes: document.getElementById('evNotes').value,
      targetAllRegisters,
      targetRegisterIds,
      isCancelled: document.getElementById('evCancelled').checked,
    });
    closeModal('eventModal');
    await refreshAdminView();
    showAdminToast('<strong>Termin & interne Infos gespeichert.</strong>');
  });
  document.getElementById('deleteEventBtn')?.addEventListener('click', async () => {
    const id = document.getElementById('evId').value;
    if (!id) return;
    await adminDeleteEvent(id);
    closeModal('eventModal');
    await refreshAdminView();
    showAdminToast('Manueller Termin gelöscht.');
  });
  document.getElementById('syncSheetBtn')?.addEventListener('click', async () => {
    const res = await adminSyncGoogleSheet();
    await refreshAdminView();
    showAdminToast(`<strong>Google-Sheet-Abgleich fertig:</strong> ${res.added} neu, ${res.updated} aktualisiert (lokale Änderungen blieben geschützt).`);
  });

  // Tab 4: Mitglieder
  document.getElementById('newMemberBtn')?.addEventListener('click', () => openMemberModal());
  document.getElementById('membersTableWrap')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-edit-member]');
    if (btn) openMemberModal(btn.dataset.editMember);
  });
  document.getElementById('memberForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const leaderSet = new Set([...document.querySelectorAll('input[name="memLeader"]:checked')].map((i) => i.value));
    const regIds = new Set([...document.querySelectorAll('input[name="memReg"]:checked')].map((i) => i.value));
    leaderSet.forEach((id) => regIds.add(id)); // Wer Registerführer ist, gehört automatisch zum Register
    const registers = [...regIds].map((registerId) => ({ registerId, isLeader: leaderSet.has(registerId) }));
    const tags = [...document.querySelectorAll('input[name="memTag"]:checked')].map((i) => i.value);

    await adminSaveMember({
      id: document.getElementById('memId').value || undefined,
      firstName: document.getElementById('memFirst').value,
      lastName: document.getElementById('memLast').value,
      email: document.getElementById('memEmail').value,
      role: document.getElementById('memRole').value,
      cloudAccess: document.getElementById('memCloudAccess').checked,
      isActive: document.getElementById('memActive').checked,
      registers,
      tags,
    });
    closeModal('memberModal');
    await refreshAdminView();
    showAdminToast('<strong>Mitglied gespeichert.</strong>');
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
    document.getElementById('adminDemoBanner').hidden = false;
  }
  bindHandlers();
  await refreshAdminView();
}

init();
