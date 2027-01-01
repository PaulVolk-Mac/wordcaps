/* WordCaps 2, start pages in English, German and Spanish. Runs in the browser only: nothing is sent, nothing is stored. */
(function () {
'use strict';
var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
function id(x) { return document.getElementById(x); }

/* ---- The few visible words, by the language of the page. English is the fallback. ---- */
var WORDS = {
  en: {
    pause: 'Pause', play: 'Play', film: ' the moving picture', preview: ' the preview',
    moved: 'The big word belongs to Focus and Punch here, so this is Focus now.',
    empty: 'Type a few words and they show up on the phone.'
  },
  de: {
    pause: 'Pause', play: 'Abspielen', film: ': bewegtes Bild', preview: ': Vorschau',
    moved: 'Ein großes Wort gibt es hier nur bei Fokus und Wucht, deshalb ist jetzt Fokus gewählt.',
    empty: 'Schreib ein paar Wörter, dann erscheinen sie auf dem Handy.'
  },
  es: {
    pause: 'Pausa', play: 'Reproducir', film: ': imagen en movimiento', preview: ': vista previa',
    moved: 'Aquí solo Focus y Punch tienen una palabra grande, por eso ahora está elegido Focus.',
    empty: 'Escribe unas palabras y aparecerán en el teléfono.'
  }
};
var T = WORDS[(document.documentElement.lang || 'en').slice(0, 2).toLowerCase()] || WORDS.en;

/* ---- Folded parts: a link to #faq, #vs and so on opens the part it points to ---- */
function reveal(hash, scroll) {
  var el = null;
  try { el = id(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
  if (!el) return;
  var opened = false;
  for (var n = el; n; n = n.parentElement) {
    if (n.tagName === 'DETAILS' && !n.open) { n.open = true; opened = true; }
  }
  if (opened && scroll) el.scrollIntoView({ behavior: 'instant' });
}
if (location.hash) reveal(location.hash, true);
window.addEventListener('hashchange', function () { reveal(location.hash, true); });
document.addEventListener('click', function (e) {
  var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
  if (!a) return;
  if (a.hasAttribute('data-mailself')) { e.preventDefault(); id('mailself').click(); return; }
  reveal(a.getAttribute('href'), false);
});

/* The still of the Look Studio film is fetched when its part is opened. */
(function () {
  var part = id('features'), v = part && part.querySelector('video[data-poster]');
  if (!v) return;
  function still() { if (part.open) v.poster = v.getAttribute('data-poster'); }
  part.addEventListener('toggle', still);
  still();
})();

/* ---- First scene: the loop starts after the page has loaded, and only if motion is welcome ---- */
(function () {
  var film = id('herofilm'), stop = id('filmstop');
  if (!film || !stop) return;
  var tall = window.matchMedia('(max-width: 800px)');
  var wanted = true, seen = true, ready = false;
  function label() {
    stop.textContent = wanted ? T.pause : T.play;
    stop.setAttribute('aria-label', stop.textContent + T.film);
  }
  function run() {
    if (!ready) return;
    if (wanted && seen) { var p = film.play(); if (p && p.catch) p.catch(function () {}); } else film.pause();
  }
  function source() {
    film.classList.remove('on');
    film.src = film.getAttribute(tall.matches ? 'data-tall' : 'data-wide');
    run();
  }
  function start() {
    if (ready || calm.matches || (navigator.connection && navigator.connection.saveData)) return;
    ready = true;
    source();
    if (tall.addEventListener) tall.addEventListener('change', source);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; run(); }).observe(film);
    }
  }
  film.addEventListener('playing', function () { film.classList.add('on'); stop.hidden = false; label(); });
  stop.addEventListener('click', function () { wanted = !wanted; label(); run(); });
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();

/* ---- Second scene: your own line on the phone ---- */
(function () {
  var line = id('line'), cap = id('cap'), chips = id('chips'), say = id('say'), stop = id('trystop');
  if (!line || !cap || !chips || !say || !stop) return;
  var MAX = 80;
  /* words: how many words stand on screen. big: this look has one big key word, as in the app. */
  var LOOKS = {
    focus: { words: 5, chars: 24, big: true },
    punch: { words: 5, chars: 24, big: true },
    marker: { words: 9, chars: 14 },
    box: { words: 9, chars: 14 },
    bar: { words: 9, chars: 24 }
  };
  /* data-big on the input names the big word of the preset line; without it, it is "word". */
  var look = 'focus', words = [], key = 1, picked = bare(line.getAttribute('data-big') || 'word'), groups = [];
  var g = 0, w = 0, timer = 0, typing = 0, spans = [];
  var playing = !calm.matches, seen = true;

  function bare(s) { return s.replace(/[.,!?;:"“”()]/g, '').toLowerCase(); }
  function read() { return line.value.slice(0, MAX).split(/\s+/).filter(Boolean); }

  function chooseKey() {
    var i;
    if (picked) for (i = 0; i < words.length; i++) if (bare(words[i]) === picked) { key = i; return; }
    picked = '';
    key = 0;
    for (i = 1; i < words.length; i++) if (bare(words[i]).length > bare(words[key]).length) key = i;
  }

  function group() {
    var rule = LOOKS[look], now = [], len = 0;
    groups = [];
    words.forEach(function (t, i) {
      if (now.length && (now.length >= rule.words || len + t.length > rule.chars)) { groups.push(now); now = []; len = 0; }
      now.push(i);
      len += t.length + 1;
    });
    if (now.length) groups.push(now);
  }

  /* As in the app: no comma or full stop after the big word or at the end of a group; "!" and "?" stay. */
  function shown(i) {
    var t = words[i], l = groups[g] || [], ends = i === l[l.length - 1] || (LOOKS[look].big && i === key);
    return ends && !/\.\.$/.test(t) ? t.replace(/[.,;:]+$/, '') || t : t;
  }

  function row(list, cls) {
    var r = document.createElement('span');
    r.className = 'row';
    list.forEach(function (i, n) {
      var s = document.createElement('span');
      s.className = 'w' + (cls ? ' ' + cls : '');
      s.textContent = shown(i);
      s.setAttribute('data-i', i);
      if (n) r.appendChild(document.createTextNode(' '));
      r.appendChild(s);
      spans[i] = s;
    });
    cap.appendChild(r);
    return r;
  }

  function draw() {
    spans = [];
    cap.textContent = '';
    cap.setAttribute('data-look', look);
    cap.classList.toggle('odd', g % 2 === 1); /* Punch tilts every second group the other way */
    var list = groups[g];
    if (!list) return;
    var at = LOOKS[look].big ? list.indexOf(key) : -1;
    if (at < 0) { row(list); return; }
    if (at > 0) row(list.slice(0, at));
    row([key], 'big');
    if (at < list.length - 1) row(list.slice(at + 1));
    var b = spans[key], room = cap.clientWidth, has = b.offsetWidth;
    b.classList.toggle('acc', /[\u00C0-\u00DD\u00E0-\u00FD]/.test(b.textContent)); /* dots and accents stay on the yellow */
    if (has > room && room > 0) {
      var size = parseFloat(getComputedStyle(b).fontSize) * room / has;
      b.style.fontSize = Math.max(13, size) + 'px';
      if (size < 13) { b.style.whiteSpace = 'normal'; b.style.maxWidth = '100%'; }
    }
  }

  /* Words up to position n of the group are spoken, n is the one being said. */
  function speak(n) {
    (groups[g] || []).forEach(function (i, k) {
      spans[i].classList.toggle('on', k <= n);
      spans[i].classList.toggle('now', k === n);
    });
  }

  function still() {
    clearTimeout(timer);
    g = 0;
    groups.forEach(function (l, i) { if (l.indexOf(key) >= 0) g = i; });
    draw();
    var l = groups[g] || [];
    speak(l.length - 1);
    if (!LOOKS[look].big) l.forEach(function (i) { spans[i].classList.toggle('now', i === key); });
  }

  function step() {
    clearTimeout(timer);
    if (!playing || !seen || !groups.length) return;
    if (g >= groups.length) g = 0;
    if (w === 0) draw();
    speak(w);
    var l = groups[g], wait = Math.min(620, 250 + 45 * words[l[w]].length);
    w++;
    if (w >= l.length) {
      w = 0;
      g++;
      wait += g >= groups.length ? 1300 : 350;
    }
    timer = setTimeout(step, wait);
  }

  function restart() {
    group();
    g = 0;
    w = 0;
    if (playing) step(); else still();
  }

  function paintChips() {
    chips.textContent = '';
    words.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = t.replace(/[.,;:]+$/, '') || t;
      b.setAttribute('data-i', i);
      chips.appendChild(b);
    });
    markChips();
  }

  /* Only looks with one big word show a chosen word. */
  function markChips() {
    Array.prototype.forEach.call(chips.children, function (b, n) { b.setAttribute('aria-pressed', String(LOOKS[look].big === true && n === key)); });
  }

  function choose(i) {
    if (!(i >= 0 && i < words.length)) return;
    key = i;
    picked = bare(words[i]);
    say.textContent = '';
    if (!LOOKS[look].big) {
      look = 'focus';
      var r = document.querySelector('input[name="look"][value="focus"]');
      if (r) r.checked = true;
      say.textContent = T.moved;
    }
    markChips();
    restart();
  }

  function update() {
    words = read();
    say.textContent = words.length ? '' : T.empty;
    chooseKey();
    paintChips();
    restart();
    if (!words.length) { clearTimeout(timer); cap.textContent = ''; }
  }

  function label() {
    stop.textContent = playing ? T.pause : T.play;
    stop.setAttribute('aria-label', stop.textContent + T.preview);
  }

  line.addEventListener('input', function () { clearTimeout(typing); typing = setTimeout(update, 250); });
  Array.prototype.forEach.call(document.querySelectorAll('input[name="look"]'), function (r) {
    r.addEventListener('change', function () {
      if (!r.checked || !LOOKS[r.value]) return;
      look = r.value;
      if (words.length) say.textContent = '';
      markChips();
      restart();
    });
  });
  function fromEvent(e) {
    var t = e.target.closest ? e.target.closest('[data-i]') : null;
    if (t) choose(Number(t.getAttribute('data-i')));
  }
  chips.addEventListener('click', fromEvent);
  cap.addEventListener('click', fromEvent);
  stop.addEventListener('click', function () {
    playing = !playing;
    label();
    if (playing) restart(); else still();
  });
  var first = document.querySelector('input[name="look"]:checked');
  if (first && LOOKS[first.value]) look = first.value;
  stop.hidden = false;
  label();
  update();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (l) {
      var now = l[l.length - 1].isIntersecting;
      if (now === seen) return;
      seen = now;
      if (seen && playing) restart();
    }).observe(cap);
  }
})();
})();
