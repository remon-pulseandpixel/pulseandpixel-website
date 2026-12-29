// Onthoudt wat iemand herkent en aanklikt, en zet dat klaar in het contactformulier.
// Alleen in dit tabblad (sessionStorage). Het gaat pas mee als iemand het formulier verstuurt.
(function () {
  var KLEUR = { strategie: ['#D80130', '#fff'], coaching: ['#8A4A78', '#fff'], facilitatie: ['#5E8FB0', '#111'], realisatie: ['#07BCD4', '#111'] };
  function lees() { try { return JSON.parse(sessionStorage.getItem('pp-herken')) || []; } catch (e) { return []; } }
  function schrijf(l) { try { sessionStorage.setItem('pp-herken', JSON.stringify(l)); } catch (e) { /* geen opslag */ } }

  function meld() {
    var l = lees(), tekst = l.map(function (h) { return h.tekst; });
    [].forEach.call(document.querySelectorAll('.neemmee'), function (p) {
      p.hidden = !l.length;
      p.textContent = 'Dit gaat mee: ' + tekst.join(' · ');
    });
    [].forEach.call(document.querySelectorAll('.keus'), function (k) { k.classList.toggle('gekozen', tekst.indexOf(k.dataset.herken) > -1); });
    var vak = document.querySelector('.mee');
    if (!vak) return;
    vak.hidden = !l.length;
    document.querySelector('[name=herkend]').value = tekst.join(', ');
    var lijst = vak.querySelector('ul');
    lijst.textContent = '';
    l.forEach(function (h, i) {
      var li = document.createElement('li'), k = document.createElement('button'), c = KLEUR[h.d] || KLEUR.strategie;
      k.type = 'button'; k.textContent = h.tekst; k.style.background = c[0]; k.style.color = c[1];
      k.setAttribute('aria-label', h.tekst + ' weghalen');
      k.addEventListener('click', function () {
        l.splice(i, 1); schrijf(l); meld();
        (lijst.querySelector('button') || document.querySelector('[name=bericht]')).focus();
      });
      li.appendChild(k); lijst.appendChild(li);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-herken]');
    if (!b || e.defaultPrevented) return;
    var l = lees().filter(function (h) { return h.tekst !== b.dataset.herken; });
    l.push({ d: b.dataset.d, tekst: b.dataset.herken });
    schrijf(l.slice(-6)); meld();
  });
  var form = document.querySelector('form[name=contact]');
  if (form) form.addEventListener('submit', function () { setTimeout(function () { if (form.querySelector('button[type=submit]').disabled) schrijf([]); }); });
  addEventListener('pageshow', meld);
  meld();
})();
