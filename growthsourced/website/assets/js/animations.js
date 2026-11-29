/* GrowthSourced — "delight layer": scroll progress bar, live follower card (toasts + counter),
 * targeting radar, count-up stats and scroll reveal, plus the small touches: niche strip, story ring, double-tap heart,
 * radar pulling matching profiles into your account, the process route, and the intro on the first visit. Respects prefers-reduced-motion. */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // scroll progress bar
  var bar = document.getElementById('scrollProgress'), headerEl = document.querySelector('header');
  // scroll bar and header: at most once per frame, and only with transform (no layout while scrolling; smoother on phones)
  var barTick = false, barLast = -1;
  function onScroll(){
    barTick = false;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var f = max > 0 ? Math.min(1, h.scrollTop / max) : 0;
    f = Math.round(f * 1000) / 1000;
    if (f !== barLast) { bar.style.transform = 'scaleX(' + f + ')'; barLast = f; }
    if (headerEl) headerEl.classList.toggle('is-scrolled', h.scrollTop > 8);
  }
  window.addEventListener('scroll', function(){ if (!barTick) { barTick = true; requestAnimationFrame(onScroll); } }, {passive:true}); onScroll();

  // live follower card with incoming follower toasts
  var countEl = document.getElementById('lcCount');
  var bumpEl = document.getElementById('lcBump');
  var list = document.getElementById('lcToasts');
  var count = 1248, added = 0, i = 0;
  function fmt(n){ return n.toLocaleString(SL.t('locale')); }
  var SLOT = 64, items = [], shown = count;
  // how many notifications fit: the list stretches to the bottom of the phone screen, so the screen decides
  function visible(){ return Math.max(1, Math.floor((list.clientHeight + 8) / SLOT)); }
  function layout(){
    var v = visible();
    items.forEach(function(el, idx){
      el.style.transform = 'translateY(' + (idx * SLOT) + 'px)';
      el.style.opacity = idx < v ? '1' : '0';
    });
  }
  // the counter ticks up follower by follower (12 nov 2026, on request: "realistisch, goed tempo"): small steps tick at
  // ~280 ms per follower so you can follow every number; a big jump (the first roll-up) eases out over ~2 s.
  // Only one tween runs at a time, and "+N deze maand" follows the visible number.
  var base = count, tweenId = 0;
  function showCount(n){
    shown = n; countEl.textContent = fmt(n);
    bumpEl.textContent = '+' + Math.max(0, n - base) + ' ' + SL.t('thisMonth');
  }
  function tweenCount(to){
    if (reduce) { showCount(to); return; }
    var from = shown, diff = to - from, id = ++tweenId, t0 = null;
    if (diff <= 0) { showCount(to); return; }
    var big = diff > 6, dur = big ? Math.min(2600, 1400 + diff * 12) : diff * 280;
    function step(ts){
      if (id !== tweenId) return;
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var e = big ? 1 - Math.pow(1 - p, 4) : p;
      var n = from + Math.floor(diff * e + (p >= 1 ? 0 : 0.0001));
      if (n !== shown) showCount(n);
      if (p < 1) requestAnimationFrame(step); else showCount(to);
    }
    requestAnimationFrame(step);
  }
  function pushToast(){
    if (document.hidden) return;
    items = items.filter(function(e){ return e.isConnected; });
    var TL = SL.t('toasts'); var t = TL[i % TL.length]; i++;
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<div class="t-av">'+t[0]+'</div><div class="t-txt"><strong>'+t[1]+'</strong><span>'+t[2]+'</span></div><span class="t-tag">+1</span>';
    el.style.transform = 'translateY(-' + SLOT + 'px)';
    el.style.opacity = '0';
    list.appendChild(el);
    void el.offsetHeight; // commit start position before animating
    items.unshift(el);
    layout();
    var v = visible();
    while (items.length > v) {
      var old = items.pop();
      old.style.transform = 'translateY(' + (v * SLOT) + 'px)';
      old.style.opacity = '0';
      setTimeout((function(n){ return function(){ if (n.parentNode) n.parentNode.removeChild(n); }; })(old), reduce ? 0 : 750);
    }
    var step = 1 + Math.floor(Math.random()*3);
    count += step; added += step;
    tweenCount(count);
    if (avatar && !reduce) { avatar.classList.remove('is-spinning'); void avatar.offsetWidth; avatar.classList.add('is-spinning'); }
    if (reduce) bumpEl.textContent = '+' + added + ' ' + SL.t('thisMonth');
  }
  var avatar = document.querySelector('.lc-avatar');
  if (countEl && !reduce) { shown = count - 48; countEl.textContent = fmt(shown); bumpEl.textContent = '+0 ' + SL.t('thisMonth'); }   // the first new follower rolls the counter up
  var liveOn = false;
  function startLive(){
    heroIn();   // on phones the hero text slides in as the site appears
    if (liveOn || !list) return;
    liveOn = true;
    // fill the screen first (one notification per 0.7 s until every slot is taken), then one every 3.2 s
    pushToast(); for (var k = 1; k < visible(); k++) setTimeout(pushToast, k * 700);
    setInterval(pushToast, 3200);
  }

  // phone hero (up to 600 px; the <head> script sets html.hero-anim): as the site appears, the whole text (headline,
  // explanation, buttons) slides up calmly from below into place (CSS hero-rise, ±1.5 s). The rating and the shield
  // line just below the first screen slide up when you scroll to them. Without the class (desktop, reduced motion)
  // nothing happens.
  function heroIn(){
    var main = document.querySelector('.hero-main');
    if (!main || main.classList.contains('is-in') || !document.documentElement.classList.contains('hero-anim')) return;
    main.classList.add('is-in');
    heroTextScroll();
    var below = document.querySelectorAll('.hero .badge, .hero-note');
    if (!('IntersectionObserver' in window)) { below.forEach(function(e){ e.classList.add('is-shown'); }); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('is-shown'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    below.forEach(function(e){ io.observe(e); });
  }

  // ...and while you scroll down the headline gets smaller (to 60%, anchored at its bottom left so it stays right above
  // the explanation) and fades a little; scrolling back up makes it big again (on request). Per frame only transform and
  // opacity, at most once per frame. The text span is scaled, not the h1, because the h1's slide-in animation keeps
  // its own transform.
  function heroTextScroll(){
    var t = document.querySelector('.hero-main h1 [data-i18n]');
    if (!t || (window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) return;   // the CSS scroll timeline does it, smoothly
    var ticking = false, lastP = -1;
    var upd = function(){
      ticking = false;
      var p = Math.round(Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.4))) * 1000) / 1000;
      if (p === lastP) return;
      lastP = p;
      t.style.transform = p ? 'scale(' + (1 - 0.4 * p).toFixed(3) + ')' : '';
      t.style.opacity = p ? (1 - 0.45 * p).toFixed(3) : '';
    };
    window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  // intro (preloader): the script in the <head> decides whether it plays (first visit this session, no reduced motion).
  // The animation itself is CSS. Here: skip it on a click, scroll, touch or key; start the live card as the panel
  // lifts, so the first new follower arrives as the site appears; remove it when it is done.
  var intro = document.querySelector('.intro');
  if (intro && document.documentElement.classList.contains('sl-intro') && getComputedStyle(intro).display !== 'none') {
    var lifting = false, SKIP_ON = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
    var skip = function(){
      if (lifting) return;
      lifting = true;
      intro.classList.add('is-skipping');
      startLive();
    };
    var done = function(){
      SKIP_ON.forEach(function(t){ window.removeEventListener(t, skip); });
      if (intro.parentNode) intro.parentNode.removeChild(intro);
      startLive();
    };
    intro.addEventListener('animationstart', function(e){
      if (e.target === intro && e.animationName === 'intro-lift') { lifting = true; startLive(); }
    });
    intro.addEventListener('animationend', function(e){
      if (e.target === intro && /^intro-lift/.test(e.animationName)) done();
    });
    SKIP_ON.forEach(function(t){ window.addEventListener(t, skip, { passive:true }); });
    setTimeout(done, 3000);   // safety net
  } else startLive();

  // double-tap (or double-click) the live card: a heart, like on Instagram
  var card = document.querySelector('.live-card');
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  if (card) {
    var lastTap = 0, lastX = 0, lastY = 0;
    card.addEventListener('pointerup', function(e){
      var now = Date.now(), r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (now - lastTap < 320 && Math.abs(x - lastX) < 40 && Math.abs(y - lastY) < 40) {
        var h = document.createElement('span');
        h.className = 'lc-heart'; h.innerHTML = HEART;
        h.style.left = x + 'px'; h.style.top = y + 'px';
        card.appendChild(h);
        setTimeout(function(){ if (h.parentNode) h.parentNode.removeChild(h); }, reduce ? 700 : 1000);
        lastTap = 0;
      } else { lastTap = now; lastX = x; lastY = y; }
    });
  }
  window.SL_refillToasts = function(){ items = []; pushToast(); setTimeout(pushToast, 350); setTimeout(pushToast, 700); };

  // client strip: right-click and long-press do nothing here, so there is no menu with "Search with Google Lens" or
  // "Save image" on the logos (they are CSS backgrounds, not <img>, so there is no image to save or drag either)
  var clientBand = document.querySelector('.clients');
  if (clientBand) ['contextmenu', 'dragstart', 'selectstart'].forEach(function(t){
    clientBand.addEventListener(t, function(e){ e.preventDefault(); });
  });

  // client strip (profile pictures): duplicate the set once (hidden from screen readers) so it can scroll as a seamless loop
  var track = document.querySelector('.clients-track');
  if (track && !reduce) {
    Array.prototype.slice.call(track.children).forEach(function(li){
      var copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true'); copy.classList.add('dup');
      track.appendChild(copy);
    });
    track.parentNode.classList.add('is-looping');
  }

  // niche strip: duplicate the labels once (hidden from screen readers) so it can scroll as a seamless loop
  var niches = document.querySelector('.niches-track');
  if (niches && !reduce) {
    Array.prototype.slice.call(niches.children).forEach(function(li){
      var copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true'); copy.classList.add('dup');
      niches.appendChild(copy);
    });
    niches.parentNode.classList.add('is-looping');
  }

  // targeting radar
  var dots = document.getElementById('radarDots');
  var NS = 'http://www.w3.org/2000/svg';
  function addDot(){
    var a = Math.random()*Math.PI*2, r = 18 + Math.random()*88;
    var x = 120 + Math.cos(a)*r, y = 120 + Math.sin(a)*r;
    var fit = Math.random() < 0.4;
    var c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
    c.setAttribute('r', fit ? 5 : 3.5);
    c.setAttribute('class', fit ? 'dot-in' : 'dot-out');
    dots.appendChild(c);
    if (!fit) setTimeout(function(){ if(c.parentNode) c.parentNode.removeChild(c); }, 1650);
    else if (!reduce && Math.random() < 0.65) setTimeout(function(){ pullIn(c, x, y); }, 900 + Math.random()*900);
    var ins = dots.querySelectorAll('.dot-in');
    if (ins.length > 14) dots.removeChild(ins[0]);
  }
  var lastPlus = 0;
  function pullIn(c, x, y){
    if (!c.parentNode) return;
    c.style.transform = 'translate(' + (120 - x).toFixed(1) + 'px,' + (120 - y).toFixed(1) + 'px)';
    c.classList.add('is-pulled');
    setTimeout(function(){
      if (c.parentNode) c.parentNode.removeChild(c);
      var ring = document.createElementNS(NS, 'circle');
      ring.setAttribute('cx', 120); ring.setAttribute('cy', 120); ring.setAttribute('r', 6); ring.setAttribute('class', 'core-ring');
      dots.appendChild(ring);
      setTimeout(function(){ if (ring.parentNode) ring.parentNode.removeChild(ring); }, 950);
      if (Date.now() - lastPlus > 700) {          // no pile of overlapping "+1"s
        lastPlus = Date.now();
        var plus = document.createElementNS(NS, 'text');
        plus.setAttribute('x', 120); plus.setAttribute('y', 104); plus.setAttribute('class', 'plus-one');
        plus.textContent = '+1';
        dots.appendChild(plus);
        setTimeout(function(){ if (plus.parentNode) plus.parentNode.removeChild(plus); }, 1150);
      }
    }, 800);
  }
  if (dots) { for (var k=0;k<6;k++) addDot(); setInterval(addDot, reduce ? 2000 : 650); }

  // process route: while you scroll, a line runs from step to step, first to last. Steps the line has reached light up,
  // the step you are at stands out, and scrolling back up takes you back. With "reduce motion" everything is simply on.
  var grid = document.querySelector('.process-grid.timeline');
  var steps = grid ? grid.querySelectorAll('.pstep') : [];
  if (steps.length) {
    document.documentElement.classList.add('steps-anim');
    var rail = grid.querySelector('.tl-rail'), fill = grid.querySelector('.tl-fill'), tip = grid.querySelector('.tl-tip');
    var nums = Array.prototype.map.call(steps, function(s){ return s.querySelector('.num'); });
    var marks = [], top0 = 0, railH = 0, ticking = false;
    var topIn = function(el){ var y = 0; while (el && el !== grid) { y += el.offsetTop; el = el.offsetParent; } return y; };
    var measure = function(){
      // layout positions inside the grid (offsetTop is layout-based, so running transitions don't shift it)
      marks = nums.map(function(n){ return topIn(n) + n.offsetHeight / 2; });
      top0 = marks[0]; railH = marks[marks.length - 1] - top0;
      rail.style.top = top0 + 'px'; rail.style.height = railH + 'px';
    };
    var update = function(){
      var h = reduce ? railH : Math.max(0, Math.min(railH, window.innerHeight * 0.55 - (grid.getBoundingClientRect().top + top0)));
      fill.style.transform = 'scaleY(' + (railH > 0 ? h / railH : 0) + ')';   // transform instead of height: no layout per frame
      tip.style.transform = 'translateY(' + h + 'px)';
      grid.classList.toggle('tl-moving', !reduce && h > 0 && h < railH);
      var current = -1;
      marks.forEach(function(m, i){
        var reached = reduce || (h > 0 && m - top0 <= h + 0.5);
        steps[i].classList.toggle('lit', reached);
        if (reached) current = i;
      });
      steps.forEach(function(s, i){ s.classList.toggle('is-current', !reduce && i === current); });
    };
    grid.classList.add('tl-ready');
    measure(); update();
    window.addEventListener('scroll', function(){
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function(){ ticking = false; update(); });
    }, { passive:true });
    var remeasure = function(){ measure(); update(); };
    // fonts, window width and the other language all change the step heights
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(grid);
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    SL.on(remeasure);
  }

  // the difference between buying and growing: a scanner moves along with your scroll. Where it has passed, fake
  // accounts get caught (red cross) and drop away, and real profiles from your niche pop up, with counters on top.
  // Scrolling back reverses it. Reduced motion: the end state.
  var vn = document.getElementById('vnStage');
  if (vn) {
    var HANDLES = ['@user_84721', '@x9_lk2210', '@f4f_daily', '@acc_739201', '@user_30418', '@lk_99xx', '@follow.back.now', '@n0_name_12'];
    var vnClean = document.createElement('div'), vnGrid = document.createElement('div'), vnCloud = document.createElement('div'), vnScan = document.createElement('div');
    vnClean.className = 'vn-clean'; vnGrid.className = 'vn-grid'; vnCloud.className = 'vn-cloud'; vnScan.className = 'vn-scan';
    [vnClean, vnGrid, vnCloud, vnScan].forEach(function(el){ vn.appendChild(el); });
    var vnCleanIn = document.createElement('i'); vnClean.appendChild(vnCleanIn);
    var vnFakeN = document.getElementById('vnFakeN'), vnRealN = document.getElementById('vnRealN');
    var fakes = [], reals = [], fakeAt = [], realAt = [], vertical = false, vnTick = false;
    var last = {};   // what is on screen now, so a frame only touches the page when something changes
    var clamp01 = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
    var vnCounts = function(){ return vn.clientWidth < 560 ? [6, 4] : [8, 6]; };   // fewer chips on a phone
    var vnRender = function(){
      var n = vnCounts(), tags = SL.t('fakeTags'), people = SL.t('toasts');
      vnCloud.innerHTML = HANDLES.slice(0, n[0]).map(function(h, i){
        return '<div class="vn-chip vn-fake" style="--d:-' + ((i * 0.37) % 2.4).toFixed(2) + 's"><span class="vn-av">?</span><span class="vn-txt"><strong>' + h + '</strong><em>' + tags[i % tags.length] + '</em></span><span class="vn-stamp">\u2715</span></div>';
      }).join('');
      vnGrid.innerHTML = people.slice(0, n[1]).map(function(t){
        return '<div class="vn-chip vn-real"><span class="vn-av">' + t[0] + '</span><span class="vn-txt"><strong>' + t[1] + '</strong><span class="vn-sub">' + t[2] + '</span></span></div>';
      }).join('');
      fakes = [].slice.call(vnCloud.children); reals = [].slice.call(vnGrid.children);
    };
    var vnPlace = function(){   // scatter the fake chips (a jittered grid, the same on every visit) and note where each chip sits
      var n = vnCounts();
      if (fakes.length !== n[0] || reals.length !== n[1]) vnRender();
      vertical = vn.clientWidth < 560;
      vn.classList.toggle('is-vertical', vertical);
      var W = vn.clientWidth, H = vn.clientHeight, top = 60, bottom = 54, cols = vertical ? 2 : W < 820 ? 3 : 4, rows = Math.ceil(fakes.length / cols);
      fakes.forEach(function(el, i){
        var cw = W / cols, rh = (H - top - bottom) / rows, c = i % cols, r = Math.floor(i / cols);
        var jx = ((i * 37) % 9 - 4) / 4, jy = ((i * 53) % 7 - 3) / 3;
        var x = Math.max(8, Math.min(W - el.offsetWidth - 8, c * cw + (cw - el.offsetWidth) / 2 + jx * cw * 0.18));
        var y = Math.max(top, Math.min(H - bottom - el.offsetHeight, top + r * rh + (rh - el.offsetHeight) / 2 + jy * rh * 0.22));
        el.style.left = x + 'px'; el.style.top = y + 'px';
        el.style.setProperty('--r', ((i * 29) % 17 - 8) + 'deg');
        fakeAt[i] = vertical ? y + el.offsetHeight / 2 : x + el.offsetWidth / 2;
      });
      reals.forEach(function(el, j){
        realAt[j] = vertical ? vnGrid.offsetTop + el.offsetTop + el.offsetHeight / 2 : vnGrid.offsetLeft + el.offsetLeft + el.offsetWidth / 2;
      });
    };
    var vnUpdate = function(force){
      // 0 = the whole panel has just come into view, 1 = the panel is near the top of the screen
      var rect = vn.getBoundingClientRect(), vh = window.innerHeight;
      var startTop = Math.max(vh - rect.height - vh * 0.05, vh * 0.35), endTop = Math.min(vh * 0.1, startTop - 150);
      var p = reduce ? 1 : clamp01((startTop - rect.top) / (startTop - endTop));
      var q = clamp01((p - 0.04) / 0.86), size = vertical ? vn.clientHeight : vn.clientWidth, pos = 6 + q * (size - 12);
      if (q >= 1) pos = size + 20;
      pos = Math.round(pos * 2) / 2;
      if (!force && pos === last.pos && vertical === last.vertical) return;   // nothing moved: leave the page alone
      last.pos = pos; last.vertical = vertical;
      // the line and the "clean" area move with transform only (smooth on phones): the window .vn-clean slides along
      // and its gradient slides the other way, so the gradient itself stays put
      var shown = Math.min(Math.max(pos, 0), size);
      vnScan.style.transform = vertical ? 'translate3d(0,' + pos + 'px,0)' : 'translate3d(' + pos + 'px,0,0)';
      vnClean.style.transform = vertical ? 'translate3d(0,' + (shown - size) + 'px,0)' : 'translate3d(' + (shown - size) + 'px,0,0)';
      vnCleanIn.style.transform = vertical ? 'translate3d(0,' + (size - shown) + 'px,0)' : 'translate3d(' + (size - shown) + 'px,0,0)';
      var edge = pos < 64 ? 'start' : pos > size - 64 ? 'end' : '';
      if (edge !== last.edge) { vn.setAttribute('data-edge', edge); last.edge = edge; }
      var caught = 0, popped = 0;
      fakes.forEach(function(el, i){ var c = pos > fakeAt[i]; el.classList.toggle('is-caught', c); if (c) caught++; });
      reals.forEach(function(el, j){ var c = pos > realAt[j]; el.classList.toggle('is-in', c); if (c) popped++; });
      var fn = String(fakes.length - caught), rn = String(popped), done = q >= 1;
      if (fn !== last.fn) { vnFakeN.textContent = fn; last.fn = fn; }
      if (rn !== last.rn) { vnRealN.textContent = rn; last.rn = rn; }
      if (done !== last.done) { vn.classList.toggle('is-done', done); last.done = done; }
    };
    var vnBuild = function(){ vnRender(); vnPlace(); vnUpdate(true); };
    document.documentElement.classList.add('vn-ready');
    vnBuild();
    window.addEventListener('scroll', function(){
      if (vnTick) return;
      vnTick = true;
      requestAnimationFrame(function(){ vnTick = false; vnUpdate(); });
    }, { passive:true });
    if ('ResizeObserver' in window) new ResizeObserver(function(){ vnPlace(); vnUpdate(true); }).observe(vn);
    else window.addEventListener('resize', function(){ vnPlace(); vnUpdate(true); });
    SL.on(vnBuild);
  }

  // count-up for monthly stats (13 nov 2026, on request): starts only when the number itself is well in view, runs
  // ~2.4 s and slows down at the end so the last numbers tick by one by one, like a real counter.
  function countUp(el){
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    var to = parseInt(el.getAttribute('data-to'),10), start = null, dur = 2400, last = -1;
    if (reduce) { el.textContent = fmt(to); return; }
    function tick(ts){
      if (!start) start = ts;
      var p = Math.min((ts-start)/dur, 1), e = 1 - Math.pow(1-p, 4);
      var n = p >= 1 ? to : Math.floor(to*e);
      if (n !== last) { last = n; el.textContent = fmt(n); }
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll('.count[data-to]');
  if (!reduce && 'IntersectionObserver' in window) {
    counters.forEach(function(el){ el.textContent = fmt(0); });
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); } });
    }, { threshold:1, rootMargin:'0px 0px -18% 0px' });
    counters.forEach(function(el){ cio.observe(el); });
  } else counters.forEach(countUp);

  // scroll reveal
  var targets = document.querySelectorAll('main section .section-head, main .problem-row, main .aud-card, main .inc-item, main .testi, main .report, main .calc-panel, main .target-grid, main .trust-item, main details');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold:0.12 });
    if (!reduce) targets.forEach(function(t){ t.classList.add('reveal'); io.observe(t); });
    if (!reduce) {
    function revealPassed(){
      var vh = window.innerHeight;
      document.querySelectorAll('.reveal:not(.is-in)').forEach(function(t){
        if (t.getBoundingClientRect().top < vh) {
          t.classList.add('is-in');
          io.unobserve(t);
        }
      });
    }
    // at most once per frame, and stop listening once everything has been revealed (reading positions on every scroll
    // event made scrolling stutter on phones)
    var revealTick = false;
    var onRevealScroll = function(){
      if (revealTick) return;
      revealTick = true;
      requestAnimationFrame(function(){
        revealTick = false; revealPassed();
        if (!document.querySelector('.reveal:not(.is-in)')) window.removeEventListener('scroll', onRevealScroll);
      });
    };
    window.addEventListener('scroll', onRevealScroll, {passive:true});
    window.addEventListener('hashchange', function(){ setTimeout(revealPassed, 60); });
    revealPassed();
    }
  }

  // zwevende WhatsApp-knop: verschijnt zodra je voorbij ongeveer de helft van het eerste scherm bent
  (function(){
    var wa = document.querySelector('.wa-float'); if (!wa) return;
    var ticking = false;
    function upd(){ ticking = false; wa.classList.toggle('is-shown', (window.scrollY || window.pageYOffset) > window.innerHeight * 0.6); }
    window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive:true });
    upd();
  })();
})();
