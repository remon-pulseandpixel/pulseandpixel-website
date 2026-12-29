// Pixels die een vorm aannemen, op de muis reageren en meereizen van pagina naar pagina.
// Gebruik: PP.toon(vorm, element) laat de pixels naar die vorm vliegen, PP.weg() laat ze verdwijnen.
// Het doek ligt op de pagina zelf en niet vast op het scherm. Zo scrolt het met de inhoud mee, zonder haperen.
// Zonder WebGL gebeurt er niets en blijft de gewone inhoud staan. Bij 'minder beweging' staan de vormen stil.
(function () {
  var minder = matchMedia('(prefers-reduced-motion: reduce)');
  var stil = function () { return minder.matches; };
  var klem = function (x) { return Math.max(0, Math.min(1, x)); };
  var zacht = function (x) { return x * x * (3 - 2 * x); };
  var TAU = Math.PI * 2, rnd = Math.random;

  // Waar kwamen we vandaan? De vorige pagina heeft haar vorm of blokken achtergelaten.
  var van = null;
  try { van = JSON.parse(sessionStorage.getItem('pp-van')); sessionStorage.removeItem('pp-van'); } catch (e) { /* geen opslag */ }
  if (!van || Date.now() - van.tijd > 6000 || stil()) van = null;
  var PP = window.PP = { van: van, stil: stil, blokken: null, toon: function () {}, weg: function () {}, onthoud: function () {}, plek: plek, reis: reis };

  // Plek van een blok op het scherm, ook als het gedraaid is.
  function plek(el, hoek) {
    var r = el.getBoundingClientRect();
    return { id: el.dataset.d, x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth, h: el.offsetHeight, a: hoek || 0 };
  }
  // Laat een blok van zijn oude plek naar zijn nieuwe plek reizen.
  function reis(el, oud) {
    if (!oud || stil() || !el.animate) return;
    var n = plek(el);
    if (!n.w) return;
    el.animate([
      { transform: 'translate(' + (oud.x - n.x) + 'px,' + (oud.y - n.y) + 'px) rotate(' + oud.a + 'rad) scale(' + Math.max(.15, Math.min(1.6, oud.w / n.w)) + ',' + Math.max(.15, Math.min(1.6, oud.h / n.h)) + ')' },
      { transform: 'none' }
    ], { duration: 650, easing: 'cubic-bezier(.3,.8,.25,1)' });
  }
  addEventListener('pagehide', function () {
    var b = PP.blokken && PP.blokken(), s = PP.stand && PP.stand();
    if (!b && !s) return;
    try { sessionStorage.setItem('pp-van', JSON.stringify({ tijd: Date.now(), blokken: b, vorm: s && s.vorm, vak: s && s.vak })); } catch (e) { /* geen opslag */ }
  });

  var doek = document.createElement('canvas');
  var gl = doek.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return;
  doek.id = 'pixels';
  doek.hidden = true;
  doek.setAttribute('aria-hidden', 'true');
  document.body.appendChild(doek);
  document.documentElement.classList.add('pixels-aan');

  /* ---------- kleuren en vormen ---------- */
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  var WIT = [1, 1, 1], INKT = hex('#111111'), ROOD = hex('#D80130'), PAARS = hex('#8A4A78'), STAAL = hex('#5E8FB0'), CYAAN = hex('#07BCD4');
  var KLEUR = { strategie: ROOD, coaching: PAARS, facilitatie: STAAL, realisatie: CYAAN };
  // het verloop uit het logo
  function merk(t) { t = klem(t); return t < .35 ? mix(ROOD, PAARS, t / .35) : t < .68 ? mix(PAARS, STAAL, (t - .35) / .33) : mix(STAAL, CYAAN, (t - .68) / .32); }
  function schuin(x, y) { return merk((x + y + 1.5) / 3); }

  var KLEIN = innerWidth < 700, N = KLEIN ? 5000 : 9500;
  // f(i) geeft x, y, z, grootte en kleur; -1 tot 1 past in het vak
  function vorm(f) {
    var p = new Float32Array(N * 4), k = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) { var q = f(i); p.set(q.slice(0, 4), i * 4); k.set(q[4], i * 3); }
    return { p: p, k: k };
  }
  // leest een tekening op een klein doek uit, blokje voor blokje
  function lees(b, h, f) {
    var c = document.createElement('canvas'); c.width = b; c.height = h;
    var x = c.getContext('2d', { willReadFrequently: true }); f(x);
    var d = x.getImageData(0, 0, b, h).data, u = [];
    for (var i = 0; i < b * h; i++) if (d[i * 4 + 3] > 120) u.push([(i % b + .5 - b / 2) / (h / 2), -((i / b | 0) + .5 - h / 2) / (h / 2), [d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255]]);
    for (var j = u.length - 1; j > 0; j--) { var r = rnd() * (j + 1) | 0, w = u[j]; u[j] = u[r]; u[r] = w; }
    return u;
  }
  var maak = {
    strategie: function () {
      return vorm(function (i) {
        var f = i / N, a = rnd() * TAU;
        if (f < .46) { var b = rnd() * TAU, r = .085, x = Math.cos(a) * (.86 + Math.cos(b) * r), y = Math.sin(a) * (.86 + Math.cos(b) * r); return [x, y, Math.sin(b) * r, .024, schuin(x, y)]; }
        if (f < .54) { var t = (rnd() * 24 | 0) / 24 * TAU, s = .62 + rnd() * .1; return [Math.cos(t) * s, Math.sin(t) * s, 0, .022, STAAL]; }
        var kant = rnd() < .5 ? 1 : -1, l = Math.sqrt(rnd()), u = (1 - l) * .18 * (rnd() * 2 - 1), v = l * .62 * kant, h = .8;
        return [u * Math.cos(h) + v * Math.sin(h), -u * Math.sin(h) + v * Math.cos(h), (rnd() - .5) * .14 * (1 - l) + .05, .026, kant > 0 ? ROOD : INKT];
      });
    },
    coaching: function () {
      var u = lees(220, 170, function (x) {
        function bal(X, Y, b, h, p) { x.beginPath(); x.roundRect ? x.roundRect(X, Y, b, h, 20) : x.rect(X, Y, b, h); x.fill(); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.lineTo(p[4], p[5]); x.fill(); }
        bal(6, 8, 132, 74, [28, 78, 28, 112, 62, 78]); bal(88, 92, 126, 60, [160, 146, 196, 168, 192, 146]);
        x.globalCompositeOperation = 'destination-out';
        [[26, 28, 88], [26, 50, 58], [108, 110, 82], [108, 128, 50]].forEach(function (r) { x.fillRect(r[0], r[1], r[2], 9); });
      });
      return vorm(function () { var q = u[rnd() * u.length | 0]; return [q[0] * .8, q[1] * .8, (rnd() - .5) * .18, .018 + rnd() * .008, q[1] > -.04 ? mix(PAARS, ROOD, klem(-q[0])) : mix(STAAL, CYAAN, klem(q[0]))]; });
    },
    facilitatie: function () {
      return vorm(function (i) {
        var kan = .42, x, y, z, c;
        if (i / N < .3) { var a = rnd() * TAU, r = Math.sqrt(rnd()) * .54; x = Math.cos(a) * r; z = Math.sin(a) * r; y = -.02 + rnd() * .05; c = mix(hex('#c9d8e2'), WIT, rnd() * .4); }
        else {
          var n = i % 8, m = n / 8 * TAU + .2, b = rnd() * TAU; c = merk(n / 7);
          if (rnd() < .36) { var v = Math.acos(2 * rnd() - 1); x = Math.sin(v) * Math.cos(b) * .12; z = Math.sin(v) * Math.sin(b) * .12; y = .4 + Math.cos(v) * .12; }
          else { var h = rnd(), s = .17 * Math.sqrt(1 - h * h * .75); x = Math.cos(b) * s; z = Math.sin(b) * s; y = -.24 + h * .48; }
          x += Math.cos(m) * .82; z += Math.sin(m) * .82;
        }
        return [x, y * Math.cos(kan) - z * Math.sin(kan), y * Math.sin(kan) + z * Math.cos(kan), .024, c];
      });
    },
    realisatie: function () {
      return vorm(function (i) {
        var f = i / N, Z = 6;
        if (f < .82) {
          var n = Math.floor(Math.sqrt(rnd() * Z * Z)), h = (n + 1) / Z * 1.1, v = rnd(), x = -.95 + (n + rnd()) * (1.6 / Z), y = -.85 + rnd() * h, z = (rnd() - .5) * .5, c = merk(n / 5);
          if (v < .5) z = .25; else if (v < .85) { y = -.85 + h; c = mix(c, WIT, .55); } else { x = -.95 + n * (1.6 / Z); c = mix(c, INKT, .35); }
          return [x, y, z, .025, c];
        }
        if (f < .88) return [.5, .25 + rnd() * .7, (rnd() - .5) * .03, .02, INKT];
        var u = rnd(); return [.51 + u * .44, .95 - rnd() * .3, Math.sin(u * 7) * .05, .024, ROOD];
      });
    },
    // de lijn van de knoop op Contact: punten [x, y, kleur 0-1] in schermpunten vanaf de hoek van het vak
    lijn: function (el, punten) { return vorm(function () { var q = punten[rnd() * punten.length | 0]; return [q[0] + (rnd() - .5) * 3, -q[1] + (rnd() - .5) * 3, 0, 4, merk(q[2])]; }); },
    foto: function (el) {
      var h = 88, b = Math.round(h * el.naturalWidth / el.naturalHeight), u = lees(b, h, function (x) { x.drawImage(el, 0, 0, b, h); });
      return vorm(function (i) { var q = u[i % u.length]; return [q[0], q[1], 0, i >= u.length ? 0 : 2.2 / h, q[2]]; });
    },
    weg: function () { return vorm(function () { return [(rnd() - .5) * 3.6, (rnd() - .5) * 2.4, rnd() - .5, 0, merk(rnd())]; }); },
    // de gekleurde blokken van Home en Diensten, in schermpunten
    blokken: function (lijst) {
      var som = 0; lijst.forEach(function (b) { som += b.w * b.h; });
      var g = Math.sqrt(som / N) * 1.25;
      return vorm(function () {
        var r = rnd() * som, j = 0; while (j < lijst.length - 1 && (r -= lijst[j].w * lijst[j].h) > 0) j++;
        var b = lijst[j], x = (rnd() - .5) * b.w, y = (rnd() - .5) * b.h;
        return [b.x + x * Math.cos(b.a) - y * Math.sin(b.a), -(b.y + x * Math.sin(b.a) + y * Math.cos(b.a)), 0, g, KLEUR[b.id] || ROOD];
      });
    }
  };
  // [draaien, zweven] per vorm
  var AARD = { lijn: [0, 0], foto: [0, 0], weg: [0, 1], blokken: [0, 0] };

  /* ---------- tekenen ---------- */
  function shader(soort, bron) { var s = gl.createShader(soort); gl.shaderSource(s, bron); gl.compileShader(s); return s; }
  var prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER,
    'attribute vec4 pa,pb;attribute vec3 ka,kb;attribute float r;uniform vec3 sa,sb,fa,fb;uniform vec2 scherm,muis;uniform float t,tijd,dpr,muisAan;varying vec3 k;' +
    'vec4 plaats(vec4 p,vec3 s,vec3 f){vec3 q=p.xyz;float a=f.x*(sin(tijd*.45)*.45+(muis.x/scherm.x-.5)*.6*muisAan),c=cos(a),n=sin(a);q=vec3(q.x*c+q.z*n,q.y,-q.x*n+q.z*c);' +
    'q+=f.y*vec3(sin(tijd*.5+r*40.),cos(tijd*.4+r*70.),0.)*.05;float d=1./(1.-q.z*.28*f.x);q.xy*=d;return vec4(s.x+q.x*s.z,s.y-q.y*s.z,q.z,p.w*f.z*d*s.z);}' +
    'void main(){float u=clamp((t-r*.42)/.58,0.,1.);u=u*u*(3.-2.*u);vec4 p=mix(plaats(pa,sa,fa),plaats(pb,sb,fb),u);float w=sin(u*3.14159);' +
    'p.xy+=w*vec2(cos(r*50.+u*4.),sin(r*90.+u*4.))*min(scherm.x,scherm.y)*.12*(.3+fract(r*17.));p.w*=1.-w*.35;' +
    'vec2 v=p.xy-muis;float l=length(v)+.01;p.xy+=v/l*muisAan*smoothstep(120.,0.,l)*(46.+60.*fract(r*31.));' +
    'k=mix(ka,kb,smoothstep(.25,.75,u));gl_Position=vec4(p.x/scherm.x*2.-1.,1.-p.y/scherm.y*2.,-p.z*.2,1.);gl_PointSize=p.w*dpr;if(p.w<.05)gl_Position=vec4(2.,2.,2.,1.);}'));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 k;void main(){gl_FragColor=vec4(k,1.);}'));
  gl.linkProgram(prog); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  var U = {};
  ['sa', 'sb', 'fa', 'fb', 'scherm', 'muis', 't', 'tijd', 'dpr', 'muisAan'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  function buffer(d) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }
  function koppel(b, n, g) { var a = gl.getAttribLocation(prog, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, g, gl.FLOAT, false, 0, 0); }
  koppel(buffer(Float32Array.from({ length: N }, rnd)), 'r', 1);
  var klaar = {};
  function haal(naam, el, iets) {
    if (naam === 'blokken' || naam === 'lijn' || !klaar[naam]) { var v = naam === 'lijn' ? maak.lijn(el, iets) : maak[naam](iets || el); klaar[naam] = { p: buffer(v.p), k: buffer(v.k) }; }
    return klaar[naam];
  }

  /* ---------- het doek ---------- */
  // Alle plekken hieronder zijn gemeten vanaf de bovenkant van de pagina.
  // Tijdens een vlucht is het doek zo groot als het scherm, daarna alleen zo groot als de vorm zelf.
  var X = 0, Y = 0, B = 0, H = 0, D = Math.min(devicePixelRatio || 1, KLEIN ? 1.5 : 2);
  function leg(x, y, b, h) {
    X = Math.round(x); Y = Math.round(y); b = Math.round(b); h = Math.round(h);
    doek.style.transform = 'translate(' + X + 'px,' + Y + 'px)';
    if (b !== B || h !== H) {
      B = b; H = h; doek.style.width = B + 'px'; doek.style.height = H + 'px';
      doek.width = B * D; doek.height = H * D; gl.viewport(0, 0, doek.width, doek.height);
    }
    doek.hidden = false;
  }
  function legOver() { leg(0, scrollY, document.documentElement.clientWidth, innerHeight); }
  function legStrak() {
    var v = nu.vak(), m = KLEIN ? 24 : 110, b = document.documentElement.clientWidth, x = Math.max(0, v[0] - v[2] * 1.25 - m), y = Math.max(0, v[1] - v[2] * 1.15 - m);
    leg(x, y, Math.min(b, v[0] + v[2] * 1.25 + m) - x, v[1] + v[2] * 1.15 + m - y);
  }
  var muis = { x: -999, y: -999, aan: 0, zacht: 0 };
  addEventListener('pointermove', function (e) { muis.x = e.clientX; muis.y = e.clientY; muis.aan = e.pointerType === 'mouse' ? 1 : 0; });
  document.documentElement.addEventListener('pointerleave', function () { muis.aan = 0; });

  function meet(naam, el) {
    if (!el) return [document.documentElement.clientWidth / 2, scrollY + innerHeight / 2, innerHeight / 2];
    var r = el.getBoundingClientRect();
    if (naam === 'lijn') return [r.left, r.top + scrollY, 1];
    return [r.left + r.width / 2, r.top + scrollY + r.height / 2, (naam === 'foto' ? r.height : Math.min(r.width, r.height) * .92) / 2];
  }
  // een stand: vorm, buffers en het vak waarin hij staat. Het vak wordt onthouden en alleen opnieuw gemeten als de pagina verandert.
  function stand(naam, el, iets, vast) {
    return { naam: naam, el: el, b: haal(naam, el, iets), v: vast || meet(naam, el), vak: function () { return this.v; }, opnieuw: function () { if (!vast && el && el.offsetWidth) this.v = meet(naam, el); } };
  }
  var oud = null, nu = null, begin = 0, DUUR = 1300, vliegt = false, loopt = false, inBeeld = true, vorige = 0, beurt = 0, onthouden = null, daarna = null;
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { inBeeld = e[e.length - 1].isIntersecting; wek(); }).observe(doek);

  function stop() { nu = null; doek.hidden = true; }
  function teken(ts) {
    loopt = false;
    if (!nu) return;
    var rust = stil(), dt = Math.min(.05, (ts - vorige) / 1000);
    if (!vliegt && KLEIN && ++beurt % 2) { wek(); return; } // op de telefoon rustig bewegen op halve snelheid
    vorige = ts;
    muis.zacht += ((rust ? 0 : muis.aan) - muis.zacht) * Math.min(1, dt * 8);
    var t = rust ? 1 : klem((ts - begin) / DUUR), foto = 0;
    if (nu.naam === 'foto') { foto = rust ? 1 : klem((ts - begin - DUUR * .95) / 700); nu.el.style.opacity = foto; }
    if (t >= 1 && vliegt) {
      vliegt = false;
      if (daarna) { daarna(); daarna = null; }
      if (nu.naam === 'weg') { stop(); return; }
      legStrak();
    }
    if (foto >= 1 || (nu.naam === 'lijn' && ts - begin > DUUR + 350)) { stop(); return; }
    var a = oud || nu, va = a.vak(), vb = nu.vak(), fa = AARD[a.naam] || [1, 0], fb = AARD[nu.naam] || [1, 0];
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    koppel(a.b.p, 'pa', 4); koppel(a.b.k, 'ka', 3); koppel(nu.b.p, 'pb', 4); koppel(nu.b.k, 'kb', 3);
    gl.uniform3f(U.sa, va[0] - X, va[1] - Y, va[2]); gl.uniform3f(U.sb, vb[0] - X, vb[1] - Y, vb[2]);
    gl.uniform3f(U.fa, fa[0], fa[1], 1); gl.uniform3f(U.fb, fb[0], fb[1], 1 - klem((foto - .35) / .65) * (nu.naam === 'foto' ? 1 : 0));
    gl.uniform2f(U.scherm, B, H); gl.uniform2f(U.muis, muis.x - X, muis.y + scrollY - Y); gl.uniform1f(U.t, zacht(t)); gl.uniform1f(U.tijd, rust ? 0 : ts / 1000); gl.uniform1f(U.dpr, D); gl.uniform1f(U.muisAan, muis.zacht);
    gl.drawArrays(gl.POINTS, 0, N);
    if (!rust) wek();
  }
  function wek() { if (!loopt && nu && (inBeeld || vliegt)) { loopt = true; requestAnimationFrame(teken); } }
  function hermeet() { if (nu && nu.naam !== 'weg') { nu.opnieuw(); if (!vliegt) legStrak(); wek(); } }
  // Alleen opnieuw meten als de breedte of de inhoud verandert, niet als de adresbalk van de telefoon in- of uitschuift.
  if (window.ResizeObserver) new ResizeObserver(hermeet).observe(document.body); else addEventListener('resize', hermeet);
  addEventListener('pageshow', wek);

  function naar(naam, el, iets, vanBlokken) {
    if (nu && nu.naam === naam && nu.el === el) return;
    function vanaf(v) { return [v[0], v[1] + scrollY, v[2]]; }
    var hier = [0, scrollY, 1], start;
    if (vanBlokken) start = stand('blokken', null, vanBlokken, hier);
    else if (nu) start = stand(nu.naam, nu.el, null, onthouden ? vanaf(onthouden) : nu.vak());
    else if (van && van.vorm && maak[van.vorm]) start = stand(van.vorm, van.beeld, null, vanaf(van.vak));
    else if (van && van.blokken) start = stand('blokken', null, van.blokken, hier);
    else start = stand('weg', null);
    van = onthouden = null;
    oud = start; nu = stand(naam, el, iets); begin = performance.now(); vliegt = !stil();
    if (vliegt) legOver(); else legStrak();
    wek();
  }
  // Kom je van Over Rémon, dan valt eerst de foto uit elkaar. Die moet dus even geladen zijn (hij zit al in het geheugen van de browser).
  function metFoto(f) {
    if (!van || van.vorm !== 'foto') { f(); return; }
    var b = new Image(); b.src = '/assets/img/remon-portret-360.webp';
    b.onload = function () { if (van) van.beeld = b; f(); };
    b.onerror = function () { van = null; f(); };
  }
  PP.toon = function (naam, el, vanBlokken) { metFoto(function () { naar(naam, el, null, vanBlokken); }); };
  PP.weg = function () { if (nu || (van && van.vorm)) metFoto(function () { if (!stil() && (nu || van)) naar('weg', null); else stop(); }); };
  // De pixels worden samen een lijn. Geeft false als er geen pixels zijn om mee te beginnen.
  PP.lijn = function (el, punten, klaar) {
    if (!van || !(van.vorm || van.blokken)) return false;
    metFoto(function () { daarna = klaar; if (van) naar('lijn', el, punten); else { daarna = null; klaar(); } });
    return true;
  };
  function opScherm() { var v = nu.vak(); return [v[0], v[1] - scrollY, v[2]]; }
  PP.stand = function () { return nu && (nu.naam in KLEUR) ? { vorm: nu.naam, vak: opScherm() } : null; };
  // roep dit aan vlak voordat de inhoud van de pagina wisselt
  PP.onthoud = function () { onthouden = PP.stand() ? opScherm() : null; };

  // Over Rémon: kom je van een andere pagina, dan bouwen de pixels je foto op. Anders staat de foto er gewoon.
  var fotoEl = document.querySelector('.photo-portrait');
  if (fotoEl) {
    if (van) {
      fotoEl.style.opacity = 0;
      (fotoEl.decode ? fotoEl.decode() : Promise.resolve()).then(function () { naar('foto', fotoEl); }).catch(function () { fotoEl.style.opacity = 1; });
    }
    PP.stand = function () { var r = fotoEl.getBoundingClientRect(); return r.bottom > 0 ? { vorm: 'foto', vak: [r.left + r.width / 2, r.top + r.height / 2, r.height / 2] } : null; };
  }
})();
