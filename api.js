/* 데이터 통로: API_URL이 있으면 GAS로, 없으면 체험 모드(localStorage)로 같은 함수를 제공합니다. */
window.API = (function () {
  'use strict';
  var URL_ = (window.APP_CONFIG || {}).API_URL || '', demo = !URL_, KEY = 'ov-demo-v1', CACHE = 'ov-list-v1';
  function read(store, k, d) { try { return JSON.parse(store.getItem(k)) || d; } catch (e) { return d; } }
  function write(store, k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 공간을 쓸 수 없으면 화면에서만 유지 */ } }

  function parse(url) {
    url = String(url || '').trim();
    var m = /^https?:\/\/(?:[\w-]+\.)?(?:youtube(?:-nocookie)?\.com|youtu\.be)\/(?:.*?[?&]v=|shorts\/|embed\/|live\/)?([\w-]{11})(?![\w-])/i.exec(url);
    if (m) return { source: 'youtube', videoId: m[1] };
    m = /^https?:\/\/(?:drive|docs)\.google\.com\/(?:.*?\/d\/|.*?[?&]id=)([\w-]{20,80})/i.exec(url);
    return m ? { source: 'drive', videoId: m[1] } : null;
  }

  /* ── 실제 연결 ── */
  function token() { return read(sessionStorage, 'ov-token', ''); }
  // 입장권: 기억하기를 고르면 이 기기에, 아니면 이 탭에만 둡니다
  var PASS = 'ov-pass', passed = function () { return read(sessionStorage, PASS, '') || read(localStorage, PASS, ''); };
  function forget() { sessionStorage.removeItem(PASS); try { localStorage.removeItem(PASS); localStorage.removeItem(CACHE); } catch (e) { /* 저장소를 쓸 수 없음 */ } }
  async function call(action, data) {
    var r;
    try { r = await fetch(URL_, { method: 'POST', body: JSON.stringify(Object.assign({ action: action, token: token(), pass: passed() }, data)) }); }
    catch (e) { throw new Error('서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); }
    var j = await r.json().catch(function () { throw new Error('서버 응답을 읽지 못했습니다. GAS 배포 설정을 확인해 주세요.'); });
    if (!j.ok) { if (j.auth === false) sessionStorage.removeItem('ov-token'); if (j.view === false) { sessionStorage.removeItem('ov-token'); forget(); window.dispatchEvent(new Event('ov-locked')); } throw new Error(j.error || '처리하지 못했습니다.'); }
    return j;
  }
  if (!demo) return {
    demo: false, parse: parse,
    cached: function () { return read(localStorage, CACHE, null); },
    list: async function () { var j = await call('list'); write(localStorage, CACHE, j); return j; },
    isAdmin: function () { return !!token(); },
    login: async function (pw) { var j = await call('login', { password: pw }); write(sessionStorage, 'ov-token', j.token); if (!passed()) write(sessionStorage, PASS, j.pass); },
    canView: function () { return !!(passed() || token()); },
    enter: async function (pw, remember) {
      var j = await call('enter', { password: pw, remember: !!remember });
      write(remember ? localStorage : sessionStorage, PASS, j.pass);
      if (j.token) write(sessionStorage, 'ov-token', j.token);
    },
    viewPw: async function (pw) { var j = await call('viewPw', { password: pw }); forget(); write(sessionStorage, PASS, j.pass); },
    leave: function () { sessionStorage.removeItem('ov-token'); forget(); },
    logout: function () { sessionStorage.removeItem('ov-token'); },
    call: call,
  };

  /* ── 체험 모드 ── */
  var db = read(localStorage, KEY, null) || { videos: SAMPLE.videos.map(function (v) { return Object.assign({ status: '공개', views: 0 }, v); }), extra: [], posts: [] };
  var save = function () { write(localStorage, KEY, db); };
  var id = function () { return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  var cats = function () { return db.cats || SAMPLE.categories.concat(db.extra); };
  var mask = function (n) { var c = Array.from(n.trim()); return c.length < 2 ? c.join('') : c.length === 2 ? c[0] + 'O' : c[0] + 'O'.repeat(c.length - 2) + c[c.length - 1]; };
  var posts = function () { return { posts: db.posts.map(function (p) { var q = Object.assign({}, p); delete q.pw; return q; }).reverse() }; };
  function own(d) { var p = db.posts.find(function (x) { return x.id === d.id; }); if (!p) throw new Error('글을 찾지 못했습니다.'); if (p.pw !== d.pw) throw new Error('임시 비밀번호가 맞지 않습니다.'); return p; }
  var acts = {
    info: async function (d) {
      var p = parse(d.url);
      if (!p) throw new Error('YouTube 또는 구글 드라이브 영상 주소를 넣어 주세요.');
      if (db.videos.some(function (v) { return v.videoId === p.videoId; })) throw new Error('이미 등록된 영상입니다.');
      if (p.source === 'drive') return { info: { source: 'drive', videoId: p.videoId, title: '', author: '구글 드라이브', original: '', warning: '체험 모드에서는 드라이브 파일 이름을 읽을 수 없어 제목을 직접 입력해야 합니다. 파일은 "링크가 있는 모든 사용자"로 공유되어 있어야 재생됩니다.' } };
      var r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + p.videoId)).catch(function () { return { ok: false }; });
      if (!r.ok) throw new Error('영상 정보를 가져오지 못했습니다. 비공개이거나 퍼가기가 막힌 영상인지 확인해 주세요.');
      var o = await r.json();
      return { info: { source: 'youtube', videoId: p.videoId, title: o.title, author: o.author_name, original: '', warning: '' } };
    },
    draft: async function (d) {
      var i = d.info, text = i.title.toLowerCase();
      var scored = cats().map(function (c) {
        return { name: c.name, hits: (c.keywords || '').split(',').filter(function (k) { return k && (/^[a-z ]+$/.test(k) ? new RegExp('\\b' + k + '\\b').test(text) : text.includes(k)); }) };
      }).filter(function (c) { return c.hits.length; }).sort(function (a, b) { return b.hits.length - a.hits.length; });
      return { draft: { title: i.title, desc: i.source === 'youtube' ? i.author + ' 채널의 영상입니다.' : '', tags: Array.from(new Set(scored.flatMap(function (c) { return c.hits; }))).slice(0, 5),
        categories: scored.length ? scored.slice(0, 3).map(function (c) { return c.name; }) : ['기타'], by: 'rule', note: '체험 모드라 제목의 키워드로만 초안을 만들었습니다. GAS와 Gemini 키를 연결하면 AI가 작성합니다.' } };
    },
    saveVideo: async function (d) {
      var v = Object.assign({ views: 0, status: '공개' }, d.video), i = db.videos.findIndex(function (x) { return x.id === v.id; });
      if (!v.title) throw new Error('제목을 입력해 주세요.');
      if (!cats().some(function (c) { return c.name === v.category; })) (db.cats || db.extra).push({ name: v.category, emoji: '🗂️', keywords: '' });
      if (i >= 0) db.videos[i] = v = Object.assign({}, db.videos[i], v); else { v.id = id(); v.createdAt = new Date().toISOString(); db.videos.unshift(v); }
      save(); return { video: v };
    },
    deleteVideo: async function (d) { db.videos = db.videos.filter(function (v) { return v.id !== d.id; }); save(); return {}; },
    adminCats: async function () { return { categories: cats().map(function (c) { return Object.assign({}, c, { count: db.videos.filter(function (v) { return v.category === c.name; }).length }); }) }; },
    saveCats: async function (d) {
      var map = {}, names = d.categories.map(function (c) { if (c.old) map[c.old] = c.name; return c.name; });
      if (names.some(function (n, i) { return !n || names.indexOf(n) !== i; })) throw new Error('분류 이름이 비었거나 겹칩니다.');
      Object.keys(d.moves || {}).forEach(function (k) { map[k] = map[k] || d.moves[k]; });
      db.videos.forEach(function (v) { v.category = map[v.category] || '기타'; });
      db.cats = d.categories.map(function (c) { return { name: c.name, emoji: c.emoji || '🗂️', keywords: c.keywords }; });
      save(); return { categories: db.cats };
    },
    adminVideos: async function () { return { videos: db.videos.slice() }; },
    uploadStart: async function () { throw new Error('체험 모드에서는 파일을 올릴 수 없습니다.'); },
    pick: async function (d) { db.videos.find(function (x) { return x.id === d.id; }).pick = !!d.on; save(); return {}; },
    view: async function (d) { var v = db.videos.find(function (x) { return x.id === d.id; }); if (v) { v.views++; save(); } return {}; },
    board: async function () { return posts(); },
    addPost: async function (d) {
      if (!d.name || !d.text) throw new Error('이름과 내용을 입력해 주세요.');
      if ((d.pw || '').length < 4) throw new Error('임시 비밀번호는 4자 이상으로 정해 주세요.');
      db.posts.push({ id: id(), type: d.type, name: mask(d.name), org: d.org, text: d.text, pw: d.pw, reply: '', createdAt: new Date().toISOString() }); save(); return posts();
    },
    editPost: async function (d) { own(d).text = d.text; save(); return posts(); },
    deletePost: async function (d) { var p = own(d); db.posts = db.posts.filter(function (x) { return x !== p; }); save(); return posts(); },
    adminDeletePost: async function (d) { db.posts = db.posts.filter(function (x) { return x.id !== d.id; }); save(); return posts(); },
    reply: async function (d) { db.posts.find(function (x) { return x.id === d.id; }).reply = d.reply; save(); return posts(); },
  };
  return {
    demo: true, parse: parse, cached: function () { return null; },
    list: async function () { return { videos: db.videos.filter(function (v) { return v.status !== '숨김'; }), categories: cats() }; },
    canView: function () { return true; }, enter: async function () {}, viewPw: async function () {}, leave: function () {},
    isAdmin: function () { return true; }, login: async function () {}, logout: function () {},
    call: function (a, d) { return acts[a](d || {}); },
  };
})();
