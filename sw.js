/* 스크린샷 만들기 전용: /__video/ 주소로 온 재생 요청만 받아, 화면(shots.js)이 드라이브에서 조금씩 받아 온 조각을 넘겨줍니다.
   다른 요청은 건드리지 않습니다. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (new URL(e.request.url).pathname.indexOf('/__video/') === 0) e.respondWith(serve(e));
});
self.addEventListener('message', function () { /* 만드는 동안 꺼지지 않게 하는 신호 */ });

function ask(client, msg) {
  return new Promise(function (ok, no) {
    var c = new MessageChannel();
    c.port1.onmessage = function (m) { if (m.data.error) no(new Error(m.data.error)); else ok(new Uint8Array(m.data.bytes)); };
    client.postMessage(msg, [c.port2]);
  });
}
async function serve(e) {
  var u = new URL(e.request.url), size = +u.searchParams.get('size'), client = await self.clients.get(e.clientId);
  if (!client || !size) return new Response('', { status: 404 });
  var m = /bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range') || ''), pos = m ? +m[1] : 0, end = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (pos >= size) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  var body = new ReadableStream({
    pull: async function (c) {
      try {
        var b = await ask(client, { ovVideo: u.pathname.split('/')[2], from: pos, to: end });
        pos += b.length; c.enqueue(b);
        if (pos > end) c.close();
      } catch (x) { c.error(x); }
    },
  }, { highWaterMark: 0 });
  return new Response(body, { status: m ? 206 : 200, headers: {
    'Content-Type': u.searchParams.get('mime') || 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store',
    'Content-Length': String(end - pos + 1), 'Content-Range': 'bytes ' + pos + '-' + end + '/' + size } });
}
