/* Controllo del nucleo comune copiato dal nucleo (repo nucleo, v1/js/): node shared/core/core.test.js
   Verifica solo che i file si carichino e funzionino qui; le prove complete stanno in Logica Lab.
   Controlla le copie: se le app 01 e 02 non le caricano più, lo dice con un avviso al posto di «OK» (non è un errore: le copie restano
   per tornare indietro). I file presi dal nucleo dal vivo li prova shared/js/chiavi.test.js. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const store = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; };
const ctx = {
  window: {}, localStorage: store(), sessionStorage: store(), CustomEvent: function (t) { this.type = t; },
  document: { hidden: false, addEventListener() {}, dispatchEvent() {} }, addEventListener() {}, setInterval() { return 0; }
};
ctx.window = ctx; vm.createContext(ctx);
ctx.LogicaLab = { apps: [{ id: 'trainer', title: 'T', fasce: { base: { livello: '1' }, intermedio: { livello: '2' }, avanzato: { livello: '3' } } }] };
const COPIE = ['levels.js', 'messages.js', 'tiles-core.js', 'session.js'];
COPIE.forEach(f => {
  const src = fs.readFileSync(path.join(__dirname, f), 'utf8');
  if (!/^\/\* FILE COPIATO DAL NUCLEO/.test(src)) throw new Error(f + ': manca l\'intestazione di file copiato');
  vm.runInContext(src, ctx, { filename: f });
});
const L = ctx.LogicaLab;
let ko = 0, n = 0;
function ck(c, m) { n++; if (!c) { ko++; console.log('KO:', m); } }
ck(L.levels.elenco().map(f => f.id).join() === 'base,intermedio,avanzato,maestro', 'fasce');
ck(L.levels.suggerimento('base', [1, 1, 1, 1, 1].map(() => ({ risolto: true, senzaAiuti: true }))) === 'su', 'suggerimento su');
ck(L.levels.maestroMancano({}).length === 3, 'Maestro: manca tutto');
ck(typeof L.messages.say === 'function', 'messaggi');
const r = L.tilesCore.build({ goal: { type: 'schemi', n: 3 }, path: [{ solved: true, helped: false }] });
ck(r.tiles.map(t => t.kind).join() === 'risolto,corso,fare', 'tessere: ' + r.tiles.map(t => t.kind));
L.session.start({ name: 'Prova', goal: { type: 'schemi', n: 2 } });
L.session.record({ app: 'trainer', appTitle: 'T', level: '1', solved: true, helped: false });
L.session.record({ app: 'trainer', appTitle: 'T', level: '1', solved: false, helped: false });
const sm = L.session.summary();
ck(sm.total === 2 && sm.solved === 1 && sm.path[0].fascia === 'base', 'sessione: registra le sfide con la fascia');
ck(L.session.goalStatus(sm).reached, 'sessione: obiettivo raggiunto');

/* Quali copie caricano davvero le app? */
const avvisi = [];
['01-breadboard-trainer', '02-breadboard-connector'].forEach(app => {
  const dir = path.join(__dirname, '..', '..', 'apps', app);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const script = [...html.matchAll(/<script src="([^"]+)"/g)].map(x => x[1]);
  COPIE.filter(f => !script.some(s => path.resolve(dir, s) === path.join(__dirname, f))).forEach(f => {
    const vivo = script.find(s => /^https?:.*\/nucleo\//.test(s) && s.endsWith('/' + f));
    avvisi.push(app + ': non usa la copia di ' + f + (vivo ? ', la prende dal nucleo dal vivo' : ' e non la prende nemmeno dal nucleo'));
  });
});
avvisi.forEach(a => console.log('AVVISO:', a));

if (ko) console.log(ko + ' KO su ' + n);
else if (avvisi.length) console.log('ATTENZIONE: le copie funzionano (' + n + ' controlli), ma le app non le usano tutte: per i file dal vivo vale node shared/js/chiavi.test.js');
else console.log('OK ' + n + ' controlli sul nucleo');
process.exit(ko ? 1 : 0);
