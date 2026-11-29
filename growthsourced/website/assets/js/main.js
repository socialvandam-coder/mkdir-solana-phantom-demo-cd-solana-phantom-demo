/* GrowthSourced — page behaviour: mobile menu, theme toggle, calculator,
 * example monthly report chart, and the language-switch refresh hook. Loaded at the end of <body>, after i18n.js. */
(function(){
  // mobile hamburger menu
  var openBtn = document.getElementById('menuOpen');
  var closeBtn = document.getElementById('menuClose');
  var menu = document.getElementById('mobileMenu');
  if (!openBtn || !menu) return;

  function open(){ menu.classList.add('is-open'); document.body.style.overflow = 'hidden'; }
  function close(){ menu.classList.remove('is-open'); document.body.style.overflow = ''; }

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  menu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', close);
  });
})();

(function(){
  // theme toggle (light/dark). The site always opens in light mode; the choice is deliberately not remembered.
  // Uses data-sl-theme (not data-theme): the claude.ai artifact viewer sets data-theme itself.
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  var icon = document.getElementById('themeIcon');
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>';

  function effectiveTheme(){
    var explicit = root.getAttribute('data-sl-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return 'light';
  }

  function updateIcon(){
    icon.innerHTML = effectiveTheme() === 'dark' ? SUN : MOON;
  }

  root.setAttribute('data-sl-theme', 'light');
  updateIcon();

  btn.addEventListener('click', function(){
    var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-sl-theme', next);
    updateIcon();
  });
})();

(function(){
  // calculator: pure cost comparison for the same number of followers per month
  //   Instagram ads = followers x ad cost per follower (slider €0,50–€20 in steps of €0,50, default €8)
  //   GrowthSourced = the subscription to the Chrome extension: €24,99 per month incl. VAT, no setup fee
  //   savings       = difference per month; per year = 12 x that (both bold)
  // Everything is calculated in whole cents (ad costs rounded to whole euros first), so the figures on screen always add up.
  var followers = document.getElementById('followersInput');
  var perFollower = document.getElementById('perFollowerInput');

  var followersVal = document.getElementById('followersVal');
  var perFollowerVal = document.getElementById('perFollowerVal');

  var adCostOut = document.getElementById('adCostOut');
  var scalelinkCostOut = document.getElementById('scalelinkCostOut');
  var savingsOut = document.getElementById('savingsOut');
  var savingsYearOut = document.getElementById('savingsYearOut');
  var adBar = document.getElementById('adBar'), slBar = document.getElementById('slBar');   // comparison bars under both costs

  var GS_MONTH_CENTS = 2499;   // Chrome-extensie: €24,99 per maand, incl. btw (de oude €249,99 + €75 opstartkosten vervallen)

  function fmtNum(cents){   // "1.600" for whole euros, "24,99" with cents (the € sign is added separately)
    var c = Math.abs(cents), dec = c % 100 === 0 ? 0 : 2;
    return (c / 100).toLocaleString(SL.t('locale'), { minimumFractionDigits: dec, maximumFractionDigits: 2 });
  }

  function updateCalc(){
    var f = parseInt(followers.value, 10);
    var p = Math.round(parseFloat(perFollower.value) * 100) / 100;   // e.g. 8 or 8.5 (slider steps of 0.5)

    followersVal.textContent = f;
    var cents = p % 1 === 0 ? 0 : 2;                                  // "€8" for whole euros, "€8,50" otherwise
    perFollowerVal.textContent = '€' + p.toLocaleString(SL.t('locale'), { minimumFractionDigits: cents, maximumFractionDigits: 2 });

    // direct cost comparison (real, euro-for-euro)
    var adCost = Math.round(f * p) * 100;          // in cents
    var scalelinkCost = GS_MONTH_CENTS;
    var savings = adCost - scalelinkCost;

    // the € sign and the number in separate boxes: all amounts share one column, with the € on the left and the number
    // on the right, so the € signs and the right edges line up in every row. The savings rows have no "/ maand" or
    // "/ jaar" behind the amount: their labels already say it (5 November, on request)
    var money = function(cents, unitKey){
      return '<span class="calc-cur">' + (cents < 0 ? '−\u00a0€ ' : '€ ') + '</span><span class="calc-num">' + fmtNum(cents) + (unitKey ? SL.t(unitKey) : '') + '</span>';
    };
    adCostOut.innerHTML = money(adCost, 'perMonth');
    scalelinkCostOut.innerHTML = money(scalelinkCost, 'perMonth');
    savingsOut.innerHTML = '<strong>' + money(savings) + '</strong>';
    savingsYearOut.innerHTML = '<strong>' + money(savings * 12) + '</strong>';

    // the larger of the two costs is the full bar; the other is drawn relative to it
    var most = Math.max(adCost, scalelinkCost, 1);
    if (adBar) adBar.style.width = (adCost / most * 100).toFixed(1) + '%';
    if (slBar) slBar.style.width = (scalelinkCost / most * 100).toFixed(1) + '%';
  }

  [followers, perFollower].forEach(function(el){
    el.addEventListener('input', updateCalc);
  });
  updateCalc();
})();

(function(){
  // example monthly report: new followers per day over four weeks (Mon-Sun).
  // Weekly totals are computed from DAILY; together they must match the "Nieuwe volgers" figure above the chart (412).
  var DAILY = [
    16, 17, 16, 17, 14, 8, 8,   // week 1 = 96
    17, 18, 17, 18, 15, 8, 9,   // week 2 = 102
    18, 17, 18, 18, 15, 9, 9,   // week 3 = 104
    19, 20, 18, 19, 16, 9, 9    // week 4 = 110 (current week, drawn in the accent colour)
  ];
  var SCALE_MAX = 24; // top gridline; the middle gridline is SCALE_MAX / 2
  var chart = document.getElementById('dayChart');
  if (!chart) return;

  function render(){
    var weeks = '', totals = [];
    for (var w = 0; w < 4; w++) {
      var days = DAILY.slice(w * 7, w * 7 + 7);
      var total = days.reduce(function(a, b){ return a + b; }, 0);
      totals.push(SL.t('week') + ' ' + (w + 1) + ': ' + total);
      var bars = days.map(function(v, d){
        return '<i data-v="' + v + '" style="height:' + (v / SCALE_MAX * 100) + '%;--i:' + (w * 7 + d) + '"></i>';
      }).join('');
      weeks += '<div class="dc-week' + (w === 3 ? ' is-current' : '') + '"><div class="dc-bars">' + bars + '</div>' +
        '<span class="dc-label">' + SL.t('week') + ' ' + (w + 1) + '</span>' +
        '<strong class="dc-total">' + total + ' <small>' + SL.t('followersWord') + '</small></strong></div>';
    }
    chart.innerHTML = '<div class="dc-ticks" aria-hidden="true"><span>' + SCALE_MAX + '</span><span>' + (SCALE_MAX / 2) + '</span><span>0</span></div>' +
      '<div class="dc-weeks">' + weeks + '</div>';
    chart.setAttribute('aria-label', SL.t('chartLabel') + ' ' + totals.join(', ') + '.');
  }
  render();
  SL.on(render);
})();

(function(){
  // client testimonials: a very slow, continuous drift (seamless loop) that visitors can take over at any time:
  // hover or focus pauses it; dragging (mouse), swiping (touch), trackpad scrolling and the buttons move it by hand.
  // It continues a few seconds after the last interaction. With "reduce motion" there is no drift, just a normal carousel.
  var track = document.querySelector('.testi-track');
  var prev = document.getElementById('testiPrev'), next = document.getElementById('testiNext');
  if (!track || !prev || !next) return;
  var SPEED = 14;            // drift speed in px per second
  var RESUME_AFTER = 4000;   // ms after the last interaction before the drift continues
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function gap(){ return parseFloat(getComputedStyle(track).columnGap) || 16; }
  function page(){ return track.clientWidth + gap(); }

  if (reduce) {
    var update = function(){
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    };
    prev.addEventListener('click', function(){ track.scrollBy({ left: -page() }); });
    next.addEventListener('click', function(){ track.scrollBy({ left: page() }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return;
  }

  // second copy of the cards (hidden from screen readers) so the drift can loop without a jump
  var count = track.children.length;
  Array.prototype.slice.call(track.children).forEach(function(card){
    var copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.classList.add('is-clone');
    track.appendChild(copy);
  });
  track.classList.add('is-auto');
  function setWidth(){ return track.children[count].offsetLeft - track.children[0].offsetLeft; }
  function wrap(){
    var w = setWidth();
    if (track.scrollLeft >= w) track.scrollLeft -= w;
    else if (track.scrollLeft < 1) track.scrollLeft += w;
  }

  var x = 0, last = null, pausedUntil = 0, hovering = false, focused = false, dragging = false, inView = true;
  function hold(){ pausedUntil = Date.now() + RESUME_AFTER; }
  function running(){ return inView && !hovering && !focused && !dragging && Date.now() >= pausedUntil; }
  function frame(ts){
    if (last !== null && running()) {
      if (Math.abs(track.scrollLeft - x) > 2) x = track.scrollLeft;   // the visitor moved it: continue from there
      x += SPEED * Math.min(ts - last, 100) / 1000;
      var w = setWidth();
      if (x >= w) x -= w;
      track.scrollLeft = x;
    }
    last = ts;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // pause while hovered or focused (mouse / keyboard), and while off-screen
  track.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse') hovering = true; });
  track.addEventListener('pointerleave', function(e){ if (e.pointerType === 'mouse') { hovering = false; hold(); } });
  track.parentNode.addEventListener('focusin', function(e){   // keyboard focus only; a mouse click must not stop it for good
    focused = !!(e.target.matches && e.target.matches(':focus-visible'));
  });
  track.parentNode.addEventListener('focusout', function(){ focused = false; hold(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function(entries){ inView = entries[0].isIntersecting; }).observe(track);
  }

  // moving it by hand: touch swipe and trackpad scrolling are native; mouse gets click-and-drag
  track.addEventListener('touchstart', hold, { passive: true });
  track.addEventListener('touchend', hold, { passive: true });   // let a swipe's momentum finish first
  track.addEventListener('wheel', hold, { passive: true });
  var startX = 0, startLeft = 0;
  track.addEventListener('pointerdown', function(e){
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true; startX = e.clientX; startLeft = track.scrollLeft;
    track.classList.add('is-dragging');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', function(e){
    if (!dragging) return;
    var w = setWidth(), target = startLeft - (e.clientX - startX);
    if (target >= w) { target -= w; startLeft -= w; }
    else if (target < 0) { target += w; startLeft += w; }
    track.scrollLeft = target;
  });
  function endDrag(){ if (!dragging) return; dragging = false; track.classList.remove('is-dragging'); x = track.scrollLeft; hold(); }
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  // buttons: one "page" of cards per click
  prev.addEventListener('click', function(){
    hold();
    if (track.scrollLeft < page()) track.scrollLeft += setWidth();
    track.scrollBy({ left: -page(), behavior: 'smooth' });
  });
  next.addEventListener('click', function(){ hold(); track.scrollBy({ left: page(), behavior: 'smooth' }); });

  // keep the position inside the first copy once manual scrolling has settled (invisible jump)
  var settle;
  track.addEventListener('scroll', function(){
    if (!running()) { clearTimeout(settle); settle = setTimeout(function(){ wrap(); x = track.scrollLeft; }, 160); }
  }, { passive: true });
})();

(function(){
  // FAQ: answers slide open and closed instead of jumping (a normal <details> without JavaScript or with "reduce motion")
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !Element.prototype.animate) return;
  document.querySelectorAll('#faq details').forEach(function(d){
    var summary = d.querySelector('summary'), answer = d.querySelector('.faq-a');
    if (!summary || !answer) return;
    var busy = false;
    summary.addEventListener('click', function(e){
      e.preventDefault();
      if (busy) return;
      busy = true;
      var opening = !d.open;
      if (opening) d.open = true;
      var cs = getComputedStyle(answer), h = answer.offsetHeight + 'px';
      var shut = { height:'0px', paddingTop:'0px', paddingBottom:'0px', opacity:0 },
          full = { height:h, paddingTop:cs.paddingTop, paddingBottom:cs.paddingBottom, opacity:1 };
      answer.style.overflow = 'hidden';
      var anim = answer.animate(opening ? [shut, full] : [full, shut],
        { duration: opening ? 260 : 200, easing: opening ? 'cubic-bezier(.22,.8,.24,1)' : 'ease-in' });
      anim.onfinish = function(){ if (!opening) d.open = false; answer.style.overflow = ''; busy = false; };
    });
  });
})();

// language switch: re-render everything JavaScript builds (calculator output, stat counters,
// live follower card + toasts). Runs after SL.set() has swapped the static texts.
SL.on(function(){
  var f = document.getElementById('followersInput'); if (f) f.dispatchEvent(new Event('input'));
  document.querySelectorAll('.count[data-to]').forEach(function(el){ el.textContent = parseInt(el.getAttribute('data-to'),10).toLocaleString(SL.t('locale')); });
  var list = document.getElementById('lcToasts'); if (list) list.innerHTML = '';
  if (window.SL_refillToasts) window.SL_refillToasts();
  var c = document.getElementById('lcCount'); if (c) c.textContent = parseInt(c.textContent.replace(/\D/g,''),10).toLocaleString(SL.t('locale'));
  var bump = document.getElementById('lcBump'); if (bump) bump.textContent = bump.textContent.replace(/(deze maand|this month)/, SL.t('thisMonth'));
});

// ?lang=en in the address opens the English version
if (/[?&]lang=en\b/.test(location.search)) SL.set('en');

(function(){
  // Aankondigingsbalk bovenaan: op telefoons vult de hero precies het eerste scherm onder de menubalk (style.css, --hdr).
  // De balk staat daarboven, dus zijn hoogte (die per taal en schermbreedte verschilt) gaat er ook af.
  var bar = document.querySelector('.announce'); if (!bar) return;
  function set(){ document.documentElement.style.setProperty('--ann', bar.offsetHeight + 'px'); }
  set();
  window.addEventListener('resize', set);
  if (window.SL) SL.on(set);
})();
