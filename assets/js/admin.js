/* Admin panel logic (multi-page) — reads/writes the "vmpb_config" localStorage
   overrides that assets/js/config.js applies across the site.
   Each admin section is its own page; this script auto-detects which fields
   are present and wires only those. */
(function () {
  'use strict';

  var DEFAULT_PASSWORD = 'peace2026';
  var DEFAULT_EMAIL = 'Kalpanainamdar67@gmail.com';
  function currentPassword() {
    try { return localStorage.getItem('vmpb_admin_pass') || DEFAULT_PASSWORD; }
    catch (e) { return DEFAULT_PASSWORD; }
  }
  function currentEmail() {
    try { return localStorage.getItem('vmpb_admin_email') || DEFAULT_EMAIL; }
    catch (e) { return DEFAULT_EMAIL; }
  }
  function isAuthed() { return sessionStorage.getItem('vmpb_admin') === '1'; }
  function on(id, evt, fn) { var el = document.getElementById(id); if (el) el.addEventListener(evt, fn); }
  function show(el, isOn) { if (el) el.classList.toggle('d-none', !isOn); }

  /* ================= LOGIN PAGE ================= */
  if (document.getElementById('loginForm')) {
    if (isAuthed()) { location.replace('index.html'); return; }
    var passInput = document.getElementById('adminPass');
    var emailInput = document.getElementById('adminEmail');
    var tryLogin = function () {
      var email = (emailInput && emailInput.value || '').trim().toLowerCase();
      var emailOk = email === currentEmail().trim().toLowerCase();
      if (emailOk && passInput.value === currentPassword()) {
        sessionStorage.setItem('vmpb_admin', '1');
        location.href = 'index.html';
      } else {
        document.getElementById('loginError').classList.remove('d-none');
      }
    };
    on('loginBtn', 'click', tryLogin);
    passInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryLogin(); });
    if (emailInput) emailInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryLogin(); });
    return;
  }

  /* ================= PROTECTED PAGES ================= */
  if (!isAuthed()) { location.replace('login.html'); return; }

  var dirty = false;
  function setDirty(v) { dirty = v; var el = document.getElementById('dirtyFlag'); if (el) el.classList.toggle('d-none', !v); }
  document.addEventListener('input', function (e) { if (e.target.closest('.admin-content')) setDirty(true); });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* Logout + mobile sidebar toggle */
  on('logoutBtn', 'click', function () {
    if (dirty && !confirm('Unsaved changes hain. Logout karein?')) return;
    sessionStorage.removeItem('vmpb_admin');
    setDirty(false);
    location.href = 'login.html';
  });
  var shell = document.querySelector('.admin-shell');
  on('menuToggle', 'click', function () { if (shell) shell.classList.toggle('side-open'); });

  /* ---------- Action list (dynamic add / edit / remove / photo) ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* Actions: working copy + list view + single-item edit view */
  var campaignData = [];
  var editingCamp = -1;

  function persistCampaigns() {
    var cfg = JSON.parse(JSON.stringify(window.VMPB.config));
    cfg.schedule = JSON.parse(JSON.stringify(campaignData));
    try { localStorage.setItem('vmpb_config', JSON.stringify(cfg)); }
    catch (e) { return false; }   /* quota exceeded (images too heavy) */
    window.VMPB.config = cfg;
    stampSaved();
    return true;
  }
  function renderCampaignRows() {
    var wrap = document.getElementById('campaignRows');
    if (!wrap) return;
    if (!campaignData.length) { wrap.innerHTML = '<p class="body-text mb-0">Koi action nahi. &ldquo;+ ADD ACTION&rdquo; se add karein.</p>'; return; }
    wrap.innerHTML = campaignData.map(function (ev, i) {
      return '<div class="admin-row">' +
        '<div class="admin-row-main">' +
          '<span class="admin-row-title">' + esc(ev.city || '(untitled)') + '</span>' +
          '<span class="admin-row-meta">' + esc(ev.state || '') + (ev.date ? ' &middot; ' + esc(ev.date) : '') + '</span>' +
        '</div>' +
        '<div class="admin-row-actions">' +
          '<button type="button" class="btn btn-outline-gold btn-sm" data-cedit="' + i + '">EDIT</button>' +
          '<button type="button" class="btn btn-red btn-sm" data-cdel="' + i + '">DELETE</button>' +
        '</div></div>';
    }).join('');
  }
  function paintCampEditPhoto() {
    var form = document.getElementById('campEditForm');
    var el = document.getElementById('campEditPhoto');
    if (el) el.style.backgroundImage = form.getAttribute('data-img') ? ('url("' + form.getAttribute('data-img') + '")') : '';
  }
  function openCampEditor(i) {
    editingCamp = i;
    var ev = i >= 0 ? campaignData[i] : {};
    var form = document.getElementById('campEditForm');
    form.setAttribute('data-img', ev.img || '');
    form.setAttribute('data-campid', ev.id || '');
    form.innerHTML =
      '<div class="row g-3">' +
        '<div class="col-md-6"><label class="form-label">City</label><input type="text" class="form-control" data-cf="city" maxlength="40" value="' + esc(ev.city) + '"></div>' +
        '<div class="col-md-6"><label class="form-label">State</label><input type="text" class="form-control" data-cf="state" maxlength="40" value="' + esc(ev.state) + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Date</label><input type="text" class="form-control" data-cf="date" maxlength="40" value="' + esc(ev.date) + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Time</label><input type="text" class="form-control" data-cf="time" maxlength="40" value="' + esc(ev.time) + '"></div>' +
        '<div class="col-12"><label class="form-label">Venue / Address</label><input type="text" class="form-control" data-cf="venue" maxlength="160" value="' + esc(ev.venue) + '"></div>' +
        '<div class="col-12"><label class="form-label">Description <span class="admin-hint">(detail page &mdash; rich text)</span></label><textarea class="form-control ck-rich" data-cf="description" rows="5" maxlength="4000">' + esc(newsBodyHtml(ev.description)) + '</textarea></div>' +
        '<div class="col-12"><label class="form-label">What to bring <span class="admin-hint">(semicolon ; se alag)</span></label><input type="text" class="form-control" data-cf="bring" maxlength="300" value="' + esc(ev.bring) + '"></div>' +
        '<div class="col-12"><label class="form-label">Photo</label>' +
          '<div class="d-flex flex-wrap gap-3 align-items-center">' +
            '<div class="camp-photo" id="campEditPhoto"></div>' +
            '<label class="btn btn-outline-gold btn-sm mb-0">UPLOAD PHOTO<input type="file" id="campPhotoInput" accept="image/jpeg,image/png,image/webp" hidden></label>' +
            '<span id="campPhotoMsg" class="admin-hint"></span>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.getElementById('campEditTitle').textContent = i >= 0 ? ('Edit Action #' + (i + 1)) : 'Add Action';
    document.getElementById('campEditMsg').textContent = '';
    paintCampEditPhoto();
    show(document.getElementById('campListView'), false);
    show(document.getElementById('campEditView'), true);
    attachCK();
    window.scrollTo(0, 0);
  }
  function closeCampEditor() {
    destroyCK();
    show(document.getElementById('campEditView'), false);
    show(document.getElementById('campListView'), true);
    editingCamp = -1;
  }
  function saveCampEditor() {
    var form = document.getElementById('campEditForm');
    var o = {};
    form.querySelectorAll('[data-cf]').forEach(function (el) {
      var key = el.getAttribute('data-cf');
      o[key] = (key === 'description' && el._ckeditor) ? el._ckeditor.getData() : el.value.trim();
    });
    if (!o.city) { document.getElementById('campEditMsg').textContent = '✖ City zaroori hai.'; return; }
    var img = form.getAttribute('data-img'); if (img) o.img = img;
    o.id = form.getAttribute('data-campid') || o.city.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('c' + Date.now());
    var prev = campaignData.slice();
    if (editingCamp >= 0) campaignData[editingCamp] = o; else campaignData.push(o);
    if (!persistCampaigns()) { campaignData = prev; document.getElementById('campEditMsg').textContent = '✖ Storage full! Images bahut heavy hain — kam ya chhoti images use karein.'; return; }
    closeCampEditor();
    renderCampaignRows();
    setDirty(false);   /* saved to localStorage — clear the unsaved-changes flag */
  }
  function deleteCampaign(i) {
    if (!confirm('Ye action delete karein? (turant apply)')) return;
    var prev = campaignData.slice();
    campaignData.splice(i, 1);
    if (!persistCampaigns()) { campaignData = prev; alert('Storage me save nahi ho paya — delete apply nahi hua. (browser storage full ya blocked)'); return; }
    renderCampaignRows();
  }
  /* wiring (action list + edit) */
  (function () {
    var rows = document.getElementById('campaignRows');
    if (!rows) return; /* not the schedule page */
    rows.addEventListener('click', function (e) {
      var ed = e.target.closest('[data-cedit]');
      var dl = e.target.closest('[data-cdel]');
      if (ed) openCampEditor(parseInt(ed.getAttribute('data-cedit'), 10));
      else if (dl) deleteCampaign(parseInt(dl.getAttribute('data-cdel'), 10));
    });
    var editForm = document.getElementById('campEditForm');
    editForm.addEventListener('change', function (e) {
      var inp = e.target.closest('#campPhotoInput');
      if (!inp) return;
      var file = inp.files && inp.files[0]; if (!file) return;
      var msg = document.getElementById('campPhotoMsg');
      if (file.size > 1.5 * 1024 * 1024) { msg.textContent = '✖ Photo 1.5 MB se chhoti ho.'; return; }
      var reader = new FileReader();
      reader.onload = function () { editForm.setAttribute('data-img', reader.result); paintCampEditPhoto(); msg.textContent = '✔ Photo set (Save karein)'; };
      reader.readAsDataURL(file);
    });
    on('addCampaignBtn', 'click', function () { openCampEditor(-1); });
    on('campSaveBtn', 'click', saveCampEditor);
    on('campBackBtn', 'click', closeCampEditor);
    on('campCancelBtn', 'click', closeCampEditor);
    var ab = document.querySelector('.admin-actionbar');
    if (ab) ab.style.display = 'none';
  })();
  /* ---------- News list (dynamic add / edit / remove / photo) ---------- */
  var ckEditors = [];
  var ckGeneration = 0;   /* bumped on every teardown so late-resolving create()s can self-destroy */
  function newsBodyHtml(b) {
    b = b || '';
    if (b && !/<\w+[^>]*>/.test(b)) {
      b = b.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).map(function (p) { return '<p>' + p + '</p>'; }).join('');
    }
    return b;
  }
  function destroyCK() { ckGeneration++; ckEditors.forEach(function (ed) { try { ed.destroy(); } catch (e) { /* ignore */ } }); ckEditors = []; }

  /* No-backend image upload: resize + compress each picked/dropped/pasted image to a
     small data-URI so multiple images can live inline in the rich text (stored with the
     content, no server needed). Keeps localStorage light by capping dimensions & quality. */
  var IMG_MAX_DIM = 1280;      /* longest side, px */
  var IMG_QUALITY = 0.82;      /* JPEG quality */
  function resizeToDataURL(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\/(jpeg|png|webp|gif)$/i.test(file.type)) { reject('Sirf JPG, PNG, WebP ya GIF images allowed hain.'); return; }
      var isGif = /^image\/gif$/i.test(file.type);
      /* GIFs are NOT canvas-resized (would kill animation), so they store un-compressed.
         Gate them low enough that one GIF can't alone blow the ~5 MB localStorage budget. */
      if (isGif && file.size > 2 * 1024 * 1024) { reject('Animated GIF max ~2 MB — is se chhoti GIF, ya JPG/PNG use karein.'); return; }
      if (!isGif && file.size > 12 * 1024 * 1024) { reject('Image bahut badi hai (max 12 MB).'); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject('Image read nahi ho payi.'); };
      reader.onload = function () {
        var original = reader.result;
        /* Animated GIFs would flatten on a canvas, so keep them as-is. */
        if (isGif) { resolve(original); return; }
        var img = new Image();
        img.onerror = function () { reject('Image load nahi ho payi.'); };
        img.onload = function () {
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if (!w || !h) { resolve(original); return; }
          var scale = Math.min(1, IMG_MAX_DIM / w, IMG_MAX_DIM / h);
          var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
          try {
            var canvas = document.createElement('canvas');
            canvas.width = cw; canvas.height = ch;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, cw, ch);
            var hasAlpha = /^image\/png$/i.test(file.type);
            var out = canvas.toDataURL(hasAlpha ? 'image/png' : 'image/jpeg', IMG_QUALITY);
            /* Fall back to the original if our re-encode somehow got bigger. */
            resolve((out && out.length < original.length) ? out : original);
          } catch (e) { resolve(original); }
        };
        img.src = original;
      };
      reader.readAsDataURL(file);
    });
  }
  function Base64ResizeUploader(editor) {
    editor.plugins.get('FileRepository').createUploadAdapter = function (loader) {
      var cancelled = false;
      return {
        upload: function () {
          return loader.file.then(function (file) {
            return resizeToDataURL(file).then(function (url) {
              /* If the admin hit Cancel/Back (or the editor was torn down) while we were
                 encoding, don't feed the result into a dead editor model. */
              if (cancelled || editor.state === 'destroyed') { return Promise.reject('aborted'); }
              return { default: url };
            });
          });
        },
        abort: function () { cancelled = true; }
      };
    };
  }

  function attachCK() {
    if (!window.ClassicEditor) return;
    document.querySelectorAll('.ck-rich').forEach(function (ta) {
      if (ta.dataset.ckAttached) return;
      ta.dataset.ckAttached = '1';
      var gen = ckGeneration;
      window.ClassicEditor.create(ta, {
        extraPlugins: [Base64ResizeUploader],
        toolbar: ['heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', '|', 'uploadImage', 'insertTable', '|', 'undo', 'redo'],
        image: {
          toolbar: ['imageTextAlternative', 'toggleImageCaption', '|', 'imageStyle:inline', 'imageStyle:block', 'imageStyle:side']
        },
        table: { contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'] }
      }).then(function (ed) {
        /* Editor was closed/torn down before create() resolved — self-destroy, don't leak. */
        if (gen !== ckGeneration) { try { ed.destroy(); } catch (e) { /* ignore */ } return; }
        ta._ckeditor = ed; ckEditors.push(ed);
        ed.model.document.on('change:data', function () { setDirty(true); });
      }).catch(function () { ta.dataset.ckAttached = ''; });
    });
  }
  /* News: working copy + list view + single-item edit view */
  var newsData = [];
  var editingNews = -1;

  function persistNews() {
    var cfg = JSON.parse(JSON.stringify(window.VMPB.config));
    cfg.news = JSON.parse(JSON.stringify(newsData));
    try { localStorage.setItem('vmpb_config', JSON.stringify(cfg)); }
    catch (e) { return false; }   /* quota exceeded (images too heavy) */
    window.VMPB.config = cfg;
    stampSaved();
    return true;
  }
  function renderNewsRows() {
    var wrap = document.getElementById('newsRows');
    if (!wrap) return;
    if (!newsData.length) { wrap.innerHTML = '<p class="body-text mb-0">Koi news nahi. &ldquo;+ ADD NEWS&rdquo; se add karein.</p>'; return; }
    wrap.innerHTML = newsData.map(function (n, i) {
      return '<div class="admin-row">' +
        '<div class="admin-row-main">' +
          '<span class="admin-row-title">' + esc(n.title || '(untitled)') + '</span>' +
          '<span class="admin-row-meta">' + esc(n.tag || '') + (n.date ? ' &middot; ' + esc(n.date) : '') + '</span>' +
        '</div>' +
        '<div class="admin-row-actions">' +
          '<button type="button" class="btn btn-outline-gold btn-sm" data-edit="' + i + '">EDIT</button>' +
          '<button type="button" class="btn btn-red btn-sm" data-del="' + i + '">DELETE</button>' +
        '</div></div>';
    }).join('');
  }
  function paintNewsEditPhoto() {
    var form = document.getElementById('newsEditForm');
    var el = document.getElementById('newsEditPhoto');
    if (el) el.style.backgroundImage = form.getAttribute('data-img') ? ('url("' + form.getAttribute('data-img') + '")') : '';
  }
  function openNewsEditor(i) {
    editingNews = i;
    var n = i >= 0 ? newsData[i] : {};
    var form = document.getElementById('newsEditForm');
    form.setAttribute('data-img', n.img || '');
    form.setAttribute('data-newsid', n.id || '');
    form.innerHTML =
      '<div class="row g-3">' +
        '<div class="col-md-8"><label class="form-label">Title</label><input type="text" class="form-control" data-nf="title" maxlength="90" value="' + esc(n.title) + '"></div>' +
        '<div class="col-md-4"><label class="form-label">Date</label><input type="text" class="form-control" data-nf="date" maxlength="30" value="' + esc(n.date) + '"></div>' +
        '<div class="col-md-4"><label class="form-label">Tag / Category</label><input type="text" class="form-control" data-nf="tag" maxlength="40" value="' + esc(n.tag) + '"></div>' +
        '<div class="col-12"><label class="form-label">Summary <span class="admin-hint">(card par)</span></label><textarea class="form-control" data-nf="text" rows="2" maxlength="220">' + esc(n.text) + '</textarea></div>' +
        '<div class="col-12"><label class="form-label">Full article <span class="admin-hint">(detail page &mdash; rich text)</span></label><textarea class="form-control ck-rich" data-nf="body" rows="7" maxlength="8000">' + esc(newsBodyHtml(n.body)) + '</textarea></div>' +
        '<div class="col-12"><label class="form-label">Photo</label>' +
          '<div class="d-flex flex-wrap gap-3 align-items-center">' +
            '<div class="camp-photo" id="newsEditPhoto"></div>' +
            '<label class="btn btn-outline-gold btn-sm mb-0">UPLOAD PHOTO<input type="file" id="newsPhotoInput" accept="image/jpeg,image/png,image/webp" hidden></label>' +
            '<span id="newsPhotoMsg" class="admin-hint"></span>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.getElementById('newsEditTitle').textContent = i >= 0 ? ('Edit News #' + (i + 1)) : 'Add News';
    document.getElementById('newsEditMsg').textContent = '';
    paintNewsEditPhoto();
    show(document.getElementById('newsListView'), false);
    show(document.getElementById('newsEditView'), true);
    attachCK();
    window.scrollTo(0, 0);
  }
  function closeNewsEditor() {
    destroyCK();
    show(document.getElementById('newsEditView'), false);
    show(document.getElementById('newsListView'), true);
    editingNews = -1;
  }
  function saveNewsEditor() {
    var form = document.getElementById('newsEditForm');
    var o = {};
    form.querySelectorAll('[data-nf]').forEach(function (el) {
      var key = el.getAttribute('data-nf');
      o[key] = (key === 'body' && el._ckeditor) ? el._ckeditor.getData() : el.value.trim();
    });
    if (!o.title) { document.getElementById('newsEditMsg').textContent = '✖ Title zaroori hai.'; return; }
    var img = form.getAttribute('data-img'); if (img) o.img = img;
    o.id = form.getAttribute('data-newsid') || o.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || ('n' + Date.now());
    var prev = newsData.slice();
    if (editingNews >= 0) newsData[editingNews] = o; else newsData.push(o);
    if (!persistNews()) { newsData = prev; document.getElementById('newsEditMsg').textContent = '✖ Storage full! Images bahut heavy hain — kam ya chhoti images use karein.'; return; }
    closeNewsEditor();
    renderNewsRows();
    setDirty(false);   /* saved to localStorage — clear the unsaved-changes flag */
  }
  function deleteNews(i) {
    if (!confirm('Ye news delete karein? (turant apply)')) return;
    var prev = newsData.slice();
    newsData.splice(i, 1);
    if (!persistNews()) { newsData = prev; alert('Storage me save nahi ho paya — delete apply nahi hua. (browser storage full ya blocked)'); return; }
    renderNewsRows();
  }
  /* wiring (news list + edit) */
  (function () {
    var rows = document.getElementById('newsRows');
    if (!rows) return; /* not the news page */
    rows.addEventListener('click', function (e) {
      var ed = e.target.closest('[data-edit]');
      var dl = e.target.closest('[data-del]');
      if (ed) openNewsEditor(parseInt(ed.getAttribute('data-edit'), 10));
      else if (dl) deleteNews(parseInt(dl.getAttribute('data-del'), 10));
    });
    var editForm = document.getElementById('newsEditForm');
    editForm.addEventListener('change', function (e) {
      var inp = e.target.closest('#newsPhotoInput');
      if (!inp) return;
      var file = inp.files && inp.files[0]; if (!file) return;
      var msg = document.getElementById('newsPhotoMsg');
      if (file.size > 1.5 * 1024 * 1024) { msg.textContent = '✖ Photo 1.5 MB se chhoti ho.'; return; }
      var reader = new FileReader();
      reader.onload = function () { editForm.setAttribute('data-img', reader.result); paintNewsEditPhoto(); msg.textContent = '✔ Photo set (Save karein)'; };
      reader.readAsDataURL(file);
    });
    on('addNewsBtn', 'click', function () { openNewsEditor(-1); });
    on('newsSaveBtn', 'click', saveNewsEditor);
    on('newsBackBtn', 'click', closeNewsEditor);
    on('newsCancelBtn', 'click', closeNewsEditor);
    /* per-item save/delete handle news; hide the global action bar here */
    var ab = document.querySelector('.admin-actionbar');
    if (ab) ab.style.display = 'none';
  })();
  function buildProvisionEditors() {
    var wrap = document.getElementById('provisionEditors');
    if (!wrap || wrap.childElementCount) return;
    window.VMPB.config.provisions.forEach(function (p, i) {
      var box = document.createElement('div');
      box.className = 'event-editor';
      box.innerHTML =
        '<h4>Demand ' + (i + 1) + '</h4><div class="row g-3">' +
        '<div class="col-12"><label class="form-label">Title</label><input type="text" class="form-control" data-prov="' + i + '.title" maxlength="70"></div>' +
        '<div class="col-12"><label class="form-label">Text</label><textarea class="form-control" data-prov="' + i + '.text" rows="2" maxlength="220"></textarea></div>' +
        '</div>';
      wrap.appendChild(box);
    });
  }

  /* ---------- Fields <-> config ---------- */
  var FIELDS = {
    'f-tagline': ['tagline'],
    'f-alead': ['about', 'lead'], 'f-abody': ['about', 'body'],
    'f-email': ['contact', 'email'], 'f-cities': ['contact', 'cities'], 'f-hours': ['contact', 'hours'],
    'f-facebook': ['social', 'facebook'], 'f-twitter': ['social', 'twitter'], 'f-instagram': ['social', 'instagram'],
    'f-youtube': ['social', 'youtube'], 'f-whatsapp': ['social', 'whatsapp'],
    'f-kicker': ['hero', 'kicker'], 'f-title1': ['hero', 'title1'], 'f-title2': ['hero', 'title2'],
    'f-divider': ['hero', 'divider'], 'f-line1': ['hero', 'line1'], 'f-line2': ['hero', 'line2'],
    'f-line3': ['hero', 'line3'], 'f-knowmore': ['knowMore'],
    'f-fdesc': ['footer', 'description'], 'f-fcopy': ['footer', 'copyright'], 'f-fslogan': ['footer', 'slogan']
  };
  function getPath(obj, path) { return path.reduce(function (o, k) { return o && o[k]; }, obj); }
  function setPath(obj, path, val) {
    var o = obj;
    for (var i = 0; i < path.length - 1; i++) {
      if (typeof o[path[i]] !== 'object' || o[path[i]] === null) o[path[i]] = {};
      o = o[path[i]];
    }
    o[path[path.length - 1]] = val;
  }
  function fillForm(cfg) {
    Object.keys(FIELDS).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = getPath(cfg, FIELDS[id]) || '';
    });
    campaignData = JSON.parse(JSON.stringify(cfg.schedule || []));
    renderCampaignRows();
    newsData = JSON.parse(JSON.stringify(cfg.news || []));
    renderNewsRows();
    document.querySelectorAll('[data-prov]').forEach(function (el) {
      var p = el.getAttribute('data-prov').split('.'); if (cfg.provisions[+p[0]]) el.value = cfg.provisions[+p[0]][p[1]] || '';
    });
  }
  function collectForm() {
    var cfg = JSON.parse(JSON.stringify(window.VMPB.config));
    Object.keys(FIELDS).forEach(function (id) {
      var el = document.getElementById(id); if (el) setPath(cfg, FIELDS[id], el.value.trim());
    });
    if (document.getElementById('campaignRows')) cfg.schedule = JSON.parse(JSON.stringify(campaignData));
    if (document.getElementById('newsRows')) cfg.news = JSON.parse(JSON.stringify(newsData));
    document.querySelectorAll('[data-prov]').forEach(function (el) {
      var p = el.getAttribute('data-prov').split('.'); if (!cfg.provisions[+p[0]]) cfg.provisions[+p[0]] = {}; cfg.provisions[+p[0]][p[1]] = el.value.trim();
    });
    return cfg;
  }
  function refreshJson() { var ta = document.getElementById('configJson'); if (ta) ta.value = JSON.stringify(window.VMPB.config, null, 2); }
  function refreshHeroPreview() {
    var prev = document.getElementById('heroImgPreview'); if (!prev) return;
    prev.style.backgroundImage = window.VMPB.heroImage ? 'url("' + window.VMPB.heroImage + '")' : '';
  }
  function flashSaved(text) {
    var msg = document.getElementById('saveMsg') || document.getElementById('backupMsg');
    if (!msg) return;
    msg.textContent = text || '✔ Saved! Site pe apply ho gaya.';
    msg.classList.remove('d-none');
    setTimeout(function () { if (msg.id === 'saveMsg') msg.classList.add('d-none'); }, 4000);
  }
  function updateLastSaved() {
    var el = document.getElementById('lastSaved'); if (!el) return;
    var ts = null; try { ts = localStorage.getItem('vmpb_saved_at'); } catch (e) { /* ignore */ }
    el.textContent = ts ? ('Last saved: ' + ts) : 'Not saved yet';
  }
  function stampSaved() {
    try { localStorage.setItem('vmpb_saved_at', new Date().toLocaleString('en-IN')); } catch (e) { /* ignore */ }
    updateLastSaved();
  }

  /* ---------- Save / reset ---------- */
  on('saveBtn', 'click', function () {
    var cfg = collectForm();
    try { localStorage.setItem('vmpb_config', JSON.stringify(cfg)); }
    catch (e) { flashSaved('✖ Storage full! Images bahut heavy hain — kam ya chhoti images use karein.'); return; }
    window.VMPB.config = cfg;
    refreshJson(); stampSaved(); setDirty(false); flashSaved();
  });
  on('resetBtn', 'click', function () {
    if (!confirm('Sab content default pe wapas ho jaayega (password/backup nahi). Continue?')) return;
    localStorage.removeItem('vmpb_config');
    window.VMPB.config = JSON.parse(JSON.stringify(window.VMPB.defaults));
    fillForm(window.VMPB.config); refreshJson(); setDirty(false); flashSaved('↺ Default content wapas aa gaya.');
  });

  /* ---------- Hero image ---------- */
  on('heroImgInput', 'change', function (e) {
    var file = e.target.files && e.target.files[0]; var msg = document.getElementById('heroImgMsg');
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { msg.textContent = '✖ Image 2 MB se chhoti honi chahiye.'; return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        localStorage.setItem('vmpb_hero_image', reader.result);
        window.VMPB.heroImage = reader.result; refreshHeroPreview();
        msg.textContent = '✔ Image apply ho gayi. (Save ki zaroorat nahi)';
      } catch (err) { msg.textContent = '✖ Image bahut badi hai — chhoti image try karein.'; }
    };
    reader.readAsDataURL(file);
  });
  on('heroImgRemove', 'click', function () {
    localStorage.removeItem('vmpb_hero_image'); window.VMPB.heroImage = ''; refreshHeroPreview();
    document.getElementById('heroImgMsg').textContent = '↺ Default image wapas aa gayi.';
  });

  /* ---------- Danger zone ---------- */
  on('clearAllBtn', 'click', function () {
    if (!confirm('SAB admin data (content, hero image, password, backup timestamp) mit jaayega aur website default pe wapas aa jaayegi. Pakka?')) return;
    ['vmpb_config', 'vmpb_hero_image', 'vmpb_admin_pass', 'vmpb_saved_at'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } });
    window.VMPB.config = JSON.parse(JSON.stringify(window.VMPB.defaults));
    window.VMPB.heroImage = '';
    fillForm(window.VMPB.config); refreshHeroPreview(); refreshJson(); updateLastSaved(); setDirty(false);
    document.getElementById('clearMsg').textContent = '✔ Sab kuch default pe reset ho gaya.';
  });

  /* ---------- Admin login email ---------- */
  var emailField = document.getElementById('adminEmailField');
  if (emailField) emailField.value = currentEmail();
  on('updateEmailBtn', 'click', function () {
    var v = (document.getElementById('adminEmailField').value || '').trim();
    var em = document.getElementById('emailMsg');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { em.textContent = '✖ Sahi email daalein.'; return; }
    try { localStorage.setItem('vmpb_admin_email', v); em.textContent = '✔ Login email update ho gaya.'; }
    catch (e) { em.textContent = '✖ Save nahi ho paya — storage full ya blocked.'; }
  });

  /* ---------- Change password ---------- */
  on('changePassBtn', 'click', function () {
    var cur = document.getElementById('curPass').value, np = document.getElementById('newPass').value, np2 = document.getElementById('newPass2').value;
    var msg = document.getElementById('passMsg');
    if (cur !== currentPassword()) { msg.textContent = '✖ Current password galat hai.'; return; }
    if (np.length < 6) { msg.textContent = '✖ Naya password kam se kam 6 character ka ho.'; return; }
    if (np !== np2) { msg.textContent = '✖ Dono naye password match nahi karte.'; return; }
    localStorage.setItem('vmpb_admin_pass', np);
    document.getElementById('curPass').value = ''; document.getElementById('newPass').value = ''; document.getElementById('newPass2').value = '';
    msg.textContent = '✔ Password update ho gaya.';
  });

  /* ---------- Backup ---------- */
  on('downloadBtn', 'click', function () {
    var bundle = { config: window.VMPB.config, heroImage: window.VMPB.heroImage || '' };
    var blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = 'vmpb-backup.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    document.getElementById('backupMsg').textContent = '✔ Backup file download ho gayi.';
  });
  on('uploadFile', 'change', function (e) {
    var file = e.target.files && e.target.files[0]; var msg = document.getElementById('backupMsg');
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var data, cfg;
      try { data = JSON.parse(reader.result); cfg = data.config || data; }
      catch (err) { msg.textContent = '✖ File galat hai ya corrupt.'; return; }
      try {
        localStorage.setItem('vmpb_config', JSON.stringify(cfg)); window.VMPB.config = cfg;
        if (typeof data.heroImage === 'string' && data.heroImage) { localStorage.setItem('vmpb_hero_image', data.heroImage); window.VMPB.heroImage = data.heroImage; }
      } catch (err) { msg.textContent = '✖ Storage full! Backup mein images bahut heavy hain — kam ya chhoti images use karein.'; return; }
      fillForm(cfg); refreshHeroPreview(); refreshJson(); setDirty(false);
      msg.textContent = '✔ Backup restore ho gaya!';
    };
    reader.readAsText(file);
  });
  on('copyBtn', 'click', function () {
    var ta = document.getElementById('configJson'); ta.select();
    try { document.execCommand('copy'); flashSaved('✔ JSON copy ho gaya.'); } catch (e) { /* manual */ }
  });
  on('importBtn', 'click', function () {
    var cfg;
    try { cfg = JSON.parse(document.getElementById('configJson').value); }
    catch (e) { flashSaved('✖ JSON galat hai — check karke dobara paste karein.'); return; }
    try { localStorage.setItem('vmpb_config', JSON.stringify(cfg)); }
    catch (e) { flashSaved('✖ Storage full! Images bahut heavy hain — kam ya chhoti images use karein.'); return; }
    window.VMPB.config = cfg;
    fillForm(cfg); setDirty(false); flashSaved('✔ Import ho gaya! Site pe apply ho gaya.');
  });

  /* ---------- Init ---------- */
  buildProvisionEditors();
  fillForm(window.VMPB.config);
  refreshHeroPreview();
  refreshJson();
  updateLastSaved();
  setDirty(false);
})();
