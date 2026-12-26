/* Kalpana Inamdar — site content config
   Defaults live here; the admin panel saves overrides to
   localStorage ("vmpb_config") and this loader applies them on every page. */
(function () {
  'use strict';

  var DEFAULTS = {
    tagline: 'TRUTH · DEMOCRACY · RIGHTS · JUSTICE',
    contact: {
      email: 'kalpanainamdar002@gmail.com',
      hours: 'We aim to respond within 2–3 business days.',
      cities: 'India — supporting voters in every constituency'
    },
    social: {
      facebook: '#',
      twitter: '#',
      instagram: '#',
      youtube: '#',
      whatsapp: '#'
    },
    hero: {
      kicker: 'A Citizens’ Initiative for Electoral Justice',
      title1: 'PROTECT YOUR',
      title2: 'VOTE.',
      divider: '— Truth · Democracy · Rights · Justice —',
      line1: 'NO DELETION WITHOUT DUE PROCESS.',
      line2: 'NO CITIZEN LEFT WITHOUT A VOICE.',
      line3: 'NO ELECTION WITHOUT EVERY ELIGIBLE VOTER.'
    },
    knowMore: 'KNOW MORE ABOUT KALPANA INAMDAR',
    schedule: [],
    about: {
      lead: 'Kalpana Inamdar presents the Special Provisional Voting Bill, 2026 — a citizens’ legislative initiative to safeguard the voting rights of every eligible Indian whose name has been wrongly removed from the electoral roll.',
      body: 'Inspired by the democratic principle that every eligible citizen must have a voice, this Bill proposes a legal mechanism for provisional voting. If your name appeared in the previous electoral roll but is missing from the current one due to administrative error or unlawful deletion, the Bill proposes that you be allowed to cast a provisional ballot — subject to identity and eligibility verification — so that no eligible citizen is silenced on election day.'
    },
    provisions: [
      { title: "Elections Covered", text: "General elections and by-elections to the Lok Sabha and State Legislative Assemblies, for the constituency concerned." },
      { title: "Who May Make a Claim", text: "A person whose name was in the previous official final electoral roll but is absent from the current roll of that constituency." },
      { title: "Grounds for a Claim", text: "Administrative error, technical error in electronic processing, an error in transferring the entry, or a deletion contrary to law." },
      { title: "Free Claim on Polling Day", text: "The claim is filed free of charge at the assigned polling station before the close of poll, with an acknowledgment and a claim reference number." },
      { title: "Proof of Identity", text: "Elector Photo Identity Card or another identity document approved by the Election Commission. A claim cannot be refused only because Aadhaar was not furnished." },
      { title: "Same-Day Special Ballot", text: "If all conditions are verified on polling day, the claimant votes by secret special ballot the same day." },
      { title: "Provisional Ballot", text: "If verification is incomplete at the close of poll and the preliminary conditions are met, the claimant votes by secret provisional ballot, counted only after verification." },
      { title: "Ballot Secrecy and No Double Voting", text: "Voting records are cross-checked, and a double-envelope system keeps the voter’s identity separate from the marked ballot." },
      { title: "Decision Deadline", text: "A reasoned decision on each provisional ballot within 72 hours after the close of poll or 48 hours before counting begins, whichever is earlier." },
      { title: "Urgent Review", text: "An independent reviewing officer hears requests. A refusal at the polling station can be reviewed the same day; a later rejection within 24 hours of being communicated." }
    ],
    news: [
      { id: 'bill-launched', tag: 'Legislative Initiative', title: 'Special Provisional Voting Bill, 2026 — Launched by Kalpana Inamdar', text: 'Indian social worker and citizens’ advocate Kalpana Inamdar has released a proposed legislative draft to protect the voting rights of citizens wrongly removed from electoral rolls.', date: '1 December 2026', img: 'assets/img/voting-bill-2026.jpg', body: '<p>Kalpana Inamdar, an Indian citizen and social worker from Navi Mumbai, has prepared and released an original legislative draft titled <strong>Special Provisional Voting Bill, 2026</strong>. The Bill proposes a legal mechanism to safeguard the voting rights of eligible citizens whose names appeared in the previous official electoral roll but are missing from the current roll due to administrative errors, technical faults or unlawful deletions.</p><h3>The Core Proposal</h3><p>The Bill allows such citizens to cast a <em>provisional vote</em> on election day, subject to identity verification, with the ballot counted only after eligibility is confirmed. This ensures no eligible voter is permanently disenfranchised due to bureaucratic error.</p><h3>Not a Law Yet</h3><p>This document is a proposed legislative draft. It requires examination by competent legislative authorities and may be modified through the appropriate parliamentary process.</p>' },
      { id: 'why-names-disappear', tag: 'Electoral Rights', title: 'Why Do Eligible Voters Disappear from the Electoral Roll?', text: 'Eligible Indian citizens can find their names missing from electoral rolls on election day. The Voting Bill covers four reasons and proposes a remedy.', date: '1 December 2026', img: 'assets/img/electoral-roll.jpg', body: "<p>The proposed Bill covers four reasons why an eligible voter may be missing from the current electoral roll:</p><ul><li>An administrative error in preparing, correcting or publishing the entry;</li><li>A technical error in electronic processing, data migration or consolidation of records;</li><li>An error in transferring the entry within the roll, or in matching it after a boundary change;</li><li>A deletion contrary to law, including a failure to give required notice or a hearing.</li></ul><p>The claimant does not need to know the exact reason to file a claim.</p>" },
      { id: 'how-provisional-voting-works', tag: 'How It Works', title: 'How Provisional Voting Works Under the Proposed Bill', text: 'A step-by-step guide to the provisional voting process proposed in the Special Provisional Voting Bill, 2026.', date: '1 December 2026', img: 'assets/img/voting-rights.jpg', body: "<ol><li>On polling day, before the close of poll, file a free claim at the polling station assigned to your address.</li><li>Prove your identity with an Elector Photo Identity Card or another document approved by the Election Commission. Aadhaar is not compulsory.</li><li>An officer checks the current and previous electoral rolls and records.</li><li>If everything is verified the same day, you vote by secret special ballot.</li><li>If verification is incomplete and the preliminary conditions are met, you vote by secret provisional ballot.</li><li>The provisional ballot is counted only after final verification. A rejection can be taken to an independent reviewing officer.</li></ol><p>This is a proposal and is not yet law.</p>" },
      { id: 'author-statement', tag: 'Statement from the Author', title: 'Kalpana Inamdar: "Every Eligible Citizen Must Have a Voice"', text: 'The author of the Special Provisional Voting Bill explains her motivation, her democratic objective, and her call to citizens and legislators to act on this proposal.', date: '1 December 2026', img: 'assets/img/kalpana-photo.jpg', body: '<p>The following is an excerpt from the author’s statement accompanying the Special Provisional Voting Bill, 2026:</p><blockquote><p>"With this democratic objective in mind, I, Kalpana Inamdar, an Indian citizen and social worker, have prepared this original legislative draft titled <em>Special Provisional Voting Bill, 2026</em>.</p><p>The primary objective of the proposed Bill is to suggest a legal mechanism to safeguard the voting rights of eligible citizens whose names appeared in a previously published official final electoral roll but are subsequently missing from the current electoral roll due to administrative, technical or other reasons."</p></blockquote>' },
    ],
    footer: {
      description: 'A citizens’ initiative to protect the voting rights of every eligible Indian voter.',
      copyright: '© 2026 Kalpana Inamdar',
      slogan: '"No Deletion Without Due Process. No Citizen Without a Voice. No Election Without Every Eligible Voter."'
    }
  };

  function deepMerge(base, over) {
    if (!over || typeof over !== 'object') return base;
    if (Array.isArray(base)) return Array.isArray(over) ? over : base;
    Object.keys(base).forEach(function (k) {
      if (Array.isArray(base[k])) {
        if (Array.isArray(over[k])) base[k] = over[k];
      } else if (typeof base[k] === 'object' && base[k] !== null) {
        base[k] = deepMerge(base[k], over[k]);
      } else if (typeof over[k] === 'string' && over[k].trim() !== '') {
        base[k] = over[k];
      }
    });
    return base;
  }

  var cfg = JSON.parse(JSON.stringify(DEFAULTS));
  try {
    var raw = localStorage.getItem('vmpb_config');
    if (raw) cfg = deepMerge(cfg, JSON.parse(raw));
  } catch (e) { /* corrupt config -> use defaults */ }

  var heroImage = '';
  try { heroImage = localStorage.getItem('vmpb_hero_image') || ''; } catch (e) { /* ignore */ }

  window.VMPB = { defaults: DEFAULTS, config: cfg, heroImage: heroImage };

  /* On admin pages we only expose the config; those pages have no site chrome. */
  if (/\/admin(\/|\.html$)/i.test(location.pathname)) return;

  /* Custom hero background image (home) */
  if (heroImage) {
    var heroBg = document.querySelector('.hero-banner .hero-bg');
    if (heroBg) heroBg.style.setProperty('--hero-img', 'url("' + heroImage + '")');
  }

  function setText(sel, val) {
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = val; });
  }

  /* Header tagline (all pages) */
  setText('.brand-line3', cfg.tagline);

  /* Social links: navbar top bar, footer, contact page — same order everywhere */
  var socialKeys = ['facebook', 'twitter', 'instagram', 'youtube', 'whatsapp'];
  ['.tb-social', '.footer-social', '.social-row'].forEach(function (wrapSel) {
    document.querySelectorAll(wrapSel).forEach(function (wrap) {
      var links = wrap.querySelectorAll('a');
      socialKeys.forEach(function (key, i) {
        if (links[i] && cfg.social[key]) links[i].setAttribute('href', cfg.social[key]);
      });
    });
  });

  /* Home hero */
  var titleSpans = document.querySelectorAll('.hero h1 .d-block');
  if (titleSpans[0]) titleSpans[0].textContent = cfg.hero.title1;
  if (titleSpans[1]) titleSpans[1].textContent = cfg.hero.title2;
  var kicker = document.querySelector('.hero .kicker');
  if (kicker && kicker.lastChild) kicker.lastChild.textContent = ' ' + cfg.hero.kicker;
  setText('.hero-divider', cfg.hero.divider);
  setText('.hs-1', cfg.hero.line1);
  setText('.hs-2', cfg.hero.line2);
  setText('.hs-3', cfg.hero.line3);

  /* Gold strip */
  var strip = document.querySelector('.know-more-strip');
  if (strip && strip.lastChild) strip.lastChild.textContent = ' ' + cfg.knowMore;

  /* ---------- Schedule / Campaigns (dynamic) ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function campId(ev, i) { return ev.id || slug(ev.city) || ('c' + i); }
  var ICO_CAL = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/></svg>';
  var ICO_CLK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>';
  var ICO_PIN = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-5.8-7-11a7 7 0 0 1 14 0c0 5.2-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  var ICO_CAL_L = ICO_CAL.replace(/width="15" height="15"/, 'width="20" height="20"');
  var ICO_CLK_L = ICO_CLK.replace(/width="15" height="15"/, 'width="20" height="20"');
  var ICO_PIN_L = ICO_PIN.replace(/width="15" height="15"/, 'width="20" height="20"');

  /* Render campaign cards into #scheduleGrid (home + schedule page) */
  var grid = document.getElementById('scheduleGrid');
  if (grid) {
    grid.innerHTML = '';
    cfg.schedule.forEach(function (ev, i) {
      var col = document.createElement('div');
      col.className = 'col-md-6 col-xl-3';
      col.setAttribute('data-animate', 'fade-up');
      if (i % 4) col.setAttribute('data-delay', String(i % 4));
      col.innerHTML =
        '<a class="event-card" href="campaign.html?id=' + encodeURIComponent(campId(ev, i)) + '">' +
        '<img src="' + esc(ev.img || 'assets/img/city-hyderabad.jpg') + '" width="136" height="268" loading="lazy" alt="' + esc(ev.city) + '">' +
        '<div class="event-body">' +
        '<h3 class="event-city">' + esc(ev.city) + '</h3>' +
        '<p class="event-state">' + esc(ev.state) + '</p>' +
        '<p class="event-meta">' + ICO_CAL + ' ' + esc(ev.date) + '</p>' +
        '<p class="event-meta">' + ICO_CLK + ' ' + esc(ev.time) + '</p>' +
        (ev.venue ? ('<p class="event-meta">' + ICO_PIN + ' ' + esc(ev.venue) + '</p>') : '') +
        '</div></a>';
      grid.appendChild(col);
    });
  }

  /* Campaign detail page: render from ?id= */
  if (/campaign\.html$/i.test(location.pathname)) {
    var host = document.getElementById('campaignDetail');
    if (host) {
      var wantId = new URLSearchParams(location.search).get('id');
      var ev = null;
      cfg.schedule.forEach(function (e, i) { if (campId(e, i) === wantId) ev = e; });
      if (!ev) {
        host.innerHTML = '<div class="prose-card"><p class="body-text mb-0">Action not found. <a class="text-gold" href="schedule.html">See all ways to take action &rarr;</a></p></div>';
      } else {
        document.title = ev.city + ' — ' + ev.date + ' | Kalpana Inamdar';
        var head = document.getElementById('cd-heading'); if (head) head.textContent = String(ev.city || '').toUpperCase();
        var crumb = document.getElementById('cd-crumb'); if (crumb) crumb.textContent = ev.city;
        var bringItems = String(ev.bring || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean)
          .map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
        host.innerHTML =
          '<div class="row align-items-center gy-5">' +
          '<div class="col-lg-5" data-animate="fade-right"><img src="' + esc(ev.img || 'assets/img/kalpana-logo.png') + '" class="campaign-detail-img" alt="' + esc(ev.city) + '"></div>' +
          '<div class="col-lg-7" data-animate="fade-left">' +
          '<span class="event-state d-block mb-2">' + esc(ev.state) + '</span>' +
          '<h2 class="section-title">' + esc(ev.city) + '</h2>' +
          '<ul class="detail-list mt-4">' +
          '<li>' + ICO_CAL_L + ' <span><strong>Date:</strong> ' + esc(ev.date) + '</span></li>' +
          '<li>' + ICO_CLK_L + ' <span><strong>Time:</strong> ' + esc(ev.time) + '</span></li>' +
          (ev.venue ? ('<li>' + ICO_PIN_L + ' <span><strong>Venue:</strong> ' + esc(ev.venue) + '</span></li>') : '') +
          '</ul>' +
          '<div class="d-flex flex-wrap gap-3 mt-4"><a href="support.html" class="btn btn-red">SIGN THE PETITION</a><a href="schedule.html" class="btn btn-outline-gold">&larr; TAKE ACTION</a></div>' +
          '</div></div>' +
          '<div class="row mt-5 gy-4">' +
          '<div class="col-md-6" data-animate="fade-up"><div class="prose-card"><h3 class="prose-h">About This Action</h3>' + (/<\w+[^>]*>/.test(String(ev.description || '')) ? ('<div class="article-body">' + ev.description + '</div>') : ('<p class="body-text">' + esc(ev.description || '') + '</p>')) + '</div></div>' +
          (bringItems ? ('<div class="col-md-6" data-animate="fade-up" data-delay="1"><div class="prose-card"><h3 class="prose-h">Good To Know</h3><ul class="check-list mt-2">' + bringItems + '</ul><p class="body-text mt-3">This is a peaceful, lawful gathering. Please follow all local guidelines.</p></div></div>') : '') +
          '</div>';
      }
    }
  }

  /* About page paragraphs (scoped to the About section only) */
  if (/about\.html$/i.test(location.pathname)) {
    var aboutSec = document.querySelector('[aria-labelledby="about-title"]');
    if (aboutSec) {
      var aLead = aboutSec.querySelector('.lead-text');
      var aBody = aboutSec.querySelector('.body-text');
      if (aLead) aLead.textContent = cfg.about.lead;
      if (aBody) aBody.textContent = cfg.about.body;
    }
  }

  /* Key Provisions (only on provisions page — about page reuses .provision-card) */
  if (/provisions\.html$/i.test(location.pathname)) {
    document.querySelectorAll('.provision-card').forEach(function (card, i) {
      var p = cfg.provisions[i];
      if (!p) return;
      var h = card.querySelector('h3');
      var t = card.querySelector('p');
      if (h) h.textContent = p.title;
      if (t) t.textContent = p.text;
    });
  }

  /* ---------- News (dynamic) ---------- */
  function newsId(n, i) { return n.id || slug(n.title) || ('n' + i); }
  var newsGrid = document.getElementById('newsGrid');
  if (newsGrid) {
    var limit = parseInt(newsGrid.getAttribute('data-limit'), 10) || cfg.news.length;
    var colClass = newsGrid.getAttribute('data-col') || 'col-md-6 col-xl-3';
    newsGrid.innerHTML = '';
    cfg.news.slice(0, limit).forEach(function (n, i) {
      var col = document.createElement('div');
      col.className = colClass;
      col.setAttribute('data-animate', 'fade-up');
      if (i % 4) col.setAttribute('data-delay', String(i % 4));
      col.innerHTML =
        '<a class="news-card" href="article.html?id=' + encodeURIComponent(newsId(n, i)) + '">' +
        '<img class="news-thumb" src="' + esc(n.img || 'assets/img/kalpana-banner.jpg') + '" alt="' + esc(n.title) + '" loading="lazy" width="400" height="190">' +
        '<div class="news-body">' +
        '<span class="news-tag">' + esc(n.tag) + '</span>' +
        '<h3>' + esc(n.title) + '</h3>' +
        '<p>' + esc(n.text) + '</p>' +
        '<time datetime="">' + esc(n.date) + '</time>' +
        '<span class="news-more">Read more &#8594;</span>' +
        '</div></a>';
      newsGrid.appendChild(col);
    });
  }

  /* Article detail page: render from ?id= */
  if (/article\.html$/i.test(location.pathname)) {
    var ahost = document.getElementById('articleDetail');
    if (ahost) {
      var awantId = new URLSearchParams(location.search).get('id');
      var an = null;
      cfg.news.forEach(function (n, i) { if (newsId(n, i) === awantId) an = n; });
      if (!an) {
        ahost.innerHTML = '<div class="prose-card"><p class="body-text mb-0">Article not found. <a class="text-gold" href="news.html">All news &rarr;</a></p></div>';
      } else {
        var cleanTitle = an.title.replace(/"/g, '');
        document.title = cleanTitle + ' | Kalpana Inamdar';
        var ah = document.getElementById('ad-heading'); if (ah) ah.textContent = an.title.toUpperCase();
        var ac = document.getElementById('ad-crumb'); if (ac) ac.textContent = 'Article';
        var raw = String(an.body || an.text || '');
        var bodyHtml;
        if (/<\w+[^>]*>/.test(raw)) { bodyHtml = raw; }
        else { bodyHtml = raw.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
        ahost.innerHTML =
          '<div class="mx-auto" style="max-width:860px"><div data-animate="fade-up">' +
          '<span class="news-tag mb-3 d-inline-block">' + esc(an.tag) + '</span>' +
          '<img src="' + esc(an.img || 'assets/img/kalpana-banner.jpg') + '" class="news-detail-img" alt="' + esc(cleanTitle) + '">' +
          '<p class="event-state mt-3">' + esc(an.date) + '</p>' +
          '<div class="article-body mt-2">' + bodyHtml + '</div>' +
          '<div class="d-flex flex-wrap gap-3 mt-4"><a href="news.html" class="btn btn-outline-gold">&larr; ALL NEWS</a><a href="support.html" class="btn btn-red">JOIN THE MOVEMENT</a></div>' +
          '</div></div>';
      }
    }
  }

  /* Footer */
  setText('.footer-text', cfg.footer.description);
  setText('.footer-copy', cfg.footer.copyright);
  setText('.footer-slogan-sm', cfg.footer.slogan);

  /* Contact page details */
  document.querySelectorAll('.contact-list li').forEach(function (li) {
    var link = li.querySelector('a[href^="mailto:"]');
    if (link) { link.setAttribute('href', 'mailto:' + cfg.contact.email); link.textContent = cfg.contact.email; return; }
    var txt = li.querySelector('span:last-child');
    if (!txt) return;
    if (/campaign cities/i.test(txt.textContent)) txt.textContent = cfg.contact.cities;
    else if (/secretariat hours/i.test(txt.textContent)) txt.textContent = cfg.contact.hours;
  });

  /* Any other mailto on the site (kept verbatim — never translated/transliterated) */
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
    a.setAttribute('href', 'mailto:' + cfg.contact.email);
    if (/@/.test(a.textContent)) a.textContent = cfg.contact.email;
    a.setAttribute('translate', 'no');
    a.classList.add('notranslate');
  });
})();
