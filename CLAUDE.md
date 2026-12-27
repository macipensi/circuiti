# CLAUDE.md – Circuiti

Repo pubblico. Stato al 27 dicembre 2026. Da leggere insieme al `README.md`. ⚠ = non sicuro o non verificato.

## Come lavorare con me
- Rispondi in italiano.
- **Non agire senza il mio permesso:** di' cosa intendi fare e aspetta un ok esplicito.

## Stato
- Pubblicata su GitHub Pages da `main`: https://prof-pedrelli.github.io/circuiti/
- Funzionanti: 01 Breadboard Trainer e 02 Breadboard Connector (nate con Gemini, poi rifatte sul guscio comune). Le app 03–09 sono scheletri.
- Dopo il livello 4 del Connector sono arrivati sessioni, Traguardi, temi, «Come si usa», la home sul nucleo e le chiavi dei salvataggi separate da Logica Lab. Lo sviluppo di nuove app è fermo.
- I rami di lavoro risultano tutti uniti a `main`.

## Repo
| Repo (`prof-pedrelli/`) | Contenuto |
|---|---|
| `circuiti` (pubblico) | questa suite |
| `nucleo` (pubblico) | parti comuni delle suite, servite da `/nucleo/v1/` |
| `logica-lab` (pubblico) | altra suite; contiene `tools/sync-core.js`, che aggiorna `shared/core/` |
| `metaprogetto01` (privato) | decisioni e documenti comuni alle suite; nessun codice |

In `metaprogetto01` si scrive solo nella cartella `circuiti/`, previa mia conferma.

## Dipendenze
- **Solo la home usa il nucleo dal vivo:** `home.js` e `home.css`, con `apps.js` (formato di Logica Lab), `shared/js/suite.js` e `shared/css/home-adatta.css`.
- **App 01 e 02 usano copie in `shared/core/`.** L'originale è nel `nucleo` (`v1/js/`), come dice l'intestazione dei file. Si aggiornano da `logica-lab`, con `nucleo` accanto: `node tools/sync-core.js ../circuiti`; con `--check` non scrive e dice se sono uguali. Il 27 dicembre lo erano.
- `shared/css/temi-suite.css` coincide con quello del nucleo, intestazione a parte.
- **Due elenchi di app, entrambi in `LogicaLab.apps`:** `apps.js` (home, id come `01-breadboard-trainer`) e `shared/js/suite-registry.js` (sessioni, id `trainer` e `connector`).
- Nessuna API o server: tutto in `localStorage`/`sessionStorage`.

## Trappole
- **Chiavi dei salvataggi:** le suite stanno sullo stesso indirizzo, quindi ognuna ha chiavi proprie. Circuiti usa `circuiti.*` (sessioni e suggerimenti) e `circuit_suite_*` (impostazioni e tema), mai `logicalab.*`.
- **`suite.js` va caricato prima di `session.js`:** senza, le sessioni tornano nell'archivio di Logica Lab.
- **Prima di sincronizzare `shared/core/`** controlla l'effetto sulle sessioni; dopo, lancia `node shared/js/chiavi.test.js`. Non togliere l'intestazione dei file: `core.test.js` la controlla.
- **`apps/_template` è superato rispetto a 01 e 02:** non usa `suite-shell.js` né le sessioni, e `progress.js` blocca i gradi in sequenza, contro la regola «sempre aperti».
- **README in parte vecchio:** «Convenzioni delle app esistenti» (file singoli, CDN, non modificabili) non vale più; «ramo `uniformare-app`» è già unito; Netlify è stato sostituito da GitHub Pages.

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
| Chiavi proprie per ogni suite, mai condivise | sullo stesso indirizzo i dati si mescolavano |
| Le app 01 e 02 passeranno al nucleo dal vivo, un pezzo alla volta (27 dicembre 2026) | allineare l'architettura viene prima delle nuove app |

Le regole di progettazione sono nel README.

## Proposte (non decise)
Prossimi passi suggeriti da Claude, in ordine:
1. Aggiornare `_template` al guscio comune prima di iniziare le app 03–09.
2. Ripulire le parti vecchie del README.
3. Portare nel nucleo testata, sessioni, «Personalizza» e salvataggi (l'intento c'è, tempi e modi no).

Ramo separato e unione a `main` dopo il mio ok: ⚠ prassi usata più volte, non una regola fissa (il livello 4 è andato direttamente su `main`).

## Eseguire e testare
```sh
python3 -m http.server              # poi http://localhost:8000
node shared/js/temi.test.js
node shared/core/core.test.js
node shared/js/chiavi.test.js
npm install && npm run build        # solo per nuove classi Tailwind (⚠ non provato)
```
- La home carica il nucleo dal sito pubblicato: serve la rete, e le modifiche locali al nucleo non si vedono.
- Verificato il 27 dicembre (Node 22): i tre test passano. Sul sito pubblicato, app 01 e 02 e Logica Lab tengono sessioni separate, in entrambe le direzioni.
- ⚠ Non provati: uso completo delle app (nel Trainer solo una risposta con un clic, nel Connector solo da codice), PC di scuola, tocco.
- `chiavi.test.js` funziona con le copie e con il nucleo dal vivo: per i file dal vivo usa la cartella `nucleo` accanto a `circuiti`, se c'è, altrimenti il sito (serve la rete). Scrive quale ha usato.
- `core.test.js` controlla solo le copie: se le app non le usano più scrive «ATTENZIONE» al posto di «OK», ma non fallisce.
- I test coprono tema, nucleo e chiavi, non la logica delle due app.
