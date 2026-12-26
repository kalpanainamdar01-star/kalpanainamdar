/* Kalpana Inamdar — site behaviour
   (scroll reveal, counters, countdown, navbar, form, lightbox, translation) */
(function () {
  'use strict';

  /* ---------- Navbar: shrink on scroll ---------- */
  var nav = document.getElementById('mainNav');
  var backToTop = document.getElementById('backToTop');

  /* Scrollspy: highlight the nav link of the section in view */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#mainNav .nav-link[href^="#"]'));
  var spySections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  function updateSpy(y) {
    var current = spySections[0];
    spySections.forEach(function (section) {
      if (y >= section.offsetTop - 160) current = section;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', current && link.getAttribute('href') === '#' + current.id);
    });
  }

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (backToTop) backToTop.classList.toggle('visible', y > 600);
    updateSpy(y);
    updateProgress(y);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Collapse mobile menu after tapping a link */
  document.querySelectorAll('#navMenu .nav-link, #navMenu .btn').forEach(function (link) {
    link.addEventListener('click', function () {
      var menu = document.getElementById('navMenu');
      if (menu && menu.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });

  /* ---------- Scroll progress bar ---------- */
  var progressBar = document.createElement('div');
  progressBar.id = 'scrollProgress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);

  function updateProgress(y) {
    if (!progressBar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
  }
  updateProgress(window.scrollY || 0);

  /* ---------- Auto-apply staggered reveals site-wide ---------- */
  document.querySelectorAll('.site-footer .row > [class*="col-"]').forEach(function (col, i) {
    if (!col.hasAttribute('data-animate')) {
      col.setAttribute('data-animate', 'fade-up');
      if (i > 0) col.setAttribute('data-delay', String(Math.min(i, 3)));
    }
  });
  var footerBar = document.querySelector('.footer-bottom-bar .container');
  if (footerBar && !footerBar.hasAttribute('data-animate')) {
    footerBar.setAttribute('data-animate', 'fade-up');
  }
  [
    { sel: '.check-list li', anim: 'fade-right' },
    { sel: '.contact-list li', anim: 'fade-up' }
  ].forEach(function (group) {
    document.querySelectorAll(group.sel).forEach(function (el, i) {
      if (!el.hasAttribute('data-animate')) {
        el.setAttribute('data-animate', group.anim);
        el.setAttribute('data-delay', String(i % 4));
      }
    });
  });

  /* ---------- Scroll-reveal ---------- */
  var revealEls = document.querySelectorAll('[data-animate]');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); /* ease-out cubic */
      el.textContent = Math.round(eased * target).toLocaleString('en-IN');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* ---------- Countdown (optional, if a deadline element is present) ---------- */
  var countdown = document.getElementById('countdown');
  if (countdown) {
    var deadline = new Date(countdown.getAttribute('data-deadline')).getTime();
    var daysEl = document.getElementById('cd-days');
    var hoursEl = document.getElementById('cd-hours');
    var minsEl = document.getElementById('cd-mins');
    var secsEl = document.getElementById('cd-secs');

    var pad = function (n) { return String(n).padStart(2, '0'); };

    var tick = function () {
      var diff = deadline - Date.now();
      if (diff <= 0) {
        daysEl.textContent = '00'; hoursEl.textContent = '00';
        minsEl.textContent = '00'; secsEl.textContent = '00';
        clearInterval(timer);
        return;
      }
      daysEl.textContent = pad(Math.floor(diff / 864e5));
      hoursEl.textContent = pad(Math.floor(diff / 36e5) % 24);
      minsEl.textContent = pad(Math.floor(diff / 6e4) % 60);
      secsEl.textContent = pad(Math.floor(diff / 1e3) % 60);
    };
    var timer = setInterval(tick, 1000);
    tick();
  }

  /* ---------- Supporter form ---------- */
  var form = document.getElementById('supportForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();

      /* honeypot filled -> silently drop (bot) */
      var hp = form.querySelector('#website');
      if (hp && hp.value !== '') return;

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        var firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var success = document.getElementById('formSuccess');
      var failure = document.getElementById('formError');
      var button = form.querySelector('button[type="submit"]');
      form.classList.remove('was-validated');
      success.classList.add('d-none');
      failure.classList.add('d-none');
      button.disabled = true;

      function show(box, text) {
        if (text) box.textContent = text;
        box.classList.remove('d-none');
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      fetch('api/sign.php', { method: 'POST', body: new FormData(form) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.ok) { show(failure, res.message); return; }
          form.reset();
          show(success, '✔ ' + res.message);
        })
        .catch(function () { show(failure); })
        .then(function () { button.disabled = false; });
    });
  }

  /* ---------- Language switcher (client-side translation) ----------
     Google's old website-translate widget no longer works reliably, so we translate the
     page's own text nodes in place via Google's public translation endpoint (no API key,
     no backend). The choice persists site-wide (localStorage) and is cached per session. */
  (function initTranslate() {
    var host = document.querySelector('#mainNav .container');
    if (!host || document.getElementById('gtSelect')) return;

    /* 8 major world languages (per project brief) */
    var LANGS = [
      ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['ar', 'العربية'],
      ['hi', 'हिन्दी'], ['zh-CN', '中文'], ['pt', 'Português'], ['ru', 'Русский']
    ];
    var RTL = { ar: 1 };
    var VALID = LANGS.reduce(function (m, l) { m[l[0]] = 1; return m; }, {});
    var STORE = 'vmpb_lang';
    var EP = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&dt=t&tl=';

    function saved() { try { var v = localStorage.getItem(STORE); return VALID[v] ? v : 'en'; } catch (e) { return 'en'; } }
    function save(l) { try { localStorage.setItem(STORE, l); } catch (e) { /* ignore */ } }

    /* dropdown */
    var wrap = document.createElement('div');
    wrap.className = 'gt-wrap notranslate';
    wrap.setAttribute('translate', 'no');
    var sel = document.createElement('select');
    sel.id = 'gtSelect';
    sel.className = 'gt-select';
    sel.setAttribute('aria-label', 'Select language / भाषा चुनें');
    LANGS.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l[0]; o.textContent = l[1];
      sel.appendChild(o);
    });
    sel.value = saved();
    wrap.appendChild(sel);
    var toggler = host.querySelector('.navbar-toggler');
    if (toggler) host.insertBefore(wrap, toggler); else host.appendChild(wrap);

    sel.addEventListener('change', function () {
      var lang = sel.value;
      save(lang);
      if (lang === 'en') { window.location.reload(); return; }  /* reload restores original English + LTR */
      document.documentElement.dir = RTL[lang] ? 'rtl' : 'ltr';
      translatePage(lang);
    });

    function setBusy(on) { sel.disabled = on; wrap.classList.toggle('gt-busy', on); }
    function cacheKey(lang) { return 'vmpb_tr:' + location.pathname + ':' + lang; }

    /* text that must never be translated/transliterated (email, URL, bare domain) */
    function isAtomic(v) {
      var t = String(v).trim();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) ||                 /* email */
             /^(https?:\/\/|www\.)\S+$/i.test(t) ||                  /* URL */
             /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|org|net|in|gov|io|co)$/i.test(t); /* bare domain */
    }

    /* gather visible text nodes worth translating */
    function collect() {
      var skip = /^(SCRIPT|STYLE|NOSCRIPT|CODE|PRE|TEXTAREA)$/;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          var p = n.parentNode;
          if (!p || skip.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
          if (p.closest && p.closest('.notranslate,[translate="no"],.gt-wrap')) return NodeFilter.FILTER_REJECT;
          if (isAtomic(n.nodeValue)) return NodeFilter.FILTER_REJECT;  /* keep emails/URLs verbatim */
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      return nodes;
    }

    function apply(nodes, out) {
      nodes.forEach(function (n, i) {
        var t = out[i];
        if (t == null || t === '') return;
        var o = n._o != null ? n._o : n.nodeValue;
        n.nodeValue = (o.match(/^\s*/) || [''])[0] + t + (o.match(/\s*$/) || [''])[0];
      });
      document.documentElement.setAttribute('lang', sel.value);
      reveal();
      /* Keep layout LTR — only the text is translated (RTL scripts still read correctly for
         short strings, and a full dir flip would break the LTR Bootstrap layout). */
    }
    /* undo the pre-paint hide set by i18n-early.js */
    function reveal() { var d = document.documentElement; if (d.classList) d.classList.remove('gt-pre'); }

    function translateChunk(text, lang) {
      return fetch(EP + lang + '&q=' + encodeURIComponent(text))
        .then(function (r) { return r.json(); })
        .then(function (j) { return j[0].map(function (x) { return x[0]; }).join(''); });
    }
    /* translate one batch, aligned 1:1 to its segments (per-item fallback on split mismatch) */
    function translateBatch(batch, lang) {
      return translateChunk(batch.join('\n'), lang).then(function (joined) {
        var parts = joined.split('\n');
        if (parts.length === batch.length) return parts;
        return batch.reduce(function (chain, item) {
          return chain.then(function (acc) { return translateChunk(item, lang).then(function (t) { acc.push(t); return acc; }); });
        }, Promise.resolve([]));
      });
    }
    /* Translate progressively: apply each batch the moment it returns and reveal the page
       right after the FIRST batch (the above-the-fold content), so the visitor sees the
       chosen language immediately — never a flash of English, even on very long pages. */
    function translatePage(lang) {
      var nodes = collect();
      if (!nodes.length) { reveal(); return; }
      nodes.forEach(function (n) { if (n._o == null) n._o = n.nodeValue; });

      try {
        var cached = JSON.parse(sessionStorage.getItem(cacheKey(lang)) || 'null');
        if (cached && cached.length === nodes.length) { apply(nodes, cached); return; }
      } catch (e) { /* ignore */ }

      setBusy(true);
      var segs = nodes.map(function (n) { return n._o.trim().replace(/\s+/g, ' '); });

      /* group node indices into ~1400-char batches, in document (top-to-bottom) order */
      var batches = [], cur = [], len = 0;
      segs.forEach(function (t, i) {
        if (len + t.length + 1 > 1400 && cur.length) { batches.push(cur); cur = []; len = 0; }
        cur.push(i); len += t.length + 1;
      });
      if (cur.length) batches.push(cur);

      var full = new Array(nodes.length);
      function applyOne(i, t) {
        full[i] = t;
        if (t == null || t === '') return;
        var n = nodes[i], o = n._o;
        n.nodeValue = (o.match(/^\s*/) || [''])[0] + t + (o.match(/\s*$/) || [''])[0];
      }

      batches.reduce(function (chain, idxs) {
        return chain.then(function () {
          return translateBatch(idxs.map(function (i) { return segs[i]; }), lang).then(function (parts) {
            idxs.forEach(function (i, k) { applyOne(i, parts[k]); });
            reveal();  /* first batch is the top of the page — reveal as soon as it lands */
          });
        });
      }, Promise.resolve()).then(function () {
        document.documentElement.setAttribute('lang', sel.value);
        try { sessionStorage.setItem(cacheKey(lang), JSON.stringify(full)); } catch (e) { /* quota */ }
        setBusy(false);
      }).catch(function () { setBusy(false); reveal(); });
    }

    /* re-apply a saved non-English language on every page load */
    if (saved() !== 'en') {
      document.documentElement.dir = RTL[saved()] ? 'rtl' : 'ltr';
      setTimeout(function () { translatePage(saved()); }, 0);
    }
  })();

  /* ---------- Full Bill: print / save as PDF ---------- */
  var printBill = document.getElementById('printBill');
  if (printBill) {
    printBill.addEventListener('click', function () { window.print(); });
  }

  /* ---------- Gallery lightbox ---------- */
  var lightboxModal = document.getElementById('lightboxModal');
  if (lightboxModal && window.bootstrap) {
    var modal = new window.bootstrap.Modal(lightboxModal);
    var img = document.getElementById('lightboxImg');
    var caption = document.getElementById('lightboxCaption');

    document.querySelectorAll('.gallery-item').forEach(function (item) {
      item.addEventListener('click', function () {
        img.src = item.getAttribute('data-full');
        img.alt = item.getAttribute('data-caption') || '';
        caption.textContent = item.getAttribute('data-caption') || '';
        modal.show();
      });
    });
  }
})();
