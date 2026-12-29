// Contact: een lijn in de knoop. Met elk verplicht veld dat je invult komt hij verder los.
// Is alles ingevuld, dan is de lijn recht en vormen de losse blokjes samen 'hoi'.
(function () {
  var PP = window.PP, vak = document.querySelector('.knoop'), form = document.querySelector('form[name=contact]');
  if (!vak || !form) return;
  vak.querySelector('.knoop-beeld').hidden = false;
  var svg = vak.querySelector('svg'), pad = svg.querySelector('path'), podium = vak.querySelector('.podium');
  var velden = ['voornaam', 'email', 'bericht', 'privacy'].map(function (n) { return form.elements[n]; });
  var los = 0, doel = 0, getrokken = PP.stil() ? 1 : 0, begin = 0, loopt = false, B, H;

  function maat() { B = svg.clientWidth; H = svg.clientHeight; svg.setAttribute('viewBox', '0 0 ' + B + ' ' + H); svg.querySelector('linearGradient').setAttribute('x2', B); }
  function teken() {
    var n = 300, s = Math.min(H * .84, B / 2.2), v = H - 6, d = 'M0 ' + v, u = 1 - los;
    for (var i = 0; i <= n; i++) {
      var t = i / n, a = t * Math.PI * 2, e = Math.pow(Math.sin(Math.PI * t), .4) * u;
      if (i === n) e = 0;
      d += 'L' + (B / 2 + (-.8 + 1.6 * t + e * (.44 * Math.cos(a * 7 + .4) + .2 * Math.sin(a * 11))) * s).toFixed(1) + ' ' + (v - e * (.5 + .32 * Math.sin(a * 6 + 1) + .18 * Math.cos(a * 9.5 + 2)) * s).toFixed(1);
    }
    pad.setAttribute('d', d + 'L' + B + ' ' + v);
    pad.style.strokeDashoffset = 1 - getrokken;
  }
  function loop(ts) {
    loopt = false;
    if (!begin) begin = ts;
    var p = Math.min(1, (ts - begin) / 1800); getrokken = p * p * (3 - 2 * p);
    los += (doel - los) * .07;
    if (Math.abs(doel - los) < .002) los = doel;
    teken();
    if (p < 1 || los !== doel) wek();
  }
  function wek() { if (!loopt) { loopt = true; requestAnimationFrame(loop); } }
  function kijk() {
    var goed = velden.filter(function (v) { return v.validity.valid && (v.type === 'checkbox' || v.value.trim()); }).length;
    doel = goed / velden.length;
    PP.toon(doel === 1 ? 'hoi' : 'strooi', podium);
    if (PP.stil()) { los = doel; teken(); } else wek();
  }
  form.addEventListener('input', kijk);
  form.addEventListener('change', kijk);
  addEventListener('resize', function () { maat(); teken(); });
  maat(); teken(); kijk();
})();
