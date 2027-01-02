/* Identità della suite Circuiti per le parti comuni del nucleo. La usano la home e le app 01 e 02,
   che la caricano prima di session.js (nucleo): da qui nascono le chiavi delle sessioni (`circuiti.*`).
   `chiave` separa i salvataggi delle suite (stanno allo stesso indirizzo) e non va cambiata. */
window.LogicaLab = window.LogicaLab || {};
LogicaLab.suite = {
  nome: 'Circuiti',
  motto: 'leggere, collegare e capire i circuiti',
  chiave: 'circuiti',
  chiaveFile: 'circuiti',
  logo: null,
  lezioneComune: true,          // la lezione, con chiave e resoconto, è la stessa delle altre suite (nucleo)
  concludiSchede: true,         // «Concludi lezione» a schede e resoconto a striscia (README del nucleo)
  esempio: { titolo: 'Breadboard Connector', pulsante: 'Verifica' }
};
