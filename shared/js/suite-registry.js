/* Suite Circuiti – registro delle app per le sessioni (nucleo comune: v1/js/session.js).
   `fasce` dice quale livello di ogni app corrisponde a Passeggiata (id 'base'), Sfida ('intermedio'), Impresa ('avanzato') e Leggenda ('maestro', dove c'è).
   Chiavi e identificatori restano quelli di sempre: cambiano solo i nomi che si leggono (scala comune in levels.js, nel nucleo).
   Gli identificatori dei livelli sono i numeri come testo ('1', '2', ...). A `record()` il guscio passa il nome del grado («Passeggiata»), che finisce nel resoconto:
   levels.js riconosce tutti e due, quindi valgono anche le sessioni salvate con i numeri.
   Gli `id` sono quelli di `APP.id` in apps/<app>/app.js.
   `breve`, `gruppo` e `icon` sono il nome sul tassello, la serie e il simbolo, come in apps.js: compaiono nel resoconto. Per questo il file va caricato
   prima di activity.js (nucleo), che registra i nomi appena si apre la pagina. */
window.LogicaLab = window.LogicaLab || {};

LogicaLab.gruppi = [{ id: 'breadboard', titolo: 'Breadboard' }];

LogicaLab.apps = [
  {
    id: 'trainer',
    title: 'Breadboard Trainer',
    breve: 'Riconosci i collegamenti', gruppo: 'breadboard', icon: '🔎',
    fasce: {
      base: { livello: '1', significato: '1–2 fili blu · 1 resistenza', dettagli: ['Alleni strisce, solco centrale e binari.'] },
      intermedio: { livello: '2', significato: '2–4 fili blu · 1–2 resistenze', dettagli: ['I percorsi sono fatti di più tratti.'] },
      avanzato: { livello: '3', significato: '4–5 fili blu · 2–3 resistenze', dettagli: ['Le reti sono articolate.'] }
    }
  },
  {
    id: 'connector',
    title: 'Breadboard Connector',
    breve: 'Collega i punti', gruppo: 'breadboard', icon: '🔌',
    fasce: {
      base: { livello: '1', significato: '1–2 collegamenti blu già presenti', dettagli: ['Aggiungi un solo filo verde.', 'Sfrutta le strisce orizzontali e i primi binari verticali.'] },
      intermedio: { livello: '2', significato: '3–4 collegamenti blu, percorsi multi-tratto', dettagli: ['Aggiungi un solo filo verde.', 'Ci sono percorsi multi-tratto e nodi ramificati.'] },
      avanzato: { livello: '3', significato: '5–6 collegamenti blu, reti articolate', dettagli: ['Aggiungi un solo filo verde.', 'Le reti sono articolate e i nodi complessi.'] },
      maestro: { livello: '4', significato: 'Due fili verdi e nodi intermedi', dettagli: ['Hai due fili verdi e devi passare da un nodo intermedio.', 'Dall\'ottava prova compare il punto C, dalla quindicesima anche D: non devono restare collegati ad A o B.', 'Ci vogliono pazienza e metodo.'] }
    }
  }
];
