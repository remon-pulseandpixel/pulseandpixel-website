#!/usr/bin/env python3
"""Bouwt de statische Pulse & Pixel-site in ./site uit de fragmenten in ./src."""
import os, re, html, json, datetime

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(ROOT, "src"), os.path.join(ROOT, "site")
DOMAIN = "https://pulseandpixel.nl"
YEAR = datetime.date.today().year
# Bezoekcijfers via Umami: zonder cookies, alleen op het echte domein, en niet bij Do Not Track.
# Verandert een adres hieronder, pas dan ook de Content-Security-Policy in site/_headers aan.
ANALYTICS = ('<script defer src="https://cloud.umami.is/script.js" data-website-id="feab4b4e-4e1e-4e69-82d0-818a17895ff0" '
             'data-host-url="https://gateway.umami.is" data-domains="pulseandpixel.nl" data-exclude-search="true" data-do-not-track="true"></script>')

PIXELS = '''<div aria-hidden="true" class="pp-beat pixels">
<span></span><span></span><span style="background: #07BCD4"></span>
<span></span><span style="background: #5E8FB0"></span><span></span>
<span style="background: #D80130"></span><span></span><span></span>
</div>'''

def cta(title, text, foto=False):
    avatar = '<div class="avatar"><img src="/assets/img/remon-avatar.webp" srcset="/assets/img/remon-avatar-120.webp 120w, /assets/img/remon-avatar.webp 240w" sizes="104px" width="240" height="238" loading="lazy" alt=""></div>' if foto else PIXELS.replace("pp-beat ", "")
    return f'''<section class="wrap pb-l">
<div class="cta cta-split">
{avatar}
<div class="cta-text">
<h2>{title}</h2>
<p>{text}</p>
</div>
<div class="cta-actions">
<a href="/contact/" class="btn btn-primary">Kennismaken</a>
<a href="tel:+31615955884" class="btn btn-secondary">Bel 06 15 955 884</a>
</div>
</div>
</section>'''

ICONS = {
 "strategie": '<circle cx="28" cy="28" r="20"></circle><path d="M36 20l-5 11-11 5 5-11z"></path><circle cx="28" cy="28" r="1.5"></circle>',
 "coaching": '<path d="M8 14h26a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H20l-7 6v-6H8a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z"></path><path d="M42 24h6a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-3v5l-6-5h-9a4 4 0 0 1-4-4v-2"></path>',
 "facilitatie": '<circle cx="28" cy="16" r="5"></circle><circle cx="13" cy="24" r="4.5"></circle><circle cx="43" cy="24" r="4.5"></circle><path d="M19 44c0-5 4-9 9-9s9 4 9 9"></path><path d="M5 44c0-4 3.5-8 8-8 2 0 3.6.6 5 1.6"></path><path d="M51 44c0-4-3.5-8-8-8-2 0-3.6.6-5 1.6"></path>',
 "realisatie": '<path d="M6 48h12V38h12V28h12V18"></path><path d="M42 18V6"></path><path d="M42 6h10l-3 4 3 4H42"></path>',
}
SERVICES = [
 dict(id="strategie", name="Strategie", color="#D80130", fg="#ffffff", sub="Als de richting niet scherp is", ask="Bespreek je strategische vraag",
  herken=["Koers niet scherp", "Losse initiatieven", "Klantbeleving sluit niet aan"],
  voor="Koers niet scherp", na="Heldere koers", kort="Een koers die klopt voor je klanten én je medewerkers.",
  intro="Strategie begint bij mensen: je klanten, je medewerkers en wat jullie samen willen bereiken. Geen dik rapport dat in de la verdwijnt, maar slimme keuzes en een koers die je team herkent en kan uitvoeren. Technologie is daarbij een middel, nooit het doel.",
  recog=["Je markt verandert snel, maar de richting is niet scherp.","Visie, processen en klantbeleving sluiten niet aan.","Veel losse initiatieven, maar weinig samenhang."],
  steps=[("Essentie","We starten bij jullie waarden, cultuur en ambitie, en bij wat klanten en medewerkers echt nodig hebben."),("Analyse","We kijken scherp naar wat werkt en wat niet: oorzaken in plaats van symptomen."),("Samen kiezen","Met het team aan tafel maken we keuzes: schrappen wat niet bijdraagt, versterken wat werkt."),("Vertalen naar actie","De koers wordt een concreet plan met haalbare stappen. Waar nodig blijf ik betrokken bij de uitvoering.")],
  results=["Een heldere koers en positionering","Een verhaal dat team en klanten begrijpen","Concrete stappen, klaar om uit te voeren"]),
 dict(id="coaching", name="Coaching", color="#8A4A78", fg="#ffffff", sub="Als je als leider vooral op wilskracht draait", ask="Bespreek je coachvraag",
  herken=["Trage besluiten", "Alles op wilskracht", "Geen ruimte voor reflectie"],
  voor="Trage besluiten", na="Betere keuzes", kort="Voor leiders in tijden van verandering.",
  intro="Coaching voor leiders in tijden van verandering en hoge verwachtingen. Eerlijk en confronterend waar nodig, altijd constructief. Leiderschap zie ik niet als functie, maar als gedrag dat van binnenuit mag groeien.",
  recog=["Communicatie hapert en besluiten gaan te traag.","De uitvoering blijft achter bij de verwachtingen.","Je draait op wilskracht, zonder ruimte voor reflectie."],
  steps=[("Intake","Eén-op-één, vertrouwelijk en face-to-face. We maken je vraag helder en bepalen wat je wilt bereiken."),("Reflectie","Ik houd je een spiegel voor: waar sta je en wat houdt je tegen?"),("Richting","Je kiest wat bij jou past en wat werkt voor je team en je klanten."),("Plan","We sluiten af met een realistisch plan en concrete vervolgstappen.")],
  results=["Meer zelfinzicht en overzicht","Keuzes die bij jou passen","Leiderschap dat rust uitstraalt"]),
 dict(id="facilitatie", name="Facilitatie", color="#5E8FB0", fg="#111111", sub="Als verandering weerstand oproept", ask="Bespreek een sessie of training",
  herken=["Weerstand", "Langs elkaar heen", "Veel gepraat, weinig afspraken"],
  voor="Weerstand", na="Draagvlak", kort="Workshops, sessies en trainingen die teams in beweging brengen.",
  intro="Innovatie werkt pas als medewerkers de verandering begrijpen en erachter staan. Daarom train ik teams en begeleid ik de sessies waarin het echte gesprek gevoerd wordt: interactief, op maat en het liefst op locatie.",
  recog=["Verandering wordt opgelegd en roept weerstand op.","Afdelingen spreken elk hun eigen taal en praten langs elkaar heen.","Sessies leveren veel gepraat op, maar weinig afspraken."],
  steps=[("Voorbereiden","We bepalen samen het doel, de deelnemers en de vorm: training, workshop, strategiesessie of heidag."),("Faciliteren","Een heldere structuur waarin iedereen aan het woord komt, ook de stillere stemmen."),("Verdiepen","Trainingen over leiderschap bij innovatie, verandering begeleiden, klantgerichtheid en gezond omgaan met nieuwe technologie."),("Vastleggen","Elke sessie eindigt met concrete afspraken en een duidelijke vervolgstap.")],
  results=["Een gedeelde taal over innovatie","Draagvlak in plaats van weerstand","Afspraken waar het team achter staat"]),
 dict(id="realisatie", name="Realisatie", color="#07BCD4", fg="#111111", sub="Als er plannen liggen, maar de uitvoering stokt", ask="Bespreek je project",
  herken=["Uitvoering stokt", "Niemand trekt de kar", "Nieuw systeem moet landen"],
  voor="Uitvoering stokt", na="Werk dat af is", kort="Ik zorg dat het werk echt wordt afgemaakt.",
  intro="Ik help plannen omzetten in resultaten die blijven. Daarvoor verbind ik de visie met de dagelijkse praktijk, met oog voor de mensen die het moeten doen.",
  recog=["Er liggen ambitieuze plannen, maar de uitvoering stokt.","Verandering loopt vertraging op en niemand trekt de kar.","Een nieuw systeem moet landen bij alle betrokkenen."],
  steps=[("Rol kiezen","We spreken af wat er nodig is: een projectleider, implementatiepartner, interim-manager of verandermanager. Voor één project, tijdelijk of langdurig."),("Implementeren","Ik voer systemen en technologie in en verbeter klantprocessen, met Lean als gereedschap."),("Meenemen","Medewerkers en klanten blijven in beeld, zodat cultuur en gedrag meebewegen."),("Borgen","Ik zorg voor een heldere overdracht, zodat het resultaat blijft staan als ik weer weg ben.")],
  results=["Plannen die echt worden uitgevoerd","Verandering die landt bij mensen","Een resultaat dat blijft staan"]),
]
CHECK = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="{c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5l3.5 3.5 7.5-8"></path></svg>'

# De vier gekleurde blokken: op home door elkaar, op Diensten als kaart
def blok(s, tekst, href, extra=""):
    return f'<a class="blok" href="{href}#{s["id"]}" data-d="{s["id"]}" {extra}style="background: {s["color"]}; color: {s["fg"]}">{tekst}</a>'

def blokken():
    return "\n".join(blok(s, s["voor"], "/diensten/", f'data-voor="{s["voor"]}" data-na="{s["na"]}" data-herken="{s["voor"]}" draggable="false" ') for s in SERVICES)

# Knoppen met wat mensen herkennen, om en om per dienst. Een aangeklikte knop gaat mee naar het contactformulier (herken.js).
def keuzes(behalve=None):
    return "\n".join(f'<a class="keus" href="#{s["id"]}" data-d="{s["id"]}" data-herken="{s["herken"][i]}"><i aria-hidden="true" style="background: {s["color"]}"></i>{s["herken"][i]}</a>'
                     for i in range(3) for s in SERVICES if s is not behalve)

def diensten():
    kaarten = "\n".join("<li>" + blok(s, f'<strong>{s["name"]}</strong><span>{s["kort"]}</span><span class="na">{s["na"]}</span>', "") + "</li>" for s in SERVICES)
    out = [f'''<section class="wrap pt-top pb-l kies" id="kies">
<h1>Van richting bepalen tot het werk afmaken.</h1>
<p class="lead mb-l">Een plan zonder uitvoering blijft papier. Uitvoering zonder plan is rennen zonder richting. Daarom help ik met allebei: los inzetbaar of als één traject, altijd met het team erbij.</p>
<h2 class="kicker">Kies een dienst</h2>
<ul class="kaarten" role="list">
{kaarten}
</ul>
<div class="ander"><h2>Of begin bij wat je herkent</h2>
<div class="keuzes">
{keuzes()}
</div></div>
</section>''']
    for s in SERVICES:
        c = s["color"]
        recog = "\n".join(f'<li><i aria-hidden="true" style="background: {c}"></i><span>{t}</span></li>' for t in s["recog"])
        steps = []
        for i, (t, d) in enumerate(s["steps"], 1):
            line = f'<i aria-hidden="true" style="background: {c}"></i>' if i < 4 else ""
            steps.append(f'<li><div aria-hidden="true"><span class="num" style="background: {c}; color: {s["fg"]}">{i}</span>{line}</div><strong>{t}</strong><span>{d}</span></li>')
        res = "\n".join(f'<li>{CHECK.format(c=c)}{r}</li>' for r in s["results"])
        out.append(f'''<section class="wrap pb-l dienst" id="{s["id"]}" aria-labelledby="{s["id"]}-titel">
<p class="terug"><a class="more-link" href="#kies"><span aria-hidden="true">←</span> Alle diensten</a></p>
<div class="blok groot" data-d="{s["id"]}" style="background: {c}; color: {s["fg"]}">
<h2 id="{s["id"]}-titel"><span>{s["name"]}</span> {s["na"]}.</h2>
<p>{s["sub"]}.</p>
</div>
<div class="svc">
<div class="svc-head">
<div class="svc-intro">
<p>{s["intro"]}</p>
<div class="recog"><h3 class="kicker">Herken je dit?</h3><ul role="list">
{recog}
</ul></div>
</div>
<div class="podium" aria-hidden="true"><svg viewBox="0 0 56 56" fill="none" stroke="{c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ICONS[s["id"]]}</svg></div>
</div>
<div><h3 class="kicker">Zo pakken we het aan</h3><ol class="steps" role="list">
{chr(10).join(steps)}
</ol></div>
<div class="results"><div><h3 class="kicker">Dit levert het op</h3><ul role="list">
{res}
</ul></div>
<div class="results-actie"><a href="/contact/?over={s["id"]}#bericht" class="btn btn-primary">{s["ask"]}</a>
<p class="neemmee" hidden></p></div></div>
</div>
<div class="ander"><h3>Of herken je dit?</h3>
<div class="keuzes">
{keuzes(s)}
</div>
<a class="more-link" href="#kies"><span aria-hidden="true">←</span> Alle diensten</a></div>
</section>''')
    out.append('''<section class="wrap pb-l">
<figure class="card proof">
<svg aria-hidden="true" viewBox="0 0 300 24"><path d="M0 20 H40 L48 17 L54 20 H64 L70 23 L78 3 L86 22 L91 18 H102 L112 15 L120 20 H300" fill="none" stroke="#D80130" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path></svg>
<blockquote>“Rémon combineert strategisch inzicht met een hands-on mentaliteit, waardoor we in korte tijd grote stappen konden zetten.”</blockquote>
<figcaption><strong>Peter van de Kraats</strong><br>Eigenaar, SpareParts Watches</figcaption>
</figure>
</section>''')
    out.append(cta("Benieuwd welke aanpak past?", "Je hoeft nog niet te kiezen. Vertel me wat er speelt, dan bekijken we in een gratis gesprek wat er nodig is.", foto=True))
    out.append('<script src="/assets/js/herken.js"></script>\n<script src="/assets/js/pixels.js"></script>\n<script src="/assets/js/diensten.js"></script>')
    return "\n\n".join(out)

NAV = [("/", "Home"), ("/diensten/", "Diensten"), ("/over-remon/", "Over Rémon"), ("/contact/", "Contact")]

def fill(s):
    s = s.replace("%%PIXELS%%", PIXELS).replace("%%BLOKKEN%%", blokken())
    return re.sub(r"%%CTA0?:(.*?)\|(.*?)%%", lambda m: cta(m.group(1), m.group(2)), s)

def read(n): return fill(open(os.path.join(SRC, n), encoding="utf-8").read())

FOOTER_CONTACT = read("footer-contact.html")
CSS = re.sub(r"\s*\n\s*", "", re.sub(r"/\*.*?\*/", "", open(os.path.join(OUT, "assets/css/style.css"), encoding="utf-8").read(), flags=re.S))

# Gegevens voor zoekmachines (schema.org)
ORG = {
 "@type": "ProfessionalService", "@id": DOMAIN + "/#organisatie", "name": "Pulse & Pixel", "url": DOMAIN + "/",
 "logo": DOMAIN + "/assets/img/logo-tagline.svg", "image": DOMAIN + "/assets/img/og-image.jpg",
 "founder": {"@type": "Person", "name": "Rémon", "jobTitle": "Oprichter", "url": DOMAIN + "/over-remon/", "sameAs": ["https://www.linkedin.com/in/rdk94/"]},
 "description": "Innovatie en optimalisatie met een hartslag: strategie, coaching, facilitatie en realisatie.",
 "telephone": "+31615955884", "address": {"@type": "PostalAddress", "addressLocality": "Rotterdam", "addressCountry": "NL"},
}

def shell(path, title, desc, body, robots):
    current = ' aria-current="page"'
    nav = "\n".join(f'<a href="{h}"{current if h == path else ""}>{n}</a>' for h, n in NAV)
    foot_nav = "\n".join(f'<a href="{h}"{current if h == path else ""}>{n}</a>' for h, n in NAV[1:])
    url = DOMAIN + path
    data = [ORG] if path in ("/", "/diensten/") else []
    if path == "/diensten/":
        data += [{"@type": "Service", "name": d["name"], "description": d["intro"], "url": f"{url}#{d['id']}", "provider": {"@id": ORG["@id"]}, "areaServed": "NL"} for d in SERVICES]
    kruimel = dict(NAV).get(path)
    if kruimel and path != "/":
        data.append({"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": DOMAIN + "/"},
            {"@type": "ListItem", "position": 2, "name": kruimel, "item": url}]})
    # Bedankt en 404 horen niet in Google en krijgen dus geen canonical
    canon = "" if robots == "noindex" else f'<link rel="canonical" href="{url}">\n'
    ld = ""
    if data:
        ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": data}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + "</script>"
    return f'''<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="robots" content="{robots}">
{canon}<link rel="preload" href="/assets/fonts/outfit-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/outfit-500.woff2" as="font" type="font/woff2" crossorigin>
<style>{CSS}</style>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:site_name" content="Pulse &amp; Pixel">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{DOMAIN}/assets/img/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Logo van Pulse &amp; Pixel, innovatie en optimalisatie met een hartslag, naast een foto van Rémon op een kruk">
<meta name="twitter:card" content="summary_large_image">
{ld}
{ANALYTICS}
</head>
<body>
<a class="skip" href="#main">Naar de inhoud</a>
<header class="site-header">
<div class="in">
<a href="/" aria-label="Pulse &amp; Pixel, naar home"><img src="/assets/img/logo.svg" width="168" height="44" alt="Pulse &amp; Pixel"></a>
<nav class="nav" aria-label="Hoofdmenu">
{nav}
</nav>
<a href="/contact/" class="nav-cta">Kennismaken</a>
</div>
</header>
<main id="main">
{body}
</main>
<footer class="site-footer">
<div class="in">
<img class="logo" src="/assets/img/logo-tagline.svg" width="411" height="110" alt="Pulse &amp; Pixel – innovatie en optimalisatie met een hartslag">
<nav class="col" aria-label="Menu onderaan">
{foot_nav}
</nav>
<div class="col">
{FOOTER_CONTACT}</div>
<div class="col muted">
<a href="/privacy/">Privacyverklaring</a>
<a href="/algemene-voorwaarden/">Algemene voorwaarden</a>
</div>
</div>
<div class="bar"><div>© {YEAR} Pulse &amp; Pixel · KvK 97338664 · <span class="nowrap">BTW NL005264117B51</span></div></div>
</footer>
</body>
</html>
'''

BEDANKT = '''<section class="wrap pt-l pb-l">
<div class="cta">
<div class="avatar"><img src="/assets/img/remon-avatar.webp" srcset="/assets/img/remon-avatar-120.webp 120w, /assets/img/remon-avatar.webp 240w" sizes="104px" width="240" height="238" alt=""></div>
<h1>Bedankt voor je bericht!</h1>
<svg class="beat" aria-hidden="true" width="220" height="24" viewBox="0 0 440 48" fill="none" stroke="#D80130" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M2 40 H160 L172 36 L182 40 H200 L210 46 L222 6 L234 44 L242 38 H260 L276 32 L290 40 H438"></path></svg>
<p>Ik lees het zelf en neem contact met je op om een moment te kiezen. Haast? Bel me gerust op <a class="nowrap" href="tel:+31615955884">06 15 955 884</a>.</p>
<div class="btns btns-mid">
<a href="/" class="btn btn-primary">Terug naar home</a>
<a href="/over-remon/" class="btn btn-secondary">Meer over mij</a>
</div>
</div>
</section>'''
NOTFOUND = '''<section class="wrap pt-l pb-l">
<p class="eyebrow">404</p>
<h1>Deze pagina heeft geen hartslag.</h1>
<svg class="pulse mb-m" aria-hidden="true" viewBox="0 0 1200 48"><path d="M0 40 H770" stroke="#111111" stroke-width="1"></path><g fill="#5E8FB0"><rect x="786" y="35" width="10" height="10"></rect><rect x="812" y="30" width="10" height="10"></rect><rect x="842" y="34" width="9" height="9"></rect><rect x="876" y="25" width="8" height="8"></rect><rect x="914" y="31" width="8" height="8"></rect></g><g fill="#07BCD4"><rect x="956" y="20" width="7" height="7"></rect><rect x="1002" y="27" width="6" height="6"></rect><rect x="1052" y="16" width="6" height="6"></rect><rect x="1106" y="22" width="5" height="5"></rect><rect x="1162" y="12" width="5" height="5"></rect></g></svg>
<p class="lead mb-l">De pagina die je zoekt bestaat niet (meer). Misschien vind je het via een van deze links.</p>
<div class="btns"><a href="/" class="btn btn-primary">Naar home</a><a href="/diensten/" class="btn btn-secondary">Bekijk diensten</a><a href="/contact/" class="btn btn-secondary">Contact</a></div>
</section>'''

PAGES = [
 ("/", "index.html", "Pulse & Pixel | Innovatie en optimalisatie met een hartslag", "Strategie, coaching, facilitatie en realisatie. Rémon helpt organisaties digitaal vernieuwen, met oog voor de mensen die ermee werken.", read("home.html"), "index,follow"),
 ("/diensten/", "diensten/index.html", "Strategie, coaching, facilitatie en realisatie | Pulse & Pixel", "Van richting bepalen tot het werk afmaken: strategie, coaching, facilitatie en realisatie, altijd met het team erbij.", diensten(), "index,follow"),
 ("/over-remon/", "over-remon/index.html", "Over Rémon, oprichter van Pulse & Pixel", "Iemand van de inhoud én van de mensen: ervaring als COO, innovator, product owner en projectmanager, aangevuld met NLP en systemisch werken.", read("over-remon.html"), "index,follow"),
 ("/contact/", "contact/index.html", "Contact en gratis kennismaken | Pulse & Pixel", "Vraag een gratis, vrijblijvende kennismaking aan met Pulse & Pixel. Bel 06 15 955 884 of stuur een bericht.", read("contact.html"), "index,follow"),
 ("/privacy/", "privacy/index.html", "Privacyverklaring | Pulse & Pixel", "Hoe Pulse & Pixel omgaat met je persoonsgegevens.", read("privacy.html"), "index,follow"),
 ("/algemene-voorwaarden/", "algemene-voorwaarden/index.html", "Algemene voorwaarden | Pulse & Pixel", "De algemene voorwaarden van Pulse & Pixel.", read("voorwaarden.html"), "index,follow"),
 ("/bedankt/", "bedankt/index.html", "Bedankt | Pulse & Pixel", "Bedankt voor je bericht.", BEDANKT, "noindex"),
 ("/404", "404.html", "Pagina niet gevonden | Pulse & Pixel", "Deze pagina bestaat niet.", NOTFOUND, "noindex"),
]

for path, fn, title, desc, body, robots in PAGES:
    dest = os.path.join(OUT, fn); os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, "w", encoding="utf-8").write(shell(path, title, desc, body, robots))

sm = "".join(f"<url><loc>{DOMAIN}{p[0]}</loc></url>" for p in PAGES if p[5].startswith("index"))
open(os.path.join(OUT, "sitemap.xml"), "w").write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {DOMAIN}/sitemap.xml\n")
print("ok")
