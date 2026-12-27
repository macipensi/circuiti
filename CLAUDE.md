# CLAUDE.md – Circuiti

Repo pubblico. Stato al 27 dicembre 2026. Da leggere insieme al `README.md`. ⚠ = non sicuro o non verificato.

## Come lavorare con me
- Rispondi in italiano.
- **Non agire senza il mio permesso:** di' cosa intendi fare e aspetta un ok esplicito.

## Stato
- Pubblicata su GitHub Pages da `main`: https://prof-pedrelli.github.io/circuiti/
- Funzionanti: 01 Breadboard Trainer e 02 Breadboard Connector (nate con Gemini, poi rifatte sul guscio comune). Le app 03–09 sono scheletri.
- Sviluppo fermo dopo il livello 4 del Connector. L'ultimo lavoro è la home sul nucleo.
- I rami remoti risultano tutti uniti a `main`.

## Repo
| Repo (`prof-pedrelli/`) | Contenuto |
|---|---|
| `circuiti` (pubblico) | questa suite |
| `nucleo` (pubblico) | parti comuni delle suite, servite da `/nucleo/v1/` |
| `logica-lab` (pubblico) | origine di `shared/core/` e dei test del nucleo ⚠ non letto |
| `metaprogetto01` (privato) | decisioni e documenti comuni alle suite; nessun codice |

In `metaprogetto01` si scrive solo nella cartella `circuiti/`, previa mia conferma.

## Dipendenze
- **Solo la home usa il nucleo dal vivo:** `home.js` e `home.css`, con `apps.js` (formato di Logica Lab), `shared/js/suite.js` e `shared/css/home-adatta.css`.
- **App 01 e 02 usano copie in `shared/core/`.** `levels`, `messages` e `tiles-core` differiscono dal nucleo solo nell'intestazione. `session.js` è indietro: chiavi fisse e niente «rifai la prova» (`entry`, `replayResult`).
- `shared/css/temi-suite.css` coincide con quello del nucleo, intestazione a parte.
- **Due elenchi di app, entrambi in `LogicaLab.apps`:** `apps.js` (home, id come `01-breadboard-trainer`) e `shared/js/suite-registry.js` (sessioni, id `trainer` e `connector`).
- Nessuna API o server: tutto in `localStorage`/`sessionStorage`.

## Trappole
- **Archivio condiviso:** `shared/core/session.js` usa chiavi `logicalab.*`, non `circuiti.*`. Sullo stesso dominio le sessioni si mescolano con quelle di Logica Lab (⚠ non provato nel browser). Cambiare chiavi senza migrazione nasconde le sessioni già salvate.
- **Non sincronizzare `shared/core/`** (né con `sync-core.js` né copiando dal nucleo) senza prima controllare l'effetto sulle sessioni.
- **`apps/_template` è superato rispetto a 01 e 02:** non usa `suite-shell.js` né le sessioni, e `progress.js` blocca i gradi in sequenza, contro la regola «sempre aperti».
- **README in parte vecchio:** «Convenzioni delle app esistenti» (file singoli, CDN, non modificabili) non vale più; «ramo `uniformare-app`» è già unito; Netlify è stato sostituito da GitHub Pages.
- Il README del `nucleo` dice che Circuiti non lo usa ancora: ora lo usa per la home.

## Decisioni confermate da me
| Decisione | Perché |
|---|---|
| Un repo GitHub dedicato | voglio tutto su GitHub |
| Trainer e Connector in cima al percorso (01, 02) | ⚠ motivo non annotato |
| Le due app esistenti si possono modificare | ⚠ motivo non annotato |
| Grafica e meccaniche uniformi: modello il Connector, breadboard ispirata a Tinkercad, senza timer | uniformare le due app |
| Connector livello 4: vincoli uno alla volta | salita graduale |
| App 03–09 rimandate | per ora |
| Home dal nucleo, caricata e non copiata; il resto resta di Circuiti | ⚠ motivo non annotato |
| Il nucleo **non si modifica da qui**: se serve, fermati e dimmelo | ⚠ presumibile: un push su `main` del nucleo arriva subito a chi lo usa |

Le regole di progettazione sono nel README.

## Proposte (non decise)
Prossimi passi suggeriti da Claude, in ordine:
1. Separare le chiavi delle sessioni, con migrazione.
2. Aggiornare `_template` al guscio comune prima di iniziare le app 03–09.
3. Ripulire le parti vecchie del README.
4. Portare nel nucleo testata, sessioni, «Personalizza» e salvataggi (l'intento c'è, tempi e modi no).

Ramo separato e unione a `main` dopo il mio ok: ⚠ prassi usata più volte, non una regola fissa (il livello 4 è andato direttamente su `main`).

## Eseguire e testare
```sh
python3 -m http.server              # poi http://localhost:8000
node shared/js/temi.test.js
node shared/core/core.test.js
npm install && npm run build        # solo per nuove classi Tailwind (⚠ non provato)
```
- La home carica il nucleo dal sito pubblicato: serve la rete, e le modifiche locali al nucleo non si vedono.
- Verificato il 27 dicembre (Node 22): i due test passano; home, app 01, app 02, app 03 e `_template` si aprono senza errori JavaScript (con il nucleo preso da una copia locale).
- ⚠ Non provati: uso interattivo delle app, sito pubblicato, PC di scuola, tocco.
- I test coprono solo tema e nucleo, non la logica delle due app.
