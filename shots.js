/* 영상에서 스크린샷 후보를 만듭니다.
   - 방금 올린 파일: 기기에 있는 파일에서 바로 뽑습니다.
   - 드라이브 영상: 필요한 부분만 GAS로 받아 와(4MB씩) 뽑습니다. 영상 전체를 내려받지 않습니다. */
window.SHOTS = (function () {
  'use strict';
  var PIECE = 4 * 1048576, SETS = [[.08, .38, .7], [.2, .5, .82], [.14, .44, .6]], files = {};

  function piece(id, n) {
    var f = files[id];
    if (!f.p[n]) {
      var get = function () { return API.call('videoPiece', { id: id, from: n * PIECE, to: Math.min(f.size, (n + 1) * PIECE) - 1 }); };
      f.p[n] = get().catch(get).then(function (r) { return Uint8Array.from(atob(r.data), function (c) { return c.charCodeAt(0); }); });
      f.p[n].catch(function () { delete f.p[n]; });
    }
    return f.p[n];
  }
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data || {}, port = e.ports[0];
    if (!d.ovVideo || !port) return;
    if (!files[d.ovVideo]) { port.postMessage({ error: '끝난 작업입니다.' }); return; }
    var n = Math.floor(d.from / PIECE), at = d.from - n * PIECE;
    piece(d.ovVideo, n).then(function (b) { var s = b.slice(at, Math.min(b.length, d.to + 1 - n * PIECE)); port.postMessage({ bytes: s.buffer }, [s.buffer]); })
      .catch(function (x) { port.postMessage({ error: x.message }); });
  });

  function until(v, name, sec, go) {
    return new Promise(function (ok, no) {
      var end = function (fn, x) { clearTimeout(t); v.removeEventListener(name, good); v.removeEventListener('error', bad); fn(x); };
      var good = function () { end(ok); }, bad = function () { end(no, new Error('이 브라우저에서 열 수 없는 영상 형식입니다.')); };
      var t = setTimeout(function () { end(no, new Error('영상을 읽는 데 너무 오래 걸립니다. 잠시 뒤 다시 시도해 주세요.')); }, sec * 1000);
      v.addEventListener(name, good); v.addEventListener('error', bad); go();
    });
  }
  async function open(src) {
    if (src.file) return { url: URL.createObjectURL(src.file), close: function () { URL.revokeObjectURL(this.url); } };
    if (!navigator.serviceWorker) throw new Error('이 브라우저에서는 스크린샷을 만들 수 없습니다.');
    var m = files[src.id] || await API.call('videoMeta', { id: src.id });
    if (!files[src.id]) files[src.id] = { size: m.size, mime: m.mime, p: {} };
    var reg = await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    for (var i = 0; !navigator.serviceWorker.controller; i++) { if (i > 50) throw new Error('새로고침한 뒤 다시 시도해 주세요.'); await new Promise(function (r) { setTimeout(r, 100); }); }
    var beat = setInterval(function () { if (reg.active) reg.active.postMessage('ping'); }, 10000);
    return { url: '/__video/' + src.id + '?size=' + m.size + '&mime=' + encodeURIComponent(m.mime), close: function () { clearInterval(beat); } };
  }
  // 거의 한 가지 색(검은 화면 등)이면 후보로 쓰지 않습니다
  function flat(cv) {
    var s = document.createElement('canvas'); s.width = 32; s.height = 18;
    var x = s.getContext('2d'); x.drawImage(cv, 0, 0, 32, 18);
    var d = x.getImageData(0, 0, 32, 18).data, a = 0, b = 0, n = 576;
    for (var i = 0; i < d.length; i += 4) { var y = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; a += y; b += y * y; }
    a /= n; return a < 22 || Math.sqrt(Math.max(0, b / n - a * a)) < 7;
  }
  /** 후보 세 장을 만들 때마다 onShot(dataURL, 초)를 부릅니다. round마다 다른 장면을 고릅니다 */
  async function make(src, round, onShot, alive) {
    var o = await open(src), v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'metadata';
    try {
      await until(v, 'loadeddata', 150, function () { v.src = o.url; v.load(); });
      if (!v.videoWidth || !isFinite(v.duration)) throw new Error('이 브라우저에서 열 수 없는 영상 형식입니다.');
      var k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement('canvas');
      cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k);
      var set = SETS[round % SETS.length];
      for (var i = 0; i < set.length; i++) {
        for (var n = 0; n < 3; n++) {
          if (!alive()) return;
          var t = Math.max(.05, v.duration * (set[i] + n * .035));
          await until(v, 'seeked', 90, function () { v.currentTime = t; });
          await new Promise(function (r) { setTimeout(r, 60); });
          cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
          if (!flat(cv)) break;
        }
        if (!alive()) return;
        onShot(cv.toDataURL('image/jpeg', .82), t);
      }
    } finally { v.removeAttribute('src'); v.load(); o.close(); }
  }
  return { make: make, forget: function (id) { delete files[id]; } };
})();
