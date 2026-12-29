// Contactformulier: duidelijke Nederlandse meldingen bij het veld zelf.
// Zonder JavaScript controleert de browser de velden.
(function () {
  var form = document.querySelector('form[name=contact]');
  var teksten = {
    voornaam: 'Vul je voornaam in.',
    email: 'Vul je e-mailadres in, zodat ik je kan antwoorden.',
    bericht: 'Vertel kort waar ik je mee kan helpen.',
    privacy: 'Vink dit aan om je bericht te versturen.'
  };
  var velden = [].filter.call(form.elements, function (veld) { return teksten[veld.name]; });
  form.noValidate = true;

  // Kom je van een dienst (/contact/?over=coaching), dan staat er alvast een eerste zin. Je kunt hem gewoon aanpassen.
  var dienst = (location.search.match(/[?&]over=(strategie|coaching|facilitatie|realisatie)(&|$)/) || [])[1];
  var bericht = form.elements.bericht;
  if (dienst && !bericht.value) bericht.value = 'Ik heb een vraag over ' + dienst + '. ';

  function controleer(veld) {
    var id = 'fout-' + veld.name;
    var melding = document.getElementById(id);
    var leeg = veld.type !== 'checkbox' && !veld.value.trim();
    if (veld.validity.valid && !leeg) {
      if (melding) melding.remove();
      veld.removeAttribute('aria-invalid');
      veld.removeAttribute('aria-describedby');
      return true;
    }
    if (!melding) {
      melding = document.createElement('p');
      melding.id = id;
      melding.className = 'fout';
      veld.closest('label').after(melding);
    }
    melding.textContent = veld.validity.typeMismatch
      ? 'Dit e-mailadres klopt niet helemaal. Controleer het even.' : teksten[veld.name];
    veld.setAttribute('aria-invalid', 'true');
    veld.setAttribute('aria-describedby', id);
    return false;
  }

  velden.forEach(function (veld) {
    // Pas na een eerste melding meekijken, zodat niemand tijdens het typen wordt gestoord.
    veld.addEventListener(veld.type === 'checkbox' ? 'change' : 'input', function () {
      if (veld.hasAttribute('aria-invalid')) controleer(veld);
    });
  });
  var knop = form.querySelector('button[type=submit]');
  var knoptekst = knop.textContent;
  form.addEventListener('submit', function (e) {
    var fout = velden.filter(function (veld) { return !controleer(veld); });
    if (fout.length) { e.preventDefault(); fout[0].focus(); return; }
    knop.disabled = true;
    knop.textContent = 'Bezig met versturen…';
  });
  // Terug via de knop van de browser: het formulier is weer te gebruiken.
  window.addEventListener('pageshow', function () { knop.disabled = false; knop.textContent = knoptekst; });
})();
