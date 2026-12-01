# Carnova — sito web

Sito statico (HTML/CSS/JS, nessuna build) per **Carnova — Braceria a vista**, Via Palombarese km 18,800, Santa Lucia.

## Struttura

| File | Contenuto |
|---|---|
| `index.html` | Home: hero, il rito (banco → brace), 3 menù Experience, Massimo, antipasti, alla carta, trasparenza, CTA |
| `menu.html` | Menù Experience completi + carta a peso (senza prezzi, da confermare) |
| `chi-siamo.html` | Storia di Massimo, metodo, famiglia |
| `contatti.html` | Info, mappa (caricata su consenso), **modulo prenotazione** |
| `privacy.html` | Bozza informativa (noindex), da completare con i dati del titolare |
| `assets/js/config.js` | **Unico punto da aggiornare**: telefono, email, orari, social, endpoint prenotazioni |

Header e footer sono ripetuti in ogni pagina: se si cambia la navigazione va aggiornata in tutti i file `.html`.

## Da completare

- [x] **Logo**: scontornato dal file originale. `logo-carnova.png` (completo, hero), `logo-toro.png` (emblema), `logo-scritta.png` (scritta CARNOVA per header/footer). Se arriva un SVG vettoriale, sostituire mantenendo gli stessi nomi.
- [ ] **Telefono, email, orari, social** → `assets/js/config.js` (finché vuoti il sito mostra "In arrivo").
- [ ] **CAP / comune** (00013 Fonte Nuova): da verificare con il cliente.
- [ ] **Modulo prenotazioni**: impostare `booking.endpoint` in `config.js` (Formspree, webhook Make/Zapier o API route Vercel + Supabase). Il modulo invia JSON in POST con: `nome, telefono, email, data, orario, persone, menu, note, privacy, inviato_il, pagina`. Opzionale: `booking.slots` per le fasce orarie.
- [ ] **Foto reali** (Massimo al banco, brace, sala, famiglia): le immagini attuali sono ritagli dei poster promozionali, segnaposto marcati `<!-- FOTO: ... -->`.
- [ ] **Prezzi alla carta** in `menu.html` quando il listino è definitivo.
- [ ] **Citazione** "Da piccolo, il mio animale preferito era la bistecca": confermare con Massimo.
- [ ] **Privacy**: dati del titolare + validazione del consulente.

## Sviluppo locale

```bash
python3 -m http.server 8000
```

## Deploy

Vercel, progetto statico: nessun build command, output directory = root. `vercel.json` abilita gli URL puliti (`/menu`, `/contatti`).
