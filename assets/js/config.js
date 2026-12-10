/* =========================================================
   CARNOVA — dati del locale
   Unico punto da aggiornare: tutte le pagine leggono da qui.
   Lasciare "" (stringa vuota) per i dati non ancora disponibili:
   il sito mostrerà "In arrivo" invece di un dato inventato.
   ========================================================= */

window.CARNOVA = {
  name: "Carnova",

  address: {
    street: "Via Palombarese km 18,800",
    locality: "",
    city: "Guidonia Montecelio",
    province: "RM",
    postalCode: "00012",
    mapsQuery: "Carnova braceria a vista, Via Palombarese km 18,800, Guidonia Montecelio RM"
  },

  // Link "Condividi" della scheda Google Maps del ristorante (es. https://maps.app.goo.gl/...).
  // Se compilato, tutti i link "Come arrivare" usano questo e portano dritti al locale.
  mapsUrl: "https://maps.app.goo.gl/i4wjaAGQwt81JYU38",

  // Formato visualizzato, es. "+39 06 1234 5678"
  phone: "+39 352 242 7457",
  // Solo cifre con prefisso internazionale, es. "393331234567"
  whatsapp: "",
  email: "ristorantecarnova@gmail.com",

  // Es. [{ days: "Martedì – Venerdì", time: "19:30 – 23:30" }, { days: "Sabato e Domenica", time: "12:30 – 15:00 · 19:30 – 23:30" }]
  hours: [
    { days: "Da martedì a sabato", time: "12:00-15:00 e 19:30-23:00" },
    { days: "Domenica", time: "12:00-15:00" },
    { days: "Lunedì", time: "chiuso" }
  ],

  // Fasce in cui si può prenotare, per giorno della settimana (0 = domenica ... 6 = sabato).
  // Usate dal modulo per avvisare se il giorno o l'ora scelti sono fuori orario.
  openings: {
    0: [["12:00", "15:00"]],
    1: [],
    2: [["12:00", "15:00"], ["19:30", "23:00"]],
    3: [["12:00", "15:00"], ["19:30", "23:00"]],
    4: [["12:00", "15:00"], ["19:30", "23:00"]],
    5: [["12:00", "15:00"], ["19:30", "23:00"]],
    6: [["12:00", "15:00"], ["19:30", "23:00"]]
  },

  social: {
    instagram: "https://www.instagram.com/ristorantecarnova/",  // URL completo
    facebook: "https://www.facebook.com/ristorantecarnova",
    tiktok: "https://www.tiktok.com/@ristorante_carnova"
  },

  booking: {
    // Endpoint che riceve il modulo in POST (JSON). Opzioni consigliate:
    // Formspree, Getform, webhook Make/Zapier, oppure un'API route su Vercel
    // che salva su Supabase / invia mail. Finché è vuoto il modulo
    // non invia nulla e invita a telefonare.
    endpoint: "",

    // Numero WhatsApp che riceve le prenotazioni (solo cifre, con 39 davanti).
    // Se compilato, il modulo apre WhatsApp con la comanda già scritta e ha la precedenza su endpoint.
    whatsapp: "393522427457",

    // Fasce orarie del modulo. Se vuoto, compare un campo orario libero.
    // Es. ["12:30", "13:00", "13:30", "19:30", "20:00", "20:30", "21:00", "21:30"]
    slots: [],

    maxGuests: 20
  }
};
