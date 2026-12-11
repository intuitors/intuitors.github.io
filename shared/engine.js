const TRACK = window.TRACK_CONFIG || {
  id: 'default',
  legacyPrefix: '',
  title: 'Study route',
  subtitle: 'Guided learning path.',
  defaultStartDate: '2026-12-08',
  defaultExamDate: '2027-01-09',
  passScore: 750,
  maxScore: 1000,
  examMinutes: 180,
  newBadgeLabel: 'new',
  newTopicIds: [],
  domainNames: ['Milestones', 'Domain 1', 'Domain 2', 'Domain 3', 'Domain 4', 'Domain 5'],
  domainWeights: [0, 20, 20, 20, 20, 20],
  quotes: ['Steady daily progress wins.'],
  coachSystemPrompt: 'You are an expert technical architect coach. Spell out abbreviations before using them.',
  disclaimer: 'Practice questions are original scenarios for study purposes.',
  mapDayMeta: (item, idx) => ({ ...item, num: idx + 1, d: 1, topicId: null })
};

const { roadmap, domains, drStrategies, glossary } = window.SAP_DATA;
const questions = window.SAP_QUESTIONS || [];
const studyMaterial = window.SAP_STUDY_MATERIAL || {};
const plainWords = window.SAP_PLAIN_WORDS || {};
const flashcards = window.SAP_FLASHCARDS || [];

const DOMAIN_NAMES = TRACK.domainNames;
const DOMAIN_WEIGHTS = TRACK.domainWeights;
const NEW_TOPIC_IDS = new Set(TRACK.newTopicIds || []);
const COACH_QUOTES = TRACK.quotes;

const tKey = k => `intuitors:${TRACK.id}:${k}`;
const gKey = k => `intuitors:global:${k}`;

// Auto-migrate legacy single-track localStorage keys if present
(function migrateLegacyKeys() {
  if (!TRACK.legacyPrefix) return;
  const legacyMap = {
    roadmap: TRACK.legacyPrefix + 'roadmap',
    act: TRACK.legacyPrefix + 'act',
    mins: TRACK.legacyPrefix + 'mins',
    answers: TRACK.legacyPrefix + 'answers',
    flagged: TRACK.legacyPrefix + 'flagged',
    studied: TRACK.legacyPrefix + 'studied',
    bookmarks: TRACK.legacyPrefix + 'bookmarks',
    notes: TRACK.legacyPrefix + 'notes',
    fc: TRACK.legacyPrefix + 'fc',
    history: TRACK.legacyPrefix + 'history',
    exam_date: TRACK.legacyPrefix + 'exam_date',
    start: TRACK.legacyPrefix + 'start'
  };
  Object.entries(legacyMap).forEach(([nk, ok]) => {
    if (localStorage.getItem(tKey(nk)) === null && localStorage.getItem(ok) !== null) {
      localStorage.setItem(tKey(nk), localStorage.getItem(ok));
    }
  });
  [['theme', 'theme'], ['gemini_key', 'gemini_key'], ['gemini_model', 'gemini_model']].forEach(([nk, ok]) => {
    const oldK = TRACK.legacyPrefix + ok;
    if (localStorage.getItem(gKey(nk)) === null && localStorage.getItem(oldK) !== null) {
      localStorage.setItem(gKey(nk), localStorage.getItem(oldK));
    }
  });
})();

const DAY_META = roadmap.map((item, idx) => TRACK.mapDayMeta(item, idx));

const LINE_COLOR = DAY_META.map((m, i) => {
  if (m.d) return m.d;
  if (i === 0 || i >= DAY_META.length - 8) return 0;
  for (let j = i - 1; j >= 0; j--) if (DAY_META[j].d) return DAY_META[j].d;
  return 0;
});

function loadJson(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

let state = {
  tab: 'today',
  selectedDay: 0,
  guideTopicId: (studyMaterial[1] && studyMaterial[1][0]?.id) || 'd1_t1',
  activeNodeId: null,
  drIdx: 1,
  fcDomain: 'all',
  fcFilter: 'all',
  fcIdx: 0,
  fcFlipped: false,
  examMode: 'coach',
  examView: 'single',
  examDomain: 'all',
  examStatusFilter: 'all',
  currentIdx: 0,
  examSubmitted: false,
  timerSec: (TRACK.examMinutes || 180) * 60,
  timerHandle: null,
  startDate: localStorage.getItem(tKey('start')) || TRACK.defaultStartDate,
  examDate: localStorage.getItem(tKey('exam_date')) || TRACK.defaultExamDate,
  completedDays: loadJson(tKey('roadmap'), {}),
  actDates: loadJson(tKey('act'), []),
  mins: loadJson(tKey('mins'), {}),
  answers: loadJson(tKey('answers'), {}),
  flagged: loadJson(tKey('flagged'), {}),
  studiedTopics: loadJson(tKey('studied'), {}),
  bookmarks: loadJson(tKey('bookmarks'), {}),
  notes: loadJson(tKey('notes'), {}),
  fcStatus: loadJson(tKey('fc'), {}),
  mockHistory: loadJson(tKey('history'), []),
  theme: localStorage.getItem(gKey('theme')) || 'dark',
  geminiKey: localStorage.getItem(gKey('gemini_key')) || '',
  geminiModel: localStorage.getItem(gKey('gemini_model')) || 'gemini-3.8-flash',
  coachLog: [],
  coachCtx: ''
};

// ===================== UTILITIES & ABBREVIATION AUTO-LINKING =====================
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const todayYmd = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const parseYmd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const diffDays = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);
const fmtDate = s => parseYmd(s).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

const GLOSS_MAP = Object.fromEntries(glossary.map(([a, f, d]) => [a, { full: f, desc: d }]));
const GKEYS = Object.keys(GLOSS_MAP).sort((a, b) => b.length - a.length);
const GRX = new RegExp('(?<![\\w])(' + GKEYS.map(k => k.replace(/[-.]/g, '\\$&')).join('|') + ')(s?)(?!\\w)', 'g');

function axHtml(html) {
  const parts = String(html || '').split(/(<[^>]+>)/g);
  let inCode = false;
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      if (/^<code\b/i.test(part)) inCode = true;
      if (/^<\/code>/i.test(part)) inCode = false;
      return part;
    }
    if (inCode) return part;
    return part.replace(GRX, (m, k, pl) => {
      const g = GLOSS_MAP[k];
      if (!g) return m;
      return `<abbr title="${esc(g.full + ' — ' + g.desc)}">${k}</abbr>${pl}`;
    });
  }).join('');
}

function fmt(str) {
  const withCode = String(str || '').replace(/`([^`\n]+)`/g, (_, c) => `<code>${esc(c)}</code>`);
  return axHtml(withCode);
}

function termsOf(texts) {
  const seen = [];
  for (const t of texts) {
    String(t ?? '').replace(GRX, (m, k) => {
      if (!seen.includes(k)) seen.push(k);
      return m;
    });
  }
  return seen;
}

function termsBox(texts, label = 'Terms on this page') {
  const ks = termsOf(texts);
  if (!ks.length) return '';
  return `
    <details class="terms">
      <summary>${esc(label)} <span class="small">· ${ks.length} (hover or tap underlined terms anywhere)</span></summary>
      <dl>${ks.map(k => `<div><dt>${esc(k)}</dt><dd>${esc(GLOSS_MAP[k].full)}</dd></div>`).join('')}</dl>
    </details>
  `;
}

function getAllTopics() {
  return Object.entries(studyMaterial).flatMap(([dom, list]) => list.map(t => ({ ...t, domain: Number(dom) })));
}

function getTopicById(id) {
  return getAllTopics().find(t => t.id === id) || getAllTopics()[0];
}

function isAnswered(q) { return (state.answers[q.id] || []).length > 0; }
function isCorrect(q) {
  const picked = (state.answers[q.id] || []).slice().sort().join(',');
  const right = q.correct.slice().sort().join(',');
  return picked.length > 0 && picked === right;
}

function markActivity() {
  const t = todayYmd();
  if (!state.actDates.includes(t)) {
    state.actDates.push(t);
    state.actDates = state.actDates.slice(-400);
    localStorage.setItem(tKey('act'), JSON.stringify(state.actDates));
  }
}

function calcStreak() {
  const set = new Set(state.actDates);
  const d = parseYmd(todayYmd());
  const ymd = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  if (!set.has(ymd(d))) d.setDate(d.getDate() - 1);
  let count = 0;
  while (set.has(ymd(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

function curDayNum() {
  for (let i = 0; i < DAY_META.length; i++) {
    if (!state.completedDays[DAY_META[i].id]) return i + 1;
  }
  return DAY_META.length;
}

function scheduledDayNum() {
  const span = Math.max(1, diffDays(state.startDate, state.examDate));
  const elapsed = Math.max(0, diffDays(state.startDate, todayYmd()));
  return Math.min(DAY_META.length, Math.max(1, 1 + Math.floor((elapsed * (DAY_META.length - 1)) / span)));
}

// ===================== THEME, FILTER HYDRATION & NAVIGATION =====================
function initTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = state.theme === 'dark' ? 'Light mode' : 'Dark mode';
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(gKey('theme'), state.theme);
  initTheme();
}

function hydrateSelectors() {
  const fcDom = document.getElementById('fc-domain');
  if (fcDom) {
    fcDom.innerHTML = `<option value="all">All 5 Domains (${flashcards.length} Cards)</option>` +
      [1, 2, 3, 4, 5].map(d => {
        const cnt = flashcards.filter(c => c.domain === d).length;
        return `<option value="${d}">Domain ${d}: ${esc(DOMAIN_NAMES[d])} (${cnt})</option>`;
      }).join('');
  }
  const exDom = document.getElementById('exam-domain');
  if (exDom) {
    exDom.innerHTML = `<option value="all">All 5 Domains (${questions.length} Questions)</option>` +
      [1, 2, 3, 4, 5].map(d => {
        const cnt = questions.filter(q => q.domain === d).length;
        return `<option value="${d}">Domain ${d}: ${esc(DOMAIN_NAMES[d])} (${cnt})</option>`;
      }).join('');
  }
}

function switchTab(tab) {
  state.tab = tab;
  ['today', 'guide', 'flashcards', 'exam', 'coach', 'glossary'].forEach(t => {
    document.getElementById('panel-' + t).classList.toggle('hidden', t !== tab);
    const b = document.getElementById('tab-' + t);
    if (b) b.setAttribute('aria-selected', t === tab ? 'true' : 'false');
  });
  if (tab === 'today') renderToday();
  if (tab === 'guide') renderGuide();
  if (tab === 'flashcards') renderFlashcards();
  if (tab === 'exam') renderExam();
  if (tab === 'coach') renderCoach();
  if (tab === 'glossary') renderGlossary();
}

function updateScheduleDates() {
  const val = document.getElementById('exam-date').value;
  if (!val) return;
  if (diffDays(state.startDate, val) < 7) {
    alert('Exam date should be at least 7 days after start date (' + state.startDate + ').');
    document.getElementById('exam-date').value = state.examDate;
    return;
  }
  state.examDate = val;
  localStorage.setItem(tKey('exam_date'), val);
  renderTop();
  renderToday();
}

// ===================== HERO & METRO ROUTE MAP =====================
function renderTop() {
  const t = todayYmd();
  const cur = curDayNum();
  const left = Math.max(0, diffDays(t, state.examDate));
  const sched = scheduledDayNum();
  const gap = sched - cur;
  const doneN = DAY_META.filter(m => state.completedDays[m.id]).length;
  const answeredN = questions.filter(isAnswered).length;
  const correctN = questions.filter(isCorrect).length;
  const acc = answeredN ? Math.round((correctN / answeredN) * 100) + '%' : '–';

  document.getElementById('hero-figs').innerHTML = [
    [left, left === 1 ? 'day to exam' : 'days to exam'],
    [calcStreak(), 'day streak'],
    [`${doneN}/${DAY_META.length}`, 'days done'],
    [acc, 'exam accuracy']
  ].map(([v, l]) => `<div class="fg"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');

  const activeDay = state.selectedDay || cur;
  document.getElementById('hero-sub').innerHTML = `Day <b>${activeDay}</b> of ${DAY_META.length}: <b>${esc(DAY_META[activeDay - 1].title)}</b> · Exam ${esc(fmtDate(state.examDate))}.`;

  const pill = document.getElementById('pace-pill');
  pill.className = 'pill ' + (gap > 1 ? 'warn' : 'good');
  pill.textContent = doneN === DAY_META.length
    ? 'Route complete'
    : gap > 0
      ? `${gap} ${gap === 1 ? 'day' : 'days'} behind schedule`
      : gap < 0
        ? `${-gap} ${-gap === 1 ? 'day' : 'days'} ahead of schedule`
        : 'On schedule';

  document.getElementById('exam-date').value = state.examDate;
  document.getElementById('metro-legend').innerHTML = [1, 2, 3, 4, 5, 0].map(g =>
    `<span><i style="background:var(--d${g})"></i>${esc(DOMAIN_NAMES[g])}${DOMAIN_WEIGHTS[g] ? ` ${DOMAIN_WEIGHTS[g]}%` : ''}</span>`
  ).join('');

  drawMetroMap();
}

function drawMetroMap() {
  const svg = document.getElementById('metro-map');
  if (!svg) return;
  const W = svg.clientWidth || 900;
  const H = svg.clientHeight || 320;
  const xl = W < 520 ? 40 : 56;
  const xr = W < 520 ? 26 : 40;
  const top = 24;
  const rows = Math.ceil(DAY_META.length / 7);
  const gapY = (H - 58) / Math.max(1, rows - 1);
  const stepX = (W - xl - xr) / 6;
  const cur = curDayNum();
  const activeSel = state.selectedDay || cur;

  const pos = n => {
    const i = n - 1;
    const r = Math.floor(i / 7);
    const c = i % 7;
    const cc = r % 2 ? 6 - c : c;
    return [xl + cc * stepX, top + r * gapY, r];
  };

  let lab = '';
  for (let r = 0; r < rows; r++) {
    lab += `<text x="2" y="${top + r * gapY + 5}" font-size="13" font-weight="600" style="fill:var(--mute)">Wk ${r + 1}</text>`;
  }

  let line = '';
  for (let n = 2; n <= DAY_META.length; n++) {
    const [x0, y0, r0] = pos(n - 1);
    const [x1, y1] = pos(n);
    const col = `var(--d${LINE_COLOR[n - 1]})`;
    const done = state.completedDays[DAY_META[n - 2].id] && state.completedDays[DAY_META[n - 1].id];
    const d = (y0 === y1)
      ? `M${x0} ${y0}L${x1} ${y1}`
      : `M${x0} ${y0}A${gapY / 2} ${gapY / 2} 0 0 ${r0 % 2 ? 0 : 1} ${x1} ${y1}`;
    line += `<path d="${d}" fill="none" stroke-linecap="round" stroke-width="${done ? 8 : 6}" style="stroke:${col};opacity:${done ? 1 : 0.3}" />`;
  }

  let st = '';
  for (let n = 1; n <= DAY_META.length; n++) {
    const [x, y] = pos(n);
    const m = DAY_META[n - 1];
    const g = LINE_COLOR[n - 1];
    const col = `var(--d${g})`;
    const isD = !!state.completedDays[m.id];
    const isC = n === cur && !isD;
    const isMilestone = m.d === 0;

    let shape = '';
    if (isC) shape += `<circle class="pulse" cx="${x}" cy="${y}" r="12" style="fill:${col}" />`;
    if (isMilestone) {
      shape += `<rect x="${x - 11}" y="${y - 8}" width="22" height="16" rx="8" style="fill:${isD ? 'var(--ink)' : 'var(--bg)'};stroke:var(--ink)" stroke-width="3" />`;
    } else {
      shape += `<circle cx="${x}" cy="${y}" r="${isC ? 11 : 8}" style="fill:${isD ? col : 'var(--bg)'};stroke:${col};opacity:${isD || isC ? 1 : 0.8}" stroke-width="${isC ? 4 : 3}" />`;
    }
    if (isC) shape += `<circle cx="${x}" cy="${y}" r="4" style="fill:var(--ink)" />`;
    if (n === activeSel && !isC) shape += `<circle cx="${x}" cy="${y}" r="15" fill="none" style="stroke:var(--ink)" stroke-width="1.5" stroke-dasharray="3 3" />`;

    const txt = n === DAY_META.length ? 'Exam' : String(n);
    st += `<g class="st" tabindex="0" role="button" onclick="selectDay(${n})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectDay(${n});}" aria-label="Day ${n}: ${esc(m.title)}${isD ? ', done' : ''}">
      <title>Day ${n} (${esc(m.date)}): ${esc(m.title)}</title>
      <circle class="hit" cx="${x}" cy="${y}" r="18" fill="transparent" />
      ${shape}
      <text x="${x}" y="${y + 27}" text-anchor="middle" font-size="12.5" font-weight="${isC || n === DAY_META.length ? 800 : 500}" style="fill:${isC || n === DAY_META.length ? 'var(--ink)' : 'var(--mute)'}">${txt}</text>
    </g>`;
  }

  svg.innerHTML = lab + line + st;
}

if (window.ResizeObserver && document.getElementById('metro-map')) {
  const ro = new ResizeObserver(drawMetroMap);
  ro.observe(document.getElementById('metro-map'));
}

function selectDay(n) {
  state.selectedDay = n;
  renderTop();
  if (state.tab !== 'today') switchTab('today');
  else renderToday();
}

// ===================== GLOBAL SEARCH =====================
function runGlobalSearch() {
  const q = (document.getElementById('global-search')?.value || '').trim().toLowerCase();
  const resEl = document.getElementById('global-search-results');
  if (!q || q.length < 2) {
    resEl.classList.add('hidden');
    resEl.innerHTML = '';
    return;
  }

  const hits = [];
  getAllTopics().forEach(t => {
    if ((t.title + ' ' + t.summary + ' ' + t.explanation).toLowerCase().includes(q)) {
      hits.push({ type: `Topic (D${t.domain})`, title: t.title, action: `openTopicHit('${t.id}')` });
    }
  });
  flashcards.forEach(c => {
    if ((c.front + ' ' + c.back).toLowerCase().includes(q)) {
      hits.push({ type: `Flashcard (D${c.domain})`, title: c.front, action: `openFlashcardHit('${c.id}')` });
    }
  });
  questions.forEach((qu, idx) => {
    if ((qu.stem + ' ' + qu.explanation).toLowerCase().includes(q)) {
      hits.push({ type: `Question #${idx + 1} (D${qu.domain})`, title: qu.stem.slice(0, 110) + '...', action: `openQuestionHit('${qu.id}')` });
    }
  });
  glossary.forEach(([abbr, full, desc]) => {
    if ((abbr + ' ' + full + ' ' + desc).toLowerCase().includes(q)) {
      hits.push({ type: 'Glossary', title: `${abbr} — ${full}`, action: `openGlossaryHit('${abbr}')` });
    }
  });

  resEl.classList.remove('hidden');
  if (!hits.length) {
    resEl.innerHTML = `<div class="small" style="padding:8px;">No matches found for "${esc(q)}".</div>`;
    return;
  }
  resEl.innerHTML = hits.slice(0, 15).map(h => `
    <button onclick="${h.action}" class="opt" style="margin-bottom:0;justify-content:space-between;">
      <span><strong style="color:var(--d2)">[${esc(h.type)}]</strong> ${esc(h.title)}</span>
      <span class="small">Open →</span>
    </button>
  `).join('');
}

function openTopicHit(topicId) {
  state.guideTopicId = topicId;
  document.getElementById('global-search-results').classList.add('hidden');
  switchTab('guide');
}

function openFlashcardHit(id) {
  state.fcDomain = 'all';
  state.fcFilter = 'all';
  const idx = flashcards.findIndex(c => c.id === id);
  state.fcIdx = idx >= 0 ? idx : 0;
  state.fcFlipped = false;
  document.getElementById('global-search-results').classList.add('hidden');
  switchTab('flashcards');
}

function openQuestionHit(id) {
  state.examDomain = 'all';
  state.examStatusFilter = 'all';
  state.examView = 'single';
  document.getElementById('exam-domain').value = 'all';
  document.getElementById('exam-status').value = 'all';
  document.getElementById('exam-view').value = 'single';
  const idx = questions.findIndex(q => q.id === id);
  state.currentIdx = idx >= 0 ? idx : 0;
  document.getElementById('global-search-results').classList.add('hidden');
  switchTab('exam');
}

function openGlossaryHit(abbr) {
  document.getElementById('global-search-results').classList.add('hidden');
  switchTab('glossary');
  const inp = document.getElementById('glossary-search');
  if (inp) { inp.value = abbr; renderGlossary(); }
}

// ===================== TAB 1: TODAY =====================
function toggleDayDone(dayId) {
  state.completedDays[dayId] = !state.completedDays[dayId];
  localStorage.setItem(tKey('roadmap'), JSON.stringify(state.completedDays));
  markActivity();
  renderTop();
  renderToday();
}

function saveTodayMins(val) {
  const t = todayYmd();
  state.mins[t] = Math.max(0, Number(val) || 0);
  localStorage.setItem(tKey('mins'), JSON.stringify(state.mins));
  markActivity();
  renderTop();
}

function quickCheckQuestions(dayMeta) {
  const pool = dayMeta.d ? questions.filter(q => q.domain === dayMeta.d) : questions;
  return pool.slice(0, 3);
}

function renderToday() {
  const n = state.selectedDay || curDayNum();
  const m = DAY_META[n - 1];
  const g = LINE_COLOR[n - 1];
  const isDone = !!state.completedDays[m.id];
  const topic = m.topicId ? getTopicById(m.topicId) : null;
  const plain = topic ? plainWords[topic.id] : '';
  const quickQs = quickCheckQuestions(m);
  const t = todayYmd();
  const minsVal = state.mins[t] || '';
  const quote = COACH_QUOTES[n % COACH_QUOTES.length];

  const topics = getAllTopics();
  const studiedCount = topics.filter(x => state.studiedTopics[x.id]).length;
  const knownCards = flashcards.filter(c => state.fcStatus[c.id] === 'know').length;

  const domainStats = [1, 2, 3, 4, 5].map(d => {
    const qs = questions.filter(q => q.domain === d);
    const cor = qs.filter(isCorrect).length;
    return { d, pct: qs.length ? Math.round((cor / qs.length) * 100) : 0 };
  });
  const weakest = domainStats.slice().sort((a, b) => a.pct - b.pct)[0];

  const termsList = [m.title, m.focus, topic ? topic.summary : '', plain, topic ? topic.trap : ''];

  document.getElementById('panel-today').innerHTML = `
    <div class="two">
      <div>
        <div class="meta">
          <span class="chip"><i style="background:var(--d${g})"></i>${esc(DOMAIN_NAMES[g])}</span>
          <span>Day ${n} · ${esc(m.date)} · Week ${Math.ceil(n / 7)}</span>
          ${topic && NEW_TOPIC_IDS.has(topic.id) ? `<span class="newb">${esc(TRACK.newBadgeLabel)}</span>` : ''}
        </div>
        <h2>${esc(m.title)}</h2>
        <p class="gsum" style="--c:var(--d${g})">${fmt(m.focus)}</p>
        ${termsBox(termsList)}

        ${plain ? `
          <div class="plain">
            <h4>In plain words</h4>
            <p>${fmt(plain)}</p>
          </div>
        ` : ''}

        ${topic ? `
          <div class="trap">
            <b>Exam trap to watch for</b>
            ${fmt(topic.trap)}
          </div>
          <div style="margin-top: 16px;" class="row">
            <button onclick="openTopicHit('${topic.id}')" class="btn sm">Open full study notes &amp; diagram</button>
            <button onclick="switchTab('flashcards')" class="btn ghost sm">Practice flashcards</button>
          </div>
        ` : `
          <div style="margin-top: 18px;" class="row">
            <button onclick="switchTab('exam')" class="btn sm">Open ${questions.length}-question exam simulator</button>
            <button onclick="switchTab('coach')" class="btn ghost sm">View domain readiness</button>
          </div>
        `}

        <div style="margin-top: 30px;">
          <h3 style="margin-bottom: 12px;">Quick check (${quickQs.length} questions)</h3>
          ${quickQs.map((q, idx) => renderQuestionCard(q, idx + 1, quickQs.length, 'coach')).join('')}
        </div>

        <div class="row" style="margin-top: 22px;">
          <label class="inl" for="today-mins">Minutes studied today <input type="number" id="today-mins" min="0" max="900" step="5" style="width: 6.5em;" value="${esc(minsVal)}" onchange="saveTodayMins(this.value)" /></label>
          <button onclick="toggleDayDone('${m.id}')" class="btn ${isDone ? 'ghost' : ''}">${isDone ? `Mark day ${n} not done` : `Mark day ${n} done`}</button>
        </div>

        <div class="row" style="margin-top: 14px;">
          <button class="btn ghost sm" onclick="selectDay(${n - 1})" ${n <= 1 ? 'disabled' : ''}>← Previous day</button>
          <button class="btn ghost sm" onclick="selectDay(${n + 1})" ${n >= DAY_META.length ? 'disabled' : ''}>Next day →</button>
          ${n !== curDayNum() ? `<button class="link" onclick="selectDay(${curDayNum()})">Back to current day (${curDayNum()})</button>` : ''}
        </div>
      </div>

      <aside class="stack">
        <div class="coach">
          <div class="small" style="font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">Coach's note</div>
          <p class="note">${esc(quote)}</p>
          <div class="small">Weakest area right now: <strong>Domain ${weakest.d} (${DOMAIN_NAMES[weakest.d]})</strong> at ${weakest.pct}%.</div>
          <div class="row" style="margin-top: 12px;">
            <button onclick="openTopicHit('d${weakest.d}_t1')" class="btn sm">Study Domain ${weakest.d}</button>
            <button onclick="openCoachDrawer('Today Day ${n}: ${m.title}')" class="btn ghost sm">Ask about this topic</button>
          </div>
        </div>

        <div class="coach">
          <div class="small" style="font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">Workspace snapshot</div>
          <div style="margin-top: 10px;" class="stack">
            <div class="between"><span class="small">Deep topics studied</span><strong>${studiedCount} / ${topics.length}</strong></div>
            <div class="between"><span class="small">Flashcards mastered</span><strong>${knownCards} / ${flashcards.length}</strong></div>
            <div class="between"><span class="small">Exam bank answered</span><strong>${questions.filter(isAnswered).length} / ${questions.length}</strong></div>
          </div>
        </div>
      </aside>
    </div>
  `;
}

// ===================== TAB 2: STICKY STUDY GUIDE + IN PLAIN WORDS + SVG LAB =====================
function selectGuideTopic(id) {
  state.guideTopicId = id;
  state.activeNodeId = null;
  renderGuide();
}

function selectNode(id) { state.activeNodeId = id; renderGuide(); }
function updateDR(val) { state.drIdx = Number(val); renderGuide(); }

function toggleStudied(id) {
  state.studiedTopics[id] = !state.studiedTopics[id];
  localStorage.setItem(tKey('studied'), JSON.stringify(state.studiedTopics));
  markActivity();
  renderGuide();
}

function toggleBookmark(id) {
  state.bookmarks[id] = !state.bookmarks[id];
  localStorage.setItem(tKey('bookmarks'), JSON.stringify(state.bookmarks));
  if (state.tab === 'guide') renderGuide();
  if (state.tab === 'exam') renderExam();
}

function saveTopicNote(id, val) {
  state.notes[id] = val;
  localStorage.setItem(tKey('notes'), JSON.stringify(state.notes));
}

function renderSvgBlock(d, domNum) {
  if (!d || !d.nodes || !d.nodes.length) return '';
  if (!state.activeNodeId || !d.nodes.some(n => n.id === state.activeNodeId)) {
    state.activeNodeId = d.nodes[0].id;
  }
  const sel = d.nodes.find(n => n.id === state.activeNodeId) || d.nodes[0];
  const arrows = d.arrows.map(p => `<path d="${p}" stroke="var(--mute)" stroke-width="1.8" fill="none" marker-end="url(#arr-${domNum})" />`).join('');
  const nodes = d.nodes.map(n => {
    const active = n.id === state.activeNodeId;
    return `
      <g class="svg-node" onclick="selectNode('${n.id}')">
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="${active ? `color-mix(in srgb, var(--d${domNum}) 14%, var(--bg))` : 'var(--bg)'}" stroke="${active ? `var(--d${domNum})` : 'var(--ink)'}" stroke-width="${active ? 2.5 : 1.5}" />
        <text x="${n.x + n.w / 2}" y="${n.y + 28}" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">${esc(n.label)}</text>
        <text x="${n.x + n.w / 2}" y="${n.y + 47}" text-anchor="middle" fill="var(--mute)" font-size="12">${esc(n.sub)}</text>
      </g>
    `;
  }).join('');

  return `
    <figure class="gfig" style="--c:var(--d${domNum})">
      <div class="inspector-grid">
        <div class="gscroll">
          <div class="between" style="margin-bottom: 10px;">
            <strong class="small">${esc(d.isDRSimulator ? 'Multi-Region Resilience & Migration Flow' : d.diagramTitle)}</strong>
            <span class="small" style="color:var(--d${domNum});font-weight:600;">Click a node to inspect</span>
          </div>
          <svg viewBox="0 0 550 265" style="width:100%;min-width:460px;height:auto;">
            <defs>
              <marker id="arr-${domNum}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--mute)" />
              </marker>
            </defs>
            ${arrows}${nodes}
          </svg>
        </div>
        <div>
          <div class="small" style="color:var(--d${domNum});font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">Architecture inspector</div>
          <h4 style="margin:6px 0 8px;font-size:16px;">${esc(sel.detailTitle)}</h4>
          <p style="font-size:14.5px;line-height:1.55;">${fmt(sel.detailBody)}</p>
          <div class="trap" style="margin-top:12px;">
            <b>Exam trap</b>
            ${fmt(sel.trap)}
          </div>
        </div>
      </div>
    </figure>
  `;
}

function renderGuide() {
  const allTopics = getAllTopics();
  const topic = getTopicById(state.guideTopicId);
  const domNum = topic.domain;
  const d = domains[domNum];
  const plain = plainWords[topic.id] || '';
  const isStudied = !!state.studiedTopics[topic.id];
  const isSaved = !!state.bookmarks[topic.id];
  const noteVal = state.notes[topic.id] || '';
  const idx = allTopics.findIndex(t => t.id === topic.id);
  const prevT = idx > 0 ? allTopics[idx - 1] : null;
  const nextT = idx < allTopics.length - 1 ? allTopics[idx + 1] : null;

  const sidebarHtml = [1, 2, 3, 4, 5].map(dom => {
    const list = studyMaterial[dom] || [];
    return `
      <p class="gidx-h"><i style="background:var(--d${dom})"></i>Domain ${dom} · ${DOMAIN_WEIGHTS[dom]}%</p>
      ${list.map(t => `
        <button class="gidx ${t.id === topic.id ? 'on' : ''}" onclick="selectGuideTopic('${t.id}')" ${t.id === topic.id ? 'aria-current="true"' : ''}>
          <span class="gd-n">${t.title.split(' ')[0]}</span>
          <span>${esc(t.title.replace(/^\d+\.\d+\s*/, ''))}${NEW_TOPIC_IDS.has(t.id) ? '<span class="newb">new</span>' : ''}</span>
          ${state.studiedTopics[t.id] ? '<span class="gtick" aria-label="studied">✓</span>' : ''}
        </button>
      `).join('')}
    `;
  }).join('');

  let drHtml = '';
  if (d && d.isDRSimulator && drStrategies.length) {
    const dr = drStrategies[state.drIdx];
    drHtml = `
      <div class="gfig" style="--c:var(--d4)">
        <div class="between" style="margin-bottom: 10px;">
          <strong>${esc(d.diagramTitle)}</strong>
          <span class="pill good">${esc(dr.name)}</span>
        </div>
        <input type="range" min="0" max="${drStrategies.length - 1}" value="${state.drIdx}" oninput="updateDR(this.value)" style="width:100%;" />
        <div class="between small" style="margin:4px 0 14px;">
          <span>Backup &amp; Restore</span><span>Pilot Light</span><span>Warm Standby</span><span>Active-Active</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(12em,1fr));gap:12px;margin-bottom:12px;">
          <div class="plain" style="margin-top:0;"><div class="small">Recovery Time Objective (RTO)</div><strong>${esc(dr.rto)}</strong></div>
          <div class="plain" style="margin-top:0;"><div class="small">Recovery Point Objective (RPO)</div><strong>${esc(dr.rpo)}</strong></div>
          <div class="plain" style="margin-top:0;"><div class="small">Relative Cost</div><strong>${esc(dr.cost)}</strong></div>
        </div>
        <p style="font-size:14.5px;"><strong>AWS stack:</strong> ${fmt(dr.stack)}<br/><strong>When to choose:</strong> ${fmt(dr.when)}</p>
      </div>
    `;
  }

  document.getElementById('panel-guide').innerHTML = `
    <div class="gwrap">
      <nav class="gside" aria-label="Study guide topics">${sidebarHtml}</nav>

      <div style="--c:var(--d${domNum})">
        <label class="inl gpick" for="guide-mobile-sel">Topic
          <select id="guide-mobile-sel" onchange="selectGuideTopic(this.value)">
            ${allTopics.map(t => `<option value="${t.id}" ${t.id === topic.id ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}
          </select>
        </label>

        <div class="meta">
          <span class="chip"><i style="background:var(--d${domNum})"></i>Domain ${domNum}: ${esc(DOMAIN_NAMES[domNum])} (${DOMAIN_WEIGHTS[domNum]}%)</span>
          ${NEW_TOPIC_IDS.has(topic.id) ? `<span class="newb">${esc(TRACK.newBadgeLabel)}</span>` : ''}
        </div>

        <div class="between">
          <h2>${esc(topic.title)}</h2>
          <div class="row">
            <button onclick="toggleBookmark('${topic.id}')" class="btn sm ${isSaved ? 'warn' : 'ghost'}">${isSaved ? 'Bookmarked' : 'Bookmark'}</button>
            <button onclick="toggleStudied('${topic.id}')" class="btn sm ${isStudied ? 'ok' : ''}">${isStudied ? 'Studied ✓' : 'Mark studied'}</button>
          </div>
        </div>

        <p class="gsum">${fmt(topic.summary)}</p>
        ${termsBox([topic.title, topic.summary, plain, topic.explanation, topic.example, topic.trap])}
        ${d && d.whatsNew ? `<p class="gnew"><b>What's new</b>${fmt(d.whatsNew.replace(/^SAP-C03 Update:\s*/i, ''))}</p>` : ''}

        ${plain ? `
          <div class="plain">
            <h4>In plain words</h4>
            <p>${fmt(plain)}</p>
          </div>
        ` : ''}

        <div class="prose" style="margin-top: 18px;">
          ${axHtml(topic.explanation)}
        </div>

        <div class="wex">
          <h4>Real-world enterprise example</h4>
          <p style="font-size:15px;line-height:1.55;">${fmt(topic.example)}</p>
        </div>

        <div class="trap">
          <b>Senior Architect exam trap</b>
          ${fmt(topic.trap)}
        </div>

        ${drHtml}
        ${renderSvgBlock(d, domNum)}

        ${d ? `
          <div style="margin-top: 26px;">
            <h3 style="margin-bottom: 10px;">${esc(d.tableTitle)}</h3>
            <div class="gscroll">
              <table class="gtab">
                <thead><tr>${d.tableHeaders.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                <tbody>${d.tableRows.map(r => `<tr>${r.map(c => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody>
              </table>
            </div>
          </div>
        ` : ''}

        <div style="margin-top: 24px;">
          <div class="small" style="font-weight:700;">Your personal notes (auto-saved locally)</div>
          <textarea class="note-box" placeholder="Jot down architectural reminders, trade-offs, or questions for this topic..." oninput="saveTopicNote('${topic.id}', this.value)">${esc(noteVal)}</textarea>
        </div>

        <div class="row" style="margin-top: 20px;">
          <button class="btn ghost sm" onclick="selectGuideTopic('${prevT ? prevT.id : ''}')" ${prevT ? '' : 'disabled'}>← Previous topic</button>
          <button class="btn ghost sm" onclick="selectGuideTopic('${nextT ? nextT.id : ''}')" ${nextT ? '' : 'disabled'}>Next topic →</button>
          <button class="link" onclick="openCoachDrawer('Topic: ${topic.title}')">Ask the coach about this topic</button>
        </div>
      </div>
    </div>
  `;
}

// ===================== TAB 3: FLASHCARDS =====================
function getFilteredCards() {
  return flashcards.filter(c => {
    if (state.fcDomain !== 'all' && String(c.domain) !== state.fcDomain) return false;
    if (state.fcFilter === 'review') return state.fcStatus[c.id] !== 'know';
    return true;
  });
}

function changeFcFilter() {
  state.fcDomain = document.getElementById('fc-domain').value;
  state.fcFilter = document.getElementById('fc-filter').value;
  state.fcIdx = 0;
  state.fcFlipped = false;
  renderFlashcards();
}

function flipCard() { state.fcFlipped = !state.fcFlipped; renderFlashcards(); }

function rateCard(rating) {
  const list = getFilteredCards();
  if (!list.length) return;
  state.fcStatus[list[state.fcIdx].id] = rating;
  localStorage.setItem(tKey('fc'), JSON.stringify(state.fcStatus));
  markActivity();
  state.fcFlipped = false;
  state.fcIdx = (state.fcIdx + 1) % list.length;
  renderTop();
  renderFlashcards();
}

function stepCard(delta) {
  const list = getFilteredCards();
  if (!list.length) return;
  state.fcFlipped = false;
  state.fcIdx = (state.fcIdx + delta + list.length) % list.length;
  renderFlashcards();
}

function renderFlashcards() {
  const list = getFilteredCards();
  const known = flashcards.filter(c => state.fcStatus[c.id] === 'know').length;
  const almost = flashcards.filter(c => state.fcStatus[c.id] === 'almost').length;
  const again = flashcards.filter(c => state.fcStatus[c.id] === 'again').length;

  document.getElementById('fc-stats').innerHTML = `
    <span class="pill good">Know: ${known}</span>
    <span class="pill">Almost: ${almost}</span>
    <span class="pill warn">Again: ${again}</span>
  `;

  const stage = document.getElementById('fc-stage');
  if (!list.length) {
    stage.innerHTML = `<p class="small">All cards in this filter are marked "Know". Switch Deck to "All Cards" to review again.</p>`;
    return;
  }
  if (state.fcIdx >= list.length) state.fcIdx = 0;
  const c = list[state.fcIdx];
  const st = state.fcStatus[c.id] || 'unrated';

  stage.innerHTML = `
    <div class="between">
      <span class="chip"><i style="background:var(--d${c.domain})"></i>Card ${state.fcIdx + 1} of ${list.length} · Domain ${c.domain} · ${st.toUpperCase()}</span>
      <span class="small">Click card or press Space to flip</span>
    </div>
    <div class="flashcard ${state.fcFlipped ? 'flipped' : ''}" onclick="flipCard()">
      <div class="small" style="margin-bottom:10px;text-transform:uppercase;letter-spacing:0.04em;">${state.fcFlipped ? 'Architectural answer' : 'Concept / comparison'}</div>
      <div style="font-size:${state.fcFlipped ? '16px' : '20px'};font-weight:${state.fcFlipped ? '500' : '800'};max-width:68ch;line-height:1.5;">
        ${fmt(state.fcFlipped ? c.back : c.front)}
      </div>
    </div>
    <div class="between">
      <button onclick="stepCard(-1)" class="btn ghost sm">← Previous</button>
      <div class="row">
        <button onclick="rateCard('again')" class="btn sm bad">Again</button>
        <button onclick="rateCard('almost')" class="btn sm warn">Almost</button>
        <button onclick="rateCard('know')" class="btn sm ok">Know</button>
      </div>
      <button onclick="stepCard(1)" class="btn ghost sm">Next →</button>
    </div>
  `;
}

// ===================== TAB 4: EXAM SIMULATOR =====================
function getFilteredQuestions() {
  return questions.filter(q => {
    if (state.examDomain !== 'all' && String(q.domain) !== state.examDomain) return false;
    if (state.examStatusFilter === 'flagged' && !state.flagged[q.id]) return false;
    if (state.examStatusFilter === 'bookmarked' && !state.bookmarks[q.id]) return false;
    if (state.examStatusFilter === 'unanswered' && isAnswered(q)) return false;
    if (state.examStatusFilter === 'wrong' && (!isAnswered(q) || isCorrect(q))) return false;
    return true;
  });
}

function changeExamMode() {
  state.examMode = document.getElementById('exam-mode').value;
  state.examSubmitted = false;
  const tEl = document.getElementById('exam-timer');
  const subBtn = document.getElementById('submit-exam-btn');
  if (state.examMode === 'timed') {
    tEl.classList.remove('hidden');
    subBtn.classList.remove('hidden');
    clearInterval(state.timerHandle);
    state.timerSec = (TRACK.examMinutes || 180) * 60;
    state.timerHandle = setInterval(() => {
      if (state.timerSec > 0) state.timerSec--;
      const m = String(Math.floor(state.timerSec / 60)).padStart(3, '0');
      const s = String(state.timerSec % 60).padStart(2, '0');
      tEl.textContent = `${m}:${s}`;
    }, 1000);
  } else {
    tEl.classList.add('hidden');
    subBtn.classList.add('hidden');
    clearInterval(state.timerHandle);
  }
  renderExam();
}

function submitTimedExam() {
  state.examSubmitted = true;
  clearInterval(state.timerHandle);
  const subset = state.examDomain === 'all' ? questions : questions.filter(q => String(q.domain) === state.examDomain);
  const rawCorrect = subset.filter(isCorrect).length;
  const scaled = Math.round(100 + (rawCorrect / subset.length) * (TRACK.maxScore - 100));
  state.mockHistory.unshift({
    date: new Date().toLocaleString(),
    domain: state.examDomain === 'all' ? `Full ${questions.length}-Q` : `Domain ${state.examDomain}`,
    correct: rawCorrect,
    total: subset.length,
    scaled
  });
  localStorage.setItem(tKey('history'), JSON.stringify(state.mockHistory.slice(0, 20)));
  renderTop();
  renderExam();
}

function changeExamFilters() {
  state.examDomain = document.getElementById('exam-domain').value;
  state.examStatusFilter = document.getElementById('exam-status').value;
  state.examView = document.getElementById('exam-view').value;
  state.currentIdx = 0;
  renderExam();
}

function jumpQuestion(idx) { state.currentIdx = idx; renderExam(); }

function stepQuestion(delta) {
  const list = getFilteredQuestions();
  state.currentIdx = Math.max(0, Math.min(list.length - 1, state.currentIdx + delta));
  renderExam();
}

function toggleFlag(qId) {
  state.flagged[qId] = !state.flagged[qId];
  localStorage.setItem(tKey('flagged'), JSON.stringify(state.flagged));
  renderExam();
}

function pickOption(qId, idx, isMulti) {
  let cur = state.answers[qId] || [];
  cur = isMulti ? (cur.includes(idx) ? cur.filter(x => x !== idx) : [...cur, idx]) : [idx];
  state.answers[qId] = cur;
  localStorage.setItem(tKey('answers'), JSON.stringify(state.answers));
  markActivity();
  renderTop();
  if (state.tab === 'today') renderToday();
  if (state.tab === 'exam') renderExam();
}

function renderQuestionCard(q, displayNum, totalNum, modeOverride) {
  const mode = modeOverride || state.examMode;
  const picked = state.answers[q.id] || [];
  const reveal = (mode === 'coach' && picked.length > 0 && (!q.multi || picked.length >= q.correct.length)) || state.examSubmitted;
  const right = isCorrect(q);
  const isSaved = !!state.bookmarks[q.id];

  return `
    <div class="q">
      <div class="tag">
        <span class="chip"><i style="background:var(--d${q.domain})"></i>Question ${displayNum} of ${totalNum} · Domain ${q.domain} ${q.multi ? '· Select TWO' : ''}</span>
        <div class="row">
          ${reveal ? `<strong style="color:var(${right ? '--ok' : '--bad'})">${right ? 'Correct' : 'Needs review'}</strong>` : ''}
          <button onclick="toggleBookmark('${q.id}')" class="btn sm ${isSaved ? 'warn' : 'ghost'}">${isSaved ? 'Saved' : 'Bookmark'}</button>
          <button onclick="toggleFlag('${q.id}')" class="btn sm ${state.flagged[q.id] ? '' : 'ghost'}">${state.flagged[q.id] ? 'Flagged' : 'Flag'}</button>
        </div>
      </div>
      <p class="stem">${fmt(q.stem)}</p>
      <div>
        ${q.options.map((opt, idx) => {
          const isPicked = picked.includes(idx);
          const isRightOpt = q.correct.includes(idx);
          let cls = 'opt';
          if (reveal) {
            if (isRightOpt) cls += ' right';
            else if (isPicked) cls += ' wrong';
          } else if (isPicked) {
            cls += ' sel';
          }
          return `<button class="${cls}" onclick="pickOption('${q.id}', ${idx}, ${q.multi})"><strong>${String.fromCharCode(65 + idx)}.</strong><span>${fmt(opt)}</span></button>`;
        }).join('')}
      </div>
      ${reveal ? `
        <div class="why">
          <div><strong style="color:var(--d2)">Architectural coach:</strong> ${fmt(q.explanation)}</div>
          <div style="margin-top:6px;"><strong style="color:var(--d3)">Exam trap:</strong> ${fmt(q.trap)}</div>
          <button class="link" onclick="openCoachDrawer('Question ${q.id.toUpperCase()}: ${q.stem.slice(0, 120)}...')">Ask Gemini or copy prompt to explore deeper</button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderExam() {
  const list = getFilteredQuestions();
  const summaryEl = document.getElementById('exam-summary');
  if (state.examSubmitted) {
    const subset = state.examDomain === 'all' ? questions : questions.filter(q => String(q.domain) === state.examDomain);
    const rawCorrect = subset.filter(isCorrect).length;
    const scaled = Math.round(100 + (rawCorrect / subset.length) * (TRACK.maxScore - 100));
    summaryEl.classList.remove('hidden');
    summaryEl.innerHTML = `
      <b>Mock exam result · ${scaled >= TRACK.passScore ? 'PASS' : 'KEEP DRILLING'}</b>
      Scored <strong>${scaled} / ${TRACK.maxScore}</strong> (${rawCorrect} of ${subset.length} correct; pass mark is ${TRACK.passScore}). Attempt saved to Progress &amp; Backup.
    `;
  } else {
    summaryEl.classList.add('hidden');
  }

  const palEl = document.getElementById('exam-palette');
  if (!list.length) {
    palEl.innerHTML = '';
    document.getElementById('exam-list').innerHTML = `<p class="small">No questions match your current filter.</p>`;
    return;
  }

  if (state.currentIdx >= list.length) state.currentIdx = 0;

  palEl.innerHTML = `
    <div>
      <div class="between" style="margin-bottom:8px;">
        <span class="small">Question navigator (${list.length} shown · ${questions.filter(isAnswered).length}/${questions.length} answered)</span>
        <span class="small">←/→ keys navigate in Focus View · Amber dot = Flagged</span>
      </div>
      <div class="q-palette">
        ${list.map((q, i) => {
          const picked = isAnswered(q);
          const reveal = (state.examMode === 'coach' && picked && (!q.multi || state.answers[q.id].length >= q.correct.length)) || state.examSubmitted;
          let cls = 'q-pill';
          if (state.examView === 'single' && i === state.currentIdx) cls += ' current';
          if (reveal) cls += isCorrect(q) ? ' right' : ' wrong';
          else if (picked) cls += ' answered';
          if (state.flagged[q.id]) cls += ' flagged';
          return `<button class="${cls}" onclick="jumpQuestion(${i})">${i + 1}</button>`;
        }).join('')}
      </div>
    </div>
  `;

  const container = document.getElementById('exam-list');
  if (state.examView === 'single') {
    const q = list[state.currentIdx];
    container.innerHTML = `
      ${renderQuestionCard(q, state.currentIdx + 1, list.length)}
      <div class="between">
        <button onclick="stepQuestion(-1)" class="btn ghost sm" ${state.currentIdx === 0 ? 'disabled' : ''}>← Previous</button>
        <span class="small">Question ${state.currentIdx + 1} of ${list.length}</span>
        <button onclick="stepQuestion(1)" class="btn sm" ${state.currentIdx === list.length - 1 ? 'disabled' : ''}>Next →</button>
      </div>
    `;
  } else {
    container.innerHTML = list.map((q, i) => renderQuestionCard(q, i + 1, list.length)).join('');
  }
}

function resetExam() {
  if (!confirm('Clear current exam answers and flags? (Your saved Mock History will remain.)')) return;
  state.answers = {};
  state.flagged = {};
  state.examSubmitted = false;
  state.currentIdx = 0;
  localStorage.removeItem(tKey('answers'));
  localStorage.removeItem(tKey('flagged'));
  renderTop();
  renderExam();
}

// ===================== TAB 5: PROGRESS, HISTORY & BACKUP =====================
function renderCoach() {
  const domainStats = [1, 2, 3, 4, 5].map(d => {
    const qs = questions.filter(q => q.domain === d);
    const answered = qs.filter(isAnswered).length;
    const correct = qs.filter(isCorrect).length;
    const pct = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    return { d, total: qs.length, answered, correct, pct, name: DOMAIN_NAMES[d] };
  });

  const weakest = domainStats.slice().sort((a, b) => a.pct - b.pct)[0];
  const totalAnswered = questions.filter(isAnswered).length;
  const totalCorrect = questions.filter(isCorrect).length;
  const estScaled = totalAnswered ? Math.round(100 + (totalCorrect / questions.length) * (TRACK.maxScore - 100)) : 100;
  const totalMins = Object.values(state.mins).reduce((a, b) => a + b, 0);

  const bookmarkedTopics = getAllTopics().filter(t => state.bookmarks[t.id]);
  const bookmarkedQs = questions.filter(q => state.bookmarks[q.id]);

  document.getElementById('panel-coach').innerHTML = `
    <div class="between">
      <h2>Domain readiness (75% target line)</h2>
      <span class="pill">Estimated scaled score: ${estScaled} / ${TRACK.maxScore} · ${totalMins} mins logged</span>
    </div>

    <div class="bars">
      ${domainStats.map(s => `
        <div class="r">
          <div class="lbl">Domain ${s.d}: ${esc(s.name)}<small>${s.correct}/${s.total} correct · ${s.answered} attempted · ${DOMAIN_WEIGHTS[s.d]}% weight</small></div>
          <div class="track">
            <i style="width:${s.pct}%;background:var(--d${s.d})"></i>
            <span class="tgt" title="75% target"></span>
          </div>
          <div class="num">${s.pct}%</div>
        </div>
      `).join('')}
    </div>

    <div class="coach">
      <div class="small" style="font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">Coach recommendation</div>
      <p class="note">Your lowest-scoring domain is <strong>Domain ${weakest.d}: ${esc(weakest.name)}</strong> (${weakest.pct}%). Review the plain-words notes and decision matrix, then drill Domain ${weakest.d}.</p>
      <div class="row">
        <button onclick="openTopicHit('d${weakest.d}_t1')" class="btn sm">Study Domain ${weakest.d}</button>
        <button onclick="state.examDomain='${weakest.d}';document.getElementById('exam-domain').value='${weakest.d}';switchTab('exam');" class="btn ghost sm">Drill Domain ${weakest.d} questions</button>
      </div>
    </div>

    <div>
      <h3 style="margin-bottom: 10px;">Timed mock attempt history</h3>
      ${state.mockHistory.length ? `
        <div class="gscroll">
          <table class="gtab">
            <thead><tr><th>Date</th><th>Scope</th><th>Raw score</th><th>Scaled score</th><th>Status</th></tr></thead>
            <tbody>
              ${state.mockHistory.map(h => `
                <tr>
                  <td>${esc(h.date)}</td><td>${esc(h.domain)}</td><td>${h.correct} / ${h.total}</td>
                  <td><strong>${h.scaled} / ${TRACK.maxScore}</strong></td>
                  <td style="color:var(${h.scaled >= TRACK.passScore ? '--ok' : '--bad'});font-weight:700;">${h.scaled >= TRACK.passScore ? 'PASS' : 'REVIEW'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `<p class="small">No timed mock submissions yet. Switch to <strong>Exam → Timed Exam Mode</strong> and click <strong>Submit &amp; Grade</strong>.</p>`}
    </div>

    ${(bookmarkedTopics.length || bookmarkedQs.length) ? `
      <div>
        <h3 style="margin-bottom: 10px;">Your bookmarks (${bookmarkedTopics.length + bookmarkedQs.length})</h3>
        <div class="row">
          ${bookmarkedTopics.map(t => `<button onclick="openTopicHit('${t.id}')" class="btn ghost sm">${esc(t.title)}</button>`).join('')}
          ${bookmarkedQs.map(q => `<button onclick="openQuestionHit('${q.id}')" class="btn ghost sm">Question ${q.id.toUpperCase()}</button>`).join('')}
        </div>
      </div>
    ` : ''}

    <div class="plain" style="margin-top: 8px;">
      <h4>Move or back up your progress (${esc(TRACK.id)})</h4>
      <p style="font-size:14.5px;margin-bottom:12px;">Progress, notes, flashcards, and mock history live in this browser (your Gemini API key is never included in JSON backups). Export JSON to sync between devices or CSV to inspect attempts.</p>
      <div class="row">
        <button onclick="exportBackupJson()" class="btn sm">Export progress (JSON)</button>
        <label class="btn ghost sm" style="cursor:pointer;">Import progress (JSON)<input type="file" accept="application/json" onchange="importBackupJson(event)" style="display:none;" /></label>
        <button onclick="exportAttemptsCsv()" class="btn ghost sm">Export attempts (CSV)</button>
        <button onclick="resetTrackData()" class="btn sm bad">Reset this track</button>
      </div>
    </div>
  `;
}

function exportBackupJson() {
  const payload = {
    version: 'intuitors-track-v1',
    trackId: TRACK.id,
    exportedAt: new Date().toISOString(),
    startDate: state.startDate,
    examDate: state.examDate,
    completedDays: state.completedDays,
    actDates: state.actDates,
    mins: state.mins,
    answers: state.answers,
    flagged: state.flagged,
    studiedTopics: state.studiedTopics,
    bookmarks: state.bookmarks,
    notes: state.notes,
    fcStatus: state.fcStatus,
    mockHistory: state.mockHistory
  };
  downloadFile(`${TRACK.id}-progress.json`, JSON.stringify(payload, null, 2), 'application/json');
}

function exportAttemptsCsv() {
  const rows = [['QuestionID', 'Domain', 'Answered', 'Correct', 'Flagged', 'Bookmarked']];
  questions.forEach(q => rows.push([q.id, q.domain, isAnswered(q), isCorrect(q), !!state.flagged[q.id], !!state.bookmarks[q.id]]));
  downloadFile(`${TRACK.id}-attempts.csv`, rows.map(r => r.join(',')).join('\n'), 'text/csv');
}

function importBackupJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.trackId && data.trackId !== TRACK.id) {
        if (!confirm(`This backup is for track "${data.trackId}". Import into "${TRACK.id}" anyway?`)) return;
      }
      const map = {
        completedDays: 'roadmap',
        actDates: 'act',
        mins: 'mins',
        answers: 'answers',
        flagged: 'flagged',
        studiedTopics: 'studied',
        bookmarks: 'bookmarks',
        notes: 'notes',
        fcStatus: 'fc',
        mockHistory: 'history'
      };
      Object.entries(map).forEach(([prop, suffix]) => {
        if (data[prop] !== undefined) { state[prop] = data[prop]; localStorage.setItem(tKey(suffix), JSON.stringify(data[prop])); }
      });
      if (data.examDate) { state.examDate = data.examDate; localStorage.setItem(tKey('exam_date'), data.examDate); }
      alert('Progress imported successfully.');
      renderTop();
      renderCoach();
    } catch {
      alert('Invalid JSON backup file.');
    }
  };
  reader.readAsText(file);
}

function resetTrackData() {
  if (prompt(`Type RESET to permanently erase all progress, notes, flashcards, and mock history for ${TRACK.id}:`) !== 'RESET') return;
  ['roadmap', 'act', 'mins', 'answers', 'flagged', 'studied', 'bookmarks', 'notes', 'fc', 'history', 'exam_date', 'start'].forEach(k => localStorage.removeItem(tKey(k)));
  location.reload();
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ===================== TAB 6: GLOSSARY =====================
function renderGlossary() {
  const el = document.getElementById('panel-glossary');
  if (!document.getElementById('glossary-search')) {
    el.innerHTML = `
      <div class="between" style="margin-bottom:16px;">
        <div>
          <h2>Glossary of abbreviations (${glossary.length})</h2>
          <p class="small" style="margin-top:4px;">Every abbreviation is also underlined anywhere in the guide or exam—hover or tap to read it inline.</p>
        </div>
        <input id="glossary-search" type="text" oninput="renderGlossary()" placeholder="Filter abbreviations (e.g., SCP, TGW, RAG)..." style="width:280px;max-width:100%;" />
      </div>
      <dl id="glossary-list" class="glist"></dl>
    `;
  }
  const q = (document.getElementById('glossary-search').value || '').toLowerCase();
  const filtered = glossary.filter(([a, f, d]) => a.toLowerCase().includes(q) || f.toLowerCase().includes(q) || d.toLowerCase().includes(q));
  document.getElementById('glossary-list').innerHTML = filtered.map(([a, f, d]) =>
    `<div><dt>${esc(a)}</dt><dd><b>${esc(f)}.</b> ${esc(d)}</dd></div>`
  ).join('');
}

// ===================== FLOATING CONTEXTUAL COACH DRAWER (GEMINI API + COPY FALLBACK) =====================
function syncGeminiUi() {
  const hasKey = !!state.geminiKey;
  const pill = document.getElementById('gask-mode-pill');
  const sendBtn = document.getElementById('gask-send');
  const keyInput = document.getElementById('gemini-key-input');
  const modelInput = document.getElementById('gemini-model-input');
  if (pill) {
    pill.className = 'pill ' + (hasKey ? 'good' : '');
    pill.textContent = hasKey ? `Live: ${state.geminiModel}` : 'Prompt mode';
  }
  if (sendBtn) sendBtn.textContent = hasKey ? 'Ask Gemini' : 'Copy prompt';
  if (keyInput && !keyInput.value && hasKey) keyInput.value = state.geminiKey;
  if (modelInput && !modelInput.value) modelInput.value = state.geminiModel;
}

function saveGeminiConfig() {
  const k = (document.getElementById('gemini-key-input').value || '').trim();
  const m = (document.getElementById('gemini-model-input').value || '').trim() || 'gemini-3.8-flash';
  state.geminiKey = k;
  state.geminiModel = m;
  if (k) localStorage.setItem(gKey('gemini_key'), k);
  else localStorage.removeItem(gKey('gemini_key'));
  localStorage.setItem(gKey('gemini_model'), m);
  syncGeminiUi();
  const out = document.getElementById('gask-out');
  out.textContent = k ? `Saved locally across all Intuitors tracks. Live Gemini Coach enabled (${m}).` : 'Key cleared. Switched to Copy prompt mode.';
  if (k) document.getElementById('gask-cfg').open = false;
}

function clearGeminiConfig() {
  state.geminiKey = '';
  localStorage.removeItem(gKey('gemini_key'));
  document.getElementById('gemini-key-input').value = '';
  syncGeminiUi();
  document.getElementById('gask-out').textContent = 'API key removed from this browser.';
}

function formatCoachReply(text) {
  let html = esc(text)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  const lines = html.split('\n');
  let out = '';
  let inList = false;
  for (const line of lines) {
    const m = line.match(/^\s*[-*]\s+(.*)$/);
    if (m) {
      if (!inList) { out += '<ul>'; inList = true; }
      out += `<li>${m[1]}</li>`;
    } else {
      if (inList) { out += '</ul>'; inList = false; }
      if (line.trim()) out += `<p>${line}</p>`;
    }
  }
  if (inList) out += '</ul>';
  return axHtml(out);
}

function renderCoachLog() {
  const el = document.getElementById('gask-log');
  if (!el) return;
  el.innerHTML = state.coachLog.map(m =>
    m.role === 'user'
      ? `<div class="gask-q">${esc(m.text)}</div>`
      : `<div class="gask-a">${formatCoachReply(m.text)}</div>`
  ).join('');
  el.scrollTop = el.scrollHeight;
}

function openCoachDrawer(explicitCtx) {
  const selText = (window.getSelection ? String(window.getSelection()) : '').trim();
  const topic = getTopicById(state.guideTopicId);
  state.coachCtx = selText
    ? `Highlighted text: "${selText.slice(0, 350)}"`
    : explicitCtx || `Track: ${TRACK.title} · Tab: ${state.tab} · Topic: ${topic.title}`;
  document.getElementById('gask-ctxbox').innerHTML = `<span class="gask-ctx"><span>${esc(state.coachCtx)}</span></span>`;
  document.getElementById('gask-panel').hidden = false;
  document.getElementById('gask-fab').hidden = true;
  syncGeminiUi();
  renderCoachLog();
  document.getElementById('gask-q').focus();
}

function closeCoachDrawer() {
  document.getElementById('gask-panel').hidden = true;
  document.getElementById('gask-fab').hidden = false;
}

function clearCoachPrompt() {
  document.getElementById('gask-q').value = '';
  document.getElementById('gask-out').innerHTML = '';
  state.coachLog = [];
  renderCoachLog();
}

async function submitCoachQuestion() {
  if (!state.geminiKey) {
    await buildAndCopyCoachPrompt();
    return;
  }
  const inputEl = document.getElementById('gask-q');
  const out = document.getElementById('gask-out');
  const sendBtn = document.getElementById('gask-send');
  const q = inputEl.value.trim() || 'Explain this in plain words, give a concrete example, and call out the exam trap.';

  state.coachLog.push({ role: 'user', text: q });
  inputEl.value = '';
  renderCoachLog();
  out.textContent = 'Asking Gemini...';
  sendBtn.disabled = true;

  const contents = state.coachLog.slice(-8).map((m, idx, arr) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{
      text: (idx === arr.length - 1 && m.role === 'user')
        ? `Page context: ${state.coachCtx}\n\nQuestion: ${m.text}`
        : m.text
    }]
  }));

  try {
    const model = encodeURIComponent(state.geminiModel || 'gemini-3.8-flash');
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': state.geminiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: TRACK.coachSystemPrompt }] },
        contents
      })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || 'No response text returned.';
    state.coachLog.push({ role: 'model', text: reply });
    renderCoachLog();
    out.textContent = '';
  } catch (err) {
    state.coachLog.pop();
    renderCoachLog();
    inputEl.value = q;
    out.innerHTML = `<span style="color:var(--bad)">Gemini error: ${esc(err.message)}. Check your API key or model name in Gemini API settings, or use Copy prompt.</span>`;
  } finally {
    sendBtn.disabled = false;
  }
}

async function buildAndCopyCoachPrompt() {
  const q = document.getElementById('gask-q').value.trim() || 'Explain this in plain words, give a concrete example, and call out the exam trap.';
  const promptText = `I am studying the "${TRACK.title}" track on Intuitors. Explain every abbreviation before using it.\n\nContext: ${state.coachCtx}\n\nQuestion: ${q}`;
  const out = document.getElementById('gask-out');
  try {
    await navigator.clipboard.writeText(promptText);
    out.textContent = 'Copied to clipboard! Paste it straight into your AI chat.';
  } catch {
    out.innerHTML = `<p class="small">Select and copy this prompt:</p><textarea class="copyout" readonly>${esc(promptText)}</textarea>`;
  }
}

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (document.activeElement?.id === 'gask-q' && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    submitCoachQuestion();
    return;
  }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (state.tab === 'flashcards') {
    if (e.code === 'Space') { e.preventDefault(); flipCard(); }
    if (e.code === 'ArrowRight') stepCard(1);
    if (e.code === 'ArrowLeft') stepCard(-1);
  } else if (state.tab === 'exam' && state.examView === 'single') {
    if (e.code === 'ArrowRight') stepQuestion(1);
    if (e.code === 'ArrowLeft') stepQuestion(-1);
  }
});

// Boot
initTheme();
hydrateSelectors();
syncGeminiUi();
renderTop();
renderToday();
