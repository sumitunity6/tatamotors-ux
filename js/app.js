(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $('#stage'), viewport = $('#viewport'), PW = 1280;

  /* ---- Fit 1280x800 stage into any window ---- */
  function scale() { return Math.min(window.innerWidth / PW, window.innerHeight / 800); }
  function fit() {
    stage.style.setProperty('--s', scale());
    var lb = Math.abs(window.innerWidth / window.innerHeight - PW / 800) > 0.03;
    stage.style.setProperty('--r', lb ? '18px' : '0');
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit); fit();

  /* ---- Panels: 0 = specification (left), 1 = home, 2 = video grid (right) ---- */
  var idx = 1;
  function go(i) {
    idx = Math.max(0, Math.min(2, i));
    stage.style.setProperty('--i', idx);
    stage.style.setProperty('--dx', '0px');
    stage.dataset.panel = idx;
    if (idx !== 0) { var sc = $('#spec-scroll'); setTimeout(function () { sc.scrollTop = 0; }, 560); }
  }
  go(1);
  document.querySelectorAll('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () { go(+b.dataset.goto); });
  });
  document.addEventListener('keydown', function (e) {
    if (!$('#player').hidden) { if (e.key === 'Escape') closePlayer(); return; }
    if (e.key === 'ArrowLeft') go(idx - 1);   // move to the screen on the left
    if (e.key === 'ArrowRight') go(idx + 1);  // move to the screen on the right
  });

  /* ---- Swipe (touch, pen and mouse drag) ---- */
  var sx = 0, sy = 0, st = 0, axis = null, active = false, pid = null, moved = false;
  // allowed finger direction per panel: home both ways; spec (left) only finger-left to return; video (right) only finger-right to return
  function limits() { return idx === 1 ? [-1, 1] : idx === 0 ? [-1, 0] : [0, 1]; }
  viewport.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('a')) return;
    active = true; axis = null; moved = false; sx = e.clientX; sy = e.clientY; st = performance.now(); pid = e.pointerId;
  });
  viewport.addEventListener('pointermove', function (e) {
    if (!active || e.pointerId !== pid) return;
    var s = scale(), dx = (e.clientX - sx) / s, dy = (e.clientY - sy) / s;
    if (!axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis === 'x') { viewport.setPointerCapture(pid); viewport.classList.add('dragging'); }
    }
    if (axis !== 'x') return;
    moved = true;
    var lim = limits(), lo = lim[0], hi = lim[1], v = dx;
    if (v < 0 && lo === 0) v = v * 0.12;           // rubber band
    if (v > 0 && hi === 0) v = v * 0.12;
    stage.style.setProperty('--dx', v + 'px');
  });
  function end(e) {
    if (!active || (e && e.pointerId !== pid)) return;
    active = false;
    viewport.classList.remove('dragging');
    if (axis !== 'x') return;
    var dx = ((e.clientX || sx) - sx) / scale(), dt = Math.max(1, performance.now() - st), vel = dx / dt;
    var fast = Math.abs(vel) > 0.5 && Math.abs(dx) > 40, far = Math.abs(dx) > 160;
    var lim = limits();
    if ((fast || far) && dx < 0 && lim[0] === -1) go(idx + 1);       // swipe left  -> content moves left  -> next panel
    else if ((fast || far) && dx > 0 && lim[1] === 1) go(idx - 1);   // swipe right -> content moves right -> previous panel
    else go(idx);
  }
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', function (e) { end(e); });
  // a drag should never trigger a tap on a video card
  viewport.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

  /* ---- Videos ---- */
  var VIDEOS = [
    ['video-1', 'Better Always showcase', '1:41', '50% 50%'],
    ['video-2', 'EV truck', '0:06', '55% 62%'],
    ['video-3', 'Smart cockpit', '0:06', '50% 58%'],
    ['video-4', 'Urban truck', '0:06', '50% 62%'],
    ['video-5', 'Night route', '0:06', '50% 50%'],
    ['video-6', 'Quarry duty', '0:06', '50% 50%']
  ];
  var grid = $('#vgrid');
  grid.innerHTML = VIDEOS.map(function (v, i) {
    return '<button class="vcard" type="button" data-v="' + i + '">' +
      '<span class="vthumb"><img src="assets/img/' + v[0] + '.jpg" alt="" draggable="false" style="object-position:' + v[3] + '">' +
      '<span class="vplay"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></span>' +
      '<span class="vdur">' + v[2] + '</span></span>' +
      '<span class="vtitle">' + v[1] + '</span></button>';
  }).join('');

  var player = $('#player'), vid = $('#vid'), lastCard = null;
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.vcard'); if (!b) return;
    var v = VIDEOS[+b.dataset.v]; lastCard = b;
    $('#player-title').textContent = v[1];
    vid.poster = 'assets/img/' + v[0] + '.jpg';
    vid.src = 'assets/video/' + v[0] + '.mp4';
    player.hidden = false;
    $('#player-close').focus({ preventScroll: true });
    var p = vid.play(); if (p && p.catch) p.catch(function () {});
  });
  function closePlayer() {
    vid.pause(); vid.removeAttribute('src'); vid.load();
    player.hidden = true;
    if (lastCard) lastCard.focus({ preventScroll: true });
  }
  $('#player-close').addEventListener('click', closePlayer);
})();
