// Nook & Nest landing page: the film of the inside, and the inline sign-up.
(function () {
  // Sign-up: ask Mailchimp in the background so the visitor stays on the page.
  // If that fails for any reason, fall back to the normal form post in a new tab.
  [].slice.call(document.querySelectorAll('form.signup')).forEach(function (form, i) {
    var note = form.querySelector('.note'), btn = form.querySelector('button'), sent = false;
    form.addEventListener('submit', function (e) {
      if (sent) return;                                   // second pass: let the plain post through
      e.preventDefault();
      var email = form.querySelector('input[type=email]').value.trim();
      var cb = 'nnSignup' + i + '_' + Date.now(), s = document.createElement('script'), done = false;
      var url = form.action.replace('/post?', '/post-json?') + '&EMAIL=' + encodeURIComponent(email) + '&c=' + cb;
      function fallback() { if (done) return; done = true; cleanup(); sent = true; form.submit(); note.textContent = 'Finish signing up in the tab that just opened.'; btn.disabled = false; }
      function cleanup() { try { delete window[cb]; } catch (x) { window[cb] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); }
      btn.disabled = true; note.className = 'note'; note.textContent = 'Adding you to the list…';
      window[cb] = function (res) {
        if (done) return; done = true; cleanup(); btn.disabled = false;
        if (res && res.result === 'success') { note.className = 'note ok'; note.textContent = 'You are on the list. We will be in touch before we open.'; form.reset(); }
        else {
          var msg = (res && res.msg ? String(res.msg) : '').replace(/<[^>]*>/g, '').replace(/^\d+\s*-\s*/, '');
          note.textContent = /already subscribed/i.test(msg) ? 'That email is already on the list.' : (msg || 'That did not go through. Check the address and try again.');
        }
      };
      s.onerror = fallback; s.src = url; document.body.appendChild(s);
      setTimeout(fallback, 8000);
    });
  });
})();

// Film of the inside: silent, always playing, no controls. Browsers sometimes hold a video back
// (a phone in low power mode, a tab opened in the background), so start it again at the first chance.
(function () {
  var v = document.getElementById('inside');
  if (!v) return;
  v.muted = true;
  function go() { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
  go();
  v.addEventListener('canplay', go);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
  ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(function (e) { window.addEventListener(e, go, { passive: true }); });
})();
