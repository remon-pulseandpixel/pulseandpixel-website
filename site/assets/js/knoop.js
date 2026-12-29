// Contact: een lijn in de knoop. Strijk erover met muis of vinger en hij komt los waar je strijkt.
// Elk verplicht veld dat je invult helpt ook mee. Is de knoop eruit, dan schrijft de lijn 'hoi'.
(function () {
  var PP = window.PP, vak = document.querySelector('.knoop'), form = document.querySelector('form[name=contact]');
  if (!vak || !form) return;
  var beeld = vak.querySelector('.knoop-beeld'), svg = vak.querySelector('svg'), pad = svg.querySelector('path'), punt = svg.querySelector('rect');
  var kop = vak.querySelector('.knoop-kop'), tip = vak.querySelector('.knoop-tip');
  var velden = ['voornaam', 'email', 'bericht', 'privacy'].map(function (n) { return form.elements[n]; });
  var N = 260, p = [], B, H, los = 0, klaar = false, hoi = 0, trek = 1, trekVan = 0, vorige = 0, loopt = false, inBeeld = true;
  beeld.hidden = false; tip.hidden = false;
  for (var i = 0; i <= N; i++) p.push({ los: 0, doel: 0, dx: 0, dy: 0, vx: 0, vy: 0, x: 0, y: 0 });

  /* ---------- de drie vormen: knoop, rechte lijn en 'hoi' ---------- */
  function kromme(a, b, c, d, t) { var u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; }
  var HOI = (function () {
    var ruw = [], x = 0, y = 0;
    function lijn(X, Y) { for (var t = 1; t <= 24; t++) ruw.push([x + (X - x) * t / 24, y + (Y - y) * t / 24]); x = X; y = Y; }
    function boog(a, b, c, d, e, f) { for (var t = 1; t <= 24; t++) ruw.push([kromme(x, a, c, e, t / 24), kromme(y, b, d, f, t / 24)]); x = e; y = f; }
    ruw.push([-.55, 0]); x = -.55; lijn(0, 0);
    boog(.2, .05, .44, .62, .37, .9); boog(.33, 1.08, .19, 1, .2, .76); lijn(.2, 0); boog(.22, .28, .33, .5, .45, .47); boog(.58, .43, .47, .1, .53, .03);
    boog(.6, -.04, .7, .12, .78, .3); boog(.82, .42, .87, .48, .95, .48); boog(.8, .5, .72, .36, .73, .23); boog(.74, .08, .83, 0, .95, 0); boog(1.09, .01, 1.17, .12, 1.16, .26); boog(1.15, .4, 1.07, .48, .95, .48);
    boog(1.05, .36, 1.2, .36, 1.33, .48); lijn(1.33, .12); boog(1.33, 0, 1.42, 0, 1.5, 0); lijn(2.05, 0);
    // gelijk verdeeld over de lengte
    var l = [0], uit = [], j = 1;
    for (var i = 1; i < ruw.length; i++) l.push(l[i - 1] + Math.hypot(ruw[i][0] - ruw[i - 1][0], ruw[i][1] - ruw[i - 1][1]));
    for (i = 0; i <= N; i++) {
      var d = l[l.length - 1] * i / N; while (j < l.length - 1 && l[j] < d) j++;
      var f = (d - l[j - 1]) / (l[j] - l[j - 1] || 1); uit.push([ruw[j - 1][0] + (ruw[j][0] - ruw[j - 1][0]) * f, ruw[j - 1][1] + (ruw[j][1] - ruw[j - 1][1]) * f]);
    }
    return uit;
  })();
  function zacht(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function maat() { B = svg.clientWidth; H = svg.clientHeight; svg.setAttribute('viewBox', '0 0 ' + B + ' ' + H); svg.querySelector('linearGradient').setAttribute('x2', B); }
  function vorm() {
    var s = Math.min(H * .84, B / 2.2), v = H - 6, h = Math.min(H * .8, B / 2.75), links = (B - 1.5 * h) / 2, w = zacht(hoi);
    for (var i = 0; i <= N; i++) {
      var q = p[i], t = i / N, k = (t - .06) / .88, x = t * B, y = v;
      if (k > 0 && k < 1) {
        var a = k * Math.PI * 2, e = Math.pow(Math.sin(Math.PI * k), .4) * (1 - zacht(q.los)), recht = B / 2 + (-.8 + 1.6 * k) * s;
        x += (recht - x) * (1 - zacht(q.los)) + e * (.44 * Math.cos(a * 7 + .4) + .2 * Math.sin(a * 11)) * s;
        y -= e * (.5 + .32 * Math.sin(a * 6 + 1) + .18 * Math.cos(a * 9.5 + 2)) * s;
      }
      if (w) {
        var X = links + HOI[i][0] * h, Y = v - HOI[i][1] * h;
        if (HOI[i][0] < 0) X = links * (1 + HOI[i][0] / .55); else if (HOI[i][0] > 1.5) X = links + 1.5 * h + (B - links - 1.5 * h) * (HOI[i][0] - 1.5) / .55;
        x += (X - x) * w; y += (Y - y) * w;
      }
      q.x = x + q.dx; q.y = y + q.dy;
    }
    punt.setAttribute('x', links + 1.33 * h - 6.5); punt.setAttribute('y', v - .66 * h - 6.5);
    punt.style.opacity = Math.max(0, (hoi - .8) * 5);
  }
  function teken() {
    vorm();
    var tot = Math.max(1, Math.round(N * trek)), d = 'M' + p[0].x.toFixed(1) + ' ' + p[0].y.toFixed(1);
    for (var i = 1; i < tot; i++) d += 'Q' + p[i].x.toFixed(1) + ' ' + p[i].y.toFixed(1) + ' ' + ((p[i].x + p[i + 1].x) / 2).toFixed(1) + ' ' + ((p[i].y + p[i + 1].y) / 2).toFixed(1);
    pad.setAttribute('d', d);
  }

  /* ---------- bewegen ---------- */
  function loop(ts) {
    loopt = false;
    var dt = Math.min(2, (ts - (vorige || ts - 16)) / 16.6), bezig = false, som = 0; vorige = ts;
    if (trek < 1) { if (!trekVan) trekVan = ts; trek = zacht((ts - trekVan) / 1800); bezig = true; }
    for (var i = 0; i <= N; i++) {
      var q = p[i], doel = Math.max(q.doel, los), o = p[Math.max(0, i - 1)], n = p[Math.min(N, i + 1)];
      q.los += (doel - q.los) * .09 * dt;
      // buren trekken elkaar mee, zoals bij een echt touw
      q.vx = (q.vx - q.dx * .035 + (o.dx + n.dx - 2 * q.dx) * .22) * .9; q.vy = (q.vy - q.dy * .035 + (o.dy + n.dy - 2 * q.dy) * .22) * .9;
      if (Math.abs(doel - q.los) > .003 || Math.abs(q.vx) + Math.abs(q.vy) + Math.abs(q.dx) + Math.abs(q.dy) > .05) bezig = true;
      som += q.los;
    }
    for (i = 0; i <= N; i++) { p[i].dx += p[i].vx * dt; p[i].dy += p[i].vy * dt; }
    p[0].dx = p[0].dy = p[N].dx = p[N].dy = 0;
    // is het meeste los, dan schiet de rest vanzelf mee
    if (!klaar && som / N > .7) af();
    if (klaar && som / N > .985 && hoi < 1) { hoi = Math.min(1, hoi + .011 * dt); bezig = true; }
    teken();
    if (bezig) wek(); else vorige = 0;
  }
  function wek() { if (!loopt && inBeeld) { loopt = true; requestAnimationFrame(loop); } }
  function af() {
    klaar = true; los = 1;
    kop.textContent = 'Hoi! Deze knoop is eruit.';
    tip.textContent = 'Nu die van jullie nog. Vertel me wat er speelt.';
    if (PP.stil()) { p.forEach(function (q) { q.los = 1; }); hoi = 1; teken(); } else wek();
  }
  function strijk(X, Y, kracht, straal) {
    var r = svg.getBoundingClientRect(), x = X - r.left, y = Y - r.top;
    if (x < -straal || y < -straal || x > B + straal || y > H + straal) { laatst = null; return; }
    var vx = laatst ? x - laatst[0] : 0, vy = laatst ? y - laatst[1] : 0, snel = Math.min(1, Math.hypot(vx, vy) / 14); laatst = [x, y];
    if (!snel || trek < 1) return;
    for (var i = 1; i < N; i++) {
      var q = p[i], a = 1 - Math.hypot(q.x - x, q.y - y) / straal;
      if (a <= 0) continue;
      q.vx += Math.max(-9, Math.min(9, vx)) * a * .3; q.vy += Math.max(-9, Math.min(9, vy)) * a * .3;
      // wat je raakt komt los, met een stukje touw aan beide kanten
      for (var j = -9; j <= 9; j++) { var b = p[i + j]; if (b) b.doel = Math.min(1, b.doel + a * snel * kracht * (1 - Math.abs(j) / 10)); }
    }
    if (PP.stil()) { p.forEach(function (q) { q.los = q.doel; q.vx = q.vy = 0; }); teken(); if (p.reduce(function (s, q) { return s + q.los; }, 0) / N > .7 && !klaar) af(); } else wek();
  }
  var laatst = null;
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') strijk(e.clientX, e.clientY, .013, 48); });
  // Met een vinger: ook als je onder het strijken door scrolt.
  beeld.addEventListener('touchstart', function () { laatst = null; }, { passive: true });
  beeld.addEventListener('touchmove', function (e) { strijk(e.touches[0].clientX, e.touches[0].clientY, .022, 52); }, { passive: true });

  function kijk() {
    var goed = velden.filter(function (v) { return v.validity.valid && (v.type === 'checkbox' || v.value.trim()); }).length;
    if (klaar) return;
    los = goed / velden.length * .95;
    if (goed === velden.length) af();
    else if (PP.stil()) { p.forEach(function (q) { q.los = Math.max(q.doel, los); }); teken(); } else wek();
  }
  form.addEventListener('input', kijk);
  form.addEventListener('change', kijk);
  var breed = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== breed) { breed = innerWidth; maat(); teken(); } });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { inBeeld = e[0].isIntersecting; wek(); }).observe(svg);

  maat(); kijk(); p.forEach(function (q) { q.los = los; }); teken();
  // Kom je van een andere pagina, dan worden de pixels de lijn. Anders tekent de lijn zichzelf.
  var punten = p.map(function (q) { return [q.x, q.y, q.x / B]; });
  if (PP.lijn && PP.lijn(svg, punten, function () { svg.style.opacity = 1; })) svg.style.opacity = 0;
  else if (!PP.stil()) { trek = 0; teken(); wek(); }
})();
