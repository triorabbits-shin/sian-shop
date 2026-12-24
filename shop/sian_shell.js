/* 공통 머리글 (작업 스킨, 카페24 스크립트 태그) */
(function () {
  if (window.SIAN_SHELL) return; window.SIAN_SHELL = 1;
  var B = '/web/sian/';   // 카페24 웹FTP(같은 쇼핑몰 주소, 2026-12-14 사용자 결정. 예전 GitHub Pages는 첫 연결이 약 3초). 올리기 = cafe24_site.py
  // 파일 주소는 U(경로)로만: 내용 해시를 ?v=로 붙임(카페24 앞단이 같은 주소를 2시간 저장). .json은 카페24가 압축하지 않아 .txt 이름으로 올림. VER = 파일(또는 폴더)별 해시, build가 넣음
  var VER = {"shop/cartinfo.json":"3c75f5cac4","shop/favicon.png":"5f586fe398","shop/guide_bizdoc.png":"a7e8fd6fe5","shop/guide_bottle.jpg":"f131b84adc","shop/seal.png":"738baa4b64","shop/search.json":"b0bb8835ed","shop/sian_banner.js":"52f4f354f7","shop/sian_basket.js":"737edaddfa","shop/sian_docs.js":"6af037b500","shop/sian_hideopt.js":"aa6b469431","shop/sian_home.js":"219f0c04d6","shop/sian_mol3d.js":"f6ebeab551","shop/sian_myorder.js":"f5f18799f4","shop/sian_orderform.js":"16d07f6538","shop/sian_pdetail.js":"d340b9064a","shop/sian_search.js":"3e81e611eb","shop/sian_shop.css":"6a98153412","shop/suggest.json":"207bb89573","shop/family":"4bda5fe198","shop/img":"31a349905a","shop/banner":"9bddeb11a4","mol3d":"c815c35d8d"};
  function U(p) { return B + p.replace(/\.json$/, '.txt') + '?v=' + (VER[p] || VER[p.replace(/\/[^\/]*$/, '')] || '1'); }
  // JSON 읽기: 주소에 해시가 있어 브라우저 저장분을 그대로 씀. 깨졌거나 실패하면 새로 한 번 더
  function J(p) { var g = function (c) { return fetch(U(p), { cache: c }).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); }); }; return g('force-cache').catch(function () { return g('reload'); }); }
  var P = (location.pathname.match(/^\/skin-skin\d+/) || [''])[0];   // 미리보기 주소면 /skin-skinN 유지
  window.SIAN = { B: B, U: U, J: J, P: P, CUT: { SJ: 13 * 60 + 30, DJ: 10 * 60, DSP: 14 * 60 } };   // CUT = 공급사별 오늘발송 주문 마감(분): 삼전 13:30 | 대정 10:00 | 덕산 14:00, 검색 목록·상세 배송안내가 같이 씀
  var HOLI = ['2026-01-01', '2026-02-16', '2026-02-17', '2026-02-18', '2026-03-02', '2026-05-05', '2026-05-25', '2026-06-03', '2026-08-17', '2026-09-24', '2026-09-25', '2026-09-28', '2026-10-05', '2026-10-09', '2026-12-25',
    '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-05', '2027-05-13', '2027-08-16', '2027-09-14', '2027-09-15', '2027-09-16', '2027-10-04', '2027-10-11', '2027-12-27'];   // 법정공휴일·대체공휴일(주말 제외)
  function shipTxt(pk) {
    var sup = (pk.match(/^(SJ|DJ|DSP)_/) || [])[1]; if (!sup) return null;
    var k = new Date(Date.now() + 9 * 3600e3), ymd = function (d) { return d.toISOString().slice(0, 10); };
    var biz = function (d) { var w = d.getUTCDay(); return w > 0 && w < 6 && HOLI.indexOf(ymd(d)) < 0; };
    var m = k.getUTCHours() * 60 + k.getUTCMinutes();
    if (biz(k) && m < window.SIAN.CUT[sup]) return ['오늘발송', 1, 1];
    var d = new Date(k.getTime()), n = 0; do { d = new Date(d.getTime() + 864e5); n++; } while (!biz(d));
    return [n === 1 ? '내일오전발송' : '일월화수목금토'.charAt(d.getUTCDay()) + '요일오전발송', 0, !biz(k) || m >= 16 * 60 ? 1 : 0];   // 3번째 = 화면 표시: 영업일은 16시부터, 주말·공휴일은 하루 종일(사용자 지시 2026-12-11)
  }
  window.SIAN.shipTxt = shipTxt;
  // 제품명 = 상품명에서 함유량·포장·뒤쪽 국문 이름을 뺀 국문 + 영문(검색 목록·상세 위쪽 표)
  window.SIAN.cleanTitle = function (name, content, packing) {
    // 원칙(2026-12-23): 함유량 칸에 보이는 값만 상품명에서 뺌. 칸에 없는 농도·성분비·첨가제 농도는 지우지 않음
    var rx = function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }, C = content && content !== '-' ? String(content) : '';
    var keep = function (t) { return t.replace(/%/g, '\u0001').replace(/\d/g, function (d) { return String.fromCharCode(0xE000 + +d); }); };
    var cn = (C.replace(/,(?=\d{3})/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number), lo = Math.min.apply(null, cn), hi = Math.max.apply(null, cn), pc = /%/.test(C), bs = (/\(([A-Za-z0-9]+)\)$/.exec(C) || [])[1];
    // 국문명_선택2(맨 뒤 국문)는 포장 글자 뒤에 있으므로 포장에서 잘라 뺌 -> 공급사 상품명에 원래 있던 국문(변성·멸균처리·에칭액 등)은 남음(사용자 확정 2026-12-23, 규칙 ⑨)
    var N0 = ' ' + String(name || '') + ' ', at = packing ? N0.lastIndexOf(' ' + packing + ' ') : -1, cut = at > 0;
    var s = (cut ? N0.slice(0, at) + ' ' : N0).replace(/"/g, ' ');
    s = s.replace(/([A-Za-z]{1,4}'*|\d'*|[α-ωΑ-Ω]'*)-\s+(?=[A-Za-z(\[])/g, '$1-');
    s = s.replace(/\(\s*D\s*,\s*[\d.]+\s*%\s*\)/g, function (t) { return pc ? ' ' : keep(t); }).replace(/`\s*(\d+(?:\.\d+)?\s*%)?\s*`/g, ' ');   // 중수소 농도 '(D,99.8%)', 빈 백틱
    s = s.replace(/\d+(?:\.\d+)?\s*%(?:\s*\+\s*\d+(?:\.\d+)?\s*%)+/g, ' ');                                                                     // 대정 성분비 '0.19%+8.8%'
    s = s.replace(/(\+|\b(?:with|contain(?:s|ing)?|stab\.? with)\s)\s*(?:ca\.?\s*)?\d+(\.\d+)?\s*%\s*(v\/v\s*)?(?=[A-Za-z])/gi, keep);           // 첨가제 '+0.05% V/V TMS'
    if (packing && !/^\d+\s*[x*×]\s*\d+(\.\d+)?\s*(kg|mg|g|ml|l)$/i.test(packing)) s = s.replace(new RegExp('(^|[\\s,])' + rx(packing) + '(?=$|[\\s,])(?!\\s*[x*×]\\s*\\d)', 'gi'), ' ');   // 묶음 '3kg x 3ea'는 그대로(2026-12-23)
    s = s.replace(/\s:\d{5,}\.\d{4}(?=\s)/g, ' ').replace(/(\([\d.+]+%-[A-Z][a-z]?)[\s,]*$/, '$1) ');   // 카탈로그 번호 꼬리, 공급사 원문이 잘린 '(99.995%-Hf,'
    s = s.replace(/\([^()]*%[^()]*(\)|$)/g, function (t) { return /[A-Za-z]/.test(t.replace(/\b(wt|vol|min|max|ca|abt|about|Ti|T|GC|cGC|HPLC|w|v)\b\.?/gi, '')) ? keep(t) : t; });   // 괄호 안 설명 '(10 wt% in hexane)'·'(99.9%-Pd)'
    if (C && !pc) s = s.replace(new RegExp('(^|[^0-9A-Za-z.:])' + rx(C) + '(?![0-9A-Za-z])', 'g'), '$1 ');   // ppm·N 등
    var P = new RegExp(',?\\s*(?:\\b(?:min|ca|abt|approx)\\.?\\s*)?[<>≥≤~=]*\\s*(\\d+(?:\\.\\d+)?)(?:\\s*[~-]\\s*(\\d+(?:\\.\\d+)?))?\\s*\\+?\\s*(?:v\\/v|w\\/w|w\\/v|wt\\.?|vol\\.?)?\\s*%(?:v(?=\\s))?(?:\\s*\\((?:Ti|T|G|GC|cGC|HPLC|CAN|w\\/w|v\\/v|w\\/v' + (bs ? '|' + bs : '') + ')\\))?(?:\\s*[<>+](?=\\s))?\\+?-?', 'gi');
    s = s.replace(P, function (t, a, b, i, all) {
      var nx = all.slice(i + t.length), shown = pc && (cn.indexOf(+a) >= 0 && (!b || cn.indexOf(+b) >= 0) || !b && +a >= lo * .9 && +a <= hi * 1.1);
      if (!/[<>]/.test(t) && /[A-Za-z]\s*-\s*$/.test(all.slice(0, i)) && /^\s*[A-Za-z]/.test(nx) || /^\s+(?:Ni|Co|Cu|Fe|Pd|Pt|Rh|Ru|Ir|Au|Ag|Os|Mo|W|V|Zn|Al|Ti|Zr|Hf|Mg|Ca|Mn|Cr|Pb|Sn|Hg|Li|Na|Cl)(?=[\s;)]|,\s|$)/.test(nx) || /^,?\s*remainder/.test(nx)) return keep(t);
      return !shown ? keep(t) : /^\s*,/.test(t) && /^\s*[A-Za-z]/.test(nx) && !/^\s*(?:aq\.?\s*|aqueous\s+)?(?:solution|in)\b/i.test(nx) ? ', ' : ' ';
    });
    // 함량을 뺀 뒤 남은 빈 괄호 '( )'·괄호 앞 쉼표 ', ('·홀로 남은 기호 정리(사용자 지적 2026-12-23). '(-)'는 입체 표시라 그대로
    s = s.replace(/([(\[])\s+-?/g, '$1').replace(/[\s,]+(?=[)\]])/g, '').replace(/\(\)|\[\]/g, ' ').replace(/[\s,]*,\s*(?=[(\[])/g, ' ').replace(/[\s,]*[(\[]\s*$/, ' ').replace(/_(?=\s|$)/g, ' ').replace(/\s_(?=[A-Za-z])/g, ' ').replace(/\s\.(?=\s)/g, ' ').replace(/\s[\/+](?=\s)(?!\s*[A-Za-z0-9(])/g, ' ');
    s = s.replace(/\u0001/g, '%').replace(/[\uE000-\uE009]/g, function (c) { return String(c.charCodeAt(0) - 0xE000); });
    s = s.replace(/(^|\s)-(?=[A-Za-z])/g, '$1').replace(/\s+/g, ' ').replace(/\s+,/g, ',').replace(/,{2,}/g, ',').trim();
    var w = s.split(' '), last = -1;
    w.forEach(function (x, i) { if (/[A-Za-z]{2,}/.test(x) && !/[가-힣]/.test(x)) last = i; });
    // 마지막 영문 낱말 뒤는 첫 국문 낱말 앞까지만 남김(뒤쪽 국문 별칭과 그 숫자·글자 '세라이트 545'·'클로르아민 T'를 뺌). 예전엔 숫자만 낱말을 다 지워 'pH 13'·'Tween 20'·'PEG 400'의 숫자가 빠졌음(2026-12-11, 338개)
    if (last >= 0 && !cut) { var tail = w.slice(last + 1), k = tail.findIndex(function (x) { return /[가-힣]/.test(x); }); w = w.slice(0, last + 1).concat(k < 0 ? tail : tail.slice(0, k)); }
    return w.join(' ').replace(/[,\s-]+$/, '').trim();
  };
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = U('shop/sian_shop.css');
  // CSS·글꼴이 화면보다 늦게 오면 그 전에 잰 위치·폭(장바구니 미리보기, 검색 표·필터)이 어긋남 -> 도착하면 다시 재게(2026-12-13)
  var cssAgain = function () { setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 30); };
  css.addEventListener('load', function () { cssAgain(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(cssAgain); }); window.addEventListener('load', cssAgain); document.head.appendChild(css);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  window.SIAN.esc = esc;
  // 브라우저 탭 아이콘(사용자 지시 2026-12-14): 카페24에 등록된 예전 빨간 J 대신 지금 로고(JS). 카페24 관리자에 favicon.ico를 올리면 검색엔진 등에도 바뀜
  (function () { document.querySelectorAll('link[rel~="icon"]').forEach(function (e) { e.remove(); }); var l = document.createElement('link'); l.rel = 'icon'; l.type = 'image/png'; l.href = U('shop/favicon.png'); document.head.appendChild(l); })();
  // 검색어는 q로 넘김(2026-12-14): keyword로 넘기면 카페24가 화면에 안 쓰는 자체 검색을 돌려 첫 응답이 약 1초(q는 약 0.3초). 예전 주소·바깥 링크의 keyword도 그대로 읽음
  window.SIAN.search = function (q) { return P + '/product/search.html?q=' + encodeURIComponent(q); };
  // 화면이 열리면 주소 글자만 keyword로 바꿔 둠(서버 요청 없음): 브라우저에 저장된 예전 검색 프로그램도 읽고, 카페24 통계·주소 공유도 예전 꼴 그대로. 새로고침하면 예전처럼 동작
  (function () { var p = new URLSearchParams(location.search), q = p.get('q'); if (q && !p.get('keyword') && /\/product\/search\.html$/.test(location.pathname)) { p.delete('q'); p.set('keyword', q); try { history.replaceState(history.state, '', location.pathname + '?' + p.toString() + location.hash); } catch (e) { } } })();
  window.SIAN.kw = function () { var p = new URLSearchParams(location.search); return p.get('q') || p.get('keyword') || ''; };
  // 검색어 길이(사용자 지시 2026-12-11): 한글이 있으면 1글자 이상, 영문만·숫자만(또는 섞임)은 2글자 이상일 때만 검색(띄어쓰기는 세지 않음, 예: 7·a는 검색 안 함, 물·a1은 검색).
  // 모자라면 보내지 않고 안내. 쇼핑몰 모든 검색창(keyword 입력칸)에 적용
  window.SIAN.N = (function () {
    var NR = [[/알코올/g, '알콜'], [/트라이/g, '트리'], [/다이/g, '디'], [/[싸사]이클로/g, '시클로'], [/[싸사]이오/g, '티오'], [/아이오딘/g, '요오드'], [/아이소/g, '이소'],
      [/하이드/g, '히드'], [/아마이드/g, '아미드'], [/사이드/g, '시드'], [/나이트/g, '니트'], [/포름/g, '폼'], [/에스테르/g, '에스터'], [/에테르/g, '에터'],
      [/글라이/g, '글리'], [/카르복/g, '카복'], [/알미늄/g, '알루미늄'], [/소듐/g, '나트륨'], [/포타슘/g, '칼륨'], [/플루오린/g, '플루오르'], [/크로뮴/g, '크롬'], [/망가니즈/g, '망간'],
      [/디옥세인|메테인|에테인|프로페인|[뷰부]테인|펜테인|헥세인|헵테인|옥테인|노네인|데케인/g, function (m) { return ({ '디옥세인': '디옥산', '메테인': '메탄', '에테인': '에탄', '프로페인': '프로판', '뷰테인': '부탄', '부테인': '부탄', '펜테인': '펜탄', '헥세인': '헥산', '헵테인': '헵탄', '옥테인': '옥탄', '노네인': '노난', '데케인': '데칸' })[m]; }],
      [/뷰/g, '부'], [/sulph/g, 'sulf'], [/aluminium/g, 'aluminum'], [/caesium/g, 'cesium'], [/[′’]/g, "'"]];
    function N(s) { var t = String(s == null ? '' : s).toLowerCase().replace(/[,\-‐‑–]/g, '').replace(/[ \t ]+/g, ''); NR.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }
    return N;
  })();
  /* 검색어 추천(사용자 지시 2026-12-11, 네이버처럼): 검색창에 치는 동안 아래에 추천 최대 8개. 이름 = shop/suggest.json(상품 노출동의어, 상품 수 많은 순).
     영문 자판으로 친 한글(tkdlzmffh = 사이클로)도 두벌식으로 바꿔 찾음(영문 그대로 맞는 이름 먼저). 길이 규칙은 qok와 같음 */
  var KO = { q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ', a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
    z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ', Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ' };
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  var VV = { 'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ', 'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ', 'ㅡㅣ': 'ㅢ' }, CC = { 'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ', 'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ', 'ㅂㅅ': 'ㅄ' };
  window.SIAN.en2ko = function (q) {   // 영문 자판 글자 -> 한글(두벌식). 영문 글자가 아닌 것(숫자·기호·띄어쓰기)은 그대로
    var j = String(q).split('').map(function (c) { return KO[c] || KO[c.toLowerCase()] || c; }), out = '', i = 0;
    var isV = function (c) { return c && JUNG.indexOf(c) >= 0; }, isC = function (c) { return c && CHO.indexOf(c) >= 0; }, isJ = function (c) { return c && c !== ' ' && JONG.indexOf(c) > 0; };
    while (i < j.length) {
      var c = j[i];
      if (isC(c) && isV(j[i + 1])) {
        var v = j[i + 1]; i += 2;
        if (isV(j[i]) && VV[v + j[i]]) { v = VV[v + j[i]]; i++; }
        var t = '';
        if (isC(j[i]) && !isV(j[i + 1])) {
          if (isC(j[i + 1]) && CC[j[i] + j[i + 1]] && !isV(j[i + 2])) { t = CC[j[i] + j[i + 1]]; i += 2; }
          else if (isJ(j[i])) { t = j[i]; i++; }
        }
        out += String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + (t ? JONG.indexOf(t) : 0));
      } else if (isV(c) && isV(j[i + 1]) && VV[c + j[i + 1]]) { out += VV[c + j[i + 1]]; i += 2; }
      else { out += c; i++; }
    }
    return out;
  };
  var SUG = null, SUGP = null;
  function sugLoad() {
    if (!SUGP) SUGP = J('shop/suggest.json').then(function (L) { SUG = L.map(function (x) { return [x[0], x[1], window.SIAN.N(x[0]), x[2]]; }); return SUG; }).catch(function () { SUGP = null; return null; });
    return SUGP;
  }
  function sugFind(q) {
    var k = window.SIAN.N(q); if (!k) return [];
    // 순서(사용자 결정 2026-12-13): 친 글자와 똑같은 이름 -> 나머지는 위치와 관계없이 상품 수 많은 순(같으면 앞부분이 맞는 이름, 짧은 이름 먼저). 가진 상품이 거의 같은 이름(노말헥산·n-헥산)은 하나만
    var H = []; for (var i = 0; i < SUG.length; i++) { var p = SUG[i][2].indexOf(k); if (p >= 0) H.push([SUG[i], SUG[i][2] === k ? 0 : 1, p ? 1 : 0]); }
    H.sort(function (x, y) { return x[1] - y[1] || y[0][1] - x[0][1] || x[2] - y[2] || x[0][0].length - y[0][0].length; });
    var g = {}, R = []; for (i = 0; i < H.length && R.length < 8; i++) { var x = H[i][0]; if (g[x[3]]) continue; g[x[3]] = 1; R.push(x); }
    return R;
  }
  function sugList(q) {
    var raw = q.replace(/\s+/g, ' ').trim(); if (!window.SIAN.qok(raw)) return [];
    var L = sugFind(raw);
    if (L.length < 8 && /[a-zA-Z]/.test(raw) && !/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(raw)) {   // 영문 자판으로 친 한글
      var ko = window.SIAN.en2ko(raw);
      if (/[가-힣]/.test(ko)) { var seen = {}; L.forEach(function (x) { seen[x[3]] = 1; }); sugFind(ko).forEach(function (x) { if (!seen[x[3]] && L.length < 8) L.push(x); }); }
    }
    return L;
  }
  function sugBox(f) { var d = f.querySelector('.s-sug'); if (!d) { d = document.createElement('div'); d.className = 's-sug'; d.hidden = true; if (!f.style.position) f.style.position = 'relative'; f.appendChild(d); } return d; }
  function sugShow(k) {
    var f = k.form, d = sugBox(f), q = k.value;
    var go = function () {
      if (k.value !== q) return;   // 그사이 글자가 바뀌었으면 새 차례가 그림
      var L = SUG ? sugList(q) : []; d._L = L; d._i = -1;
      if (!L.length || document.activeElement !== k) { d.hidden = true; return; }
      d.innerHTML = L.map(function (x, i) { return '<a href="#none" data-i="' + i + '"><span class="s-sug-ic">⌕</span><span>' + esc(x[0]) + '</span><small>' + x[1] + '</small></a>'; }).join('');
      d.hidden = false;
    };
    if (SUG) go(); else { d.hidden = true; d._L = null; sugLoad().then(go); }   // 추천을 처음 받는 동안 이전 검색어가 남지 않게
  }
  function sugPick(k, name) { k.value = name; var d = k.form.querySelector('.s-sug'); if (d) d.hidden = true; if (k.form.requestSubmit) k.form.requestSubmit(); else k.form.submit(); }
  var isKw = function (e) { return e.target && e.target.matches && e.target.matches('form input[name="keyword"]'); };
  /* 이전 검색어(사용자 지시 2026-12-13): 검색창을 누르면 이전에 조회한 검색어(최근 순 최대 10개), 글자를 치면 추천 검색어, 다 지우면 다시 이전 검색어.
     이 브라우저에만 저장(localStorage sian_recent), 검색 결과 화면을 열 때 기록. 하나씩 ✕ · 전체 삭제 */
  var RK = 'sian_recent';
  function recGet() { try { var L = JSON.parse(localStorage.getItem(RK) || '[]'); return Array.isArray(L) ? L.filter(function (x) { return typeof x === 'string' && x; }) : []; } catch (e) { return []; } }
  function recSet(L) { try { if (L.length) localStorage.setItem(RK, JSON.stringify(L.slice(0, 10))); else localStorage.removeItem(RK); } catch (e) { } }
  function recShow(k) {
    var d = sugBox(k.form), L = recGet(); d._L = L.map(function (x) { return [x]; }); d._i = -1;
    if (!L.length) { d.hidden = true; return; }
    d.innerHTML = '<div class="s-sug-h"><b>이전 검색어</b><button type="button" data-rall="1">전체 삭제</button></div>' +
      L.map(function (x, i) { return '<a href="#none" data-i="' + i + '"><span class="s-sug-ic">↺</span><span>' + esc(x) + '</span><button type="button" data-rdel="' + i + '" title="삭제" aria-label="' + esc(x) + ' 삭제">✕</button></a>'; }).join('');
    d.hidden = false;
  }
  // 누를 때: 치다 만 글자가 있으면 그 글자의 추천(사용자 지시 2026-12-13), 비었거나 방금 조회한 검색어 그대로면(defaultValue = 결과 화면이 넣은 값) 이전 검색어
  function kwOpen(k) { var v = k.value.trim(); if (v && v !== k.defaultValue.trim()) sugShow(k); else recShow(k); }
  document.addEventListener('focusin', function (e) { if (isKw(e)) { sugLoad(); preSearch(); kwOpen(e.target); } });
  // 검색창을 누르면 검색 자료(약 2MB, 바뀔 때만 새로 받음)를 미리 받아 첫 검색도 바로 나오게
  var PRS = 0; function preSearch() { if (PRS || /\/product\/(search|list)\.html$/.test(location.pathname)) return; PRS = 1; setTimeout(function () { fetch(U('shop/search.json'), { cache: 'force-cache' }).catch(function () { PRS = 0; }); }, 200); }
  document.addEventListener('click', function (e) { if (isKw(e)) kwOpen(e.target); });
  document.addEventListener('input', function (e) { if (!isKw(e)) return; var k = e.target; if (k.value.trim()) sugShow(k); else recShow(k); });
  document.addEventListener('focusout', function (e) { if (isKw(e)) { var d = e.target.form.querySelector('.s-sug'); if (d) setTimeout(function () { d.hidden = true; }, 150); } });
  document.addEventListener('keydown', function (e) {
    if (!isKw(e)) return; var k = e.target, d = k.form.querySelector('.s-sug'); if (!d || d.hidden || !d._L) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); var n = d._L.length; d._i = e.key === 'ArrowDown' ? (d._i + 1) % n : (d._i <= 0 ? n - 1 : d._i - 1);
      d.querySelectorAll('a').forEach(function (a, i) { a.classList.toggle('on', i === d._i); });
    } else if (e.key === 'Enter' && d._i >= 0) { e.preventDefault(); sugPick(k, d._L[d._i][0]); }
    else if (e.key === 'Escape') d.hidden = true;
  });
  document.addEventListener('mousedown', function (e) {   // 이전 검색어 지우기(이름 고르기보다 먼저)
    var h = e.target.closest && e.target.closest('.s-sug-h,[data-rdel]'); if (!h || !h.closest('.s-sug')) return; e.preventDefault(); e.stopImmediatePropagation();
    var b = e.target.closest('[data-rdel],[data-rall]'); if (!b) return; var L = recGet(); if (b.dataset.rall) L = []; else L.splice(+b.dataset.rdel, 1);
    recSet(L); recShow(b.closest('form').querySelector('input[name="keyword"]'));
  });
  document.addEventListener('mousedown', function (e) { var a = e.target.closest && e.target.closest('.s-sug a'); if (!a) return; e.preventDefault(); var f = a.closest('form'), k = f.querySelector('input[name="keyword"]'), d = a.closest('.s-sug'); sugPick(k, d._L[+a.dataset.i][0]); });
  // 수량 한도(사용자 지시 2026-12-11): 재고 50+ = 무제한(999), 10- = 9, 정확한 숫자(덕산) = 그 수. 목록·상세·장바구니가 같이 씀
  window.SIAN.qmax = function (st) { st = String(st == null ? '' : st).trim(); return /^\d+$/.test(st) ? Math.max(1, +st) : /^10-$/.test(st) ? 9 : 999; };
  window.SIAN.qok = function (q) { var t = String(q || '').replace(/\s+/g, ''); return /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(t) ? t.length >= 1 : t.length >= 2; };
  // 검색 결과 화면을 열면 이전 검색어에 기록
  if (/\/product\/search\.html$/.test(location.pathname)) {
    var rq = window.SIAN.kw().replace(/\s+/g, ' ').trim().slice(0, 60);
    if (rq && window.SIAN.qok(rq)) recSet([rq].concat(recGet().filter(function (x) { return window.SIAN.N(x) !== window.SIAN.N(rq); })));
  }
  function goBar() { var b = document.getElementById('sian-go'); if (!b) { b = document.createElement('div'); b.id = 'sian-go'; document.body.appendChild(b); } document.documentElement.classList.add('s-going'); }
  window.addEventListener('pageshow', function () { var b = document.getElementById('sian-go'); if (b) b.remove(); document.documentElement.classList.remove('s-going'); });   // 뒤로 가기로 돌아왔을 때
  document.addEventListener('submit', function (e) {
    var f = e.target, k = f && f.querySelector && f.querySelector('input[name="keyword"]'); if (!k) return;
    if (window.SIAN.qok(k.value)) {   // 바로 반응을 보이고(위쪽 진행 막대) 빠른 주소로 이동
      if (!/\/product\/search\.html/.test(f.getAttribute('action') || '')) return;
      e.preventDefault(); goBar(); location.href = window.SIAN.search(k.value.trim()); return;
    }
    e.preventDefault(); e.stopPropagation();
    var t = f.querySelector('.s-qmin'); if (!t) { t = document.createElement('span'); t.className = 's-qmin'; f.style.position = f.style.position || 'relative'; f.appendChild(t); }
    t.textContent = '2글자 이상 입력해 주세요.'; clearTimeout(t._h); t._h = setTimeout(function () { t.remove(); }, 2500); k.focus();
  }, true);
  /* 장바구니 담기(카페24 상세의 장바구니 단추와 같은 요청). items = [{no, variant, name, price, qty}]. 유해화학물질도 바로 담음, 본인인증(성인)·사업자등록증은 주문서에서(사용자 지시 2026-12-10, 2026-12-12 사업자만 + 둘 다) */
  // 담기 전에 장바구니에 이미 있는 수량까지 더해 재고 한도(SIAN.qmax)를 넘지 않게(사용자 지시 2026-12-11). 넘는 만큼은 줄이고, 더 담을 수 없으면 빼고 안내
  // 시약용 포장 수(사용자 지시 2026-12-24): 공급사마다 상품 수량 합 4개 = 1포장(유해·대용량도 같이 셈), 배송비는 포장마다 4,000원. 실제 금액은 카페24 공급사 배송 설정(수량별 차등)이 정함 -> 4를 바꾸면 카페24 구간도 같이 바꿀 것
  // Q = [[상품코드, 수량], …]. 우리 자료에 없는 상품이 섞이면 0(계산할 수 없음)
  window.SIAN.BOX = 4;
  window.SIAN.supOf = function (k) { var m = /^(SJ|DJ|DSP)_/.exec(k || ''); return m ? m[1] : ''; };
  window.SIAN.boxes = function (Q) {
    var o = {}, bad = false; Q.forEach(function (x) { var h = window.SIAN.supOf(x[0]); if (h) o[h] = (o[h] || 0) + (+x[1] || 1); else bad = true; });
    return bad ? 0 : Object.keys(o).reduce(function (t, h) { return t + Math.ceil(o[h] / window.SIAN.BOX); }, 0);
  };
  // 묶음별 배송비(장바구니·주문서 공용, 2026-12-14, 12-24 수량별): G = 묶음마다 [[상품코드, 수량], …]. 위 묶음과 같은 공급사면 포장이 늘어난 만큼만 아래 묶음에 적고, 안 늘면 '함께 발송'. 계산할 수 없으면 null
  window.SIAN.shipSplit = function (G, ship) {
    var S = window.SIAN, n = S.boxes([].concat.apply([], G)), any = G.some(function (g) { return g.length; }), u = !any ? 0 : ship == null || !n || ship % n ? null : ship / n, seen = {};
    return G.map(function (g) { var a = 0, b = 0, o = {}; g.forEach(function (x) { var h = S.supOf(x[0]); if (h) o[h] = (o[h] || 0) + (+x[1] || 1); });
      Object.keys(o).forEach(function (h) { var p = seen[h] || 0, d = Math.ceil((p + o[h]) / S.BOX) - Math.ceil(p / S.BOX); seen[h] = p + o[h]; if (d) a += d; else b++; });
      if (!g.length) return { fee: 0, note: '' }; if (u == null) return { fee: null, note: '주문서에서 계산' };
      return { fee: u * a, note: a && b ? '시약용 포장 ' + a + '개, 나머지는 함께 발송' : a ? '시약용 포장 ' + a + '개' : b ? '위 상품과 함께 발송' : '' }; });
  };
  // 회원 추가 할인율(사용자 결정 2026-12-14: 5%). 화면 표시용이고 실제 할인은 카페24 회원등급 설정(관리자 > 고객 > 회원등급)이 함 -> 오픈 때 카페24도 같은 값으로(지금 3%, 최대 5,000원). 10원 미만 버림
  window.SIAN.NPAY = 1;   // 장바구니 네이버페이 주문형(주문목적 옵션) 켜기 1 | 끄기 0: 문제가 생기면 0으로 바꾸고 export·publish -> 단추가 사라지고 [구매하기](우리 주문서)만 남음(백업, 2026-12-17)
  window.SIAN.MEMBER_RATE = 3;   // 2026-12-17 사용자 지시로 3%(카페24 회원등급 설정과 같음)
  window.SIAN.memberCut = function (p) { return Math.floor(p * window.SIAN.MEMBER_RATE / 1000) * 10; };
  window.SIAN.rateOf = function (d, p) { var v = p ? Math.round(d / p * 1000) / 10 : 0; return v && Math.abs(v - window.SIAN.MEMBER_RATE) < .1 ? window.SIAN.MEMBER_RATE : v; };
  // 묶음 계산식: 상품금액 − 할인 + 배송비 = 주문금액(사용자 지시 2026-12-14). w 소비자가 합, d 할인, p 할인한 금액, s = shipSplit 한 묶음, m 회원 추가 할인(p에서 이미 뺀 값)
  window.SIAN.eqRow = function (w, d, p, s, m) {
    var won = function (n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }, f = s && s.fee;
    return '<span>상품금액 <b>' + won(w) + '</b></span>' + (d ? '<i>−</i><span>할인 <b class="dc">' + won(d) + '</b></span>' : '') + (m ? '<i>−</i><span>회원추가할인 <b class="mb">' + won(m) + '</b></span>' : '') + (s ? '<i>+</i><span>배송비' + (f != null ? ' <b>' + won(f) + '</b>' : '') + (s.note ? ' <small>(' + (m ? s.note.replace(/^.*, /, '') : s.note) + ')</small>' : '') + '</span>' : '') + '<i>=</i><span>주문금액 <b class="z">' + won(p + (f || 0)) + '</b></span>';
  };
  /* 장바구니 단추 메뉴(2026-12-16): 담기 | 바로구매. 메뉴 밖을 누르거나 Esc면 닫힘 */
  window.SIAN.cartMenu = function (btn, onAdd, onBuy) {
    var old = document.getElementById('sian-cmenu'); if (old) { var same = old._btn === btn; old._close(); if (same) return; }
    var m = document.createElement('div'); m.id = 'sian-cmenu'; m._btn = btn; m.innerHTML = '<button type="button" class="a">장바구니 담기</button><button type="button" class="b">바로구매</button>';
    document.body.appendChild(m); var r = btn.getBoundingClientRect(), w = m.offsetWidth;
    m.style.left = Math.min(window.innerWidth - w - 8, r.left + window.scrollX + 14) + 'px'; m.style.top = (r.top + window.scrollY + 16) + 'px';
    var close = function () { m.remove(); document.removeEventListener('click', out, true); document.removeEventListener('keydown', esc); }, out = function (e) { if (!m.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); }, esc = function (e) { if (e.key === 'Escape') close(); };
    m._close = close; setTimeout(function () { document.addEventListener('click', out, true); }, 0); document.addEventListener('keydown', esc);
    m.querySelector('.a').onclick = function () { close(); onAdd(); }; m.querySelector('.b').onclick = function () { close(); onBuy(); };
  };
  /* 바로구매(2026-12-16): 이 상품만으로 주문서. 카페24 바로구매(is_direct_buy=T)는 주문서에 이 상품만 보임(장바구니 상품은 주문서에 안 들어감, 시험 확인) */
  window.SIAN.buyNow = function (it) {
    var f = new URLSearchParams();
    [['selected_item[]', (it.qty || 1) + '||' + it.variant], ['relation_product', 'yes'], ['is_individual', 'F'], ['product_no', it.no], ['product_name', it.name],
     ['main_cate_no', '0'], ['display_group', '0'], ['option_type', 'T'], ['product_min', '1'], ['command', 'add'], ['has_option', 'F'], ['product_price', it.price],
     ['delvType', 'A'], ['redirect', '1'], ['product_max_type', 'F'], ['product_max', '-1'], ['basket_type', 'A0000'], ['prd_detail_ship_type', 'P'],
     ['quantity', it.qty || 1], ['is_direct_buy', 'T'], ['is_cultural_tax', 'F']].forEach(function (kv) { f.append(kv[0], kv[1]); });
    return fetch(P + '/exec/front/order/basket/', { method: 'POST', body: f, credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (!j || j.result < 0) { window.SIAN.toast((j && j.alertMSG) || '바로구매를 하지 못했습니다. 다시 눌러 주세요'); return; }
        var u = P + '/order/orderform.html?basket_type=A0000&delvtype=' + (j.sDelvType || 'A');
        location.href = j.isLogin === 'T' || j.useOrderLoginSkip === 'T' ? u : P + '/member/login.html?noMember=1&returnUrl=' + encodeURIComponent(u);
      }).catch(function () { window.SIAN.toast('바로구매를 하지 못했습니다. 다시 눌러 주세요'); });
  };
  window.SIAN.addCart = function (items) {
    var hasCart = /(?:^|;\s*)basketcount_1=[1-9]/.test(document.cookie);
    var cartNow = window.SIAN.cart ? Promise.resolve(window.SIAN.cart) : hasCart && window.SIAN.cartLoad ? window.SIAN.cartLoad().then(function () { return window.SIAN.cart || {}; }) : Promise.resolve({});
    var ci = J('shop/cartinfo.json').catch(function () { return {}; });
    return Promise.all([cartNow, ci]).then(function (a) {
      var have = a[0] || {}, I = a[1] || {}, msg = [], ok = [];
      items.forEach(function (it) {
        var o = I[String(it.no)] || {}, mx = window.SIAN.qmax(o.stock), h = have[String(it.no)] || 0, q = it.qty || 1;
        if (h + q > mx) { var can = mx - h; msg.push((o.nm || it.name) + ': 재고 ' + mx + '개' + (h ? ' 중 ' + h + '개 담김' : '') + (can > 0 ? ', ' + can + '개만 담음' : ', 더 담을 수 없음')); if (can <= 0) return; it = Object.assign({}, it, { qty: can }); }
        ok.push(it);
      });
      if (msg.length) window.SIAN.toast(msg.join(' / '));
      if (!ok.length) return 0;
      return addCartRaw(ok, msg.length > 0);
    });
  };
  var addCartRaw = function (items, quiet) {
    if (window.SIAN.cartAdding) window.SIAN.cartAdding(items);   // 미리보기를 바로 펼침(2026-12-16)
    return items.reduce(function (pr, it) {
      return pr.then(function (okn) {
        var f = new URLSearchParams();
        [['selected_item[]', (it.qty || 1) + '||' + it.variant], ['relation_product', 'yes'], ['is_individual', 'F'], ['product_no', it.no], ['product_name', it.name],
         ['main_cate_no', '0'], ['display_group', '0'], ['option_type', 'T'], ['product_min', '1'], ['command', 'add'], ['has_option', 'F'], ['product_price', it.price],
         ['delvType', 'A'], ['redirect', '2'], ['product_max_type', 'F'], ['product_max', '-1'], ['basket_type', 'A0000'], ['prd_detail_ship_type', 'P'],
         ['quantity', it.qty || 1], ['is_direct_buy', 'F'], ['is_cultural_tax', 'F']].forEach(function (kv) { f.append(kv[0], kv[1]); });
        return fetch(P + '/exec/front/order/basket/', { method: 'POST', body: f, credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' } })
          .then(function (r) { return okn + (r.ok ? 1 : 0); });
      });
    }, Promise.resolve(0)).then(function (n) { window.SIAN._just = { no: items.map(function (x) { return String(x.no); }), at: Date.now() }; try { var AT = JSON.parse(localStorage.getItem('sianAddT') || '{}'), now = Date.now(); items.forEach(function (x, k) { AT[x.no] = now + k; }); localStorage.setItem('sianAddT', JSON.stringify(AT)); } catch (e) { } window.SIAN._cartDirty = true; if (window.SIAN.cart) items.forEach(function (x) { window.SIAN.cart[String(x.no)] = (window.SIAN.cart[String(x.no)] || 0) + (x.qty || 1); }); /* 2026-12-16: 버리면(null) 다음 담기 때 장바구니를 다시 받느라 0.45초 늦음 */ if (!quiet) window.SIAN.toast(n + '개 상품을 장바구니에 담았습니다', P + '/order/basket.html'); if (window.SIAN.cartAdded) window.SIAN.cartAdded(); else if (window.SIAN.cartOpen) window.SIAN.cartOpen(true); return n; });
  };
  window.SIAN.MAIL = 'triorabbits@naver.com';
  // 견적서·거래명세서 프로그램(sian_docs.js)은 단추를 누를 때만 받음(2026-12-12)
  var DOCP; window.SIAN.docsLoad = function () { return DOCP || (DOCP = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = U('shop/sian_docs.js'); s.onload = function () { ok(window.SIAN.docs); }; s.onerror = function () { DOCP = null; no(new Error('sian_docs')); }; document.head.appendChild(s); })); };
  /* 구매자 확인(사용자 지시 2026-12-14): 상호(성명) | 사업자번호만 적음. 주소·구매용도는 주문서의 배송지·주문 목적과 겹쳐 칸을 뺌(같은 날), 대장에는 그 값을 넣음. 주문서·주문 완료·주문상세가 같은 칸을 씀.
     유해화학물질·후불은 사업자만 되므로(2026-12-12 결정) 번호는 사업자등록번호(고유번호) 10자리만 받음. 보관은 관리자 PC 구매자확인대장(admin_ledger.py) */
  window.SIAN.bizNoOk = function (v) { var d = String(v || '').replace(/\D/g, ''); if (d.length !== 10) return ''; var k = [1, 3, 7, 1, 3, 7, 1, 3, 5], s = 0; for (var i = 0; i < 9; i++) s += d[i] * k[i]; s += Math.floor(d[8] * 5 / 10); return (10 - s % 10) % 10 === +d[9] ? d.slice(0, 3) + '-' + d.slice(3, 5) + '-' + d.slice(5) : ''; };
  window.SIAN.bizForm = function (v) {
    v = v || {};
    return '<div class="s-bf">' + [['name', '상호(성명)', 30, '사업자등록증의 상호 - 학교/기관명/사업자명', 'organization'], ['no', '사업자번호', 12, '사업자등록번호(고유번호) 10자리', 'off']].map(function (f) {
      return '<label><span>' + f[1] + ' <em>*</em></span><input data-bf="' + f[0] + '" maxlength="' + f[2] + '" placeholder="' + f[3] + '" autocomplete="' + f[4] + '"' + (f[0] === 'no' ? ' inputmode="numeric"' : '') + ' value="' + esc(v[f[0]] || '') + '"></label>';
    }).join('') + '</div>';
  };
  // 칸 읽기: {name, no, err(빠졌거나 틀린 것), el(그 칸)}. 구분 글자 |와 줄바꿈은 뺌
  window.SIAN.bizRead = function (box) {
    var g = function (k) { return box.querySelector('[data-bf=' + k + ']'); }, t = function (k) { return g(k).value.replace(/[|\r\n\t]+/g, ' ').trim(); };
    var v = { name: t('name'), no: window.SIAN.bizNoOk(t('no')) };
    [['name', '상호(성명)를 적어 주세요'], ['no', t('no') ? '사업자번호 10자리를 확인해 주세요' : '사업자번호를 적어 주세요']].some(function (f) { if (!v[f[0]]) { v.err = f[1]; v.el = g(f[0]); return true; } });
    return v;
  };
  window.SIAN.bizText = function (order, v) { return ['[사업자등록증] ' + (order ? '주문번호 ' + order : '주문 전'), '상호(성명): ' + v.name, '사업자번호(생년월일): ' + v.no].join('\n'); };
  window.SIAN.bizdoc = function (order, v) {
    return '<div class="s-bizdoc s-bizf" id="s-bizdoc" data-order="' + esc(order || '') + '"><div><b>사업자등록증(고유번호증) 제출</b>' + (v && v.why ? '<span class="s-bwhy">' + v.why + '</span>' : '') + '<span>' + (order ? '주문번호 <b>' + esc(order) + '</b> · ' : '') + '상호와 사업자번호를 적고 <b>사업자등록증 제출하기</b>로 사진 또는 PDF를 올려 주세요(10MB 이하).</span></div>' +
      window.SIAN.bizForm() + '<div class="s-bfb">' + window.SIAN.bizUp() + '<em class="s-bfe"></em></div><small class="s-bfp">적은 내용과 등록증은 구매자 확인과 판매 기록 보관을 위해서만 쓰며 5년간 보관합니다.</small></div>';
  };
  /* 비회원 주문조회(2026-12-22 사용자 지시: 주문한 창을 닫기 전에는 비밀번호를 다시 묻지 않고 주문내역). 카페24는 비회원에게 주문번호만으로 내역을 열지 않음(12-22 확인)
     -> 주문서에 적은 비밀번호를 이 탭의 sessionStorage 'sian_guest'에만 두었다가(탭을 닫으면 사라짐, 우리 서버로 보내지 않음) 카페24 비회원 조회 양식(member_passport_order.html, 같은 도메인)에
     주문자명·주문번호와 함께 넣어 카페24 정규 절차로 조회함. 통과하면 to로 이동, 안 되면 저장한 비밀번호를 지우고 같은 양식을 보여 손님이 직접 입력 */
  window.SIAN.guestGet = function () { try { return JSON.parse(sessionStorage.getItem('sian_guest') || 'null'); } catch (e) { return null; } };
  window.SIAN.guestOrder = function (to) {
    var S = window.SIAN, P = S.P, o = S.guestGet(); if (!o || !o.no) return false; if (document.getElementById('sian-guest')) return true;
    to = to || P + '/myshop/order/list.html';
    var w = document.createElement('div'), sent = false; w.id = 'sian-guest'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', '비회원 주문조회');
    w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,39,71,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:16px/1.6 "Noto Sans KR",sans-serif';
    w.innerHTML = '<p style="margin:0;background:#fff;border-radius:14px;padding:24px 32px;color:#0f2747;font-weight:700">주문내역을 여는 중입니다</p><div style="position:absolute;left:-9999px;width:460px;max-width:100%;height:520px;max-height:100%;background:#fff;border-radius:14px;overflow:hidden"><button type="button" aria-label="닫기" style="position:absolute;right:8px;top:8px;z-index:2;width:40px;height:40px;border:0;background:none;font-size:24px;line-height:1;color:#0f2747;cursor:pointer">×</button><iframe title="비회원 주문조회" style="width:100%;height:100%;border:0"></iframe></div>';
    var f = w.querySelector('iframe'), box = w.querySelector('div'), tm, close = function () { clearTimeout(tm); w.remove(); document.removeEventListener('keydown', key); }, key = function (e) { if (e.key === 'Escape') close(); };
    var show = function () { clearTimeout(tm); var p = w.querySelector('p'); if (p) p.remove(); box.style.position = 'relative'; box.style.left = '0'; };
    w.querySelector('button').onclick = close; w.onclick = function (e) { if (e.target === w) close(); }; document.addEventListener('keydown', key);
    if (o.pw) f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');   // 자동 조회 동안 카페24 실패 알림창을 막음(손님이 직접 넣을 때는 풀어 카페24 안내가 보이게)
    tm = setTimeout(show, 12000);
    f.onload = function () {
      var d, u; try { d = f.contentDocument; u = f.contentWindow.location; } catch (e) { location.href = to; return; }
      if (!u || u.href === 'about:blank') return;
      if (!/member_passport_order/.test(u.pathname)) {
        if (/\/myshop\/order\//.test(u.pathname)) location.href = to;   // 통과
        else if (/\/(protected|member)\//.test(u.pathname)) location.href = u.href;   // '로그인으로 돌아가기'
        return;   // 조회 처리 중간 화면(실패 알림 뒤 조회 양식으로 돌아옴)
      }
      var st = d.createElement('style'); st.textContent = '#ecpp_back,#ecpp_home{display:none!important}'; d.head.appendChild(st);
      var a = d.getElementById('order_name'), b = d.getElementById('order_id'), c = d.getElementById('order_password'), go = d.querySelector('#historyNoLoginForm button[type=submit]'), typed = false;
      var put = function (x, v) { if (x && v && x.value !== v) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } };
      if (o.pw && !sent && a && b && c && go) { sent = true; setTimeout(function () { put(a, o.nm); put(b, o.no); put(c, o.pw); go.click(); }, 300); return; }
      if (sent && o.pw) { o.pw = ''; try { sessionStorage.setItem('sian_guest', JSON.stringify(o)); } catch (e) { } }   // 자동 조회가 통과하지 못함
      [a, b].forEach(function (x) { if (x) x.addEventListener('keydown', function () { typed = true; }); });
      var fill = function () { if (!typed) { put(a, o.nm); put(b, o.no); } };
      fill(); setTimeout(fill, 400); setTimeout(fill, 1200);   // 브라우저 자동 채움이 주문번호 칸에 로그인 아이디를 넣는 것을 되돌림
      f.removeAttribute('sandbox'); show(); if (c) c.focus();
    };
    f.src = P + '/protected/member_passport_order.html?noMemberOrder=T&returnUrl=' + encodeURIComponent('/myshop/order/list.html');
    document.body.appendChild(w); return true;
  };
  /* 사업자등록증 올리기(사용자 지시 2026-12-15, 예전 문자·카카오톡·메일 단추 대신): 단추 하나로 파일을 고르면 그 자리에서 카페24 게시판 '사업자등록증 제출'(3001, 비밀글)에
     바로 등록함(게시판 글쓰기 화면으로 가지 않음, 회원·비회원 모두). 숨은 iframe에 글쓰기 화면을 열어 칸을 채우고 등록.
     비회원은 카페24가 보안문자를 요구하므로 그림을 보여 주고 입력받음. PDF·이미지는 그대로 올림(게시판이 PDF를 거절할 때만 이름 끝에 .txt, 2026-12-15) */
  window.SIAN.BIZBOARD = 3001;
  /* 등록증 낸 시각(2026-12-20 사용자 지시: '등록증 제출함 - YYYY/MM/DD HH:MM 제출완료'): 게시판 3001 목록의 글 제목·시각으로 찾음.
     1) 제목에 주문번호가 있는 글 2) 이 브라우저에서 올린 기록 3) 주문서에서 '지금 제출'한 주문은 같은 사업자번호로 주문 시각 이전 마지막 글. 못 찾으면 '' */
  window.SIAN.bizSentAt = function (no, ad, otime) {
    var S = window.SIAN, ls = ''; try { ls = localStorage.getItem('sian_biz_' + no) || ''; } catch (e) { }
    S._bizPosts = S._bizPosts || fetch(S.P + '/board/free/list.html?board_no=' + S.BIZBOARD, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
      var d = new DOMParser().parseFromString(h, 'text/html');
      return [].map.call(d.querySelectorAll('table tbody tr'), function (tr) { var t = (tr.textContent || '').replace(/\s+/g, ' '), m = t.match(/(20\d\d-\d\d-\d\d \d\d:\d\d)/); return m ? { t: t, at: m[1] } : null; }).filter(Boolean);
    }).catch(function () { return []; });
    var two = function (n) { return (n < 10 ? '0' : '') + n; }, fmt = function (s) { return s.replace(/-/g, '/'); };
    var stOf = function (t) { var m = t.match(/\[자동확인 ([^\]]+)\]/), k = m && Object.keys(S.BIZST).filter(function (x) { return S.BIZST[x] === m[1]; })[0]; if (k) return k; m = t.match(/· (번호일치|번호상이|확인중)\s*$/); return m ? { 번호일치: 'ok', 번호상이: 'name', 확인중: 'unread' }[m[1]] : ''; };   // 주문서 추가정보 [자동확인 …] | 글 제목 끝 한 단어
    return S._bizPosts.then(function (P) {   // 결과 { at: 'YYYY/MM/DD HH:MM', st: ok|name|nodoc|unread|'' } 또는 null
      var am = ad.match(/(?:게시판에 )?제출함 (20\d\d-\d\d-\d\d \d\d:\d\d)/); if (am) return { at: fmt(am[1]), st: stOf(ad) };   // 주문서에서 낸 것: 추가정보에 시각·자동확인 결과
      var hit = P.filter(function (p) { return p.t.indexOf('주문 ' + no) >= 0; })[0]; if (hit) { var lo = ls && /^\{/.test(ls) ? JSON.parse(ls) : null; return { at: fmt(hit.at), st: stOf(hit.t) || (lo && lo.st) || "" }; }
      if (ls) { var o = /^\{/.test(ls) ? JSON.parse(ls) : { t: +ls, st: '' }, d = new Date(o.t); return { at: d.getFullYear() + '/' + two(d.getMonth() + 1) + '/' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()), st: o.st || '' }; }
      var bn = (ad.match(/\d{3}-\d{2}-\d{5}/) || [])[0], ot = (otime || '').slice(0, 16);
      if (/제출함/.test(ad) && bn && ot) { var c = P.filter(function (p) { return p.t.indexOf(bn) >= 0 && p.at <= ot; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; })[0]; if (c) return { at: fmt(c.at), st: stOf(c.t) }; }
      return null;
    });
  };
  window.SIAN.bizSentTxt = function (r) {   // 제출 문구(2026-12-20 사용자 지시, 주문서·주문내역·주문상세 같은 꼴)
    return r.st === 'ok' ? '등록증제출함 - 사업자등록번호일치 (' + r.at + ')' : /name|nodoc/.test(r.st) ? '등록증제출함 - 사업자등록번호상이함 다시 제출해주세요' : r.st === 'unread' ? '등록증제출함 - 확인중 (' + r.at + ')' : '등록증제출함 (' + r.at + ')';
  };
  window.SIAN.bizUpOk = function (up, ok) {   // 번호일치로 올라가면 단추 녹색 + '사업자등록증 제출완료'(2026-12-20 사용자 지시)
    up.classList.toggle('g', !!ok); if (ok) up.classList.add('ok'); var lb = up.querySelector('.s-bupb'), tn = lb && [].filter.call(lb.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })[0];
    if (tn) tn.textContent = ok ? '사업자등록증 제출완료' : '사업자등록증 제출하기';
  };
  window.SIAN.bizUp = function () {
    return '<div class="s-bup"><label class="s-bag"><input type="checkbox"><span>[필수] 등록증의 이름, 상호, 사업자번호를 구매자 확인과 판매 기록 보관을 위해 5년간 보관하는 데 동의합니다.</span></label><label class="s-bupb"><input type="file" accept="image/*,.pdf,application/pdf" hidden>사업자등록증 제출하기</label>' +
      '<span class="s-bcap" hidden><img alt="보안문자"><a href="#" data-cap="re" class="s-bcre" title="새로고침" aria-label="보안문자 새로고침"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="pointer-events:none"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a><input placeholder="보안문자 입력" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" data-cap="go">등록</button></span>' +
      '<em class="s-bupm"></em></div>';
  };
  /* 등록증 글에 넣을 구매 정보(사용자 지시 2026-12-15): 제목 = 구매자명 · 상호 · 사업자번호, 본문 = 구매 정보 + 상품을 유해/일반으로 나눠 자동 기재.
     주문서는 sian_orderform.js의 SIAN.bizInfo()(받는사람·연락처·주문 목적·상품별 수량·금액), 주문 완료·주문상세는 화면의 상품 링크를 cartinfo로 찾음 */
  function bizInfo() {
    var S = window.SIAN;
    if (S.bizInfo) return Promise.resolve(S.bizInfo());
    return S.J('shop/cartinfo.json').catch(function () { return {}; }).then(function (I) {
      var seen = {}, items = [];
      [].forEach.call(document.querySelectorAll('a[href*="product_no="]'), function (a) {
        if (a.closest('#sian-head, .s-cp, #sian-cart, .s-pk')) return;
        var m = (a.getAttribute('href') || '').match(/product_no=(\d+)/), d = m && I[m[1]]; if (!d || seen[m[1]]) return; seen[m[1]] = 1;
        var row = a.closest('tr, li, .ec-base-prdInfo') || a.parentNode, tx = (row.innerText || '').replace(/\s+/g, ' ');
        var q = tx.match(/(?:수량\s*:?\s*)?(\d+)\s*개/), pr = tx.match(/([0-9,]+)\s*원/g) || [];
        items.push({ d: d, name: d.nm || a.textContent.trim(), qty: q ? +q[1] : 0, sum: pr.length ? +pr[pr.length - 1].replace(/[^0-9]/g, '') : 0 });
      });
      var th = function (re) { var r = [].filter.call(document.querySelectorAll('th'), function (h) { return re.test(h.textContent.replace(/\s/g, '')); })[0]; return r ? ((r.nextElementSibling || {}).innerText || '').trim().split('\n')[0] : ''; };
      return { buyer: th(/^(주문자|주문하시는분|받는분|받는사람)/), phone: th(/^(휴대전화|연락처)/), purpose: '', items: items };
    });
  }
  function bizBody(order, v, info, fname) {
    var S = window.SIAN, won = function (n) { return n ? Number(n).toLocaleString('ko-KR') + '원' : ''; };
    var line = function (x) { var d = x.d || {}; return [d.pk, x.name || d.nm, d.maker, d.cas && 'CAS ' + d.cas, d.pack, x.qty && x.qty + '개', won(x.sum)].filter(Boolean).join(' | '); };
    var hz = info.items.filter(function (x) { return x.d && x.d.hz === 'Y'; }), gn = info.items.filter(function (x) { return !(x.d && x.d.hz === 'Y'); });
    var P = ['■ 구매자 정보', '구매자: ' + (info.buyer || '미기재'), '상호(성명): ' + v.name, '사업자번호: ' + v.no];
    if (info.phone) P.push('연락처: ' + info.phone);
    P.push('주문번호: ' + (order || '주문 전(주문서에서 제출)'));
    if (info.purpose) P.push('주문 목적: ' + info.purpose);
    P.push('', '■ 유해화학물질 ' + hz.length + '종'); hz.forEach(function (x) { P.push('· ' + line(x)); }); if (!hz.length) P.push('· 없음');
    P.push('', '■ 일반시약 ' + gn.length + '종'); gn.forEach(function (x) { P.push('· ' + line(x)); }); if (!gn.length) P.push('· 없음');
    var tot = info.items.reduce(function (s, x) { return s + (x.sum || 0); }, 0); if (tot) P.push('', '상품 합계: ' + won(tot));
    P.push('', '첨부: ' + fname);
    if (v.ocr) P.push('자동 확인: ' + (window.SIAN.BIZST[v.ocr.st] || '') + (v.ocr.st === 'name' ? ' (적은 상호: ' + v.name + ')' : ''));
    return '<p>' + P.map(function (s) { return s ? S.esc(s) : '<br>'; }).join('</p><p>') + '</p>';
  }
  /* 등록증 자동 확인(2026-12-20 사용자 지시): 올리는 순간 브라우저에서 글자 인식(tesseract.js 한국어, PDF는 pdf.js로 첫 쪽을 그림으로).
     등록증인지(사업자등록증·고유번호증·등록번호·세무서·국세청 글자 | 적은 사업자번호가 보임) + 상호가 같은지(띄어쓰기·(주)·주식회사·(사)·사단법인 등 법인 꼴을 빼고 비교,
     인식 오차는 80% 이상 비슷하면 같음). 결과 ok | name(사업자명 상이) | nodoc(등록증 아님 의심) | unread(못 읽음) -> 글 제목 끝 [자동확인 …]로 남겨 주문내역에 표시 */
  var LEGAL = /\(\s*(주|유|사|재|합|학|의|복|농|영)\s*\)|㈜|㈔|㈕|㈐|주식회사|유한책임회사|유한회사|합자회사|합명회사|사단법인|재단법인|학교법인|의료법인|사회복지법인|농업회사법인|영농조합법인|어업회사법인/g;
  window.SIAN.bizNorm = function (s) { return String(s || '').replace(/\s+/g, '').replace(LEGAL, '').toLowerCase().replace(/[^0-9a-z가-힣]/g, ''); };   // 띄어쓰기·대소문자·특수문자·법인 꼴 빼고 상호만(2026-12-20 사용자 지시)
  function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) d[i] = [i]; for (j = 0; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  window.SIAN.bizNameIn = function (name, text) {
    var n = window.SIAN.bizNorm(name), t = window.SIAN.bizNorm(text); if (!n) return false; if (t.indexOf(n) >= 0) return true;
    for (var L = Math.max(1, n.length - 1); L <= n.length + 1; L++) for (var i = 0; i + L <= t.length; i++) if (1 - lev(n, t.substr(i, L)) / Math.max(n.length, L) >= 0.8) return true;
    return false;
  };
  window.SIAN.bizJudge = function (text, v) {
    var t0 = String(text || '').replace(/\s+/g, ''), no = String(v.no || '').replace(/\D/g, '');
    var doc = /사업자등록증|고유번호증|등록번호|세무서|국세청/.test(t0), num = no.length === 10 && t0.replace(/[-–—_.]/g, '').indexOf(no) >= 0;
    if (num) return 'ok';   // 사업자등록번호가 같은지만 본다(2026-12-20 사용자 지시, 상호 비교 bizNameIn은 쓰지 않음)
    return !doc && t0.length < 15 ? 'unread' : 'name';
  };
  window.SIAN.BIZTT = { ok: '번호일치', name: '번호상이', nodoc: '번호상이', unread: '확인중' };
  window.SIAN.BIZST = { ok: '사업자등록번호일치', name: '사업자등록번호상이', nodoc: '사업자등록번호상이', unread: '판독불가' };
  function jsload(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  window.SIAN.bizOcr = function (f, v, pdf) {
    var J = 'https://cdn.jsdelivr.net/npm/', run = (window.Tesseract ? Promise.resolve() : jsload(J + 'tesseract.js@5/dist/tesseract.min.js')).then(function () {
      if (!pdf) return f;
      return (window.pdfjsLib ? Promise.resolve() : jsload(J + 'pdfjs-dist@3.11.174/build/pdf.min.js')).then(function () {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = J + 'pdfjs-dist@3.11.174/build/pdf.worker.min.js'; return f.arrayBuffer();
      }).then(function (b) { return window.pdfjsLib.getDocument({ data: b }).promise; }).then(function (doc) { return doc.getPage(1); }).then(function (pg) {
        var vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
        return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { return c; });
      });
    }).then(function (src) { return window.Tesseract.recognize(src, 'kor'); }).then(function (r) { var t = (r && r.data && r.data.text) || ''; return { st: window.SIAN.bizJudge(t, v), t: t }; });
    return Promise.race([run.catch(function () { return { st: 'unread', t: '' }; }), new Promise(function (ok) { setTimeout(function () { ok({ st: 'unread', t: '' }); }, 45000); })]);
  };
  /* 개인정보 동의는 고객이 직접 체크(2026-12-22 결제 점검: 예전엔 코드가 대신 체크함). 체크 전에는 파일 고르는 창도 열지 않음 */
  function agOk(up) { var g = up.querySelector('.s-bag input'); return !g || g.checked; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.s-bupb'), up = b && b.closest('.s-bup'); if (!up || agOk(up)) return;
    e.preventDefault(); var m = up.querySelector('.s-bupm'); m.textContent = '개인정보 보관 동의에 체크해 주세요.'; m.classList.add('bad');
  }, true);
  function bizSend(bx) {
    var S = window.SIAN, up = bx.querySelector('.s-bup'), msg = up.querySelector('.s-bupm'), cap = up.querySelector('.s-bcap'), inp = up.querySelector('input[type=file]');
    var say = function (m, bad) { msg.textContent = m; msg.classList.toggle('bad', !!bad); };
    var v = S.bizRead(bx), er = bx.querySelector('.s-bfe, [data-g=biz] .s-gn');
    if (er) er.textContent = v.err || '';
    if (v.err) { inp.value = ''; v.el.focus(); return; }
    if (!agOk(up)) { inp.value = ''; return say('개인정보 보관 동의에 체크해 주세요.', true); }
    var f = inp.files && inp.files[0]; if (!f) return;
    if (f.size > 10 * 1024 * 1024) { inp.value = ''; return say('10MB 이하 파일만 올릴 수 있습니다.', true); }
    var pdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf';
    if (!pdf && !/^image\//.test(f.type)) { inp.value = ''; return say('사진(이미지) 또는 PDF 파일을 골라 주세요.', true); }
    var order = bx.dataset.order || '', name = f.name.replace(/[\\/:*?"<>|]/g, '_');
    // PDF·이미지는 그대로 올림(2026-12-15 사용자 지시). 게시판이 PDF를 거절하면 이름 끝에 .txt를 붙여 한 번 더(예전 방식)
    var file = f, txt = pdf ? new File([f], (/\.pdf$/i.test(name) ? name : name + '.pdf') + '.txt', { type: 'text/plain' }) : null, retried = false, fi = null;
    say('올리는 중...'); up.classList.remove('ok');
    var old = document.getElementById('s-bupf'); if (old) old.remove();
    /* 숨은 iframe(다른 화면으로 못 넘어가게 sandbox)에 글쓰기 화면을 열고 칸을 채운 뒤, 카페24 등록 함수가 양식을 보낼 때 화면 이동 대신 fetch로 보내
       응답의 alert 문구로 성공·실패를 가림(2026-12-15: 등록 뒤 카페24가 이전 화면(주문서)으로 돌려보내 화면으로는 판정이 안 됨) */
    var fr = document.createElement('iframe'); fr.id = 's-bupf'; fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
    fr.style.cssText = 'position:absolute;left:-9999px;top:0;width:900px;height:900px;border:0;visibility:hidden';
    var done = false, busy = false, need = false, w, d, im;
    var end = function () { done = true; clearTimeout(tm); cap.hidden = true; inp.value = ''; fr.remove(); };
    var fail = function (m) { end(); say(m || '등록하지 못했습니다. 다시 올려 주세요.', true); };
    var tm = setTimeout(function () { if (!done) fail('응답이 없어 등록하지 못했습니다. 다시 올려 주세요.'); }, 90000);
    var draw = function () { try { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); cap.querySelector('img').src = c.toDataURL(); } catch (e) { } };
    var newCap = function () { if (!im) return; im.onload = draw; w.BOARD.refresh_captcha('Write', ''); cap.querySelector('input').value = ''; };
    var showCap = function (m) {
      clearTimeout(tm); cap.hidden = false; var ci = cap.querySelector('input'); ci.focus();   // 보안문자 입력을 기다리는 동안은 시간 제한을 멈춤(2026-12-19)
      cap.onclick = function (e) {
        var k = e.target.dataset && e.target.dataset.cap; if (!k) return; e.preventDefault();
        if (k === 're') return newCap();
        if (!ci.value.trim()) return ci.focus();
        d.getElementById('captcha').value = ci.value.trim(); submit();
      };
      ci.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); cap.querySelector('[data-cap=go]').click(); } };
      say(m || '그림의 글자를 입력하고 등록을 눌러 주세요.', !!m);
    };
    var submit = function () { if (busy) return; say('올리는 중...'); clearTimeout(tm); tm = setTimeout(function () { if (!done) fail('응답이 없어 등록하지 못했습니다. 다시 올려 주세요.'); }, 90000); w.BOARD_WRITE.is_submitting = false; if (w.AUTOSAVE) w.AUTOSAVE.isSubmitting = false; w.BOARD_WRITE.form_submit('boardWriteForm'); };   // 카페24는 한 번 보내면 is_submitting을 켜 둔 채 화면 이동을 기다림 -> 보안문자 틀림 등으로 다시 보낼 때 '처리중입니다'로 막혀 매번 풀어 줌(2026-12-19)
    fr.onload = function () {
      if (w) return;   // 첫 화면만 씀
      try { w = fr.contentWindow; d = fr.contentDocument; } catch (e) { return fail(); }
      var form = d.getElementById('boardWriteForm');
      if (!form) return fail('게시판 쓰기 권한이 없습니다. 관리자에게 알려 주세요.');
      w.alert = function (m) { if (!done) { say(String(m), true); if (need) showCap(String(m)); } }; w.confirm = function () { return false; };
      w.HTMLFormElement.prototype.submit = function () {   // 등록: 화면 이동 대신 fetch
        if (this.id !== 'boardWriteForm' || busy) return; busy = true;
        fetch(this.action, { method: 'POST', body: new w.FormData(this), credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
          busy = false; if (done) return;
          var al = (t.match(/alert\(\s*["']([^"']*)["']\s*\)/) || [])[1] || '';
          if (al && txt && !retried && /파일|확장자|첨부|형식/.test(al)) {
            retried = true; var dt2 = new DataTransfer(); dt2.items.add(txt); fi.files = dt2.files;
            if (need) { newCap(); showCap('PDF를 다른 이름으로 다시 올립니다. 보안문자를 다시 입력해 주세요.'); } else submit();
            return;
          }
          if (al && /일치|입력|실패|오류|권한|없습니다|않습니다|확인|초과|허용|금지|제한/.test(al)) {
            if (need) { newCap(); showCap(al); } else fail(al);
            return;
          }
          var os = v.ocr && v.ocr.st, nw = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; }, ymd = nw.getFullYear() + '-' + p2(nw.getMonth() + 1) + '-' + p2(nw.getDate()) + ' ' + p2(nw.getHours()) + ':' + p2(nw.getMinutes());
          end(); say((os === 'ok' ? '✓ ' : '') + S.bizSentTxt({ at: ymd.replace(/-/g, '/'), st: os || '' }), os === 'name' || os === 'nodoc'); up.classList.toggle('ok', os !== 'name' && os !== 'nodoc'); S.bizUpOk(up, os === 'ok'); var bs = bx.closest && bx.closest('.s-bizdoc'), bp = bs && bs.querySelector('.s-bsent'); if (bp) { bp.className = 's-bsent' + (os === 'ok' ? '' : os === 'name' || os === 'nodoc' ? ' x' : ' n'); bp.textContent = (os === 'ok' ? '✓ ' : '') + S.bizSentTxt({ at: ymd.replace(/-/g, '/'), st: os || '' }); }   // 맨 위 예전 결과도 새 결과로(2026-12-20)   // 번호상이면 올리기 단추 원래 빨강 그대로(2026-12-20)   // 주문서·주문내역 같은 문구(2026-12-20)
          try { if (bx.getAttribute('data-order')) localStorage.setItem('sian_biz_' + bx.getAttribute('data-order'), JSON.stringify({ t: Date.now(), st: os || '' })); } catch (e) { }   // 주문내역·주문상세에서 '제출함'으로 보이게(2026-12-20)
          bx.dispatchEvent(new CustomEvent('sian-bizup', { bubbles: true, detail: { name: v.name, no: v.no, file: f.name, st: os || '', at: ymd } }));
        }).catch(function () { busy = false; fail('연결이 끊겨 등록하지 못했습니다. 다시 올려 주세요.'); });
      };
      var go = function () {
        var ed = w.FroalaEditor && w.FroalaEditor.INSTANCES && w.FroalaEditor.INSTANCES[0];
        if (!ed) return setTimeout(go, 150);
        var set = function (n, val) { var e = form.querySelector('[name="' + n + '"]'); if (e) e.value = val; };
        set('subject', [order ? '주문 ' + order : '주문서 제출', info.buyer || '수취인 미기재'].concat(v.ocr ? [S.BIZTT[v.ocr.st] || '확인중'] : []).join(' · ').slice(0, 120));   // 끝에 확인 결과 한 단어(다른 기기에서도 보이게, 2026-12-20 사용자 지시)   // 제목 = 주문번호 · 수취인명만(2026-12-20 사용자 지시: 목록이 누구에게나 보여 상호·사업자번호는 비밀글 본문에만)   // 주문번호를 제목 끝에(다른 기기의 주문내역에서도 '제출함'을 알 수 있게, 2026-12-20)
        set('writer', (info.buyer || v.name).slice(0, 50));
        var pw = form.querySelector('[name=password]');
        if (pw) { var cs = 'abcdefghjkmnpqrstuvwxyz', r = ''; for (var i = 0; i < 10; i++) r += cs[Math.floor(Math.random() * cs.length)]; pw.value = r + Math.floor(100 + Math.random() * 900); }
        var body = bizBody(order, v, info, f.name);
        ed.html.set(body); set('content', body);
        var s1 = d.getElementById('secure1'); if (s1) s1.checked = true;
        var ag = form.querySelector('[name="privacy_agreement_radio[]"]'); if (ag) ag.checked = agOk(up);   // 고객이 이 상자의 동의 칸에 체크한 값 그대로
        fi = form.querySelector('input[type=file][name="attach_file[]"]'); var dt = new DataTransfer(); dt.items.add(file); fi.files = dt.files;
        var crow = d.querySelector('tr.captcha'); im = d.getElementById('captcha_Write');
        need = !!(crow && im && !crow.classList.contains('displaynone') && w.getComputedStyle(crow).display !== 'none');
        if (need) { if (im.complete && im.naturalWidth) draw(); else im.onload = draw; cap.querySelector('input').value = ''; showCap(); } else submit();
      };
      go();
    };
    var info = null;
    bizInfo().then(function (x) { info = x; }, function () { info = { items: [] }; }).then(function () {
      if (S.bizInfo && !info.buyer) { clearTimeout(tm); done = true; inp.value = ''; var rn = document.getElementById('rname'); if (rn) rn.focus(); return say('받는사람(구매자) 이름을 먼저 적어 주세요.', true); }   // 주문서: 제목에 구매자명이 들어가므로
      say('등록증 확인 중... (몇 초 걸립니다)');
      return S.bizOcr(f, v, pdf).then(function (o) { v.ocr = o; say('올리는 중...'); fr.src = S.P + '/board/free/write.html?board_no=' + S.BIZBOARD; document.body.appendChild(fr); });
    });
  }
  document.addEventListener('change', function (e) {
    var i = e.target; if (!(i.matches && i.matches('.s-bup input[type=file]'))) return;
    var bx = i.closest('.s-bizf'); if (bx) bizSend(bx);
  });
  document.addEventListener('input', function (e) {   // 사업자번호: -를 넣든 빼든 000-00-00000 꼴로 자동(2026-12-20 사용자 지시, 일치 확인은 숫자만)
    var i = e.target; if (!(i.matches && (i.matches('input[data-bf=no]') || (i.id === 'cashreceipt_reg_no' && bizRc())))) return;   // 2026-12-21: 주문서 현금영수증 '사업자' 번호 칸도 같은 꼴
    var d = i.value.replace(/\D/g, '').slice(0, 10), f = d.length > 5 ? d.slice(0, 3) + '-' + d.slice(3, 5) + '-' + d.slice(5) : d.length > 3 ? d.slice(0, 3) + '-' + d.slice(3) : d;
    if (f !== i.value) i.value = f;
  }, true);
  // 현금영수증 사업자 번호: 화면은 000-00-00000, 결제 단추를 누르는 순간 숫자만으로 돌려 카페24에 보냄(카페24 칸 검사가 숫자만 받을 수 있어서, 2026-12-21)
  function bizRc() { var r = document.querySelector('input[name=cashreceipt_user_type2][value="1"]'); return !!(r && r.checked); }
  document.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('#btn_payment'))) return;
    var i = document.getElementById('cashreceipt_reg_no'); if (i && bizRc() && /-/.test(i.value)) i.value = i.value.replace(/\D/g, '');
  }, true);
  document.addEventListener('change', function (e) {   // 개인/사업자를 바꾸면 칸 꼴도 맞춤
    if (!(e.target.name === 'cashreceipt_user_type2')) return; var i = document.getElementById('cashreceipt_reg_no'); if (!i) return;
    i.value = bizRc() ? (function (d) { return d.length > 5 ? d.slice(0, 3) + '-' + d.slice(3, 5) + '-' + d.slice(5) : d; })(i.value.replace(/\D/g, '').slice(0, 10)) : i.value.replace(/-/g, '');
  }, true);
  document.addEventListener('click', function (e) {   // 칸을 덜 채웠으면 파일 고르기 전에 알림
    var l = e.target.closest && e.target.closest('.s-bupb'); if (!l) return;
    var bx = l.closest('.s-bizf'), v = bx && window.SIAN.bizRead(bx); if (!v || !v.err) return;
    e.preventDefault(); var er = bx.querySelector('.s-bfe, [data-g=biz] .s-gn'); if (er) er.textContent = v.err; v.el.focus();
  });
  window.SIAN.toast = function (msg, link) {
    var t = document.createElement('div'); t.className = 's-toast';
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (link ? '<a href="' + link + '">장바구니 보기</a>' : '');
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4000);
  };
  function head() {
    var q = window.SIAN.kw();
    var h = document.createElement('div'); h.id = 'sian-head';
    // 머리글 한 줄(사용자 지시 2026-12-07, 월드시약 머리글 모양): 로고 | 검색 | 회원 상태 | 문의함 | 장바구니(개수) | 주문내역(12-21 주문조회에서 바꿈) | 로그인·회원가입(로그인 뒤 마이페이지·로그아웃)
    // 로그인 여부 = 카페24 원래 머리글의 xans-layout-statelogon 유무, 장바구니 개수 = 쿠키 basketcount_1 (없으면 카페24 EC-Layout-Basket-count)
    var on = !!document.querySelector('.xans-layout-statelogon');
    var SV = function (d) { return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var I = { find: SV('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'), shield: SV('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'),
      box: SV('<path d="M4 20l1.3-3.9C3.3 13.9 3 11.3 4.2 9 6.4 4.8 12.4 3.5 16.5 5.9s5.2 7.5 2.4 11-8.4 4.4-12.7 2z"/>'), cart: SV('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/>'),
      list: SV('<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><path d="M9 12h.01M13 12h2M9 16h.01M13 16h2"/>'), user: SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>') };
    h.innerHTML =
      '<div class="s-main"><div class="s-in"><a class="s-logo" href="' + P + '/"><i>JS</i><span>지인과학<small>REAGENT STORE</small></span></a>' +
      '<div class="s-sw"><form class="s-search" action="' + P + '/product/search.html"><span class="s-sic">' + I.find + '</span><input name="keyword" value="' + esc(q) + '" placeholder="CAS No. · 시약명 · 동의어 · 상품코드 통합검색" autocomplete="off"><button>검색</button></form>' +
      '</div>' +
      '<div class="s-icons">' +
      '<a class="s-ic" href="' + P + '/board/free/list.html?board_no=6">' + I.box + '문의함</a>' +
      '<a class="s-ic" href="' + P + '/myshop/order/list.html">' + I.list + '주문내역</a>' +
      (on ? '<a class="s-bx s-my" href="' + P + '/myshop/index.html">' + I.user + '마이페이지<span class="s-myi" hidden></span></a><a class="s-bx" href="' + P + '/exec/front/Member/logout/">로그아웃</a>'
          : '<a class="s-bx" href="' + P + '/member/login.html">' + I.user + '로그인</a><a class="s-bx s-strong" href="' + P + '/member/agreement.html">회원가입</a>') +
      '<a class="s-cartb" href="' + P + '/order/basket.html" aria-label="장바구니 이동">' + I.cart + '<b data-sian-cnt>' + (function () { try { var c = document.cookie.match(/(?:^|;\s*)basketcount_1=(\d+)/); return c ? c[1] : (localStorage.getItem('sian_cnt') || '0'); } catch (e) { return '0'; } })() + '</b></a></div></div></div>';   // 처음부터 아는 개수로(2026-12-21: 장바구니 수량을 바꿔 다시 읽힐 때 잠깐 0으로 보임)
    if (!on) { var OL = h.querySelector('.s-ic[href$="/myshop/order/list.html"]'); if (OL) OL.addEventListener('click', function (e) { if (window.SIAN.guestOrder()) e.preventDefault(); }); }   // 비회원이 방금 주문한 탭: 로그인창 대신 카페24 비회원 조회를 자동으로(2026-12-22)
    window.SIAN.cartCount = function () {
      var m = document.cookie.match(/(?:^|;\s*)basketcount_1=(\d+)/), el = document.querySelector('.EC-Layout-Basket-count');
      var n = window.SIAN._cnt != null ? window.SIAN._cnt : m ? m[1] : (el ? el.textContent.trim() : '0');   // 목록을 읽어 센 값이 있으면 그것(카페24 개수가 0으로 남는 경우, 2026-12-20) h.querySelectorAll('[data-sian-cnt]').forEach(function (b) { b.textContent = n || '0'; });
    };
    window.SIAN.cartCount(); setTimeout(window.SIAN.cartCount, 1500);
    /* 마이페이지에 마우스를 올리면 로그인 계정 표시(사용자 지시 2026-12-20): 카페24 회원 정보(async member)에서 이름·아이디·등급 */
    var MY = h.querySelector('.s-my');
    if (MY) MY.addEventListener('mouseenter', function () {
      var box = MY.querySelector('.s-myi'); box.hidden = false; if (MY._got) return; MY._got = 1; box.textContent = '계정 정보를 읽는 중…';
      fetch('/exec/front/manage/async?module=member', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        var d = (j && j.member && j.member.memberData) || {}, adm = d.group_name === '관리자';
        box.innerHTML = '<b>' + esc(d.name || '') + '</b>' + (d.id ? ' (' + esc(d.id) + ')' : '') + '<br>회원등급 ' + esc(d.group_name || '-') + (adm ? '<br><small>관리자 계정: 회원정보 수정은 카페24 관리자에서</small>' : '');
      }).catch(function () { MY._got = 0; box.textContent = '계정 정보를 읽지 못했습니다'; });
    });
    if (MY) MY.addEventListener('mouseleave', function () { MY.querySelector('.s-myi').hidden = true; });
    /* 장바구니 팝업(카드형, 사용자 결정 2026-12-07): 카트를 누르면 열고 닫음(장바구니 화면으로 가지 않음), 담기 뒤 자동으로 열림.
       내용은 카페24 장바구니 화면을 읽어 옴(fetch). 수량 변경·삭제는 숨은 iframe의 카페24 장바구니 기능(Basket.modifyQuantity·deleteBasket)을 씀 */
    var CB = h.querySelector('.s-cartb'), POP = document.createElement('div'), FR = null, CI = null, BUSY = false, num = function (t) { return +String(t || '').replace(/[^0-9]/g, '') || 0; };
    POP.id = 'sian-cpop'; POP.hidden = true; document.body.appendChild(POP);
    /* 닫힘 상태 미리보기(사용자 결정 2026-12-07, 시안 3-1 수정): 담긴 게 있으면 카트 아래에 상품 카드(이름·수량)가 위로 넘어가며 돌고, 누르면 펼침. 장바구니·주문 화면에서는 안 보임 */
    var PK = document.createElement('div'), PKT = null /* 저장 대기 PT와 다른 이름(같으면 담은 뒤 목록을 다시 읽지 않음, 2026-12-14) */, NOPK = /\/order\//.test(location.pathname);
    PK.id = 'sian-cpk'; PK.hidden = true; document.body.appendChild(PK);
    var peek = function () {
      var L = POP._L || [], on = !NOPK && POP.hidden && L.length > 0;
      clearInterval(PKT); PK.hidden = !on; CB.classList.toggle('pk', on); if (!on) return;
      var r = CB.getBoundingClientRect(); PK.style.top = (r.bottom - 1) + 'px'; PK.style.right = Math.max(0, document.documentElement.clientWidth - r.right) + 'px'; PK.style.setProperty('--cw', (r.width - 1.5) + 'px');
      PK.classList.toggle('m', L.length > 1);
      var T = PK.querySelector('.t'); if (!T || L.length < 2) return;
      PKT = setInterval(function () { if (PK.matches(':hover')) return; T.classList.add('go'); T.style.transform = 'translateY(-44px)'; T.firstElementChild.style.opacity = '0';
        setTimeout(function () { T.classList.remove('go'); var f = T.firstElementChild; f.style.opacity = ''; T.appendChild(f); T.style.transform = ''; }, 650); }, 2600);
    };
    PK.addEventListener('click', function () { window.SIAN.cartOpen(true); });
    var won = function (n) { return n.toLocaleString() + '원'; };
    var place = function () { CB.classList.toggle('on', !POP.hidden); var r = CB.getBoundingClientRect(); POP.classList.toggle('nocb', !r.width);
      if (!r.width) { var hb = h.getBoundingClientRect().bottom; POP.style.top = (Math.max(8, hb) + 8) + 'px'; POP.style.right = Math.max(0, (document.documentElement.clientWidth - POP.offsetWidth) / 2) + 'px'; return; }   // 휴대폰: 머리글에 장바구니 단추가 없어 머리글 아래 가운데에(2026-12-14)
      POP.style.top = (r.bottom - 1) + 'px'; POP.style.right = Math.max(0, document.documentElement.clientWidth - r.right) + 'px'; POP.style.setProperty('--cw', (r.width - 1.5) + 'px'); };   // 카트가 탭처럼 팝업과 이어짐(사용자 결정 2026-12-07, 시안 1)
    var parse = function (d) {
      return [].slice.call(d.querySelectorAll('.xans-order-list .prdBox')).map(function (b) {
        var a = b.querySelector('.prdName a'), m = ((a && a.getAttribute('href')) || '').match(/product_no=(\d+)|\/(\d+)\/category\//), q = b.querySelector('input[id^="quantity_id"]'), c = b.querySelector('input[type="checkbox"]');
        return { no: m ? (m[1] || m[2]) : '', name: a ? a.textContent.trim() : '', qty: q ? (+q.value || 1) : 1, qid: q ? q.id : '', cid: c ? c.id : '', unit: Math.round(num((b.querySelector('.price strong') || {}).textContent) / (q ? (+q.value || 1) : 1)), sum:   /* 카페24 .price 는 단가×수량 -> 개당으로 */ num((b.querySelector('.sumPrice strong') || {}).textContent) };
      });
    };
    var info = function () { return CI ? Promise.resolve(CI) : J('shop/cartinfo.json').then(function (j) { return (CI = j); }).catch(function () { return (CI = {}); }); };
    var paint = function (d) {
      var L0 = parse(d), L = L0.filter(function (x) { return !(GONE && GONE[x.no]); }); Object.keys(GONE || {}).forEach(function (k) { if (!L0.some(function (x) { return x.no === k; })) delete GONE[k]; }); var ship = num((d.querySelector('.total_delv_price_front') || {}).textContent), goods = L.reduce(function (a, x) { return a + x.sum; }, 0);
      var map = {}; L.forEach(function (x) { if (x.no) map[x.no] = (map[x.no] || 0) + x.qty; }); window.SIAN.cart = map;
      h.querySelectorAll('[data-sian-cnt]').forEach(function (b) { b.textContent = L.length; }); window.SIAN._cnt = L.length; try { localStorage.setItem('sian_cnt', String(L.length)); } catch (e) { }
      try { window.dispatchEvent(new Event('sian-cart')); } catch (e) { }
      return info().then(function (I) {
        // 바로 그린 목록(담기 직후, cartAdding)과 상품·수량·순서가 같으면 다시 그리지 않고 금액만 맞춤 -> 강조가 끊기거나 줄이 밀리지 않음
        var cur = (POP._L || []).filter(function (x) { return !x.gone; });
        if (POP.querySelector('.s-cpl') && ((POP._opt && POP._opt === sigL(L)) || sigL(cur) === sigL(L))) { POP._opt = null; POP._L = L; window.SIAN._just = null;
          L.forEach(function (x, i) { var c = POP.querySelector('.s-cpc[data-no="' + x.no + '"]'); if (!c) return; c.querySelector('.s-cpu').textContent = won(x.unit) + ' / 개'; c.querySelector('.s-cpm').textContent = won(x.sum);
            [].forEach.call(c.querySelectorAll('[data-cq]'), function (b) { b.dataset.i = i; }); var d = c.querySelector('[data-cd]'); if (d) d.dataset.cd = i; });   // 단추 순번을 서버 목록 순서로
          pkDraw(L, I); peek();
          var tb = POP.querySelector('.s-cptot b'); if (tb) tb.textContent = won(goods); return; }
        if (PRE > 0) return;   // 연속 담기 중 먼저 끝난 담기의 목록(나중 담기 빠짐)은 버림
        var jk = AUTO ? [].map.call(POP.querySelectorAll('.s-cpc.just'), function (c) { return c.dataset.no; }) : [];
        if (jk.length) window.SIAN._just = { no: jk, at: Date.now() };   // 다시 그려도 강조 유지
        POP._opt = null; draw(L, ship, I);
      });
    };
    var pkDraw = function (L, I) {   // 닫힌 상태의 상품 카드 줄
        PK.innerHTML = '<div class="w"><div class="t">' + L.map(function (x) { var o = I[x.no] || {};
          return '<div class="c"><span><span class="s-cpt ' + (o.hz === 'Y' ? 'h' : 'g') + '">' + (o.hz === 'Y' ? '유해' : '일반') + '</span><b>' + esc(o.nm || x.name) + '</b></span><span class="q">' + x.qty + '개</span></div>'; }).join('') + '</div></div><span class="h"><i>▼</i>펼쳐서 장바구니 상품 확인</span>';
    };
    var sigL = function (L) { return L.map(function (x) { return x.no + ':' + x.qty; }).sort().join(','); };   // 순서와 무관(카페24 목록 순서는 화면 순서와 다름)
    var draw = function (L, ship, I) {
        var goods = L.reduce(function (a, x) { return a + x.sum; }, 0); POP._ship = ship;
        // 방금 담은 상품 칸은 깜박였다가 강조가 사라짐(사용자 지시 2026-12-15). 담은 뒤 15초 안의 첫 그림에만
        // 최근 담은 상품이 맨 위(사용자 지시 2026-12-15): 이 브라우저에서 담은 시각(sianAddT) 내림차순, 기록 없으면 카페24 순서로 그 아래
        var AT = {}; try { AT = JSON.parse(localStorage.getItem('sianAddT') || '{}'); } catch (e) { }
        var ORD = function (L) { return L.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return ((AT[b[0].no] || 0) - (AT[a[0].no] || 0)) || (a[1] - b[1]); }); };
        var J0 = window.SIAN._just, JU = J0 && Date.now() - J0.at < 15000 ? J0.no : null; if (JU) window.SIAN._just = null;
        POP.innerHTML = '<div class="s-cph"><span>🛒 장바구니 요약보기 <small>' + L.length + '개</small></span><button type="button" class="s-cpx" title="닫기">✕</button></div>' +
          (!L.length ? '<div class="s-cpe">장바구니가 비어 있습니다.</div>' :
          '<div class="s-cpl">' + ORD(L).map(function (xi) { var x = xi[0], i = xi[1], o = I[x.no] || {};
            return '<div data-no="' + x.no + '" class="s-cpc' + (JU && JU.indexOf(String(x.no)) >= 0 ? ' just' : '') + (o.hz === 'Y' ? ' hz' : '') + '"><span class="s-cpn"><span class="s-cpt ' + (o.hz === 'Y' ? 'h' : 'g') + '">' + (o.hz === 'Y' ? '유해' : '일반') + '</span><a href="' + P + '/product/detail.html?product_no=' + x.no + '">' + esc(o.nm || x.name) + '</a>' + (o.pk ? '<small class="s-cpk">' + esc(o.pk) + '</small>' : '') + '</span>' +
              '<span class="s-cpu">' + won(x.unit) + ' / 개</span>' +
              '<span><span class="s-cpq"><button type="button" data-cq="-1" data-i="' + i + '"' + (x.qty <= 1 ? ' disabled' : '') + '>−</button><b>' + x.qty + '</b><button type="button" data-cq="1" data-i="' + i + '">+</button></span><button type="button" class="s-cpd" data-cd="' + i + '">삭제</button></span>' +
              '<b class="s-cpm">' + won(x.sum) + '</b></div>'; }).join('') + '</div>' +
          // 총합계 = 상품 금액 합(배송비 뺌, '배송비 별도'로 적음) 한 줄(사용자 지시 2026-12-14). 상품금액·배송비를 나눈 칸은 뺌(2026-12-07)
          '<div class="s-cptot"><span>총 합계금액' + (ship ? '<small>배송비 별도</small>' : '') + '</span><b>' + won(goods) + '</b></div>') +
          '<div class="s-cpb"><a href="' + P + '/order/basket.html">장바구니 상세보기</a>' + (L.length ? '<a class="o" href="' + P + '/order/basket.html#sian-order">주문하기</a>' : '') + '</div>' +
          '<div class="s-cpf"><button type="button" class="s-cpfold"><i>▲</i>장바구니 상품보기 접기</button></div>';   // 2026-12-10 사용자 지시
        POP._L = L; if (!POP.hidden) place();
        var j1 = POP.querySelector('.s-cpc.just'); if (j1) { var cl = POP.querySelector('.s-cpl'); if (cl) cl.scrollTop = Math.max(0, j1.offsetTop - cl.offsetTop - 10); }
        if (j1 && AUTO) { clearTimeout(AUTOT); AUTOT = setTimeout(autoShut, 1500); }   // 닫혀 있다가 담기로 펼친 경우: 강조(3초)가 끝나면 다시 접음(사용자 지시 2026-12-16)
        pkDraw(L, I);
        peek();
    };
    var load = function () { if (PT || Object.keys(PEND).length) return Promise.resolve(); return fetch(P + '/order/basket.html', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) { return paint(new DOMParser().parseFromString(t, 'text/html')); }); };
    var FRREADY = false;
    var frame = function (cb) {   // 숨은 iframe(장바구니 화면). 장바구니를 열 때 미리 불러 둠(2026-12-10: 처음 삭제 때 iframe 로딩이 길어 '처리 중'이 오래 걸림)
      if (!FR) { FR = document.createElement('iframe'); FR.setAttribute('aria-hidden', 'true'); FR.tabIndex = -1; FR.style.cssText = 'position:fixed;left:-9999px;top:0;width:900px;height:600px;border:0;visibility:hidden';
        FR.onload = function () { FRREADY = true; if (cb) cb(); }; FR.src = P + '/order/basket.html#sian-frame'; document.body.appendChild(FR); }
      else if (cb) { FRREADY = false; FR.onload = function () { FRREADY = true; cb(); }; try { FR.contentWindow.location.reload(); } catch (e) { FR.src = P + '/order/basket.html#sian-frame'; } }
    };
    var act = function (fn) {   // 숨은 iframe에서 카페24 기능 실행 -> 다시 읽기. 어떤 경우든 10초 안에 풂. '처리 중' 글자는 안 보임(사용자 지시 2026-12-11)
      if (BUSY) return false; BUSY = true; POP.classList.add('busy');
      var t = setTimeout(function () { if (BUSY) { done(); load(); } }, 10000);
      var done = function () { BUSY = false; clearTimeout(t); POP.classList.remove('busy'); };
      var run = function () { var w = FR.contentWindow; w.confirm = function () { return true; }; w.alert = function () { };
        FR.onload = function () { FRREADY = true; done(); load(); };
        try { fn(w, FR.contentDocument); } catch (e) { done(); load(); } };
      if (FRREADY && !window.SIAN._cartDirty) run(); else { window.SIAN._cartDirty = false; frame(run); }   // 2026-12-11: 이미 최신이면 iframe을 다시 읽지 않음(카페24가 수량 바꾼 뒤 스스로 다시 읽음), 다른 곳에서 담았으면 새로 읽음
      return true;
    };
    // 수량 -+ (2026-12-11 사용자 지시 '너무 오래 걸림'): 화면 숫자·금액을 바로 바꾸고, 0.5초 동안 더 누르지 않으면 모아서 한 번에 카페24에 반영
    var PEND = {}, PT = null, GONE = {};
    var commit = function () {
      PT = null; var ks = Object.keys(PEND); if (!ks.length) return;
      var ch = PEND; 
      if (!act(function (w, d) { ks.forEach(function (k) { var e = d.getElementById(k); if (e) e.value = ch[k]; }); w.Basket.modifyQuantity(); })) { PT = setTimeout(commit, 400); return; }
      PEND = {};
    };
    POP.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.classList.contains('s-cpx') || t.classList.contains('s-cpfold')) { POP.hidden = true; CB.classList.remove('on'); peek(); return; }
      var L = POP._L || [];
      if (t.dataset.cq) { var x = L[+t.dataset.i]; if (!x) return; var mx = window.SIAN.qmax((CI && CI[x.no] || {}).stock), v = x.qty + +t.dataset.cq;
        if (v > mx) { window.SIAN.toast('재고 ' + mx + '개까지 주문할 수 있습니다'); v = mx; }
        v = Math.max(1, v); if (v === x.qty) return;
        x.qty = v; x.sum = x.unit * v; PEND[x.qid] = v;
        var c = t.closest('.s-cpc'); c.querySelector('.s-cpq b').textContent = v; c.querySelector('.s-cpm').textContent = won(x.sum); c.querySelector('[data-cq="-1"]').disabled = v <= 1;
        clearTimeout(PT); PT = setTimeout(commit, 500); return; }
      if (t.dataset.cd) { var y = L[+t.dataset.cd]; if (!y || y.gone) return; y.gone = true; GONE[y.no] = 1; var rc = t.closest('.s-cpc'); rc.style.cssText = 'transition:opacity .15s,max-height .2s,padding .2s,margin .2s;overflow:hidden;max-height:' + rc.offsetHeight + 'px'; rc.getBoundingClientRect(); rc.style.opacity = '0'; rc.style.maxHeight = '0'; rc.style.paddingTop = rc.style.paddingBottom = '0'; rc.style.borderWidth = '0'; setTimeout(function () { rc.remove(); }, 220); var left = L.filter(function (z) { return !z.gone; }), tot = left.reduce(function (s, z) { return s + z.sum; }, 0), sm = POP.querySelector('.s-cph small'), tb = POP.querySelector('.s-cptot b'); if (sm) sm.textContent = left.length + '개'; if (tb) tb.textContent = won(tot); h.querySelectorAll('[data-sian-cnt]').forEach(function (e) { e.textContent = left.length; }); if (!left.length) { var cl = POP.querySelector('.s-cpl'); if (cl) cl.outerHTML = '<div class="s-cpe">장바구니가 비어 있습니다.</div>'; } var del = function () { if (!act(function (w, d) { var hit = 0; [].slice.call(d.querySelectorAll('.xans-order-list .prdBox')).forEach(function (bx) { var c = bx.querySelector('input[type="checkbox"]'), a = bx.querySelector('.prdName a'), m = ((a && a.getAttribute('href')) || '').match(/product_no=(\d+)|\/(\d+)\/category\//), on = !!m && (m[1] || m[2]) === y.no; if (c) c.checked = on; if (on) hit++; }); if (!hit) { delete GONE[y.no]; throw 0; } w.Basket.deleteBasket(); })) setTimeout(del, 400); }; clearTimeout(PT); PT = null; if (Object.keys(PEND).length) { commit(); setTimeout(del, 400); } else del(); }
    });
    window.SIAN.cartLoad = function () { return load(); };
    /* 담기 뒤(사용자 지시 2026-12-16): 미리보기가 닫혀 있었으면 펼쳐 담은 상품을 강조하고 끝나면 다시 접음, 열려 있었으면 계속 열어 둠. 안을 누르거나 마우스를 올려 두면 접지 않음 */
    var AUTO = false, AUTOT = null, autoShut = function () { if (!AUTO || POP.hidden) return; if (POP.matches(':hover')) { AUTOT = setTimeout(autoShut, 600); return; } AUTO = false; POP.classList.add('fold'); AUTOT = setTimeout(function () { POP.classList.remove('fold'); window.SIAN.cartOpen(false); }, 280); };
    POP.addEventListener('pointerdown', function () { AUTO = false; clearTimeout(AUTOT); });
    var OPENING = false;   // 닫혀 있었으면 새 목록을 다 받은 뒤에 펼침(펼친 뒤 담은 상품이 끼어들며 목록이 밀리지 않게, 2026-12-16)
    /* 담기 누르자마자 펼침(2026-12-16 사용자 지적 '열리는 것도 느리다'): 받아 둔 목록에서 그 상품 줄을 빼고 맨 위에 같은 높이의 '담는 중' 줄을 둔 채 펼침 -> 새 목록이 오면 그 자리에 담은 상품이 들어가 줄이 밀리지 않음 */
    var PRE = 0;   // 바로 그린 뒤 서버 담기가 아직 안 끝난 수(연속 담기 2026-12-16)
    window.SIAN.cartAdding = function (items) {
      if (!POP._L || !CI || (!POP.hidden && !AUTO)) return;   // 닫혀 있거나, 담기로 자동 펼친 상태면 바로 그림(연속 담기도 접힘 타이머를 새로 시작)
      var L = POP._L.filter(function (x) { return !x.gone; }).map(function (x) { return Object.assign({}, x); }), now = Date.now(), AT = {};
      try { AT = JSON.parse(localStorage.getItem('sianAddT') || '{}'); } catch (e) { }
      (items || []).forEach(function (it, k) { var no = String(it.no), q = it.qty || 1, x = L.filter(function (y) { return y.no === no; })[0];
        if (x) { x.qty += q; x.sum = x.unit * x.qty; } else L.push({ no: no, name: it.name, qty: q, unit: +it.price || 0, sum: (+it.price || 0) * q });
        AT[no] = now + k; });
      try { localStorage.setItem('sianAddT', JSON.stringify(AT)); } catch (e) { }
      window.SIAN._just = { no: items.map(function (x) { return String(x.no); }), at: now };
      draw(L, POP._ship || 0, CI); POP._opt = sigL(L); PRE++; if (POP.hidden) window.SIAN.cartOpen(true, true); AUTO = true; clearTimeout(AUTOT); AUTOT = setTimeout(autoShut, 1500);
    };
    window.SIAN.cartAdded = function () {
      if (PRE > 0) { PRE--; if (!PRE) load(); return; }   // 이미 그려 펼침 -> 마지막 담기가 끝나면 서버 목록으로 금액만 맞춤
      if (!POP.hidden) { window.SIAN.cartOpen(true); return; } OPENING = true;
      var go = function () { OPENING = false; window.SIAN.cartOpen(true, true); AUTO = true; if (POP.querySelector('.s-cpc.just')) { clearTimeout(AUTOT); AUTOT = setTimeout(autoShut, 1500); } };
      load().then(go, go); };
    window.SIAN.cartOpen = function (show, noload) { AUTO = false; clearTimeout(AUTOT); POP.classList.remove('fold'); if (show === undefined) show = POP.hidden; POP.hidden = !show; CB.classList.toggle('on', show); peek(); if (show) { place(); if (!POP.innerHTML) POP.innerHTML = '<div class="s-cpe">불러오는 중…</div>'; if (!noload) load(); if (!FR) frame(); } };
    // 상세 화면에서 담은 뒤: 뒤 화면을 어둡게 하고 장바구니를 펼쳐 보임(사용자 지시 2026-12-14). 어두운 곳을 누르거나 장바구니를 접으면 걷힘
    window.SIAN.cartDim = function () {
      if (OPENING) return void setTimeout(window.SIAN.cartDim, 120); if (document.getElementById('sian-dim')) return; if (POP.hidden) window.SIAN.cartOpen(true);
      var d = document.createElement('div'); d.id = 'sian-dim'; document.body.appendChild(d); var tp = function () { POP.style.setProperty('--t', Math.max(0, Math.round(POP.getBoundingClientRect().top)) + 'px'); }; tp(); POP.classList.add('unf'); window.addEventListener('resize', function rz() { if (!d.isConnected) return window.removeEventListener('resize', rz); requestAnimationFrame(tp); });
      var esc2 = function (e) { if (e.key === 'Escape') shut(); }, shut = function () { if (!POP.hidden) window.SIAN.cartOpen(false); };
      var ob = new MutationObserver(function () { if (POP.hidden) { ob.disconnect(); d.remove(); POP.classList.remove('unf'); document.removeEventListener('keydown', esc2); } });
      ob.observe(POP, { attributes: true, attributeFilter: ['hidden'] }); d.onclick = shut; document.addEventListener('keydown', esc2);
    };
    // 장바구니 단추는 장바구니 화면으로 이동(2026-12-16 사용자 지시). 미리보기는 아래 '펼쳐서 장바구니 상품 확인'으로 엶
    (function () {   // 마우스 왼쪽 아래에 '장바구니 이동' 표시(2026-12-16 사용자 지시)
      var tip = null;
      CB.addEventListener('mousemove', function (e) { if (!tip) { tip = document.createElement('div'); tip.id = 'sian-cbtip'; tip.textContent = '장바구니 이동'; document.body.appendChild(tip); }
        tip.hidden = false; tip.style.left = Math.max(4, e.clientX - tip.offsetWidth - 2) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; });
      CB.addEventListener('mouseleave', function () { if (tip) tip.hidden = true; });
    })();
    window.addEventListener('resize', function () { if (!POP.hidden) place(); else peek(); });
    var LCNT = 0; try { var lc = localStorage.getItem('sian_cnt'); LCNT = lc === null ? 1 : +lc; } catch (e) { }
    if (/(?:^|;\s*)basketcount_1=[1-9]/.test(document.cookie) || LCNT > 0) load();   // 담긴 게 있으면 목록 '담김' 표시용으로 미리 읽음. 일부만 주문한 뒤 카페24 개수(쿠키·basketcnt)가 0으로 남는 경우가 있어 마지막으로 센 개수가 있으면 목록을 읽어 다시 셈(2026-12-20)
    var adm = function () {   // 관리자메뉴는 하단 정보로(관리자 PC에서만 열림)
      var ft = document.querySelector('.xans-layout-footer') || document.getElementById('footer'); if (!ft) return;
      if (ft.querySelector('.s-adm')) return; var a = document.createElement('a'); a.className = 's-adm'; a.href = 'http://127.0.0.1:8025/'; a.title = '관리자 PC에서만 열립니다'; a.textContent = '관리자메뉴'; ft.appendChild(a);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', adm); else adm();
    var hd = document.getElementById('header');
    (hd ? hd.parentNode : document.body).insertBefore(h, hd ? hd : document.body.firstChild);
    document.documentElement.classList.add('sian-on');
  }
  /* 본인인증(성인) 도우미 (2026-11-25, 2026-12-12 바꿈): 주문서가 카페24 성인인증 화면(intro/adult_i.html, 비회원도 씀)을 #sian-auth 로 작은 창에 열면
     카페24 휴대폰 인증(KCP, param1=authintro = 19세 이상 확인)을 띄우고, 통과했을 때만 localStorage 'sian_auth_done' = 시각 을 남기고 창을 닫음. 실패·미성년은 카페24가 안내하고 아무것도 남기지 않음 */
  if (location.hash === '#sian-auth' && /\/intro\/adult_i\.html/.test(location.pathname)) {
    var authWin = function () {
      var st = document.createElement('style'); st.textContent = '#sian-head,#sian-foot,#sian-cpop,#sian-cpk{display:none!important}'; document.head.appendChild(st);
      var bx = document.createElement('div'); bx.style.cssText = 'position:fixed;inset:0;z-index:999;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:15px/1.6 "Noto Sans KR",sans-serif';
      bx.innerHTML = '<b style="font-size:19px">본인인증(성인)</b><span>본인 명의 휴대폰으로 인증합니다.</span><button type="button" style="height:46px;padding:0 26px;border:0;border-radius:10px;background:#0f2747;color:#fff;font-weight:700;font-size:15px;cursor:pointer">휴대폰 본인인증 시작</button>';
      document.body.appendChild(bx);
      var go = function () {
        if (typeof window.fnMobileAuthPopupOrModal !== 'function') return setTimeout(go, 300);
        var a = [].slice.call(document.querySelectorAll('a[onclick*="mobileAuthIntro"]'))[0], m = a && a.getAttribute('onclick').match(/mobileAuthIntro\(\s*'([^']*)'\s*,\s*'([^']*)'/);
        window.fnMobileAuthPopupOrModal({ mallId: m ? m[1] : 'toorabbitsmall', authModule: m ? m[2] : 'kcp', param1: 'authintro' }, function () {
          try { localStorage.setItem('sian_auth_done', String(Date.now())); } catch (e) { }
          bx.innerHTML = '<b style="font-size:19px;color:#13683a">본인인증(성인)이 끝났습니다</b><span>이 창은 자동으로 닫힙니다.</span>'; setTimeout(function () { window.close(); }, 800);
        });
      };
      bx.querySelector('button').onclick = go; go();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', authWin); else authWin();
  }
  /* MSDS 보기(사용자 지시 2026-11-27): MSDS 링크를 누르면 내려받지 않고 PDF를 바로 보여 주고, 저장·인쇄는 단추로 고름.
     PC = 브라우저 PDF 화면(iframe), 모바일 = pdf.js로 쪽마다 그림. 모든 화면의 /file_data/…pdf · msds/…pdf 링크에 자동 적용 */
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  function loadPdfjs() {
    return window.pdfjsLib ? Promise.resolve(window.pdfjsLib) : new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js';
      s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(window.pdfjsLib); }; s.onerror = no; document.head.appendChild(s);
    });
  }
  window.SIAN.msds = function (url, name) {
    var old = document.getElementById('sian-pdf'); if (old) old.remove();
    var mob = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    var file = (name || 'MSDS').replace(/[\/:*?"<>|]/g, '_') + '.pdf';
    var w = document.createElement('div'); w.id = 'sian-pdf';
    w.innerHTML = '<div class="s-pdfbox"><div class="s-pdfh"><b>' + esc(name || 'MSDS') + '</b><span class="s-sp"></span>' +
      '<a class="s-pbtn" href="' + esc(url) + '" download="' + esc(file) + '">저장</a><button type="button" class="s-pbtn" data-p="print">인쇄</button>' +
      '<button type="button" class="s-pbtn x" data-p="close" aria-label="닫기">✕</button></div><div class="s-pdfb"><div class="s-load">MSDS를 불러오는 중입니다…</div></div></div>';
    document.body.appendChild(w); document.documentElement.style.overflow = 'hidden';
    var body = w.querySelector('.s-pdfb'), frame = null;
    if (/\.txt$/i.test(url)) {   /* 웹FTP의 .txt(내용은 PDF, 2026-12-08): 읽어서 PDF로 바꿔 보여 주고 저장도 .pdf 로 */
      return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
        w.remove(); document.documentElement.style.overflow = ''; document.removeEventListener('keydown', esc1);
        window.SIAN.msds(URL.createObjectURL(new Blob([b], { type: 'application/pdf' })), name);
      }).catch(function () { body.innerHTML = '<div class="s-load">MSDS를 불러오지 못했습니다.</div>'; });
    }
    var close = function () { w.remove(); document.documentElement.style.overflow = ''; document.removeEventListener('keydown', esc1); };
    var esc1 = function (e) { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc1);
    w.onclick = function (e) {
      if (e.target === w || e.target.dataset.p === 'close') close();
      if (e.target.dataset.p === 'print') { if (frame && frame.contentWindow) { try { frame.contentWindow.focus(); frame.contentWindow.print(); return; } catch (x) { } } window.open(url, '_blank'); }
    };
    if (!mob) { frame = document.createElement('iframe'); frame.src = url + '#view=FitH'; frame.title = name || 'MSDS'; body.innerHTML = ''; body.appendChild(frame); return; }
    loadPdfjs().then(function (lib) { return lib.getDocument(url).promise; }).then(function (pdf) {
      body.innerHTML = ''; var wd = Math.min(body.clientWidth - 16, 900), n = 0;
      (function next() {
        if (++n > pdf.numPages) return;
        pdf.getPage(n).then(function (pg) {
          var v = pg.getViewport({ scale: 1 }), sc = wd / v.width, r = window.devicePixelRatio || 1, vp = pg.getViewport({ scale: sc * r });
          var c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.style.width = (vp.width / r) + 'px'; body.appendChild(c);
          pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(next);
        });
      })();
    }).catch(function () { body.innerHTML = '<div class="s-load">화면에 표시하지 못했습니다. <a href="' + esc(url) + '" target="_blank">새 창에서 열기</a></div>'; });
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var h = a.getAttribute('href') || '';
    if (!/\/file_data\/.+\.pdf$|\/msds\/[^?#]+\.(pdf|txt)$/i.test(h)) return;
    e.preventDefault();
    var row = a.closest('tr, .s-ctag, .s-pd, li, .prdBox'), pk = row && ((row.innerText || '').match(/\b(SJ|DJ|DSP)_[A-Za-z0-9-]+/) || [])[0];
    window.SIAN.msds(h, 'MSDS' + (pk ? ' ' + pk : ''));
  }, true);
  /* 상세설명 MSDS 단추(사용자 지시 2026-12-11): 'MSDS 받기(PDF)' 단추 삭제, 'MSDS 보기' -> 'MSDS'. 이미 카페24에 올린 상세설명도 화면에서 바로 고침 */
  function msdsBtnFix() { document.querySelectorAll('.sian-msds-btn').forEach(function (p) { p.querySelectorAll('a[download]').forEach(function (a) { a.remove(); }); p.querySelectorAll('a').forEach(function (a) { if (/MSDS\s*보기/.test(a.textContent)) a.textContent = 'MSDS'; }); }); msdsMove(); }
  // MSDS 단추를 '물성·특성' 제목 줄 오른쪽 끝으로(사용자 지시 2026-12-12). 그 상자가 없는 상품은 원래 자리. 상세가 다시 그려져 단추가 사라지면 다시 붙임
  var MSDSP = null; function msdsMove() { MSDSP = document.querySelector('.sian-msds-btn') || MSDSP; var h = document.querySelector('#sian-pd .s-pp section.props > h2, #sian-detail section.props > h2'); if (!MSDSP || !h || h.contains(MSDSP)) return; h.classList.add('s-msdsh'); h.appendChild(MSDSP); }
  // '물성·특성' 상자를 위쪽 상품 정보 표 바로 아래(유해화학물질 안내 위)로(사용자 지시 2026-12-12). 위쪽 화면은 늦게 그려질 수 있어 sian_pdetail.js 도 그린 뒤 부름
  // 맨 위 상자의 #동의어 3개: 상품명에 이미 있는 이름은 건너뜀(사용자 지시 2026-12-12)
  function synTags() { var t = document.querySelector('#sian-pd .s-tags'), h = document.querySelector('#sian-pd .s-ttl'); if (!t || !h || t.children.length) return; var n = function (x) { return x.toLowerCase().replace(/[\s\-·,.]/g, ''); }, T = n(h.textContent);
    [].slice.call(document.querySelectorAll('.s-pp .syntags span:not(.res-n)')).map(function (e) { return e.textContent.trim(); }).filter(function (x) { return x && x.length <= 30 && T.indexOf(n(x)) < 0 && ["비트리올의기름"].indexOf(x) < 0; }).slice(0, 3).forEach(function (x) { var e = document.createElement('span'); e.textContent = '#' + x; t.appendChild(e); }); }
  function msdsTop() { var i = document.querySelector('#sian-pd .s-info'), a = document.querySelector('.sian-msds-btn a'); if (!i || !a || i.querySelector('.s-msdsq')) return; var b = document.createElement('button'); b.type = 'button'; b.className = 's-msdsq'; b.textContent = 'MSDS'; b.onclick = function () { var x = document.querySelector('.sian-msds-btn a'); if (x) x.click(); }; i.appendChild(b); }   // 위쪽 상품 정보 오른쪽 위에도 MSDS 단추(사용자 지시 2026-12-12), 물성 제목 줄 단추를 대신 누름
  function propsMove() { var i = document.querySelector('#sian-pd .s-info'), p = document.querySelector('#sian-detail section.props'); if (!i || !p) return; var D = document.getElementById('sian-detail'), w = D.querySelector('.s-pp'), z = [].slice.call(D.children).filter(function (e) { return e.classList.contains('hzbar'); }).pop() || null; if (!w) { w = document.createElement('div'); w.className = 's-pp'; } if (w.parentNode !== D || w.previousElementSibling !== z) D.insertBefore(w, z ? z.nextSibling : D.firstChild); if (p.parentNode === w) return; w.innerHTML = ''; w.appendChild(p); var b = p.querySelector('.ptiles:not(.phys2)'); if (b) b.remove(); var h = p.querySelector('h2'), u = h && h.nextElementSibling; while (u && !u.matches('.psub')) u = u.nextElementSibling; if (u && u.querySelector('small') && u.nextElementSibling && u.nextElementSibling.matches('.phys2')) { var m = u.querySelector('small'); m.textContent = '물리·화학적 특성 · ' + m.textContent; h.insertBefore(m, h.childNodes[1] || null); u.remove(); } synTags(); }   // CAS·자체코드·제조사·등급·포장·함유량은 바로 위 표와 겹쳐 뺌(사용자 지시 2026-12-12)
  // 전체가 빈 정보 묶음은 숨김(사용자 지시 2026-12-12). 묶음 = 소제목 + 그 아래 항목, 항목이 모두 '-'·'자료없음'일 때만(일부만 비면 그대로). 묶음이 다 비면 상자째 숨김. 판정 상세(#judge)는 건드리지 않음
  function emptyFix() {
    var no = function (e) { return /^(-|자료\s*없음)?$/.test(e.textContent.trim()); }, all = function (l) { return [].every.call(l, no); }, hide = function (e) { if (e) e.style.display = 'none'; };
    document.querySelectorAll('#sian-detail > section.card, .s-pp section.props').forEach(function (sec) {
      var g = sec.querySelectorAll('.ptiles, .syntags, dl.kv, .expo'), left = 0;
      sec.querySelectorAll('.ptiles .v, dl.kv dd').forEach(function (e) { if (/^자료\s*없음$/.test(e.textContent.trim())) { if (e.matches('dd')) { hide(e); hide(e.previousElementSibling); } else hide(e.parentNode); } });   // '자료없음' 항목은 하나씩도 숨김(사용자 지시 2026-12-12)
      g.forEach(function (b) { var it = b.querySelectorAll(b.matches('.ptiles') ? '.v' : b.matches('.syntags') ? 'span' : b.matches('dl') ? 'dd' : 'p'); if (!all(it)) { left++; return; }
        hide(b); var h = b.previousElementSibling; if (h && h.matches('.psub, h3')) hide(h); });
      if (g.length ? !left && !sec.querySelector('.sian-msds-btn, table') : !!sec.querySelector(':scope > .res-n')) hide(sec);
    }); }
  // 맨 위 상자 색(사용자 지시 2026-12-12): 유해화학물질 = 붉은색 + 상품명 위 표기(sian_pdetail.js), '해당 없음' = 초록, 판정 자료 없음 = 파란색 그대로
  function banFix() { var b = document.querySelector('#sian-pd .s-ban'), z = document.querySelector('#sian-detail > .hzbar:not(.sian-auth)'); if (b && z && !b.classList.contains('hz')) b.classList.toggle('ok', z.classList.contains('n')); }
  // 분자 3D 보기(2026-12-14 사용자 지시): 3D 자료(mol3d/index.json, pubchem_3d.py)가 있는 구조식 칸에만 '구조식 | 3D' 단추. 그리는 프로그램은 3D를 처음 누를 때 받음
  var M3I, M3P;
  var molBtn = function () {
    var im = document.querySelector('#sian-detail .s-pp .pf.im > img'), m = im && (im.getAttribute('src') || '').match(/struct\/(\d+)\.svg/), box = im && im.parentNode; if (!m || box.dataset.m3) return; box.dataset.m3 = '1';
    (M3I = M3I || J('mol3d/index.json').catch(function () { return []; })).then(function (L) {
      if (L.indexOf(+m[1]) < 0 || !im.isConnected) return;
      var t = document.createElement('div'), v = box.querySelector('.v'); t.className = 's-m3t'; t.innerHTML = '<button type="button" aria-pressed="true">구조식</button><button type="button" aria-pressed="false">3D</button>'; v.after(t); box.classList.add('m3');
      var b = t.children, set = function (on) { b[0].setAttribute('aria-pressed', !on); b[1].setAttribute('aria-pressed', !!on); };
      // 그리는 프로그램과 이 물질 자료를 동시에, 마우스를 올리거나 손가락을 댈 때 미리 받음
      var pd = 0, pre = function () { if (!pd) { pd = 1; J('mol3d/' + m[1] + '.json').catch(function () { }); }
        return M3P = M3P || new Promise(function (ok, no) { var s = document.createElement('script'); s.src = U('shop/sian_mol3d.js'); s.onload = ok; s.onerror = function () { M3P = null; s.remove(); no(new Error('mol3d')); }; document.head.appendChild(s); }); };
      t.addEventListener('pointerenter', function () { pre().catch(function () { }); }, { once: true });
      b[0].onclick = function () { set(0); if (window.SIAN.mol3d) window.SIAN.mol3d.hide(box); };
      var go3 = function (quiet) {
        var ti = document.querySelector('#sian-pd .s-info div:nth-child(3) b'), nm = ti ? ti.textContent.trim() : ''; set(1);
        box.classList.add('m3wait'); pre()
          .then(function () { if (b[1].getAttribute('aria-pressed') === 'true') return window.SIAN.mol3d.show(box, m[1], nm, v.innerHTML, quiet); }).catch(function () { set(0); if (!window.SIAN.mol3d && !quiet) window.SIAN.toast('3D 보기를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.'); }).then(function () { box.classList.remove('m3wait'); });
      };
      b[1].onclick = function () { go3(false); };
      // 처음부터 3D로 보임(사용자 지시 2026-12-14). 이 칸이 화면 가까이 올 때 받으므로 페이지 여는 속도와 무관. 못 받으면 안내 없이 구조식
      if (window.IntersectionObserver) { var io = new IntersectionObserver(function (E) { if (!E.some(function (x) { return x.isIntersecting; })) return; io.disconnect(); go3(true); }, { rootMargin: '300px' }); io.observe(box); } else go3(true);
    });
  };
  window.SIAN.propsMove = function () { propsMove(); msdsTop(); emptyFix(); banFix(); molBtn(); };
  /* 상세설명 '기본정보·배송·교환·문의' 상자(사용자 지시 2026-12-11: 위쪽 정보와 겹침): 탭·기본정보 표 삭제, 법정 고지·분류표시가 없으면 시약 용도 안내만 남김 */
  function infoBoxFix() { document.querySelectorAll('#sian-detail section.card').forEach(function (sec) { var t = sec.querySelector(':scope > .tabs'); if (!t || !/기본정보/.test(t.textContent)) return; t.remove(); var kv = sec.querySelector(':scope > dl.kv'); if (kv) kv.remove(); if (!sec.querySelector('h3')) { var n = sec.querySelector('.note'); if (n) sec.replaceWith(n); else sec.remove(); } }); }
  /* 판정 근거(사용자 지시 2026-12-11): 맨 위 유해화학물질 막대의 '판정 근거 보기'를 누르면 막대 바로 아래에서 펼침(기본 접힘). 이미 올린 상세설명도 화면에서 옮김 */
  function judgeFix() { var d = document.getElementById('sian-detail'); if (!d) return;
    d.querySelectorAll('.hzbar .main').forEach(function (m) { m.textContent = m.textContent.replace('유해물질 판정 자료 없음', '유해화학물질 판정 자료 없음'); });   // 표현 통일(사용자 지시 2026-12-11)
    var j = d.querySelector('#judge'), hz = d.querySelector('.hzbar'); if (!j || !hz || j.dataset.fold) return;
    j.dataset.fold = '1'; hz.appendChild(j); j.hidden = true;   // 막대(분홍 상자) 안에서 펼침(사용자 지시 2026-12-12)
    // 법정 고지·분류표시 상자도 판정 근거 안으로(사용자 지시 2026-12-11: '판정 근거 보기'를 누르면 함께 보임). 시약 용도 안내 줄은 원래 자리에 남김
    [].slice.call(d.querySelectorAll('section.card')).forEach(function (sec) { var h = sec.querySelector('h3'); if (j.contains(sec) || !h || !/법정 고지|분류표시/.test(h.textContent)) return; var nt = sec.querySelector(':scope > .note'); if (nt) sec.parentNode.insertBefore(nt, sec); j.appendChild(sec); });
    // 본인인증(성인) 묶음(사용자 지시 2026-12-11, 2026-12-12 이름 변경): 막대의 '구매인증 필요' 태그를 빼고, 판정 근거 안의 구매절차 상자를 같은 막대 모양 묶음으로 바꿔 판정 근거 바로 다음에
    [].slice.call(d.querySelectorAll('small,div,p,li')).forEach(function (e) { if (!e.children.length && /구매자격 확인/.test(e.textContent)) e.textContent = e.textContent.replace('구매자격 확인', '본인인증(성인)·사업자등록증 확인'); });
    d.querySelectorAll('dl.kv dt').forEach(function (e) { var v = { '해당 사실': '유해화학물질 해당 여부', '세부 분류': '유해화학물질 구분', '판정 기준': '함량기준' }[e.textContent.trim()]; if (v) e.textContent = v; });   // 이름 변경(사용자 지시 2026-12-12)
    var at = hz.querySelector('.t.auth'); if (at) at.remove();
    [].slice.call(j.querySelectorAll('section.card')).forEach(function (sec) { var h = sec.querySelector('h2'); if (!h || h.textContent.indexOf('구매절차') < 0) return; var st = sec.querySelector('.steps'); if (!st) return;
      var bx = document.createElement('div'); bx.className = 'hzbar y sian-auth'; bx.style.cssText = 'display:block';
      bx.innerHTML = '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px"><span class="main">🔒 사업자구매인증 필요</span><div class="why">유해화학물질 구매 시 ①구매담당자 휴대폰인증과 ②사업자등록증을 제공해야 합니다.</div></div><div class="s-acards" style="display:none;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:8px;margin-top:10px"><div style="display:flex;gap:10px;align-items:flex-start;padding:12px;background:#fff;border:1px solid #f5d5d5;border-radius:10px;word-break:keep-all"><span style="flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9px;background:#ffecec"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#c62828" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V5l8-3v19M12 9h8v12M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/></svg></span><div style="min-width:0"><b style="display:block;font-size:13.5px;line-height:18px;color:#1c2430">사업자만 구매 가능</b><span style="display:block;margin-top:3px;font-size:12.5px;line-height:18px;color:#c62828">개인 구매 불가</span></div></div><div style="display:flex;gap:10px;align-items:flex-start;padding:12px;background:#fff;border:1px solid #f5d5d5;border-radius:10px;word-break:keep-all"><span style="flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9px;background:#ffecec"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#c62828" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M9.5 12l2 2 3.5-4M11 18.5h2"/></svg></span><div style="min-width:0"><b style="display:block;font-size:13.5px;line-height:18px;color:#1c2430">구매자 명의 휴대폰인증</b><span style="display:block;margin-top:3px;font-size:12.5px;line-height:18px;color:#c62828">구매담당자 본인 확인</span></div></div><div style="display:flex;gap:10px;align-items:flex-start;padding:12px;background:#fff;border:1px solid #f5d5d5;border-radius:10px;word-break:keep-all"><span style="flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9px;background:#ffecec"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#c62828" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7zM14 2v5h5M9 12h6M9 16h6"/></svg></span><div style="min-width:0"><b style="display:block;font-size:13.5px;line-height:18px;color:#1c2430">사업자등록증(고유번호증) 제출</b><span style="display:block;margin-top:3px;font-size:12.5px;line-height:18px;color:#4a5566">주문 또는 주문완료 후 제출 가능</span></div></div></div><a class="go" href="#" role="button"></a>';   // 내용은 사용자 지시 2026-12-12(테스트사이트 product.js authBox와 같게)
      sec.remove(); hz.parentNode.insertBefore(bx, hz.nextSibling); });
    // 사업자구매인증 상자도 같은 단추로 접고 폄(기본 접힘, 사용자 지시 2026-12-12)
    d.querySelectorAll('.sian-auth').forEach(function (b) { var c = b.querySelector('.s-acards'), a = b.querySelector('a.go'); if (!c || !a) return; a.removeAttribute('onclick');
      var set = function (o) { c.style.display = o ? 'grid' : 'none'; a.setAttribute('aria-expanded', o); a.innerHTML = o ? '<i>▴</i>상세정보접기' : '<i>▾</i>상세정보보기'; };
      a.onclick = function (e) { e.preventDefault(); set(c.style.display === 'none'); }; set(true); });
    hz.querySelectorAll('a.go').forEach(function (a) { a.removeAttribute('onclick'); a.onclick = function (e) { e.preventDefault(); j.hidden = !j.hidden; lab(); }; var lab = function () { a.innerHTML = j.hidden ? '<i>▾</i>상세정보보기' : '<i>▴</i>상세정보접기'; }; lab(); }); }   // 장바구니 펼침 단추와 같은 모양(사용자 지시 2026-12-12)
  var _fix = msdsBtnFix; msdsBtnFix = function () { _fix(); infoBoxFix(); judgeFix(); propsMove(); msdsTop(); emptyFix(); banFix(); molBtn(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', msdsBtnFix); else msdsBtnFix();
  setTimeout(msdsBtnFix, 1500);
  // 상세 내용(sian_detail.js)은 자료를 받은 뒤 늦게 그려질 수 있어, 그려지는 즉시 다시 적용(2026-12-12: 1.5초보다 늦으면 예전 모양이 남던 문제). 고치는 동안은 감시를 멈춰 되풀이되지 않게 함
  function watchDetail() { var d = document.getElementById('sian-detail'); if (!d || !window.MutationObserver) return;
    var ob = new MutationObserver(function () { ob.disconnect(); try { msdsBtnFix(); } finally { ob.observe(d, { childList: true }); } });
    ob.observe(d, { childList: true }); msdsBtnFix(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchDetail); else watchDetail();
  /* MSDS 내려받기(2026-12-08): 웹FTP .txt 도 PDF로 바꿔 'MSDS_상품코드.pdf' 로 저장 */
  window.SIAN.msdsSave = function (url, name) {
    var file = (name || 'MSDS').replace(/[\/:*?"<>|]/g, '_').replace(/\s+/g, '_') + '.pdf';
    fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      var u = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })), a = document.createElement('a');
      a.href = u; a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    }).catch(function () { window.open(url, '_blank'); });
  };
  /* 상품 문의(재고·납기·가격·규격) — 사용자 결정 2026-11-26: 문의 단추 -> 카페24 '상품 Q&A'(6번) 비밀글, 연락받을 번호(카페24 이메일 칸 옆에 한 칸 추가)를 본문 첫 줄 `[연락받을번호]`로 저장, 메일은 카페24 이메일 칸(writer_email).
     관리자가 답변하면 관리자 PC 프로그램(admin_ask.py)이 문자·메일로 회신. it = {pk, name, packing, no}, kind = 재고납기문의|가격문의|규격·COA 문의 */
  window.SIAN.ask = function (kind, it) {
    try { sessionStorage.setItem('sian_ask', JSON.stringify({ kind: kind, pk: it.pk || '', name: it.name || '', packing: it.packing || '', cas: it.cas || '', content: it.content || '', cv: it.cv || '', state: it.state || '', no: it.no || '', t: Date.now() })); } catch (e) { }
    location.href = P + '/board/product/write.html?board_no=6' + (it.no ? '&product_no=' + it.no : '');
  };
  function askForm() {
    if (!/\/board\/product\/write\.html/.test(location.pathname) || !/board_no=6\b/.test(location.search) || document.getElementById('sian-ask')) return;
    var form = document.getElementById('boardWriteForm'), sub = document.getElementById('subject');
    var ed = window.FroalaEditor && FroalaEditor.INSTANCES && FroalaEditor.INSTANCES[0];
    if (!form || !sub || !ed) return setTimeout(askForm, 150);
    var a = {}; try { a = JSON.parse(sessionStorage.getItem('sian_ask') || '{}'); } catch (e) { }
    if (a.t && Date.now() - a.t > 3600e3) a = {};
    var kind = a.kind || '상품 문의';
    if (!sub.value) sub.value = '[' + kind + '] ' + [a.pk, a.name, a.packing].filter(Boolean).join(' ');
    var lead = (kind === '재고납기문의') ? '<p>해당 상품은 국내 재고가 없는 상품으로 배송까지 7일부터 최대 8주 이상 소요될 수 있습니다.</p><p>문의를 통해 가능 일정을 확인해 주세요.</p><p><br></p>' : '';
    if (a.pk && /^<p><br><\/p>$|^$/.test(ed.html.get())) ed.html.set(lead + '<p>상품: ' + esc([a.pk, a.name, a.packing].filter(Boolean).join(' · ')) + '</p><p>필요 수량: </p><p>희망 납기: </p><p>문의 내용: </p>');
    // 본문 글자 조금 크게(편집기 iframe 안)
    var fr = document.getElementById('content_IFRAME'), fd = fr && fr.contentDocument;
    if (fd && !fd.getElementById('sian-fs')) { var st = fd.createElement('style'); st.id = 'sian-fs'; st.textContent = '.fr-view,.fr-view p{font-size:14px!important;line-height:1.7}'; fd.head.appendChild(st); }
    // 공지사항·게시안함(관리자용) 숨김
    ['notice0', 'is_post0'].forEach(function (id) { var e = document.getElementById(id); if (e) (e.closest('.ec-base-label') || e.parentNode).style.display = 'none'; });
    // 상품 상자: 우리 정보(이미지·상품코드·CAS·상품명·함유량·용량), 상품상세보기 = 우리 상세, 상품정보선택(다른 상품 고르기)은 숨김
    var pb = document.querySelector('.ec-base-box.typeProduct');
    if (pb && a.pk) {
      var img = pb.querySelector('#iPrdImg'); if (img) { img.src = window.SIAN.U('shop/img/' + (/액체|기체/.test(a.state) ? 'liquid' : 'solid') + '.svg'); img.onerror = null; img.style.objectFit = 'contain'; }
      var nm = pb.querySelector('#sPrdName'); if (nm) nm.textContent = a.name;
      var pr = pb.querySelector('.price'); if (pr) pr.innerHTML = '<span class="s-pinf">' + [['상품코드', a.pk], ['CAS', a.cas || '-'], ['함유량', a.cv || a.content || '-'], ['용량', a.packing || '-']].map(function (x) { return '<span><b>' + x[0] + '</b> ' + esc(x[1]) + '</span>'; }).join('') + '</span>';
      var det = a.no ? P + '/product/detail.html?product_no=' + a.no : '';
      [].slice.call(pb.querySelectorAll('#aPrdLink, #aPrdNameLink, .thumbnail a')).forEach(function (l) { if (det) l.href = det; else l.removeAttribute('href'); });
      var v = pb.querySelector('#iPrdView'); if (v && !det) v.style.display = 'none';
      [].slice.call(pb.querySelectorAll('a[onclick*="product_popup"]')).forEach(function (l) { l.parentNode.style.display = 'none'; });
    }
    var sec = document.getElementById('secure1'); if (sec) sec.click();   // 비밀글(연락받을 번호가 본문에 들어가므로)
    // 연락받을 번호 칸 하나만 추가(사용자 지시 2026-11-26): 카페24 '이메일' 줄 바로 아래(이메일 줄이 숨겨진 회원이면 작성자/제목 줄 아래)
    var rows = [].slice.call(form.querySelectorAll('tr')), th = function (r) { var h = r.querySelector('th'); return h ? h.textContent.replace(/\s/g, '') : ''; };
    var at = rows.filter(function (r) { return th(r) === '이메일' && getComputedStyle(r).display !== 'none'; })[0] ||
      rows.filter(function (r) { return th(r) === '작성자' && getComputedStyle(r).display !== 'none'; })[0] || sub.closest('tr');
    var tr = document.createElement('tr'); tr.id = 'sian-ask';
    tr.innerHTML = '<th scope="row">연락받을 번호</th><td><input id="s_atel" type="text" inputmode="tel" class="' + (sub.className || 'inputTypeText') + '" placeholder="010-0000-0000" maxlength="13"> <span class="s-ah">답변 등록을 문자로 알려 드립니다</span></td>';
    at.parentNode.insertBefore(tr, at.nextSibling);
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('a[onclick*="form_submit"],button[onclick*="form_submit"]'); if (!t) return;
      var tel = document.getElementById('s_atel').value.trim();
      if (tel && !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(tel)) { e.preventDefault(); e.stopImmediatePropagation(); window.SIAN.toast('연락받을 번호를 정확히 입력해 주세요'); tr.scrollIntoView({ block: 'center' }); return; }
      var body = ed.html.get().replace(/<p>\[(문의연락처|연락받을번호)\][\s\S]*?<\/p>/, '');
      ed.html.set((tel ? '<p>[연락받을번호] ' + esc(tel) + '</p>' : '') + body);
      if (sec && !sec.checked) sec.click();
      try { sessionStorage.removeItem('sian_ask'); } catch (x) { }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', askForm); else askForm();
  /* 사업자등록증 제출 게시판(3001): 무조건 비밀글(사용자 지시 2026-12-15) — 비밀글 고정, 공개글 고르는 줄·공지·게시안함 숨김 */
  function bizBoard() {
    if (!/\/board\/[^/]+\/write\.html/.test(location.pathname) || !/board_no=3001\b/.test(location.search)) return;
    var s1 = document.getElementById('secure1'), s0 = document.getElementById('secure0');
    if (!s1) return setTimeout(bizBoard, 150);
    s1.checked = true; if (s0) s0.disabled = true;
    var tr = s1.closest('tr'); if (tr) tr.style.display = 'none';
    ['notice0', 'is_post0'].forEach(function (id) { var e = document.getElementById(id); if (e) (e.closest('.ec-base-label') || e.parentNode).style.display = 'none'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bizBoard); else bizBoard();
  /* 홈페이지 고지 (화학물질관리법 시행규칙 제31조의2제2호: 통신판매는 인터넷 홈페이지에 게재, 2026-11-26) — 이용안내 화면 맨 위 */
  function notice() {
    if (!/\/shopinfo\/guide\.html/.test(location.pathname) || document.getElementById('sian-notice')) return;
    var c = document.getElementById('contents'); if (!c) return setTimeout(notice, 100);
    var n = document.createElement('div'); n.id = 'sian-notice';
    n.innerHTML = '<h2>유해화학물질 구매안내 · 판매자 고지</h2>' +
      '<section><h3>1. 「화학물질관리법」 제29조의2제1항에 따른 고지</h3><ol>' +
      '<li>시험용·연구용·검사용 시약은 <b>해당 용도로만</b> 사용하여야 합니다.</li><li>취급 시 유해화학물질 취급기준을 준수하여야 합니다.</li>' +
      '<li>판매하는 화학물질이 유해화학물질등(유해화학물질·허가물질·제한물질·금지물질)에 해당하는지는 상품 화면에 표시합니다.</li>' +
      '<li>용도제한이 있는 물질은 그 용도로 취급하지 말거나 그 용도로만 취급하여야 합니다. 제한 내용은 상품 화면과 주문서에 표시합니다.</li></ol>' +
      '</section>' +
      '<section><h3>2. 판매 원칙</h3><ul><li>모든 시약은 <b>시험용·연구용·검사용</b>으로만 판매하며, 주문할 때 주문 목적을 선택합니다.</li>' +
      '<li>금지물질은 판매하지 않습니다(같은 법 제18조제1항).</li></ul></section>' +
      '<section><h3>3. 유해화학물질 구매자 확인</h3><ul>' +
      '<li>유해화학물질은 <b>사업자만</b> 구매할 수 있습니다(개인 구매 불가).</li>' +
      '<li><b>주문할 때마다</b> 주문서에서 구매담당자가 휴대폰 본인인증(성인)을 하고, 사업자등록증(고유번호증)은 주문할 때 또는 주문완료 후 제출합니다. 등록증 확인이 끝나야 출고합니다.</li></ul></section>' +
      '<section><h3>4. 학교/기관 후불결제</h3><ul><li>학교·공공기관·연구기관 등 공적기관은 회원·비회원 모두 주문서에서 <b>학교/기관 후불결제</b>를 선택할 수 있습니다(사업자 전용, 본인인증과 사업자등록증 제출 필요, 무통장 입금, 출고일로부터 30일 이내).</li>' +
      '<li>주문 후 담당자 메일·문자로 안내를 드리며, 사업자등록증(고유번호증)은 주문할 때 또는 주문내역에서 제출합니다. 현금영수증 또는 세금계산서는 배송완료 후 주문내역에서 신청합니다.</li></ul></section>';
    c.insertBefore(n, c.firstChild);
    if (location.hash === '#sian-notice') n.scrollIntoView();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', notice); else notice();
  var cssOk = false, domOk = document.readyState !== 'loading', done = false;
  /* 세금계산서 신청 팝업(카페24 myshop/order/issue/tax.html, 2026-12-19 사용자 지시: 점검): 창 폭에 맞춤 | 빈 팩스 번호 안내 대신 등록증 제출 안내 |
     주문할 때 적은 상호·사업자번호·휴대폰을 주문상세(이 창을 연 화면)에서 읽어 빈 칸만 채움 */
  function taxPop() {
    if (!/\/issue\/tax\.html/.test(location.pathname)) return;
    var st = document.createElement('style'); st.textContent = 'body#popup{width:auto!important;min-width:0!important}#taxForm,#taxForm>div,#taxForm .content{width:auto!important;max-width:100%!important;box-sizing:border-box}'; document.head.appendChild(st);
    [].forEach.call(document.querySelectorAll('.ec-base-help li'), function (li) { if (/팩스/.test(li.textContent)) li.innerHTML = '사업자등록증은 주문내역의 <b>사업자등록증 제출</b>로 올려 주세요(이미 냈으면 다시 내지 않아도 됩니다).'; });
    var od = null; try { od = window.opener && window.opener.document; } catch (e) { }
    if (!od) return;
    var t = '';
    [].forEach.call(od.querySelectorAll('.xans-myshop-ordadd tr'), function (r) { var th = r.querySelector('th'), td = r.querySelector('td'); if (th && td) t += th.textContent.trim() + ' ' + td.textContent.trim() + '\n'; });
    var m = t.match(/(?:\[구매자확인\]|사업자) *([^|\/\n]+?) *[|\/] *(\d{3}-?\d\d-?\d{5})/), ph = ((od.body.textContent || '').match(/01[016789]-?\d{3,4}-?\d{4}/) || [])[0];
    var put = function (n, v) { var e = document.querySelector('[name="' + n + '"]'); if (e && !e.value && v) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
    if (m) { put('company_name', m[1].trim()); put('company_regno', m[2].replace(/-/g, '')); if (/㈜|주식회사|\(주\)|법인/.test(m[1])) { var r = document.querySelector('[name=company_type][value=B]'); if (r && !document.querySelector('[name=company_type]:checked')) r.click(); } }
    put('phone', ph);
  }
  function go() { if (!done && cssOk && domOk) { done = true; if (location.hash === '#sian-frame' || /\/issue\/|popup/i.test(location.pathname)) return taxPop(); head(); } }   // 세금계산서 신청 등 카페24 팝업 창에는 머리글·검색바를 넣지 않음(2026-12-19 사용자 지적)   // CSS가 들어온 뒤 머리글을 넣음(꾸밈 없는 머리글이 잠깐 보이지 않게)
  css.onload = function () { cssOk = true; go(); }; css.onerror = function () { cssOk = true; go(); };
  setTimeout(function () { cssOk = true; go(); }, 2500);
  if (!domOk) document.addEventListener('DOMContentLoaded', function () { domOk = true; go(); }); else go();
})();
