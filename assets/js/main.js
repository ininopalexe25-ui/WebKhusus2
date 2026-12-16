/* ==========================================================================
   A Little Note — for Nanda
   Refined Editorial Motion, Interactions & Audio Controller
   ========================================================================== */
(function () {
  'use strict';

  var ICONS = window.NOTE_ICONS || {};
  var CONFIG = window.NOTE_CONFIG || {};
  var reducedMotionQuery =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointerQuery =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function hasFinePointer() {
    return Boolean(finePointerQuery && finePointerQuery.matches);
  }

  function getCurrentSiteMode() {
    return document.documentElement.getAttribute('data-site-mode') || 'atelier';
  }

  function isBackendEnabled() {
    if (typeof window.fetch !== 'function') return false;
    var cfg = CONFIG.backend || {};
    if (cfg.enabled === false) return false;
    if (cfg.enabled === true) return true;
    var loc = window.location || {};
    if (loc.protocol === 'https:') return true;
    if ((loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') && loc.port === '3000') {
      return true;
    }
    return false;
  }

  function sendBackendJson(path, payload) {
    if (!isBackendEnabled()) return Promise.resolve({ ok: false, skipped: true });
    var cfg = CONFIG.backend || {};
    var base = typeof cfg.apiBase === 'string' ? cfg.apiBase.replace(/\/$/, '') : '';
    return window
      .fetch(base + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      })
      .then(function (res) {
        return res
          .json()
          .then(function (data) {
            return { ok: res.ok && Boolean(data && data.ok), data: data };
          })
          .catch(function () {
            return { ok: false };
          });
      })
      .catch(function () {
        return { ok: false };
      });
  }

  function trackActivity(eventType, detail) {
    sendBackendJson('/api/activity', {
      eventType: eventType,
      detail: detail || '',
      mode: getCurrentSiteMode()
    });
  }

  function createIconSvg(name) {
    var inner = ICONS[name];
    if (!inner) return '';
    return (
      '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      inner +
      '</svg>'
    );
  }

  function renderStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach(function (node) {
      var svg = createIconSvg(node.getAttribute('data-icon'));
      if (svg) node.innerHTML = svg;
    });
  }

  /**
   * Time-of-day personal greeting for Nanda in the hero kicker.
   */
  function initGreeting() {
    var el = document.querySelector('.hero-kicker');
    if (!el) return;
    var h = new Date().getHours();
    var g = 'Selamat malam';
    if (h >= 4 && h < 11) g = 'Selamat pagi';
    else if (h >= 11 && h < 15) g = 'Selamat siang';
    else if (h >= 15 && h < 18) g = 'Selamat sore';
    el.textContent = g + ', Nanda';
  }

  /**
   * Per-character kinetic reveal on #hero-title.
   */
  function initHeroTitleChars() {
    var title = document.getElementById('hero-title');
    if (!title) return;
    var lines = Array.prototype.slice.call(title.querySelectorAll('.hero-title-line'));
    if (!lines.length) return;

    var fullText = lines
      .map(function (line) { return (line.textContent || '').trim(); })
      .filter(Boolean)
      .join(' ');
    if (fullText) title.setAttribute('aria-label', fullText);

    var charIdx = 0;
    lines.forEach(function (line) {
      var text = line.textContent || '';
      line.textContent = '';
      line.setAttribute('aria-hidden', 'true');
      var frag = document.createDocumentFragment();

      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        var span = document.createElement('span');
        if (ch === ' ') {
          span.className = 'hero-char hero-char-space';
          span.textContent = '\u00A0';
        } else {
          span.className = 'hero-char';
          span.textContent = ch;
        }
        span.style.setProperty('--c', String(charIdx));
        charIdx += 1;
        frag.appendChild(span);
      }
      line.appendChild(frag);
    });
  }

  /**
   * Masked kinetic word reveal on [data-split] headings.
   */
  function initSplitHeadings() {
    document.querySelectorAll('[data-split]').forEach(function (el) {
      var text = (el.textContent || '').trim();
      if (!text) return;
      var words = text.split(/\s+/);
      var frag = document.createDocumentFragment();
      words.forEach(function (word, idx) {
        var outer = document.createElement('span');
        outer.className = 'split-word';

        var inner = document.createElement('span');
        inner.className = 'split-word-inner';
        inner.style.setProperty('--w', String(idx));
        inner.textContent = word;

        outer.appendChild(inner);
        frag.appendChild(outer);

        if (idx < words.length - 1) {
          frag.appendChild(document.createTextNode(' '));
        }
      });
      el.innerHTML = '';
      el.appendChild(frag);
    });
  }

  /**
   * Scroll-scrubbed word illumination for the Superpower centerpiece.
   */
  function initScrubbedStatement() {
    var el = document.getElementById('superpower-statement');
    if (!el) return [];

    var text = (el.textContent || '').trim();
    if (!text) return [];
    var words = text.split(/\s+/);
    var frag = document.createDocumentFragment();
    var spans = [];

    words.forEach(function (word, idx) {
      var span = document.createElement('span');
      span.className = 'scrub-word';
      if (isReducedMotion()) span.classList.add('is-lit');
      span.textContent = word;
      spans.push(span);
      frag.appendChild(span);
      if (idx < words.length - 1) {
        frag.appendChild(document.createTextNode(' '));
      }
    });

    el.innerHTML = '';
    el.appendChild(frag);
    return spans;
  }

  /**
   * Interactive Apology Footnote Tabs.
   */
  function initApologyTabs() {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll('.apology-tab[data-apology-note]')
    );
    var noteEl = document.getElementById('apology-micro-note');
    if (!tabs.length || !noteEl) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          var selected = t === tab;
          t.classList.toggle('is-selected', selected);
          t.setAttribute('aria-selected', selected ? 'true' : 'false');
        });
        var text = tab.getAttribute('data-apology-note') || '';

        if (isReducedMotion()) {
          noteEl.textContent = text;
          return;
        }
        noteEl.classList.add('is-updating');
        window.setTimeout(function () {
          noteEl.textContent = text;
          noteEl.classList.remove('is-updating');
        }, 180);
      });
    });
  }

  /**
   * Interactive Gratitude Stationery Deck (dynamic card count).
   */
  function initGratitudeDeck() {
    var stack = document.getElementById('thankyou-stack');
    var front = document.getElementById('thankyou-card-front');
    var scriptEl = document.getElementById('ty-script');
    var subEl = document.getElementById('ty-sub');
    var noteEl = document.getElementById('ty-note');
    var counterEl = document.getElementById('ty-counter');
    var dotsWrap = document.getElementById('ty-dots');
    var backMark = stack ? stack.querySelector('.thankyou-back-mark') : null;
    var cards = Array.isArray(CONFIG.gratitudeCards) ? CONFIG.gratitudeCards : [];

    if (!stack || !front || cards.length < 2) return;

    var dots = [];
    if (dotsWrap) {
      dotsWrap.textContent = '';
      for (var dIdx = 0; dIdx < cards.length; dIdx++) {
        var dot = document.createElement('i');
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    }

    var index = 0;
    var swapping = false;

    function updateText(i) {
      var item = cards[i];
      if (!item) return;
      if (scriptEl) scriptEl.textContent = item.script || '';
      if (subEl) subEl.textContent = item.sub || '';
      if (noteEl) noteEl.textContent = item.note || '';
      if (counterEl) counterEl.textContent = i + 1 + ' / ' + cards.length;
      if (backMark) {
        var nextNum = ((i + 1) % cards.length) + 1;
        backMark.textContent = String(nextNum).padStart(2, '0');
      }
      dots.forEach(function (d, di) {
        d.classList.toggle('is-active', di === i);
      });
    }

    updateText(0);

    stack.addEventListener('click', function () {
      if (swapping) return;
      index = (index + 1) % cards.length;

      if (isReducedMotion()) {
        updateText(index);
        return;
      }

      swapping = true;
      stack.classList.add('is-shuffling');
      front.classList.add('is-swapping');
      window.setTimeout(function () {
        updateText(index);
        front.classList.remove('is-swapping');
        window.setTimeout(function () {
          stack.classList.remove('is-shuffling');
          swapping = false;
        }, 120);
      }, 260);
    });
  }

  /**
   * Render Personality architectural grid from NOTE_CONFIG.personality.
   */
  function renderPersonality() {
    var grid = document.getElementById('personality-grid');
    if (!grid || !Array.isArray(CONFIG.personality)) return;

    var fragment = document.createDocumentFragment();
    CONFIG.personality.forEach(function (item, idx) {
      var card = document.createElement('article');
      card.className = 'personality-card';
      card.setAttribute('tabindex', '0');
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--i', String(idx));

      var top = document.createElement('div');
      top.className = 'personality-card-top';

      var num = document.createElement('span');
      num.className = 'personality-num';
      num.textContent = item.num || String(idx + 1).padStart(2, '0');

      var iconWrap = document.createElement('span');
      iconWrap.className = 'personality-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = createIconSvg(item.icon);

      top.appendChild(num);
      top.appendChild(iconWrap);

      var body = document.createElement('div');
      body.className = 'personality-card-body';

      var title = document.createElement('h3');
      title.className = 'personality-card-title';
      title.textContent = item.title || '';

      var desc = document.createElement('p');
      desc.className = 'personality-card-desc';
      desc.textContent = item.description || '';

      body.appendChild(title);
      body.appendChild(desc);

      card.appendChild(top);
      card.appendChild(body);
      fragment.appendChild(card);
    });

    grid.innerHTML = '';
    grid.appendChild(fragment);
  }

  /**
   * Render Swiss-Editorial Talents & Skills index ledger from NOTE_CONFIG.talents.
   */
  function renderTalents() {
    var grid = document.getElementById('talents-grid');
    if (!grid || !Array.isArray(CONFIG.talents)) return;

    var fragment = document.createDocumentFragment();
    CONFIG.talents.forEach(function (item, idx) {
      var card = document.createElement('article');
      card.className = 'talent-card';
      card.setAttribute('tabindex', '0');
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--i', String(idx));

      var head = document.createElement('div');
      head.className = 'talent-card-head';

      var num = document.createElement('span');
      num.className = 'talent-num';
      num.textContent = String(idx + 1).padStart(2, '0');

      var badge = document.createElement('span');
      badge.className = 'talent-icon';
      badge.setAttribute('aria-hidden', 'true');
      badge.innerHTML = createIconSvg(item.icon);

      head.appendChild(num);
      head.appendChild(badge);

      var title = document.createElement('h3');
      title.className = 'talent-card-title';
      title.textContent = item.title || '';

      var desc = document.createElement('p');
      desc.className = 'talent-card-desc';
      desc.textContent = item.description || '';

      card.appendChild(head);
      card.appendChild(title);
      card.appendChild(desc);
      fragment.appendChild(card);
    });

    grid.innerHTML = '';
    grid.appendChild(fragment);
  }

  /**
   * Render Superpowers inside the dark letterpress stage.
   */
  function renderSuperpowers() {
    var grid = document.getElementById('superpower-grid');
    if (!grid || !Array.isArray(CONFIG.superpowers)) return;

    var fragment = document.createDocumentFragment();
    CONFIG.superpowers.forEach(function (item, idx) {
      var block = document.createElement('div');
      block.className = 'superpower-item';
      block.setAttribute('data-reveal', '');
      block.style.setProperty('--i', String(idx));

      var head = document.createElement('div');
      head.className = 'superpower-item-head';

      var num = document.createElement('span');
      num.className = 'superpower-item-num';
      num.textContent = item.num || String(idx + 1).padStart(2, '0');

      var iconWrap = document.createElement('span');
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = createIconSvg(item.icon);

      head.appendChild(num);
      head.appendChild(iconWrap);

      var title = document.createElement('h3');
      title.className = 'superpower-item-title';
      title.textContent = item.title || '';

      var desc = document.createElement('p');
      desc.className = 'superpower-item-desc';
      desc.textContent = item.description || '';

      block.appendChild(head);
      block.appendChild(title);
      block.appendChild(desc);
      fragment.appendChild(block);
    });

    grid.innerHTML = '';
    grid.appendChild(fragment);
  }

  /**
   * Render 4 curated stationery quote posters for Keep Going.
   */
  function renderQuotes() {
    var grid = document.getElementById('quotes-grid');
    if (!grid || !Array.isArray(CONFIG.quotes)) return;

    var tones = [
      'quote-card--paper',
      'quote-card--sage',
      'quote-card--clay',
      'quote-card--espresso'
    ];
    var fragment = document.createDocumentFragment();

    CONFIG.quotes.forEach(function (text, idx) {
      var card = document.createElement('figure');
      card.className = 'quote-card ' + tones[idx % tones.length];
      card.setAttribute('data-reveal', '');
      card.setAttribute('data-quote-col', String(idx % 2));
      card.style.setProperty('--i', String(idx));

      var mark = document.createElement('span');
      mark.className = 'quote-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '\u201C';

      var quote = document.createElement('blockquote');
      quote.className = 'quote-text';
      quote.textContent = '\u201C' + text + '\u201D';

      card.appendChild(mark);
      card.appendChild(quote);
      fragment.appendChild(card);
    });

    grid.innerHTML = '';
    grid.appendChild(fragment);
  }

  /**
   * Interactive 16-Note Encouragement Booster (Prev, Shuffle, Next).
   */
  function initEncouragementBooster() {
    var stage = document.getElementById('boost-stage');
    var tagEl = document.getElementById('boost-tag');
    var textEl = document.getElementById('boost-text');
    var counterEl = document.getElementById('boost-counter');
    var progressEl = document.getElementById('boost-progress-fill');
    var prevBtn = document.getElementById('boost-prev-btn');
    var shuffleBtn = document.getElementById('boost-shuffle-btn');
    var nextBtn = document.getElementById('boost-next-btn');
    var items = Array.isArray(CONFIG.encouragements) ? CONFIG.encouragements : [];

    if (!stage || !nextBtn || !items.length) return;

    var panel = document.getElementById('boost-panel');
    var idx = 0;
    var animating = false;

    function render(i) {
      var item = items[i];
      if (!item) return;
      if (tagEl) tagEl.textContent = item.tag || '';
      if (textEl) textEl.textContent = '\u201C' + (item.text || '') + '\u201D';
      if (counterEl) counterEl.textContent = i + 1 + ' / ' + items.length;
      if (progressEl) {
        progressEl.style.width = (((i + 1) / items.length) * 100).toFixed(2) + '%';
      }
    }

    function swapTo(nextIdx, dir) {
      if (animating) return;
      idx = (nextIdx + items.length) % items.length;

      if (isReducedMotion()) {
        render(idx);
        return;
      }
      var isPrev = dir === 'prev';
      var outClass = isPrev ? 'is-prev-out' : 'is-next-out';
      var inClass = isPrev ? 'is-enter-left' : 'is-enter-right';

      animating = true;
      if (panel) {
        panel.classList.remove('is-pulsing');
        void panel.offsetWidth;
        panel.classList.add('is-pulsing');
      }
      stage.classList.add(outClass);
      window.setTimeout(function () {
        render(idx);
        stage.classList.remove(outClass);
        stage.classList.add(inClass);
        void stage.offsetWidth;
        stage.classList.remove(inClass);
        window.setTimeout(function () {
          animating = false;
        }, 260);
      }, 210);
    }

    render(0);

    nextBtn.addEventListener('click', function () {
      swapTo(idx + 1, 'next');
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        swapTo(idx - 1, 'prev');
      });
    }

    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', function () {
        var r = idx;
        if (items.length > 1) {
          while (r === idx) r = Math.floor(Math.random() * items.length);
        }
        swapTo(r, 'next');
      });
    }
  }

  /**
   * Living editorial ambience: drifting warm bokeh pools, undulating silk
   * contour ribbons, luminous dust motes & tiny botanicals.
   * Accepts a canvas ID string or HTMLCanvasElement, variant: 'dark' | 'sunlit'.
   */
  function createAmbientCanvas(target, variant) {
    var canvas = typeof target === 'string' ? document.getElementById(target) : target;
    if (!canvas || isReducedMotion()) {
      return { start: function () {}, stop: function () {}, burst: function () {} };
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return { start: function () {}, stop: function () {}, burst: function () {} };
    }

    var isSunlit = variant === 'sunlit';
    var orbs = [];
    var ribbons = [];
    var particles = [];
    var burstSparks = [];
    var rafId = null;
    var active = false;
    var width = 0;
    var height = 0;

    function getPalette() {
      var mode = document.documentElement.getAttribute('data-site-mode') || 'atelier';
      var useDark = !isSunlit || mode === 'midnight';
      if (useDark) {
        if (mode === 'senja') {
          return {
            orbs: ['rgba(224, 156, 120, ', 'rgba(194, 101, 70, '],
            ribbon: 'rgba(242, 186, 154, ',
            mote: 'rgba(242, 186, 154, ',
            petal: 'rgba(224, 156, 120, '
          };
        }
        if (mode === 'botanical') {
          return {
            orbs: ['rgba(203, 178, 134, ', 'rgba(130, 172, 136, '],
            ribbon: 'rgba(223, 202, 159, ',
            mote: 'rgba(223, 202, 159, ',
            petal: 'rgba(164, 196, 160, '
          };
        }
        return {
          orbs: ['rgba(212, 163, 115, ', 'rgba(181, 110, 75, '],
          ribbon: 'rgba(226, 184, 140, ',
          mote: 'rgba(226, 184, 140, ',
          petal: 'rgba(212, 163, 115, '
        };
      }
      if (mode === 'senja') {
        return {
          orbs: ['rgba(255, 248, 240, ', 'rgba(194, 101, 70, '],
          ribbon: 'rgba(168, 86, 58, ',
          mote: 'rgba(194, 101, 70, ',
          petal: 'rgba(202, 116, 84, '
        };
      }
      if (mode === 'botanical') {
        return {
          orbs: ['rgba(255, 255, 250, ', 'rgba(108, 138, 109, '],
          ribbon: 'rgba(84, 118, 88, ',
          mote: 'rgba(108, 138, 109, ',
          petal: 'rgba(124, 156, 122, '
        };
      }
      return {
        orbs: ['rgba(255, 250, 242, ', 'rgba(181, 110, 75, '],
        ribbon: 'rgba(158, 98, 66, ',
        mote: 'rgba(181, 110, 75, ',
        petal: 'rgba(196, 136, 92, '
      };
    }

    function initEntities() {
      var orbCount = width < 640 ? 3 : 4;
      orbs = [];
      for (var o = 0; o < orbCount; o++) {
        orbs.push({
          cx: width * (0.18 + (o / Math.max(1, orbCount - 1)) * 0.64),
          cy: height * (0.22 + ((o * 37) % 56) / 100),
          ax: 42 + Math.random() * 58,
          ay: 32 + Math.random() * 48,
          r: (width < 640 ? 95 : 135) + Math.random() * 65,
          sx: 0.00018 + Math.random() * 0.00014,
          sy: 0.00015 + Math.random() * 0.00014,
          phase: Math.random() * Math.PI * 2,
          tone: o % 2,
          alpha: isSunlit ? 0.075 + Math.random() * 0.045 : 0.055 + Math.random() * 0.04
        });
      }

      ribbons = [];
      for (var rb = 0; rb < 3; rb++) {
        ribbons.push({
          baseY: height * (0.24 + rb * 0.27),
          amp: 18 + rb * 9,
          amp2: 8 + rb * 4,
          freq: 0.0028 + rb * 0.0007,
          freq2: 0.0052 + rb * 0.0009,
          speed: 0.00042 + rb * 0.00012,
          speed2: 0.0003 + rb * 0.00009,
          phase: rb * 1.9,
          alpha: isSunlit ? 0.1 + rb * 0.018 : 0.095 + rb * 0.02
        });
      }

      var count = width < 640 ? 18 : 28;
      particles = [];
      for (var i = 0; i < count; i++) {
        var isPetal = i % 4 === 0;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: isPetal ? 4.5 + Math.random() * 3.5 : 1.0 + Math.random() * 1.6,
          isPetal: isPetal,
          speedY: (isPetal ? 0.16 : 0.12) + Math.random() * 0.22,
          driftAmp: 0.2 + Math.random() * 0.34,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.014,
          phase: Math.random() * Math.PI * 2,
          alpha: isPetal ? 0.13 + Math.random() * 0.16 : 0.16 + Math.random() * 0.26
        });
      }
    }

    function resize() {
      var parent = canvas.parentElement;
      if (!parent) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var newW = parent.clientWidth || window.innerWidth;
      var newH = parent.clientHeight || window.innerHeight;
      if (newW === width && newH === height && particles.length) return;
      width = newW;
      height = newH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initEntities();
    }

    function tick(time) {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);
      var pal = getPalette();

      // 1. Drifting bokeh / dappled light pools
      for (var o = 0; o < orbs.length; o++) {
        var ob = orbs[o];
        var ox = ob.cx + Math.sin(time * ob.sx + ob.phase) * ob.ax;
        var oy = ob.cy + Math.cos(time * ob.sy + ob.phase) * ob.ay;
        var grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, ob.r);
        grad.addColorStop(0, pal.orbs[ob.tone] + ob.alpha.toFixed(3) + ')');
        grad.addColorStop(1, pal.orbs[ob.tone] + '0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ox, oy, ob.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Flowing fine editorial silk contour ribbons
      ctx.lineWidth = 1;
      for (var r = 0; r < ribbons.length; r++) {
        var rb = ribbons[r];
        ctx.beginPath();
        for (var rx = 0; rx <= width + 28; rx += 28) {
          var ry =
            rb.baseY +
            Math.sin(rx * rb.freq + time * rb.speed + rb.phase) * rb.amp +
            Math.cos(rx * rb.freq2 - time * rb.speed2 + rb.phase) * rb.amp2;
          if (rx === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.strokeStyle = pal.ribbon + rb.alpha.toFixed(3) + ')';
        ctx.stroke();
      }

      // 3. Floating luminous motes & micro-petals
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y += p.isPetal ? p.speedY : -p.speedY;
        p.x += Math.sin(time * 0.00058 + p.phase) * p.driftAmp;
        p.angle += p.spin;

        if (p.isPetal && p.y > height + 16) {
          p.y = -14;
          p.x = Math.random() * width;
        } else if (!p.isPetal && p.y < -14) {
          p.y = height + 14;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        var pulse = 0.72 + 0.28 * Math.sin(time * 0.0012 + p.phase);
        if (p.isPetal) {
          var tilt = 0.45 + 0.55 * Math.abs(Math.cos(time * 0.0015 + p.phase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(1, tilt);
          ctx.beginPath();
          ctx.moveTo(0, -p.r);
          ctx.bezierCurveTo(p.r * 0.65, -p.r * 0.35, p.r * 0.55, p.r * 0.55, 0, p.r);
          ctx.bezierCurveTo(-p.r * 0.55, p.r * 0.55, -p.r * 0.65, -p.r * 0.35, 0, -p.r);
          ctx.fillStyle = pal.petal + (p.alpha * pulse).toFixed(3) + ')';
          ctx.fill();
          ctx.restore();
        } else {
          if (p.r > 1.7) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2);
            ctx.fillStyle = pal.mote + (p.alpha * pulse * 0.24).toFixed(3) + ')';
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = pal.mote + (p.alpha * pulse).toFixed(3) + ')';
          ctx.fill();
        }
      }

      // Wax-seal spark bursts (Opening & Final)
      for (var b = burstSparks.length - 1; b >= 0; b--) {
        var sp = burstSparks[b];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.96;
        sp.vy = sp.vy * 0.96 + 0.02;
        sp.life -= 0.022;
        if (sp.life <= 0) {
          burstSparks.splice(b, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(226, 184, 140, ' + (sp.life * 0.72).toFixed(3) + ')';
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    return {
      start: function () {
        if (active) return;
        active = true;
        resize();
        rafId = window.requestAnimationFrame(tick);
      },
      stop: function () {
        active = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      burst: function (cx, cy) {
        var x = typeof cx === 'number' ? cx : width * 0.5;
        var y = typeof cy === 'number' ? cy : height * 0.5;
        for (var k = 0; k < 20; k++) {
          var angle = (Math.PI * 2 * k) / 20 + (Math.random() - 0.5) * 0.3;
          var speed = 1.4 + Math.random() * 2.8;
          burstSparks.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.6,
            r: 1.3 + Math.random() * 1.8,
            life: 1
          });
        }
      }
    };
  }

  /**
   * Organic drifting botanical petals, warm color bokeh washes & silk ribbons
   * on Gratitude & Best Wishes.
   */
  function createPetalsCanvas(target, opts) {
    var canvas = typeof target === 'string' ? document.getElementById(target) : target;
    if (!canvas || isReducedMotion()) {
      return { start: function () {}, stop: function () {} };
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return { start: function () {}, stop: function () {} };
    }

    var darkBase = Boolean(opts && opts.darkBase);
    var orbs = [];
    var ribbons = [];
    var petals = [];
    var motes = [];
    var rafId = null;
    var active = false;
    var width = 0;
    var height = 0;

    function getPalette() {
      var mode = document.documentElement.getAttribute('data-site-mode') || 'atelier';
      if (darkBase || mode === 'midnight') {
        if (mode === 'senja') {
          return {
            orbs: ['rgba(242, 186, 154, ', 'rgba(202, 110, 78, ', 'rgba(224, 156, 120, '],
            ribbon: 'rgba(242, 186, 154, ',
            petals: ['rgba(242, 186, 154, ', 'rgba(224, 156, 120, ', 'rgba(246, 224, 210, ', 'rgba(210, 126, 98, '],
            mote: 'rgba(246, 226, 212, '
          };
        }
        if (mode === 'botanical') {
          return {
            orbs: ['rgba(223, 202, 159, ', 'rgba(148, 188, 150, ', 'rgba(203, 178, 134, '],
            ribbon: 'rgba(223, 202, 159, ',
            petals: ['rgba(223, 202, 159, ', 'rgba(164, 198, 162, ', 'rgba(242, 232, 210, ', 'rgba(196, 172, 130, '],
            mote: 'rgba(235, 224, 196, '
          };
        }
        return {
          orbs: ['rgba(226, 184, 140, ', 'rgba(198, 128, 92, ', 'rgba(148, 176, 154, '],
          ribbon: 'rgba(226, 184, 140, ',
          petals: ['rgba(232, 194, 150, ', 'rgba(212, 142, 108, ', 'rgba(170, 196, 174, ', 'rgba(244, 226, 202, '],
          mote: 'rgba(242, 214, 180, '
        };
      }
      if (mode === 'senja') {
        return {
          orbs: ['rgba(255, 246, 236, ', 'rgba(214, 124, 92, ', 'rgba(236, 174, 138, '],
          ribbon: 'rgba(184, 96, 66, ',
          petals: ['rgba(202, 110, 78, ', 'rgba(224, 156, 120, ', 'rgba(218, 138, 108, ', 'rgba(176, 104, 82, '],
          mote: 'rgba(194, 101, 70, '
        };
      }
      if (mode === 'botanical') {
        return {
          orbs: ['rgba(255, 255, 248, ', 'rgba(128, 162, 130, ', 'rgba(203, 178, 134, '],
          ribbon: 'rgba(96, 130, 98, ',
          petals: ['rgba(108, 142, 110, ', 'rgba(192, 168, 124, ', 'rgba(142, 174, 140, ', 'rgba(176, 152, 110, '],
          mote: 'rgba(116, 146, 118, '
        };
      }
      return {
        orbs: ['rgba(255, 250, 240, ', 'rgba(212, 163, 115, ', 'rgba(206, 136, 102, '],
        ribbon: 'rgba(176, 114, 78, ',
        petals: ['rgba(196, 124, 86, ', 'rgba(216, 164, 112, ', 'rgba(146, 166, 140, ', 'rgba(214, 142, 114, '],
        mote: 'rgba(190, 124, 84, '
      };
    }

    function spawnPetal(randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18 - Math.random() * 40,
        size: 5.5 + Math.random() * 7.5,
        speedY: 0.24 + Math.random() * 0.36,
        speedX: 0.14 + Math.random() * 0.28,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
        flutterPhase: Math.random() * Math.PI * 2,
        flutterSpeed: 0.0014 + Math.random() * 0.0016,
        alpha: 0.16 + Math.random() * 0.24,
        tone: Math.floor(Math.random() * 4)
      };
    }

    function initEntities() {
      orbs = [];
      for (var o = 0; o < 3; o++) {
        orbs.push({
          cx: width * (0.2 + o * 0.3),
          cy: height * (0.28 + ((o * 29) % 45) / 100),
          ax: 48 + Math.random() * 54,
          ay: 36 + Math.random() * 46,
          r: (width < 640 ? 110 : 155) + Math.random() * 55,
          sx: 0.00017 + o * 0.00005,
          sy: 0.00015 + o * 0.00004,
          phase: o * 2.1,
          tone: o,
          alpha: 0.075 + Math.random() * 0.035
        });
      }

      ribbons = [];
      for (var rb = 0; rb < 3; rb++) {
        ribbons.push({
          baseY: height * (0.25 + rb * 0.26),
          amp: 20 + rb * 8,
          amp2: 9 + rb * 4,
          freq: 0.0026 + rb * 0.0007,
          freq2: 0.0049 + rb * 0.0008,
          speed: 0.00045 + rb * 0.00011,
          speed2: 0.00031 + rb * 0.00008,
          phase: rb * 1.7,
          alpha: 0.13 + rb * 0.02
        });
      }

      var count = width < 640 ? 15 : 24;
      petals = [];
      for (var i = 0; i < count; i++) {
        petals.push(spawnPetal(true));
      }

      var mCount = width < 640 ? 9 : 14;
      motes = [];
      for (var m = 0; m < mCount; m++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.0 + Math.random() * 1.7,
          speedY: 0.12 + Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.18 + Math.random() * 0.24
        });
      }
    }

    function resize() {
      var parent = canvas.parentElement;
      if (!parent) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var newW = parent.clientWidth || window.innerWidth;
      var newH = parent.clientHeight || window.innerHeight;
      if (newW === width && newH === height && petals.length) return;
      width = newW;
      height = newH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initEntities();
    }

    function tick(time) {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);
      var pal = getPalette();

      // 1. Warm color bokeh washes
      for (var o = 0; o < orbs.length; o++) {
        var ob = orbs[o];
        var ox = ob.cx + Math.sin(time * ob.sx + ob.phase) * ob.ax;
        var oy = ob.cy + Math.cos(time * ob.sy + ob.phase) * ob.ay;
        var grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, ob.r);
        grad.addColorStop(0, pal.orbs[ob.tone % pal.orbs.length] + ob.alpha.toFixed(3) + ')');
        grad.addColorStop(1, pal.orbs[ob.tone % pal.orbs.length] + '0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ox, oy, ob.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Flowing silk contour ribbons
      ctx.lineWidth = 1.05;
      for (var r = 0; r < ribbons.length; r++) {
        var rb = ribbons[r];
        ctx.beginPath();
        for (var rx = 0; rx <= width + 28; rx += 28) {
          var ry =
            rb.baseY +
            Math.sin(rx * rb.freq + time * rb.speed + rb.phase) * rb.amp +
            Math.cos(rx * rb.freq2 - time * rb.speed2 + rb.phase) * rb.amp2;
          if (rx === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.strokeStyle = pal.ribbon + rb.alpha.toFixed(3) + ')';
        ctx.stroke();
      }

      // 3. Multi-toned tumbling botanical petals
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(time * p.flutterSpeed + p.flutterPhase) * 0.35;
        p.angle += p.spin;

        if (p.y > height + 24 || p.x > width + 30) {
          petals[i] = spawnPetal(false);
          if (Math.random() > 0.55) {
            petals[i].x = -14;
            petals[i].y = Math.random() * height * 0.7;
          }
          continue;
        }

        var tilt = 0.45 + 0.55 * Math.abs(Math.cos(time * p.flutterSpeed * 1.4 + p.flutterPhase));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(1, tilt);

        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.65, -p.size * 0.35, p.size * 0.55, p.size * 0.55, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.55, p.size * 0.55, -p.size * 0.65, -p.size * 0.35, 0, -p.size);
        ctx.fillStyle = pal.petals[p.tone % pal.petals.length] + p.alpha.toFixed(3) + ')';
        ctx.fill();
        ctx.restore();
      }

      // 4. Warm sunlit pollen specks
      for (var m = 0; m < motes.length; m++) {
        var mt = motes[m];
        mt.y -= mt.speedY;
        mt.x += Math.sin(time * 0.0006 + mt.phase) * 0.25;
        if (mt.y < -10) {
          mt.y = height + 10;
          mt.x = Math.random() * width;
        }
        var pulse = 0.7 + 0.3 * Math.sin(time * 0.0014 + mt.phase);
        ctx.beginPath();
        ctx.arc(mt.x, mt.y, mt.r, 0, Math.PI * 2);
        ctx.fillStyle = pal.mote + (mt.alpha * pulse).toFixed(3) + ')';
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    return {
      start: function () {
        if (active) return;
        active = true;
        resize();
        rafId = window.requestAnimationFrame(tick);
      },
      stop: function () {
        active = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  /**
   * Inject & observe subtle moving editorial background canvases across all
   * remaining sections so every chapter feels alive while pausing offscreen.
   */
  function initLivingBackgrounds() {
    var configs = [
      { id: 'apology', type: 'sunlit' },
      { id: 'gratitude', type: 'petals-dark' },
      { id: 'personality', type: 'sunlit' },
      { id: 'talents', type: 'dark' },
      { id: 'superpower', type: 'sunlit' },
      { id: 'keep-going', type: 'sunlit' },
      { id: 'moments', type: 'dark' },
      { id: 'open-when', type: 'sunlit' }
    ];

    configs.forEach(function (cfg) {
      var sec = document.getElementById(cfg.id);
      if (!sec || sec.querySelector('canvas.ambient-canvas')) return;

      var c = document.createElement('canvas');
      c.className = 'ambient-canvas';
      c.setAttribute('aria-hidden', 'true');
      sec.insertBefore(c, sec.firstChild);

      var ctrl =
        cfg.type === 'petals-dark'
          ? createPetalsCanvas(c, { darkBase: true })
          : createAmbientCanvas(c, cfg.type);
      observeSectionCanvas(cfg.id, ctrl);
    });
  }

  function observeSectionCanvas(sectionId, controller) {
    var sec = document.getElementById(sectionId);
    if (!sec || !controller || !('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) controller.start();
          else controller.stop();
        });
      },
      { rootMargin: '120px 0px 120px 0px' }
    );
    obs.observe(sec);
  }

  /**
   * Restrained physical hover polish: magnetic primary buttons + tactile
   * 3D tilt on the opening envelope and Gratitude stationery stack.
   */
  function initPhysicalHover() {
    if (!hasFinePointer() || isReducedMotion()) return;

    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
        var dy = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
        btn.style.transform =
          'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.transform = '';
      });
    });

    var opening = document.getElementById('opening');
    var envelope = document.getElementById('opening-envelope');
    if (opening && envelope) {
      opening.addEventListener('pointermove', function (e) {
        if (opening.classList.contains('is-opening') || opening.hidden) return;
        var rx = (e.clientY / window.innerHeight - 0.5) * -6;
        var ry = (e.clientX / window.innerWidth - 0.5) * 8;
        envelope.style.transform =
          'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      });
      opening.addEventListener('pointerleave', function () {
        envelope.style.transform = '';
      });
    }

    var stack = document.getElementById('thankyou-stack');
    if (stack) {
      stack.addEventListener('pointermove', function (e) {
        var rect = stack.getBoundingClientRect();
        var rx = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
        var ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        stack.style.transform =
          'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      });
      stack.addEventListener('pointerleave', function () {
        stack.style.transform = '';
      });
    }

    // Layered 3D depth drift on the Hero arched photographic composition
    var heroSec = document.getElementById('home');
    var depthLayers = heroSec
      ? Array.prototype.slice.call(heroSec.querySelectorAll('[data-hero-depth]'))
      : [];
    if (heroSec && depthLayers.length) {
      var depthRaf = null;
      var targetNx = 0;
      var targetNy = 0;

      function applyDepth() {
        depthRaf = null;
        for (var i = 0; i < depthLayers.length; i++) {
          var layer = depthLayers[i];
          var factor = parseFloat(layer.getAttribute('data-hero-depth')) || 1;
          layer.style.setProperty('--dx', (targetNx * 8.5 * factor).toFixed(1) + 'px');
          layer.style.setProperty('--dy', (targetNy * 6.5 * factor).toFixed(1) + 'px');
        }
      }

      heroSec.addEventListener('pointermove', function (e) {
        if (!document.body.classList.contains('is-opened')) return;
        var rect = heroSec.getBoundingClientRect();
        targetNx = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 2;
        targetNy = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 2;
        if (!depthRaf) depthRaf = window.requestAnimationFrame(applyDepth);
      });

      heroSec.addEventListener('pointerleave', function () {
        targetNx = 0;
        targetNy = 0;
        if (!depthRaf) depthRaf = window.requestAnimationFrame(applyDepth);
      });
    }
  }

  /**
   * 4-Mode Curated Editorial Atmosphere Picker.
   */
  function initModeSwitcher() {
    var picker = document.getElementById('mode-picker');
    var toggleBtn = document.getElementById('mode-toggle');
    var popover = document.getElementById('mode-popover');
    var label = document.getElementById('mode-btn-label');
    if (!toggleBtn || !popover) return;

    var options = Array.prototype.slice.call(
      popover.querySelectorAll('.mode-option[data-mode-choice]')
    );
    var labels = {
      atelier: 'Atelier',
      midnight: 'Malam',
      senja: 'Senja',
      botanical: 'Botanical'
    };

    var isOpen = false;
    var hideTimer = null;

    function openPopover() {
      if (isOpen) return;
      isOpen = true;
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      popover.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      window.requestAnimationFrame(function () {
        popover.classList.add('is-open');
      });
    }

    function closePopover() {
      if (!isOpen) return;
      isOpen = false;
      popover.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      hideTimer = window.setTimeout(function () {
        popover.hidden = true;
        hideTimer = null;
      }, 240);
    }

    function applyMode(mode) {
      var valid = labels[mode] ? mode : 'atelier';
      if (valid === 'atelier') {
        document.documentElement.removeAttribute('data-site-mode');
      } else {
        document.documentElement.setAttribute('data-site-mode', valid);
      }
      if (label) label.textContent = labels[valid];
      options.forEach(function (opt) {
        var active = opt.getAttribute('data-mode-choice') === valid;
        opt.classList.toggle('is-active', active);
        opt.setAttribute('aria-checked', active ? 'true' : 'false');
      });
    }

    var saved = 'atelier';
    try {
      saved = window.localStorage.getItem('nanda-note-mode') || 'atelier';
    } catch (_err) {
      /* ignore */
    }
    applyMode(saved);

    toggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (isOpen) closePopover();
      else openPopover();
    });

    options.forEach(function (opt) {
      opt.addEventListener('click', function () {
        var mode = opt.getAttribute('data-mode-choice') || 'atelier';
        applyMode(mode);
        try {
          window.localStorage.setItem('nanda-note-mode', mode);
        } catch (_err) {
          /* ignore */
        }
        closePopover();
      });
    });

    document.addEventListener('click', function (e) {
      if (isOpen && picker && !picker.contains(e.target)) {
        closePopover();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        closePopover();
        toggleBtn.focus({ preventScroll: true });
      }
    });
  }

  /**
   * Fullscreen Editorial Photo Lightbox Modal.
   */
  function initLightbox() {
    var modal = document.getElementById('lightbox');
    var backdrop = document.getElementById('lightbox-backdrop');
    var closeBtn = document.getElementById('lightbox-close');
    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    var imgEl = document.getElementById('lightbox-img');
    var textEl = document.getElementById('lightbox-text');
    var countEl = document.getElementById('lightbox-count');

    var triggers = Array.prototype.slice.call(
      document.querySelectorAll('[data-lightbox-src]')
    );
    if (!modal || !imgEl || !triggers.length) return;

    var current = 0;
    var isOpen = false;
    var closeTimer = null;
    var lastTrigger = null;

    var switchTimer = null;

    function show(i, animate) {
      current = (i + triggers.length) % triggers.length;
      var btn = triggers[current];
      var src = btn.getAttribute('data-lightbox-src') || '';
      var cap = btn.getAttribute('data-lightbox-caption') || '';
      var innerImg = btn.querySelector('img');
      var altText = innerImg ? innerImg.alt : cap;

      function applyContent() {
        imgEl.src = src;
        imgEl.alt = altText;
        if (textEl) textEl.textContent = cap;
        if (countEl) countEl.textContent = current + 1 + ' / ' + triggers.length;
      }

      if (animate && !isReducedMotion()) {
        if (switchTimer) window.clearTimeout(switchTimer);
        imgEl.classList.add('is-switching');
        switchTimer = window.setTimeout(function () {
          applyContent();
          imgEl.classList.remove('is-switching');
          switchTimer = null;
        }, 140);
      } else {
        imgEl.classList.remove('is-switching');
        applyContent();
      }
    }

    function open(i, opener) {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
      lastTrigger = opener || null;
      show(i, false);
      isOpen = true;
      modal.hidden = false;
      document.body.classList.add('menu-open');
      window.requestAnimationFrame(function () {
        modal.classList.add('is-open');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      modal.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      closeTimer = window.setTimeout(function () {
        modal.hidden = true;
        closeTimer = null;
      }, 320);
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus({ preventScroll: true });
      }
    }

    triggers.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        open(idx, btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (backdrop) backdrop.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1, true); });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1, true);
      else if (e.key === 'ArrowRight') show(current + 1, true);
    });
  }

  /**
   * Interactive final Wax Seal pulse, subtle warm gold burst & closing toast.
   */
  function initFinalSeal(finalCanvas) {
    var sealBtn = document.getElementById('final-seal-btn');
    var toastEl = document.getElementById('seal-toast');
    if (!sealBtn) return;

    var messages = [
      'Terima kasih banyak ya sudah pernah meluangkan waktu buat main dan cerita bareng, Nanda.',
      'Semoga hari-hari Nanda selalu tenang dan penuh hal baik.',
      'Terima kasih sudah meluangkan waktu membaca sampai akhir, Nanda.',
      'Jangan lupa istirahat kalau lagi capek ya, Nanda.'
    ];
    var msgIdx = 0;
    var hideTimer = null;

    sealBtn.addEventListener('click', function () {
      sealBtn.classList.remove('is-pulsing');
      void sealBtn.offsetWidth;
      sealBtn.classList.add('is-pulsing');

      if (toastEl) {
        if (hideTimer) window.clearTimeout(hideTimer);
        toastEl.textContent = messages[msgIdx % messages.length];
        msgIdx += 1;
        toastEl.classList.add('is-shown');
        hideTimer = window.setTimeout(function () {
          toastEl.classList.remove('is-shown');
          hideTimer = null;
        }, 4600);
      }

      if (finalCanvas && !isReducedMotion()) {
        var sec = document.getElementById('final');
        var sr = sealBtn.getBoundingClientRect();
        var pr = sec ? sec.getBoundingClientRect() : { left: 0, top: 0 };
        finalCanvas.burst(
          sr.left - pr.left + sr.width * 0.5,
          sr.top - pr.top + sr.height * 0.5
        );
      }

      trackActivity('final_seal', 'wax_seal');
    });
  }

  /**
   * Lightweight canvas inside #finale-keepsake: gently rising vector micro-hearts,
   * warm golden motes & interactive heart-bloom bursts.
   */
  function createFinaleCanvas(canvasId) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || isReducedMotion()) {
      return { start: function () {}, stop: function () {}, bloom: function () {} };
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return { start: function () {}, stop: function () {}, bloom: function () {} };
    }

    var width = 0;
    var height = 0;
    var active = false;
    var rafId = null;
    var floaters = [];
    var bursts = [];

    function getPalette() {
      var mode = document.documentElement.getAttribute('data-site-mode') || 'atelier';
      if (mode === 'senja') {
        return {
          hearts: ['rgba(242, 186, 154, ', 'rgba(218, 126, 98, ', 'rgba(248, 224, 210, '],
          spark: 'rgba(242, 186, 154, '
        };
      }
      if (mode === 'botanical') {
        return {
          hearts: ['rgba(223, 202, 159, ', 'rgba(176, 208, 174, ', 'rgba(244, 240, 226, '],
          spark: 'rgba(223, 202, 159, '
        };
      }
      return {
        hearts: ['rgba(230, 190, 148, ', 'rgba(198, 128, 96, ', 'rgba(245, 234, 220, '],
        spark: 'rgba(230, 190, 148, '
      };
    }

    function drawMiniHeart(x, y, size, angle, strokeStyle, fillStyle, outlined) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(size / 16, size / 16);
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.bezierCurveTo(-3.2, -9.5, -12, -8, -12, -1);
      ctx.bezierCurveTo(-12, 5.2, -4.5, 9.2, 0, 13.5);
      ctx.bezierCurveTo(4.5, 9.2, 12, 5.2, 12, -1);
      ctx.bezierCurveTo(12, -8, 3.2, -9.5, 0, -3);
      ctx.closePath();
      if (outlined) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      ctx.restore();
    }

    function spawnFloater(randomY) {
      var isHeart = Math.random() < 0.62;
      return {
        isHeart: isHeart,
        outlined: Math.random() < 0.45,
        x: Math.random() * (width || 600),
        y: randomY ? Math.random() * (height || 400) : (height || 400) + 16 + Math.random() * 40,
        size: isHeart ? 4.2 + Math.random() * 4.4 : 1.1 + Math.random() * 1.6,
        vy: 0.22 + Math.random() * 0.34,
        swayAmp: 0.25 + Math.random() * 0.45,
        swaySpeed: 0.0008 + Math.random() * 0.001,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.45,
        rotSpeed: (Math.random() - 0.5) * 0.006,
        tone: Math.floor(Math.random() * 3),
        alpha: isHeart ? 0.16 + Math.random() * 0.2 : 0.2 + Math.random() * 0.28
      };
    }

    function initEntities() {
      var count = width < 480 ? 18 : 26;
      floaters = [];
      for (var i = 0; i < count; i++) {
        floaters.push(spawnFloater(true));
      }
    }

    function resize() {
      var parent = canvas.parentElement;
      if (!parent) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var newW = parent.clientWidth || 600;
      var newH = parent.clientHeight || 420;
      if (newW === width && newH === height && floaters.length) return;
      width = newW;
      height = newH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initEntities();
    }

    function tick(time) {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);
      var pal = getPalette();

      for (var i = 0; i < floaters.length; i++) {
        var f = floaters[i];
        f.y -= f.vy;
        f.x += Math.sin(time * f.swaySpeed + f.phase) * f.swayAmp;
        f.rot += f.rotSpeed;

        if (f.y < -20) {
          floaters[i] = spawnFloater(false);
          continue;
        }

        var edgeFade = Math.min(1, f.y / 60, (height - f.y) / 48);
        var a = Math.max(0, f.alpha * Math.max(0, edgeFade));
        if (f.isHeart) {
          var col = pal.hearts[f.tone % pal.hearts.length] + a.toFixed(3) + ')';
          drawMiniHeart(f.x, f.y, f.size, f.rot, col, col, f.outlined);
        } else {
          var twinkle = 0.65 + 0.35 * Math.sin(time * 0.002 + f.phase);
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
          ctx.fillStyle = pal.spark + (a * twinkle).toFixed(3) + ')';
          ctx.fill();
        }
      }

      for (var b = bursts.length - 1; b >= 0; b--) {
        var p = bursts[b];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.968;
        p.vy = p.vy * 0.972 - 0.025;
        p.rot += p.rotSpeed;
        p.life -= p.decay;
        if (p.life <= 0) {
          bursts.splice(b, 1);
          continue;
        }
        var ba = Math.min(1, p.life * 1.25) * p.alpha;
        if (p.isHeart) {
          var bcol = pal.hearts[p.tone % pal.hearts.length] + ba.toFixed(3) + ')';
          drawMiniHeart(p.x, p.y, p.size * (0.7 + 0.3 * p.life), p.rot, bcol, bcol, p.outlined);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fillStyle = pal.spark + ba.toFixed(3) + ')';
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    return {
      start: function () {
        if (active) return;
        active = true;
        resize();
        rafId = window.requestAnimationFrame(tick);
      },
      stop: function () {
        active = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      bloom: function (cx, cy, count) {
        resize();
        var x = typeof cx === 'number' ? cx : width * 0.5;
        var y = typeof cy === 'number' ? cy : height * 0.42;
        var total = typeof count === 'number' ? count : 18;
        for (var k = 0; k < total; k++) {
          var angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
          var speed = 1.1 + Math.random() * 2.8;
          var isHeart = k % 3 !== 0;
          bursts.push({
            isHeart: isHeart,
            outlined: k % 4 === 1,
            x: x + (Math.random() - 0.5) * 26,
            y: y + (Math.random() - 0.5) * 14,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.45,
            size: isHeart ? 5.2 + Math.random() * 5.2 : 1.4 + Math.random() * 2,
            rot: (Math.random() - 0.5) * 0.6,
            rotSpeed: (Math.random() - 0.5) * 0.03,
            tone: k % 3,
            alpha: isHeart ? 0.62 + Math.random() * 0.28 : 0.72,
            life: 1,
            decay: 0.011 + Math.random() * 0.008
          });
        }
      }
    };
  }

  /**
   * Grand Calligraphic Keepsake Finale ("I love you, Nanda." & heartfelt notes).
   */
  function initFinaleKeepsake(finaleCanvas) {
    var box = document.getElementById('finale-keepsake');
    var crest = document.getElementById('finale-crest');
    var kickerEl = document.getElementById('finale-kicker');
    var stageEl = document.getElementById('finale-stage');
    var scriptEl = document.getElementById('finale-script');
    var subEl = document.getElementById('finale-sub');
    var dotsEl = document.getElementById('finale-dots');
    var heartBtn = document.getElementById('finale-heart-btn');
    var heartLabel = document.getElementById('finale-heart-label');
    var nextBtn = document.getElementById('finale-next-btn');

    if (!box || !stageEl || !scriptEl) return;

    var notes = Array.isArray(CONFIG.finaleNotes) && CONFIG.finaleNotes.length
      ? CONFIG.finaleNotes
      : [
          {
            kicker: 'Dari Hati',
            script: 'I love you, Nanda.',
            sub: 'Selalu ada doa dan rasa sayang yang baik buat kamu, hari ini dan seterusnya.'
          }
        ];

    var current = 0;
    var inView = false;
    var isPaused = false;
    var hasEntered = false;
    var swapTimer = null;
    var cycleTimer = null;
    var heartLabelTimer = null;
    var dotButtons = [];

    function renderScriptChars(text) {
      scriptEl.textContent = '';
      var words = String(text || '').trim().split(/\s+/);
      var charIndex = 0;

      words.forEach(function (word, wIdx) {
        var wordSpan = document.createElement('span');
        wordSpan.className = 'finale-word';
        for (var c = 0; c < word.length; c++) {
          var ch = document.createElement('span');
          ch.className = 'finale-char';
          ch.style.setProperty('--ci', String(charIndex));
          ch.textContent = word.charAt(c);
          wordSpan.appendChild(ch);
          charIndex += 1;
        }
        scriptEl.appendChild(wordSpan);
        if (wIdx < words.length - 1) {
          scriptEl.appendChild(document.createTextNode(' '));
        }
      });
    }

    function updateDots() {
      dotButtons.forEach(function (btn, idx) {
        var active = idx === current;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function pulseCrest() {
      if (!crest) return;
      crest.classList.remove('is-heart-bloom');
      void crest.offsetWidth;
      crest.classList.add('is-heart-bloom');
    }

    function bloomAtCrest(count) {
      if (!finaleCanvas || isReducedMotion()) return;
      var br = box.getBoundingClientRect();
      var cr = crest ? crest.getBoundingClientRect() : br;
      var cx = cr.left - br.left + cr.width * 0.5;
      var cy = cr.top - br.top + cr.height * 0.55;
      finaleCanvas.bloom(cx, cy, count);
    }

    function applyNote(idx, withBloom) {
      current = (idx + notes.length) % notes.length;
      var item = notes[current];
      var num = String(current + 1).padStart(2, '0');
      var total = String(notes.length).padStart(2, '0');

      if (kickerEl) kickerEl.textContent = num + ' / ' + total + ' \u2014 ' + (item.kicker || '');
      renderScriptChars(item.script || '');
      if (subEl) subEl.textContent = '\u201C' + (item.sub || '') + '\u201D';
      updateDots();

      stageEl.classList.remove('is-leaving', 'is-writing');
      void stageEl.offsetWidth;
      stageEl.classList.add('is-writing');

      if (withBloom) {
        pulseCrest();
        bloomAtCrest(12);
      }
    }

    function switchTo(idx) {
      var target = (idx + notes.length) % notes.length;
      if (target === current && hasEntered) {
        pulseCrest();
        bloomAtCrest(14);
        return;
      }
      if (swapTimer) {
        window.clearTimeout(swapTimer);
        swapTimer = null;
      }
      if (isReducedMotion()) {
        applyNote(target, false);
        return;
      }
      stageEl.classList.add('is-leaving');
      swapTimer = window.setTimeout(function () {
        swapTimer = null;
        applyNote(target, true);
      }, 220);
    }

    function stopAutoCycle() {
      if (cycleTimer) {
        window.clearTimeout(cycleTimer);
        cycleTimer = null;
      }
    }

    function scheduleAutoCycle(delayMs) {
      stopAutoCycle();
      if (!inView || isPaused || isReducedMotion() || notes.length < 2) return;
      cycleTimer = window.setTimeout(function () {
        switchTo(current + 1);
        scheduleAutoCycle(6400);
      }, delayMs || 6400);
    }

    if (dotsEl) {
      var frag = document.createDocumentFragment();
      notes.forEach(function (item, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'finale-dot' + (idx === 0 ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
        btn.setAttribute('aria-label', 'Tampilkan pesan ' + (idx + 1) + ': ' + (item.script || ''));
        btn.textContent = String(idx + 1).padStart(2, '0');
        btn.addEventListener('click', function () {
          switchTo(idx);
          scheduleAutoCycle(7800);
        });
        dotButtons.push(btn);
        frag.appendChild(btn);
      });
      dotsEl.textContent = '';
      dotsEl.appendChild(frag);
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        switchTo(current + 1);
        scheduleAutoCycle(7800);
      });
    }

    if (heartBtn) {
      heartBtn.addEventListener('click', function () {
        pulseCrest();
        heartBtn.classList.remove('is-pulsing');
        void heartBtn.offsetWidth;
        heartBtn.classList.add('is-pulsing');

        if (finaleCanvas && !isReducedMotion()) {
          var br = box.getBoundingClientRect();
          var hr = heartBtn.getBoundingClientRect();
          finaleCanvas.bloom(
            hr.left - br.left + hr.width * 0.5,
            hr.top - br.top + hr.height * 0.3,
            22
          );
          bloomAtCrest(14);
        }

        if (heartLabel) {
          if (heartLabelTimer) window.clearTimeout(heartLabelTimer);
          heartLabel.textContent = 'Tersampaikan untuk Nanda';
          heartLabelTimer = window.setTimeout(function () {
            heartLabel.textContent = 'Sentuh Hati';
            heartLabelTimer = null;
          }, 2200);
        }

        trackActivity('heart_touch', (notes[current] && notes[current].script) || 'I love you, Nanda.');
      });
    }

    var downloadBtn = document.getElementById('finale-download-btn');
    var downloadLabel = document.getElementById('finale-download-label');
    var downloadTimer = null;

    function wrapCanvasLines(ctx2d, text, maxWidth) {
      var words = String(text || '').trim().split(/\s+/);
      var lines = [];
      var line = '';
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + ' ' + words[i] : words[i];
        if (ctx2d.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines;
    }

    function downloadKeepsakePng() {
      var item = notes[current] || notes[0];
      var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      ready.then(function () {
        var c = document.createElement('canvas');
        c.width = 1200;
        c.height = 1500;
        var g = c.getContext('2d');
        if (!g) return;

        var mode = getCurrentSiteMode();
        var bgTop = mode === 'senja' ? '#231413' : mode === 'botanical' ? '#15211B' : '#1A1411';
        var bgBot = mode === 'senja' ? '#160B0A' : mode === 'botanical' ? '#0D1511' : '#110C0A';
        var accent = mode === 'senja' ? '#E09C78' : mode === 'botanical' ? '#CBB286' : '#D4A373';
        var accentBright = mode === 'senja' ? '#F2BA9A' : mode === 'botanical' ? '#DFCA9F' : '#E6BE94';

        // Velvet backdrop & candlelight aura
        var bgGrad = g.createLinearGradient(0, 0, 0, c.height);
        bgGrad.addColorStop(0, bgTop);
        bgGrad.addColorStop(1, bgBot);
        g.fillStyle = bgGrad;
        g.fillRect(0, 0, c.width, c.height);

        var aura = g.createRadialGradient(600, 560, 40, 600, 560, 560);
        aura.addColorStop(0, 'rgba(212, 163, 115, 0.20)');
        aura.addColorStop(0.55, 'rgba(181, 110, 75, 0.06)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = aura;
        g.fillRect(0, 0, c.width, c.height);

        // Outer & inner hairline frames + antique corners
        g.strokeStyle = 'rgba(212, 163, 115, 0.36)';
        g.lineWidth = 2;
        g.strokeRect(64, 64, 1072, 1372);
        g.strokeStyle = 'rgba(212, 163, 115, 0.16)';
        g.lineWidth = 1.5;
        g.strokeRect(86, 86, 1028, 1328);

        g.strokeStyle = accentBright;
        g.lineWidth = 3;
        var cs = 28;
        [[64, 64, 1, 1], [1136, 64, -1, 1], [64, 1436, 1, -1], [1136, 1436, -1, -1]].forEach(function (pt) {
          g.beginPath();
          g.moveTo(pt[0] + pt[2] * cs, pt[1]);
          g.lineTo(pt[0], pt[1]);
          g.lineTo(pt[0], pt[1] + pt[3] * cs);
          g.stroke();
        });

        // Subtle ambient golden stars
        g.fillStyle = 'rgba(230, 190, 148, 0.25)';
        [[210, 260, 2.5], [970, 310, 2.2], [260, 1120, 2], [930, 1080, 2.5], [600, 345, 3]].forEach(function (st) {
          g.beginPath();
          g.arc(st[0], st[1], st[2], 0, Math.PI * 2);
          g.fill();
        });

        // Top colophon
        g.textAlign = 'center';
        g.fillStyle = accent;
        g.font = '500 22px "DM Sans", sans-serif';
        g.fillText('FOR NANDA  \u00B7  A LITTLE NOTE', 600, 220);

        // Symmetrical copperplate heart crest
        g.save();
        g.translate(600, 445);
        g.strokeStyle = accentBright;
        g.fillStyle = 'rgba(196, 126, 94, 0.16)';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(0, -18);
        g.bezierCurveTo(-18, -54, -80, -52, -80, -8);
        g.bezierCurveTo(-80, 28, -36, 50, 0, 76);
        g.bezierCurveTo(36, 50, 80, 28, 80, -8);
        g.bezierCurveTo(80, -52, 18, -54, 0, -18);
        g.closePath();
        g.fill();
        g.stroke();

        // Wings
        g.strokeStyle = 'rgba(212, 163, 115, 0.52)';
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(-250, 16);
        g.bezierCurveTo(-185, 16, -145, 14, -108, -2);
        g.moveTo(250, 16);
        g.bezierCurveTo(185, 16, 145, 14, 108, -2);
        g.stroke();
        g.restore();

        // Calligraphic headline (extra word spacing for sweeping script capitals)
        var scriptFont = window.getComputedStyle(scriptEl).fontFamily || '"Mrs Saint Delafield", cursive';
        g.fillStyle = '#F5EFE6';
        g.font = '400 132px ' + scriptFont;
        var spacedScript = String(item.script || 'I love you, Nanda.').replace(/\s+/g, '  ');
        var scriptLines = wrapCanvasLines(g, spacedScript, 920);
        var sy = scriptLines.length > 1 ? 690 : 735;
        scriptLines.forEach(function (ln, li) {
          g.fillText(ln.replace(/\s+/g, '  '), 600, sy + li * 138);
        });

        // Copperplate swash underline
        var swashY = sy + scriptLines.length * 138 - 44;
        g.strokeStyle = accent;
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(390, swashY);
        g.bezierCurveTo(510, swashY - 16, 690, swashY - 16, 810, swashY);
        g.stroke();

        // Italic subtitle
        g.fillStyle = 'rgba(245, 239, 230, 0.84)';
        g.font = 'italic 400 38px "Cormorant Garamond", Georgia, serif';
        var subLines = wrapCanvasLines(g, '\u201C' + (item.sub || '') + '\u201D', 820);
        var subStart = swashY + 86;
        subLines.forEach(function (ln, li) {
          g.fillText(ln, 600, subStart + li * 56);
        });

        // Bottom colophon
        g.strokeStyle = 'rgba(212, 163, 115, 0.28)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(460, 1265);
        g.lineTo(740, 1265);
        g.stroke();

        g.fillStyle = accent;
        g.font = '500 20px "DM Sans", sans-serif';
        g.fillText('A LITTLE NOTE FOR NANDA  \u00B7  ' + new Date().getFullYear(), 600, 1325);

        var link = document.createElement('a');
        link.download = 'a-little-note-for-nanda.png';
        link.href = c.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        if (downloadLabel) {
          if (downloadTimer) window.clearTimeout(downloadTimer);
          downloadLabel.textContent = 'Tersimpan \u2713';
          downloadTimer = window.setTimeout(function () {
            downloadLabel.textContent = 'Simpan Kartu';
            downloadTimer = null;
          }, 2200);
        }
        trackActivity('keepsake_download', item.script || 'I love you, Nanda.');
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', downloadKeepsakePng);
    }

    box.addEventListener('pointerenter', function () {
      isPaused = true;
      stopAutoCycle();
    });
    box.addEventListener('pointerleave', function () {
      isPaused = false;
      scheduleAutoCycle(6400);
    });
    box.addEventListener('focusin', function () {
      isPaused = true;
      stopAutoCycle();
    });
    box.addEventListener('focusout', function () {
      isPaused = false;
      scheduleAutoCycle(6400);
    });

    // Render initial note markup right away (chars stay ready for reveal)
    renderScriptChars(notes[0].script || 'I love you, Nanda.');
    updateDots();

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      hasEntered = true;
      stageEl.classList.add('is-writing');
      return;
    }

    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          inView = entry.isIntersecting;
          if (inView) {
            finaleCanvas.start();
            if (!hasEntered) {
              hasEntered = true;
              stageEl.classList.add('is-writing');
              pulseCrest();
              window.setTimeout(function () {
                bloomAtCrest(16);
              }, 420);
            }
            scheduleAutoCycle(6400);
          } else {
            finaleCanvas.stop();
            stopAutoCycle();
          }
        });
      },
      { threshold: 0.2 }
    );
    obs.observe(box);
  }

  /**
   * Floating Music Player Controller.
   */
  function initMusicPlayer() {
    var playerEl = document.getElementById('music-player');
    var toggleBtn = document.getElementById('music-toggle-btn');
    var rainBtn = document.getElementById('music-rain-btn');
    var volBtn = document.getElementById('music-vol-btn');
    var volBadge = document.getElementById('vol-badge');
    var nextBtn = document.getElementById('music-next-btn');
    var titleEl = document.getElementById('music-title');
    var subEl = document.getElementById('music-sub');

    if (typeof window.createNoteMusic !== 'function') {
      return { startAutoplay: function () {} };
    }

    var musicCfg = CONFIG.music || {};
    var engine = window.createNoteMusic(musicCfg);
    var volLabels = ['HI', 'MAX', 'LO'];
    var volTitles = ['Volume: Kuat', 'Volume: Maksimal', 'Volume: Lembut'];

    function syncUI(state) {
      if (playerEl) playerEl.classList.toggle('is-playing', Boolean(state.isPlaying));
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', state.isPlaying ? 'true' : 'false');
        toggleBtn.setAttribute('aria-label', state.isPlaying ? 'Jeda musik latar' : 'Putar musik latar');
      }
      if (rainBtn) {
        var rainOn = Boolean(state.rainEnabled);
        rainBtn.classList.toggle('is-active', rainOn);
        rainBtn.setAttribute('aria-pressed', rainOn ? 'true' : 'false');
        rainBtn.title = rainOn ? 'Suara hujan: Aktif' : 'Suara hujan pelan';
      }
      if (titleEl) titleEl.textContent = state.title || '';
      if (subEl) subEl.textContent = state.subtitle || '';
      if (nextBtn) nextBtn.hidden = !state.canSwitchTrack;
      if (volBadge) volBadge.textContent = volLabels[state.volumeLevel || 0] || 'HI';
      if (volBtn) volBtn.title = volTitles[state.volumeLevel || 0] || 'Volume: Kuat';
    }

    engine.onStateChange(syncUI);
    syncUI(engine.getState());

    if (toggleBtn) toggleBtn.addEventListener('click', function () { engine.toggle(); });
    if (rainBtn && typeof engine.toggleRain === 'function') {
      rainBtn.addEventListener('click', function () { engine.toggleRain(); });
    }
    if (volBtn && typeof engine.cycleVolume === 'function') {
      volBtn.addEventListener('click', function () { engine.cycleVolume(); });
    }
    if (nextBtn) nextBtn.addEventListener('click', function () { engine.nextTrack(); });

    return {
      startAutoplay: function () {
        if (musicCfg.autoplayOnOpen !== false) engine.play();
      }
    };
  }

  /**
   * Opening envelope transition sequence + replay capability.
   */
  function initOpening(openingCanvas, heroCanvas, musicCtrl, onOpened) {
    var opening = document.getElementById('opening');
    var envelope = document.getElementById('opening-envelope');
    var seal = document.getElementById('envelope-seal');
    var openBtn = document.getElementById('open-note-btn');
    var replayBtn = document.getElementById('replay-opening-btn');
    var heroTitle = document.getElementById('hero-title');

    if (!opening || !openBtn) {
      document.body.classList.remove('is-locked');
      document.body.classList.add('is-opened');
      heroCanvas.start();
      if (typeof onOpened === 'function') onOpened();
      return;
    }

    function playOpeningEntrance() {
      if (isReducedMotion()) {
        opening.classList.add('is-ready');
        return;
      }
      opening.classList.remove('is-ready');
      void opening.offsetWidth;
      window.requestAnimationFrame(function () {
        opening.classList.add('is-ready');
      });
    }

    openingCanvas.start();
    playOpeningEntrance();
    var triggered = false;
    var timers = [];

    function clearTimers() {
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
    }

    function finishOpening() {
      opening.hidden = true;
      openingCanvas.stop();
      heroCanvas.start();
      document.body.classList.remove('is-locked');
      document.body.classList.add('is-opened');

      if (heroTitle && typeof heroTitle.focus === 'function') {
        heroTitle.focus({ preventScroll: true });
      }
      if (typeof onOpened === 'function') onOpened();
    }

    openBtn.addEventListener('click', function () {
      if (triggered) return;
      triggered = true;
      openBtn.disabled = true;
      openBtn.style.transform = '';
      if (envelope) envelope.style.transform = '';

      if (musicCtrl && typeof musicCtrl.startAutoplay === 'function') {
        musicCtrl.startAutoplay();
      }
      trackActivity('opened_note', 'opening_envelope');

      if (isReducedMotion()) {
        opening.classList.add('is-exiting');
        timers.push(window.setTimeout(finishOpening, 300));
        return;
      }

      opening.classList.add('is-opening');

      timers.push(window.setTimeout(function () {
        if (seal) {
          var sr = seal.getBoundingClientRect();
          openingCanvas.burst(sr.left + sr.width / 2, sr.top + sr.height / 2);
        }
        if (envelope) envelope.classList.add('is-seal-gone');
      }, 120));

      timers.push(window.setTimeout(function () {
        if (envelope) envelope.classList.add('is-flap-open');
      }, 280));

      timers.push(window.setTimeout(function () {
        if (envelope) envelope.classList.add('is-flap-behind');
      }, 580));

      timers.push(window.setTimeout(function () {
        if (envelope) envelope.classList.add('is-letter-out');
      }, 820));

      timers.push(window.setTimeout(function () {
        opening.classList.add('is-exiting');
      }, 1480));

      timers.push(window.setTimeout(finishOpening, 2080));
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        clearTimers();
        triggered = false;
        openBtn.disabled = false;

        opening.classList.remove('is-opening', 'is-exiting');
        if (envelope) {
          envelope.style.transform = '';
          envelope.classList.remove('is-seal-gone', 'is-flap-open', 'is-flap-behind', 'is-letter-out');
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
        document.body.classList.remove('is-opened');
        document.body.classList.add('is-locked');
        opening.hidden = false;
        openingCanvas.start();
        playOpeningEntrance();
        openBtn.focus({ preventScroll: true });
      });
    }
  }

  /**
   * Fullscreen Editorial Menu Overlay.
   */
  function initMenu() {
    var toggleBtn = document.getElementById('menu-toggle');
    var closeBtn = document.getElementById('menu-close');
    var overlay = document.getElementById('nav-overlay');
    if (!toggleBtn || !overlay) return;

    var closeTimer = null;
    var isOpen = false;

    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
      overlay.hidden = false;
      document.body.classList.add('menu-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      window.requestAnimationFrame(function () {
        overlay.classList.add('is-open');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    }

    function closeMenu(returnFocus) {
      if (!isOpen) return;
      isOpen = false;
      overlay.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      toggleBtn.setAttribute('aria-expanded', 'false');

      var hideDelay = isReducedMotion() ? 0 : 340;
      closeTimer = window.setTimeout(function () {
        overlay.hidden = true;
        closeTimer = null;
      }, hideDelay);

      if (returnFocus) toggleBtn.focus({ preventScroll: true });
    }

    toggleBtn.addEventListener('click', function () {
      if (isOpen) closeMenu(true);
      else openMenu();
    });

    if (closeBtn) closeBtn.addEventListener('click', function () { closeMenu(true); });

    overlay.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var href = link.getAttribute('href');
        if (!href || href.charAt(0) !== '#') {
          closeMenu(false);
          return;
        }
        var target = document.querySelector(href);
        if (!target) {
          closeMenu(false);
          return;
        }
        event.preventDefault();
        closeMenu(false);
        target.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', href);
        }
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) closeMenu(true);
    });
  }

  /**
   * Scroll reveal IntersectionObserver.
   */
  function initReveals() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );

    items.forEach(function (el) { observer.observe(el); });
  }

  /**
   * Active chapter indicator, desktop dot rail & last-read section tracker.
   */
  function initSectionObserver() {
    var indicator = document.getElementById('section-indicator');
    var railDots = Array.prototype.slice.call(
      document.querySelectorAll('.rail-dot[data-rail-target]')
    );
    var sections = document.querySelectorAll('section[data-section-label]');
    if (!sections.length || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var label = entry.target.getAttribute('data-section-label');
            var id = entry.target.id;
            if (indicator && label) indicator.textContent = label;
            railDots.forEach(function (dot) {
              dot.classList.toggle('is-active', dot.getAttribute('data-rail-target') === id);
            });
            if (id && id !== 'home') {
              try {
                window.localStorage.setItem('nanda-note-last', id);
              } catch (_err) {
                /* ignore */
              }
            }
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    sections.forEach(function (sec) { observer.observe(sec); });
  }

  /**
   * Open When — 6 Interactive Envelopes & Modal Letter Reader.
   */
  function initOpenWhen() {
    var grid = document.getElementById('openwhen-grid');
    var progressEl = document.getElementById('openwhen-progress');
    var reader = document.getElementById('openwhen-reader');
    var backdrop = document.getElementById('ow-reader-backdrop');
    var paper = reader ? reader.querySelector('.ow-reader-paper') : null;
    var closeBtn = document.getElementById('ow-reader-close');
    var labelEl = document.getElementById('ow-reader-label');
    var titleEl = document.getElementById('ow-reader-title');
    var bodyEl = document.getElementById('ow-reader-body');
    var signEl = document.getElementById('ow-reader-sign');
    var countEl = document.getElementById('ow-reader-count');
    var nextBtn = document.getElementById('ow-reader-next');

    var items = Array.isArray(CONFIG.openWhen) ? CONFIG.openWhen : [];
    if (!grid || !items.length) return;

    var STORAGE_KEY = 'nanda-note-openwhen';
    var readSet = [];
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        parsed.forEach(function (n) {
          if (typeof n === 'number' && n >= 0 && n < items.length && readSet.indexOf(n) === -1) {
            readSet.push(n);
          }
        });
      }
    } catch (_err) {
      readSet = [];
    }

    var cards = [];
    var isOpen = false;
    var currentIdx = 0;
    var lastTrigger = null;
    var openTimer = null;
    var closeTimer = null;
    var turnTimer = null;

    function saveRead() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(readSet));
      } catch (_err) {
        /* ignore */
      }
    }

    function updateProgress() {
      if (!progressEl) return;
      var n = readSet.length;
      var total = items.length;
      if (n >= total) {
        progressEl.textContent = 'Semua surat sudah kamu buka. Makasih ya, Nanda.';
      } else {
        progressEl.textContent = n + ' dari ' + total + ' surat sudah dibuka';
      }
    }

    function syncCardState(i) {
      var card = cards[i];
      if (!card) return;
      var isRead = readSet.indexOf(i) !== -1;
      card.classList.toggle('is-read', isRead);
      var stateEl = card.querySelector('.ow-card-state');
      if (stateEl) {
        stateEl.textContent = isRead ? 'Sudah dibuka \u00B7 baca lagi' : 'Belum dibuka';
      }
    }

    function markRead(i) {
      if (readSet.indexOf(i) === -1) {
        readSet.push(i);
        saveRead();
      }
      syncCardState(i);
      updateProgress();
    }

    function fillReader(i) {
      var item = items[i];
      if (!item) return;
      if (labelEl) labelEl.textContent = 'Buka saat ' + (item.title || '');
      if (titleEl) titleEl.textContent = item.heading || '';
      if (bodyEl) {
        bodyEl.textContent = '';
        var paras = Array.isArray(item.body) ? item.body : [];
        paras.forEach(function (line, pIdx) {
          var p = document.createElement('p');
          p.style.setProperty('--p', String(pIdx));
          p.textContent = line;
          bodyEl.appendChild(p);
        });
      }
      if (signEl) signEl.textContent = item.sign || '';
      if (countEl) countEl.textContent = i + 1 + ' / ' + items.length;
      if (paper) paper.scrollTop = 0;
    }

    function openReader(i, opener) {
      if (!reader) return;
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
      currentIdx = i;
      lastTrigger = opener || cards[i] || null;
      fillReader(i);
      isOpen = true;
      reader.hidden = false;
      document.body.classList.add('menu-open');
      window.requestAnimationFrame(function () {
        reader.classList.add('is-open');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
      markRead(i);
      trackActivity('open_when', (items[i] && items[i].title) || ('envelope_' + (i + 1)));
    }

    function closeReader() {
      if (!reader || !isOpen) return;
      isOpen = false;
      if (openTimer) {
        window.clearTimeout(openTimer);
        openTimer = null;
      }
      if (turnTimer) {
        window.clearTimeout(turnTimer);
        turnTimer = null;
      }
      if (paper) paper.classList.remove('is-turning');
      reader.classList.remove('is-open');
      document.body.classList.remove('menu-open');

      var hideDelay = isReducedMotion() ? 0 : 340;
      closeTimer = window.setTimeout(function () {
        reader.hidden = true;
        cards.forEach(function (c) { c.classList.remove('is-opening'); });
        closeTimer = null;
      }, hideDelay);

      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus({ preventScroll: true });
      }
    }

    var frag = document.createDocumentFragment();
    items.forEach(function (item, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ow-card';
      btn.setAttribute('data-reveal', '');
      btn.style.setProperty('--i', String(idx));
      btn.setAttribute('aria-label', 'Buka surat: Buka saat ' + (item.title || ''));

      var env = document.createElement('span');
      env.className = 'ow-env';
      env.setAttribute('aria-hidden', 'true');

      var back = document.createElement('span');
      back.className = 'ow-env-back';
      var letter = document.createElement('span');
      letter.className = 'ow-env-letter';
      letter.appendChild(document.createElement('i'));
      letter.appendChild(document.createElement('i'));
      letter.appendChild(document.createElement('i'));
      var front = document.createElement('span');
      front.className = 'ow-env-front';
      var stamp = document.createElement('span');
      stamp.className = 'ow-env-stamp';
      stamp.textContent = String(idx + 1).padStart(2, '0');
      front.appendChild(stamp);
      var flap = document.createElement('span');
      flap.className = 'ow-env-flap';
      var seal = document.createElement('span');
      seal.className = 'ow-env-seal';
      seal.textContent = 'N';

      env.appendChild(back);
      env.appendChild(letter);
      env.appendChild(front);
      env.appendChild(flap);
      env.appendChild(seal);

      var meta = document.createElement('span');
      meta.className = 'ow-card-meta';

      var num = document.createElement('span');
      num.className = 'ow-card-num';
      num.textContent = 'No. ' + String(idx + 1).padStart(2, '0');

      var label = document.createElement('span');
      label.className = 'ow-card-label';
      label.textContent = 'Buka saat\u2026';

      var title = document.createElement('strong');
      title.className = 'ow-card-title';
      title.textContent = item.title || '';

      var state = document.createElement('span');
      state.className = 'ow-card-state';
      state.textContent = 'Belum dibuka';

      meta.appendChild(num);
      meta.appendChild(label);
      meta.appendChild(title);
      meta.appendChild(state);

      btn.appendChild(env);
      btn.appendChild(meta);

      btn.addEventListener('click', function () {
        if (isOpen || btn.classList.contains('is-opening')) return;
        if (isReducedMotion()) {
          openReader(idx, btn);
          return;
        }
        btn.classList.add('is-opening');
        openTimer = window.setTimeout(function () {
          openTimer = null;
          openReader(idx, btn);
        }, 680);
      });

      cards.push(btn);
      frag.appendChild(btn);
    });

    grid.textContent = '';
    grid.appendChild(frag);
    for (var i = 0; i < cards.length; i++) syncCardState(i);
    updateProgress();

    if (closeBtn) closeBtn.addEventListener('click', closeReader);
    if (backdrop) backdrop.addEventListener('click', closeReader);
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (!isOpen || turnTimer) return;
        var next = (currentIdx + 1) % items.length;
        if (isReducedMotion() || !paper) {
          currentIdx = next;
          fillReader(next);
          markRead(next);
          return;
        }
        paper.classList.add('is-turning');
        turnTimer = window.setTimeout(function () {
          currentIdx = next;
          fillReader(next);
          markRead(next);
          paper.classList.remove('is-turning');
          turnTimer = null;
        }, 220);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) closeReader();
    });
  }

  /**
   * Jeda Sejenak — 3-Round Guided Breathing Exercise.
   */
  function initBreathing() {
    var panel = document.getElementById('breathe-panel');
    var startBtn = document.getElementById('breathe-start');
    var roundEl = document.getElementById('breathe-round');
    var visual = document.getElementById('breathe-visual');
    var labelEl = document.getElementById('breathe-label');
    var countEl = document.getElementById('breathe-count');
    if (!panel || !startBtn || !visual) return;

    var phases = [
      { t: 'Tarik napas', ms: 4000, b: 1 },
      { t: 'Tahan', ms: 4000, b: 1 },
      { t: 'Hembuskan', ms: 6000, b: 0.55 }
    ];
    var totalRounds = 3;
    var defaultRoundText = '3 putaran \u00B7 \u00B1 45 detik';

    var running = false;
    var phaseTimer = null;
    var countInterval = null;

    function setBreath(b, ms) {
      visual.style.setProperty('--breath', String(b));
      visual.style.setProperty('--breath-ms', isReducedMotion() ? '0ms' : ms + 'ms');
    }

    function clearTimers() {
      if (phaseTimer) {
        window.clearTimeout(phaseTimer);
        phaseTimer = null;
      }
      if (countInterval) {
        window.clearInterval(countInterval);
        countInterval = null;
      }
    }

    function stop(completed) {
      clearTimers();
      running = false;
      panel.classList.remove('is-running');
      visual.classList.remove('is-running');
      startBtn.textContent = 'Mulai Jeda';
      startBtn.setAttribute('aria-pressed', 'false');
      setBreath(0.55, 1200);
      if (countEl) countEl.textContent = '';
      if (completed) {
        if (labelEl) labelEl.textContent = 'Selesai';
        if (roundEl) roundEl.textContent = 'Semoga sedikit lebih lega, Nanda.';
      } else {
        if (labelEl) labelEl.textContent = 'Siap';
        if (roundEl) roundEl.textContent = defaultRoundText;
      }
    }

    function runPhase(round, phaseIdx) {
      if (!running) return;
      clearTimers();
      var phase = phases[phaseIdx];
      if (!phase) return;

      if (labelEl) labelEl.textContent = phase.t;
      if (roundEl) roundEl.textContent = 'Putaran ' + round + ' dari ' + totalRounds;
      setBreath(phase.b, phase.ms);

      var secs = Math.round(phase.ms / 1000);
      if (countEl) countEl.textContent = String(secs);
      countInterval = window.setInterval(function () {
        secs -= 1;
        if (secs > 0 && countEl) countEl.textContent = String(secs);
      }, 1000);

      phaseTimer = window.setTimeout(function () {
        if (phaseIdx + 1 < phases.length) {
          runPhase(round, phaseIdx + 1);
        } else if (round < totalRounds) {
          runPhase(round + 1, 0);
        } else {
          stop(true);
        }
      }, phase.ms);
    }

    function start() {
      running = true;
      panel.classList.add('is-running');
      visual.classList.add('is-running');
      startBtn.textContent = 'Berhenti';
      startBtn.setAttribute('aria-pressed', 'true');
      runPhase(1, 0);
    }

    startBtn.addEventListener('click', function () {
      if (running) stop(false);
      else start();
    });

    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting && running) stop(false);
          });
        },
        { threshold: 0 }
      );
      obs.observe(panel);
    }
  }

  /**
   * Surat Balasan — Auto-saving Draft, Fold & Seal Animation, WhatsApp / Copy.
   */
  function initReply() {
    var form = document.getElementById('reply-form');
    var textarea = document.getElementById('reply-text');
    var countEl = document.getElementById('reply-count');
    var savedEl = document.getElementById('reply-saved');
    var sealed = document.getElementById('reply-sealed');
    var waLink = document.getElementById('reply-wa');
    var copyBtn = document.getElementById('reply-copy');
    var editBtn = document.getElementById('reply-edit');
    if (!form || !textarea || !sealed) return;

    var STORAGE_KEY = 'nanda-note-reply';
    var saveDebounce = null;
    var savedFadeTimer = null;
    var foldTimer = null;
    var copyResetTimer = null;

    function updateCount() {
      if (countEl) countEl.textContent = textarea.value.length + ' / 1200';
    }

    try {
      var draft = window.localStorage.getItem(STORAGE_KEY);
      if (draft) textarea.value = draft;
    } catch (_err) {
      /* ignore */
    }
    updateCount();

    textarea.addEventListener('input', function () {
      updateCount();
      form.classList.remove('is-empty');
      if (saveDebounce) window.clearTimeout(saveDebounce);
      saveDebounce = window.setTimeout(function () {
        saveDebounce = null;
        try {
          window.localStorage.setItem(STORAGE_KEY, textarea.value);
        } catch (_err) {
          /* ignore */
        }
        if (savedEl) {
          savedEl.classList.add('is-shown');
          if (savedFadeTimer) window.clearTimeout(savedFadeTimer);
          savedFadeTimer = window.setTimeout(function () {
            savedEl.classList.remove('is-shown');
            savedFadeTimer = null;
          }, 1600);
        }
      }, 450);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = (textarea.value || '').trim();
      if (!text) {
        form.classList.remove('is-empty');
        void form.offsetWidth;
        form.classList.add('is-empty');
        textarea.focus();
        return;
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, textarea.value);
      } catch (_err) {
        /* ignore */
      }

      var replyCfg = CONFIG.reply || {};
      var digits = String(replyCfg.whatsappNumber || '').replace(/\D/g, '');
      var intro = replyCfg.intro || 'Balasan untuk "A Little Note":';
      if (waLink) {
        waLink.href =
          'https://wa.me/' + digits + '?text=' + encodeURIComponent(intro + '\n\n' + text);
      }

      var sealedTextEl = sealed.querySelector('.reply-sealed-text');
      if (sealedTextEl) {
        sealedTextEl.textContent = 'Balasanmu sudah disegel. Tinggal dikirim, ya.';
      }
      sendBackendJson('/api/replies', {
        message: text,
        mode: getCurrentSiteMode()
      }).then(function (result) {
        if (result && result.ok && sealedTextEl) {
          sealedTextEl.textContent =
            'Balasanmu sudah tersimpan & disegel. Kamu juga bisa kirim lewat WhatsApp kalau mau, ya.';
        }
      });

      if (foldTimer) {
        window.clearTimeout(foldTimer);
        foldTimer = null;
      }

      if (isReducedMotion()) {
        form.hidden = true;
        sealed.hidden = false;
        sealed.classList.add('is-shown');
        return;
      }

      form.classList.add('is-folding');
      foldTimer = window.setTimeout(function () {
        foldTimer = null;
        form.hidden = true;
        sealed.hidden = false;
        window.requestAnimationFrame(function () {
          sealed.classList.add('is-shown');
        });
      }, 900);
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = (textarea.value || '').trim();
        if (!text) return;

        function markCopied() {
          copyBtn.textContent = 'Tersalin \u2713';
          if (copyResetTimer) window.clearTimeout(copyResetTimer);
          copyResetTimer = window.setTimeout(function () {
            copyBtn.textContent = 'Salin Teks';
            copyResetTimer = null;
          }, 2000);
        }

        function fallbackCopy() {
          var tmp = document.createElement('textarea');
          tmp.value = text;
          tmp.setAttribute('readonly', '');
          tmp.style.position = 'fixed';
          tmp.style.opacity = '0';
          document.body.appendChild(tmp);
          tmp.select();
          try {
            document.execCommand('copy');
          } catch (_err) {
            /* ignore */
          }
          document.body.removeChild(tmp);
          markCopied();
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(markCopied, fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }

    if (editBtn) {
      editBtn.addEventListener('click', function () {
        if (foldTimer) {
          window.clearTimeout(foldTimer);
          foldTimer = null;
        }
        sealed.classList.remove('is-shown');
        sealed.hidden = true;
        form.classList.remove('is-folding', 'is-empty');
        form.hidden = false;
        textarea.focus();
      });
    }
  }

  /**
   * Resume Reading Toast when returning to a saved section.
   */
  function initResume(savedId) {
    var toast = document.getElementById('resume-toast');
    var labelEl = document.getElementById('resume-label');
    var goBtn = document.getElementById('resume-go');
    var dismissBtn = document.getElementById('resume-dismiss');

    var offered = false;
    var autoTimer = null;
    var hideTimer = null;
    var target = savedId && savedId !== 'home' ? document.getElementById(savedId) : null;

    function hide() {
      if (!toast) return;
      if (autoTimer) {
        window.clearTimeout(autoTimer);
        autoTimer = null;
      }
      toast.classList.remove('is-shown');
      var delay = isReducedMotion() ? 0 : 380;
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () {
        toast.hidden = true;
        hideTimer = null;
      }, delay);
    }

    if (goBtn) {
      goBtn.addEventListener('click', function () {
        hide();
        if (target) {
          target.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        }
      });
    }

    if (dismissBtn) {
      dismissBtn.addEventListener('click', function () {
        hide();
        try {
          window.localStorage.removeItem('nanda-note-last');
        } catch (_err) {
          /* ignore */
        }
      });
    }

    return {
      offer: function () {
        if (offered || !toast || !target) return;
        offered = true;
        var lbl = target.getAttribute('data-section-label') || savedId;
        if (labelEl) labelEl.textContent = lbl;
        toast.hidden = false;
        window.requestAnimationFrame(function () {
          toast.classList.add('is-shown');
        });
        autoTimer = window.setTimeout(hide, 9000);
      }
    };
  }

  /**
   * Unified rAF scroll engine.
   */
  function initScrollEngine(scrubWords, heroCanvas) {
    var progressFill = document.getElementById('progress-fill');
    var topbar = document.getElementById('topbar');
    var chapterRail = document.getElementById('chapter-rail');
    var musicPlayer = document.getElementById('music-player');
    var backToTop = document.getElementById('back-to-top');
    var ringProgress = document.getElementById('ring-progress');
    var heroSection = document.getElementById('home');
    var apologyLetter = document.getElementById('apology-letter');
    var apologyInkFill = document.getElementById('apology-ink-fill');
    var superpowerCard = document.getElementById('superpower-card');

    var themedSections = Array.prototype.slice.call(
      document.querySelectorAll('main [data-theme], footer[data-theme]')
    );
    var parallaxNodes = Array.prototype.slice.call(
      document.querySelectorAll('[data-parallax]')
    );
    var quoteCards = Array.prototype.slice.call(
      document.querySelectorAll('.quote-card[data-quote-col]')
    );
    var parallaxImages = Array.prototype.slice.call(
      document.querySelectorAll('img[data-img-parallax], .photo-gallery-grid .photo-frame img')
    );
    var wishesParas = Array.prototype.slice.call(
      document.querySelectorAll('.wishes-prose p')
    );

    var ringCircumference = 2 * Math.PI * 21;
    if (ringProgress) {
      ringProgress.style.strokeDasharray = ringCircumference.toFixed(2);
      ringProgress.style.strokeDashoffset = ringCircumference.toFixed(2);
    }

    var maxLitCount = 0;
    var ticking = false;

    function themeAtY(yPos) {
      for (var i = 0; i < themedSections.length; i++) {
        var rect = themedSections[i].getBoundingClientRect();
        if (rect.top <= yPos && rect.bottom > yPos) {
          return themedSections[i].getAttribute('data-theme') || 'dark';
        }
      }
      return 'dark';
    }

    function update() {
      ticking = false;
      var scrollTop =
        window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      var vh = window.innerHeight || 800;
      var maxScroll = document.documentElement.scrollHeight - vh;
      var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

      if (progressFill) progressFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      if (ringProgress) ringProgress.style.strokeDashoffset = (ringCircumference * (1 - ratio)).toFixed(2);

      if (topbar) {
        topbar.classList.toggle('is-scrolled', scrollTop > 24);
        var topTheme = themeAtY(72);
        if (topbar.getAttribute('data-theme') !== topTheme) topbar.setAttribute('data-theme', topTheme);
      }

      if (chapterRail) {
        var midTheme = themeAtY(vh * 0.5);
        if (chapterRail.getAttribute('data-theme') !== midTheme) chapterRail.setAttribute('data-theme', midTheme);
      }

      if (musicPlayer) {
        var botTheme = themeAtY(vh - 48);
        if (musicPlayer.getAttribute('data-theme') !== botTheme) musicPlayer.setAttribute('data-theme', botTheme);
      }

      if (backToTop) backToTop.classList.toggle('is-visible', scrollTop > 600);

      if (heroSection && document.body.classList.contains('is-opened')) {
        var heroRect = heroSection.getBoundingClientRect();
        if (heroRect.bottom > -80) heroCanvas.start();
        else heroCanvas.stop();
      }

      if (apologyLetter && apologyInkFill) {
        var apRect = apologyLetter.getBoundingClientRect();
        var apProg = (vh * 0.68 - apRect.top) / Math.max(1, apRect.height * 0.72);
        var apClamped = Math.min(1, Math.max(0, apProg));
        apologyInkFill.style.transform = 'scaleY(' + apClamped.toFixed(4) + ')';
      }

      if (scrubWords && scrubWords.length && superpowerCard && !isReducedMotion()) {
        var spRect = superpowerCard.getBoundingClientRect();
        var spProgress = (vh * 0.92 - spRect.top) / (vh * 0.52);
        var clamped = Math.min(1, Math.max(0, spProgress));
        var litCount = Math.ceil(clamped * scrubWords.length);
        if (litCount > maxLitCount) maxLitCount = litCount;
        for (var w = 0; w < scrubWords.length; w++) {
          scrubWords[w].classList.toggle('is-lit', w < maxLitCount);
        }
      }

      if (!isReducedMotion() && scrollTop < vh * 1.4) {
        for (var p = 0; p < parallaxNodes.length; p++) {
          var node = parallaxNodes[p];
          var hasDepth = node.hasAttribute('data-hero-depth');
          if (scrollTop <= 1) {
            if (hasDepth) node.style.setProperty('--sy', '0px');
            else if (node.style.transform) node.style.transform = '';
            continue;
          }
          var speed = parseFloat(node.getAttribute('data-parallax')) || 0;
          var dy = scrollTop * speed;
          if (hasDepth) {
            node.style.setProperty('--sy', dy.toFixed(1) + 'px');
          } else if (node.classList.contains('hero-monogram-bg')) {
            node.style.transform = 'translate(-50%, calc(-52% + ' + dy.toFixed(1) + 'px))';
          } else {
            node.style.transform = 'translate3d(0, ' + dy.toFixed(1) + 'px, 0)';
          }
        }
      }

      if (!isReducedMotion() && parallaxImages.length) {
        for (var im = 0; im < parallaxImages.length; im++) {
          var img = parallaxImages[im];
          var frame = img.parentElement;
          if (!frame) continue;
          var fr = frame.getBoundingClientRect();
          if (fr.top < vh && fr.bottom > 0) {
            var isWide = img.hasAttribute('data-img-parallax');
            var frac = (fr.top + fr.height * 0.5 - vh * 0.5) / vh;
            var limit = isWide ? 22 : 14;
            var mult = isWide ? -26 : -18;
            var shiftY = Math.max(-limit, Math.min(limit, frac * mult));
            img.style.setProperty('--img-py', shiftY.toFixed(1) + 'px');
          }
        }
      }

      if (wishesParas.length) {
        for (var wp = 0; wp < wishesParas.length; wp++) {
          var wr = wishesParas[wp].getBoundingClientRect();
          var inFocus = wr.top < vh * 0.72 && wr.bottom > vh * 0.24;
          wishesParas[wp].classList.toggle('is-in-focus', inFocus);
        }
      }

      if (!isReducedMotion() && window.innerWidth >= 960 && quoteCards.length) {
        var kg = document.getElementById('keep-going');
        if (kg) {
          var kgRect = kg.getBoundingClientRect();
          if (kgRect.top < vh && kgRect.bottom > 0) {
            var centerDelta = (kgRect.top + kgRect.height * 0.5 - vh * 0.5) / vh;
            for (var q = 0; q < quoteCards.length; q++) {
              var col = quoteCards[q].getAttribute('data-quote-col');
              var shift = col === '0' ? centerDelta * -14 : centerDelta * 14;
              if (quoteCards[q].classList.contains('is-visible')) {
                quoteCards[q].style.setProperty('--qy', shift.toFixed(1) + 'px');
              }
            }
          }
        }
      } else if (quoteCards.length) {
        for (var r = 0; r < quoteCards.length; r++) {
          quoteCards[r].style.setProperty('--qy', '0px');
        }
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' });
      });
    }

    update();
    return update;
  }

  function initYear() {
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /**
   * 3D Tactile Letterpress Flip Cards inside Keep Going (#keep-going).
   */
  function initFlipCheerCards() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.flip-cheer-card'));
    if (!cards.length) return;

    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        var flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      });

      if (hasFinePointer() && !isReducedMotion()) {
        card.addEventListener('pointermove', function (e) {
          var rect = card.getBoundingClientRect();
          var rx = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * -7;
          var ry = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 7;
          card.style.setProperty('--tilt-x', rx.toFixed(2) + 'deg');
          card.style.setProperty('--tilt-y', ry.toFixed(2) + 'deg');
        });
        card.addEventListener('pointerleave', function () {
          card.style.setProperty('--tilt-x', '0deg');
          card.style.setProperty('--tilt-y', '0deg');
        });
      }
    });
  }

  /**
   * Tactile antique-brass ink ripple wave on primary keepsake buttons.
   */
  function initButtonInkRipples() {
    if (isReducedMotion()) return;
    var selector = '.btn-open, .btn-boost, .btn-breathe, .btn-reply, .btn-replay, .btn-finale-heart, .btn-finale-next';
    var buttons = document.querySelectorAll(selector);
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('pointerdown', function (e) {
        var rect = btn.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height) * 1.45;
        var ripple = document.createElement('span');
        ripple.className = 'ink-ripple';
        ripple.setAttribute('aria-hidden', 'true');
        ripple.style.width = size.toFixed(0) + 'px';
        ripple.style.height = size.toFixed(0) + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2).toFixed(0) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2).toFixed(0) + 'px';
        btn.appendChild(ripple);
        window.setTimeout(function () {
          if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
        }, 640);
      });
    });
  }

  /**
   * Auto-Read Story Mode — Gentle cinematic auto-scroll with instant user override.
   */
  function initStoryMode() {
    var btn = document.getElementById('story-mode-btn');
    var labelEl = document.getElementById('story-btn-label');
    if (!btn) return;

    var running = false;
    var rafId = null;
    var lastTime = 0;
    var speedPxPerSec = 44;

    function stop() {
      if (!running) return;
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
      if (labelEl) labelEl.textContent = 'Cerita';
    }

    function step(now) {
      if (!running) return;
      if (!lastTime) lastTime = now;
      var dt = Math.min(0.06, (now - lastTime) / 1000);
      lastTime = now;

      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var curY = window.scrollY || window.pageYOffset || 0;
      if (curY >= maxScroll - 2 || document.body.classList.contains('menu-open')) {
        stop();
        return;
      }
      window.scrollTo({ top: curY + speedPxPerSec * dt, behavior: 'instant' });
      rafId = window.requestAnimationFrame(step);
    }

    function start() {
      if (isReducedMotion()) return;
      if (!document.body.classList.contains('is-opened')) return;
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if ((window.scrollY || 0) >= maxScroll - 8) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      running = true;
      lastTime = 0;
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      if (labelEl) labelEl.textContent = 'Jeda';
      rafId = window.requestAnimationFrame(step);
    }

    btn.addEventListener('click', function () {
      if (running) stop();
      else start();
    });

    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', function (e) {
      if (running && !btn.contains(e.target)) stop();
    }, { passive: true });
    window.addEventListener('keydown', function (e) {
      if (!running) return;
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' ', 'Escape'].indexOf(e.key) !== -1) {
        stop();
      }
    });
  }

  /**
   * Kartu Gosok Foil Emas — Interactive Scratch-to-Reveal Secret Note.
   */
  function initScratchCard() {
    var card = document.getElementById('scratch-card');
    var canvas = document.getElementById('scratch-canvas');
    var kickerEl = document.getElementById('scratch-kicker');
    var titleEl = document.getElementById('scratch-title');
    var bodyEl = document.getElementById('scratch-body');
    var hintEl = document.getElementById('scratch-hint');
    var revealBtn = document.getElementById('scratch-reveal-btn');
    var resetBtn = document.getElementById('scratch-reset-btn');
    if (!card || !canvas) return;

    var secret = CONFIG.scratchSecret || {};
    if (kickerEl && secret.kicker) kickerEl.textContent = secret.kicker;
    if (titleEl && secret.title) titleEl.textContent = secret.title;
    if (bodyEl && secret.body) bodyEl.textContent = secret.body;

    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var dpr = 1;
    var revealed = false;
    var loggedOnce = false;
    var drawing = false;
    var lastPt = null;
    var lastCheck = 0;

    function paintFoil() {
      var rect = card.getBoundingClientRect();
      width = Math.max(240, Math.round(rect.width || 480));
      height = Math.max(190, Math.round(rect.height || 230));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      // Brushed antique-gold metallic foil gradient
      var grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#D4A876');
      grad.addColorStop(0.28, '#E6C296');
      grad.addColorStop(0.55, '#B78452');
      grad.addColorStop(0.8, '#DFB788');
      grad.addColorStop(1, '#A97546');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle brushed metallic grain lines
      ctx.strokeStyle = 'rgba(255, 245, 232, 0.14)';
      ctx.lineWidth = 1;
      for (var y = 3; y < height; y += 5) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y + (y % 2 === 0 ? 1 : -1));
        ctx.stroke();
      }

      // Embossed hairline frame
      ctx.strokeStyle = 'rgba(72, 42, 20, 0.34)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(12, 12, width - 24, height - 24);

      // Embossed monogram seal + prompt
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(54, 31, 16, 0.72)';
      ctx.font = 'italic 500 38px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('N', width * 0.5, height * 0.42);

      ctx.strokeStyle = 'rgba(54, 31, 16, 0.36)';
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.42, 27, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '500 11px "DM Sans", sans-serif';
      ctx.fillStyle = 'rgba(43, 25, 13, 0.8)';
      ctx.fillText('GOSOK PELAN DI SINI', width * 0.5, height * 0.72);
    }

    function finishReveal() {
      if (revealed) return;
      revealed = true;
      drawing = false;
      card.classList.add('is-revealed');
      if (hintEl) hintEl.textContent = 'Pesan rahasia terbuka untuk Nanda.';
      if (revealBtn) revealBtn.hidden = true;
      if (resetBtn) resetBtn.hidden = false;
      if (!loggedOnce) {
        loggedOnce = true;
        trackActivity('scratch_reveal', 'gold_foil_card');
      }
    }

    function resetFoil() {
      revealed = false;
      card.classList.remove('is-revealed');
      paintFoil();
      if (hintEl) hintEl.textContent = 'Geser jari atau kursor di atas foil emas';
      if (revealBtn) revealBtn.hidden = false;
      if (resetBtn) resetBtn.hidden = true;
    }

    function checkProgress() {
      var now = Date.now();
      if (now - lastCheck < 140) return;
      lastCheck = now;
      try {
        var imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        var cleared = 0;
        var total = 0;
        for (var i = 3; i < imgData.length; i += 64) {
          total += 1;
          if (imgData[i] < 40) cleared += 1;
        }
        if (total > 0 && cleared / total >= 0.4) {
          finishReveal();
        }
      } catch (_err) {
        /* ignore */
      }
    }

    function getLocalPoint(e) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    function scratchTo(pt) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 44;
      ctx.beginPath();
      if (lastPt) {
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      } else {
        ctx.arc(pt.x, pt.y, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPt = pt;
      checkProgress();
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (revealed) return;
      drawing = true;
      lastPt = null;
      if (typeof canvas.setPointerCapture === 'function') {
        try { canvas.setPointerCapture(e.pointerId); } catch (_err) {}
      }
      scratchTo(getLocalPoint(e));
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!drawing || revealed) return;
      scratchTo(getLocalPoint(e));
    });

    function endScratch() {
      drawing = false;
      lastPt = null;
    }

    canvas.addEventListener('pointerup', endScratch);
    canvas.addEventListener('pointercancel', endScratch);

    if (revealBtn) revealBtn.addEventListener('click', finishReveal);
    if (resetBtn) resetBtn.addEventListener('click', resetFoil);

    if (isReducedMotion()) {
      finishReveal();
    } else {
      paintFoil();
      window.addEventListener('resize', function () {
        if (!revealed) paintFoil();
      }, { passive: true });
    }
  }

  /**
   * Langit Bintang Harapan — Interactive Constellation Wishes Canvas.
   */
  function initConstellationWishes() {
    var box = document.getElementById('constellation-box');
    var canvas = document.getElementById('constellation-canvas');
    var countEl = document.getElementById('constellation-count');
    var wishEl = document.getElementById('constellation-wish');
    var addBtn = document.getElementById('constellation-add-btn');
    var resetBtn = document.getElementById('constellation-reset-btn');
    if (!box || !canvas) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var wishes = Array.isArray(CONFIG.constellationWishes) && CONFIG.constellationWishes.length
      ? CONFIG.constellationWishes
      : ['Semoga semua doa baik selalu menyertai langkahmu, Nanda.'];

    var defaultPositions = [
      [0.14, 0.62], [0.24, 0.34], [0.35, 0.56], [0.45, 0.28], [0.54, 0.52],
      [0.64, 0.32], [0.73, 0.64], [0.81, 0.36], [0.88, 0.58], [0.50, 0.18]
    ];

    var width = 0;
    var height = 0;
    var active = false;
    var rafId = null;
    var bgStars = [];
    var litStars = [];
    var ripples = [];
    var loggedStart = false;
    var loggedComplete = false;

    function initBgStars() {
      bgStars = [];
      for (var i = 0; i < 42; i++) {
        bgStars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.6 + Math.random() * 1.15,
          phase: Math.random() * Math.PI * 2,
          speed: 0.001 + Math.random() * 0.002
        });
      }
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var newW = Math.max(260, Math.round(rect.width || 600));
      var newH = Math.max(220, Math.round(rect.height || 290));
      if (newW === width && newH === height && bgStars.length) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = newW;
      height = newH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initBgStars();
    }

    function updateCaption(text) {
      if (countEl) countEl.textContent = litStars.length + ' / ' + wishes.length + ' bintang';
      if (resetBtn) resetBtn.hidden = litStars.length === 0;
      if (addBtn) {
        addBtn.disabled = litStars.length >= wishes.length;
      }
      if (!wishEl) return;
      wishEl.classList.add('is-changing');
      window.setTimeout(function () {
        wishEl.textContent = text;
        wishEl.classList.remove('is-changing');
      }, 150);
    }

    function addStar(nx, ny) {
      if (litStars.length >= wishes.length) {
        ripples.push({ x: nx * width, y: ny * height, r: 4, maxR: 36, alpha: 0.75 });
        return;
      }
      var idx = litStars.length;
      litStars.push({
        nx: Math.max(0.06, Math.min(0.94, nx)),
        ny: Math.max(0.12, Math.min(0.88, ny)),
        born: performance.now()
      });
      ripples.push({ x: nx * width, y: ny * height, r: 4, maxR: 44, alpha: 0.9 });
      updateCaption('\u201C' + wishes[idx] + '\u201D');

      if (!loggedStart) {
        loggedStart = true;
        trackActivity('star_wish', 'first_star');
      } else if (litStars.length === wishes.length && !loggedComplete) {
        loggedComplete = true;
        trackActivity('star_wish', 'all_10_stars');
      }
      if (!active) drawFrame(performance.now());
    }

    function drawFourPointStar(x, y, outerR, alpha) {
      var innerR = outerR * 0.34;
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var r = i % 2 === 0 ? outerR : innerR;
        var a = (i * Math.PI) / 4 - Math.PI / 2;
        var px = Math.cos(a) * r;
        var py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(242, 206, 162, ' + alpha.toFixed(3) + ')';
      ctx.fill();
      ctx.restore();
    }

    function drawFrame(time) {
      ctx.clearRect(0, 0, width, height);

      // Ambient twilight background stars
      for (var i = 0; i < bgStars.length; i++) {
        var s = bgStars[i];
        var tw = isReducedMotion() ? 0.5 : 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 239, 230, ' + (tw * 0.45).toFixed(3) + ')';
        ctx.fill();
      }

      // Constellation connecting hairlines
      if (litStars.length > 1) {
        ctx.strokeStyle = 'rgba(212, 163, 115, 0.44)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (var j = 0; j < litStars.length; j++) {
          var sx = litStars[j].nx * width;
          var sy = litStars[j].ny * height;
          if (j === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // Ripples
      for (var r = ripples.length - 1; r >= 0; r--) {
        var rp = ripples[r];
        rp.r += 1.25;
        rp.alpha -= 0.025;
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(230, 190, 148, ' + rp.alpha.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Lit wish stars
      for (var k = 0; k < litStars.length; k++) {
        var st = litStars[k];
        var lx = st.nx * width;
        var ly = st.ny * height;
        var age = Math.max(0.05, Math.min(1, (time - st.born) / 480));
        var pulse = isReducedMotion() ? 1 : 0.9 + 0.14 * Math.sin(time * 0.003 + k);

        var glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 20 * age);
        glow.addColorStop(0, 'rgba(230, 190, 148, 0.46)');
        glow.addColorStop(1, 'rgba(230, 190, 148, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly, 20 * age, 0, Math.PI * 2);
        ctx.fill();

        drawFourPointStar(lx, ly, 8.2 * age * pulse, 0.95);
      }
    }

    function tick(time) {
      if (!active) return;
      drawFrame(time);
      rafId = window.requestAnimationFrame(tick);
    }

    canvas.addEventListener('click', function (e) {
      var rect = canvas.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / (rect.width || 1);
      var ny = (e.clientY - rect.top) / (rect.height || 1);
      addStar(nx, ny);
    });

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var pos = defaultPositions[litStars.length % defaultPositions.length];
        addStar(pos[0], pos[1]);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        litStars = [];
        ripples = [];
        updateCaption('Sentuh titik mana saja di langit malam ini untuk menyalakan bintang pertama, Nanda.');
        if (!active) drawFrame(performance.now());
      });
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    drawFrame(performance.now());

    if (!isReducedMotion() && 'IntersectionObserver' in window) {
      var obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              if (!active) {
                active = true;
                resize();
                rafId = window.requestAnimationFrame(tick);
              }
            } else {
              active = false;
              if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
              }
            }
          });
        },
        { threshold: 0.08 }
      );
      obs.observe(box);
    }
  }

  function init() {
    renderStaticIcons();
    initGreeting();
    initHeroTitleChars();
    initSplitHeadings();
    var scrubWords = initScrubbedStatement();
    initApologyTabs();
    initGratitudeDeck();
    renderPersonality();
    renderTalents();
    renderSuperpowers();
    renderQuotes();
    initOpenWhen();
    initEncouragementBooster();
    initFlipCheerCards();
    initButtonInkRipples();
    initStoryMode();
    initScratchCard();
    initConstellationWishes();
    initLightbox();
    initBreathing();
    initReply();
    initYear();
    initModeSwitcher();
    initMenu();

    var savedSection = '';
    try {
      savedSection = window.localStorage.getItem('nanda-note-last') || '';
    } catch (_err) {
      /* ignore */
    }

    initReveals();
    initSectionObserver();
    initPhysicalHover();
    var resume = initResume(savedSection);

    var musicCtrl = initMusicPlayer();
    var openingCanvas = createAmbientCanvas('opening-canvas', 'dark');
    var heroCanvas = createAmbientCanvas('hero-canvas', 'dark');
    var wishesPetalsCanvas = createPetalsCanvas('wishes-petals', { darkBase: false });
    var finalCanvas = createAmbientCanvas('final-canvas', 'dark');
    var finaleCanvas = createFinaleCanvas('finale-canvas');

    initFinalSeal(finalCanvas);
    initFinaleKeepsake(finaleCanvas);
    observeSectionCanvas('wishes', wishesPetalsCanvas);
    observeSectionCanvas('final', finalCanvas);
    initLivingBackgrounds();

    var refreshScroll = initScrollEngine(scrubWords, heroCanvas);
    initOpening(openingCanvas, heroCanvas, musicCtrl, function () {
      refreshScroll();
      resume.offer();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
