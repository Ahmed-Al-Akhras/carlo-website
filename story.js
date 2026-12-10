// Carlo scroll story. Each [data-scene] section is pinned (CSS) and driven by its scroll progress p ∈ [0, 1].
// pour: carton tips over a glass and fills it · flavors: colour morph + masked carton slide
// coverage: route draws and the van drives between branches · contact: order steps fill in.
(function () {
  window.carloStory = true;
  var AR = document.documentElement.lang === 'ar';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ramp = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };       // 0→1 between a and b
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var vh = function () { return window.innerHeight; };
  function progress(sec) {
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - vh();
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }

  /* ---------- Header ---------- */
  var nav = document.getElementById('nav');

  /* ---------- 1 · Pour ---------- */
  var pour = document.getElementById('pour');
  var P = pour && {
    art: pour.querySelector('.art'), cp: pour.querySelector('.cp'), glass: pour.querySelector('.glass'),
    liq: pour.querySelector('.liq'), stream: pour.querySelector('.stream'), splash: pour.querySelector('.splash'),
    steps: pour.querySelectorAll('.step'), guests: pour.querySelector('.guests'), word: pour.querySelector('.bgword'), floats: pour.querySelectorAll('.float')
  };
  var G = {};
  function measurePour() {
    var a = P.art.getBoundingClientRect(), g = P.glass.getBoundingClientRect();
    G.W = a.width; G.H = a.height;
    G.gx = g.left - a.left + g.width / 2; G.gTop = g.top - a.top; G.gH = g.height; G.gW = g.width;
    G.ch = P.cp.offsetHeight; G.cw = P.cp.offsetWidth;
    var mobile = G.W < 600;
    // pivot = carton's top-centre (its spout). Start upright beside the glass, then hang over it to pour.
    G.p0 = { x: G.gx + (AR ? 1 : 1) * G.W * (mobile ? .24 : .26), y: G.H * (mobile ? .02 : .1) };
    G.p1 = { x: G.gx - G.gW * .08, y: G.gTop - G.H * (mobile ? .1 : .13) };
    G.p2 = { x: G.gx + G.W * (mobile ? .4 : .5), y: -G.H * .95 };   // leaves the frame completely
    // Phones: fit the guests photo between the header and the last beat's text, centred in that room
    if (P.guests) {
      if (mobile) {
        var st = P.steps[P.steps.length - 1], tf = st.style.transform; st.style.transform = 'none';
        var textTop = st.getBoundingClientRect().top - a.top; st.style.transform = tf;
        var room = Math.max(120, textTop - 14), h = Math.min(G.W * 1.1 * .4823, room);
        P.guests.style.width = (h / .4823).toFixed(1) + 'px';
        P.guests.style.bottom = (G.H - textTop + 14 + (room - h) / 2).toFixed(1) + 'px';
      } else { P.guests.style.width = ''; P.guests.style.bottom = ''; }
    }
  }
  function drawPour(p) {
    var move = ease(ramp(p, .1, .32));          // carton travels to the glass and tips
    var back = ease(ramp(p, .84, .97));         // carton leaves
    var grow = ramp(p, .3, .36);                // stream reaches the glass
    var fill = ease(ramp(p, .33, .82)) * .84;   // glass level
    var cut = ramp(p, .8, .86);                 // stream tail falls away
    var ang = lerp(lerp(-6, -128, move), -24, back);
    var x = lerp(lerp(G.p0.x, G.p1.x, move), G.p2.x, back), y = lerp(lerp(G.p0.y, G.p1.y, move), G.p2.y, back);
    P.cp.style.transform = 'translate3d(' + (x - G.cw / 2) + 'px,' + y + 'px,0) rotate(' + ang + 'deg)';
    P.cp.style.opacity = (1 - ramp(p, .9, .97)).toFixed(3);

    var inner = G.gH * .96, surface = G.gTop + G.gH - inner * fill - 4;
    var top = G.p1.y + 6, len = Math.max(0, surface - top);
    var showStream = grow > 0 && cut < 1 && back < .05;
    P.stream.style.opacity = showStream ? 1 : 0;
    P.stream.style.left = (G.p1.x - P.stream.offsetWidth / 2) + 'px';
    P.stream.style.top = (top + len * cut) + 'px';
    P.stream.style.height = (len * grow * (1 - cut)) + 'px';
    P.splash.style.left = G.p1.x + 'px';
    P.splash.style.top = surface + 'px';
    P.art.classList.toggle('pouring', grow >= 1 && cut < .5);
    P.liq.style.transform = 'translateY(' + ((1 - fill) * 100) + '%)';

    // payoff: the full glass makes way for the guests raising theirs
    var away = ease(ramp(p, .8, .9)), meet = ease(ramp(p, .82, .96));
    P.glass.style.opacity = (1 - away).toFixed(3);
    P.glass.style.transform = 'translateY(' + (away * 40).toFixed(1) + 'px) scale(' + (1 - away * .12).toFixed(3) + ')';
    if (P.guests) {
      P.guests.style.opacity = meet.toFixed(3);
      P.guests.style.transform = 'translate3d(-50%,' + ((1 - meet) * 22).toFixed(2) + '%,0) scale(' + (.94 + meet * .06).toFixed(4) + ')';
    }

    // copy: three beats
    // beats hand over without an empty frame
    var o = [1 - ramp(p, .14, .2), ramp(p, .18, .25) * (1 - ramp(p, .6, .66)), ramp(p, .64, .71)];
    P.steps.forEach(function (s, i) {
      var v = o[i];
      s.style.opacity = v;
      s.style.transform = 'translateY(' + (1 - v) * (i === 0 ? -30 : 40) + 'px)';
      s.style.visibility = v < .01 ? 'hidden' : 'visible';
    });
    P.word.style.transform = 'translateX(' + (AR ? 1 : -1) * p * 12 + '%)';
    P.floats.forEach(function (f, i) {
      f.style.transform = 'translate3d(0,' + (-p * (120 + i * 70)) + 'px,0) rotate(' + p * (i % 2 ? -90 : 120) + 'deg)';
      f.style.opacity = (1 - ramp(p, .84, .94)).toFixed(3);
    });
  }

  /* ---------- 2 · Flavours ---------- */
  var fl = document.getElementById('products');
  var stage = document.getElementById('stage');
  var tabs = fl ? fl.querySelectorAll('.fl-data span') : [];
  var names = fl ? fl.querySelectorAll('.fl-name') : [];
  var descs = fl ? fl.querySelectorAll('.fl-desc') : [];
  var flCta = document.getElementById('fl-cta');
  var flLive = document.getElementById('fl-live');
  var SHAPE = {
    cube: '<use href="#fr-cube"/>', leaf: '<use href="#fr-leaf"/>',
    wheel: '<circle cx="50" cy="50" r="47" fill="currentColor"/><circle cx="50" cy="50" r="40" fill="#fff" opacity=".55"/><circle cx="50" cy="50" r="36" fill="currentColor" opacity=".85"/><g stroke="#fff" stroke-width="3" opacity=".75"><path d="M50 14v72M14 50h72M24.5 24.5l51 51M75.5 24.5l-51 51"/></g><circle cx="50" cy="50" r="5" fill="#fff"/>',
    half: '<circle cx="50" cy="50" r="46" fill="currentColor"/><circle cx="50" cy="50" r="38" fill="#fff7e6"/><circle cx="50" cy="50" r="17" fill="currentColor" opacity=".35"/><g fill="#5b3a1a" opacity=".7"><circle cx="44" cy="46" r="3"/><circle cx="56" cy="47" r="3"/><circle cx="50" cy="57" r="3"/></g>',
    berry: '<circle cx="50" cy="50" r="44" fill="currentColor"/><circle cx="50" cy="56" r="36" fill="#000" opacity=".12"/><circle cx="36" cy="34" r="11" fill="#fff" opacity=".5"/>',
    ring: '<circle cx="50" cy="50" r="31" fill="none" stroke="currentColor" stroke-width="30"/><circle cx="50" cy="50" r="31" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-dasharray="5 7"/>'
  };
  var FRUIT = {
    mango: [['cube', '#ffb21f'], ['leaf'], ['cube', '#ff9f1a'], ['cube', '#ffc23d']],
    orange: [['wheel', '#f7931e'], ['leaf'], ['wheel', '#ff8a00'], ['wheel', '#ffa733']],
    apple: [['half', '#d8262f'], ['leaf'], ['half', '#9bc53d'], ['half', '#c7202b']],
    guava: [['half', '#a7c95a'], ['leaf'], ['half', '#9cc65b'], ['berry', '#f08f8a']],
    grapes: [['berry', '#6a2c91'], ['leaf'], ['berry', '#7d3aa8'], ['berry', '#5a2380']],
    pomegranate: [['berry', '#c0152f'], ['leaf'], ['half', '#c81d3a'], ['berry', '#e0314c']],
    pineapple: [['ring', '#ffcc2e'], ['leaf'], ['ring', '#ffd54a'], ['cube', '#ffc21f']],
    cocktail: [['wheel', '#f7931e'], ['berry', '#6a2c91'], ['cube', '#ffb21f'], ['half', '#d8262f']]
  };
  var SLOT = [
    { x: 8, y: 10, w: 13, r: -18, z: 'back', d: .55 }, { x: 76, y: 16, w: 11, r: 24, z: 'back', d: .55 },
    { x: 4, y: 62, w: 17, r: 12, z: 'front', d: 1.4 }, { x: 78, y: 68, w: 13, r: -26, z: 'front', d: 1.4 }
  ];
  var scenes = [], cur = 0, running = [];
  var rest = function (i) { return i % 2 ? -5 : 5; };
  if (fl) {
    stage.innerHTML = Array.prototype.map.call(tabs, function (t, i) {
      var id = t.getAttribute('data-id');
      var fruit = function (z) {
        return FRUIT[id].map(function (fr, k) {
          var s = SLOT[k]; if (s.z !== z) return '';
          return '<div class="layer fruit ' + z + '" style="left:' + s.x + '%;top:' + s.y + '%;width:' + s.w + '%;--depth:' + s.d + '"><div class="mover" data-depth="' + s.d + '"><div class="bob" style="animation-delay:-' + k * 1.3 + 's"><svg viewBox="0 0 100 100" style="color:' + (fr[1] || '#3f8f3a') + ';transform:rotate(' + s.r + 'deg)">' + SHAPE[fr[0]] + '</svg></div></div></div>';
        }).join('');
      };
      return '<div class="scene' + (i ? '' : ' on') + '">' + fruit('back') +
        '<div class="layer carton" style="--depth:1"><div class="mover" style="transform:rotate(' + rest(i) + 'deg)"><img ' + (i ? 'data-src' : 'src') + '="assets/cartons/' + id + '.png" alt="" width="139" height="319"></div></div>' + fruit('front') + '</div>';
    }).join('');
    scenes = stage.querySelectorAll('.scene');
  }
  function loadImg(sc) { var im = sc.querySelector('img[data-src]'); if (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); } }
  function waFlavor(name) {
    var m = flCta.getAttribute('data-msg').split('|');
    return 'https://wa.me/966504608210?text=' + encodeURIComponent(m[0] + '\n' + m[1] + name + '\n' + m[2] + '\n' + m[3]);
  }
  function anim(el, frames, opts) { var a = el.animate(frames, Object.assign({ easing: EASE, fill: 'both' }, opts)); running.push(a); return a; }
  function settle() {
    running.forEach(function (a) { a.cancel(); }); running = [];
    scenes.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
    names.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
    descs.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
  }
  function go(n) {
    if (n === cur) return;
    var dir = n > cur ? 1 : -1, old = cur, t = tabs[n];
    settle(); cur = n;
    fl.style.setProperty('--c1', t.getAttribute('data-c1'));
    fl.style.setProperty('--c2', t.getAttribute('data-c2'));
    fl.style.setProperty('--ink', t.getAttribute('data-ink'));
    names.forEach(function (s, i) { if (i === n) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    descs.forEach(function (s, i) { if (i === n) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    flCta.href = waFlavor(t.getAttribute('data-name'));
    flLive.textContent = t.getAttribute('data-name');
    var so = scenes[old], sn = scenes[n];
    loadImg(sn); if (scenes[n + 1]) loadImg(scenes[n + 1]);
    [so, sn, names[old], names[n], descs[old], descs[n]].forEach(function (e) { e.classList.add('on'); });
    var done = function () { if (cur === n) settle(); };
    if (reduce.matches) {
      anim(sn, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease' });
      anim(so, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease' }).finished.then(done, function () {});
      return;
    }
    var H = stage.clientHeight, tilt = n % 2 ? -12 : 12, D = 900;
    anim(so.querySelector('.carton .mover'), [{ transform: 'translateY(0) rotate(' + rest(old) + 'deg)' }, { transform: 'translateY(' + dir * H * 1.05 + 'px) rotate(' + (rest(old) - tilt * .5) + 'deg)' }], { duration: D });
    so.querySelectorAll('.fruit .mover').forEach(function (m, k) {
      anim(m, [{ transform: 'none' }, { transform: 'translateY(' + dir * H * (.75 + .4 * m.getAttribute('data-depth')) + 'px) rotate(' + dir * 30 + 'deg)' }], { duration: D, delay: k * 30 });
    });
    anim(sn.querySelector('.carton .mover'), [{ transform: 'translateY(' + -dir * H * 1.05 + 'px) rotate(' + tilt + 'deg)' }, { transform: 'translateY(0) rotate(' + rest(n) + 'deg)' }], { duration: D + 100, delay: 100 });
    sn.querySelectorAll('.fruit .mover').forEach(function (m, k) {
      var d = +m.getAttribute('data-depth');
      anim(m, [{ transform: 'translateY(' + -dir * H * (.75 + .4 * d) + 'px) rotate(' + -dir * 40 + 'deg)' }, { transform: 'none' }], { duration: D + 150, delay: 150 + d * 70 + k * 25 });
    });
    [[names[old], names[n]], [descs[old], descs[n]]].forEach(function (pair, j) {
      anim(pair[0], [{ transform: 'translateY(0)', filter: 'blur(0)', opacity: 1 }, { transform: 'translateY(' + dir * 100 + '%)', filter: 'blur(8px)', opacity: 0 }], { duration: 650, delay: j * 40 });
      anim(pair[1], [{ transform: 'translateY(' + -dir * 100 + '%)', filter: 'blur(8px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 750, delay: 140 + j * 40 });
    });
    Promise.all(running.map(function (a) { return a.finished; })).then(done, function () {});
  }
  if (fl && window.matchMedia('(pointer: fine)').matches) {
    fl.addEventListener('pointermove', function (e) {
      if (reduce.matches) return;
      stage.style.setProperty('--px', ((e.clientX / window.innerWidth) - .5) * 2);
      stage.style.setProperty('--py', ((e.clientY / vh()) - .5) * 2);
    });
  }
  function drawFlavors(p) { if (fl) go(Math.min(tabs.length - 1, Math.floor(p * tabs.length))); }

  /* ---------- 3 · Coverage ---------- */
  var cov = document.getElementById('coverage');
  var route = document.getElementById('route'), truck = document.getElementById('truck'), flip = document.getElementById('truck-flip');
  var cities = cov ? cov.querySelectorAll('.city') : [], bigs = cov ? cov.querySelectorAll('.cities-big span') : [];
  var RL = route ? route.getTotalLength() : 0, stops = [0, 0, 1];
  if (route) {
    // where along the route Makkah sits (closest point to its dot)
    var mk = { x: 318, y: 540 }, best = 1e9;
    for (var s = 0; s <= 200; s++) {
      var pt = route.getPointAtLength(RL * s / 200), d = (pt.x - mk.x) * (pt.x - mk.x) + (pt.y - mk.y) * (pt.y - mk.y);
      if (d < best) { best = d; stops[1] = s / 200; }
    }
    route.style.strokeDasharray = RL;
  }
  function drawCoverage(p) {
    var q = ease(ramp(p, .08, .88));
    route.style.strokeDashoffset = RL * (1 - q);
    var a = route.getPointAtLength(RL * q), b = route.getPointAtLength(Math.min(RL, RL * q + 2));
    truck.setAttribute('transform', 'translate(' + a.x + ' ' + (a.y - 16) + ')');
    flip.setAttribute('transform', b.x < a.x - .01 ? 'scale(-1 1)' : '');
    var at = q >= stops[2] - .01 ? 2 : q >= stops[1] - .01 ? 1 : 0;
    cities.forEach(function (c, i) { c.classList.toggle('lit', q >= stops[i] - .01); });
    bigs.forEach(function (b2, i) { b2.classList.toggle('on', i === at); b2.classList.toggle('past', i < at); });
  }

  /* ---------- 4/5 · About van, contact steps, reveals ---------- */
  var van = document.querySelector('[data-drive]');
  var steps = document.getElementById('steps');
  var stepItems = steps ? steps.querySelectorAll('li') : [];
  function through(el) { var r = el.getBoundingClientRect(); return clamp((vh() - r.top) / (vh() + r.height), 0, 1); }
  function drawLater() {
    if (van && !reduce.matches) {
      var t = ease(ramp(through(van), .05, .5));
      van.style.transform = 'translateX(' + (1 - t) * -45 + '%) rotate(' + (1 - t) * -2 + 'deg)';
      van.style.opacity = .2 + t * .8;
    }
    if (steps) {
      var sp = ramp(through(steps), .12, .4);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) sp = 1;
      steps.style.setProperty('--sp', sp);
      stepItems.forEach(function (li, i) { li.classList.toggle('on', sp >= i / (stepItems.length - 1) - .02); });
    }
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
  } else document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('in'); });

  /* ---------- Header theme follows the section under it ---------- */
  var themed = [[document.getElementById('pour'), 'gold'], [document.getElementById('products'), 'light'], [document.getElementById('contact'), 'gold']];
  function themeNav() {
    var y = nav.getBoundingClientRect().bottom - 20, theme = 'dark';
    themed.forEach(function (t) { if (!t[0]) return; var r = t[0].getBoundingClientRect(); if (r.top <= y && r.bottom > y) theme = t[1]; });
    if (nav.getAttribute('data-theme') !== theme) nav.setAttribute('data-theme', theme);
    if (theme === 'light' && tabs[cur]) nav.style.setProperty('--nav-flavor', tabs[cur].getAttribute('data-ink') === '#ffffff' ? '#ffffff' : tabs[cur].getAttribute('data-ink'));
  }

  /* ---------- Autoplay: the page plays itself on a loop, like a video ---------- */
  var auto = (function () {
    var fade = document.createElement('div');
    fade.className = 'loop-fade'; fade.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fade);
    var keys = null, total = 0, t = 0, playing = false, last = 0, raf = 0, idle = 0, looping = false;
    function top(el) { return el.getBoundingClientRect().top + window.scrollY; }
    function span(el) { return Math.max(0, el.offsetHeight - vh()); }
    function build() {
      var k = [];
      function add(to, move, hold) { k.push({ to: Math.max(0, Math.round(to)), move: move, hold: hold }); }
      add(0, 0, 250);
      if (pour) add(top(pour) + span(pour), 9500, 2800);
      if (fl) for (var i = 0; i < tabs.length; i++) add(top(fl) + span(fl) * (i + .5) / tabs.length, i ? 750 : 1300, 1500);
      if (cov) { add(top(cov), 1000, 0); add(top(cov) + span(cov), 6500, 1000); }
      var ab = document.getElementById('about');
      if (ab) add(top(ab) + ab.offsetHeight / 2 - vh() / 2, 1800, 1800);
      add(document.documentElement.scrollHeight - vh(), 1800, 1800);
      var prev = 0; total = 0;
      k.forEach(function (s) { s.to = Math.max(prev, s.to); s.from = prev; s.start = total; total += s.move + s.hold; prev = s.to; });
      keys = k;
    }
    function sine(x) { return -(Math.cos(Math.PI * x) - 1) / 2; }
    function yAt(time) {
      for (var i = 0; i < keys.length; i++) {
        var s = keys[i];
        if (time < s.start + s.move + s.hold || i === keys.length - 1) {
          var m = s.move ? Math.min(1, Math.max(0, (time - s.start) / s.move)) : 1;
          return s.from + (s.to - s.from) * sine(m);
        }
      }
      return 0;
    }
    function seek() { /* time that matches where the visitor is now */
      var lo = 0, hi = total, y = window.scrollY;
      for (var n = 0; n < 30; n++) { var mid = (lo + hi) / 2; if (yAt(mid) < y - 1) lo = mid; else hi = mid; }
      t = window.scrollY >= document.documentElement.scrollHeight - vh() - 4 ? total - 1 : hi;
    }
    function restart() { /* fade out, jump to the top, fade back in */
      looping = true; fade.classList.add('on');
      setTimeout(function () {
        t = 0; window.scrollTo(0, 0);
        fade.classList.remove('on');
        setTimeout(function () { looping = false; if (playing) { last = performance.now(); raf = requestAnimationFrame(tick); } }, 450);
      }, 450);
    }
    function tick(now) {
      if (!playing || looping) return;
      t += Math.min(64, now - last); last = now;
      if (t >= total) { restart(); return; }
      window.scrollTo(0, yAt(t));
      raf = requestAnimationFrame(tick);
    }
    function play() {
      if (playing || reduce.matches) return;
      build(); seek();
      playing = true; last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    function hold() { /* visitor took over: pause, then carry on from where they are */
      if (looping) return;
      playing = false; cancelAnimationFrame(raf);
      clearTimeout(idle); idle = setTimeout(play, 4000);
    }
    ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(function (type) {
      window.addEventListener(type, hold, { passive: true, capture: true });
    });
    play();
    return { rebuild: function () { if (playing && !looping) { build(); seek(); } } };
  })();

  /* ---------- Loop ---------- */
  var ticking = false;
  function frame() {
    ticking = false;
    nav.classList.toggle('solid', window.scrollY > 40);
    themeNav();
    if (pour) drawPour(progress(pour));
    if (fl) drawFlavors(progress(fl));
    if (cov && route) drawCoverage(progress(cov));
    drawLater();
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function resize() { if (pour) measurePour(); request(); auto.rebuild(); }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  window.addEventListener('load', resize);
  var cartonImg = pour && P.cp.querySelector('img');
  if (cartonImg && !cartonImg.complete) cartonImg.addEventListener('load', resize);
  resize();
})();
