# Dati della carta e dei vini, dai PDF della titolare (menu_Carnova.pdf, Menù_vini_3.pdf).
# Prezzi con la virgola e € davanti. Voci da confermare: vedi DA_CONFERMARE in fondo.

def item(name, price, note=""):
    small = f"<small>{note}</small>" if note else ""
    if not price:
        return f'<li><span class="name">{name}{small}</span></li>'
    return f'<li><span class="name">{name}{small}</span><span class="dots"></span><span class="p">{price}</span></li>'

def group(gid, title, items, note="", subs=None):
    out = [f'<div class="carta-group" id="{gid}">', f'<h3 class="carta-h">{title}</h3>']
    if note:
        out.append(f'<p class="carta-note">{note}</p>')
    if items:
        out.append('<ul class="lav-items">' + "".join(item(*i) for i in items) + "</ul>")
    for st, snote, sitems in subs or []:
        out.append(f'<h4 class="carta-sub">{st}</h4>')
        if snote:
            out.append(f'<p class="carta-note">{snote}</p>')
        out.append('<ul class="lav-items">' + "".join(item(*i) for i in sitems) + "</ul>")
    out.append("</div>")
    return "\n".join(out)

E = "l'etto"
GROUPS = [
    ("c-antipasti", "Antipasti", [
        ("Antipasto Carnova crudo e cotto", "€28", "3 portate di crudo e 5 di cotto"),
        ("Antipasto Carnova cotto", "€18", "5 portate"),
        ("Mozzarella di bufala di Battipaglia DOP e prosciutto di Parma 18/24 mesi", "€18"),
        ("Tagliere di salumi e formaggi del territorio", "€12 per 2<br>€18 per 4", "con mostarde artigianali"),
        ("Focaccia di pinsa romana", "€5,50"),
        ("Spiedino di castagne e pancetta affumicata", "€4", "al pezzo, cotto alla brace"),
        ("Spiedino di filetto danese e lardo di Pata Negra", "€6", "al pezzo"),
    ], "", None),
    ("c-bruschette", "Bruschette", [
        ("Bruschetta alla salsiccia", "€4", "la salsiccia la facciamo noi, 100% maiale, senza conservanti e coloranti"),
        ("Bruschetta al lardo di Pata Negra", "€4"),
        ("Bruschetta al pomodoro", "€2,50"),
    ], "", None),
    ("c-fritti", "Fritti", [
        ("Supplì al ragù di manzo", "€2"),
        ("Fiore di zucca", "€3"),
        ("Crocchè Carnova", "€5", "con crema cacio e pepe al miele d'acacia e guanciale"),
        ("Buccia di patate", "€5"),
        ("Patate a bastoncino", "€5"),
        ("Patate a sfoglia", "€5"),
    ], "tutti fatti in casa", None),
    ("c-crudi", "I crudi", [
        ("Poker di crudo", "€18", "2 tartare di filetto danese, 1 carpaccio di controfiletto danese e sticky rice"),
        ("Tartare di filetto di manzo tagliata al coltello", "€18"),
        ("Tartare di filetto di manzo tagliata al coltello", "", "con crema di carciofo alla romana e mirepoix di carciofi"),
        ("Carpaccio di filetto di manzo", "€18", "pesto di rucola, datterino, scaglie di grana e glassa di aceto balsamico DOP"),
        ("Carpaccio di filetto di manzo affumicato al legno di melo", "€18", "olio EVO agli agrumi, granella di nocciole e vellutata di pere"),
    ], "", None),
    ("c-primi", "Primi", [
        ("Fettuccine Carnova", "€12", "pasta all'uovo con fiori di zucca, zucchine, guanciale e pecorino romano"),
        ("Fettuccine ai funghi porcini", "€12"),
        ("Tonnarelli con 'nduja di Spilinga, menta e pecorino romano", "€12", "la migliore 'nduja calabrese, lavorata a mano"),
        ("Rigatoni alla carbonara", "€12"),
        ("Fettuccine al ragù di manzo", "€12"),
        ("Tonnarelli alla gricia", "€12"),
        ("Rigatoni all'amatriciana", "€12"),
        ("Tonnarelli cacio e pepe", "€12"),
    ], "della tradizione romana, e non solo", None),
    ("c-carne", "La carne", [], "", [
        ("Filetto di manzo danese", "il taglio più nobile: tenero, magro e succoso", [
            ("Filetto Carnova", "€22", "pepe al limone e pistacchio, brandy e salsa barbecue"),
            ("Filetto al pepe verde", "€22"),
            ("Filetto ai funghi porcini", "€22"),
            ("Filetto alla cipolla di Tropea", "€22"),
            ("Filetto al Chianti", "€22"),
        ]),
        ("Tagliata di controfiletto danese", "taglio di prima categoria, accanto al filetto", [
            ("Tagliata rucola, pachino e grana", "€19"),
            ("Tagliata ai funghi porcini", "€22"),
            ("Tagliata con riduzione di aceto balsamico", "€19"),
            ("Tagliata al rosmarino", "€19"),
        ]),
    ]),
    ("c-banco", "Al banco carni", [], "scegli tipo, provenienza, peso e cottura, poi va sulla brace", [
        ("Grandi tagli con osso", "", [
            ("Scottona prussiana", f"€7,50 {E}"),
            ("Angus irlandese", f"€8,70 {E}"),
            ("Danese Premium AAA", f"€6,50 {E}"),
            ("Wagyu USA", f"€10,50 {E}"),
            ("Rubia Gallega", f"€9,50 {E}"),
        ]),
        ("Grandi tagli senza osso", "", [
            ("Black Angus argentino", f"€8 {E}"),
            ("Danese Sashi Beef", f"€8 {E}"),
            ("Simmental", f"€8,70 {E}"),
            ("Black Angus irlandese Sashi Beef", f"€8,50 {E}"),
            ("Filetto danese", f"€9 {E}"),
        ]),
        ("La riserva di Massimo", "tagli scelti da Massimo in persona: chiedi in sala cosa c'è oggi", [
            ("Selezione Massimo senza osso", f"€7 {E}"),
            ("Selezione Massimo con osso", f"€6 {E}"),
        ]),
    ]),
    ("c-secondi", "Secondi di carne", [
        ("Straccetti di manzo Carnova", "€18", "saltati in padella con rucola e pachino, con scaglie di grana padano"),
        ("Hamburger di salsiccia con patatine fritte", "€12", "salsiccia fatta in casa senza farine: maiale, vino bianco, pepe nero e sale"),
        ("Scaloppina di manzo al limone", "€14"),
        ("Scaloppina di manzo ai funghi porcini", "€15"),
        ("Reale di sovracosce di pollo", "€12", "panate nel pangrattato alle spezie e parmigiano, cotte alla brace"),
        ("Costolette di agnello irlandese French rack", "€17"),
        ("Arrosticini di pecora", "€7,20", "6 pezzi"),
    ], "", None),
    ("c-contorni", "Contorni", [
        ("Cicoria ripassata", "€6"),
        ("Broccoletti ripassati", "€6"),
        ("Patate al forno", "€6"),
    ], "nei menù Experience il contorno è compreso", None),
    ("c-dolci", "Dolci e frutta", [
        ("Tiramisù", "€6"),
        ("Crema catalana", "€6"),
        ("Tortino al cioccolato fondente con cuore caldo", "€6"),
        ("Cheesecake", "€6", "ai frutti di bosco o alla Nutella"),
        ("Panna cotta", "€6", "ai frutti di bosco o alla Nutella"),
        ("Ananas", "€5"),
    ], "", None),
    ("c-bevande", "Da bere", [
        ("Acqua naturale", "€2,20"),
        ("Acqua frizzante", "€2,20"),
        ("Coca-Cola 1 l", "€4,50"),
        ("Coca-Cola 33 cl", "€2,50"),
        ("Coca-Cola Zero 33 cl", "€2,50"),
        ("Fanta 33 cl", "€2,50"),
    ], "", [
        ("Birra", "alla spina, la rossa in bottiglia", [
            ("Chiara 20 cl", "€3"),
            ("Chiara 40 cl", "€4,50"),
            ("Weiss 30 cl", "€4,50"),
            ("Weiss 50 cl", "€6"),
            ("Rossa 33 cl", "€5,50"),
        ]),
    ]),
]

JUMP = [("c-antipasti", "Antipasti"), ("c-crudi", "Crudi"), ("c-primi", "Primi"), ("c-carne", "Filetto e tagliata"),
        ("c-banco", "Banco carni"), ("c-secondi", "Secondi"), ("c-dolci", "Dolci"), ("c-bevande", "Da bere"), ("vini", "Vini")]

CARTA = (
    '<nav class="carta-jump fade" aria-label="Sezioni della carta">'
    + "".join(f'<a href="#{i}">{t}</a>' for i, t in JUMP)
    + "</nav>\n"
    + '<div class="lavagna carta fade">\n'
    + '<figure class="polaroid pin"><img src="assets/img/foto-crudi.jpg" alt="Crudi di carne serviti nel piatto" width="382" height="405" loading="lazy"><figcaption>i nostri crudi</figcaption></figure>\n'
    + '<p class="lavagna-title">La carta</p>\n'
    + '<svg class="chalk-line" viewBox="0 0 320 20" aria-hidden="true"><path d="M4 12c40-8 90-6 150-2s110 4 162-4"/></svg>\n'
    + '<div class="carta-cols">\n'
    + "\n".join(group(*g) for g in GROUPS)
    + "\n</div>\n"
    + "<p class=\"lav-note\">Allergie o intolleranze? Dillo a noi, ti diciamo cosa c'è in ogni piatto.</p>\n"
    + "</div>"
)

ROSSI = [
    ("Brunello di Montalcino 2019", "Tenute Silvio Nardi", "€50"),
    ("Valdimaggio Montefalco Sagrantino 2013", "Arnaldo Caprai", "€48"),
    ("Amarone della Valpolicella 2022", "Bertani", "€40"),
    ("Barolo 2022", "Fontanafredda", "€40"),
    ("Il Bruciato Bolgheri", "Antinori", "€35"),
    ("Pèppoli Chianti Classico", "Antinori", "€30"),
    ("Testa Rossa Montepulciano d'Abruzzo Riserva 2023", "Pasetti", "€35"),
    ("Lagrein", "Terlan", "€29"),
    ("Pinot Nero 2019", "Elena Walch", "€28"),
    ("Rosso Bolgheri", "Roccamura", "€30"),
    ("Madonnella Montepulciano d'Abruzzo", "Pasetti", "€23"),
    ("Valpolicella Classico Bonacosta", "Masi", "€24"),
    ("Morellino di Scansano", "Roccamura", "€20"),
    ("Shiraz", "Casale del Giglio", "€20"),
    ("Villa Chigi Chianti", "Tenute Poggio Bonelli", "€18"),
    ("Montepulciano d'Abruzzo", "Borgo Thaulero", "€18"),
]
BIANCHI = [
    ("Cervaro della Sala", "Antinori", "€65"),
    ("Vintage Tunina 2022", "Jermann", "€65"),
    ("Conte della Vipera", "Antinori", "€38"),
    ("Bramìto della Sala Chardonnay", "Antinori", "€35"),
    ("Blangè Langhe Arneis", "Ceretto", "€35"),
    ("Gewürztraminer", "Elena Walch", "€28"),
    ("Fallwind Sauvignon", "St. Michael-Eppan", "€28"),
    ("Chardonnay", "Elena Walch", "€28"),
    ("Capolemole", "Marco Carpineti", "€25"),
    ("Centore Falanghina del Sannio", "Cantine Tora", "€22"),
    ("Merum Pinot Grigio", "Vannelli", "€20"),
    ("Vermentino di Gallura Seleme", "Cantina del Vermentino", "€20"),
    ("Pekò Pecorino Offida", "La Canosa", "€20"),
    ("Chardonnay", "Casale del Giglio", "€20"),
]

def wine_list(title, wines):
    rows = "".join(item(n, p, prod) for n, prod, p in wines)
    return f'<div class="vini-col"><h3 class="vini-h">{title}</h3><ul class="vini-items">{rows}</ul></div>'

VINI = (
    '<div class="vini-sheet fade">\n'
    + '<div class="vini-cols">\n' + wine_list("Rossi", ROSSI) + "\n" + wine_list("Bianchi", BIANCHI) + "\n</div>\n"
    + '<p class="vini-note">Prezzi a bottiglia. Chiedi in sala per l\'abbinamento con la carne che hai scelto.</p>\n'
    + "</div>"
)
