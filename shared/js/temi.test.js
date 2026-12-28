/* Test della durata del tema e di dove arrivano i suoi colori: node shared/js/temi.test.js
   Nelle app 01 e 02 anche base.css e themes.css devono arrivare dal nucleo, una volta sola e prima dei fogli di Circuiti.
   In ogni pagina temi-suite.css deve arrivare dal nucleo. Fallisce se una pagina ne usa una copia, non lo carica, lo carica due volte
   o dopo temi.css, o se il file non si trova o non ha tutti i temi. Il file si legge dalla cartella `nucleo` accanto a `circuiti`, se c'è, altrimenti dal sito (serve la rete). */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ORA = 60 * 60 * 1000;
let adesso = Date.UTC(2026, 11, 23, 9, 0);
class FakeDate extends Date { static now() { return adesso; } }
const m = {};
const localStorage = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
function pagina() {
  const root = { dataset: {}, classList: { contains: () => false } };
  const ctx = { document: { documentElement: root, addEventListener() {} }, localStorage, addEventListener() {}, Date: FakeDate };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'temi.js'), 'utf8'), ctx);
  return { T: ctx.Temi, root };
}

let errori = 0, prove = 0;
function ok(cond, msg) { prove++; if (!cond) { errori++; console.log('✗ ' + msg); } }

let p = pagina();
ok(p.root.dataset.tema === 'chiaro', 'predefinito: chiaro');
p.T.set('scuro');
ok(p.root.dataset.tema === 'scuro', 'si applica subito');
p.T.set('viola');
ok(p.T.get() === 'scuro', 'un tema sconosciuto si ignora');
adesso += 3 * ORA;
ok(pagina().T.get() === 'scuro', 'dopo 3 ore c\'è ancora');
adesso += 3 * ORA;
ok(pagina().T.get() === 'scuro', 'usando le app la durata riparte');
adesso += 5 * ORA;
ok(pagina().T.get() === 'chiaro' && !('circuit_suite_theme_v1' in m), 'dopo 4 ore di fermo torna chiaro');

/* ---------- Da dove arrivano i colori ---------- */
const ROOT = path.join(__dirname, '..', '..');
const COLLEGA = path.join(ROOT, 'shared', 'css', 'temi.css');
const NUCLEO = 'https://prof-pedrelli.github.io/nucleo/', NUCLEO_QUI = path.join(ROOT, '..', 'nucleo');
const qui = fs.existsSync(NUCLEO_QUI);
const vivo = f => f.startsWith(NUCLEO) && /^v\d+\/css\/temi-suite\.css$/.test(f.slice(NUCLEO.length));
async function leggi(f) {
  if (qui) return fs.readFileSync(path.join(NUCLEO_QUI, f.slice(NUCLEO.length)), 'utf8');
  const r = await fetch(f, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('risposta ' + r.status);
  return r.text();
}

(async function () {
  const pagine = ['index.html', ...fs.readdirSync(path.join(ROOT, 'apps')).map(a => 'apps/' + a + '/index.html').filter(f => fs.existsSync(path.join(ROOT, f)))];
  const usati = new Map();                                   // foglio -> pagine che lo caricano
  pagine.forEach(nome => {
    const html = fs.readFileSync(path.join(ROOT, nome), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    const fogli = [...html.matchAll(/<link\b[^>]*?\shref=["']([^"']+)["']/g)]
      .map(x => /^(https?:)?\/\//.test(x[1]) ? x[1] : path.resolve(ROOT, path.dirname(nome), x[1]));
    const suoi = fogli.filter(vivo), copie = fogli.filter(f => !vivo(f) && /(^|[\\/])temi-suite\.css([?#]|$)/.test(f));
    ok(!copie.length, nome + ': usa una copia di temi-suite.css invece del nucleo: ' + copie.map(f => /^(https?:)?\/\//.test(f) ? f : path.relative(ROOT, f)).join(', '));
    ok(suoi.length === 1, nome + ': temi-suite.css va caricato una volta sola, dal nucleo (ora ' + suoi.length + ')');
    ok(suoi.length > 0 && fogli.indexOf(suoi[0]) < fogli.indexOf(COLLEGA), nome + ': temi-suite.css va caricato prima di temi.css');
    if (/^apps\/0[12]-/.test(nome)) ['base.css', 'themes.css'].forEach(c => {
      const dove = fogli.map((f, i) => path.basename(f.replace(/[?#].*$/, '')) === c ? i : -1).filter(i => i >= 0);
      ok(dove.length === 1 && fogli[dove[0]] === NUCLEO + 'v1/css/' + c, nome + ': ' + c + ' va caricato una volta sola, dal nucleo');
      const primo = fogli.findIndex(f => !/^(https?:)?\/\//.test(f));
      ok(dove.length > 0 && dove.every(i => i < primo), nome + ': ' + c + ' va caricato prima dei fogli di Circuiti');
    });
    suoi.forEach(f => usati.set(f, [...(usati.get(f) || []), nome]));
  });
  for (const [f, chi] of usati) {
    console.log('temi-suite.css ' + 'dal nucleo ' + (qui ? '(cartella accanto)' : '(sito pubblicato)') + ', ' + chi.length + ' pagine su ' + pagine.length + ': ' +
      chi.map(n => n === 'index.html' ? 'home' : n.split('/')[1]).join(', '));
    try {
      const css = await leggi(f);
      p.T.TEMI.forEach(t => ok(css.includes(':root[data-tema="' + t[0] + '"]'), f + ': manca il tema ' + t[1]));
    } catch (e) { ok(false, 'non riesco a leggere ' + f + ' (' + e.message + ')'); }
  }
  console.log(errori ? errori + ' errori su ' + prove : 'OK: ' + prove + ' controlli sul tema');
  process.exitCode = errori ? 1 : 0;
})();
