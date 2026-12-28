// API-Abstraktion für den Mitglieder- & Admin-Bereich.
// Läuft aktuell im reinen Browser-Demo-Modus (keine Speicherung auf einem Server).
// Nach dem Hetzner-Setup wird API_CONFIG.mode auf 'live' umgestellt.

export const API_CONFIG = {
  mode: 'demo', // 'demo' | 'live'
  baseUrl: 'https://api.trachtenkapelle-riezlern.at',
  // Vorübergehend direkte Hetzner-Storage-Share-Adresse; ab Domain-Umzug:
  // cloud.trachtenkapelle-riezlern.at & media.trachtenkapelle-riezlern.at
  cloudUrl: 'https://nx117485.your-storageshare.de',
  mediaCloudUrl: 'https://nx117485.your-storageshare.de',
};

export const ROLE_LABELS = {
  member: 'Mitglied',
  leader: 'Registerführer',
  kapellmeister: 'Kapellmeister',
  admin: 'Administrator',
};

export const REGISTERS = [
  { id: 'floeten', name: 'Flöten' },
  { id: 'klarinetten', name: 'Klarinetten' },
  { id: 'saxophon', name: 'Saxophon' },
  { id: 'hohes-blech', name: 'Hohes Blech' },
  { id: 'tenorhorn', name: 'Tenorhorn & Bariton' },
  { id: 'posaune', name: 'Posaune' },
  { id: 'waldhorn', name: 'Waldhorn' },
  { id: 'tuba', name: 'Tuba' },
  { id: 'schlagzeug', name: 'Schlagzeug' },
  { id: 'faehnriche', name: 'Fähnriche' },
  { id: 'kapellmeister', name: 'Kapellmeister' },
];

export const FUNCTION_TAGS = [
  'Dirigent',
  'Obfrau',
  'Obmann-Stv.',
  'Stabführer',
  'Registerführer',
  'Social Media',
  'Jugendreferent',
  'Notenwart',
  'Kassier',
  'Schriftführer',
];

export const ABSENCE_REASONS = [
  { id: 'work', label: 'Arbeit / Schule' },
  { id: 'sick', label: 'Krank' },
  { id: 'vacation', label: 'Urlaub' },
  { id: 'private', label: 'Privat' },
  { id: 'other', label: 'Sonstiges' },
];

export const ATTENDANCE_STATUS_LABELS = {
  present: 'Anwesend',
  late: 'Teilweise / Später',
  excused: 'Entschuldigt gefehlt',
  unexcused: 'Unentschuldigt gefehlt',
};

const REGISTER_ALIAS_RULES = [
  { pattern: /\b(tutti|generalprobe|hauptversammlung|jahreshauptversammlung|offene probe)\b/i, all: true },
  { pattern: /\bflöte|flöten|oboe\b/i, ids: ['floeten'] },
  { pattern: /\bklarinette|klarinetten\b/i, ids: ['klarinetten'] },
  { pattern: /\bsaxophon|saxophone\b/i, ids: ['saxophon'] },
  { pattern: /\bhohes blech|trompete|flügelhorn\b/i, ids: ['hohes-blech'] },
  { pattern: /\btiefes blech\b/i, ids: ['tenorhorn', 'posaune', 'waldhorn', 'tuba'] },
  { pattern: /\bposaune\b/i, ids: ['posaune'] },
  { pattern: /\btuba\b/i, ids: ['tuba'] },
  { pattern: /\btenorhorn|bariton|euphonium\b/i, ids: ['tenorhorn'] },
  { pattern: /\bwaldhorn|horn\b/i, ids: ['waldhorn'] },
  { pattern: /\bschlagwerk|schlagzeug\b/i, ids: ['schlagzeug'] },
  { pattern: /\bholz\b/i, ids: ['floeten', 'klarinetten', 'saxophon'] },
  { pattern: /\bblech\b/i, ids: ['hohes-blech', 'tenorhorn', 'posaune', 'waldhorn', 'tuba'] },
  { pattern: /\bfähnrich/i, ids: ['faehnriche'] },
];

// Demo-Mitglieder für die Browser-Vorschau (ohne private E-Mail-Adressen/Nummern).
function createInitialMembers() {
  return [
    {
      id: 'm1',
      firstName: 'Manuel',
      lastName: 'Tiefenbacher',
      email: 'manuel@trachtenkapelle-riezlern.at',
      phone: '',
      whatsappOptIn: false,
      pushEnabled: true,
      role: 'admin',
      cloudAccess: true,
      registers: [{ registerId: 'tenorhorn', isLeader: true }],
      tags: ['Registerführer'],
      icsToken: 'demo-token-manuel-5c9d2e',
      isActive: true,
    },
    {
      id: 'm2',
      firstName: 'Felix',
      lastName: 'Fritz',
      email: 'felix@trachtenkapelle-riezlern.at',
      phone: '',
      whatsappOptIn: false,
      pushEnabled: true,
      role: 'member',
      cloudAccess: false,
      registers: [{ registerId: 'klarinetten', isLeader: false }],
      tags: [],
      icsToken: 'demo-token-felix-6d3e9c',
      isActive: true,
    },
    {
      id: 'm3',
      firstName: 'Katrin',
      lastName: 'Berchtold',
      email: 'kapellmeisterin@trachtenkapelle-riezlern.at',
      phone: '+43 664 0000001',
      whatsappOptIn: true,
      pushEnabled: true,
      role: 'admin',
      cloudAccess: true,
      registers: [{ registerId: 'kapellmeister', isLeader: true }],
      tags: ['Dirigent'],
      icsToken: 'demo-token-katrin-7d1e4b',
      isActive: true,
    },
    {
      id: 'm4',
      firstName: 'Dagmar',
      lastName: 'Hilbrand',
      email: 'obfrau@trachtenkapelle-riezlern.at',
      phone: '+43 664 0000002',
      whatsappOptIn: true,
      pushEnabled: true,
      role: 'admin',
      cloudAccess: true,
      registers: [{ registerId: 'klarinetten', isLeader: true }],
      tags: ['Obfrau', 'Registerführer'],
      icsToken: 'demo-token-dagmar-2a8c6e',
      isActive: true,
    },
    {
      id: 'm5',
      firstName: 'Thomas',
      lastName: 'Berchtold',
      email: 'thomas@demo.tk-riezlern.at',
      phone: '',
      whatsappOptIn: false,
      pushEnabled: true,
      role: 'member',
      cloudAccess: false,
      registers: [{ registerId: 'klarinetten', isLeader: false }],
      tags: [],
      icsToken: 'demo-token-thomas-4b2c1d',
      isActive: true,
    },
    {
      id: 'm6',
      firstName: 'Günter',
      lastName: 'Berchtold',
      email: 'guenter@demo.tk-riezlern.at',
      phone: '',
      whatsappOptIn: false,
      pushEnabled: true,
      role: 'member',
      cloudAccess: false,
      registers: [{ registerId: 'tenorhorn', isLeader: false }],
      tags: [],
      icsToken: 'demo-token-guenter-8e5f3a',
      isActive: true,
    },
    {
      id: 'm7',
      firstName: 'Stefan',
      lastName: 'Bereuter',
      email: 'stefan@demo.tk-riezlern.at',
      phone: '',
      whatsappOptIn: false,
      pushEnabled: true,
      role: 'leader',
      cloudAccess: false,
      registers: [
        { registerId: 'schlagzeug', isLeader: true },
        { registerId: 'faehnriche', isLeader: false },
      ],
      tags: ['Registerführer'],
      icsToken: 'demo-token-stefan-1a7b4f',
      isActive: true,
    },
    {
      id: 'm8',
      firstName: 'Maria',
      lastName: 'Beier',
      email: 'maria@demo.tk-riezlern.at',
      phone: '',
      whatsappOptIn: false,
      pushEnabled: true,
      role: 'leader',
      cloudAccess: false,
      registers: [{ registerId: 'waldhorn', isLeader: true }],
      tags: ['Registerführer'],
      icsToken: 'demo-token-maria-3f8a1b',
      isActive: true,
    },
  ];
}

function createInitialRules() {
  return [
    {
      id: 'r1',
      name: 'Proben → Dirigent informieren',
      eventScope: 'probe',
      recipientType: 'tag',
      recipientValue: 'Dirigent',
      channelPush: true,
      channelEmail: true,
      channelWhatsapp: false,
      mode: 'instant',
      isActive: true,
    },
    {
      id: 'r2',
      name: 'Proben → Registerkollegen informieren',
      eventScope: 'probe',
      recipientType: 'register_peers',
      recipientValue: '',
      channelPush: true,
      channelEmail: false,
      channelWhatsapp: false,
      mode: 'instant',
      isActive: true,
    },
    {
      id: 'r3',
      name: 'Auftritte → Dirigent & Obfrau',
      eventScope: 'auftritt',
      recipientType: 'tag',
      recipientValue: 'Obfrau',
      channelPush: true,
      channelEmail: true,
      channelWhatsapp: true,
      mode: 'instant',
      isActive: true,
    },
    {
      id: 'r4',
      name: 'Auftritte → Dirigent (inkl. WhatsApp)',
      eventScope: 'auftritt',
      recipientType: 'tag',
      recipientValue: 'Dirigent',
      channelPush: true,
      channelEmail: true,
      channelWhatsapp: true,
      mode: 'instant',
      isActive: true,
    },
    {
      id: 'r5',
      name: 'Alle Termine → Registerführer',
      eventScope: 'all',
      recipientType: 'register_leaders',
      recipientValue: '',
      channelPush: true,
      channelEmail: true,
      channelWhatsapp: false,
      mode: 'instant',
      isActive: true,
    },
    {
      id: 'r6',
      name: 'Sammel-Übersicht 3 Std. vor Probe',
      eventScope: 'probe',
      recipientType: 'tag',
      recipientValue: 'Dirigent',
      channelPush: true,
      channelEmail: true,
      channelWhatsapp: false,
      mode: 'digest',
      isActive: true,
    },
  ];
}

// ── CSV-PARSER FÜR BESTEHENDE data/termine.csv ───────────────────────────────
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      // ignore
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  if (!rows.length) return [];
  const header = rows[0].map((h) => h.replace(/^\uFEFF/, '').trim());
  return rows.slice(1).filter((r) => r.some((c) => c.trim() !== '')).map((r) => {
    const obj = {};
    header.forEach((h, idx) => { obj[h] = (r[idx] || '').trim(); });
    return obj;
  });
}

function parseStartTime(raw = '') {
  // Format z.B. "Mo. 18.01.27 20:00"
  const m = raw.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})(?:\s+(\d{1,2}:\d{2}))?/);
  if (!m) return null;
  const day = m[1].padStart(2, '0');
  const month = m[2].padStart(2, '0');
  const year = m[3].length === 2 ? `20${m[3]}` : m[3];
  const time = m[4] ? m[4].padStart(5, '0') : '';
  return { date: `${year}-${month}-${day}`, time };
}

function parseEndTime(raw = '') {
  const m = raw.match(/(\d{1,2}:\d{2})/);
  return m ? m[1].padStart(5, '0') : '';
}

function detectRegistersFromTitle(title, isPublic, category) {
  if (isPublic || category) return { targetAllRegisters: true, targetRegisterIds: [] };
  const matched = new Set();
  for (const rule of REGISTER_ALIAS_RULES) {
    if (rule.pattern.test(title)) {
      if (rule.all) return { targetAllRegisters: true, targetRegisterIds: [] };
      rule.ids.forEach((id) => matched.add(id));
    }
  }
  if (matched.size > 0) {
    return { targetAllRegisters: false, targetRegisterIds: [...matched] };
  }
  return { targetAllRegisters: true, targetRegisterIds: [] };
}

function enrichDemoInternalFields(ev) {
  const titleLower = ev.title.toLowerCase();
  if (titleLower.includes('jahreskonzert')) {
    return {
      meetingTime: '19:15',
      dressCode: 'Große Tracht (inkl. Hut & weiße Kniestrümpfe)',
      sheetMusic: 'Jahreskonzert-Mappe (NrMappe 13)',
      internalNotes: 'Einspielen ab 19:20 Uhr auf der Bühne. Bitte Notenständerlichter prüfen.',
    };
  }
  if (titleLower.includes('sommerkonzert')) {
    return {
      meetingTime: '19:40',
      dressCode: 'Gilet / Tracht ohne Jacke (bei kühler Witterung Trachtenjacke)',
      sheetMusic: 'Konzertmappe & Marschbuch',
      internalNotes: 'Aufbau ab 19:15 Uhr (Schlagwerk bitte 19:00 Uhr). Bei Regen Info bis 18:00 Uhr.',
    };
  }
  if (titleLower.includes('fronleichnam') || titleLower.includes('erstkommunion')) {
    return {
      meetingTime: '09:30',
      dressCode: 'Große Tracht inkl. Hut',
      sheetMusic: 'Marschbuch + Kirchenlieder-Einlage',
      internalNotes: 'Treffpunkt vor dem Gemeindeplatz / Kirche Riezlern. Kurzes Anspielen um 09:40 Uhr.',
    };
  }
  if (titleLower.includes('musik in bewegung') || titleLower.includes('landestrachtenverband') || titleLower.includes('tag der blasmusik')) {
    return {
      meetingTime: '09:15',
      dressCode: 'Große Tracht inkl. Hut & Marschgabel',
      sheetMusic: 'Marschbuch (NrMappe 2)',
      internalNotes: 'Gemeinsame Busabfahrt ab Probelokal / Walserhaus. Marschgabeln nicht vergessen!',
    };
  }
  if (titleLower.includes('generalprobe')) {
    return {
      meetingTime: '19:45',
      dressCode: 'Zivil',
      sheetMusic: 'Jahreskonzert-Mappe komplett',
      internalNotes: 'Kompletter Durchlauf inkl. Moderation & Umbaupausen.',
    };
  }
  if (titleLower.includes('tutti pwe')) {
    return {
      meetingTime: ev.startTime === '09:00' ? '08:45' : '19:45',
      dressCode: 'Zivil',
      sheetMusic: 'Jahreskonzert-Mappe + Bleistift',
      internalNotes: 'Probenwochenende im Walserhaus. Mittagessen am Samstag ist organisiert.',
    };
  }
  if (ev.type === 'probe') {
    return {
      meetingTime: '',
      dressCode: '',
      sheetMusic: 'Aktuelle Konzertmappe + Bleistift',
      internalNotes: 'Bitte pünktlich zum Einspielen da sein.',
    };
  }
  return { meetingTime: '', dressCode: '', sheetMusic: '', internalNotes: '' };
}

async function loadEventsFromCsv() {
  try {
    const res = await fetch('data/termine.csv');
    if (!res.ok) throw new Error('termine.csv nicht gefunden');
    const text = await res.text();
    const rows = parseCsv(text);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Für die Anwesenheitserfassung auch kürzlich vergangene Proben/Ausrückungen (60 Tage zurück) laden
    const lookback = new Date(today.getTime() - 60 * 86400000);

    const events = [];
    rows.forEach((row, index) => {
      const start = parseStartTime(row['Start Time'] || '');
      if (!start) return;
      const evDate = new Date(`${start.date}T00:00:00`);
      if (Number.isNaN(evDate.getTime()) || evDate < lookback) return;

      const isPublic = /^(ja|yes|true|1)$/i.test(row['Öffentlich'] || '');
      const category = (row['Kategorie'] || '').trim();
      const rawTitle = (row['Veranstaltung'] || row['Title'] || '').replace(/^TK\s*-\s*/i, '').trim();
      if (!rawTitle) return;

      const isInternalMeeting = /hauptversammlung|einteilung/i.test(rawTitle);
      const type = isPublic || category ? 'auftritt' : isInternalMeeting ? 'intern' : 'probe';
      const { targetAllRegisters, targetRegisterIds } = detectRegistersFromTitle(rawTitle, isPublic, category);

      const base = {
        id: row['Id'] || `csv-${index}-${start.date}`,
        source: 'google_sheet',
        type,
        title: rawTitle,
        category: category || (type === 'probe' ? 'Probe' : 'Intern'),
        date: start.date,
        startTime: start.time || '20:00',
        endTime: parseEndTime(row['End Time'] || ''),
        location: row['Location'] || 'Walserhaus',
        publicDescription: row['Description'] || '',
        isPublic,
        targetAllRegisters,
        targetRegisterIds,
        isCancelled: false,
        manualOverrides: [],
      };
      events.push({ ...base, ...enrichDemoInternalFields(base) });
    });

    return events.sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  } catch (err) {
    console.warn('Demo-CSV Ladefehler:', err);
    return [];
  }
}

// ── DEMO-STORE (NUR IM BROWSER-SESSION-SPEICHER, KEIN SERVER) ────────────────
const SESSION_KEY = 'tk_intern_demo_state_v5';

let _state = null;
let _pendingLogin = null; // { email, code, memberId, expiresAt }

async function ensureState() {
  if (_state) return _state;

  // Prüfen ob Demo-Zustand in dieser Browser-Sitzung existiert
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.events) && parsed.events.length > 0) {
        _state = parsed;
        return _state;
      }
    }
  } catch {
    // ignore storage errors
  }

  const events = await loadEventsFromCsv();
  const members = createInitialMembers();
  const rules = createInitialRules();

  // Ein paar realistische Beispiel-Abmeldungen auf den nächsten Terminen (nur für Demo-Sichtbarkeit)
  const todayIso = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= todayIso);
  const past = events.filter((e) => e.date < todayIso);

  const absences = [];
  const nextTutti = upcoming.find((e) => e.type === 'probe' && e.targetAllRegisters);
  const nextKlarinetten = upcoming.find((e) => e.type === 'probe' && e.targetRegisterIds.includes('klarinetten'));
  const nextAuftritt = upcoming.find((e) => e.type === 'auftritt');
  const lastPastEvent = past.length ? past[past.length - 1] : null;

  if (nextTutti) {
    absences.push(
      {
        id: 'abs-demo-1',
        eventId: nextTutti.id,
        memberId: 'm5', // Thomas (Klarinetten)
        status: 'absent',
        timeNote: '',
        reason: 'work',
        comment: 'Spätschicht bis 21:30 Uhr',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
      },
      {
        id: 'abs-demo-2',
        eventId: nextTutti.id,
        memberId: 'm6', // Günter (Tenorhorn)
        status: 'partial',
        timeNote: 'komme ca. 20:20 Uhr',
        reason: 'work',
        comment: 'Komme direkt nach der Arbeit nach.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      },
      {
        id: 'abs-demo-3',
        eventId: nextTutti.id,
        memberId: 'm8', // Maria (Waldhorn)
        status: 'absent',
        timeNote: '',
        reason: 'sick',
        comment: 'Leicht erkältet, kuriere mich aus.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      }
    );
  }
  if (nextKlarinetten) {
    absences.push({
      id: 'abs-demo-4',
      eventId: nextKlarinetten.id,
      memberId: 'm5', // Thomas (Klarinetten)
      status: 'absent',
      timeNote: '',
      reason: 'vacation',
      comment: 'Urlaub',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    });
  }
  if (nextAuftritt) {
    absences.push({
      id: 'abs-demo-5',
      eventId: nextAuftritt.id,
      memberId: 'm7', // Stefan (Schlagzeug / Fähnriche)
      status: 'absent',
      timeNote: '',
      reason: 'private',
      comment: 'Familienfeier – Aushilfe wird angefragt.',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    });
  }

  // Beispiel: Letzter vergangener Termin bereits mit tatsächlicher Anwesenheit erfasst
  const attendance = [];
  const attendanceMeta = {};
  if (lastPastEvent) {
    absences.push({
      id: 'abs-demo-past-1',
      eventId: lastPastEvent.id,
      memberId: 'm8', // Maria war entschuldigt abgemeldet
      status: 'absent',
      timeNote: '',
      reason: 'sick',
      comment: 'Erkältet',
      createdAt: `${lastPastEvent.date}T12:00:00.000Z`,
    });
    const recAt = `${lastPastEvent.date}T21:00:00.000Z`;
    attendanceMeta[lastPastEvent.id] = { recordedAt: recAt, recordedBy: 'Katrin Berchtold' };
    members.forEach((m) => {
      let status = 'present';
      if (m.id === 'm8') status = 'excused';
      else if (m.id === 'm5') status = 'unexcused'; // Beispiel für unentschuldigtes Fehlen ohne Abmeldung
      attendance.push({
        eventId: lastPastEvent.id,
        memberId: m.id,
        status,
        note: '',
        recordedAt: recAt,
        recordedBy: 'Katrin Berchtold',
      });
    });
  }

  _state = {
    currentMemberId: null,
    rememberDevice: true,
    members,
    events,
    absences,
    attendance,
    attendanceMeta,
    rules,
    logs: [],
    lastSheetSync: new Date().toISOString(),
  };
  persistState();
  return _state;
}

function persistState() {
  if (!_state) return;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(_state));
  } catch {
    // ignore quota errors
  }
}

export async function resetDemoState() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
  _state = null;
  _pendingLogin = null;
  return ensureState();
}

// ── HILFSFUNKTIONEN ──────────────────────────────────────────────────────────
// Ermittelt den Cloud-Zugriff eines Mitglieds:
// - 'full'  -> cloud.trachtenkapelle-riezlern.at (Admins / expliziter Vollzugriff)
// - 'media' -> media.trachtenkapelle-riezlern.at (Position Social Media)
// - 'none'  -> kein Cloud-Button sichtbar
export function getMemberCloudScope(member) {
  if (!member) return 'none';
  if (member.role === 'admin' || member.cloudAccess) return 'full';
  if (Array.isArray(member.tags) && member.tags.includes('Social Media')) return 'media';
  return 'none';
}

// WhatsApp-Benachrichtigungen sind nur für Schlüsselrollen (Admin, Kapellmeister, Registerführer, Dirigent, Obfrau, Stabführer) vorgesehen.
export function canReceiveWhatsapp(member) {
  if (!member) return false;
  if (member.role === 'admin' || member.role === 'kapellmeister' || member.role === 'leader') return true;
  if (Array.isArray(member.registers) && member.registers.some((r) => r.isLeader)) return true;
  const waTags = new Set(['Dirigent', 'Obfrau', 'Obmann-Stv.', 'Stabführer', 'Registerführer', 'Kapellmeister']);
  return Array.isArray(member.tags) && member.tags.some((t) => waTags.has(t));
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || 'Mitglied';
}

export function getRegisterName(id) {
  return REGISTERS.find((r) => r.id === id)?.name || id;
}

export function getReasonLabel(id) {
  return ABSENCE_REASONS.find((r) => r.id === id)?.label || id;
}

export function getAttendanceStatusLabel(status) {
  return ATTENDANCE_STATUS_LABELS[status] || status;
}

export function memberAppliesToEvent(member, event) {
  if (!member || !event) return false;
  if (event.targetAllRegisters) return true;
  if (member.tags.includes('Dirigent')) return true;
  const memberRegIds = new Set(member.registers.map((r) => r.registerId));
  return event.targetRegisterIds.some((id) => memberRegIds.has(id));
}

export function memberIsRegisterLeaderFor(viewer, targetMember) {
  if (!viewer || !targetMember) return false;
  const leaderRegs = new Set(
    viewer.registers
      .filter((r) => r.isLeader || viewer.role === 'leader')
      .map((r) => r.registerId)
  );
  return targetMember.registers.some((r) => leaderRegs.has(r.registerId));
}

export function membersShareRegister(a, b) {
  if (!a || !b) return false;
  const regsA = new Set(a.registers.map((r) => r.registerId));
  return b.registers.some((r) => regsA.has(r.registerId));
}

// Regel-Engine: ermittelt wer bei einer Abmeldung benachrichtigt wird.
export function computeNotificationsForAbsence(state, member, event, actionLabel = 'Abmeldung') {
  const memberRegIds = new Set(member.registers.map((r) => r.registerId));
  const recipientMap = new Map(); // memberId -> { member, channels: Set, reasons: Set }

  const addRecipient = (target, rule) => {
    if (!target || !target.isActive || target.id === member.id) return;
    if (!recipientMap.has(target.id)) {
      recipientMap.set(target.id, { member: target, channels: new Set(), ruleNames: new Set() });
    }
    const entry = recipientMap.get(target.id);
    if (rule.channelPush) entry.channels.add(target.pushEnabled ? 'Push (PWA)' : 'E-Mail (Push-Fallback)');
    if (rule.channelEmail) entry.channels.add('E-Mail');
    if (rule.channelWhatsapp && target.whatsappOptIn && target.phone) entry.channels.add('WhatsApp');
    entry.ruleNames.add(rule.name);
  };

  for (const rule of state.rules) {
    if (!rule.isActive || rule.mode !== 'instant') continue;
    const scopeMatches =
      rule.eventScope === 'all' ||
      rule.eventScope === event.type ||
      (rule.eventScope === 'single' && rule.eventId === event.id);
    if (!scopeMatches) continue;

    if (rule.recipientType === 'tag') {
      state.members.filter((m) => m.tags.includes(rule.recipientValue)).forEach((t) => addRecipient(t, rule));
    } else if (rule.recipientType === 'member') {
      const t = state.members.find((m) => m.id === rule.recipientValue);
      addRecipient(t, rule);
    } else if (rule.recipientType === 'register_leaders') {
      state.members
        .filter((m) => m.registers.some((r) => (r.isLeader || m.role === 'leader') && memberRegIds.has(r.registerId)))
        .forEach((t) => addRecipient(t, rule));
    } else if (rule.recipientType === 'register_peers') {
      state.members
        .filter((m) => m.registers.some((r) => memberRegIds.has(r.registerId)))
        .forEach((t) => addRecipient(t, rule));
    }
  }

  return [...recipientMap.values()].map((item) => ({
    recipientId: item.member.id,
    recipientName: `${item.member.firstName} ${item.member.lastName}`,
    channels: [...item.channels],
    rules: [...item.ruleNames],
    actionLabel,
  }));
}

// ── AUTH-API ─────────────────────────────────────────────────────────────────
export async function getMe() {
  const state = await ensureState();
  if (!state.currentMemberId) return null;
  const me = state.members.find((m) => m.id === state.currentMemberId && m.isActive) || null;
  return me ? structuredClone(me) : null;
}

export async function requestLoginCode(email) {
  const state = await ensureState();
  const normalized = String(email || '').trim().toLowerCase();
  const member = state.members.find((m) => m.email.toLowerCase() === normalized && m.isActive);
  const code = String(Math.floor(100000 + Math.random() * 900000));

  _pendingLogin = {
    email: normalized,
    code,
    memberId: member ? member.id : null,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };

  // Im Demo-Modus zeigen wir den simulierten Code für die Vorschau zurück.
  return {
    ok: true,
    demoMatched: Boolean(member),
    demoCode: member ? code : null,
    demoMemberName: member ? `${member.firstName} ${member.lastName}` : null,
  };
}

export async function verifyLoginCode(email, code, rememberDevice = true) {
  const state = await ensureState();
  const normalized = String(email || '').trim().toLowerCase();
  const cleanCode = String(code || '').replace(/\s+/g, '');

  if (!_pendingLogin || _pendingLogin.email !== normalized || !_pendingLogin.memberId) {
    throw new Error('Code ungültig oder abgelaufen. Bitte fordere einen neuen Anmeldecode an.');
  }
  if (Date.now() > _pendingLogin.expiresAt) {
    throw new Error('Der Anmeldecode ist abgelaufen (15 Min.). Bitte neu anfordern.');
  }
  if (_pendingLogin.code !== cleanCode) {
    throw new Error('Der eingegebene 6-stellige Code stimmt nicht.');
  }

  state.currentMemberId = _pendingLogin.memberId;
  state.rememberDevice = Boolean(rememberDevice);
  _pendingLogin = null;
  persistState();
  return getMe();
}

export async function demoQuickLogin(role = 'member') {
  const state = await ensureState();
  const target = role === 'admin'
    ? state.members.find((m) => m.id === 'm2') || state.members.find((m) => m.role === 'admin')
    : state.members.find((m) => m.id === 'm1') || state.members.find((m) => m.role === 'member');
  if (!target) throw new Error('Kein Demo-Profil gefunden.');
  state.currentMemberId = target.id;
  persistState();
  return getMe();
}

export async function logout() {
  const state = await ensureState();
  state.currentMemberId = null;
  persistState();
}

export async function updateMyProfile(patch) {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  if (!me) throw new Error('Nicht angemeldet.');
  if (typeof patch.phone === 'string') me.phone = patch.phone.trim();
  if (typeof patch.whatsappOptIn === 'boolean') me.whatsappOptIn = patch.whatsappOptIn;
  if (typeof patch.pushEnabled === 'boolean') me.pushEnabled = patch.pushEnabled;
  persistState();
  return structuredClone(me);
}

export async function rotateIcsToken() {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  if (!me) throw new Error('Nicht angemeldet.');
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(12)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  me.icsToken = `tk-${me.id}-${rand}`;
  persistState();
  return me.icsToken;
}

// ── TERMINE & ABWESENHEITEN (MITGLIEDER) ─────────────────────────────────────
export async function getMemberEvents() {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  if (!me) throw new Error('Nicht angemeldet.');

  const isPrivileged = me.role === 'admin' || me.tags.includes('Dirigent');
  const todayIso = new Date().toISOString().slice(0, 10);

  return state.events
    .filter((ev) => ev.date >= todayIso)
    .map((ev) => {
    const evAbsences = state.absences.filter((a) => a.eventId === ev.id);
    const myAbsence = evAbsences.find((a) => a.memberId === me.id) || null;

    // Register-Transparenz: Mitglieder sehen, wer aus dem eigenen Register fehlt (Name + Status/Uhrzeit).
    // Gründe & Kommentare sehen nur Admins, Dirigent oder der jeweilige Registerführer.
    const registerAbsences = [];
    for (const abs of evAbsences) {
      if (abs.memberId === me.id) continue;
      const target = state.members.find((m) => m.id === abs.memberId);
      if (!target) continue;
      if (membersShareRegister(me, target)) {
        const canSeeDetails = isPrivileged || memberIsRegisterLeaderFor(me, target);
        registerAbsences.push({
          memberId: target.id,
          name: `${target.firstName} ${target.lastName}`,
          status: abs.status,
          timeNote: abs.timeNote || '',
          reason: canSeeDetails ? abs.reason : null,
          comment: canSeeDetails ? abs.comment : null,
        });
      }
    }

    return {
      ...structuredClone(ev),
      appliesToMe: memberAppliesToEvent(me, ev),
      myAbsence: myAbsence ? structuredClone(myAbsence) : null,
      registerAbsences,
      totalAbsencesCount: evAbsences.length,
    };
  });
}

export async function previewRecipientsForEvent(eventId) {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  const ev = state.events.find((e) => e.id === eventId);
  if (!me || !ev) return [];
  return computeNotificationsForAbsence(state, me, ev);
}

export async function saveAbsence({ eventId, status = 'absent', timeNote = '', reason = 'private', comment = '' }) {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  const ev = state.events.find((e) => e.id === eventId);
  if (!me || !ev) throw new Error('Termin oder Mitglied nicht gefunden.');

  const existing = state.absences.find((a) => a.eventId === eventId && a.memberId === me.id);
  const now = new Date().toISOString();
  let actionLabel = 'Abmeldung';

  if (existing) {
    existing.status = status;
    existing.timeNote = timeNote.trim();
    existing.reason = reason;
    existing.comment = comment.trim();
    existing.updatedAt = now;
    actionLabel = 'Abmeldung aktualisiert';
  } else {
    state.absences.push({
      id: `abs-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      eventId,
      memberId: me.id,
      status,
      timeNote: timeNote.trim(),
      reason,
      comment: comment.trim(),
      createdAt: now,
    });
  }

  const notifications = computeNotificationsForAbsence(state, me, ev, actionLabel);
  notifications.forEach((n) => {
    state.logs.unshift({
      id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      sentAt: now,
      actorName: `${me.firstName} ${me.lastName}`,
      eventTitle: ev.title,
      eventDate: ev.date,
      recipientName: n.recipientName,
      channels: n.channels,
      actionLabel,
    });
  });
  state.logs = state.logs.slice(0, 80);
  persistState();
  return { ok: true, notifications };
}

export async function saveAbsenceBatch({ eventIds, reason = 'vacation', comment = '' }) {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  if (!me) throw new Error('Nicht angemeldet.');

  const now = new Date().toISOString();
  const affectedEvents = [];
  const recipientSummary = new Map();

  for (const eventId of eventIds) {
    const ev = state.events.find((e) => e.id === eventId);
    if (!ev) continue;
    affectedEvents.push(ev);

    const existing = state.absences.find((a) => a.eventId === eventId && a.memberId === me.id);
    if (existing) {
      existing.status = 'absent';
      existing.timeNote = '';
      existing.reason = reason;
      existing.comment = comment.trim();
      existing.updatedAt = now;
    } else {
      state.absences.push({
        id: `abs-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        eventId,
        memberId: me.id,
        status: 'absent',
        timeNote: '',
        reason,
        comment: comment.trim(),
        createdAt: now,
      });
    }

    const notifs = computeNotificationsForAbsence(state, me, ev, 'Zeitraum-Abmeldung');
    notifs.forEach((n) => {
      if (!recipientSummary.has(n.recipientId)) {
        recipientSummary.set(n.recipientId, { ...n, channels: new Set(n.channels) });
      } else {
        n.channels.forEach((c) => recipientSummary.get(n.recipientId).channels.add(c));
      }
    });
  }

  const notifications = [...recipientSummary.values()].map((n) => ({
    ...n,
    channels: [...n.channels],
  }));

  if (affectedEvents.length > 0) {
    const rangeLabel = `${affectedEvents.length} Termine (${affectedEvents[0].date} – ${affectedEvents[affectedEvents.length - 1].date})`;
    notifications.forEach((n) => {
      state.logs.unshift({
        id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        sentAt: now,
        actorName: `${me.firstName} ${me.lastName}`,
        eventTitle: rangeLabel,
        eventDate: affectedEvents[0].date,
        recipientName: n.recipientName,
        channels: n.channels,
        actionLabel: 'Zeitraum-Abmeldung (gebündelt)',
      });
    });
    state.logs = state.logs.slice(0, 80);
  }

  persistState();
  return { ok: true, count: affectedEvents.length, notifications };
}

export async function cancelAbsence(eventId) {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  const ev = state.events.find((e) => e.id === eventId);
  if (!me) throw new Error('Nicht angemeldet.');

  const idx = state.absences.findIndex((a) => a.eventId === eventId && a.memberId === me.id);
  if (idx !== -1) {
    state.absences.splice(idx, 1);
    if (ev) {
      const now = new Date().toISOString();
      const notifications = computeNotificationsForAbsence(state, me, ev, 'Abmeldung storniert (wieder dabei)');
      notifications.forEach((n) => {
        state.logs.unshift({
          id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          sentAt: now,
          actorName: `${me.firstName} ${me.lastName}`,
          eventTitle: ev.title,
          eventDate: ev.date,
          recipientName: n.recipientName,
          channels: n.channels,
          actionLabel: 'Storniert (wieder dabei)',
        });
      });
      state.logs = state.logs.slice(0, 80);
    }
    persistState();
  }
  return { ok: true };
}

// ── ICS-GENERATOR (FÜR PERSÖNLICHES PROBENPLAN-ABO) ──────────────────────────
function icsEscape(str = '') {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsDateTime(dateStr, timeStr = '20:00') {
  const d = dateStr.replaceAll('-', '');
  const t = (timeStr || '20:00').replace(':', '') + '00';
  return `${d}T${t}`;
}

export async function generatePersonalIcs(scope = 'mine') {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  if (!me) throw new Error('Nicht angemeldet.');

  const todayIso = new Date().toISOString().slice(0, 10);
  const list = state.events.filter((ev) =>
    ev.date >= todayIso && !ev.isCancelled && (scope === 'all' || memberAppliesToEvent(me, ev))
  );
  const calName = scope === 'all'
    ? 'Trachtenkapelle Riezlern – Gesamter Probenplan'
    : `Trachtenkapelle Riezlern – Mein Plan (${me.registers.map((r) => getRegisterName(r.registerId)).join(', ')})`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Trachtenkapelle Riezlern//Mitgliederbereich//DE',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${icsEscape(calName)}`,
    'X-WR-TIMEZONE:Europe/Vienna',
  ];

  for (const ev of list) {
    const descParts = [];
    if (ev.meetingTime) descParts.push(`Treffpunkt: ${ev.meetingTime} Uhr`);
    if (ev.dressCode) descParts.push(`Kleidung/Tracht: ${ev.dressCode}`);
    if (ev.sheetMusic) descParts.push(`Noten/Mappen: ${ev.sheetMusic}`);
    if (ev.internalNotes) descParts.push(`Hinweis: ${ev.internalNotes}`);
    if (ev.publicDescription) descParts.push(ev.publicDescription);

    const startDt = toIcsDateTime(ev.date, ev.startTime);
    const endDt = toIcsDateTime(ev.date, ev.endTime || ev.startTime);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id}@trachtenkapelle-riezlern.at`);
    lines.push(`DTSTART;TZID=Europe/Vienna:${startDt}`);
    lines.push(`DTEND;TZID=Europe/Vienna:${endDt}`);
    lines.push(`SUMMARY:${icsEscape(`TK – ${ev.title}`)}`);
    if (ev.location) lines.push(`LOCATION:${icsEscape(ev.location)}`);
    if (descParts.length) lines.push(`DESCRIPTION:${icsEscape(descParts.join('\n'))}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

// ── ADMIN-API ────────────────────────────────────────────────────────────────
async function requireAdmin() {
  const state = await ensureState();
  const me = state.members.find((m) => m.id === state.currentMemberId);
  if (!me || me.role !== 'admin') throw new Error('Nur für Administratoren zugänglich.');
  return { state, me };
}

export async function getAdminOverview() {
  const { state } = await requireAdmin();
  return {
    members: structuredClone(state.members),
    events: structuredClone(state.events),
    absences: structuredClone(state.absences),
    attendance: structuredClone(state.attendance || []),
    attendanceMeta: structuredClone(state.attendanceMeta || {}),
    rules: structuredClone(state.rules),
    logs: structuredClone(state.logs),
    lastSheetSync: state.lastSheetSync,
  };
}

// Erstellt die vollständige Anwesenheitsliste für einen Termin:
// - Bereits gespeicherte Einträge behalten ihren Status.
// - Noch nicht erfasste Mitglieder werden intelligent vorbelegt:
//   Abmeldung 'absent' -> 'excused', 'partial' -> 'late', keine Abmeldung -> 'present'.
// - Markiert der Admin ein Mitglied ohne Abmeldung als nicht erschienen -> automatisch 'unexcused'.
export function buildEventAttendanceRows(data, eventId) {
  const ev = data.events.find((e) => e.id === eventId);
  if (!ev) return [];
  const evAbsences = data.absences.filter((a) => a.eventId === eventId);
  const evAtt = (data.attendance || []).filter((a) => a.eventId === eventId);
  const attByMember = new Map(evAtt.map((a) => [a.memberId, a]));
  const absByMember = new Map(evAbsences.map((a) => [a.memberId, a]));

  return data.members
    .filter((m) => m.isActive && memberAppliesToEvent(m, ev))
    .map((m) => {
      const absence = absByMember.get(m.id) || null;
      const saved = attByMember.get(m.id) || null;
      let status = saved?.status;
      if (!status) {
        if (absence?.status === 'absent') status = 'excused';
        else if (absence?.status === 'partial') status = 'late';
        else status = 'present';
      }
      return {
        member: m,
        absence,
        saved,
        status,
        note: saved?.note || '',
        hasPreAbsence: Boolean(absence),
        defaultMissingStatus: absence ? 'excused' : 'unexcused',
      };
    });
}

export async function adminSaveAttendance(eventId, entries) {
  const { state, me } = await requireAdmin();
  const ev = state.events.find((e) => e.id === eventId);
  if (!ev) throw new Error('Termin nicht gefunden.');

  const now = new Date().toISOString();
  const recorder = `${me.firstName} ${me.lastName}`;
  const evAbsences = new Map(
    state.absences.filter((a) => a.eventId === eventId).map((a) => [a.memberId, a])
  );

  state.attendance = (state.attendance || []).filter((a) => a.eventId !== eventId);

  for (const item of entries) {
    let status = item.status;
    // Sicherheitsregel: 'missing' ohne Abmeldung wird immer zu 'unexcused'
    if (status === 'missing') {
      status = evAbsences.has(item.memberId) ? 'excused' : 'unexcused';
    }
    if (!['present', 'late', 'excused', 'unexcused'].includes(status)) {
      status = 'present';
    }
    state.attendance.push({
      eventId,
      memberId: item.memberId,
      status,
      note: String(item.note || '').trim(),
      recordedAt: now,
      recordedBy: recorder,
    });
  }

  state.attendanceMeta = state.attendanceMeta || {};
  state.attendanceMeta[eventId] = { recordedAt: now, recordedBy: recorder };
  persistState();
  return { ok: true, recordedAt: now, recordedBy: recorder };
}

export async function adminClearAttendance(eventId) {
  const { state } = await requireAdmin();
  state.attendance = (state.attendance || []).filter((a) => a.eventId !== eventId);
  if (state.attendanceMeta) delete state.attendanceMeta[eventId];
  persistState();
  return { ok: true };
}

export function computeMemberAttendanceStats(data) {
  const recordedIds = new Set(Object.keys(data.attendanceMeta || {}));
  const attList = (data.attendance || []).filter((a) => recordedIds.has(a.eventId));

  return data.members
    .filter((m) => m.isActive)
    .map((m) => {
      const rows = attList.filter((a) => a.memberId === m.id);
      const present = rows.filter((r) => r.status === 'present').length;
      const late = rows.filter((r) => r.status === 'late').length;
      const excused = rows.filter((r) => r.status === 'excused').length;
      const unexcused = rows.filter((r) => r.status === 'unexcused').length;
      const total = rows.length;
      const attended = present + late;
      const rate = total > 0 ? Math.round((attended / total) * 100) : null;
      return { member: m, total, present, late, excused, unexcused, rate };
    })
    .sort((a, b) => (b.unexcused - a.unexcused) || `${a.member.lastName} ${a.member.firstName}`.localeCompare(`${b.member.lastName} ${b.member.firstName}`));
}

export async function adminSaveRule(rule) {
  const { state } = await requireAdmin();
  if (rule.id) {
    const idx = state.rules.findIndex((r) => r.id === rule.id);
    if (idx !== -1) state.rules[idx] = { ...state.rules[idx], ...rule };
  } else {
    state.rules.push({
      ...rule,
      id: `r-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
    });
  }
  persistState();
  return structuredClone(state.rules);
}

export async function adminDeleteRule(ruleId) {
  const { state } = await requireAdmin();
  state.rules = state.rules.filter((r) => r.id !== ruleId);
  persistState();
  return structuredClone(state.rules);
}

export async function adminSaveMember(member) {
  const { state } = await requireAdmin();
  if (member.id) {
    const idx = state.members.findIndex((m) => m.id === member.id);
    if (idx !== -1) {
      state.members[idx] = { ...state.members[idx], ...member };
    }
  } else {
    const id = `m-${Date.now()}`;
    state.members.push({
      id,
      firstName: member.firstName.trim(),
      lastName: member.lastName.trim(),
      email: member.email.trim().toLowerCase(),
      phone: (member.phone || '').trim(),
      whatsappOptIn: Boolean(member.whatsappOptIn),
      pushEnabled: false,
      role: ['admin', 'kapellmeister', 'leader', 'member'].includes(member.role) ? member.role : 'member',
      cloudAccess: Boolean(member.cloudAccess),
      registers: member.registers || [],
      tags: member.tags || [],
      icsToken: `demo-token-${id}`,
      isActive: true,
    });
  }
  persistState();
  return structuredClone(state.members);
}

export async function adminSaveEvent(evData) {
  const { state } = await requireAdmin();
  if (evData.id) {
    const idx = state.events.findIndex((e) => e.id === evData.id);
    if (idx !== -1) {
      const old = state.events[idx];
      const overrides = new Set(old.manualOverrides || []);
      if (old.source === 'google_sheet') {
        ['title', 'date', 'startTime', 'endTime', 'location'].forEach((k) => {
          if (evData[k] !== undefined && evData[k] !== old[k]) overrides.add(k);
        });
      }
      state.events[idx] = { ...old, ...evData, manualOverrides: [...overrides] };
    }
  } else {
    state.events.push({
      id: `manual-${Date.now()}`,
      source: 'manual',
      type: evData.type || 'probe',
      title: evData.title.trim(),
      category: evData.category || (evData.type === 'auftritt' ? 'Konzert' : 'Probe'),
      date: evData.date,
      startTime: evData.startTime || '20:00',
      endTime: evData.endTime || '22:00',
      location: evData.location || 'Walserhaus',
      publicDescription: evData.publicDescription || '',
      isPublic: Boolean(evData.isPublic),
      meetingTime: evData.meetingTime || '',
      dressCode: evData.dressCode || '',
      sheetMusic: evData.sheetMusic || '',
      internalNotes: evData.internalNotes || '',
      targetAllRegisters: Boolean(evData.targetAllRegisters),
      targetRegisterIds: evData.targetAllRegisters ? [] : (evData.targetRegisterIds || []),
      isCancelled: Boolean(evData.isCancelled),
      manualOverrides: [],
    });
  }
  state.events.sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  persistState();
  return structuredClone(state.events);
}

export async function adminDeleteEvent(eventId) {
  const { state } = await requireAdmin();
  state.events = state.events.filter((e) => e.id !== eventId);
  state.absences = state.absences.filter((a) => a.eventId !== eventId);
  persistState();
  return structuredClone(state.events);
}

export async function adminSyncGoogleSheet() {
  const { state } = await requireAdmin();
  const fresh = await loadEventsFromCsv();
  let added = 0;
  let updated = 0;

  const existingById = new Map(state.events.map((e) => [e.id, e]));
  for (const item of fresh) {
    const old = existingById.get(item.id);
    if (!old) {
      state.events.push(item);
      added++;
    } else if (old.source === 'google_sheet') {
      const overrides = new Set(old.manualOverrides || []);
      ['title', 'date', 'startTime', 'endTime', 'location', 'publicDescription', 'isPublic'].forEach((k) => {
        if (!overrides.has(k)) old[k] = item[k];
      });
      updated++;
    }
  }
  state.events.sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  state.lastSheetSync = new Date().toISOString();
  persistState();
  return { added, updated, total: state.events.length, lastSheetSync: state.lastSheetSync };
}

export async function adminExportAbsencesCsv() {
  const { state } = await requireAdmin();
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [[
    'Datum',
    'Uhrzeit',
    'Termin',
    'Typ',
    'Mitglied',
    'Register',
    'Vorab abgemeldet',
    'Tatsächlicher Status',
    'Hinweis Zeit',
    'Grund (Abmeldung)',
    'Kommentar / Notiz',
  ]];

  // Alle Termine mit entweder erfasster Anwesenheit oder Abmeldungen exportieren
  const relevantEventIds = new Set([
    ...Object.keys(state.attendanceMeta || {}),
    ...state.absences.map((a) => a.eventId),
  ]);

  const sortedEvents = state.events.filter((e) => relevantEventIds.has(e.id));
  for (const ev of sortedEvents) {
    const isRecorded = Boolean(state.attendanceMeta?.[ev.id]);
    const evAbsMap = new Map(state.absences.filter((a) => a.eventId === ev.id).map((a) => [a.memberId, a]));
    const evAttMap = new Map((state.attendance || []).filter((a) => a.eventId === ev.id).map((a) => [a.memberId, a]));

    const memberIds = isRecorded
      ? [...new Set([...evAttMap.keys(), ...evAbsMap.keys()])]
      : [...evAbsMap.keys()];

    for (const memberId of memberIds) {
      const m = state.members.find((x) => x.id === memberId);
      if (!m) continue;
      const abs = evAbsMap.get(memberId);
      const att = evAttMap.get(memberId);
      const statusText = att
        ? getAttendanceStatusLabel(att.status)
        : abs?.status === 'partial'
          ? 'Vorab: Komme später / gehe früher'
          : 'Vorab: Abgemeldet';

      rows.push([
        ev.date,
        ev.startTime,
        ev.title,
        ev.type,
        `${m.firstName} ${m.lastName}`,
        m.registers.map((r) => getRegisterName(r.registerId)).join(' / '),
        abs ? 'Ja' : 'Nein',
        statusText,
        abs?.timeNote || '',
        abs ? getReasonLabel(abs.reason) : '',
        [abs?.comment, att?.note].filter(Boolean).join(' | '),
      ]);
    }
  }
  return '\uFEFF' + rows.map((r) => r.map(esc).join(';')).join('\r\n');
}

export async function adminExportMemberStatsCsv() {
  const { state } = await requireAdmin();
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const stats = computeMemberAttendanceStats(state);
  const rows = [['Mitglied', 'Register', 'Erfasste Termine', 'Anwesend', 'Teilweise', 'Entschuldigt', 'Unentschuldigt', 'Quote (%)']];
  for (const s of stats) {
    rows.push([
      `${s.member.firstName} ${s.member.lastName}`,
      s.member.registers.map((r) => getRegisterName(r.registerId)).join(' / '),
      s.total,
      s.present,
      s.late,
      s.excused,
      s.unexcused,
      s.rate === null ? '–' : `${s.rate}%`,
    ]);
  }
  return '\uFEFF' + rows.map((r) => r.map(esc).join(';')).join('\r\n');
}
