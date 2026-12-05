/* Dzignex contact form: sends each request straight into the Dzignex CRM as a new prospect.
   The key below is Supabase's public (publishable) key: it only allows calling submit_lead,
   which validates the input and cannot read any data. */
(function () {
  'use strict';

  var ENDPOINT = 'https://yesgsranbmgqijraxjqs.supabase.co/rest/v1/rpc/submit_lead';
  var PUBLIC_KEY = 'sb_publishable_0kCEtRuwlQElviSetZksGQ_BLZqUshQ';
  var EMAIL = 'hello@dzignex.me';
  var SERVICES = [['branding', 'Branding & Visual Identity'], ['packaging', 'Packaging Design'], ['social_media', 'Social Media & Content Creation'], ['web', 'Website Building'], ['video', 'Motion & Video Editing']];

  var css = [
    '.dzx-contact-fab{position:fixed;right:22px;bottom:22px;z-index:2147483000;display:flex;align-items:center;gap:8px;padding:11px 18px;border:1px solid #ffffff59;border-radius:999px;background:#1d1d1fd9;color:#fff;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);box-shadow:0 12px 30px -10px #0000008c;transition:transform .2s cubic-bezier(.22,1,.36,1)}',
    '.dzx-contact-fab:hover{transform:translateY(-2px)}',
    '.dzx-contact-fab i{width:8px;height:8px;border-radius:50%;background:#34c75a;box-shadow:0 0 0 3px #34c75a40}',
    '.dzx-contact{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;padding:16px;background:#0000004d;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font:14px/1.45 Inter,system-ui,sans-serif;color:#1d1d1f;animation:dzx-fade .25s ease both}',
    '.dzx-contact[hidden]{display:none}',
    '.dzx-win{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;border:1px solid #ffffffb3;border-radius:16px;background:#f5f5f7f2;backdrop-filter:blur(30px) saturate(190%);-webkit-backdrop-filter:blur(30px) saturate(190%);box-shadow:0 40px 90px -30px #000000a6,0 0 0 .5px #0000002e;animation:dzx-pop .35s cubic-bezier(.22,1,.36,1) both}',
    '.dzx-bar{position:sticky;top:0;display:flex;align-items:center;gap:8px;padding:13px 16px;border-bottom:1px solid #0000000f;background:#ececeef2;border-radius:16px 16px 0 0}',
    '.dzx-bar b{flex:1;text-align:center;margin-right:52px;font-size:13px;color:#4a4a4f}',
    '.dzx-dot{width:12px;height:12px;border:0;border-radius:50%;padding:0;cursor:pointer}',
    '.dzx-body{display:grid;gap:12px;padding:20px}',
    '.dzx-body h2{margin:0;font-size:22px;letter-spacing:-.01em}',
    '.dzx-body p{margin:0;color:#6e6e73}',
    '.dzx-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.dzx-body label{display:grid;gap:5px;font-size:12px;font-weight:600;color:#6e6e73}',
    '.dzx-body input,.dzx-body select,.dzx-body textarea{font-weight:400;width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #0000001a;border-radius:10px;background:#fff;font:inherit;color:#1d1d1f;outline:none}',
    '.dzx-body input:focus,.dzx-body select:focus,.dzx-body textarea:focus{border-color:#007aff;box-shadow:0 0 0 3px #007aff33}',
    '.dzx-body textarea{min-height:120px;resize:vertical}',
    '.dzx-trap{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}',
    '.dzx-send{justify-self:start;padding:11px 22px;border:0;border-radius:999px;background:linear-gradient(180deg,#2b95ff,#007aff);color:#fff;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px -8px #007aff99}',
    '.dzx-send:disabled{opacity:.6;cursor:wait}',
    '.dzx-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}',
    '.dzx-foot a{color:#007aff;font-size:13px;text-decoration:none}',
    '.dzx-msg{font-size:13px;font-weight:600}',
    '.dzx-msg.err{color:#d70015}',
    '.dzx-done{display:grid;gap:10px;place-items:center;padding:36px 20px;text-align:center}',
    '.dzx-done span{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:#34c75a;color:#fff;font-size:28px}',
    '@media (max-width:520px){.dzx-row{grid-template-columns:1fr}.dzx-contact-fab{right:14px;bottom:92px}}',
    '@keyframes dzx-fade{from{opacity:0}}',
    '@keyframes dzx-pop{from{opacity:0;transform:translateY(14px) scale(.97)}}',
    '@media (prefers-reduced-motion:reduce){.dzx-contact,.dzx-win{animation:none}}'
  ].join('');

  var el = function (html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  var lastFocus = null;

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var overlay = el(
    '<div class="dzx-contact" hidden role="dialog" aria-modal="true" aria-labelledby="dzx-title">' +
      '<div class="dzx-win">' +
        '<div class="dzx-bar">' +
          '<button type="button" class="dzx-dot" data-close aria-label="Close" style="background:#ff5f57"></button>' +
          '<span class="dzx-dot" style="background:#fac900"></span><span class="dzx-dot" style="background:#34c75a"></span>' +
          '<b>New message</b>' +
        '</div>' +
        '<form class="dzx-body" novalidate>' +
          '<h2 id="dzx-title">Let’s work together</h2>' +
          '<p>Tell me about your project. I usually reply within 24 hours.</p>' +
          '<div class="dzx-row">' +
            '<label>Name<input name="name" autocomplete="name" required maxlength="120"></label>' +
            '<label>Email<input name="email" type="email" autocomplete="email" required maxlength="200"></label>' +
          '</div>' +
          '<div class="dzx-row">' +
            '<label><span>Company <span style="font-weight:400">(optional)</span></span><input name="company" autocomplete="organization" maxlength="120"></label>' +
            '<label><span>Phone <span style="font-weight:400">(optional)</span></span><input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>' +
          '</div>' +
          '<label>What do you need?<select name="service">' + SERVICES.map(function (s) { return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('') + '</select></label>' +
          '<label>Message<textarea name="message" required maxlength="4000" placeholder="A few words about your brand, timing and budget…"></textarea></label>' +
          '<label class="dzx-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
          '<div class="dzx-foot"><button class="dzx-send" type="submit">Send message</button><a href="mailto:' + EMAIL + '">or email ' + EMAIL + '</a></div>' +
          '<div class="dzx-msg" role="status" aria-live="polite"></div>' +
        '</form>' +
      '</div>' +
    '</div>'
  );
  var fab = el('<button type="button" class="dzx-contact-fab"><i></i>Start a project</button>');
  document.body.appendChild(overlay);
  document.body.appendChild(fab);

  var form = overlay.querySelector('form');
  var msg = overlay.querySelector('.dzx-msg');
  var send = overlay.querySelector('.dzx-send');

  var open = function () {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    setTimeout(function () { form.elements.name.focus(); }, 50);
  };
  var close = function () {
    overlay.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  fab.addEventListener('click', open);
  overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) close(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var v = function (k) { return f[k].value.trim(); };
    msg.className = 'dzx-msg err';
    if (v('name').length < 2) { msg.textContent = 'Please enter your name.'; return f.name.focus(); }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) { msg.textContent = 'Please enter a valid email.'; return f.email.focus(); }
    if (v('message').length < 5) { msg.textContent = 'Please write a short message.'; return f.message.focus(); }
    send.disabled = true;
    msg.className = 'dzx-msg';
    msg.textContent = 'Sending…';
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: PUBLIC_KEY },
      body: JSON.stringify({ p_name: v('name'), p_email: v('email'), p_message: v('message'), p_phone: v('phone') || null, p_company: v('company') || null, p_service: f.service.value, p_website: f.website.value || null })
    }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.message || 'error'); });
      form.replaceWith(el('<div class="dzx-done"><span>✓</span><h2 style="margin:0">Message sent</h2><p style="margin:0;color:#6e6e73">Thanks ' + v('name').replace(/[<>&"]/g, '') + ', I’ll get back to you very soon.</p></div>'));
    }).catch(function (err) {
      send.disabled = false;
      msg.className = 'dzx-msg err';
      msg.textContent = /Trop de demandes/.test(err.message) ? 'You just sent a message. Please wait a couple of minutes.' : 'Could not send right now. Please email ' + EMAIL + '.';
    });
  });

  window.dzignexContact = { open: open, close: close };
}());
