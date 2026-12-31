/* Lucian UX/UI Prompt 요소 스크립트를 함수로 감쌌습니다. MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/ */
window.LUI = (function () {
  'use strict';
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ── Lucian UX/UI Prompt #435 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#435
     토스트 알림. 조정: show(문구, { type:'ok'|'err', action:{label, onClick}, life })로 띄우고,
     '실행 취소' 자리는 동작 버튼(예: 드라이브에서 열기)으로 씁니다. 쌓기·펼치기·밀어서 닫기는 원본 그대로 */
  function toaster(root) {
    var rg = root.querySelector('.u435-rg');
    var H = 56, GAP = 8, MAX = 3;
    var toasts = [], open = false, paused = false;

    function layout() {
      var live = toasts.filter(function (t) { return !t.gone; }), n = live.length;
      live.forEach(function (t, k) {
        var i = n - 1 - k;
        var y = open ? -i * (H + GAP) : -i * 11, s = open ? 1 : 1 - i * 0.055;
        t.el.style.setProperty('--y', y + 'px');
        t.el.style.setProperty('--s', s.toFixed(3));
        t.el.style.setProperty('--o', i < MAX ? 1 : 0);
        t.el.style.zIndex = String(20 - i);
        t.el.classList.toggle('is-back', !open && i > 0);
      });
      rg.style.height = (open && n > 1 ? n * H + (n - 1) * GAP : H + 20) + 'px';
    }
    function timer(t) {
      clearTimeout(t.tm);
      t.t0 = Date.now();
      if (!paused) t.tm = setTimeout(function () { dismiss(t); }, t.left);
    }
    function bar(t, ms) {
      t.el.querySelector('.u435-pb').innerHTML = '<i style="animation-duration:' + ms + 'ms"></i>';
      t.left = ms;
      timer(t);
    }
    function show(text, o) {
      o = o || {};
      var err = o.type === 'err';
      var el = document.createElement('div');
      el.className = 'u435-t' + (err ? ' is-err' : '');
      el.setAttribute('role', err ? 'alert' : 'status');
      el.title = text;
      var icon = err ? '<path d="M12 6.5v7M12 17.3v.2"/>' : '<path d="m6 12.5 4 4 8-9"/>';
      el.innerHTML = '<span class="u435-ic" aria-hidden="true"><span class="ok"><svg viewBox="0 0 24 24">' + icon + '</svg></span></span>' +
        '<span class="u435-tx"><b></b></span><button type="button" class="u435-un" hidden></button><button type="button" class="u435-x" aria-label="알림 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><span class="u435-pb" aria-hidden="true"></span>';
      el.querySelector('.u435-tx b').textContent = text;
      var t = { el: el };
      if (o.action) {
        var a = el.querySelector('.u435-un');
        a.hidden = false;
        a.textContent = o.action.label;
        a.addEventListener('click', function () { o.action.onClick(); dismiss(t); });
      }
      el.querySelector('.u435-x').addEventListener('click', function () { dismiss(t); });
      swipe(t);
      toasts.push(t);
      if (!rm) {
        el.classList.add('is-in');
        el.style.setProperty('--y', '84px'); el.style.setProperty('--s', '.9'); el.style.setProperty('--o', '0');
        el.style.transition = 'none';
        rg.appendChild(el);
        void el.offsetWidth;
        el.style.transition = '';
      } else rg.appendChild(el);
      bar(t, o.life || (err ? 8000 : 5000));
      var live = toasts.filter(function (x) { return !x.gone; });
      if (live.length > MAX) dismiss(live[0], 0, true);
      layout();
      return t;
    }
    // 닫기: 옆으로 밀었으면 그 속도 그대로 날아가고, 아니면 살짝 가라앉으며 흐려집니다
    function dismiss(t, dir, quiet) {
      if (t.gone) return;
      t.gone = true;
      clearTimeout(t.tm);
      var el = t.el;
      if (el.contains(document.activeElement)) {
        var other = toasts.filter(function (x) { return !x.gone; }).pop();
        if (other) other.el.querySelector('.u435-x').focus({ preventScroll: true });
        else document.activeElement.blur();
      }
      el.style.pointerEvents = 'none';
      var done = function () { el.remove(); var i = toasts.indexOf(t); if (i >= 0) toasts.splice(i, 1); };
      layout();
      if (rm || !el.animate) { done(); return; }
      var y = el.style.getPropertyValue('--y') || '0px', s = el.style.getPropertyValue('--s') || '1';
      if (dir) {
        var v = Math.max(1.2, Math.abs(t.v || 0)), dist = 380, dur = Math.max(160, Math.min(320, dist / v));
        el.classList.add('is-drag');
        el.animate([{ transform: 'translate3d(' + (t.dx || 0) + 'px,' + y + ',0) scale(' + s + ')', opacity: 1 }, { transform: 'translate3d(' + dir * dist + 'px,' + y + ',0) scale(' + s + ') rotate(' + dir * 6 + 'deg)', opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = done;
      } else {
        el.animate([{ opacity: quiet ? 0 : 1 }, { transform: 'translate3d(0,calc(' + y + ' + 14px),0) scale(' + (s * 0.94) + ')', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = done;
      }
    }
    // 밀어서 닫기: 마지막 움직임의 속도를 재서, 충분히 빠르거나 멀리 밀었으면 날려 보냅니다
    function swipe(t) {
      var el = t.el, on = false, x0 = 0, last = [];
      el.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || e.target.closest('button') || t.gone) return;
        on = true; x0 = e.clientX; t.dx = 0; t.v = 0; last = [[e.clientX, e.timeStamp]];
        el.classList.add('is-drag');
        try { el.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
      });
      el.addEventListener('pointermove', function (e) {
        if (!on) return;
        t.dx = e.clientX - x0;
        last.push([e.clientX, e.timeStamp]);
        if (last.length > 5) last.shift();
        el.style.setProperty('--x', t.dx.toFixed(1) + 'px');
        el.style.opacity = String(Math.max(0.35, 1 - Math.abs(t.dx) / 320));
      });
      var end = function () {
        if (!on) return;
        on = false;
        var a = last[0], b = last[last.length - 1];
        t.v = b && a && b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;
        el.style.opacity = '';
        if (Math.abs(t.dx) > 80 || Math.abs(t.v) > 0.6) { dismiss(t, (Math.abs(t.v) > 0.6 ? t.v : t.dx) > 0 ? 1 : -1); return; }
        el.classList.remove('is-drag');
        el.style.setProperty('--x', '0px');
        t.dx = 0;
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    }
    // 커서를 올리거나 초점이 들어오면 펼치고 시간을 멈춥니다
    function setOpen(v) {
      if (open === v) return;
      open = v;
      paused = v;
      rg.classList.toggle('is-paused', v);
      toasts.forEach(function (t) {
        if (t.gone) return;
        if (v) { clearTimeout(t.tm); t.left = Math.max(500, t.left - (Date.now() - t.t0)); } else timer(t);
      });
      layout();
    }
    var leaveT = 0;
    rg.addEventListener('pointerenter', function () { clearTimeout(leaveT); setOpen(true); });
    rg.addEventListener('pointerleave', function () { clearTimeout(leaveT); leaveT = setTimeout(function () { if (!rg.contains(document.activeElement)) setOpen(false); }, 120); });
    rg.addEventListener('focusin', function () { setOpen(true); });
    rg.addEventListener('focusout', function (e) { if (!rg.contains(e.relatedTarget)) setOpen(false); });
    rg.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var el = e.target.closest('.u435-t'), t = toasts.filter(function (x) { return x.el === el; })[0];
      if (t && !t.gone) { e.preventDefault(); e.stopPropagation(); dismiss(t); }
    });
    return { show: show };
  }


  /* ── Lucian UX/UI Prompt #039 — 미끄러지는 알약을 상단 메뉴에 연결 */
  function menu(root) {
    var pill = root.querySelector('.u039-pill'), first = true;
    function move(animate) {
      var t = root.querySelector('[aria-current="page"]');
      pill.style.opacity = t ? 1 : 0;
      if (!t) return;
      if (!animate) pill.style.transition = 'none';
      pill.style.setProperty('--x', t.offsetLeft + 'px');
      pill.style.setProperty('--w', t.offsetWidth + 'px');
      if (!animate) { void pill.offsetWidth; pill.style.transition = ''; }
    }
    window.addEventListener('resize', function () { move(false); });
    if (document.fonts) document.fonts.ready.then(function () { move(false); });
    return function (page) {
      root.querySelectorAll('.u039-tab').forEach(function (a) {
        if (a.dataset.p === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      var on = root.querySelector('[aria-current="page"]'), bar = root.querySelector('.u039-tabs');
      if (on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2; // 좁은 화면에서 지금 메뉴가 보이게
      move(!first); first = false;
    };
  }

  /* ── Lucian UX/UI Prompt #029 — 색 태그 입력. get()/set()으로 값을 주고받습니다 */
  function tagInput(root, start, MAX) {
    root.innerHTML = '<div class="u029-head"><b>태그</b><span class="u029-n"></span></div><div class="u029-field"><input class="u029-in" type="text" maxlength="20" placeholder="입력 후 Enter" aria-label="태그 추가" autocomplete="off"></div><p class="u029-msg" aria-live="polite"></p>';
    var field = root.querySelector('.u029-field'), input = root.querySelector('.u029-in'), count = root.querySelector('.u029-n'), msg = root.querySelector('.u029-msg'), t = 0;
    var PALETTE = ['#7B61FF', '#E0457B', '#0E9F8E', '#D6731E', '#2F7FE0', '#B04FD0'];
    function colorOf(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PALETTE[h % PALETTE.length]; }
    function tags() { return Array.prototype.slice.call(field.querySelectorAll('.u029-tag:not(.out)')); }
    function values() { return tags().map(function (x) { return x.dataset.v; }); }
    function say(s) { msg.textContent = s; msg.classList.add('warn'); clearTimeout(t); t = setTimeout(function () { msg.textContent = ''; msg.classList.remove('warn'); }, 1800); }
    function refresh() { var n = tags().length; count.textContent = n + ' / ' + MAX; count.classList.toggle('full', n >= MAX); }
    function disarm() { tags().forEach(function (x) { x.classList.remove('armed'); }); }
    function make(v) {
      var tag = document.createElement('span'), s = document.createElement('span'), x = document.createElement('button');
      tag.className = 'u029-tag'; tag.dataset.v = v; tag.style.setProperty('--c', colorOf(v));
      s.textContent = '#' + v;
      x.type = 'button'; x.className = 'u029-x'; x.setAttribute('aria-label', v + ' 태그 지우기');
      x.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2L2 8"/></svg>';
      x.addEventListener('click', function () { remove(tag); input.focus(); });
      tag.appendChild(s); tag.appendChild(x);
      return tag;
    }
    function add(raw) {
      var v = raw.trim().replace(/[#,]/g, '');
      if (!v) return false;
      if (tags().length >= MAX) { say('태그는 ' + MAX + '개까지 붙일 수 있습니다'); field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake'); return false; }
      if (values().indexOf(v) >= 0) { say('이미 있는 태그입니다'); return false; }
      disarm(); field.insertBefore(make(v), input); refresh();
      return true;
    }
    function remove(tag) { tag.classList.add('out'); refresh(); setTimeout(function () { tag.remove(); }, rm ? 0 : 280); }
    input.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); if (add(input.value)) input.value = ''; }
      else if (e.key === 'Backspace' && !input.value) {
        var all = tags(), last = all[all.length - 1];
        if (!last) return;
        if (last.classList.contains('armed')) remove(last); else { disarm(); last.classList.add('armed'); }
      } else disarm();
    });
    input.addEventListener('blur', disarm);
    field.addEventListener('click', function (e) { if (e.target === field) input.focus(); });
    (start || []).slice(0, MAX).forEach(add); refresh();
    return { get: function () { if (input.value.trim() && add(input.value)) input.value = ''; return values(); },
      set: function (l) { tags().forEach(function (x) { x.remove(); }); l.slice(0, MAX).forEach(add); refresh(); } };
  }

  /* ── Lucian UX/UI Prompt #454 — 작업 단계. 시간표 대신 실제 처리 결과로 단계를 넘깁니다 */
  function steps(root, labels) {
    root.innerHTML = '<div class="u454-c"><i class="u454-tr" aria-hidden="true"><i></i></i><ol class="u454-l" aria-label="처리 단계">' + labels.map(function (l) {
      return '<li class="u454-s" data-s="wait"><span class="u454-ic" aria-hidden="true"><i class="u454-d"></i><i class="u454-sp"></i><span class="u454-ck"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg></span></span><span class="u454-t">' + l + '</span><span class="u454-m"></span></li>';
    }).join('') + '</ol><div class="u454-f"><span class="u454-fi" aria-hidden="true"><i class="u454-pu"></i><svg class="u454-ok" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2"/><path d="m8 12.3 2.8 2.8L16.2 9.6"/></svg></span><span class="u454-fx"><span class="u454-fw"><b>살펴보는 중</b><small class="u454-el"></small></span><span class="u454-fd" aria-hidden="true"><b>초안 완성</b></span></span></div></div><p class="u454-live" role="status"></p>';
    var li = [].slice.call(root.querySelectorAll('.u454-s')), fill = root.querySelector('.u454-tr i'), el = root.querySelector('.u454-el'), live = root.querySelector('.u454-live'), t0 = Date.now();
    root.querySelector('.u454-tr').style.height = (li.length - 1) * 38 + 'px';
    var tick = setInterval(function () { if (!root.isConnected) return clearInterval(tick); el.textContent = Math.floor((Date.now() - t0) / 1000) + '초'; }, 1000);
    return {
      run: function (i) { li[i].dataset.s = 'run'; fill.style.setProperty('--u454-p', i / (li.length - 1)); live.textContent = labels[i] + ' 진행 중'; },
      done: function (i, note) { li[i].dataset.s = 'done'; li[i].querySelector('.u454-m').textContent = note || ''; if (i === li.length - 1) { clearInterval(tick); root.classList.add('is-done'); live.textContent = '초안을 완성했습니다'; } },
      stop: function () { clearInterval(tick); },
    };
  }


  /* ── Lucian UX/UI Prompt #080 — 동기화 로더(궤도). device.yulpo.es.kr과 같은 구성, 단계 문구만 바꿔 씁니다 */
  function syncLoader(root, STEPS, END) {
    root.className = 'ux u080';
    root.innerHTML = '<div class="u080-sys" aria-hidden="true"><div class="u080-o" style="--d:210px;--t:-18deg"></div><div class="u080-o" style="--d:150px;--t:24deg"></div><div class="u080-o" style="--d:100px;--t:-58deg"></div><span class="u080-wave"></span><span class="u080-core"><svg viewBox="0 0 34 34"><path d="M9 17.5l5.5 5.5L25.5 12"/></svg></span></div><div class="u080-msg" role="status" aria-live="polite"><div class="u080-t"><b>' + STEPS[0][1] + '</b></div><p class="u080-sub">' + STEPS[0][2] + '</p></div>';
    const tWrap = root.querySelector('.u080-t'), sub = root.querySelector('.u080-sub');
    const rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let state = 'run', step = -1;
    let t0 = performance.now();
    const sys = root.querySelector('.u080-sys'), core = root.querySelector('.u080-core');
    const O = [[105, -18, 5.5, '#22C3A6', 12], [75, 24, 3.6, '#FF6B8B', 10], [50, -58, 2.2, '#FFB547', 9]];
    const planets = [];
    O.forEach((o, i) => {
      [0, Math.PI].forEach((ph, k) => {
        const p = document.createElement('i');
        p.className = 'u080-p';
        p.style.setProperty('--c', o[3]); p.style.setProperty('--s', (k ? o[4] - 4 : o[4]) + 'px');
        if (k) p.style.opacity = '.7';
        sys.insertBefore(p, core);
        planets.push({ el: p, o: o, ph: ph + i });
      });
    });
    let orbitT = 0, lastF = performance.now();
    function orbit(now) {
      if (!root.isConnected) return;
      if (state === 'run' && !rm) orbitT += (now - lastF) / 1000;
      lastF = now;
      planets.forEach(p => {
        const o = p.o, a = p.ph + orbitT * Math.PI * 2 / o[2], tl = o[1] * Math.PI / 180;
        const x = Math.cos(a) * o[0], y = Math.sin(a) * o[0] * 0.38;
        const rx = x * Math.cos(tl) - y * Math.sin(tl), ry = x * Math.sin(tl) + y * Math.cos(tl);
        p.el.style.transform = 'translate(' + (115 + rx).toFixed(1) + 'px,' + (100 + ry).toFixed(1) + 'px)';
        p.el.style.zIndex = Math.sin(a) < 0 ? 0 : 2;
      });
      if (state === 'run') requestAnimationFrame(orbit);
    }
    function title(txt) {
      const old = tWrap.querySelector('b:not(.out)'), b = document.createElement('b');
      b.textContent = txt; b.className = 'in';
      tWrap.appendChild(b); void b.offsetWidth; b.className = '';
      if (old) { old.className = 'out'; setTimeout(() => old.remove(), 450); }
    }
    function tick(now) {
      if (state !== 'run' || !root.isConnected) return;
      const el = now - t0; let s = 0;
      STEPS.forEach((x, i) => { if (el >= x[0]) s = i; });
      if (s !== step) { if (step !== -1) title(STEPS[s][1]); step = s; sub.textContent = STEPS[s][2]; }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick); requestAnimationFrame(orbit);
    return {
      done: function () { if (state !== 'run') return; state = 'done'; root.classList.add('is-done'); title(END[0]); sub.textContent = END[1]; return new Promise(function (r) { setTimeout(r, rm ? 200 : 950); }); },
      fail: function () { state = 'fail'; root.classList.add('is-fail'); title('불러오지 못했습니다'); sub.textContent = '잠시 뒤 다시 시도해 주세요'; return new Promise(function (r) { setTimeout(r, 1200); }); },
    };
  }

  /* ── Lucian UX/UI Prompt #228 — 커서 빛이 번지는 카드 테두리 */
  (function () {
    var p = null, o = 0, oT = 0, raf = 0, last = 0;
    function frame(now) {
      raf = 0;
      var dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
      o += (oT - o) * (rm ? 1 : Math.min(1, dt * (oT ? 8 : 2.5)));
      document.querySelectorAll('.u228-c').forEach(function (c) {
        var r = c.getBoundingClientRect(), x = p.x - r.left, y = p.y - r.top, q = c.firstElementChild;
        c.style.setProperty('--cx', x.toFixed(1) + 'px'); c.style.setProperty('--cy', y.toFixed(1) + 'px'); c.style.setProperty('--o', o.toFixed(3));
        q.style.setProperty('--cx', (x - 1.5).toFixed(1) + 'px'); q.style.setProperty('--cy', (y - 1.5).toFixed(1) + 'px');
      });
      if (Math.abs(oT - o) > .005) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    document.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || !document.querySelector('.u228-c')) return; p = { x: e.clientX, y: e.clientY }; oT = 1; kick(); });
    document.documentElement.addEventListener('pointerleave', function () { if (p) { oT = 0; kick(); } });
  })();

  /* ── 첫 화면 인트로: 제목만 또렷하게 두고 막이 물결과 함께 걷힙니다 */
  var introEnd = 0;
  (function () {
    var html = document.documentElement, veil = document.getElementById('introVeil'), el = document.getElementById('appTitle');
    if (!html.classList.contains('intro')) return;
    introEnd = performance.now() + 1900;
    function hole() {
      var r = el.getBoundingClientRect(), pad = 10;
      veil.style.setProperty('--tx', (r.left - pad) + 'px'); veil.style.setProperty('--ty', (r.top - pad) + 'px');
      veil.style.setProperty('--tw', (r.width + pad * 2) + 'px'); veil.style.setProperty('--th', (r.height + pad * 2) + 'px');
    }
    hole();
    if (document.fonts) document.fonts.ready.then(hole);
    window.addEventListener('resize', hole);
    setTimeout(function () { html.classList.remove('intro'); window.removeEventListener('resize', hole); }, 2400);
  })();
  function introDone() { return new Promise(function (r) { setTimeout(r, Math.max(0, introEnd - performance.now())); }); }

  return { toaster: toaster, menu: menu, tagInput: tagInput, steps: steps, syncLoader: syncLoader, introDone: introDone };
})();
