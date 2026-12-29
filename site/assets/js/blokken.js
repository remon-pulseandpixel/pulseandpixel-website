// Home: vier blokken vallen door elkaar. Klik op wat je herkent, of breng orde.
// 'Weerstand' stuiptrekt af en toe, ook nog even vlak voor het 'Draagvlak' wordt. 'Uitvoering stokt' is kapot en wordt gemaakt.
// 'Trage besluiten' typt 'besluiten' steeds trager en is als laatste klaar. 'Koers niet scherp' zoekt scherpte.
// Zonder JavaScript staan de blokken netjes op een rij en werken de links gewoon.
(function () {
  var PP = window.PP, M = window.Matter, arena = document.querySelector('.arena');
  if (!M || !arena) return;
  var bl = [].slice.call(arena.querySelectorAll('.blok')), knop = document.getElementById('orde');
  var motor, lijf = [], bw, bh, B, H, orde = false, sleep = null, net = false, zicht = true, loopt = false, rest = 0, vorige = 0, stilte = 0, sinds = 0, klokken = [], omhoog = null, begonnen = false;
  // wanneer elk blok zijn nieuwe woord krijgt, in milliseconden na de klik
  var WANNEER = { strategie: 450, coaching: 600, facilitatie: 2300, realisatie: 1100 };
  arena.classList.add('los');
  knop.hidden = false;

  // het kapotte blok bestaat uit drie scherven met samen dezelfde tekst
  var kapot = arena.querySelector('[data-d=realisatie]');
  function woord(b, tekst) {
    b.textContent = '';
    if (b !== kapot) { b.textContent = tekst; return; }
    var t = document.createElement('span'); t.className = 'lees'; t.textContent = tekst; b.appendChild(t);
    for (var i = 1; i < 4; i++) { var c = document.createElement('span'); c.className = 'scherf s' + i; c.setAttribute('aria-hidden', 'true'); c.textContent = tekst; b.appendChild(c); }
  }
  // typt een woord af vanaf letter n, met steeds langere pauzes. De plek van de letters ligt al vast, zodat niets verspringt.
  var traag = arena.querySelector('[data-d=coaching]'), vaag = arena.querySelector('[data-d=strategie]');
  function typ(tekst, n, wacht, pauzes) {
    if (PP.stil()) { woord(traag, tekst); return; }
    traag.textContent = ''; traag.setAttribute('aria-label', tekst);
    var regel = document.createElement('span'), af = document.createElement('span'), streep = document.createElement('i'), rest = document.createElement('span');
    streep.className = 'streep'; rest.className = 'rest';
    regel.appendChild(af); regel.appendChild(streep); regel.appendChild(rest); traag.appendChild(regel);
    function toon() { af.textContent = tekst.slice(0, n); rest.textContent = tekst.slice(n); }
    toon();
    pauzes.forEach(function (p) { wacht += p; klokken.push(setTimeout(function () { n++; toon(); }, wacht)); });
    klokken.push(setTimeout(function () { streep.remove(); }, wacht + 1100));
  }
  function typTraag(wacht) { typ(traag.dataset.voor, 6, wacht, [200, 220, 260, 320, 400, 520, 680, 880, 1100]); }
  // de vervaging zit alleen op het woord; het blok zelf krijgt een zachte rand
  function maakVaag() { var s = document.createElement('span'); s.className = 'zoek'; s.textContent = vaag.dataset.voor; vaag.textContent = ''; vaag.appendChild(s); vaag.classList.add('vaag'); }
  // het gemaakte blok komt in een keer over de scherven heen: woord en vlak tegelijk
  function maakHeel() {
    var h = document.createElement('span'); h.className = 'heel'; h.setAttribute('aria-hidden', 'true'); h.textContent = kapot.dataset.na;
    kapot.querySelector('.lees').textContent = kapot.dataset.na; kapot.appendChild(h); kapot.classList.remove('kapot');
  }
  var stug = arena.querySelector('[data-d=facilitatie]');
  stug.classList.add('stuipt');
  woord(kapot, kapot.dataset.voor);
  maakVaag();
  kapot.classList.add('kapot');
  kapot.style.background = 'none';

  function zet() {
    lijf.forEach(function (f, i) {
      bl[i].style.transform = 'translate(' + (f.position.x - bw / 2) + 'px,' + (f.position.y - bh / 2) + 'px) rotate(' + f.angle + 'rad)';
    });
  }
  function bouw() {
    B = arena.clientWidth; H = arena.clientHeight;
    if (!B) return;
    bw = Math.min((B - 12) / 2, H / 1.95); bh = Math.max(72, Math.min(130, bw * .42));
    arena.style.setProperty('--bw', bw + 'px'); arena.style.setProperty('--bh', bh + 'px'); arena.style.setProperty('--bf', Math.max(17, Math.min(26, bw * .103)) + 'px');
    motor = M.Engine.create({ gravity: { y: 1 } });
    var R = M.Bodies.rectangle, vast = { isStatic: true, friction: 1 };
    lijf = bl.map(function (b, i) {
      var q = start(i), f = R(q.x, q.y, bw, bh, { angle: q.a, friction: .9, frictionStatic: 2, restitution: .12, density: .002, chamfer: { radius: 14 } });
      M.Body.setInertia(f, f.inertia * 5); return f;
    });
    M.Composite.add(motor.world, [R(B / 2, H + 100, B * 3, 200, vast), R(-100, 0, 200, H * 9, vast), R(B + 100, 0, 200, H * 9, vast)].concat(lijf));
    if (orde) lijf.forEach(function (f, i) { M.Body.setStatic(f, true); M.Body.setPosition(f, doel(i)); M.Body.setAngle(f, 0); });
    else if (PP.stil()) for (var i = 0; i < 500; i++) M.Engine.update(motor, 16.6);
    zet();
  }
  // begin en draaiing zo gekozen dat elk blok op elke schermbreedte leesbaar terechtkomt
  function start(i) { var q = [[.54, -.45], [.45, -.44], [.32, .19], [.4, .52]][i]; return { x: B * q[0], y: -bh - i * bh * 2.1, a: q[1] }; }
  // geordend: twee aan twee op de vloer
  function doel(i) { return { x: B / 2 + (i % 2 ? 1 : -1) * (bw / 2 + 6), y: H - bh / 2 - 4 - (i < 2 ? bh + 12 : 0) }; }
  function stap() {
    M.Engine.update(motor, 16.6);
    var nu = performance.now() - sinds;
    // omgooien: eerst schieten de blokken omhoog, dan vallen ze net als bij het begin
    if (omhoog) {
      var k = Math.min(1, nu / 550);
      lijf.forEach(function (f, i) {
        var a = omhoog[i], b = start(i), e = k * k;
        M.Body.setPosition(f, { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * e }); M.Body.setAngle(f, a.a + (b.a - a.a) * e);
      });
      if (k === 1) { omhoog = null; bouw(); }
    }
    if (orde) lijf.forEach(function (f, i) {
      var d = doel(i), k = .13;
      M.Body.setPosition(f, { x: f.position.x + (d.x - f.position.x) * k, y: f.position.y + (d.y - f.position.y) * k });
      M.Body.setAngle(f, Math.atan2(Math.sin(f.angle), Math.cos(f.angle)) * (1 - k));
    });
  }
  function loop(t) {
    loopt = false;
    rest = Math.min(.05, rest + (t - vorige) / 1000); vorige = t;
    var n = 0;
    while (rest >= .0166) { stap(); rest -= .0166; n++; }
    if (n) zet();
    // ligt alles stil, dan stopt het rekenen tot er weer iets gebeurt
    var beweegt = sleep || performance.now() - sinds < 2700 || lijf.some(function (f) { return f.speed > .12 || f.angularSpeed > .002; });
    stilte = beweegt ? 0 : stilte + 1;
    if (stilte < 40) wek();
  }
  function wek() { if (!loopt && zicht && !PP.stil()) { loopt = true; requestAnimationFrame(loop); } }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { zicht = e[0].isIntersecting; if (zicht && !begonnen) { begonnen = true; if (!orde) { typTraag(1300); maakVaag(); } } if (stilte < 40) wek(); }).observe(arena);

  knop.addEventListener('click', function () {
    orde = !orde;
    knop.textContent = orde ? 'Gooi alles weer om' : 'Breng op orde';
    klokken.forEach(clearTimeout); klokken = []; sinds = performance.now(); stilte = 0;
    function later(f, ms) { if (PP.stil()) f(); else klokken.push(setTimeout(f, ms)); }
    bl.forEach(function (b) {
      b.classList.remove('om');
      if (b === traag && !orde) { typTraag(1900); return; }
      if (b === vaag) {
        if (!orde) { maakVaag(); return; }
        later(function () { b.classList.remove('vaag'); }, 200);
      }
      if (b === kapot && orde) { later(maakHeel, WANNEER.realisatie); return; }
      later(function () { woord(b, orde ? b.dataset.na : b.dataset.voor); b.classList.add('om'); }, orde ? WANNEER[b.dataset.d] : 0);
    });
    kapot.classList.toggle('kapot', !orde || !PP.stil());
    stug.classList.toggle('stuipt', !orde); stug.classList.toggle('stuipt-na', orde);
    later(function () { stug.classList.remove('stuipt-na'); }, WANNEER.facilitatie);
    if (PP.stil()) { bouw(); return; }
    omhoog = orde ? null : lijf.map(function (f) { return { x: f.position.x, y: f.position.y, a: f.angle }; });
    lijf.forEach(function (f) { M.Body.setStatic(f, true); });
    wek();
  });

  // met de muis kun je de blokken ook oppakken
  function punt(e) { var r = arena.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  arena.addEventListener('dragstart', function (e) { e.preventDefault(); });
  arena.addEventListener('pointerdown', function (e) {
    var i = bl.indexOf(e.target.closest('.blok'));
    if (i < 0 || orde || omhoog || e.button || PP.stil() || e.pointerType !== 'mouse') return;
    sleep = { f: lijf[i], p: punt(e) }; stilte = 0; wek();
  });
  addEventListener('pointermove', function (e) {
    if (!sleep) return;
    var p = punt(e), f = sleep.f;
    if (!sleep.c && Math.hypot(p.x - sleep.p.x, p.y - sleep.p.y) > 6) {
      sleep.c = M.Constraint.create({ pointA: p, bodyB: f, pointB: { x: sleep.p.x - f.position.x, y: sleep.p.y - f.position.y }, length: 0, stiffness: .12, damping: .1 });
      M.Composite.add(motor.world, sleep.c);
    }
    if (sleep.c) sleep.c.pointA = p;
  });
  function los() { if (sleep && sleep.c) { M.Composite.remove(motor.world, sleep.c); net = true; setTimeout(function () { net = false; }, 60); } sleep = null; stilte = 0; }
  addEventListener('pointerup', los); addEventListener('pointercancel', los);
  arena.addEventListener('click', function (e) { if (net) e.preventDefault(); }, true);

  // onthoud waar de blokken lagen, zodat ze op de volgende pagina verder reizen
  PP.blokken = function () { return bl.map(function (b, i) { return PP.plek(b, lijf[i].angle); }); };
  PP.weg();
  var breedte = innerWidth, wacht;
  addEventListener('resize', function () { clearTimeout(wacht); wacht = setTimeout(function () { if (innerWidth !== breedte) { breedte = innerWidth; stilte = 0; bouw(); wek(); } }, 150); });
  bouw();
  wek();
})();
