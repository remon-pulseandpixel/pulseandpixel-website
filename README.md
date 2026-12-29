# pulseandpixel.nl

Bron van de website van Pulse & Pixel. Statische site, gebouwd met `build.py` en gehost op Netlify.

## Waar staat wat

- `src/`: de teksten per pagina (HTML-fragmenten)
- `build.py`: header, footer, paginatitels en de complete pagina Diensten (staat daar als data)
- `site/assets/`: opmaak (`css/style.css`), foto's, lettertypen en kleine scripts (`js/`)
  - `blokken.js`: de vallende blokken op Home (met `matter.min.js`, de rekenmachine voor het vallen)
  - `diensten.js`: de kaarten op Diensten die opengaan
  - `herken.js`: onthoudt wat iemand aanklikt en zet het klaar in het contactformulier (veld `herkend`)
  - `knoop.js`: de knoop op Contact die loskomt met de muis, met een vinger of door het formulier in te vullen
  - `pixels.js`: de pixels op Diensten en de overgangen tussen de pagina's
- `site/_redirects` en `site/_headers`: doorverwijzingen en beveiliging
- `netlify.toml`: vertelt Netlify hoe de site gebouwd wordt

De HTML-pagina's, `sitemap.xml` en `robots.txt` in `site/` worden gegenereerd. Pas die niet met de hand aan.

## Een wijziging doorvoeren

1. Maak een branch en pas de bron aan. Zet niets rechtstreeks op `main`.
2. Open een pull request. Netlify bouwt dan een voorbeeldversie.
3. Na akkoord van Rémon: pull request samenvoegen met `main`. Dan gaat de wijziging live.

Lokaal bouwen en bekijken: `python3 build.py` en daarna `python3 -m http.server -d site`.

## Let op

- **Deze repository is openbaar.** Zet er geen wachtwoorden, klantgegevens of nog niet goedgekeurde teksten in, ook niet in een branch of pull request.
- Openbaar is nodig voor de voorbeeldversies: het gratis pakket van Netlify bouwt bij een privérepository geen wijzigingen van Claude.
- Geen cookies en geen tracking. Het enige externe script is Umami voor de bezoekcijfers (instelling in `build.py`, toegestaan in `site/_headers`). Verandert dit, pas dan ook de privacyverklaring aan.
- Het contactformulier loopt via Netlify Forms. Houd de formuliernaam `contact` gelijk.
- De knoppen op Diensten openen het formulier met `?over=<dienst>`. Het script `contact.js` zet dan alvast een eerste zin klaar. Voeg je een dienst toe, vul die daar ook aan.
