// Diensten: vier kaarten, waarvan er een tegelijk opengaat. Het openen zelf doet de browser via het adres
// (#strategie), dus ook zonder JavaScript en met de terugknop. Dit script laat de kaart en de pixels meebewegen.
(function () {
  var PP = window.PP, bron = null, geklikt = null;
  var delen = [].slice.call(document.querySelectorAll('.dienst'));
  function open() { return delen.filter(function (d) { return '#' + d.id === location.hash; })[0]; }
  function zichtbaar() { return [].slice.call(document.querySelectorAll('.blok[data-d]')).filter(function (b) { return b.offsetWidth; }); }
  function plekken() { return zichtbaar().map(function (b) { return PP.plek(b); }); }
  function beweeg(lijst) { if (lijst) zichtbaar().forEach(function (b) { PP.reis(b, lijst.filter(function (p) { return p.id === b.dataset.d; })[0]); }); }
  function pixels(lijst, eerste) {
    var d = open();
    if (!d) { PP.weg(); return; }
    var kaart = lijst && !(PP.stand && PP.stand()) && lijst.filter(function (p) { return p.id === d.id; });
    PP.toon(d.id, d.querySelector('.podium'), !eerste && kaart && kaart.length ? kaart : null);
  }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (!a) return;
    PP.onthoud(); bron = plekken();
    // de knop waarop je klikt groeit uit tot de dienst
    var b = e.target.closest('.blok, .keus');
    if (b) { geklikt = PP.plek(b); bron = [geklikt].concat(bron.filter(function (p) { return p.id !== geklikt.id; })); }
  });
  addEventListener('hashchange', function () {
    var d = open() || document.getElementById('kies');
    scrollTo({ top: 0, behavior: 'instant' });
    beweeg(bron); pixels(bron); bron = null;
    var kop = d.querySelector('h1, h2'); kop.tabIndex = -1; kop.focus({ preventScroll: true });
  });
  // een geopende dienst is de hoofdkop van wat je ziet
  delen.forEach(function (d) {
    d.querySelector('h2').setAttribute('aria-level', '1');
    [].forEach.call(d.querySelectorAll('h3'), function (h) { h.setAttribute('aria-level', '2'); });
  });
  PP.blokken = function () { return PP.stand && PP.stand() ? null : plekken(); };
  if (PP.van && PP.van.blokken) beweeg(PP.van.blokken);
  pixels(null, true);
  if (open()) scrollTo({ top: 0, behavior: 'instant' });
})();

// Op de telefoon: de stappen van 'Zo pakken we het aan' per dienst in- en uitklappen.
// Zonder JavaScript, of op een breder scherm, staan de stappen gewoon open.
(function () {
  var smal = window.matchMedia('(max-width: 760px)');
  var delen = [].map.call(document.querySelectorAll('.svc .steps'), function (lijst) {
    var kop = lijst.previousElementSibling;
    var titel = kop.textContent;
    var knop = document.createElement('button');
    lijst.id = lijst.closest('section').id + '-stappen';
    knop.type = 'button';
    knop.className = 'toggle';
    knop.textContent = kop.textContent + ' in ' + lijst.children.length + ' stappen';
    knop.setAttribute('aria-controls', lijst.id);
    knop.addEventListener('click', function () { zet(!lijst.hidden); });
    function zet(dicht) {
      lijst.hidden = dicht;
      knop.setAttribute('aria-expanded', String(!dicht));
    }
    return function () {
      if (smal.matches) { kop.textContent = ''; kop.appendChild(knop); zet(true); }
      else { kop.textContent = titel; lijst.hidden = false; }
    };
  });
  function pas() { delen.forEach(function (deel) { deel(); }); }
  pas();
  smal.addEventListener('change', pas);
})();
