# Circuiti

Suite di web app per allenarsi sui concetti base dei circuiti elettrici (breadboard inclusa). Pensata per ragazzi delle scuole medie. HTML + CSS + JavaScript classici, nessun build. La home e le app usano le parti comuni del [nucleo](https://github.com/prof-pedrelli/nucleo), caricate dal suo sito: qui non ce ne sono copie.

**Sito pubblicato:** https://prof-pedrelli.github.io/circuiti/

## Struttura

- `index.html` – home della suite: una fila di tasselli per serie, da `home.js` e `home.css` del nucleo (`https://prof-pedrelli.github.io/nucleo/v1/`)
- `.nojekyll` – file vuoto: GitHub Pages pubblica la cartella così com'è, senza Jekyll (serve per `apps/_template`)
- `apps.js` – serie e app della home, nel formato di Logica Lab (`gruppo`, `livello`, `breve`, `icon`, `pubblicata`, stato `ready`/`soon`)
- `shared/js/suite.js` – identità della suite per il nucleo: nome, motto, `chiaveFile`, logo, esempio e `chiave: 'circuiti'` (da non cambiare); la caricano tutte le pagine, nel `<head>`; `shared/css/home-adatta.css` – ritocchi alla home comune
- `shared/css` – colori e componenti comuni (`tokens.css`, `components.css`)
- Tutte le pagine caricano **dal nucleo** (`v1/css/`) `base.css`, `temi-suite.css` e `themes.css`, **prima** dei fogli di Circuiti; `shared/css/temi.css` li collega a Circuiti. Alcune correzioni in `components.css` e in cima a `suite.css` lasciano l'aspetto com'era
- Tutte le pagine caricano dal nucleo (`v1/js/`) anche `settings.js` (nel `<head>`, dopo `suite.js`), `ui.js` e `personalizza.js`: impostazioni, tema e dialog [finestre] «Personalizza» e «Impostazioni»
- Le app 01 e 02 caricano dal nucleo anche `levels.js`, `messages.js`, `session.js` e `tiles-core.js` (`v1/js/`); se il nucleo non risponde si aprono lo stesso, senza sessioni e con le impostazioni iniziali; al posto della testata c'è un collegamento a «Tutte le app» e «Come si usa» resta in fondo alla pagina
- Le app 01 e 02 prendono dal nucleo anche la testata e il motto in fondo (`header.js`) e «Come si usa» (`layout.js`), caricati **dopo** `suite-shell.js`. In `<body>`, `data-app` è l'id dell'app in `shared/js/suite-registry.js` (`trainer`, `connector`), lo stesso delle sessioni: non quello di `apps.js`
- `shared/js/temi.test.js` – controlla in ogni pagina che ciò che serve a temi, impostazioni e testata arrivi dal nucleo, una volta sola e nell'ordine giusto
- `shared/js` – moduli comuni: `progress.js` (progressi), `feedback.js` (messaggi gentili), `ui.js` (header, barra dei gradi di difficoltà, caricamento JSON)
- `apps/_template` – modello da copiare per una nuova app
- `apps/NN-nome` – una cartella per app (`index.html`, `style.css`, `app.js`, `levels.json`)

## Percorso

1. Breadboard Trainer *(esistente)*
2. Breadboard Connector *(esistente)*
3. Circuito semplice
4. Componenti base
5. LED e resistore su breadboard
6. Serie e parallelo
7. Legge di Ohm
8. Leggere gli schemi
9. Trova l'errore

## Linee guida di progettazione

- Nessun timer, nessun punteggio negativo, nessun rosso: gli errori sono "riprova" in arancione.
- Sessioni di allenamento (obiettivo, 4 ore, Resoconto di allenamento): modello nel nucleo comune (`v1/js/session.js`, caricato dal nucleo), interfaccia in `shared/js/session-ui.js`, registro delle app in `shared/js/suite-registry.js`.
- **Nucleo, Logica Lab 1.37.0** (`session.js`): le prove ricordano aiuti, risposte da rivedere e soluzione se la suite li passa, e le sessioni di un’«attività» della modalità lezione di Logica Lab (stesso indirizzo su GitHub Pages; allora anche stesso archivio, oggi separato: vedi «Chiavi dei salvataggi») qui non compaiono e non vengono cancellate prima del tempo. Per Circuiti non cambia nulla a schermo.
- **Nucleo allineato a Logica Lab 1.35.0** (ultimo cambiamento: vocabolario dei gradi di difficoltà, `levels.js` e `messages.js`; `session.js` e `tiles-core.js` sono rimasti uguali dalla 1.27.1; `LogicaLab.lessico` in `shared/js/suite-registry.js` dà il nome «prova/prove» a ciò che si conta) — versione precedente: **1.27.1**: `session.js` ha ora anche la **pausa** (`pause()`, campi `pausedAt` e `pauses`; iniziare o riprendere una sessione mette in pausa quella attiva della stessa scheda), `messages.js` e `tiles-core.js` accettano un lessico opzionale (`LogicaLab.lessico`) che qui non c'è: Circuiti continua a dire «schemi». L'interfaccia di Circuiti non è cambiata (non ha ancora il pulsante «Metti in pausa»: la pausa automatica dopo 40 minuti e il riquadro «Hai una sessione in pausa» funzionano come prima). Solo le app 01 e 02 usano il nucleo.
- **Scheda della sessione (come in Logica Lab 1.33.0)**: nella card «La tua sessione» (`#session-panel`, colonna di sinistra) c'è una **fila di tessere numerate**, una per prova: ✓ risolta (indaco pieno), ✓ con aiuto e ○ esaminata (indaco chiaro con bordo), ▶ la prova in corso (bordo spesso e numero in grassetto), tratteggiata = da fare, e due tessere sfumate quando l'obiettivo non ha fine. Dopo una risposta la tessera successiva diventa «da fare» fino a «Prossima prova» (segnale `html[data-schema-concluso]` e evento `logicalab:schema`, impostati da `suite-shell.js`); un clic su una tessera conclusa ne scrive il dettaglio nella didascalia. Il codice è in `session-ui.js` (`disegnaTessere`) sopra `LogicaLab.tilesCore` (`tiles-core.js`, che le app 01 e 02 caricano dal nucleo); gli stili `ll-*` sono in `shared/css/suite.css`, scritti a mano perché `tailwind.css` è generato. Gli **avvisi** («Hai una sessione in pausa… Riprendila» e «Obiettivo raggiunto… Concludi la sessione / Continua») stanno dentro la card, non più in un riquadro a tutta larghezza sopra l'area di lavoro; non c'è più «Più tardi» né l'invito a iniziare una sessione (nella card vuota c'è il pulsante «Inizia una sessione»).
- **Pulsanti non disponibili e colonne ferme (come in Logica Lab 1.31.0 e 1.34.0)**: un pulsante che adesso non serve («Verifica collegamento» senza fili, «Annulla» senza fili o a prova conclusa, «Lascia in sospeso» sull'ultima prova) non è più `disabled` ma resta visibile, tratteggiato e con `aria-disabled="true"`; se lo si preme (o si preme Invio per verificare), sotto i pulsanti compare la nota ««X» adesso non è disponibile. [motivo] Puoi usare: …». Il meccanismo è in `suite-shell.js` (`segnaDisponibile`, `mostraNotaNonDisponibile`, clic intercettato in fase di cattura): ogni pulsante porta `data-ll-name` e, se non disponibile, `data-ll-reason`; le app possono dare `verifyReason(q)` (motivo di «Verifica») e `altActions` (azioni che non sono pulsanti, es. «una delle risposte» nel Trainer). Gli stili sono `.ll-unavail`, `.ll-action-note` in `suite.css`. Su schermi da 1024 px in su le tre colonne (`.ll-col`) restano ferme con altezza massima e, se il contenuto è più alto, scorrono dentro la colonna; sotto 1024 px resta una colonna sola. In Circuiti non ci sono la scala dei tre aiuti né «Mostra la soluzione»: dopo la risposta la spiegazione e, dopo un errore, l'esempio svolto (impostazione «Mostra aiuto in caso di svista»).
- **Chi si allena** (uno studente o una coppia): i nomi appartengono alla sessione e spariscono con lei (nel nucleo: `getWho()`, `setWho()`, campi `pair`, `names`, `name`). Il blocco con la scelta «Uno studente / Una coppia» e i due campi è `LogicaLab.sessionUI.whoBlock` (`session-ui.js`); lo usano la finestra «Inizia una sessione», il Resoconto, il Traguardo e il dialog [finestra] Impostazioni del nucleo. Per una coppia il Resoconto e i Traguardi scrivono al plurale.
- Livello suggerito (`shared/js/level-hints.js`, regole e messaggi del nucleo comune): avviso gentile se si sceglie un grado di difficoltà più alto di quello suggerito e, dopo una risposta, invito a provarne uno più alto o più facile. I **Traguardi** (4 prove su 5 consecutive risolte in una fascia) sostituiscono gli attestati di livello e il Diploma finale; a fine grado una finestra chiede come continuare.
- **Leggenda** (livello 4 di Connector, fascia `maestro` in `shared/js/suite-registry.js`) è l'unico grado di difficoltà che si apre con un patto: una sessione con obiettivo raggiunto, 10 prove di Impresa risolte, un obiettivo nella sessione di questa scheda (`maestroMancano`, nel nucleo comune). Se manca qualcosa, una nota lo spiega con il pulsante «Scegli un obiettivo»; quando è aperto compare un benvenuto con una comparsa morbida. Il Trainer non ha la Leggenda.
- Gradi di difficoltà crescenti, sempre aperti (si sceglie dove andare) e sempre rigiocabili. **Vocabolario comune con Logica Lab (nucleo 1.35.0):** la scala è Passeggiata, Sfida, Impresa, Leggenda (id interni `base`, `intermedio`, `avanzato`, `maestro`: non si rinominano, e i numeri `'1'…'4'` dei livelli restano quelli che il guscio passa a `record()`); nei testi visibili non si scrive «livello» ma «grado di difficoltà» (la parola «Livello» è riservata a un futuro Livello vero, di competenze); l'unità è la **prova** (non «sfida»: Sfida è un grado). Sessioni salvate con i nomi vecchi continuano a funzionare (`fasciaDiLivello` conosce sia i numeri sia i nomi).
- Suggerimento sempre disponibile.
- Stesso aspetto (token CSS) e stessi moduli JS in tutte le app, così sembrano un unico set.

## «Personalizza» e Impostazioni

Sono quelle del nucleo, comuni alle altre suite. Le scelte valgono in tutte le pagine di Circuiti.

- **«Personalizza»** (home, app 01 e 02): temi Chiaro (predefinito), Scuro e Caldo. Il tema torna Chiaro dopo 4 ore senza usare le app.
- **«Impostazioni»** (app 01 e 02), tab [scheda] «Per tutte le app»: alto contrasto nero e giallo (prevale sul tema), colori per il daltonismo, carattere, dimensione e spazio del testo, animazioni. «Mostra il tempo», cornice e suoni della sessione sono nascosti in `suite-shell.js`, perché qui per ora non hanno effetto.
- **Tab [scheda] «Solo per questa app»**: suoni delle risposte, scorciatoie e ciò che si vede durante la prova. L'elenco è `APP_FIELDS` in `suite-shell.js`, registrato con `registerLocal()`; ogni app ha le proprie scelte e può aggiungere voci con `APP.extraSettings`, nel formato di `settings.js`.
- **Colori:** le app 01 e 02 usano classi Tailwind, che `shared/css/temi-app.css` collega al tema. **Se si usa una classe di colore nuova, va aggiunta lì.** I colori con un significato non cambiano; «giusto» segue i colori per il daltonismo (classi `esito-giusto` e `prova-giusta`).
- **Breadboard:** chiara nei tre temi, nera in alto contrasto (classi `bb-*`). Resoconto e Traguardi in PNG tengono i loro colori.
- **Testo ingrandito:** quando le tre colonne non ci stanno più, breadboard e risposte restano affiancate e l'avanzamento va sotto (in fondo a `suite.css`). Le misure dei testi vanno scritte in `rem`, non in `px`.

## Testata e spiegazioni

- **«Come si usa»** è un dialog [finestra] «Libro aperto» del nucleo. Il testo è `APP.rulesHTML`: i primi paragrafi vanno a sinistra, il resto a destra. Si apre da solo alla prima visita di ogni app, solo sopra 860 px (regola del nucleo).
- **Spiegazioni durante le prove** (`APP.intros`): stesso dialog [finestra]; il primo paragrafo va a sinistra. Senza il nucleo si leggono sotto i pulsanti.
- **Audio:** non c'è un pulsante; i suoni delle risposte si regolano in Impostazioni.

## Chiavi dei salvataggi

Le suite stanno allo stesso indirizzo e quindi usano lo stesso `localStorage`: ognuna ha chiavi proprie, mai condivise.

- **Sessioni:** `circuiti.*`. `session.js` (dal nucleo) ricava il prefisso da `LogicaLab.suite.chiave`, quindi `shared/js/suite.js` va caricato **prima**: senza, userebbe le chiavi di Logica Lab.
- **Suggerimenti sul grado di difficoltà:** `circuiti.hints.v1` (`sessionStorage`). **Impostazioni e tema:** `circuiti.settings.v1` e `circuiti.tema.v1`, scritte da `settings.js` del nucleo. **«Come si usa» già visto:** `circuiti.rules.v1`, scritta da `layout.js` del nucleo.
- Le vecchie chiavi `circuit_suite_common_settings_v1`, `circuit_suite_theme_v1` e `circuit_suite_app_*` (fino al 28 dicembre 2026) non si leggono più. Resta in uso solo `circuit_suite_progress_v1` (`progress.js`, app 03–09).
- Circuiti non legge, non modifica e non cancella le chiavi `logicalab.*`. Le sessioni salvate lì prima della separazione non sono state trasferite: si cancellano comunque 4 ore dopo l'ultima attività.
- **Dopo una modifica agli script delle pagine o ai file comuni del nucleo** lancia `node shared/js/chiavi.test.js`: fallisce se tornano le chiavi di Logica Lab o se una pagina usa una copia dei file comuni.

## Aggiungere un'app

1. Copia `apps/_template` in `apps/NN-nome`.
2. Imposta `APP_ID` in `app.js` e titolo/gradi di difficoltà in `levels.json`.
3. Aggiungi la voce in `apps.js`; quando l'app è pronta metti `status: 'ready'` e `pubblicata` con il giorno in cui arriva su `main`.

## Pubblicazione

Sito statico, nessun build: il CSS compilato (`shared/css/tailwind.css`) e i font sono già nel repo. Tutti i percorsi sono relativi, quindi funziona anche in una sottocartella come `/circuiti/`: non scrivere percorsi che iniziano con `/`.

**GitHub Pages:** Settings → Pages → Source «Deploy from a branch», ramo `main`, cartella `/ (root)`. Si aggiorna da solo a ogni merge su `main`.

Sessioni e impostazioni stanno nel `localStorage` del browser, separato per ogni indirizzo: non si condividono con altre pubblicazioni della suite.

## Provarla in locale

`levels.json` e i moduli usano `fetch`/ES modules, quindi serve un server: `python3 -m http.server` e apri `http://localhost:8000`. Serve anche la rete, per le parti che arrivano dal nucleo. Su Netlify funziona direttamente (nessuna build).

## Convenzioni delle app esistenti

- Le app 01 e 02 sono file singoli (Tailwind CDN + Google Fonts) e restano così: non vengono modificate.
- Layout a tre fasce (avanzamento | area di lavoro | domanda), gradi di difficoltà da 20 prove, sempre aperti (si può passare a un altro grado con «Provalo»), nessun punteggio, nessuna vita e nessuna ripartenza: una svista è solo un messaggio per riprovare. 


## Struttura condivisa (ramo `uniformare-app`)

Le app 01 e 02 usano lo stesso guscio:

- `apps/<app>/index.html` — pagina minima con `<div id="suite-root">`
- `apps/<app>/app.js` — motore dell'app e oggetto `APP` (testi, livelli, ganci)
- `shared/js/suite-shell.js` — barra laterale, gradi di difficoltà, prove in sospeso, impostazioni, spiegazioni, fine grado, audio
- `shared/js/breadboard.js` — disegno comune della breadboard
- `shared/css/suite.css` — stile comune; `tailwind.css` e `fonts.css` sono **generati**

Se aggiungi classi Tailwind nuove, rigenera il CSS: `npm install` (una volta) e `npm run build`.

## Carico ed esercizi

I criteri comuni alle suite stanno in [`metaprogetto01/didattica/carico-ed-esercizi.md`](https://github.com/prof-pedrelli/metaprogetto01/blob/main/didattica/carico-ed-esercizi.md) (repo privato): leggerlo prima di progettare una prova, senza copiarlo qui.

- **App:** dichiara che cos'è una mossa e quali sono i vincoli (o perché le misure non si applicano).
- **Prova:** ha i propri valori di Volume, Coordinazione, Spunti e Catena.
