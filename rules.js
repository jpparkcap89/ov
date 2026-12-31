/* AI 없이 분류와 태그를 추천합니다. 이미 등록한 영상에서 배웁니다.
   같은 채널의 영상이 있던 분류, 제목이 비슷한 영상이 있는 분류, 분류의 추천 키워드(서버 초안) 순으로 점수를 줍니다. */
window.RULES = (function () {
  'use strict';
  var STOP = /^(영상|동영상|강의|part|the|and|for|you|your|with|what|how|this|that|video|drive|구글|드라이브|채널|합니다|있다|없다|이다|것은|하는|하게|으로|에서)$/i;
  var words = function (s) {
    return Array.from(new Set((String(s || '').toLowerCase().match(/[가-힣]{2,}|[a-z]{3,}/g) || []).map(function (w) { return /[가-힣]{3,}/.test(w) ? w.replace(/(으로|에서|에게|하는|하게|이라|라고|은|는|이|가|을|를|의|에|도|와|과|로)$/, '') : w; }).filter(function (w) { return w.length > 1 && !STOP.test(w); })));
  };
  function suggest(info, d, videos) {
    var mine = words(info.title), seen = {}, score = {}, tags = {}, add = function (o, k, n) { o[k] = (o[k] || 0) + n; };
    videos = videos.filter(function (v) { return v.videoId !== info.videoId && v.category !== '기타'; });
    videos.forEach(function (v) { v._w = words(v.title + ' ' + (v.tags || []).join(' ')); v._w.forEach(function (w) { add(seen, w, 1); }); });
    var friends = info.author && info.author !== '구글 드라이브' ? videos.filter(function (v) { return v.author === info.author; }) : [];
    friends.forEach(function (v) { add(score, v.category, 6 / friends.length); (v.tags || []).forEach(function (t) { add(tags, t, 2 / friends.length); }); });
    var most = {};
    videos.forEach(function (v) {
      var s = 0; mine.forEach(function (w) { if (v._w.indexOf(w) >= 0) s += 1 + 1 / seen[w]; });
      if (s) { most[v.category] = Math.max(most[v.category] || 0, s); (v.tags || []).forEach(function (t) { add(tags, t, s / 2); }); }
      delete v._w;
    });
    Object.keys(most).forEach(function (c) { add(score, c, Math.min(4, most[c] * 1.3)); });
    (d.categories || []).forEach(function (c, i) { if (c !== '기타') add(score, c, 2.5 - i * .7); });
    var cats = Object.keys(score).sort(function (a, b) { return score[b] - score[a]; }).slice(0, 3), low = String(info.title).toLowerCase();
    // 비슷한 영상의 태그는 충분히 비슷하거나 제목에 나오는 것만 씁니다
    var more = Object.keys(tags).filter(function (t) { return tags[t] >= 1 || low.indexOf(t.toLowerCase()) >= 0; }).sort(function (a, b) { return tags[b] - tags[a]; });
    return Object.assign({}, d, { categories: cats.length ? cats : ['기타'], tags: Array.from(new Set((d.tags || []).concat(more))).slice(0, 6) });
  }
  return { suggest: suggest };
})();
