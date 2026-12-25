// ==UserScript==
// @name         Hayday Tracker - auto-fill Store Code
// @namespace    https://deadlygamist326.github.io/haydaytracker/
// @version      1.3
// @description  When you open the Supercell Store from the Hayday Tracker, types the chosen code into the "Redeem a Store Code" box. Never presses Submit.
// @match        https://store.supercell.com/hayday*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  // Read the code immediately (the Store page may rewrite the URL later)
  var code = '';
  try { code = new URLSearchParams(location.search).get('sc') || ''; } catch (e) {}
  if (!code) { var h = /[#&]sc=([A-Za-z0-9]{4,40})/.exec(location.hash || ''); if (h) code = h[1]; }   // survives server redirects that drop the query
  if (!code) { var m = /^sc:([A-Za-z0-9]{4,40})$/.exec(window.name || ''); if (m) code = m[1]; }
  if (!code) { try { code = sessionStorage.getItem('hdtrk-sc') || ''; } catch (e) {} }
  if (!/^[A-Za-z0-9]{4,40}$/.test(code)) return;
  try { sessionStorage.setItem('hdtrk-sc', code); } catch (e) {}
  var log = function () { try { console.log.apply(console, ['[hayday-autofill]'].concat([].slice.call(arguments))); } catch (e) {} };
  log('code received:', code);
  var toast = null;
  var say = function (txt, ms) {
    try {
      if (!toast) { toast = document.createElement('div'); toast.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;background:#1b1b1b;color:#fff;font:600 14px system-ui,sans-serif;padding:8px 12px;border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.4);'; (document.documentElement || document.body).appendChild(toast); }
      toast.textContent = txt; if (ms) setTimeout(function () { try { toast.remove(); toast = null; } catch (e) {} }, ms);
    } catch (e) {}
  };
  say('Hayday Tracker: waiting for the redeem box (' + code + ')…');
  // The Store page is server-rendered and then "hydrated" by React, which can wipe a value typed too early.
  // So: wait for the page to finish loading, fill, and keep re-checking for a few seconds.
  var loaded = document.readyState === 'complete';
  window.addEventListener('load', function () { loaded = true; setTimeout(function () {}, 0); });
  var setVal = function (i) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, code);
    i.dispatchEvent(new Event('input', { bubbles: true }));
  };
  var tries = 0, filledAt = 0, stable = 0;
  var t = setInterval(function () {
    tries++;
    var i = document.querySelector('#redeem-code input');
    if (!i) { if (tries === 40) log('redeem box not found yet…'); if (tries > 160) { clearInterval(t); log('gave up: redeem box never appeared'); say('Hayday Tracker: redeem box not found', 6000); } return; }
    if (!loaded) return;
    if (i.value !== code) {
      stable = 0; setVal(i);
      if (!filledAt) { i.scrollIntoView({ block: 'center' }); filledAt = tries; log('filled'); say('✓ Code ' + code + ' filled — press Submit'); }
      else log('value was reset by the page, filled again');
    } else {
      stable++;
      if (stable >= 12) {   // ~3 s of the code staying in the box
        clearInterval(t); i.focus();
        try { sessionStorage.removeItem('hdtrk-sc'); window.name = ''; } catch (e) {}
        log('done'); say('✓ Code ' + code + ' filled — press Submit', 6000);
      }
    }
    if (tries > 200) { clearInterval(t); }
  }, 250);
})();
