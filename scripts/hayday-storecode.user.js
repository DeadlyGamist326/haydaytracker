// ==UserScript==
// @name         Hayday Tracker - auto-fill Store Code
// @namespace    https://deadlygamist326.github.io/haydaytracker/
// @version      1.1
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
  if (!code) { var m = /^sc:([A-Za-z0-9]{4,40})$/.exec(window.name || ''); if (m) code = m[1]; }
  if (!code) { try { code = sessionStorage.getItem('hdtrk-sc') || ''; } catch (e) {} }
  if (!/^[A-Za-z0-9]{4,40}$/.test(code)) return;
  try { sessionStorage.setItem('hdtrk-sc', code); } catch (e) {}
  var tries = 0;
  var t = setInterval(function () {
    var i = document.querySelector('#redeem-code input');
    if (i) {
      clearInterval(t);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, code);
      i.dispatchEvent(new Event('input', { bubbles: true }));
      i.scrollIntoView({ block: 'center' });
      i.focus();
      try { sessionStorage.removeItem('hdtrk-sc'); window.name = ''; } catch (e) {}
    } else if (++tries > 120) { clearInterval(t); }   // gives up after ~30 s
  }, 250);
})();
