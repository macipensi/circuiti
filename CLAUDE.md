# CLAUDE.md – Circuiti

Repo pubblico. Stato al 29 dicembre 2026. Da leggere insieme al `README.md`. ⚠ = non sicuro o non verificato.

## Come lavorare con me
- Rispondi in italiano.
- **Non agire senza il mio permesso:** di' cosa intendi fare e aspetta un ok esplicito.
- Regole comuni in metaprogetto01/regole/: segui comunicazione.md e git.md; leggi com_main.md e git_main.md per sapere come lavora il MetaProgetto, che soltanto li applica. Se non hai quel repo, dillo a prof.

## Stato
- Pubblicata su GitHub Pages da `main`: https://macipensi.github.io/circuiti/
- Funzionanti: 01 Breadboard Trainer e 02 Breadboard Connector (nate con Gemini, poi rifatte sul guscio comune). Le app 03–09 sono scheletri.
- Dopo il livello 4 del Connector sono arrivati sessioni, Traguardi, temi, «Come si usa», la home sul nucleo e le chiavi dei salvataggi separate da Logica Lab. Lo sviluppo di nuove app è fermo.
- I rami di lavoro risultano tutti uniti a `main`.

## Repo
| Repo (`macipensi/`) | Contenuto |
|---|---|
| `circuiti` (pubblico) | questa suite |
| `nucleo` (pubblico) | parti comuni delle suite, servite da `/nucleo/v1/` |
| `logica-lab` (pubblico) | altra suite |
| `metaprogetto01` (privato) | decisioni e documenti comuni alle suite; nessun codice |

In `metaprogetto01` si scrive solo nella cartella `circuiti/`, previa mia conferma.

## Dipendenze
- **La home usa dal nucleo dal vivo** `home.js` e `home.css`, con `apps.js` (formato di Logica Lab), `shared/js/suite.js` e `shared/css/home-adatta.css`.
- **App 01 e 02 caricano dal nucleo dal vivo** anche `levels.js`, `messages.js`, `tiles-core.js` (dal 27 dicembre 2026), `session.js` (dal 28 dicembre 2026) e la parte visibile delle sessioni (dal 29 dicembre 2026: `certificate.js`, `session-text.js`, `session-sound.js`, `session-ui.js`, `time-bar.js`, `tiles.js`), tutti prima di `suite-shell.js`. Una modifica su `main` del nucleo ci arriva subito.
- **Scelta del grado (dal 29 dicembre 2026):** le app 01 e 02 caricano dal nucleo `level-hints.js` e `grade-info.js`, dopo `suite-shell.js`, che crea `#level` e `#feedback`. Le righe della scheda sono in `suite-registry.js` (`dettagli`).
- **Lezione comune (dal 30 dicembre 2026):** home e app 01 e 02 caricano dal nucleo chiave, lezione, avatar, resoconto di lezione e `misure.js`, nell'ordine del README del nucleo; `suite.js` ha `lezioneComune: true`. `suite-registry.js` e `apps.js` vanno caricati prima di `activity.js`. La lezione sta in `palestra.*`, in comune con Logica Lab e Labirinti: «Concludi e cancella» vale per tutte le suite. I dati delle prove li registra il guscio (`apriDati`, `lasciaDati` in `suite-shell.js`); le app segnano solo mosse e «Annulla». Senza codice dell'esercizio, e senza versioni: Circuiti non ha `version.js`.
- **«Concludi lezione» a schede:** acceso con `concludiSchede: true` in `suite.js`; dialog e striscia sono del nucleo. La striscia prende il simbolo da `icon` di `suite-registry.js`: ogni nuova app con sessioni ne ha bisogno.
- **Base comune, «Personalizza» e Impostazioni (dal 28 dicembre 2026):** tutte le pagine caricano dal nucleo `base.css`, `temi-suite.css` e `themes.css`, prima dei fogli di Circuiti, e `settings.js`, `ui.js`, `personalizza.js`. Le voci solo di Circuiti sono registrate con `registerLocal()` in `suite-shell.js`.
- **Testata e «Come si usa» (dal 29 dicembre 2026):** le app 01 e 02 caricano dal nucleo `header.js` e `layout.js`, dopo `suite-shell.js`, che costruisce subito la pagina.
- **Pausa tra due schemi (dal 29 dicembre 2026):** il guscio chiama `LogicaLab.pausa` (in `layout.js`) con `conPausa()`; serve `#board-wrap` attorno alla breadboard. Ogni cambio di stato della prova va dentro la funzione, perché le 20 prove restano cliccabili durante la pausa.
- **Nessuna copia del nucleo:** `shared/core/` e `shared/css/temi-suite.css` sono state tolte il 28 dicembre 2026 (restano nella storia di Git). L'originale è nel `nucleo` (`v1/js/`, `v1/css/`). I test falliscono se una pagina torna a usare una copia.
- **Se il nucleo non risponde** le app 01 e 02 si aprono, ma senza sessioni, con i colori e le impostazioni iniziali; senza testata: una riga in alto lo dice e porta a «Tutte le app»; «Come si usa» resta in fondo alla pagina (provato il 29 dicembre).
- **Due elenchi di app, entrambi in `LogicaLab.apps`:** `apps.js` (home, id come `01-breadboard-trainer`) e `shared/js/suite-registry.js` (sessioni e testata, id `trainer` e `connector`). `data-app` nelle pagine usa questi ultimi: con gli altri la testata non trova il nome e le impostazioni dell'app si perdono.
- Nessuna API o server: tutto in `localStorage`/`sessionStorage`.

## Trappole
- **Chiavi dei salvataggi:** le suite stanno sullo stesso indirizzo, quindi ognuna ha chiavi proprie. Circuiti usa `circuiti.*`, mai `logicalab.*`. Delle vecchie `circuit_suite_*` è in uso solo `circuit_suite_progress_v1` (app 03–09); le altre non si leggono più.
- **`suite.js` va caricato prima di `settings.js` e `session.js`:** senza, impostazioni e sessioni tornano nell'archivio di Logica Lab.
- **`base.css`, `temi-suite.css` e `themes.css` vanno prima dei fogli di Circuiti:** dopo, ne cambierebbero l'aspetto. Una modifica a questi file nel nucleo arriva subito a tutte le pagine.
- **`prova.js` del nucleo** inizia una sessione anche qui: deve prima chiudere «Come si usa», che si apre da solo.
- **`.btn` e `.card` esistono sia nel nucleo sia in `components.css`:** le regole di Circuiti per `.btn` escludono i dialog [finestre] del nucleo; senza, le scelte in Impostazioni diventano illeggibili.
- **Alto contrasto:** `temi-suite.css` non ha i suoi colori; `temi.css` li ricava da `themes.css`.
- **Misure delle colonne:** la pagina è quella del nucleo; `suite.css` ridefinisce `--col-lato` e `--col-gioco`. Senza, a 1366 × 768 la colonna della breadboard scende a 440 px.
- **Testo ingrandito, sessione sotto la breadboard:** nel nucleo le colonne restano ferme in alto; in quel caso `suite.css` le fa scorrere con la pagina, altrimenti coprono «Inizia una sessione» (corretto il 29 dicembre 2026). A pagina ferma non si vede: prova sempre scorrendo.
- **Colore dei `.btn`:** `temi.css` dà il testo dei pulsanti pieni a ogni `.btn` di Circuiti, ma non dentro `.play-layout`, `.ll-header` e i dialog [finestre] del nucleo: lì sarebbe bianco su bianco.
- **Voce nascosta in Impostazioni:** «Mostra il tempo» (`suite-shell.js`), perché Circuiti è senza timer.
- **«Meno movimento» nel sistema operativo:** `base.css` ferma tutte le animazioni, anche i fori che pulsano. È voluto.
- **Se cambia `session.js` nel nucleo** controlla l'effetto sulle sessioni salvate e lancia `node shared/js/chiavi.test.js`.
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
| «Personalizza» e Impostazioni del nucleo; alto contrasto nero e giallo; tema e impostazioni salvati prima non trasferiti (28 dicembre 2026) | come le altre suite |
| In alto contrasto la breadboard è nera (28 dicembre 2026) | ⚠ motivo non annotato |

Le regole di progettazione sono nel README.

## Proposte (non decise)
Prossimi passi suggeriti da Claude, in ordine:
1. Aggiornare `_template` al guscio comune prima di iniziare le app 03–09.
2. Ripulire le parti vecchie del README.

Ramo separato e unione a `main` dopo il mio ok: ⚠ prassi usata più volte, non una regola fissa (il livello 4 è andato direttamente su `main`).

## Eseguire e testare
```sh
python3 -m http.server              # poi http://localhost:8000
node shared/js/temi.test.js
node shared/js/chiavi.test.js
npm install && npm run build        # solo per nuove classi Tailwind (⚠ non provato)
```
- Home e app caricano il nucleo dal sito pubblicato: serve la rete, e le modifiche locali al nucleo non si vedono.
- Verificato il 28 dicembre (Node 22): i due test passano. Il 27 dicembre, sul sito pubblicato, app 01 e 02 e Logica Lab tengono sessioni separate, in entrambe le direzioni.
- ⚠ Non provati: uso completo delle app (nel Trainer solo una risposta con un clic, nel Connector solo da codice), PC di scuola, tocco.
- `chiavi.test.js` legge i file comuni dalla cartella `nucleo` accanto a `circuiti`, se c'è, altrimenti dal sito (serve la rete), e scrive quale ha usato. Fallisce se una pagina, anche `apps/_template`, ne carica una copia.
- `temi.test.js` fa lo stesso, in tutte le pagine, per `base.css`, `temi-suite.css`, `themes.css`, `settings.js`, `ui.js` e `personalizza.js` (anche l'ordine); nelle app 01 e 02 anche per i file delle sessioni, `header.js`, `layout.js` e `data-app`.
- I test coprono tema, testata, nucleo e chiavi, non la logica delle due app.
