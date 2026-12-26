/* ============================================================
   Kalpana Inamdar — admin password reset via EMAIL OTP
   (EmailJS — no backend)
   ------------------------------------------------------------
   SETUP (see admin/README-otp.txt for full steps):
     1. Free account at https://www.emailjs.com
     2. Add an Email Service  -> copy the Service ID
     3. Create an Email Template with variables {{passcode}} {{time}} {{email}}
        -> copy the Template ID
     4. Account -> API Keys -> copy the Public Key
     5. Paste the 4 values below and set the recipient email.

   SECURITY NOTE: EmailJS runs in the browser, so the OTP is generated and
   checked client-side. This is a convenience recovery flow, NOT a hard
   security boundary (a determined user with dev-tools could bypass it).
   The real protection is the Hostinger directory password on /admin.
   ============================================================ */
(function () {
  'use strict';

  var EMAILJS = {
    publicKey:  'YOUR_EMAILJS_PUBLIC_KEY',
    serviceId:  'YOUR_EMAILJS_SERVICE_ID',
    templateId: 'YOUR_EMAILJS_TEMPLATE_ID',
    adminEmail: 'Kalpanainamdar67@gmail.com'   /* where the OTP is emailed */
  };

  var OTP_TTL_MS = 10 * 60 * 1000;   /* code valid for 10 minutes */
  var MAX_ATTEMPTS = 5;
  var RESEND_COOLDOWN_MS = 30 * 1000;
  var SEND_TIMEOUT_MS = 20 * 1000;

  var forgotBtn = document.getElementById('forgotBtn');
  if (!forgotBtn) return; /* not the login page */

  var loginBox = document.getElementById('loginBox');
  var panel = document.getElementById('resetPanel');
  var step1 = document.getElementById('rStep1');
  var step2 = document.getElementById('rStep2');
  var step3 = document.getElementById('rStep3');
  var msg = document.getElementById('rMsg');
  var sendBtn = document.getElementById('rSendBtn');
  var resendBtn = document.getElementById('rResendBtn');
  var verifyBtn = document.getElementById('rVerifyBtn');
  var updateBtn = document.getElementById('rUpdateBtn');
  var otpInput = document.getElementById('rOtp');
  var np = document.getElementById('rNewPass');
  var np2 = document.getElementById('rNewPass2');
  var backBtn = document.getElementById('rBackBtn');
  var adminPass = document.getElementById('adminPass');

  /* in-memory only (not localStorage) so the code isn't persisted */
  var state = { otp: null, expiry: 0, attempts: 0, sending: false, verified: false };

  function show(el, on) { if (el) el.classList.toggle('d-none', !on); }
  function setMsg(t, err) { msg.textContent = t || ''; msg.style.color = err ? '#ff8b8b' : '#7ee6a6'; }
  function isPlaceholder(v) { return !v || v.indexOf('YOUR_') === 0; }
  function configured() { return !isPlaceholder(EMAILJS.publicKey) && !isPlaceholder(EMAILJS.serviceId) && !isPlaceholder(EMAILJS.templateId); }
  function genOtp() {
    /* cryptographically-strong 6-digit code when available */
    try {
      var a = new Uint32Array(1);
      (window.crypto || window.msCrypto).getRandomValues(a);
      return String(a[0] % 1000000).padStart(6, '0');
    } catch (e) {
      return String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    }
  }
  function resetState() { state = { otp: null, expiry: 0, attempts: 0, sending: false, verified: false }; }

  /* Resend throttle persisted across Back/Forgot and reload (fix: cooldown bypass) */
  function lastSent() { try { return parseInt(sessionStorage.getItem('vmpb_otp_lastsent'), 10) || 0; } catch (e) { return 0; } }
  function stampSent() { try { sessionStorage.setItem('vmpb_otp_lastsent', String(Date.now())); } catch (e) { /* ignore */ } }

  function focusEl(el) { if (el) { try { el.focus(); } catch (e) { /* ignore */ } } }
  function goStep(n) {
    show(step1, n === 1); show(step2, n === 2); show(step3, n === 3);
    /* fix: move focus to the first control of the shown step */
    if (n === 1) focusEl(sendBtn);
    else if (n === 2) focusEl(otpInput);
    else if (n === 3) focusEl(np);
  }

  forgotBtn.addEventListener('click', function () {
    show(loginBox, false); show(panel, true); resetState(); setMsg(''); goStep(1);
  });
  backBtn.addEventListener('click', function () {
    show(panel, false); show(loginBox, true); resetState(); setMsg(''); focusEl(adminPass);
  });

  function sendCode() {
    if (state.sending) return;
    var since = Date.now() - lastSent();
    if (lastSent() && since < RESEND_COOLDOWN_MS) {
      setMsg('Thodi der ruk kar dobara try karein (' + Math.ceil((RESEND_COOLDOWN_MS - since) / 1000) + 's).', true); return;
    }
    if (!configured()) {
      setMsg('EmailJS abhi configure nahi hua. assets/js/otp-reset.js mein keys daalein (README-otp.txt dekhein).', true); return;
    }
    if (!window.emailjs) { setMsg('Email service load nahi hui — internet check karein.', true); return; }

    state.sending = true; setMsg('Code bheja ja raha hai…');
    var code = genOtp();
    var done = false;
    var timer = setTimeout(function () {
      if (done) return;
      done = true; state.sending = false;
      setMsg('✖ Email time-out ho gaya. Dobara try karein.', true);
    }, SEND_TIMEOUT_MS);

    window.emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
      passcode: code, time: '10 minutes', email: EMAILJS.adminEmail, to_email: EMAILJS.adminEmail
    }, { publicKey: EMAILJS.publicKey }).then(function () {
      if (done) return; done = true; clearTimeout(timer);
      state.otp = code; state.expiry = Date.now() + OTP_TTL_MS; state.attempts = 0;
      state.sending = false; state.verified = false; stampSent();
      setMsg('✔ Code registered email par bhej diya gaya. 10 minute ke andar daalein.');
      goStep(2);
    }).catch(function () {
      if (done) return; done = true; clearTimeout(timer);
      state.sending = false;
      setMsg('✖ Email nahi bhej paye. EmailJS config ya internet check karein.', true);
    });
  }
  sendBtn.addEventListener('click', sendCode);
  if (resendBtn) resendBtn.addEventListener('click', sendCode);

  function verifyCode() {
    if (!state.otp) { setMsg('Pehle code bhejein.', true); return; }
    if (Date.now() > state.expiry) { setMsg('Code expire ho gaya. Naya code bhejein.', true); resetState(); goStep(1); return; }
    if (state.attempts >= MAX_ATTEMPTS) { setMsg('Bahut zyada galat koshish. Naya code bhejein.', true); resetState(); goStep(1); return; }
    var entered = (otpInput.value || '').replace(/\s/g, '');
    if (entered.length === 6 && entered === state.otp) {
      state.verified = true;
      setMsg('✔ Verified. Ab naya password set karein.');
      goStep(3);
    } else {
      state.attempts++;
      setMsg('✖ Galat code. (' + (MAX_ATTEMPTS - state.attempts) + ' koshish bachi)', true);
    }
  }
  verifyBtn.addEventListener('click', verifyCode);

  function updatePassword() {
    if (!state.verified) { setMsg('Pehle code verify karein.', true); return; }
    if ((np.value || '').length < 6) { setMsg('Password kam se kam 6 character ka ho.', true); return; }
    if (np.value !== np2.value) { setMsg('Dono naye password match nahi karte.', true); return; }
    /* fix: only claim success if the write actually persisted */
    try {
      localStorage.setItem('vmpb_admin_pass', np.value);
    } catch (e) {
      setMsg('✖ Password save nahi ho paya — storage full ya blocked hai.', true);
      return;
    }
    resetState();
    np.value = ''; np2.value = ''; otpInput.value = '';
    setMsg('✔ Password badal gaya! Ab naye password se login karein.');
    setTimeout(function () { show(panel, false); show(loginBox, true); setMsg(''); focusEl(adminPass); }, 2600);
  }
  updateBtn.addEventListener('click', updatePassword);

  /* fix: Enter key submits the current reset step */
  if (otpInput) otpInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); verifyCode(); } });
  function passKey(e) { if (e.key === 'Enter') { e.preventDefault(); updatePassword(); } }
  if (np) np.addEventListener('keydown', passKey);
  if (np2) np2.addEventListener('keydown', passKey);
})();
