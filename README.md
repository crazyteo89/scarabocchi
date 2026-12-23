# Scarabocchi

App di disegno e lettere per bambini piccoli. È una PWA: si gioca da qualsiasi browser (computer, tablet, telefono) e si può installare come app. Funziona offline, senza account e senza pubblicità.

## Cosa fa
- **Colori grandi**: 9 colori + arcobaleno, 4 pennelli (pennarello, pastello, spray, brillantini), 3 grandezze, gomma, secchiello, specchio (disegna uguale dai due lati), annulla, foglio nuovo (annullabile).
- **Timbri**: stella, cuore, sole, fiore, pesce, faccina, palloncino, farfalla, gatto, macchina, casa. Trascinando lasciano una scia.
- **Suoni**: note musicali mentre disegna (più acute in alto), pop sui timbri. Tutti sintetizzati, niente file.
- **Lettere dalla tastiera**: ogni tasto scrive la lettera grande sul foglio e la voce la legge ("bi, come Balena"); i numeri mostrano le stelline e vengono letti. Gli altri tasti mettono un timbro a caso.
- **Gioco ABC** (bottone in basso):
  - `A`: trova la lettera (tutte le 26) con la tastiera o toccando le tessere; se sbaglia le viene detto gentilmente quale ha premuto. Le tessere da toccare compaiono solo su touch (telefono, tablet).
  - `APE`: scrive lettera per lettera tutte le parole delle lettere più alcune extra.
  - `123`: conta gli oggetti toccandoli in qualsiasi ordine (o con un tasto qualsiasi). Si parte da 3 al massimo e si sale di 2 a ogni giro fino a 9, lasciando via via i numeri più piccoli e ricordando dove si era arrivati; non si può sbagliare.
  - `✏️`: ricalca la lettera col dito o col mouse, seguendo il pallino. Due lettere facili, poi tutte.
  - `🌈`: trova tutte le figure del colore detto dalla voce.
  - `🐮`: chi fa questo verso? Si tocca l'animale giusto tra due al primo giro, poi tra tre.
  - `🙈`: cucù, animali nascosti dietro i cespugli.
  - `🐘`: grande e piccolo; dal secondo giro, uno sì e uno no, tre misure in ordine.
  - I giri fatti sono ricordati: riaprendo l'app non si riparte dal facile.
  - In questi quattro non si può sbagliare: toccando un'altra figura la voce dice cos'è e ripete la domanda. Da tastiera va bene qualsiasi tasto.
- Le parole sono in `js/lettere.js`: ogni lettera può averne più d'una e la tastiera le alterna.
- **Disegni da colorare**: 24 contorni pronti (sole, casa, gatto, pesce, fiore, albero, macchina, farfalla, palloncino, mela, barca, stella, nuvola, coccinella, tartaruga, lumaca, balena, razzo, pianeta, treno, gelato, fungo, ombrello, pupazzo di neve) da riempire col secchiello, più eventuali pagine personali in `disegni/` (solo in locale, escluse da git).
- **Menu genitori**: tieni premuto il lucchetto in alto a destra per 2 secondi. Salva il disegno in PNG, carica un'immagine da colorare (resa in bianco e nero), attiva/disattiva suoni, voce e blocco, sceglie complimenti al femminile o al maschile. Il lucchetto c'è anche nel gioco.
- L'ultimo disegno resta salvato e torna alla riapertura.

## Pubblicazione e installazione
L'app va servita da un indirizzo `https://`, ad esempio GitHub Pages: nelle impostazioni del repository, Pages → Deploy from a branch → `main` / root.

Poi, dal link pubblico:
- **Mac/PC (Chrome o Edge)**: icona "Installa" nella barra degli indirizzi.
- **iPad/iPhone (Safari)**: Condividi → Aggiungi alla schermata Home.
- **Android (Chrome)**: menu ⋮ → Installa app.

Dopo la prima apertura funziona anche offline.

Per provarla in locale (evita la 8080):
```bash
python3 -m http.server 4747
```
e apri `http://localhost:4747`.

## Dispositivi supportati
Browser recenti (iPad e iPhone da iOS 13 circa, Android, Mac/PC). Sui dispositivi troppo vecchi, come l'iPad di prima generazione, compare solo un avviso.


## Blocco anti-uscita: cosa copre
Con il blocco attivo l'app va a schermo intero, cattura Esc (in Chrome per uscire va tenuto premuto), blocca zoom, menu col tasto destro e scorciatoie con ⌘/Ctrl, e chiede conferma prima di chiudere la finestra.
Non può bloccare i comandi di sistema del Mac (⌘Tab, ⌘Q, Mission Control): per quelli conviene attivare in Chrome "Avvisa prima di uscire" e, se serve, un account utente separato per la bambina.

## Voce
Usa la sintesi vocale del dispositivo e sceglie da sola la più naturale disponibile: Premium, poi Migliorata, poi "Google italiano" (Chrome, serve internet), poi le altre italiane.
- **Mac**: Impostazioni di Sistema → Accessibilità → Contenuti letti → Voce di sistema → Gestisci voci → Italiano: scarica *Federica (Premium)* o *Alice (Migliorata)*.
- **iPad/iPhone**: Impostazioni → Accessibilità → Contenuti letti → Voci → Italiano: scarica una voce Premium o Migliorata.

## Struttura
- `index.html`, `css/stile.css`
- `js/app.js` foglio, strumenti, tastiera, blocco e menu genitori
- `js/gioco.js` giochi: lettere, parole, conta, ricalca, colori, versi, cucù, grande e piccolo
- `js/ricalco.js` tratti delle lettere da ricalcare
- `js/lettere.js` alfabeto, parole, figure dei giochi e voce
- `js/timbri.js`, `js/riempi.js`, `js/suoni.js`, `js/archivio.js`
- `sw.js`, `manifest.webmanifest`, `icone/`

Quando modifichi i file, aumenta la versione `CACHE` in `sw.js` così l'app installata si aggiorna.
