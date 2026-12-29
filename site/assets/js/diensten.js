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
  // Kom je binnen op een dienst (bijvoorbeeld /diensten/#coaching), dan blijf je daar na het inklappen.
  var doel = location.hash && document.getElementById(location.hash.slice(1));
  if (doel) doel.scrollIntoView();
})();
