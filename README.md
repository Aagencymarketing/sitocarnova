# Carnova — sito web

Sito statico (HTML/CSS/JS, nessuna build) per **Carnova — Braceria a vista**, Via Palombarese km 18,800, 00012 Guidonia Montecelio (RM).

## Struttura

| File | Contenuto |
|---|---|
| `index.html` | Intro col logo, hero con braci interattive (canvas), marquee dei tagli, i 4 passi "Dal banco alla brace" (desktop: affiancati; mobile: schede da scorrere col dito con pallini) con disegni a tratto, menù Experience con box "compreso" e cartellini da macelleria (su mobile e tablet: 3 miniature affiancate che si aprono al tocco, con "Torna ai menù"), bottone "Guarda il menù completo", Massimo (contatore 55+ anni), dove siamo |
| `menu.html` | Cartellini da macelleria appesi (i 3 menù, con cosa è compreso) e bottone "Guarda il menù completo" |
| `menu-completo.html` | La carta completa su lavagna (con salti alle categorie) e la lista dei vini |
| `chi-siamo.html` | Storia di Massimo (timeline che si accende allo scroll) e come lavoriamo |
| `contatti.html` | Info, mappa (caricata su consenso), **modulo prenotazione a forma di comanda** (precompilato dal cartellino scelto) |
| `privacy.html` | Informativa (noindex). Titolare: AR NOVA FOOD S.r.l.s., P.IVA 18692681002 |
| `assets/js/config.js` | **Unico punto da aggiornare**: telefono, email, orari, social, endpoint prenotazioni |

Caratteri: Gloock (titoli), Archivo (testo, anche in versione condensata), Kalam (scrittura a mano su lavagna/cartellini). Animazioni rispettano `prefers-reduced-motion`.

Header e footer sono ripetuti in ogni pagina: se si cambia la navigazione va aggiornata in tutti i file `.html`.

## Da completare

- [x] **Logo**: quello ufficiale dei proprietari (PDF vettoriale in `assets/brand/logo-carnova-originale.pdf`), renderizzato a 400 dpi e scontornato. `logo-carnova.png` (completo, hero), `logo-toro.png` (emblema), `logo-scritta.png` (scritta CARNOVA per header/footer). Se arriva un SVG vettoriale, sostituire mantenendo gli stessi nomi.
- [x] **Telefono**: +39 352 242 7457 (in `assets/js/config.js`).
- [x] **Orari**: mar–sab 12–15 e 19:30–23, dom 12–15, lun chiuso (`hours` e `openings` in `assets/js/config.js`; `openings` serve anche al modulo per bloccare giorni/ore di chiusura).
- [x] **Email e social**: ristorantecarnova@gmail.com, Facebook, Instagram, TikTok (`assets/js/config.js`). Icone nel footer e nel menu mobile, profili anche nel JSON-LD della home (`src/pages/index.html`).
- [x] **CAP / comune**: 00012 Guidonia Montecelio (RM), confermato dal cliente.
- [x] **Modulo prenotazioni**: arriva su WhatsApp al 352 242 7457 (`booking.whatsapp` in `config.js`). Il modulo apre WhatsApp con la comanda già scritta e il cliente preme invia: il sito non salva nessun dato. Se in futuro serve un invio automatico (email, gestionale), svuotare `booking.whatsapp` e impostare `booking.endpoint`: il modulo invia JSON in POST con `nome, telefono, email, data, orario, persone, menu, note, privacy, inviato_il, pagina`.
- [ ] **Foto**: in uso 3 foto vere (`foto-banco-brace.jpg`, `foto-tartare-fumo.jpg`, `foto-crudi.jpg`) ma in bassa risoluzione (287-382 px): sostituirle con gli originali dal telefono, stessi nomi. Le immagini generate con AI sono state rimosse.
- [x] **Carta e vini**: pagina `menu-completo.html` (sezioni `#carta` e `#vini`), trascritta da `menu_Carnova.pdf` e `Menù_vini_3.pdf` della titolare. In home e in `menu.html` restano in vista solo i 3 menù Experience, con il bottone "Guarda il menù completo".
- [x] Black Angus irlandese Sashi Beef pubblicato a €8,50 l'etto (sul PDF c'era "€85,00", corretto su indicazione dell'agenzia). Tartare con crema di carciofo pubblicata senza prezzo.
- [ ] **Coperto e servizio**: il PDF non li indica, da chiedere.
- [ ] **Citazione** "Da piccolo, il mio animale preferito era la bistecca": confermare con Massimo.
- [x] **Dati societari**: AR NOVA FOOD S.r.l.s., P.IVA 18692681002, sede legale Via degli Ontani 14, 00172 Roma. In privacy (`src/pages/privacy.html`), nel footer (`src/build.py`, FOOTER) e nel JSON-LD della home.
- [ ] **Art. 2250 c.c.**: per le società il sito dovrebbe riportare anche numero REA e capitale sociale. Da chiedere al commercialista e aggiungere nel footer.
- [ ] **Privacy**: validazione del consulente.

## Regole di scrittura

- Prezzi con € davanti: €35, €7.
- Numeri sempre in cifre (3 menù, 4 passi, 5:30), mai a parole.
- Niente puntini "·", lineette lunghe "—", puntini di sospensione "…" o frecce "→" nei testi: sono segni tipici dei testi generati con l'AI. Negli orari si usa il trattino normale (12:00-15:00).
- Evitare le costruzioni a effetto ripetute ("Niente X e niente Y", "non X ma Y").

## Cache

CSS e JS sono richiamati con `?v=AAAAMMGGhhmm` e serviti con `max-age=0, must-revalidate`: dopo ogni modifica a CSS/JS aggiornare il numero `v=` in tutti gli `.html` (cerca e sostituisci) per forzare il browser a riscaricarli.

## Modifiche dei proprietari in attesa di materiale

- [x] **Menù**: sono i 3 menù Carnova Experience delle locandine ufficiali (Tagliata €35, Filetto €39, Costata e Fiorentina €45; antipasti, contorno a scelta e acqua compresi). Non esiste un PDF a parte. Le locandine non vanno pubblicate: le foto sono generate con AI.
- [x] **Link Google Maps**: `mapsUrl` in config.js = link "Condividi" della scheda Google (usato da tutti i "Come arrivare").

## Come si modifica (importante)

Le pagine `.html` nella radice **sono generate**: non vanno modificate a mano, altrimenti la build successiva sovrascrive le modifiche.

- Testi delle pagine: `src/pages/*.html`
- Header, footer, `<head>`, i 3 cartellini dei menù Experience: `src/build.py` (variabili `HEAD`, `header()`, `FOOTER`, `TAGS`)
- Carta e vini (pagina `menu-completo.html`): `src/carta.py`
- Indirizzo, telefono, orari, link Maps, social, endpoint prenotazioni: `assets/js/config.js` (non serve la build)
- Stile: `assets/css/style.css`; animazioni e logica: `assets/js/main.js`

Dopo ogni modifica in `src/`:

```bash
python3 src/build.py
```

La build genera anche `sitemap.xml` (tutte le pagine tranne quelle in `noindex`) e aggiunge in ogni pagina `canonical` e `og:url` sul dominio ufficiale (`SITE` in `src/build.py`, oggi `https://ristorantecarnova.it`). `robots.txt` e l'immagine di anteprima per WhatsApp e Facebook (`assets/img/og-carnova.jpg`, 1200x630) stanno nella radice e in `assets/img`.

Se cambiano CSS o JS, aggiornare prima il numero `?v=` in `src/build.py` (vedi **Cache**), poi rilanciare la build.

`src/materiale/` contiene i PDF originali di carta e vini della titolare. `src/tools/` contiene gli script usati per scontornare il logo dal PDF. La cartella `src/` non viene pubblicata (`.vercelignore`).

## Sviluppo locale

```bash
python3 -m http.server 8000
```

## Deploy

Vercel, progetto statico: nessun build command su Vercel (la build si lancia in locale e si committano gli `.html` generati), output directory = root. Ogni push sul branch di produzione pubblica il sito su carnova.vercel.app. `vercel.json` abilita gli URL puliti (`/menu`, `/contatti`).
