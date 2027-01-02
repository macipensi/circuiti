/* Test di «Personalizza», Impostazioni, temi e testata: node shared/js/temi.test.js
   In ogni pagina devono arrivare dal nucleo, una volta sola: base.css, temi-suite.css e themes.css, prima dei fogli di Circuiti;
   settings.js nel <head>, dopo suite.js; ui.js e poi personalizza.js. Nelle app 01 e 02 anche i file delle sessioni, prima del guscio, header.js e layout.js, dopo, e
   `data-app` deve essere l'id dell'app nelle sessioni (suite-registry.js), non quello della home (apps.js). Fallisce anche se una pagina ne usa una copia, se tornano
   le vecchie impostazioni di Circuiti o se nel nucleo mancano i temi. Durata del tema e valori predefiniti sono provati nel nucleo.
   I fogli si leggono dalla cartella `nucleo` accanto a `circuiti`, se c'è, altrimenti dal sito (serve la rete). */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const NUCLEO = 'https://macipensi.github.io/nucleo/v1/', NUCLEO_QUI = path.join(ROOT, '..', 'nucleo', 'v1');
const qui = fs.existsSync(NUCLEO_QUI);
let errori = 0, prove = 0;
function ok(cond, msg) { prove++; if (!cond) { errori++; console.log('✗ ' + msg); } }
const daRete = f => /^(https?:)?\/\//.test(f);
const nomeDi = f => f.split(/[\\/]/).pop().replace(/[?#].*$/, '');
async function leggi(f) {
  if (qui) return fs.readFileSync(path.join(NUCLEO_QUI, f), 'utf8');
  const r = await fetch(NUCLEO + f, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('risposta ' + r.status);
  return r.text();
}

const ambiente = { window: {} };
ambiente.window = ambiente;
require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'shared', 'js', 'suite-registry.js'), 'utf8'), ambiente);
const registro = ambiente.LogicaLab.apps;
/* I nomi delle app come nel resoconto di lezione: nel registro devono essere gli stessi dei tasselli (apps.js). */
const casa = {};
casa.window = casa;
require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'apps.js'), 'utf8'), casa);
registro.forEach(a => {
  const t = casa.LogicaLab.apps.find(x => x.id.endsWith('-' + a.id) || x.id.endsWith('-breadboard-' + a.id));
  const serie = (e, id) => ((e.LogicaLab.gruppi || []).find(g => g.id === id) || {}).titolo;
  ok(t && a.breve === t.breve && serie(ambiente, a.gruppo) === serie(casa, t.gruppo), a.id + ': nome breve e serie in suite-registry.js devono essere quelli di apps.js');
  ok(t && a.icon && a.icon === t.icon, a.id + ': in suite-registry.js serve lo stesso simbolo (icon) di apps.js, per il resoconto');
});
const idSuite = {};
idSuite.window = idSuite;
require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'shared', 'js', 'suite.js'), 'utf8'), idSuite);
ok(idSuite.LogicaLab.suite.lezioneComune === true, 'suite.js: manca lezioneComune: true');
ok(idSuite.LogicaLab.suite.concludiSchede === true, 'suite.js: manca concludiSchede: true');
let conGuscio = 0;
const pagine = ['index.html', ...fs.readdirSync(path.join(ROOT, 'apps')).map(a => 'apps/' + a + '/index.html').filter(f => fs.existsSync(path.join(ROOT, f)))];
pagine.forEach(nome => {
  const html = fs.readFileSync(path.join(ROOT, nome), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const trova = (testo, re) => [...testo.matchAll(re)].map(x => daRete(x[1]) ? x[1] : path.resolve(ROOT, path.dirname(nome), x[1]));
  const SCRIPT = /<script\b[^>]*?\ssrc=["']([^"']+)["']/g;
  const fogli = trova(html, /<link\b[^>]*?\shref=["']([^"']+)["']/g), script = trova(html, SCRIPT), inTesta = trova(html.split('</head>')[0], SCRIPT);
  /* Il posto del file nell'elenco, se c'è una volta sola ed è quello del nucleo; altrimenti -1. */
  function dalNucleo(elenco, cartella, file) {
    const dove = elenco.map((f, i) => nomeDi(f) === file ? i : -1).filter(i => i >= 0);
    const bene = dove.length === 1 && elenco[dove[0]] === NUCLEO + cartella + '/' + file;
    ok(bene, nome + ': ' + file + ' va caricato una volta sola, dal nucleo');
    return bene ? dove[0] : -1;
  }
  const primo = fogli.findIndex(f => !daRete(f));
  ['base.css', 'temi-suite.css', 'themes.css'].forEach(c => ok(dalNucleo(fogli, 'css', c) < primo, nome + ': ' + c + ' va caricato prima dei fogli di Circuiti'));
  const suite = inTesta.indexOf(path.join(ROOT, 'shared', 'js', 'suite.js')), settings = dalNucleo(inTesta, 'js', 'settings.js');
  ok(suite >= 0 && suite < settings, nome + ': nel <head> suite.js va caricato prima di settings.js');
  ok(script.filter(f => nomeDi(f) === 'suite.js').length === 1 && script.filter(f => nomeDi(f) === 'settings.js').length === 1, nome + ': suite.js e settings.js vanno caricati una volta sola');
  ok(dalNucleo(script, 'js', 'ui.js') < dalNucleo(script, 'js', 'personalizza.js'), nome + ': ui.js va caricato prima di personalizza.js');

  const mio = f => script.indexOf(path.join(ROOT, 'shared', 'js', f)), guscio = mio('suite-shell.js');
  /* Lezione comune: nella home e nelle app con il guscio, nell'ordine del README del nucleo («Lezione comune»). */
  if (nome === 'index.html' || guscio >= 0) {
    const misure = dalNucleo(inTesta, 'js', 'misure.js');
    ok(misure > suite && misure < settings, nome + ': nel <head> misure.js va caricato dopo suite.js e prima di settings.js');
    ['avatar.css', 'concludi.css'].forEach(c => dalNucleo(fogli, 'css', c));
    const lezione = ['suite-elenco', 'lesson-key', 'activity', 'lesson-key-ui', 'progress', 'session', 'session-ui', 'activity-code', 'consegna', 'activity-report',
      'header', 'default-lesson', 'default-lesson-ui', 'avatar'].map(f => dalNucleo(script, 'js', f + '.js'));
    const qr = script.indexOf(NUCLEO + 'vendor/qrcode.js');
    ok(lezione.every((p, i) => p >= 0 && (!i || p > lezione[i - 1])) && qr > lezione[6] && qr < lezione[7], nome + ': i file della lezione vanno caricati tutti, nell\'ordine del README del nucleo');
    const nomi = nome === 'index.html' ? script.indexOf(path.join(ROOT, 'apps.js')) : mio('suite-registry.js');
    ok(nomi >= 0 && nomi < lezione[2], nome + ': i nomi delle app vanno caricati prima di activity.js');
  }
  if (nome === 'index.html') ok(!/<header\b/.test(html) && /<body\b[^>]*data-root="\.\/"/.test(html), 'index.html: la testata è quella del nucleo (header.js), senza una propria');

  /* Testata, «Come si usa» e motto: solo le app con il guscio */
  if (guscio < 0) return;
  conGuscio++;
  const testata = dalNucleo(script, 'js', 'header.js'), layout = dalNucleo(script, 'js', 'layout.js');
  ok(testata > guscio && testata > dalNucleo(script, 'js', 'personalizza.js') && layout > testata, nome + ': header.js va caricato dopo suite-shell.js e personalizza.js, layout.js dopo header.js');
  /* Sessione: tiles.js crea la colonna dove il guscio mette le prove; il pulsante «Tutte le sessioni» lo mette la testata. */
  const sessione = ['session.js', 'certificate.js', 'session-text.js', 'session-sound.js', 'session-ui.js', 'tiles-core.js', 'time-bar.js', 'tiles.js'].map(f => dalNucleo(script, 'js', f));
  ok(sessione.every((p, i) => p >= 0 && (!i || p > sessione[i - 1])) && sessione[7] < guscio, nome + ': i file delle sessioni vanno caricati in ordine, prima di suite-shell.js');
  /* Scelta del grado: suggerimenti e scheda dal nucleo, dopo il guscio che crea #level. */
  const aiuti = dalNucleo(script, 'js', 'level-hints.js'), scheda = dalNucleo(script, 'js', 'grade-info.js');
  ok(aiuti > guscio && scheda > aiuti, nome + ': level-hints.js e grade-info.js vanno caricati dal nucleo, dopo suite-shell.js, in quest\'ordine');
  ok(mio('level-hints.js') < 0, nome + ': level-hints.js di Circuiti non deve tornare');
  ok(mio('session-ui.js') < 0, nome + ': session-ui.js di Circuiti non deve tornare');
  ok(mio('suite-registry.js') >= 0 && !script.includes(path.join(ROOT, 'apps.js')), nome + ': la testata legge suite-registry.js, non apps.js');
  const corpo = (html.match(/<body\b[^>]*>/) || [''])[0], dato = d => (corpo.match(new RegExp('data-' + d + '="([^"]*)"')) || [])[1];
  const id = (fs.readFileSync(path.join(ROOT, path.dirname(nome), 'app.js'), 'utf8').match(/const APP = \{\s*id: '([^']+)'/) || [])[1];
  ok(id && dato('app') === id && registro.some(a => a.id === id), nome + ': data-app (' + dato('app') + ') deve essere APP.id (' + id + ') e stare in suite-registry.js');
  ok(path.resolve(ROOT, path.dirname(nome), dato('root') || '.') === ROOT, nome + ': data-root deve portare alla radice della suite');
});
ok(conGuscio === 2, 'le app con il guscio devono essere due, trovate ' + conGuscio);

/* Testo ingrandito: quando la sessione va sotto (suite.css), breadboard e risposte non devono restare ferme in alto, o la coprono scorrendo la pagina. */
const stretta = (fs.readFileSync(path.join(ROOT, 'shared', 'css', 'suite.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').match(/@container pagina[^{]*\{((?:[^{}]*\{[^{}]*\})*)/) || [])[1] || '';
const regole = [...stretta.matchAll(/([^{}]*)\{([^{}]*)\}/g)];
['.game-col', '.side-panel'].forEach(c => ok(regole.some(r => r[1].includes(c) && /position:\s*static/.test(r[2])),
  'suite.css: con la sessione sotto, ' + c + ' deve scorrere con la pagina (position: static)'));

/* Le vecchie impostazioni di Circuiti non devono tornare. */
function codice(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? codice(path.join(dir, e.name)) : /\.(js|html|css)$/.test(e.name) && !/\.test\.js$/.test(e.name) ? [path.join(dir, e.name)] : []);
}
[...codice(path.join(ROOT, 'shared')), ...codice(path.join(ROOT, 'apps')), path.join(ROOT, 'index.html')].forEach(f => {
  const vecchio = fs.readFileSync(f, 'utf8').match(/circuit_suite_(common_settings|theme|app_)|suite-(high-contrast|font-large|reduced-motion)|\bTemi\./);
  ok(!vecchio, path.relative(ROOT, f) + ': usa ancora le vecchie impostazioni (' + (vecchio || [''])[0] + ')');
});

(async function () {
  try {
    const colori = await leggi('css/temi-suite.css'), temi = await leggi('css/themes.css');
    ['chiaro', 'scuro', 'caldo'].forEach(t => ok(colori.includes(':root[data-tema="' + t + '"]'), 'temi-suite.css: manca il tema ' + t));
    ok(temi.includes(':root[data-tema="contrasto"]'), 'themes.css: manca l\'alto contrasto');
  } catch (e) { ok(false, 'non riesco a leggere i fogli del nucleo (' + e.message + ')'); }
  console.log(errori ? errori + ' errori su ' + prove : 'OK: ' + prove + ' controlli su temi, impostazioni e testata, ' + pagine.length + ' pagine, nucleo ' + (qui ? '(cartella accanto)' : '(sito pubblicato)'));
  process.exitCode = errori ? 1 : 0;
})();
