/* =============================================================================
 * GUSCIO COMUNE DELLE APP DELLA SUITE CIRCUITI
 * Scelta del grado, sfide "in sospeso", impostazioni, spiegazioni e audio:
 * uguali per tutte le app. Testata, «Come si usa» e motto arrivano dal nucleo.
 *
 * Uso: l'app definisce prima `const APP = {...}` (vedi apps/_template/app.js),
 * poi carica questo file. Il guscio costruisce subito la pagina dentro #suite-root:
 * header.js e layout.js del nucleo, caricati dopo, la trovano già pronta.
 * ========================================================================== */
'use strict';

const QUESTIONS_PER_LEVEL = 20;
const LEVEL_IDS = Object.keys(APP.levelMeta).map(Number).sort((a, b) => a - b);
const NUM_LEVELS = LEVEL_IDS.length;

/* Impostazioni di Circuiti: ciò che il nucleo non ha. Si registrano con registerLocal() e compaiono nel dialog [finestra]
   Impostazioni del nucleo, nel tab [scheda] «Solo per questa app»; ogni app ha le proprie. L'app può aggiungerne altre
   con APP.extraSettings, nello stesso formato (vedi settings.js nel nucleo). */
const APP_FIELDS = [
  { id: 'soundEnabled', section: 'Suoni e tastiera', label: 'Suoni delle risposte', type: 'checkbox', default: true },
  { id: 'showShortcuts', label: 'Scorciatoie da tastiera', type: 'checkbox', default: true, help: 'Mostra i tasti rapidi sui pulsanti.' },
  { id: 'showTraces', section: 'Durante la prova', label: 'Piste interne dopo la risposta', type: 'checkbox', default: true, help: 'Mostra la vista a raggi X dei nodi.' },
  { id: 'showCoords', label: 'Coordinate testuali A e B', type: 'checkbox', default: true, help: 'Mostra i riquadri con la sigla del foro (es. 3d).' },
  { id: 'showCount', label: 'Contatore componenti', type: 'checkbox', default: true, help: 'Mostra quanti componenti sono presenti.' },
  { id: 'showHint', label: 'Promemoria breadboard', type: 'checkbox', default: true, help: 'Legenda delle piste sotto la tavola.' },
  { id: 'showExample', label: 'Mostra aiuto in caso di svista', type: 'checkbox', default: true, help: 'Spiega o suggerisce la soluzione dopo l\'errore.' },
  { id: 'allowDefer', label: 'Prove in sospeso', type: 'checkbox', default: true, help: 'Consente di rimandare una prova alla fine del grado di difficoltà.' },
  ...(APP.extraSettings || [])
];
// settings.js arriva dal nucleo: se non risponde valgono i valori iniziali.
const SETTINGS = window.LogicaLab && LogicaLab.settings;
if (SETTINGS) {
  SETTINGS.registerLocal(APP.id, APP_FIELDS);
  // In Circuiti il tempo non si mostra: la voce comune resta nascosta.
  SETTINGS.GLOBAL_FIELDS.filter((f) => f.id === 'showTimer').forEach((f) => { f.when = () => false; });
}
const appSettings = {};
function leggiImpostazioni() {
  APP_FIELDS.forEach((f) => { appSettings[f.id] = SETTINGS ? SETTINGS.getLocal(APP.id, f.id) : f.default; });
}
leggiImpostazioni();

/* -------------------------------------------------------------------------
 * Stato
 * ---------------------------------------------------------------------- */
const state = {
  currentLevel: 1,
  questionIndex: 0,
  questions: [],
  results: Array(QUESTIONS_PER_LEVEL).fill(null), // null | 'deferred' | 'correct' | 'wrong'
  mistakesInLevel: 0,
  answered: false,
  lastOutcome: null,
  levelStartTime: Date.now(),
  seenIntros: new Set()
};

const currentQuestion = () => state.questions[state.questionIndex];

/* -------------------------------------------------------------------------
 * Audio sintetizzato (Web Audio API, nessun file esterno)
 * ---------------------------------------------------------------------- */
let audioCtx = null;

function playTone(type) {
  if (!appSettings.soundEnabled) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now); osc.stop(now + 0.075);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);
      osc.frequency.setValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.start(now); osc.stop(now + 0.37);
    } else if (type === 'gentle_hint') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(392.0, now);
      osc.frequency.exponentialRampToValueAtTime(329.63, now + 0.24);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now); osc.stop(now + 0.29);
    } else if (type === 'level_up') {
      osc.type = 'triangle';
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => osc.frequency.setValueAtTime(f, now + i * 0.09));
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.start(now); osc.stop(now + 0.5);
    }
  } catch (e) { /* audio non disponibile */ }
}

/* -------------------------------------------------------------------------
 * Pagina (HTML comune)
 * ---------------------------------------------------------------------- */
function buildPage() {
  document.title = APP.name + ' — ' + APP.tagline;
  document.getElementById('suite-root').innerHTML = `
  <main class="container">
    <h1 class="visually-hidden">${APP.name}</h1>
    <section class="play-layout play-layout--3">

      <!-- Le 20 prove: mettiProve() le sposta sotto la sessione o, sugli schermi stretti, sotto la breadboard. Senza il nucleo restano qui. -->
      <div id="prove-box" class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span id="badge-level" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800"></span>
          <span id="question-counter" class="text-xs font-bold text-slate-500"></span>
        </div>
        <div class="flex items-center justify-between text-[11px] font-medium text-slate-500">
          <span>Le tue prove</span>
          <span id="level-progress-text"></span>
        </div>
        <div id="progress-grid"></div>
      </div>

      <!-- FASCIA CENTRALE: BREADBOARD -->
      <div class="game-col">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-2 text-xs text-slate-600">${APP.legendHTML}</div>
            <div id="board-stats-pill" data-pausa="nascondi" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span>
              <span id="board-stats-text"></span>
            </div>
          </div>
          <!-- #board-wrap: tra una prova e la successiva LogicaLab.pausa() (layout.js, nel nucleo) lo lascia vuoto per 1 secondo.
               Con data-pausa="nascondi" spariscono anche gli altri elementi che riguardano la prova di prima. -->
          <div id="board-wrap">
            <div class="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 bb-riquadro">
              <svg id="breadboard-svg" viewBox="0 0 660 470" class="w-full h-auto select-none block" role="img" aria-label="Breadboard interattiva"></svg>
            </div>
          </div>
          <div id="board-hint-banner" class="mt-3 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600 flex items-start gap-2.5">
            <span class="text-base leading-none mt-0.5">💡</span>
            <div>
              <strong class="text-slate-800">Struttura interna:</strong> i binari <span class="text-rose-600 font-bold">+</span> e <span class="font-bold text-slate-900">−</span> sono collegati lungo tutta la colonna verticale; le strisce centrali <strong>a–e</strong> e <strong>f–j</strong> sono collegate in orizzontale su ciascuna riga e separate dal solco centrale.
            </div>
          </div>
        </div>
        <!-- Sotto il selettore il nucleo mette la scheda del grado (grade-info.js) e l'avviso gentile (level-hints.js) -->
        <div class="topbar">
          <label for="level">Grado di difficoltà:</label>
          <select id="level" class="btn" autocomplete="off">${LEVEL_IDS.map((l) => `<option value="${l}">${APP.levelMeta[l].title}</option>`).join('')}</select>
        </div>
      </div>

      <!-- FASCIA DESTRA: PROVA E RISPOSTE -->
      <aside class="card side-panel stack" aria-label="Prova e risposte">
        <div>
          <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">Obiettivo della prova</span>
          <h2 id="objective-title" data-pausa="nascondi" class="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 leading-snug">${typeof APP.objectiveHTML === 'function' ? '' : APP.objectiveHTML}</h2>
        </div>

        <div id="coords-box" data-pausa="nascondi" class="grid grid-cols-2 gap-2">
          <div class="rounded-lg bg-amber-50/70 border border-amber-200/80 px-2.5 py-1.5 flex items-center justify-between">
            <span class="text-[11px] font-bold text-amber-700">Punto A</span>
            <span id="coord-a-label" class="font-mono-code text-xs font-extrabold text-slate-900">—</span>
          </div>
          <div class="rounded-lg bg-violet-50/70 border border-violet-200/80 px-2.5 py-1.5 flex items-center justify-between">
            <span class="text-[11px] font-bold text-violet-700">Punto B</span>
            <span id="coord-b-label" class="font-mono-code text-xs font-extrabold text-slate-900">—</span>
          </div>
        </div>

        <div class="zone zone-op stack" role="group" aria-label="Comandi">
          <!-- Controlli specifici dell'app -->
          <div id="app-actions" data-pausa="nascondi">${APP.actionsHTML}</div>
          <button id="btn-verify" type="button" data-ll-name="Verifica" aria-disabled="true" class="btn btn--primary w-full flex items-center justify-center gap-2">
            <span>${APP.verifyLabel || 'Verifica'}</span>
            <span class="kbd-hint text-[11px] font-mono-code px-1.5 py-0.5 rounded bg-white/20">Invio</span>
          </button>
        </div>
        <div id="zona-uscita" class="zone zone-exit stack" role="group" aria-label="Uscita dalla prova">
          <button id="btn-defer" type="button" data-ll-name="Lascia in sospeso" class="btn w-full flex items-center justify-center gap-1.5" title="Rimanda questa prova e falla per ultima in questo grado di difficoltà"></button>
          <button id="btn-next" type="button" data-ll-name="Prossima prova" class="btn btn--primary hidden w-full flex items-center justify-center gap-2">
            <span id="btn-next-label">Prossima prova</span>
            <span class="kbd-hint text-[11px] font-mono-code px-1.5 py-0.5 rounded bg-white/20">Invio</span>
          </button>
        </div>
        <p id="action-note" data-pausa="nascondi" class="zone-note" role="status" aria-live="polite" hidden></p>

        <!-- Il guscio ridisegna solo #feedback-mio: sotto, il nucleo (level-hints.js) aggiunge Traguardi e suggerimenti -->
        <div id="pane-msg">
          <div id="feedback" class="feedback" role="status" aria-live="polite" hidden>
            <div id="feedback-mio" class="space-y-2">
              <div class="flex items-start gap-2.5">
                <span id="feedback-icon" class="text-lg leading-none mt-0.5">✨</span>
                <div class="space-y-1 flex-1">
                  <div id="feedback-title" class="font-extrabold"></div>
                  <p id="feedback-body" class="leading-relaxed text-sm"></p>
                </div>
              </div>
              <div id="feedback-example" class="hidden pt-2 border-t border-slate-300 text-xs"></div>
            </div>
          </div>
        </div>

        <div id="note-box" data-pausa="nascondi" class="zone-note space-y-1">${typeof APP.noteHTML === 'function' ? '' : APP.noteHTML}</div>

        <div id="kbd-footer" class="pt-1 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>Scorciatoie:</span>
          <span>${APP.kbdHTML}</span>
        </div>
        <details class="ses-details">
          <summary><span id="progress" class="progress-note"></span></summary>
          <div id="pane-ses"></div>
        </details>
      </aside>

    </section>
    <!-- «Come si usa»: layout.js del nucleo lo sposta nel dialog [finestra]; i primi paragrafi vanno a sinistra -->
    <details id="rules-details" open>
      <summary class="font-bold">Come si usa</summary>
      ${APP.rulesHTML}
      <p>
        Ogni grado di difficoltà ha <strong>20 prove</strong>. Non ci sono vite né punteggi: se una prova non riesce, leggi il suggerimento e vai avanti con calma. Puoi lasciare in sospeso una prova e riprenderla più tardi, e puoi cambiare grado di difficoltà quando vuoi.
      </p>
    </details>
  </main>
  `;
}

/* -------------------------------------------------------------------------
 * Impostazioni
 * ---------------------------------------------------------------------- */
function applySettingsToDOM() {
  const comune = (id) => (SETTINGS ? SETTINGS.getGlobal(id) : '');
  document.documentElement.classList.toggle('suite-testo-ampio',
    Number(comune('fontScale')) > 1 || comune('font') === 'dislessia' || comune('spazi') === 'ampia');
  document.documentElement.classList.toggle('suite-hide-shortcuts', !appSettings.showShortcuts);
}

/* Se il nucleo non risponde non c'è la testata: resta un collegamento alle altre app («Come si usa» rimane in fondo alla pagina). */
function senzaTestata() {
  if (document.querySelector('.ll-header')) return;
  const p = document.createElement('p');
  document.documentElement.classList.add('senza-nucleo');
  p.className = 'px-4 sm:px-6 py-3 text-sm text-slate-700';
  p.innerHTML = '<a href="../../index.html" class="font-bold text-indigo-700 underline">Tutte le app</a> · Alcune parti della pagina non si sono caricate: controlla la connessione e ricarica.';
  document.body.prepend(p);
}

/* -------------------------------------------------------------------------
 * Disegno dell'interfaccia comune
 * ---------------------------------------------------------------------- */
const DEFER_ICON = '<svg class="w-3 h-3 shrink-0" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="6,1.5 11,10.5 1,10.5"/></svg>';

function renderSidebar() {
  const meta = APP.levelMeta[state.currentLevel];

  document.getElementById('badge-level').textContent = meta.title;
  document.getElementById('question-counter').textContent = `Prova ${state.questionIndex + 1}`;

  const completedCount = state.results.filter((r) => r === 'correct').length;
  document.getElementById('level-progress-text').textContent =
    `${completedCount} ${completedCount === 1 ? 'risolta' : 'risolte'} · ${QUESTIONS_PER_LEVEL - completedCount} da fare`;

  document.getElementById('progress-grid').innerHTML = state.results
    .map((res, idx) => {
      const isCurrent = idx === state.questionIndex;
      let cls = 'bg-slate-100 text-slate-500 border-slate-200';
      let content = `<span>${idx + 1}</span>`;
      let titleAttr = `Prova ${idx + 1}`;
      if (res === 'correct') {
        cls = 'prova-giusta bg-emerald-500 text-white border-emerald-600';
        content = '<span aria-hidden="true">✓</span>';
        titleAttr += ' · Completata';
      } else if (res === 'wrong') {
        cls = 'bg-indigo-100 text-indigo-800 border-indigo-300';
        content = '<span aria-hidden="true">•</span>';
        titleAttr += ' · Da rivedere';
      } else if (res === 'deferred') {
        cls = 'bg-slate-100 text-slate-800 border-slate-400 border-dashed';
        content = `<span class="inline-flex items-center gap-0.5">${idx + 1}<svg class="w-2.5 h-2.5 text-slate-700 shrink-0" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="6,1.5 11,10.5 1,10.5"/></svg></span>`;
        titleAttr += ' · Lasciata in sospeso';
      }
      if (isCurrent) cls += ' ring-2 ring-indigo-500 ring-offset-1 font-extrabold';
      const isNavigable = (res === null || res === 'deferred') && !isCurrent && !state.answered;
      if (isNavigable) {
        cls += ' cursor-pointer hover:bg-slate-200 hover:border-slate-500 transition';
        titleAttr += res === 'deferred' ? ' · Clicca per riprendere subito' : ' · Clicca per aprire questa prova';
        return `<button type="button" data-jump-question="${idx}" title="${titleAttr}" aria-label="${titleAttr}" class="h-7 w-full rounded-lg border text-xs font-semibold flex items-center justify-center ${cls}">${content}</button>`;
      }
      return `<div title="${titleAttr}" aria-label="${titleAttr}"${isCurrent ? ' aria-current="step"' : ''} class="h-7 rounded-lg border text-xs font-semibold flex items-center justify-center ${cls}">${content}</div>`;
    })
    .join('');

}

/* -------------------------------------------------------------------------
 * Pulsanti non disponibili (stesso schema di Logica Lab, shared/js/actions-zone.js)
 * Un pulsante che adesso non serve non è «disabled» (muto): resta visibile, tratteggiato, con aria-disabled.
 * Se lo si preme, una nota sotto i pulsanti dice perché e cosa si può usare al suo posto.
 * Ogni pulsante porta data-ll-name (il nome nella nota); il motivo sta in data-ll-reason.
 * ---------------------------------------------------------------------- */
function segnaDisponibile(btn, ok, motivo) {
  if (!btn) return;
  btn.removeAttribute('disabled');
  if (ok) { btn.removeAttribute('aria-disabled'); btn.removeAttribute('data-ll-reason'); btn.classList.remove('btn--unavailable'); }
  else { btn.setAttribute('aria-disabled', 'true'); btn.setAttribute('data-ll-reason', motivo || ''); btn.classList.add('btn--unavailable'); }
}
function nascondiNota() {
  const n = document.getElementById('action-note');
  if (n) { n.hidden = true; n.textContent = ''; }
}
function elencoItaliano(v) {
  if (v.length <= 1) return v.join('');
  return v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1];
}
/* Cosa si può fare adesso: i pulsanti visibili e non segnati come non disponibili, più le azioni dell'app (es. le risposte) */
function azioniDisponibili(escludi) {
  const nomi = [];
  document.querySelectorAll('#suite-root [data-ll-name]').forEach((b) => {
    if (b === escludi || b.classList.contains('hidden') || b.getAttribute('aria-disabled') === 'true') return;
    const n = b.getAttribute('data-ll-name');
    if (n && nomi.indexOf('«' + n + '»') === -1) nomi.push('«' + n + '»');
  });
  if (!state.answered && Array.isArray(APP.altActions)) APP.altActions.forEach((a) => nomi.unshift(a));
  return nomi;
}
function mostraNotaNonDisponibile(btn) {
  const nota = document.getElementById('action-note');
  if (!nota) return;
  const nome = btn.getAttribute('data-ll-name') || (btn.textContent || '').trim();
  const motivo = btn.getAttribute('data-ll-reason');
  const lista = azioniDisponibili(btn);
  nota.textContent = '«' + nome + '» adesso non è disponibile.' + (motivo ? ' ' + motivo : '')
    + (lista.length ? ' Puoi usare: ' + elencoItaliano(lista) + '.' : '');
  nota.hidden = false;
}
/* Intercetta il clic (fase di cattura) sui pulsanti non disponibili: i gestori dei pulsanti non partono */
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('#suite-root [aria-disabled="true"][data-ll-name]');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  mostraNotaNonDisponibile(b);
}, true);

function renderRightPanel() {
  const q = currentQuestion();
  if (!q) return;

  if (typeof APP.objectiveHTML === 'function') document.getElementById('objective-title').innerHTML = APP.objectiveHTML(q);
  if (typeof APP.noteHTML === 'function') document.getElementById('note-box').innerHTML = APP.noteHTML(q);
  const [labA, labB] = APP.coordLabels(q);
  document.getElementById('coords-box').style.display = appSettings.showCoords ? 'grid' : 'none';
  document.getElementById('coord-a-label').textContent = labA;
  document.getElementById('coord-b-label').textContent = labB;

  document.getElementById('board-stats-pill').style.display = appSettings.showCount ? 'inline-flex' : 'none';
  document.getElementById('board-stats-text').textContent = APP.pillText(q);
  document.getElementById('board-hint-banner').style.display = appSettings.showHint ? 'flex' : 'none';

  const btnVerify = document.getElementById('btn-verify');
  const btnDefer = document.getElementById('btn-defer');
  const btnNext = document.getElementById('btn-next');

  const unresolved = state.results.filter((r) => r === null || r === 'deferred').length;
  const deferred = state.results.filter((r) => r === 'deferred').length;

  if (!appSettings.allowDefer || state.answered) {
    btnDefer.classList.add('hidden');
  } else {
    btnDefer.classList.remove('hidden');
    if (unresolved <= 1) {
      segnaDisponibile(btnDefer, false, 'È l\'ultima prova rimasta di questo grado: non ce n\'è un\'altra da fare prima.');
      btnDefer.innerHTML = '<span>⏳ Ultima prova rimasta di questo grado</span>';
    } else {
      segnaDisponibile(btnDefer, true);
      const extra = deferred > 0 ? ` · ${deferred} in coda` : '';
      btnDefer.innerHTML = `<span class="inline-flex items-center gap-1.5">${DEFER_ICON} Lascia in sospeso${extra}</span>`;
    }
  }

  if (state.answered) {
    btnVerify.classList.add('hidden');
    btnNext.classList.remove('hidden');
    const label = document.getElementById('btn-next-label');
    if (findNextUnresolvedIndex(state.questionIndex) === -1 && state.lastOutcome === 'correct') label.textContent = 'Concludi il grado';
    else label.textContent = 'Prossima prova';
  } else {
    btnVerify.classList.toggle('hidden', Boolean(APP.noVerifyButton));
    btnVerify.setAttribute('data-ll-name', APP.verifyLabel || 'Verifica');
    segnaDisponibile(btnVerify, Boolean(APP.canVerify()),
      typeof APP.verifyReason === 'function' ? APP.verifyReason(q) : 'Prima completa la prova.');
    btnNext.classList.add('hidden');
  }
  document.getElementById('zona-uscita').hidden = btnDefer.classList.contains('hidden') && btnNext.classList.contains('hidden');
  nascondiNota();

  if (APP.renderActions) APP.renderActions(state, q);
}

function renderFeedbackBox() {
  const box = document.getElementById('feedback');
  const example = document.getElementById('feedback-example');
  if (!state.answered) {
    box.hidden = true;
    box.className = 'feedback';
    box.querySelectorAll(':scope > .level-suggest').forEach((n) => n.remove());   // Traguardo e suggerimento della prova di prima
    return;
  }
  const q = currentQuestion();
  const fb = APP.feedback(q);

  example.classList.add('hidden');
  document.getElementById('feedback-icon').textContent = fb.icon;
  document.getElementById('feedback-title').textContent = fb.title;
  document.getElementById('feedback-body').innerHTML = fb.bodyHTML;
  if (!fb.ok && fb.exampleHTML && appSettings.showExample) {
    example.classList.remove('hidden');
    example.innerHTML = fb.exampleHTML;
  }
  // Le classi le legge il nucleo: senza feedback--fine, dopo una svista non suggerirebbe un grado più facile. Mai rosso.
  box.className = 'feedback ' + (fb.ok ? 'feedback--ok' : 'feedback--hint feedback--fine');
  box.hidden = false;
}

function maybeShowIntro() {
  const q = currentQuestion();
  if (!q || !q.introKey || state.answered || !APP.intros) return;
  const key = q.introKey;
  if (state.seenIntros.has(key) || !APP.intros[key]) return;
  state.seenIntros.add(key);
  const { title, html } = APP.intros[key];
  if (!window.LogicaLab || !LogicaLab.ui) {              // senza il nucleo la spiegazione si legge sotto i pulsanti
    const nota = document.getElementById('action-note');
    nota.innerHTML = '<strong>' + title + '</strong>' + html;
    nota.hidden = false;
    return;
  }
  // «Libro aperto»: il primo paragrafo a sinistra, il resto a destra
  const corpo = document.createElement('div');
  corpo.className = 'rules-panel';
  corpo.innerHTML = html;
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'btn btn--primary';
  ok.textContent = 'Ho capito';
  const dlg = LogicaLab.ui.libro(title, corpo, { spiega: corpo.firstElementChild, pulsanti: ok, primo: ok });
  ok.addEventListener('click', () => dlg.close());
}

function refreshAllUI() {
  renderSidebar();
  renderRightPanel();
  renderFeedbackBox();
  APP.renderBoard();
  maybeShowIntro();
}

/* -------------------------------------------------------------------------
 * Dati delle prove, per migliorare le app (misure.js, nel nucleo): l'app si comporta allo stesso modo, anche se non c'è.
 * Ogni prova ha il suo conto (`q.conto`), così una prova lasciata in sospeso resta aperta e alla ripresa continua la stessa riga;
 * diventa «lasciata» solo quando si ricomincia un gruppo di prove. Per ora senza codice dell'esercizio (`codice: ''`).
 * Errore = risposta sbagliata o verifica fallita; la spiegazione che segue non è un aiuto.
 * ---------------------------------------------------------------------- */
function misura(nome, ...args) {
  if (window.LogicaLab && LogicaLab.misure) LogicaLab.misure[nome](...args);
}
const contoDi = (q) => q.conto || (q.conto = { level: APP.levelMeta[state.currentLevel].title, errors: 0, hints: 0 });

/* La prova che sta sullo schermo, nuova o ripresa. */
function apriDati() {
  const q = currentQuestion();
  if (q && !state.answered) misura('prova', APP.id, { codice: '' }, contoDi(q), {});
}

/* Le prove viste e senza risposta del gruppo che si abbandona: prima quella sullo schermo, poi quelle in sospeso. */
function lasciaDati() {
  const aperta = (q, i) => q.conto && (state.results[i] === null || state.results[i] === 'deferred');
  const ora = currentQuestion();
  if (!state.answered && ora && ora.conto) misura('lascia', ora.conto);
  state.questions.forEach((q, i) => {
    if (q === ora || !aperta(q, i)) return;
    misura('prova', APP.id, { codice: '' }, q.conto, {});
    misura('lascia', q.conto);
  });
}

/* -------------------------------------------------------------------------
 * Flusso delle sfide: risposta, sfide in sospeso, avanzamento, livelli
 * ---------------------------------------------------------------------- */
/* Dice al resto della pagina se la prova è conclusa ma la prossima non è ancora aperta: <html data-schema-concluso="true|false"> e
   l'evento «logicalab:schema» (lo usa la fila di tessere, tiles.js nel nucleo: la tessera dopo si accende solo con «Prossima prova»). */
function segnalaProva() {
  document.documentElement.dataset.schemaConcluso = state.answered ? 'true' : 'false';
  document.dispatchEvent(new CustomEvent('logicalab:schema'));
}

function resetQuestionState() {
  state.answered = false;
  segnalaProva();
  state.lastOutcome = null;
  if (APP.resetQuestionUI) APP.resetQuestionUI(state);
}

// Chiamata dal motore dell'app quando la risposta è stata valutata
function submitResult(isCorrect, outcome) {
  if (state.answered) return;
  state.answered = true;
  document.documentElement.dataset.schemaConcluso = 'true';        // prima di record(): la fila di tessere si ridisegna già coerente
  state.lastOutcome = isCorrect ? 'correct' : outcome || 'wrong';
  if (window.LogicaLab && LogicaLab.session) {
    // Ogni sfida esaminata entra nella sessione di allenamento (livello come testo: '1', '2', ...).
    LogicaLab.session.record({ app: APP.id, appTitle: APP.name, level: APP.levelMeta[state.currentLevel].title, solved: !!isCorrect, helped: false });
  }
  if (isCorrect) {
    state.results[state.questionIndex] = 'correct';
    playTone('success');
  } else {
    state.results[state.questionIndex] = 'wrong';
    state.mistakesInLevel += 1;
    playTone('gentle_hint');
  }
  const conto = contoDi(currentQuestion());
  conto.errors = isCorrect ? 0 : 1;
  misura('conto', conto);
  misura('fine', conto, !!isCorrect);
  refreshAllUI();
  segnalaProva();
}

/* Il passaggio a una prova nuova: 1 secondo di vuoto, uguale in tutte le suite (LogicaLab.pausa, layout.js nel nucleo), poi mostra().
   Dentro mostra() va tutto ciò che cambia, stato compreso: le 20 prove restano cliccabili anche durante la pausa, e un secondo passaggio
   non deve fare nulla. Se il nucleo non risponde si passa subito. */
function conPausa(mostra) {
  if (window.LogicaLab && LogicaLab.pausa) LogicaLab.pausa(mostra);
  else mostra();
}
const inPausa = () => Boolean(window.LogicaLab && LogicaLab.pausa && LogicaLab.pausa.inCorso());

function findNextUnresolvedIndex(fromIdx) {
  for (let off = 1; off <= QUESTIONS_PER_LEVEL; off++) {
    const idx = (fromIdx + off) % QUESTIONS_PER_LEVEL;
    if (state.results[idx] === null) return idx;
  }
  for (let off = 1; off <= QUESTIONS_PER_LEVEL; off++) {
    const idx = (fromIdx + off) % QUESTIONS_PER_LEVEL;
    if (state.results[idx] === 'deferred') return idx;
  }
  return -1;
}

function deferCurrentQuestion() {
  if (state.answered || !appSettings.allowDefer || inPausa()) return;
  const unresolved = state.results.filter((r) => r === null || r === 'deferred').length;
  if (unresolved <= 1) return;
  playTone('click');
  conPausa(() => {
    misura('salva');
    state.results[state.questionIndex] = 'deferred';
    state.questionIndex = findNextUnresolvedIndex(state.questionIndex);
    resetQuestionState();
    refreshAllUI();
    apriDati();
  });
}

function jumpToQuestion(targetIdx) {
  if (state.answered || inPausa()) return;
  if (targetIdx < 0 || targetIdx >= QUESTIONS_PER_LEVEL) return;
  const st = state.results[targetIdx];
  if ((st !== null && st !== 'deferred') || targetIdx === state.questionIndex) return;
  playTone('click');
  conPausa(() => {
    misura('salva');
    if (appSettings.allowDefer && state.results[state.questionIndex] === null) {
      state.results[state.questionIndex] = 'deferred';
    }
    state.questionIndex = targetIdx;
    resetQuestionState();
    refreshAllUI();
    apriDati();
  });
}

function nextStep() {
  if (!state.answered || inPausa()) return;

  const nextIdx = findNextUnresolvedIndex(state.questionIndex);

  if (nextIdx === -1 && state.lastOutcome === 'correct') {
    completeCurrentLevel();
    return;
  }

  conPausa(() => {
    if (nextIdx !== -1) {
      state.questionIndex = nextIdx;
    } else {
      // Ultima sfida sbagliata senza esaurire i tentativi: se ne genera una nuova al suo posto
      state.questions[state.questionIndex] = APP.generateReplacement(state.currentLevel, state.questionIndex);
      state.results[state.questionIndex] = null;
    }
    resetQuestionState();
    refreshAllUI();
    apriDati();
  });
}

/* Il grado si sceglie in #level: sempre aperto, tranne la Leggenda, che si apre con un patto (lo controlla level-hints.js, nel nucleo).
   Anche i cambi decisi dal programma passano da lì, così il nucleo aggiorna avviso e scheda. */
function scegliGrado(level) {
  const sel = document.getElementById('level');
  sel.value = String(level);
  sel.dispatchEvent(new Event('change'));
}

function leggendaChiusa(level) {
  const LL = window.LogicaLab || {};
  const app = (LL.apps || []).find((a) => a.id === APP.id);
  return Boolean(app && LL.levels && LL.session && LL.levels.fasciaDiLivello(app, String(level)) === 'maestro'
    && LL.session.maestroMancano(APP.id).length);
}

/* La conferma si chiede solo se è lo studente a cambiare la casella a prove iniziate (non per i pulsanti del suggerimento e di fine grado).
   In cattura, su document: parte prima del nucleo, che così non vede un cambio rifiutato. */
function confermaGrado(e) {
  if (e.target.id !== 'level' || !e.isTrusted) return;
  const inProgress = state.results.some((r) => r === 'correct' || r === 'wrong');
  if (!inProgress || leggendaChiusa(e.target.value)) return;
  if (window.confirm('Cambiando grado di difficoltà ricominci con un nuovo gruppo di prove. Vuoi andare?')) return;
  e.target.value = String(state.currentLevel);
  e.stopPropagation();
}

function startLevel(level) {
  lasciaDati();
  state.currentLevel = level;
  document.getElementById('level').value = String(level);
  state.questionIndex = 0;
  state.questions = APP.generateLevelQuestions(level);
  state.results = Array(QUESTIONS_PER_LEVEL).fill(null);
  state.mistakesInLevel = 0;
  state.levelStartTime = Date.now();
  resetQuestionState();
  refreshAllUI();
  apriDati();
}

function completeCurrentLevel() {
  playTone('level_up');
  refreshAllUI();
  const lvl = state.currentLevel;
  const solved = state.results.filter((r) => r === 'correct').length;
  if (!window.LogicaLab || !LogicaLab.ui) { startLevel(lvl); return; }
  const scelte = document.createElement('div');
  scelte.className = 'gradi-scelta';
  let scelta = null, dlg;
  const pulsante = (testo, cls, fai) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = testo;
    b.addEventListener('click', fai);
    return b;
  };
  LEVEL_IDS.filter((l) => l !== lvl).forEach((l) => scelte.appendChild(
    pulsante('Provo il grado ' + APP.levelMeta[l].title, 'btn', () => { dlg.close(); scegliGrado(l); })));
  const pulsanti = [];
  if (LogicaLab.certificate && LogicaLab.session.summary()) {
    const res = pulsante('', 'btn btn--res', () => LogicaLab.certificate.open());
    res.append(LogicaLab.ui.simbolo('sessione'), 'Resoconto di sessione');
    pulsanti.push(res);
  }
  const altre = pulsante('Altre prove di questo grado', 'btn btn--primary', () => { dlg.close(); conPausa(() => startLevel(lvl)); });
  pulsanti.push(altre);
  dlg = LogicaLab.ui.libro('Grado di difficoltà completato', scelte, {
    spiega: ['Hai esaminato tutte le ' + QUESTIONS_PER_LEVEL + ' prove del grado di difficoltà ' + APP.levelMeta[lvl].title + ': ' + solved + (solved === 1 ? ' risolta.' : ' risolte.'), 'Come vuoi continuare?'],
    pulsanti, primo: altre
  });
}

/* -------------------------------------------------------------------------
 * Eventi comuni
 * ---------------------------------------------------------------------- */
const anyModalOpen = () => Boolean(document.querySelector('dialog[open]'));

function bindSuiteEvents() {
  const $ = (id) => document.getElementById(id);

  $('btn-verify').addEventListener('click', () => APP.verify());
  $('btn-defer').addEventListener('click', deferCurrentQuestion);
  $('btn-next').addEventListener('click', nextStep);

  $('progress-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-jump-question]');
    if (btn) jumpToQuestion(Number(btn.getAttribute('data-jump-question')));
  });

  document.addEventListener('logicalab:settings', (e) => {
    leggiImpostazioni();
    applySettingsToDOM();
    if (e.detail.appId !== APP.id) return;                 // le impostazioni comuni le applica il nucleo
    if (e.detail.id !== 'soundEnabled' && e.detail.id !== 'showShortcuts') refreshAllUI();
  });
  document.addEventListener('change', confermaGrado, true);
  // Dopo il nucleo: se la Leggenda è ancora chiusa, level-hints.js ferma l'evento e qui non arriva.
  $('level').addEventListener('change', (e) => {
    const n = Number(e.target.value);
    if (n !== state.currentLevel) conPausa(() => startLevel(n));
  });

  // Tastiera: Esc annulla (i dialog [finestre] si chiudono da soli), Invio verifica o passa avanti
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!anyModalOpen() && APP.onEscape) APP.onEscape();
      return;
    }
    if (anyModalOpen()) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'Enter' && e.target.closest && e.target.closest('button:not(:disabled), a, summary')) return;      // Invio su un pulsante lo preme
    if (APP.onKey && APP.onKey(e)) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (state.answered) nextStep();
      else if (!APP.noVerifyButton) {
        if (APP.canVerify()) APP.verify();
        else { const bv = document.getElementById('btn-verify'); if (bv) mostraNotaNonDisponibile(bv); }
      }
    }
  });
}

/* -------------------------------------------------------------------------
 * Avvio
 * ---------------------------------------------------------------------- */
/* Le 20 prove: su schermo largo nella zona 2 della colonna della sessione (.tiles-extra, creata da tiles.js del nucleo, che va caricato prima di
   questo file). Sotto 1200 px la sessione sta sopra la breadboard: lì le prove vanno sotto, per non spingerla giù. */
function mettiProve() {
  const zona = document.querySelector('.tiles-extra');
  if (!zona) return;
  const prove = document.getElementById('prove-box'), largo = window.matchMedia('(min-width: 1200px)');
  // setTimeout: nella zona 2 il nucleo mette prima «Lezione» (default-lesson-ui.js), poi vengono le prove.
  const sposta = () => setTimeout(() => { if (largo.matches) zona.appendChild(prove); else document.querySelector('.topbar').before(prove); }, 0);
  largo.addEventListener('change', sposta);
  sposta();
}

/* I dettagli della sessione: la riga di riepilogo che si apre. Il resto (colonna, dialog [finestre], resoconto) lo mette da solo il nucleo.
   Se il nucleo non risponde, l'app parte lo stesso, senza sessioni. */
function mettiSessione() {
  const det = document.querySelector('.ses-details');
  if (!window.LogicaLab || !LogicaLab.session || !LogicaLab.sessionUI) { det.remove(); return; }
  LogicaLab.sessionUI.mountPanel(document.getElementById('pane-ses'));
  const riga = () => LogicaLab.sessionUI.renderLine(document.getElementById('progress'));
  document.addEventListener('logicalab:session', riga);
  riga();
}

buildPage();
window.addEventListener('DOMContentLoaded', () => {
  senzaTestata();
  applySettingsToDOM();
  bindSuiteEvents();
  if (APP.init) APP.init();
  // session.js arriva dal nucleo: se non risponde, l'app parte lo stesso, senza sessioni.
  mettiProve();
  mettiSessione();
  document.addEventListener('logicalab:session', renderSidebar);
  startLevel(1);
});
