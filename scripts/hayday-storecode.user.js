// ==UserScript==
// @name         Hayday Tracker - auto-fill Store Code
// @namespace    https://deadlygamist326.github.io/haydaytracker/
// @version      1.0
// @description  When you open the Supercell Store from the Hayday Tracker, types the chosen code into the "Redeem a Store Code" box. Never presses Submit.
// @match        https://store.supercell.com/hayday*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  var code = '';
  var m = /^sc:([A-Za-z0-9]{4,40})$/.exec(window.name || '');
  if (m) code = m[1];
  if (!code) { try { code = new URLSearchParams(location.search).get('sc') || ''; } catch (e) {} }
  if (!/^[A-Za-z0-9]{4,40}$/.test(code)) return;
  var tries = 0;
  var t = setInterval(function () {
    var i = document.querySelector('#redeem-code input');
    if (i) {
      clearInterval(t);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, code);
      i.dispatchEvent(new Event('input', { bubbles: true }));
      i.scrollIntoView({ block: 'center' });
      i.focus();
      try { window.name = ''; } catch (e) {}
    } else if (++tries > 80) { clearInterval(t); }   // gives up after ~20 s
  }, 250);
})();
