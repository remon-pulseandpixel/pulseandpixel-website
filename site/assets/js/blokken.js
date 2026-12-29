// Home: vier blokken vallen door elkaar. Klik op wat je herkent, of breng orde.
// Zonder JavaScript staan de blokken netjes op een rij en werken de links gewoon.
(function () {
  var PP = window.PP, M = window.Matter, arena = document.querySelector('.arena');
  if (!M || !arena) return;
  var bl = [].slice.call(arena.querySelectorAll('.blok')), knop = document.getElementById('orde');
  var motor, lijf = [], bw, bh, B, H, orde = false, sleep = null, net = false, zicht = true, loopt = false, rest = 0, vorige = 0;
  arena.classList.add('los');
  knop.hidden = false;

  function zet() { lijf.forEach(function (f, i) { bl[i].style.transform = 'translate(' + (f.position.x - bw / 2) + 'px,' + (f.position.y - bh / 2) + 'px) rotate(' + f.angle + 'rad)'; }); }
  function bouw() {
    B = arena.clientWidth; H = arena.clientHeight;
    if (!B) return;
    bw = Math.min((B - 12) / 2, H / 1.95); bh = Math.max(72, Math.min(130, bw * .42));
    arena.style.setProperty('--bw', bw + 'px'); arena.style.setProperty('--bh', bh + 'px'); arena.style.setProperty('--bf', Math.max(17, Math.min(26, bw * .103)) + 'px');
    motor = M.Engine.create({ gravity: { y: 1 } });
    var R = M.Bodies.rectangle, vast = { isStatic: true, friction: 1 };
    // begin en draaiing zo gekozen dat elk blok op elke schermbreedte leesbaar terechtkomt
    lijf = [[.54, -.45], [.45, -.44], [.32, .19], [.4, .52]].map(function (q, i) {
      var f = R(B * q[0], -bh - i * bh * 2.1, bw, bh, { angle: q[1], friction: .9, frictionStatic: 2, restitution: .12, density: .002, chamfer: { radius: 14 } });
      M.Body.setInertia(f, f.inertia * 5); return f;
    });
    M.Composite.add(motor.world, [R(B / 2, H + 100, B * 3, 200, vast), R(-100, 0, 200, H * 9, vast), R(B + 100, 0, 200, H * 9, vast)].concat(lijf));
    if (orde) lijf.forEach(function (f, i) { M.Body.setStatic(f, true); M.Body.setPosition(f, doel(i)); M.Body.setAngle(f, 0); });
    else if (PP.stil()) for (var i = 0; i < 500; i++) M.Engine.update(motor, 16.6);
    zet();
  }
  // geordend: twee aan twee op de vloer
  function doel(i) { return { x: B / 2 + (i % 2 ? 1 : -1) * (bw / 2 + 6), y: H - bh / 2 - 4 - (i < 2 ? bh + 12 : 0) }; }
  function stap() {
    M.Engine.update(motor, 16.6);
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
    wek();
  }
  function wek() { if (!loopt && zicht && !PP.stil()) { loopt = true; requestAnimationFrame(loop); } }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { zicht = e[0].isIntersecting; wek(); }).observe(arena);

  knop.addEventListener('click', function () {
    orde = !orde;
    knop.textContent = orde ? 'Gooi alles weer om' : 'Breng orde';
    bl.forEach(function (b) { b.textContent = orde ? b.dataset.na : b.dataset.voor; });
    if (PP.stil()) { bouw(); return; }
    lijf.forEach(function (f, i) {
      M.Body.setStatic(f, orde);
      if (!orde) { M.Body.setVelocity(f, { x: (i % 2 ? -1 : 1) * (3 + Math.random() * 4), y: -9 - Math.random() * 5 }); M.Body.setAngularVelocity(f, (i % 2 ? -1 : 1) * (.05 + Math.random() * .06)); }
    });
    wek();
  });

  // met de muis kun je de blokken ook oppakken
  function punt(e) { var r = arena.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  arena.addEventListener('dragstart', function (e) { e.preventDefault(); });
  arena.addEventListener('pointerdown', function (e) {
    var i = bl.indexOf(e.target.closest('.blok'));
    if (i < 0 || orde || e.button || PP.stil() || e.pointerType !== 'mouse') return;
    sleep = { f: lijf[i], p: punt(e) };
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
  function los() { if (sleep && sleep.c) { M.Composite.remove(motor.world, sleep.c); net = true; setTimeout(function () { net = false; }, 60); } sleep = null; }
  addEventListener('pointerup', los); addEventListener('pointercancel', los);
  arena.addEventListener('click', function (e) { if (net) e.preventDefault(); }, true);

  // onthoud waar de blokken lagen, zodat ze op de volgende pagina verder reizen
  PP.blokken = function () { return bl.map(function (b, i) { return PP.plek(b, lijf[i].angle); }); };
  PP.weg();
  var breedte = innerWidth, wacht;
  addEventListener('resize', function () { clearTimeout(wacht); wacht = setTimeout(function () { if (innerWidth !== breedte) { breedte = innerWidth; bouw(); } }, 150); });
  bouw();
  wek();
})();
