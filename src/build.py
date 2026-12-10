import re, pathlib

# Uso: python3 src/build.py  (dalla radice del repo o da qualunque cartella)
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = HERE / "pages"
import sys; sys.path.insert(0, str(HERE))

# Dominio ufficiale: usato per canonical, og:url e sitemap.xml
SITE = "https://ristorantecarnova.it"

HEAD = """<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="format-detection" content="address=no">
  <meta name="theme-color" content="#0b0807">
  <script>document.documentElement.classList.add('js');try{if(sessionStorage.getItem('cn-intro'))document.documentElement.classList.add('no-intro')}catch(e){}</script>
  <link rel="icon" href="assets/img/favicon.png?v=202612101730" type="image/png">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png?v=202612101730">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..800&family=Gloock&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css?v=202612101730">"""

ARROW = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>'

SPRITE = """<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="i-arrow" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></symbol>
    <symbol id="i-phone" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></symbol>
    <symbol id="i-mouse" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="7" y="3" width="10" height="16" rx="5"/><path d="M12 7v3"/><path d="M3 21c2-1 4-1 6 0s4 1 6 0 4-1 6 0"/></g></symbol>
    <symbol id="i-instagram" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".9" fill="currentColor" stroke="none"/></g></symbol>
    <symbol id="i-facebook" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></symbol>
    <symbol id="i-tiktok" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.8 2.5 4.5 5 4.6"/></g></symbol>
  </svg>"""

NAV = [("index.html", "Home", "home"), ("menu.html", "Menù", "menu"), ("chi-siamo.html", "Chi siamo", "chi-siamo"), ("contatti.html", "Contatti", "contatti")]

def header(active):
    links = "\n".join(
        f'        <li><a href="{h}"{" aria-current=\"page\"" if k == active else ""}><span>0{i+1}</span>{l}</a></li>'
        for i, (h, l, k) in enumerate(NAV))
    return f"""<a class="skip-link" href="#main">Vai al contenuto</a>
  {SPRITE}

  <header class="hdr" id="hdr">
    <a class="brand" href="index.html" aria-label="Carnova, torna alla home">
      <img class="brand-toro" src="assets/img/logo-toro.png?v=202612101730" alt="" width="44" height="46">
      <img class="brand-scritta" src="assets/img/logo-scritta.png?v=202612101730" alt="" width="140" height="24">
    </a>
    <nav class="nav" id="site-nav" aria-label="Navigazione principale">
      <ul class="nav-links">
{links}
      </ul>
      <div class="nav-mobile-foot"><div class="socials" data-social-col><a data-social="facebook" href="#" target="_blank" rel="noopener" aria-label="Facebook"><svg><use href="#i-facebook"/></svg></a><a data-social="instagram" href="#" target="_blank" rel="noopener" aria-label="Instagram"><svg><use href="#i-instagram"/></svg></a><a data-social="tiktok" href="#" target="_blank" rel="noopener" aria-label="TikTok"><svg><use href="#i-tiktok"/></svg></a></div><p><a data-info="maps" href="https://maps.app.goo.gl/i4wjaAGQwt81JYU38" target="_blank" rel="noopener"><span data-info="address-short">Via Palombarese km 18,800, Guidonia Montecelio</span></a></p></div>
    </nav>
    <a class="btn btn-cu magnetic" href="contatti.html#prenota">Prenota</a>
    <button class="burger" type="button" aria-label="Apri il menu" aria-expanded="false" aria-controls="site-nav"><i></i><i></i></button>
  </header>"""

FOOTER = f"""<footer class="foot">
    <div class="wrap">
      <div class="foot-cta">
        <h2 class="split"><span class="l">La brace è accesa.</span> <em class="l">Ti teniamo il tavolo?</em></h2>
        <a class="btn btn-cu magnetic" href="contatti.html#prenota">Prenota {ARROW}</a>
      </div>
      <div class="foot-cols">
        <div><b>Dove</b><span data-info="address">Via Palombarese km 18,800, 00012 Guidonia Montecelio (RM)</span><br><a data-info="maps" href="#" target="_blank" rel="noopener">Come arrivare</a></div>
        <div><b>Contatti</b><ul><li><a data-info="phone" href="#">In arrivo</a></li><li><a data-info="email" href="#">In arrivo</a></li></ul></div>
        <div><b>Orari</b><p data-info="hours" style="margin:0">Orari in arrivo</p></div>
        <div data-social-col><b>Seguici</b>
          <div class="socials">
            <a data-social="facebook" href="#" target="_blank" rel="noopener" aria-label="Facebook"><svg><use href="#i-facebook"/></svg></a>
            <a data-social="instagram" href="#" target="_blank" rel="noopener" aria-label="Instagram"><svg><use href="#i-instagram"/></svg></a>
            <a data-social="tiktok" href="#" target="_blank" rel="noopener" aria-label="TikTok"><svg><use href="#i-tiktok"/></svg></a>
          </div>
        </div>
      </div>
      <div class="foot-word"><img src="assets/img/logo-scritta.png?v=202612101730" alt="" width="1400" height="241" loading="lazy"></div>
      <div class="foot-bottom">
        <span>© <span data-year>2026</span> AR NOVA FOOD S.r.l.s., P.IVA 18692681002, sede legale Via degli Ontani 14, 00172 Roma. Carnova, braceria a vista, Via Palombarese km 18,800, Guidonia Montecelio</span>
        <a href="privacy.html">Privacy</a>
      </div>
    </div>
  </footer>

  <div class="mobile-cta">
    <a class="btn btn-line" data-call href="contatti.html#prenota"><svg><use href="#i-phone"/></svg>Chiama</a>
    <a class="btn btn-cu" href="contatti.html#prenota">Prenota</a>
  </div>

  <script src="assets/js/config.js?v=202612101730"></script>
  <script src="assets/js/main.js?v=202612101730" defer></script>"""

GIRO = f"""<section class="giro" id="giro">
      <div class="wrap">
        <div class="giro-grid">
          <div class="giro-big" aria-hidden="true"><span>3</span><i>+</i><span>3</span></div>
          <div>
            <span class="kicker">Compreso in ogni menù</span>
            <h2 class="big split">Il giro di antipasti, crudi e cotti.</h2>
            <p class="lede fade">Prima della carne arrivano tre assaggi di crudi e tre assaggi di cotti. Sono compresi nel prezzo di ogni menù Carnova Experience, insieme all'acqua.</p>
          </div>
        </div>
        <ol class="plates">
          <li><svg class="draw" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="soft" cx="50" cy="50" r="31"/><path class="hot" d="M36 50c0-10 28-12 28 0s-28 10-28 0z"/></svg><span>crudo</span></li>
          <li><svg class="draw" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="soft" cx="50" cy="50" r="31"/><path class="hot" d="M38 44l24 0M36 52l28 0M40 60l20 0"/></svg><span>crudo</span></li>
          <li><svg class="draw" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="soft" cx="50" cy="50" r="31"/><circle class="hot" cx="50" cy="50" r="11"/></svg><span>crudo</span></li>
          <li><svg class="draw" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="soft" cx="50" cy="50" r="31"/><path d="M34 54c4-12 28-14 32 0-6 8-26 8-32 0z"/></svg><span>cotto</span></li>
          <li><svg class="draw" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="soft" cx="50" cy="50" r="31"/><path d="M38 40h24v20H38zM38 50h24"/></svg><span>cotto</span></li>
          <li><svg class="draw" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="soft" cx="50" cy="50" r="31"/><path d="M40 58c0-14 20-14 20 0M44 46c2-6 10-6 12 0"/></svg><span>cotto</span></li>
        </ol>
        <ul class="giro-sum fade">
          <li><b>3</b> assaggi di crudi</li>
          <li><b>3</b> assaggi di cotti</li>
          <li><b>+</b> acqua</li>
          <li class="eq">tutto nel prezzo del menù</li>
        </ul>
      </div>
    </section>"""

TAGS = """        <div class="tags">

          <div class="tag-wrap" id="tagliata">
            <article class="tag">
              <span class="tag-kind">Carnova Experience</span>
              <h3>Tagliata</h3>
              <div class="tag-price"><b>€35</b><small>a persona</small></div>
              <p class="tag-weight">250 g di tagliata</p>
              <ul>
                <li>ai porcini</li>
                <li>al rosmarino</li>
                <li>con rucola, pachino e grana</li>
                <li>al balsamico</li>
              </ul>
              <p class="tag-incl"><b>Compreso:</b> giro di antipasti crudi e cotti, contorno a scelta e acqua</p>
              <p class="tag-extra"><b>Vuoi più carne?</b>Con un supplemento di €8 ogni 100 g in più.</p>
              <a class="tag-btn" href="contatti.html?menu=tagliata#prenota">Prenota questo menù {ARROW}</a>
            </article>
          </div>

          <div class="tag-wrap" id="filetto">
            <article class="tag">
              <span class="tag-kind">Carnova Experience</span>
              <h3>Filetto</h3>
              <div class="tag-price"><b>€39</b><small>a persona</small></div>
              <p class="tag-weight">200 g di filetto a crudo</p>
              <ul>
                <li>alla Tropea</li>
                <li>al pepe verde</li>
                <li>al Chianti</li>
                <li>ai porcini</li>
                <li>alla Carnova</li>
              </ul>
              <p class="tag-incl"><b>Compreso:</b> giro di antipasti crudi e cotti, contorno a scelta e acqua</p>
              <p class="tag-extra"><b>Vuoi più carne?</b>Con un supplemento di €9 ogni 100 g in più.</p>
              <a class="tag-btn" href="contatti.html?menu=filetto#prenota">Prenota questo menù {ARROW}</a>
            </article>
          </div>

          <div class="tag-wrap" id="costata">
            <article class="tag">
              <span class="tag-kind">Carnova Experience</span>
              <h3>Costata &amp; Fiorentina</h3>
              <div class="tag-price"><b>€45</b><small>a persona</small></div>
              <p class="tag-weight">Costata da 500 g</p>
              <p class="or">oppure</p>
              <p class="tag-weight">Fiorentina da 1 kg, da dividere in 2: €45 a testa</p>
              <p class="tag-incl"><b>Compreso:</b> giro di antipasti crudi e cotti, contorno a scelta e acqua</p>
              <p class="tag-extra"><b>Vuoi più carne?</b>Con un supplemento di €6 ogni 100 g in più.</p>
              <a class="tag-btn" href="contatti.html?menu=costata#prenota">Prenota questo menù {ARROW}</a>
            </article>
          </div>

        </div>
        <p class="tags-hint hand">tocca un cartellino per aprirlo</p>"""

INTRO = """<div class="intro" aria-hidden="true"><img src="assets/img/logo-carnova.png?v=202612101730" alt="" width="1000" height="855"><div class="intro-bar"></div></div>"""

from carta import CARTA, VINI
for f in SRC.glob("*.html"):
    s = f.read_text()
    path = "/" if f.stem == "index" else "/" + f.stem
    url = SITE + path
    meta = (f'\n  <link rel="canonical" href="{url}">'
            f'\n  <meta property="og:url" content="{url}">'
            '\n  <meta property="og:site_name" content="Carnova">'
            '\n  <meta name="twitter:card" content="summary_large_image">')
    s = s.replace("<!-- @head -->", HEAD + meta)
    s = re.sub(r"<!-- @header:([\w-]+) -->", lambda m: header(m.group(1)), s)
    s = s.replace("<!-- @footer -->", FOOTER).replace("<!-- @tags -->", TAGS).replace("<!-- @intro -->", INTRO).replace("<!-- @carta -->", CARTA).replace("<!-- @vini -->", VINI)
    s = s.replace("{ARROW}", ARROW)
    assert "<!-- @" not in s, f.name
    (ROOT / f.name).write_text(s)
    print("ok", f.name)

# sitemap.xml: tutte le pagine tranne quelle in noindex (privacy)
urls = []
for f in sorted(SRC.glob("*.html")):
    if 'name="robots" content="noindex"' in f.read_text():
        continue
    urls.append(SITE + ("/" if f.stem == "index" else "/" + f.stem))
urls.sort(key=lambda u: (u != SITE + "/", u))
(ROOT / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls)
    + "</urlset>\n")
print("ok sitemap.xml")
