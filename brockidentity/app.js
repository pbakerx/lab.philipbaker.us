/* Brock Institute identity presentation. Builds the page from logos.js; nothing to edit here
 * to add a mark. Everything that arrives from logos.js is set with textContent. */
(function () {
  'use strict';

  var LIST = window.BROCK_LOGOS || [];
  var T = window.BrockTile, IMG = T.BASE + 'img/';   // root-absolute: the page is also served at /brockidentity, no slash
  // The letter system. Change a label here and it changes everywhere on the page.
  var VIEWS = [
    { k: 'A', label: 'Primary',     file: function (no) { return IMG + no + '-a.jpg'; } },
    { k: 'B', label: 'Inspiration', file: function (no) { return IMG + no + '-b.png'; } },
    { k: 'C', label: 'On the hex',  file: function (no) { return IMG + no + '-c.png'; } }
  ];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function ratio(m) { return m.size ? m.size[0] / m.size[1] : 1075 / 1500; }

  /* ── hero ── */
  document.querySelectorAll('.n-count').forEach(function (n) { n.textContent = LIST.length; });

  /* ── votes: a thumbs up or down per mark, per browser ──
     The browser keeps a random voter id and its own votes in localStorage (no login, no cookie sent
     anywhere); each vote also goes to /api/brockvotes, which keeps the tally. A vote that cannot be
     sent stays queued and goes the next time the page is open. Nobody sees the counts here; they are
     on /brockidentity/tallies/. */
  var Votes = (function () {
    var KEY = 'brockidentity-votes-v1', API = '/api/brockvotes';
    var st = load(), busy = {}, groups = {};
    function load() {
      var o; try { o = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { o = {}; }
      if (!o || typeof o !== 'object') o = {};
      if (typeof o.id !== 'string' || !/^[a-z0-9-]{16,64}$/.test(o.id)) o.id = newId();
      o.votes = o.votes && typeof o.votes === 'object' ? o.votes : {};
      o.pending = o.pending && typeof o.pending === 'object' ? o.pending : {};
      return o;
    }
    function newId() {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      var a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
      return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
    function paint(no) {
      var g = groups[no], v = st.votes[no] || 'none';
      if (!g) return;
      g.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
    }
    function send(no) {
      if (busy[no] || !(no in st.pending)) return;
      var v = st.pending[no]; busy[no] = true;
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ voter: st.id, no: no, v: v }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); if (st.pending[no] === v) { delete st.pending[no]; save(); } })
        .catch(function () {})
        .then(function () { busy[no] = false; if (no in st.pending && st.pending[no] !== v) send(no); });
    }
    function pick(no, v) {
      var next = st.votes[no] === v ? 'none' : v;     // pressing your own vote again takes it back
      if (next === 'none') delete st.votes[no]; else st.votes[no] = next;
      st.pending[no] = next; save(); paint(no); send(no);
    }
    function buttons(no) {
      var g = el('div', 'vote'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Your vote on mark ' + no);
      [['up', 'Thumbs up'], ['down', 'Thumbs down']].forEach(function (d) {
        var b = el('button', 'vb ' + d[0]); b.type = 'button'; b.dataset.v = d[0];
        b.setAttribute('aria-label', d[1] + ' for mark ' + no); b.title = d[1];
        b.innerHTML = T.THUMB;                          // our own static icon, never data
        b.addEventListener('click', function () { pick(no, d[0]); });
        g.appendChild(b);
      });
      groups[no] = g; paint(no);
      return g;
    }
    save();
    function flush() { Object.keys(st.pending).forEach(send); }
    setTimeout(flush, 1500);
    addEventListener('online', flush);
    return { buttons: buttons };
  })();

  /* ── the index and the sections ── */
  var ol = document.querySelector('.index ol');
  var host = document.getElementById('marks');
  var sections = [];

  LIST.forEach(function (m, idx) {
    var ar = ratio(m), wide = ar > 1.6;   // a panorama: rail and tile sit side by side instead
    var given = m.name ? T.glue(m.name) : '', name = given || ('Mark ' + m.no);

    // index entry: the number only, so the opening screen gives nothing away
    var li = el('li'); li.style.setProperty('--i', idx);
    var a = el('a', null, m.no); a.href = '#m' + m.no; a.setAttribute('aria-label', 'Mark ' + m.no);
    li.appendChild(a); ol.appendChild(li);

    // section
    var sec = el('section', 'mk' + (wide ? ' wide' : ''));
    sec.id = 'm' + m.no;
    sec.style.setProperty('--ar', ar);
    sec.setAttribute('aria-label', 'Mark ' + m.no + ', ' + name);

    var rail = el('div', 'rail');
    rail.appendChild(el('div', 'no', m.no));
    rail.appendChild(el('span', 'code', 'Mark ' + m.no));
    if (given) rail.appendChild(el('h2', null, given));
    if (m.tag) rail.appendChild(el('span', 'tag', m.tag));
    rail.appendChild(Votes.buttons(m.no));
    sec.appendChild(rail);

    var fig = el('figure', 'stage');
    var tile = el('button', 'tile'); tile.type = 'button';
    tile.setAttribute('aria-label', 'Enlarge ' + m.no + 'A, ' + VIEWS[0].label.toLowerCase());
    tile.appendChild(el('span', 'ab', m.no + 'A'));
    var img = el('img'); img.src = VIEWS[0].file(m.no); img.loading = 'lazy'; img.decoding = 'async';
    if (m.size) { img.width = m.size[0]; img.height = m.size[1]; }
    img.alt = 'Mark ' + m.no + ', ' + name + ': ' + VIEWS[0].label.toLowerCase() + ' tile';
    tile.appendChild(img);
    tile.addEventListener('click', function () { openLB(idx, 0); });
    fig.appendChild(tile);

    // a quiet way out from any mark: back to the opening screen, or on to the tallies
    var nav = el('nav', 'tile-nav'); nav.setAttribute('aria-label', 'Leave mark ' + m.no);
    var home = el('a', null, 'Home'); home.href = '#top';
    var sheet = el('a', null, 'Contact sheet'); sheet.href = '/brockidentity/contact-sheet/';
    var tal = el('a', null, 'See the tallies'); tal.href = '/brockidentity/tallies/';
    nav.appendChild(home); nav.appendChild(sheet); nav.appendChild(tal); fig.appendChild(nav);

    var cap = el('figcaption', 'under');
    var ths = el('div', 'ths');
    [1, 2].forEach(function (v) {
      var th = el('button', 'th'); th.type = 'button';
      th.setAttribute('aria-label', 'Enlarge ' + m.no + VIEWS[v].k + ', ' + VIEWS[v].label.toLowerCase());
      var box = el('span', 'box');
      var ti2 = el('img'); ti2.src = VIEWS[v].file(m.no); ti2.loading = 'lazy'; ti2.decoding = 'async';
      ti2.alt = 'Mark ' + m.no + ', ' + VIEWS[v].label.toLowerCase();
      box.appendChild(ti2); th.appendChild(box);
      var lab = el('span', 'lab'); lab.appendChild(el('b', null, m.no + VIEWS[v].k)); lab.appendChild(document.createTextNode(VIEWS[v].label));
      th.appendChild(lab);
      th.addEventListener('click', function () { openLB(idx, v); });
      ths.appendChild(th);
    });
    cap.appendChild(ths);
    fig.appendChild(cap);
    sec.appendChild(fig);

    host.appendChild(sec);
    sections.push(sec);

  });

  /* ── reveal: a section animates in once its tile has arrived ── */
  function reveal(sec) {
    var img = sec.querySelector('.tile img'), done = false;
    function go() { if (!done) { done = true; sec.classList.add('in'); } }
    if (img.complete && img.naturalWidth) return go();
    img.addEventListener('load', go); img.addEventListener('error', go);
    setTimeout(go, 1600);
  }
  if (reduce || !('IntersectionObserver' in window)) {
    sections.forEach(function (s) { s.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); reveal(en.target); } });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  // hero entrance, once the type has loaded (or after a moment, if it is slow)
  var started = false;
  function start() { if (!started) { started = true; requestAnimationFrame(function () { document.body.classList.add('go'); }); } }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
  setTimeout(start, 1200);

  // a link to #m07 still lands on 07, even though the sections are built after load
  if (/^#m\d+/.test(location.hash)) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(function () { target.scrollIntoView({ behavior: 'auto' }); });
  }

  /* ── the dock: previous / number / next, plus ← → and J K ── */
  var dock = document.querySelector('.dock');
  var dockN = dock.querySelector('.dock-n b');
  var prevB = dock.querySelector('[data-go="-1"]'), nextB = dock.querySelector('[data-go="1"]');
  // the last mark's number, not the count: the numbers skip (17 became 01's tile), and 18 of 17 would read wrong
  dock.querySelector('.dock-n span').textContent = '/ ' + (LIST.length ? LIST[LIST.length - 1].no : '0');
  var current = -1, hero = document.querySelector('.hero');

  function where() {
    var line = innerHeight * 0.45, at = -1;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= line) at = i; else break;
    }
    return at;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      current = where();
      var past = hero.getBoundingClientRect().bottom < innerHeight * 0.4;
      dock.classList.toggle('on', past);
      var shown = Math.max(current, 0);
      dockN.textContent = LIST[shown] ? LIST[shown].no : '';
      prevB.disabled = current <= 0;
      nextB.disabled = current >= sections.length - 1;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  function go(step) {
    var i = Math.min(Math.max(current + step, 0), sections.length - 1);
    if (current < 0 && step < 0) i = 0;
    var s = sections[i]; if (!s) return;
    s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + s.id);
  }
  prevB.addEventListener('click', function () { go(-1); });
  nextB.addEventListener('click', function () { go(1); });
  addEventListener('keydown', function (e) {
    if (lb.open || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === 'ArrowRight' || e.key === 'j' || e.key === 'J') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'k' || e.key === 'K') { e.preventDefault(); go(-1); }
  });

  /* ── the lightbox: A, B and C of one mark, large ── */
  var lb = document.querySelector('.lb');
  var lbBox = lb.querySelector('.lb-img'), lbImg = lbBox.querySelector('img');
  var lbCap = lb.querySelector('.lb-cap'), lbPick = lb.querySelector('.lb-pick');
  var lbAt = { m: 0, v: 0 };
  VIEWS.forEach(function (V, v) {
    var b = el('button'); b.type = 'button';
    b.appendChild(el('b', null, V.k)); b.appendChild(document.createTextNode(V.label));
    b.addEventListener('click', function () { show(v); });
    lbPick.appendChild(b);
  });
  function show(v) {
    lbAt.v = (v + VIEWS.length) % VIEWS.length;
    var m = LIST[lbAt.m], V = VIEWS[lbAt.v];
    lbBox.classList.toggle('paper', lbAt.v > 0);
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    lbImg.src = V.file(m.no);
    lbImg.alt = 'Mark ' + m.no + ', ' + (m.name || '') + ': ' + V.label.toLowerCase();
    lbCap.textContent = '';
    lbCap.appendChild(el('b', null, m.no + V.k));
    lbCap.appendChild(document.createTextNode('  ' + V.label + (m.name ? '  ·  ' + m.name : '')));
    lbPick.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === lbAt.v)); });
  }
  function openLB(mIdx, v) {
    lbAt.m = mIdx; show(v);
    if (!lb.open) lb.showModal();
  }
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-fig')) lb.close();
  });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(lbAt.v + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(lbAt.v - 1); }
  });
})();
