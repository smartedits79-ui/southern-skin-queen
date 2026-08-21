/* ============================================================
   SOUTHERN SKIN QUEEN — interactions
   ============================================================ */
(function () {
  'use strict';

  document.documentElement.classList.add('has-js');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------
     Split text into per-character spans (for heading reveals)
     --------------------------------------------------------- */
  function splitChars(el) {
    if (el.dataset.split === 'done') return;
    var frag = document.createDocumentFragment();

    Array.prototype.forEach.call(el.childNodes, function (node) {
      if (node.nodeType === 3) {                       // text
        node.textContent.split('').forEach(function (c) {
          var s = document.createElement('span');
          s.className = c === ' ' ? 'ch sp' : 'ch';
          s.textContent = c === ' ' ? ' ' : c;
          frag.appendChild(s);
        });
      } else if (node.nodeType === 1) {                // keep <em> etc.
        var clone = node.cloneNode(false);
        node.textContent.split('').forEach(function (c) {
          var s = document.createElement('span');
          s.className = c === ' ' ? 'ch sp' : 'ch';
          s.textContent = c === ' ' ? ' ' : c;
          clone.appendChild(s);
        });
        frag.appendChild(clone);
      }
    });

    el.textContent = '';
    el.appendChild(frag);
    el.dataset.split = 'done';

    $$('.ch', el).forEach(function (ch, i) {
      ch.style.transitionDelay = (i * 22) + 'ms';
    });
  }

  $$('[data-anim="chars"]').forEach(splitChars);

  /* ---------------------------------------------------------
     1. Preloader
     --------------------------------------------------------- */
  (function preloader() {
    var el = $('#preloader');
    if (!el) return;

    var word = $('.pre__word');
    if (word && !word.dataset.built) {
      var text = word.textContent.trim();
      word.textContent = '';
      var i = 0;
      // group by word so a word never breaks across lines mid-letter
      text.split(' ').forEach(function (w) {
        var wrap = document.createElement('span');
        wrap.className = 'wd';
        w.split('').forEach(function (c) {
          var s = document.createElement('span');
          s.className = 'ch';
          s.textContent = c;
          s.style.animationDelay = (0.55 + i * 0.035) + 's';
          wrap.appendChild(s);
          i++;
        });
        word.appendChild(wrap);
      });
      word.dataset.built = '1';
    }

    var bar = $('#plBar'), pct = $('#plPct');
    // Only wait on images that actually block the first screen. Lazy images
    // never load until scrolled, so counting them would pin us to MAX every time.
    var imgs = $$('img').filter(function (i) {
      return i.getAttribute('loading') !== 'lazy' && !!i.getAttribute('src');
    });
    var total = imgs.length || 1;
    var loaded = 0, shown = 0;
    var started = Date.now();
    var MIN = reduced ? 300 : 2000;
    var MAX = 4500;
    var finished = false;

    function tick() {
      var real = Math.round((loaded / total) * 100);
      var timed = Math.round(((Date.now() - started) / MIN) * 100);
      var target = Math.min(100, Math.min(real, timed));
      if (target > shown) shown = target;
      if (bar) bar.style.width = shown + '%';
      if (pct) pct.textContent = shown;
    }

    imgs.forEach(function (img) {
      if (img.complete) { loaded++; return; }
      var done = function () { loaded++; tick(); };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });

    var timer = setInterval(tick, 60);
    document.documentElement.classList.add('is-locked');

    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      shown = 100;
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100';
      setTimeout(function () {
        el.classList.add('is-done');
        document.documentElement.classList.remove('is-locked');
        document.body.classList.add('is-ready');
        window.dispatchEvent(new Event('scroll'));
        setTimeout(function () { el.classList.add('is-gone'); }, 1100);
      }, 200);
    }

    (function poll() {
      var elapsed = Date.now() - started;
      if ((loaded >= total && elapsed >= MIN) || elapsed >= MAX) { finish(); return; }
      setTimeout(poll, 120);
    }());
    window.addEventListener('load', function () { setTimeout(tick, 0); });
  }());

  /* ---------------------------------------------------------
     2. Header, scroll progress, back-to-top ring, action bar
     --------------------------------------------------------- */
  (function header() {
    var nav = $('#nav'), bar = $('#scrollBar'), top = $('#toTop');
    var ring = $('#ringProgress'), abar = $('#actionbar');
    var last = 0;
    var RING = 126;

    function onScroll() {
      var y = window.pageYOffset;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, y / h) : 0;

      if (bar) bar.style.width = (p * 100) + '%';
      if (ring) ring.style.strokeDashoffset = String(RING - RING * p);

      if (nav) {
        nav.classList.toggle('is-stuck', y > 40);
        var menuOpen = document.body.classList.contains('menu-open');
        nav.classList.toggle('is-hidden', !menuOpen && y > 560 && y > last + 4);
      }
      if (top) top.classList.toggle('is-on', y > 720);
      if (abar) abar.classList.toggle('is-on', y > 260);
      last = y;
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }, { passive: true });
    onScroll();

    if (top) top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }());

  /* ---------------------------------------------------------
     3. Mobile menu
     --------------------------------------------------------- */
  (function mobileMenu() {
    var burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;

    function setOpen(open) {
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('menu-open', open);
      document.documentElement.classList.toggle('is-locked', open);
    }

    burger.addEventListener('click', function () { setOpen(!menu.classList.contains('is-open')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
    });
  }());

  /* ---------------------------------------------------------
     4. Scroll reveals (rAF sweep — never misses fast scrolls)
     --------------------------------------------------------- */
  (function reveals() {
    var items = $$('[data-anim]');
    if (!items.length) return;

    if (reduced) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }

    var pending = items.slice();
    var queued = false;

    function sweep() {
      queued = false;
      var trigger = window.innerHeight * 0.9;
      for (var i = pending.length - 1; i >= 0; i--) {
        var el = pending[i];
        var r = el.getBoundingClientRect();
        if (r.top < trigger && r.bottom > -240) {
          el.style.transitionDelay = (parseInt(el.dataset.d || 0, 10)) + 'ms';
          el.classList.add('is-in');
          pending.splice(i, 1);
        } else if (r.bottom <= -240) {
          el.style.transitionDelay = '0ms';
          el.classList.add('is-in');
          pending.splice(i, 1);
        }
      }
    }
    function request() { if (!queued) { queued = true; requestAnimationFrame(sweep); } }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    sweep();
  }());

  /* ---------------------------------------------------------
     5. Counters
     --------------------------------------------------------- */
  (function counters() {
    var nodes = $$('.count');
    if (!nodes.length) return;

    function run(el) {
      var to = parseFloat(el.dataset.to || '0');
      var suffix = el.dataset.suffix || '';
      if (reduced) { el.textContent = to + suffix; return; }
      var dur = 1500, t0 = performance.now();
      (function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }

    var pending = nodes.slice(), queued = false;
    function sweep() {
      queued = false;
      for (var i = pending.length - 1; i >= 0; i--) {
        if (pending[i].getBoundingClientRect().top < window.innerHeight * 0.88) {
          run(pending[i]); pending.splice(i, 1);
        }
      }
      if (!pending.length) window.removeEventListener('scroll', request);
    }
    function request() { if (!queued) { queued = true; requestAnimationFrame(sweep); } }
    window.addEventListener('scroll', request, { passive: true });
    sweep();
  }());

  /* ---------------------------------------------------------
     6. Magnetic buttons + cursor orb + hero parallax
     --------------------------------------------------------- */
  (function pointerFx() {
    if (reduced || !fine) return;

    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.2;
        var y = (e.clientY - r.top - r.height / 2) * 0.28;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });

    var orb = $('#orb');
    if (orb) {
      var ox = 0, oy = 0, tx = 0, ty = 0, running = false;
      document.addEventListener('mousemove', function (e) {
        tx = e.clientX; ty = e.clientY;
        orb.classList.add('is-on');
        if (!running) { running = true; requestAnimationFrame(loop); }
      });
      function loop() {
        ox += (tx - ox) * 0.09;
        oy += (ty - oy) * 0.09;
        orb.style.transform = 'translate(' + ox + 'px,' + oy + 'px) translate(-50%,-50%)';
        if (Math.abs(tx - ox) > 0.4 || Math.abs(ty - oy) > 0.4) requestAnimationFrame(loop);
        else running = false;
      }
    }

    var arch = $('[data-tilt]');
    if (arch) {
      var frame = $('.arch__frame', arch);
      arch.addEventListener('mousemove', function (e) {
        var r = arch.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        frame.style.transform = 'perspective(900px) rotateY(' + (px * 7).toFixed(2) +
          'deg) rotateX(' + (-py * 7).toFixed(2) + 'deg)';
      });
      arch.addEventListener('mouseleave', function () { frame.style.transform = ''; });
    }
  }());

  /* ---------------------------------------------------------
     6b. Cursor spotlight inside cards
     --------------------------------------------------------- */
  (function spotlight() {
    if (reduced || !fine) return;
    $$('.card, .two__card, .bookcard, .tile').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      });
    });
  }());

  /* ---------------------------------------------------------
     7. Scroll choreography — one rAF loop drives every
        scroll-linked effect so touch scrolling stays smooth.
        Transform-only; no layout reads inside the write phase.
     --------------------------------------------------------- */
  (function scrollFx() {
    if (reduced) return;

    var tagged = $$('[data-parallax]');
    // inner-image drift, touch only (on desktop it would fight the hover zoom)
    var media = fine ? [] : $$('.card__media img, .tile__img img');
    var heroCopy = $('.hero__copy');
    var heroMedia = $('.hero__media');
    var queued = false;

    function frame() {
      queued = false;
      var vh = window.innerHeight;
      var y = window.pageYOffset;

      // hero lifts and fades as it leaves — gives the scroll some depth
      if (heroCopy && y < vh * 1.3) {
        var p = Math.min(1, y / (vh * 0.9));
        var ease = p * p;
        heroCopy.style.transform = 'translate3d(0,' + (ease * 46).toFixed(1) + 'px,0)';
        heroCopy.style.opacity = (1 - ease * 0.62).toFixed(3);
        if (heroMedia) {
          heroMedia.style.transform = 'translate3d(0,' + (ease * 22).toFixed(1) + 'px,0) scale(' + (1 - ease * 0.05).toFixed(4) + ')';
          heroMedia.style.opacity = (1 - ease * 0.45).toFixed(3);
        }
      }

      var i, el, r, mid;

      for (i = 0; i < tagged.length; i++) {
        el = tagged[i];
        r = el.getBoundingClientRect();
        if (r.bottom < -120 || r.top > vh + 120) continue;
        mid = r.top + r.height / 2 - vh / 2;
        // the scale keeps the drift from exposing an edge inside its frame
        el.style.transform = 'translate3d(0,' + (-mid * (parseFloat(el.dataset.parallax) || 0.06)).toFixed(1) + 'px,0) scale(1.12)';
      }

      for (i = 0; i < media.length; i++) {
        el = media[i];
        r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) continue;
        mid = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = 'translate3d(0,' + (mid * -16).toFixed(1) + 'px,0) scale(1.12)';
      }
    }

    function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    frame();
  }());

  /* ---------------------------------------------------------
     8. Before/after comparison sliders
     --------------------------------------------------------- */
  (function compare() {
    $$('.cmp').forEach(function (cmp) {
      var range = $('.cmp__range', cmp);
      if (!range) return;

      function set(v) {
        cmp.style.setProperty('--pos', v + '%');
        range.setAttribute('aria-valuenow', v);
      }
      range.addEventListener('input', function () { set(this.value); });
      set(range.value);

      // drag anywhere on the image, not just the input
      var dragging = false;
      function fromEvent(e) {
        var r = cmp.getBoundingClientRect();
        var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
        var v = Math.max(0, Math.min(100, (x / r.width) * 100));
        range.value = v; set(v);
      }
      cmp.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.cmp__range')) return;
        dragging = true; cmp.classList.add('is-drag'); fromEvent(e);
      });
      window.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
      window.addEventListener('pointerup', function () { dragging = false; cmp.classList.remove('is-drag'); });

      // nudge the handle in once it scrolls into view
      var teased = false;
      window.addEventListener('scroll', function () {
        if (teased) return;
        var r = cmp.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.7 && r.bottom > 0) {
          teased = true;
          if (reduced) return;
          var t0 = performance.now();
          (function anim(now) {
            var p = Math.min(1, (now - t0) / 1400);
            var eased = 1 - Math.pow(1 - p, 3);
            var v = 50 + Math.sin(eased * Math.PI) * 16;
            range.value = v; set(v);
            if (p < 1) requestAnimationFrame(anim);
          })(t0);
        }
      }, { passive: true });
    });
  }());

  /* ---------------------------------------------------------
     9. Studio rail — drag, buttons, progress
     --------------------------------------------------------- */
  (function rail() {
    var rail = $('#rail');
    if (!rail) return;
    var bar = $('#railBar');
    var prev = $('#gPrev'), next = $('#gNext');

    function step() {
      var tile = $('.tile', rail);
      return tile ? tile.getBoundingClientRect().width + 18 : 300;
    }
    function update() {
      var max = rail.scrollWidth - rail.clientWidth;
      var p = max > 0 ? rail.scrollLeft / max : 0;
      if (bar) {
        var w = Math.max(12, (rail.clientWidth / rail.scrollWidth) * 100);
        bar.style.width = w + '%';
        bar.style.transform = 'translateX(' + (p * (100 / w) * 100 * (w / 100) * ((100 - w) / w)) + '%)';
        bar.style.transform = 'translateX(' + (p * ((100 - w) / w) * 100) + '%)';
      }
      if (prev) prev.disabled = rail.scrollLeft < 6;
      if (next) next.disabled = rail.scrollLeft > max - 6;
    }

    if (prev) prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { rail.scrollBy({ left:  step(), behavior: 'smooth' }); });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    // pointer drag on desktop
    var down = false, startX = 0, startL = 0, moved = 0;
    rail.addEventListener('pointerdown', function (e) {
      if (!fine) return;
      down = true; moved = 0;
      startX = e.clientX; startL = rail.scrollLeft;
      rail.classList.add('is-drag');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      moved = Math.abs(dx);
      rail.scrollLeft = startL - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      rail.classList.remove('is-drag');
      rail.dataset.moved = moved > 8 ? '1' : '';
    });
  }());

  /* ---------------------------------------------------------
     10. Map holder
     --------------------------------------------------------- */
  (function map() {
    var holder = $('#mapholder'), veil = $('#mapVeil');
    if (holder && veil) veil.addEventListener('click', function () { holder.classList.add('is-live'); });
  }());

  /* ---------------------------------------------------------
     11. Lightbox (studio tiles)
     --------------------------------------------------------- */
  (function lightbox() {
    var box = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
    var figures = $$('#rail .tile');
    if (!box || !lbImg || !figures.length) return;
    var index = 0;

    function show(i) {
      index = (i + figures.length) % figures.length;
      var fig = figures[index];
      var img = $('img', fig), cap = $('figcaption b', fig);
      lbImg.src = img.getAttribute('src');
      lbImg.alt = img.getAttribute('alt') || '';
      if (lbCap) lbCap.textContent = cap ? cap.textContent : '';
    }
    function open(i) {
      show(i); box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('is-locked');
    }
    function close() {
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('is-locked');
    }

    figures.forEach(function (fig, i) {
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('role', 'button');
      fig.addEventListener('click', function () {
        var r = $('#rail');
        if (r && r.dataset.moved === '1') { r.dataset.moved = ''; return; }  // ignore drag
        open(i);
      });
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });

    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function (e) { e.stopPropagation(); show(index - 1); });
    $('#lbNext').addEventListener('click', function (e) { e.stopPropagation(); show(index + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  }());

  /* ---------------------------------------------------------
     12. Scroll-spy
     --------------------------------------------------------- */
  (function spy() {
    var links = $$('.nav__links a');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href');
      if (id && id.charAt(0) === '#' && id.length > 1 && document.querySelector(id)) map[id.slice(1)] = a;
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id];
        if (a && e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }());

  /* ---------------------------------------------------------
     13. Opening hours — always in the studio's own timezone
         (America/Chicago), never the visitor's.
     --------------------------------------------------------- */
  (function hours() {
    // opening times in minutes from midnight, Central Time. null = closed.
    var SCHEDULE = {
      0: null,                 // Sunday
      1: null,                 // Monday
      2: [600, 1140],          // Tue 10:00–19:00
      3: [600, 1140],
      4: [600, 1140],
      5: [600, 1140],
      6: [600, 1020]           // Sat 10:00–17:00
    };
    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var IDX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

    function studioNow() {
      try {
        var parts = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/Chicago',
          weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
        }).formatToParts(new Date());
        var get = function (t) {
          for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value;
          return null;
        };
        var day = IDX[get('weekday')];
        var h = parseInt(get('hour'), 10) % 24;
        var m = parseInt(get('minute'), 10);
        if (day === undefined || isNaN(h) || isNaN(m)) return null;
        return { day: day, mins: h * 60 + m };
      } catch (e) {
        return null;                       // very old browser — skip gracefully
      }
    }

    function label(mins) {
      var h = Math.floor(mins / 60), m = mins % 60;
      var ampm = h >= 12 ? 'PM' : 'AM';
      var h12 = h % 12 || 12;
      return h12 + (m ? ':' + (m < 10 ? '0' + m : m) : '') + ' ' + ampm;
    }

    var now = studioNow();
    if (!now) return;

    // highlight the studio's current day
    var row = $('.hours tr[data-day="' + now.day + '"]');
    if (row) row.classList.add('is-today');

    // open right now?
    var todayHours = SCHEDULE[now.day];
    var open = !!todayHours && now.mins >= todayHours[0] && now.mins < todayHours[1];

    // find the next opening slot
    function nextOpen() {
      for (var i = 0; i < 8; i++) {
        var d = (now.day + i) % 7;
        var s = SCHEDULE[d];
        if (!s) continue;
        if (i === 0 && now.mins >= s[0]) continue;
        return (i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[d]) + ' at ' + label(s[0]);
      }
      return null;
    }

    var text = open
      ? 'Open now · until ' + label(todayHours[1])
      : 'Closed · opens ' + (nextOpen() || 'soon');

    // hero chip
    var chip = $('.chip--b');
    if (chip) {
      chip.classList.toggle('chip--closed', !open);
      var dot = $('.chip__dot', chip);
      chip.textContent = ' ' + text;
      if (dot) chip.insertBefore(dot, chip.firstChild);
    }

    // badge above the hours table
    var card = row && row.closest('.infocard');
    if (card) {
      var badge = document.createElement('p');
      badge.className = 'openbadge' + (open ? ' is-open' : '');
      badge.innerHTML = '<i></i>' + text + ' <em>(Central Time)</em>';
      var table = $('.hours', card);
      if (table) table.parentNode.insertBefore(badge, table);
    }
  }());

  /* ---------------------------------------------------------
     14. Footer year + lazy image fade
     --------------------------------------------------------- */
  (function misc() {
    var y = $('#yr');
    if (y) y.textContent = new Date().getFullYear();

    $$('img[loading="lazy"]').forEach(function (img) {
      if (img.complete) { img.classList.add('is-loaded'); return; }
      img.addEventListener('load', function () { img.classList.add('is-loaded'); }, { once: true });
    });
  }());

}());
