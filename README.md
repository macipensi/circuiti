# Circuiti

Suite di web app per allenarsi sui concetti base dei circuiti elettrici (breadboard inclusa). Pensata per ragazzi delle scuole medie. HTML + CSS + JavaScript classici, nessun build. La home e le app usano le parti comuni del [nucleo](https://github.com/macipensi/nucleo), caricate dal suo sito: qui non ce ne sono copie.

**Sito pubblicato:** https://macipensi.github.io/circuiti/

## Struttura

- `index.html` – home della suite: una fila di tasselli per serie, da `home.js` e `home.css` del nucleo (`https://macipensi.github.io/nucleo/v1/`)
- `.nojekyll` – file vuoto: GitHub Pages pubblica la cartella così com'è, senza Jekyll (serve per `apps/_template`)
- `apps.js` – serie e app della home, nel formato di Logica Lab (`gruppo`, `livello`, `breve`, `icon`, `pubblicata`, stato `ready`/`soon`)
- `shared/js/suite.js` – identità della suite per il nucleo: nome, motto, `chiaveFile`, logo, esempio e `chiave: 'circuiti'` (da non cambiare); la caricano tutte le pagine, nel `<head>`; `shared/css/home-adatta.css` – ritocchi alla home comune
- `shared/css` – colori e componenti comuni (`tokens.css`, `components.css`)
- Tutte le pagine caricano **dal nucleo** (`v1/css/`) `base.css`, `temi-suite.css` e `themes.css`, **prima** dei fogli di Circuiti; `shared/css/temi.css` li collega a Circuiti. Alcune correzioni in `components.css` e in cima a `suite.css` lasciano l'aspetto com'era
- Tutte le pagine caricano dal nucleo (`v1/js/`) anche `settings.js` (nel `<head>`, dopo `suite.js`), `ui.js` e `personalizza.js`: impostazioni, tema e dialog [finestre] «Personalizza» e «Impostazioni»
- Le app 01 e 02 caricano dal nucleo anche `levels.js`, `messages.js` e i file delle sessioni (`session.js`, `certificate.js`, `session-text.js`, `session-sound.js`, `session-ui.js`, `tiles-core.js`, `time-bar.js`, `tiles.js`), **prima** di `suite-shell.js`; se il nucleo non risponde si aprono lo stesso, senza sessioni e con le impostazioni iniziali; al posto della testata c'è un collegamento a «Tutte le app» e «Come si usa» resta in fondo alla pagina
- Le app 01 e 02 prendono dal nucleo anche la testata e il motto in fondo (`header.js`) e «Come si usa» (`layout.js`), caricati **dopo** `suite-shell.js`. In `<body>`, `data-app` è l'id dell'app in `shared/js/suite-registry.js` (`trainer`, `connector`), lo stesso delle sessioni: non quello di `apps.js`
- Le app 01 e 02 prendono dal nucleo la scelta del grado: `level-hints.js` (suggerimenti, avviso, Leggenda) e `grade-info.js` (scheda sotto il selettore), caricati **dopo** `suite-shell.js`, che crea `#level` e `#feedback`
- **Lezione comune** (dal 30 dicembre 2026): la home e le app 01 e 02 usano la stessa lezione di Logica Lab e Labirinti (chiave, avatar, «Concludi lezione», resoconto). `lezioneComune: true` in `shared/js/suite.js`; file e ordine sono quelli del README del nucleo, «Lezione comune», e li controlla `temi.test.js`. `shared/js/suite-registry.js` (nelle app) e `apps.js` (nella home) vanno caricati **prima** di `activity.js`, che registra i nomi delle app per il resoconto: `breve` e `gruppo` devono essere uguali nei due elenchi. La home ha la testata del nucleo (`header.js`). I progressi delle app 03–09 (`circuit_suite_progress_v1`) non fanno parte della lezione e «Concludi e cancella» non li tocca
- **«Concludi lezione» a schede** (`concludiSchede: true` in `suite.js`): il dialog a schede e il resoconto a striscia (anche quello di sessione) arrivano dal nucleo, README, «Concludi lezione a schede e resoconto a striscia». Il simbolo di ogni app nella striscia è `icon` di `suite-registry.js`, uguale a quello di `apps.js` (non ci sono loghi). In Circuiti ogni prova ha un solo tentativo: risulta «al primo colpo» o «non risolta»
- **Dati delle prove** (`misure.js`, `LLD2`): `suite-shell.js` apre una riga per ogni prova mostrata e la conclude con la risposta. Errore è la risposta sbagliata (Trainer) o la verifica fallita (Connector); la spiegazione non è un aiuto. Una prova lasciata in sospeso resta aperta e diventa «lasciata» solo quando si ricomincia un gruppo di prove. Mossa: una risposta nel Trainer; un filo teso, spostato o tolto nel Connector. Per ora senza codice dell'esercizio e senza versioni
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
- Sessioni di allenamento (obiettivo, 4 ore, pausa, «Resoconto di sessione», Traguardi, «Tutte le sessioni»): regole e parte visibile arrivano dal nucleo; il registro delle app è `shared/js/suite-registry.js`.
- **Pagina a tre colonne del nucleo** (`.play-layout--3`, dal 29 dicembre 2026): a sinistra la sessione (`tiles.js`) con sotto le 20 prove (`#prove-box`, in `.tiles-extra`), al centro la breadboard con sotto la casella del grado e la sua scheda, a destra la prova. `suite.css` ridefinisce solo le misure `--col-lato` e `--col-gioco`: nel nucleo la colonna centrale segue l'altezza dello schermo, qui la breadboard ha la precedenza. Nella colonna sinistra l'ordine è sessione, «Lezione», 20 prove. Sotto 1200 px sessione e Lezione stanno sopra la breadboard e le 20 prove sotto (`mettiProve()` in `suite-shell.js`). La tessera successiva resta «da fare» fino a «Prossima prova» (`html[data-schema-concluso]` ed evento `logicalab:schema`, impostati dal guscio). Il grado si registra con il nome («Passeggiata»), che si legge nel resoconto.
- **Pulsanti non disponibili (come in Logica Lab 1.34.0)**: un pulsante che adesso non serve («Verifica collegamento» senza fili, «Annulla» senza fili o a prova conclusa, «Lascia in sospeso» sull'ultima prova) non è più `disabled` ma resta visibile, tratteggiato e con `aria-disabled="true"`; se lo si preme (o si preme Invio per verificare), sotto i pulsanti compare la nota ««X» adesso non è disponibile. [motivo] Puoi usare: …». Il meccanismo è in `suite-shell.js` (`segnaDisponibile`, `mostraNotaNonDisponibile`, clic intercettato in fase di cattura): ogni pulsante porta `data-ll-name` e, se non disponibile, `data-ll-reason`; le app possono dare `verifyReason(q)` (motivo di «Verifica») e `altActions` (azioni che non sono pulsanti, es. «una delle risposte» nel Trainer). Gli stili sono quelli del nucleo (`.btn--unavailable`, `.zone-note`). In Circuiti non ci sono la scala dei tre aiuti né «Mostra la soluzione»: dopo la risposta la spiegazione e, dopo un errore, l'esempio svolto (impostazione «Mostra aiuto in caso di svista»).
- **Chi si allena** (uno studente o una coppia): i nomi appartengono alla sessione e spariscono con lei. Tutto arriva dal nucleo; per una coppia il resoconto e i Traguardi scrivono al plurale.
- Livello suggerito (`level-hints.js`, dal nucleo): avviso gentile se si sceglie un grado di difficoltà più alto di quello suggerito e, dopo una risposta, invito a provarne uno più alto o più facile, sotto il messaggio della prova. I **Traguardi** (4 prove su 5 consecutive risolte in una fascia) sostituiscono gli attestati di livello e il Diploma finale; a fine grado un dialog [finestra] chiede come continuare.
- **Scelta del grado** (dal 29 dicembre 2026): combobox [casella a discesa] `#level` con i soli nomi, sotto la breadboard. La scheda del grado legge `significato` e `dettagli` da `shared/js/suite-registry.js`. Cambiando grado dalla casella a prove iniziate il guscio chiede conferma (`confermaGrado()`); dal pulsante del suggerimento e dal dialog [finestra] di fine grado no. I cambi decisi dal programma passano da `scegliGrado()`, così il nucleo aggiorna avviso e scheda. Il guscio ridisegna solo `#feedback-mio`: ciò che il nucleo aggiunge in `#feedback` resta fino alla prova dopo.
- **Pausa tra due schemi** (dal 29 dicembre 2026): con «Prossima prova», «Lascia in sospeso», la scelta di una delle 20 prove e il cambio di grado la breadboard resta vuota per 1 secondo (`LogicaLab.pausa`, in `layout.js` del nucleo; vedi il README del nucleo). Il guscio passa da `conPausa()` e mette lì dentro tutti i cambi di stato. La pausa cerca `#board-wrap`; ciò che riguarda la prova di prima e sta fuori ha `data-pausa="nascondi"`: un elemento nuovo di questo tipo va segnato allo stesso modo. Senza nucleo si passa subito.
- **Colonna destra:** pulsanti, zone e messaggi con le classi del nucleo. Le tre risposte del Trainer sono neutre; quella scelta resta evidenziata.
- **Leggenda** (livello 4 di Connector, fascia `maestro` in `shared/js/suite-registry.js`) è l'unico grado di difficoltà che si apre con un patto: una sessione con obiettivo raggiunto, 10 prove di Impresa risolte, un obiettivo nella sessione di questa scheda (`maestroMancano`, nel nucleo comune). Se manca qualcosa, resta il grado di prima e la scheda lo spiega con il pulsante «Scegli un obiettivo»; quando è aperto compare un benvenuto con una comparsa morbida. Il Trainer non ha la Leggenda.
- Gradi di difficoltà crescenti, sempre aperti (si sceglie dove andare) e sempre rigiocabili. **Vocabolario comune con Logica Lab (nucleo 1.35.0):** la scala è Passeggiata, Sfida, Impresa, Leggenda (id interni `base`, `intermedio`, `avanzato`, `maestro`: non si rinominano, i numeri `'1'…'4'` restano nel registro, mentre a `record()` il guscio passa il nome); nei testi visibili non si scrive «livello» ma «grado di difficoltà» (la parola «Livello» è riservata a un futuro Livello vero, di competenze); l'unità è la **prova** (non «sfida»: Sfida è un grado). Sessioni salvate con i nomi vecchi continuano a funzionare (`fasciaDiLivello` conosce sia i numeri sia i nomi).
- Suggerimento sempre disponibile.
- Stesso aspetto (token CSS) e stessi moduli JS in tutte le app, così sembrano un unico set.

## «Personalizza» e Impostazioni

Sono quelle del nucleo, comuni alle altre suite. Le scelte valgono in tutte le pagine di Circuiti.

- **«Personalizza»** (home, app 01 e 02): temi Chiaro (predefinito), Scuro e Caldo. Il tema torna Chiaro dopo 4 ore senza usare le app.
- **«Impostazioni»** (app 01 e 02), tab [scheda] «Per tutte le app»: alto contrasto nero e giallo (prevale sul tema), colori per il daltonismo, carattere, dimensione e spazio del testo, animazioni. «Mostra il tempo», cornice e suoni della sessione sono nascosti in `suite-shell.js`, perché qui per ora non hanno effetto.
- **Tab [scheda] «Solo per questa app»**: suoni delle risposte, scorciatoie e ciò che si vede durante la prova. L'elenco è `APP_FIELDS` in `suite-shell.js`, registrato con `registerLocal()`; ogni app ha le proprie scelte e può aggiungere voci con `APP.extraSettings`, nel formato di `settings.js`.
- **Colori:** le app 01 e 02 usano classi Tailwind, che `shared/css/temi-app.css` collega al tema. **Se si usa una classe di colore nuova, va aggiunta lì.** I colori con un significato non cambiano; «giusto» segue i colori per il daltonismo (classe `prova-giusta`, e `feedback--ok` del nucleo).
- **Breadboard:** chiara nei tre temi, nera in alto contrasto (classi `bb-*`). Resoconto e Traguardi in PNG tengono i loro colori.
- **Testo ingrandito:** quando le tre colonne non ci stanno più, breadboard e risposte restano affiancate e l'avanzamento va sotto (in fondo a `suite.css`); lì le due colonne scorrono con la pagina, perché ferme in alto lo coprirebbero. Le misure dei testi vanno scritte in `rem`, non in `px`.

## Testata e spiegazioni

- **«Come si usa»** è un dialog [finestra] «Libro aperto» del nucleo. Il testo è `APP.rulesHTML`: i primi paragrafi vanno a sinistra, il resto a destra. Si apre da solo alla prima visita di ogni app, solo sopra 860 px (regola del nucleo).
- **Spiegazioni durante le prove** (`APP.intros`): stesso dialog [finestra]; il primo paragrafo va a sinistra. Senza il nucleo si leggono sotto i pulsanti.
- **Audio:** non c'è un pulsante; i suoni delle risposte si regolano in Impostazioni.

## Chiavi dei salvataggi

Le suite stanno allo stesso indirizzo e quindi usano lo stesso `localStorage`: ognuna ha chiavi proprie, mai condivise.

- **Lezione** (chiave, orari, avatar, elenco delle suite): `palestra.*`, in comune con le altre suite. La prima volta che Circuiti si apre dopo il 30 dicembre 2026 cancella le proprie sessioni e i progressi `circuiti.*` salvati prima; le impostazioni restano.
- **Sessioni:** `circuiti.*`. `session.js` (dal nucleo) ricava il prefisso da `LogicaLab.suite.chiave`, quindi `shared/js/suite.js` va caricato **prima**: senza, userebbe le chiavi di Logica Lab.
- **Suggerimenti sul grado di difficoltà:** `circuiti.hints.v1` (`sessionStorage`); scheda del grado aperta o chiusa: `circuiti.gradeinfo.v1`. **Impostazioni e tema:** `circuiti.settings.v1` e `circuiti.tema.v1`, scritte da `settings.js` del nucleo. **«Come si usa» già visto:** `circuiti.rules.v1`, scritta da `layout.js` del nucleo.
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
- Layout a tre fasce (avanzamento | area di lavoro | domanda), gradi di difficoltà da 20 prove, sempre aperti (si passa a un altro grado dalla casella), nessun punteggio, nessuna vita e nessuna ripartenza: una svista è solo un messaggio per riprovare. 


## Struttura condivisa (ramo `uniformare-app`)

Le app 01 e 02 usano lo stesso guscio:

- `apps/<app>/index.html` — pagina minima con `<div id="suite-root">`
- `apps/<app>/app.js` — motore dell'app e oggetto `APP` (testi, livelli, ganci)
- `shared/js/suite-shell.js` — barra laterale, gradi di difficoltà, prove in sospeso, impostazioni, spiegazioni, fine grado, audio
- `shared/js/breadboard.js` — disegno comune della breadboard
- `shared/css/suite.css` — stile comune; `tailwind.css` e `fonts.css` sono **generati**

Se aggiungi classi Tailwind nuove, rigenera il CSS: `npm install` (una volta) e `npm run build`.

## Carico ed esercizi

I criteri comuni alle suite stanno in [`metaprogetto01/didattica/carico-ed-esercizi.md`](https://github.com/macipensi/metaprogetto01/blob/main/didattica/carico-ed-esercizi.md) (repo privato): leggerlo prima di progettare una prova, senza copiarlo qui.

- **App:** dichiara che cos'è una mossa e quali sono i vincoli (o perché le misure non si applicano).
- **Prova:** ha i propri valori di Volume, Coordinazione, Spunti e Catena.
