/* 검색·분류 목록 (작업 스킨, 스크립트 태그 PRODUCT_SEARCH·PRODUCT_LIST). 우리 데이터(shop/search.json)로 전체 시약을 찾음 */
(function () {
  if (window.SIAN_SEARCH) return; window.SIAN_SEARCH = 1;
  var OWN = { '삼전순약': 1, '대정화금': 1, '덕산약품': 1 };
  var BANDS = [['~1만원', 0, 10000], ['1~5만원', 10000, 50000], ['5~10만원', 50000, 100000], ['10~50만원', 100000, 500000], ['50만원~', 500000, 1e12]];
  function run() {
    var S = window.SIAN; if (!S) return setTimeout(run, 50);
    var esc = S.esc, P = S.P;
    document.documentElement.classList.add('sian-home');
    var c = document.getElementById('contents') || document.body;
    var box = document.createElement('div'); box.id = 'sian-home'; box.innerHTML = '<div class="s-in s-sr"><div class="s-load">검색 데이터를 불러오는 중입니다…</div></div>';
    c.insertBefore(box, c.firstChild);
    var Q = (new URLSearchParams(location.search).get('keyword') || '').trim();
    if (Q && !S.qok(Q)) { box.innerHTML = '<div class="s-in s-sr"><div class="s-empty">2글자 이상 입력해 주세요.</div></div>'; return; }
    // 검색 비교용(사용자 지시 2026-12-03): 대소문자·쉼표·하이픈·띄어쓰기 무시(N,N- = NN), ′=', 알콜=알코올, 다이=디, 트라이=트리
    // + 표기 차이(A): 하이드=히드, 사이드=시드, 나이트=니트, 아마이드=아미드, 폼=포름, (싸)사이클로=시클로, 아이소=이소, 뷰틸=부틸, 에터=에테르, 에스터=에스테르,
    //   글라이=글리, 카복=카르복, 싸이오·사이오=티오, -에인=-안(낱말 목록), 알미늄=알루미늄, sulph=sulf, aluminium=aluminum, caesium=cesium
    // + 원소 이름(C): 소듐=나트륨, 포타슘=칼륨, 아이오딘=요오드, 플루오린=플루오르, 크로뮴=크롬, 망가니즈=망간
    var NR = [[/알코올/g, '알콜'], [/트라이/g, '트리'], [/다이/g, '디'], [/[싸사]이클로/g, '시클로'], [/[싸사]이오/g, '티오'], [/아이오딘/g, '요오드'], [/아이소/g, '이소'],
      [/하이드/g, '히드'], [/아마이드/g, '아미드'], [/사이드/g, '시드'], [/나이트/g, '니트'], [/포름/g, '폼'], [/에스테르/g, '에스터'], [/에테르/g, '에터'],
      [/글라이/g, '글리'], [/카르복/g, '카복'], [/알미늄/g, '알루미늄'], [/소듐/g, '나트륨'], [/포타슘/g, '칼륨'], [/플루오린/g, '플루오르'], [/크로뮴/g, '크롬'], [/망가니즈/g, '망간'],
      [/디옥세인|메테인|에테인|프로페인|[뷰부]테인|펜테인|헥세인|헵테인|옥테인|노네인|데케인/g, function (m) { return ({ '디옥세인': '디옥산', '메테인': '메탄', '에테인': '에탄', '프로페인': '프로판', '뷰테인': '부탄', '부테인': '부탄', '펜테인': '펜탄', '헥세인': '헥산', '헵테인': '헵탄', '옥테인': '옥탄', '노네인': '노난', '데케인': '데칸' })[m]; }],
      [/뷰/g, '부'], [/sulph/g, 'sulf'], [/aluminium/g, 'aluminum'], [/caesium/g, 'cesium'], [/[′’]/g, "'"]];
    function N(s) { var t = String(s == null ? '' : s).toLowerCase().replace(/[,\-‐‑–]/g, '').replace(/[ \t ]+/g, ''); NR.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }
    // 검색어 노란 표시(사용자 지시 2026-12-05): 검색물질 칩 이름(걸린 상품명·동의어)에서 검색어와 맞은 부분. N()과 같은 기준(디=다이, 트리=트라이 …, 쉼표·하이픈·띄어쓰기 무시)
    var EQ = [['알콜', '알코올'], ['트리', '트라이'], ['디옥산', '다이옥세인', '디옥세인', '다이옥산'], ['디', '다이'], ['시클로', '사이클로', '싸이클로'], ['티오', '사이오', '싸이오'], ['요오드', '아이오딘'], ['이소', '아이소'],
      ['히드', '하이드'], ['아미드', '아마이드'], ['시드', '사이드'], ['니트', '나이트'], ['폼', '포름'], ['에스터', '에스테르'], ['에터', '에테르'], ['글리', '글라이'], ['카복', '카르복'], ['알루미늄', '알미늄'],
      ['나트륨', '소듐'], ['칼륨', '포타슘'], ['플루오르', '플루오린'], ['크롬', '크로뮴'], ['망간', '망가니즈'], ['메탄', '메테인'], ['에탄', '에테인'], ['프로판', '프로페인'], ['부탄', '뷰테인', '부테인'],
      ['펜탄', '펜테인'], ['헥산', '헥세인'], ['헵탄', '헵테인'], ['옥탄', '옥테인'], ['노난', '노네인'], ['데칸', '데케인'], ['부', '뷰'], ['sulf', 'sulph'], ['aluminum', 'aluminium'], ['cesium', 'caesium'], ["'", '′', '’']]
      .sort(function (a, b) { return b[0].length - a[0].length; });
    var SEP = '[\\s,\\-‐‑–]*', reE = function (c) { return c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var HLRX = (function () {
      var ps = Q.split(/\s+/).filter(function (w) { return !/^\d+(\.\d+)?%$/.test(w); }).map(function (w) {   // 함유량 % 검색어는 글자 강조 안 함(2026-12-11: 80%가 99.80%에 칠해지던 문제)
        if (/^\d+(\.\d+)?$/.test(w)) return '(?<![\\d.,])' + reE(w) + '(?![\\d]|[.,]\\d)';   // 숫자만 검색어는 온전한 숫자에만 칠함(2026-12-11)
        var t = N(w), out = [], i = 0;
        while (i < t.length) {
          var g = null; for (var k = 0; k < EQ.length; k++) if (t.substr(i, EQ[k][0].length) === EQ[k][0]) { g = EQ[k]; break; }
          if (g) { out.push('(?:' + g.map(function (x) { return x.split('').map(reE).join(SEP); }).join('|') + ')'); i += g[0].length; }
          else { out.push(reE(t.charAt(i))); i++; }
        }
        return out.join(SEP);
      }).filter(Boolean);
      return ps.length ? new RegExp(ps.join('|'), 'gi') : null;
    })();
    function hl(s) {
      s = String(s == null ? '' : s); if (!HLRX) return esc(s);
      var out = '', last = 0, m; HLRX.lastIndex = 0;
      while ((m = HLRX.exec(s))) { if (!m[0]) { HLRX.lastIndex++; continue; } out += esc(s.slice(last, m.index)) + '<mark class="s-hl">' + esc(m[0]) + '</mark>'; last = m.index + m[0].length; }
      return out + esc(s.slice(last));
    }
    fetch(S.B + 'shop/search.json?v=159814e4ad')   /* 159814e4ad = search.json 내용 해시(build가 넣음): 데이터가 바뀔 때만 다시 받음(2026-12-08, 예전엔 17분마다) */.then(function (r) { return r.json(); }).then(function (rows) {
      var items = rows.map(function (r) { return { variant: r[19], pk: r[0], name: r[1], syn: r[2], cas: r[3], maker: r[4], grade: r[5], content: r[6], packing: r[7], state: r[8], hz: r[9], sup: r[10],
        was: r[11], price: r[12], rate: r[13], stock: r[14], ok: r[15], msds: r[16], no: r[17], murl: r[18], own: !!OWN[r[4]], cls: r[20] || '', lim: r[21] || '', ship: r[22] || '', h: r[23] }; }).filter(function (it) { return it.ship !== '택배불가'; });   // 택배불가 상품은 목록에서 뺌(사용자 결정 2026-11-29)
      items.forEach(function (it) { it.ban = it.cls.indexOf('BAN') >= 0; it.hal = it.cls.indexOf('HAL') >= 0; it.strict = it.hz === 'Y' || it.hal; });
      items.forEach(function (it) { if (it.h == null) it.h = N([it.name, it.syn, it.pk, it.maker, it.grade, it.content, it.packing].join('\n')); });   // r[23] = 미리 만든 N() 값(search_norm, 2026-12-08), 없을 때만 여기서   // 포장(용량)도 검색(2026-11-28)
      // 함유량 % 검색(사용자 지시 2026-12-11): '80%'(정수) = 함유량 정수 부분이 같은 상품(99.80% -> 99), 없으면 ±5%p(75~85%, 가까운 순) /
      // '99.8%'(소수) = 같은 값만(99.8 = 99.80, 없으면 0건). 범위 '35~38%'는 범위 안이면 맞음, '≥99.5%'·'99+%'·'>99%'는 적힌 숫자. % 아닌 함유량(0.1N 등)·빈칸은 빠짐
      var PCTW = Q.split(/\s+/).filter(function (w) { return /^\d+(\.\d+)?%$/.test(w); });
      var PCTQ = PCTW.map(function (w) { var v = w.slice(0, -1); return { v: parseFloat(v), dec: v.indexOf('.') >= 0 }; }), PCTNEAR = false;
      function pctOf(c) {
        c = String(c || ''); if (c.indexOf('%') < 0) return null;
        var m = c.match(/(\d+(?:\.\d+)?)\s*[~∼-]\s*(\d+(?:\.\d+)?)\s*%/); if (m) return [parseFloat(m[1]), parseFloat(m[2])];
        m = c.match(/(\d+(?:\.\d+)?)\s*\+?\s*%/); return m ? [parseFloat(m[1]), parseFloat(m[1])] : null;
      }
      function pctHit(it, q, near) {
        var r = pctOf(it.content); if (!r) return false;
        if (q.dec) return !near && r[0] - 1e-9 <= q.v && q.v <= r[1] + 1e-9;
        var lo = Math.floor(r[0]), hi = Math.floor(r[1]);
        return near ? hi >= q.v - 5 && lo <= q.v + 5 : lo <= q.v && q.v <= hi;
      }
      function pctDist(it) { var r = pctOf(it.content) || [0, 0], lo = Math.floor(r[0]), hi = Math.floor(r[1]), d = 0; PCTQ.forEach(function (q) { d += q.v < lo ? lo - q.v : q.v > hi ? q.v - hi : 0; }); return d; }
      var toks = Q.split(/\s+/).filter(function (w) { return PCTW.indexOf(w) < 0; }).map(N).filter(Boolean), ql = N(Q);
      // 숫자만 검색어(사용자 지시 2026-12-11): 다른 숫자의 일부가 아닌 온전한 숫자로만 맞춤(7 = 7·7.0, 3705·17·0.7은 아님, 1000 = 1,000). 하이픈 든 상품코드 꼴(2059-3705)은 지금처럼 글자로. CAS 숫자(877-24-7의 7)는 안 셈(CAS는 따로 검색)
      var NUMQ = Q.split(/\s+/).filter(function (w) { return /^\d+(\.\d+)?$/.test(w); }).map(function (w) { return N(w); });
      function nums(it) {
        if (!it.nums) { it.nums = {}; String([it.name, it.syn, it.pk, it.maker, it.grade, it.content, it.packing].join(' ')).replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, function (x) { it.nums[parseFloat(x.replace(/,/g, ''))] = 1; return x; }); }
        return it.nums;
      }
      // CAS 모양 검색어(예 67-64-1)는 CAS 컬럼과만 정확히 비교(사용자 지시 2026-12-05: 하이픈 무시로 상품코드 DJ_7676-4125 등이 걸리던 문제). 그 밖의 검색어는 CAS 컬럼을 보지 않음(2026-12-11: 하이픈 2개 꼴일 때만 CAS 검색)
      var CASQ = Q.split(/\s+/).filter(function (w) { return /^\d{2,7}-\d{2}-\d$/.test(w); }), casN = CASQ.map(N);
      var hits = toks.length || PCTQ.length ? items.filter(function (it) {
        var cs = CASQ.length ? String(it.cas || '').split(/[^\d-]+/) : [];
        return CASQ.every(function (c) { return cs.indexOf(c) >= 0; }) && toks.every(function (t) { return casN.indexOf(t) >= 0 || (NUMQ.indexOf(t) >= 0 ? !!nums(it)[parseFloat(t)] : it.h.indexOf(t) >= 0); });
      }) : items;
      if (PCTQ.length) {   // 정확히 맞는 함유량 먼저, 없고 모두 정수 검색이면 ±5%p
        var pex = hits.filter(function (it) { return PCTQ.every(function (q) { return pctHit(it, q, false); }); });
        if (!pex.length && PCTQ.every(function (q) { return !q.dec; })) { PCTNEAR = true; pex = hits.filter(function (it) { return PCTQ.every(function (q) { return pctHit(it, q, true); }); }); }
        hits = pex;
      }
      var krHead = function (nm) { var w = String(nm || '').split(' '), i = 0; while (i < w.length && /[가-힣]/.test(w[i])) i++; return i && i < w.length ? [w.slice(0, i).join(' '), w.slice(i).join(' ')] : null; };
      // 동의어로 걸린 경우(사용자 결정 2026-11-28): 목록 제품명은 상품명 그대로, 걸린 동의어는 아래 작은 줄 맨 앞에 배경색으로.
      // 검색물질 칩 = 국문 검색: 위 국문 동의어(없으면 상품명 국문) / 아래 상품명 영문, 영문 검색: 위 상품명 국문 / 아래 검색어 든 상품명 영문(없으면 영문 동의어)
      var KQ = toks.some(function (t) { return /[가-힣]/.test(t); });
      hits.forEach(function (it) {
        var m = krHead(it.name), kr = m ? m[0] : '', rest = m ? m[1] : it.name;
        var en = rest.split(/,?\s+(?=[\d<>≥~]|\()/)[0].replace(/[,\s]+$/, '');
        // '상품명에서 찾음' 기준 = 화면에 보이는 제품명(국문 + 영문). 끝의 두 번째 국문 이름 등으로 걸리면 동의어로 표시(2026-11-28)
        var disp = N(m ? kr + ' ' + en : it.name), other = N([it.pk, it.maker, it.grade, it.content, it.packing].join(' '));
        var miss = toks.filter(function (t) { return disp.indexOf(t) < 0 && other.indexOf(t) < 0; });
        it.krN = kr; it.enN = m ? en : '';
        it.hitSyn = '';
        if (miss.length) {
          var syns = String(it.syn || '').split('|').map(function (x) { return x.trim(); }).filter(function (x) { var xl = N(x); return x && miss.every(function (t) { return xl.indexOf(t) >= 0; }); });
          var pref = syns.filter(function (x) { return /[가-힣]/.test(x) === KQ; });
          syns = (pref.length ? pref : syns).sort(function (a, b) { return a.length - b.length; });
          it.hitSyn = syns[0] || '';
        }
        var hk = /[가-힣]/.test(it.hitSyn);
        if (KQ) { it.subKr = (it.hitSyn && hk ? it.hitSyn : kr); it.subEn = en; }
        else { it.subKr = kr; it.subEn = (it.hitSyn && !hk && toks.some(function (t) { return N(en).indexOf(t) < 0; })) ? it.hitSyn : en; }
        it.subKey = /^\d{2,7}-\d\d-\d$/.test(it.cas || '') ? it.cas : (kr || en || it.pk);
      });
      var SUBL = {};
      hits.forEach(function (it) { var L = SUBL[it.subKey] = SUBL[it.subKey] || { kr: {}, en: {} }; if (it.subKr) L.kr[it.subKr] = (L.kr[it.subKr] || 0) + 1; if (it.subEn) L.en[it.subEn] = (L.en[it.subEn] || 0) + 1; });
      var top1 = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a] || a.length - b.length; })[0] || ''; };
      Object.keys(SUBL).forEach(function (k) { SUBL[k] = { kr: top1(SUBL[k].kr), en: top1(SUBL[k].en) }; });
      hits.forEach(function (it) { var nm = N(it.name); it.score = (ql && (N(it.pk) === ql || N(it.cas) === ql) ? 100 : 0) + (ql && nm.indexOf(ql) >= 0 ? 20 : 0) + (ql && nm.indexOf(ql) === 0 ? 10 : 0); });
      var SORT = { k: '', d: 1 };   // 머리 ▲▼ 정렬(사용자 지시 2026-12-05): 누를 때마다 오름 → 내림 → 기본
      var SEL = {}, PAGE = { own: 1, imp: 1 }, MKMORE = false, OPEN = {};   // OPEN: 검색물질·함유량·포장·등급 펼침(기본 2줄, 사용자 지시 2026-11-28)   // 제조사별은 '더보기'로 펼침(사용자 지시 2026-11-28)
      // 배송구분(사용자 지시 2026-12-03): 지금 시각에 오늘 발송되는 재고 상품. 마감이 모두 지나면 0개라 줄이 숨음(고른 상태면 0으로 남겨 풀 수 있게)
      var G = [['ship', '배송구분', function (it) { var t = shipTag(it) && shipTxt(it.pk); return t && t[1] ? ['오늘발송'] : []; }], ['sub', '검색물질', function (it) { return [it.subKey]; }], ['content', '함유량', function (it) { return it.content ? [it.content] : []; }], ['packing', '포장', function (it) { return [it.packing]; }],
        ['grade', '등급', function (it) { return it.grade ? it.grade.split(' | ') : []; }],
        ['origin', '제조사', function (it) { return [it.own ? '국내시약' : '해외시약']; }], ['maker', '', function (it) { return [it.maker]; }]];
      function filt(skip) { return hits.filter(function (it) { return G.every(function (g) { return g[0] === skip || !SEL[g[0]] || !SEL[g[0]].size || g[2](it).some(function (v) { return SEL[g[0]].has(v); }); }); }); }
      function won(n) { return n ? Number(n).toLocaleString('ko-KR') + '원' : ''; }
      // 목록 제품명 = 상품명에서 함유량·포장·뒤쪽 국문 이름을 뺀 국문 + 영문(사용자 결정 2026-11-29). 상품명 데이터는 그대로
      function cleanTitle(name, content, packing) {
        var rx = function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
        var s = ' ' + String(name || '') + ' ';
        s = s.replace(/([A-Za-z]{1,4}|\d)-\s+(?=[A-Za-z(])/g, '$1-');
        if (content && content !== '-') s = s.split(content).join(' ');
        s = s.replace(/,?\s*[<>≥≤~]?\s*\d+(\.\d+)?\s*([~-]\s*\d+(\.\d+)?)?\s*\+?\s*(v\/v|w\/w|w\/v|wt\.?|vol\.?)?\s*%(\s*\((Ti|T|GC|cGC|HPLC|CAN|w\/w|v\/v|w\/v)\))?\+?-?/gi, ' ');
        if (packing) s = s.replace(new RegExp('(^|[\\s,])' + rx(packing) + '(?=$|[\\s,])', 'gi'), ' ');
        s = s.replace(/(^|\s)-(?=[A-Za-z])/g, '$1').replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
        var w = s.split(' '), last = -1;
        w.forEach(function (x, i) { if (/[A-Za-z]{2,}/.test(x) && !/[가-힣]/.test(x)) last = i; });
        // 마지막 영문 낱말 뒤는 첫 국문 낱말 앞까지만 남김(뒤쪽 국문 별칭과 그 숫자·글자 '세라이트 545'·'클로르아민 T'를 뺌). 예전엔 숫자만 낱말을 다 지워 'pH 13'·'Tween 20'·'PEG 400'의 숫자가 빠졌음(2026-12-11, 338개)
        if (last >= 0) { var tail = w.slice(last + 1), k = tail.findIndex(function (x) { return /[가-힣]/.test(x); }); w = w.slice(0, last + 1).concat(k < 0 ? tail : tail.slice(0, k)); }
        return w.join(' ').replace(/[,\s-]+$/, '').trim();
      }
      // 발송 표시(사용자 결정 2026-11-29): 재고 있는 상품만. 마감 전 '오늘발송'(강조), 지나면 '내일오전발송', 다음 영업일이 모레 이후면 '월요일오전발송' 꼴. 화면 표시(2026-12-11): 오늘발송은 늘, 내일·○요일오전발송은 영업일 16시부터·주말·공휴일은 하루 종일
      var CUT = { SJ: 13 * 60 + 30, DJ: 10 * 60, DSP: 14 * 60 };
      var HOLI = ['2026-01-01', '2026-02-16', '2026-02-17', '2026-02-18', '2026-03-02', '2026-05-05', '2026-05-25', '2026-06-03', '2026-08-17', '2026-09-24', '2026-09-25', '2026-09-28', '2026-10-05', '2026-10-09', '2026-12-25',
        '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-05', '2027-05-13', '2027-08-16', '2027-09-14', '2027-09-15', '2027-09-16', '2027-10-04', '2027-10-11', '2027-12-27'];   // 법정공휴일·대체공휴일(주말 제외)
      function shipTxt(pk) {
        var sup = (pk.match(/^(SJ|DJ|DSP)_/) || [])[1]; if (!sup) return null;
        var k = new Date(Date.now() + 9 * 3600e3), ymd = function (d) { return d.toISOString().slice(0, 10); };
        var biz = function (d) { var w = d.getUTCDay(); return w > 0 && w < 6 && HOLI.indexOf(ymd(d)) < 0; };
        var m = k.getUTCHours() * 60 + k.getUTCMinutes();
        if (biz(k) && m < CUT[sup]) return ['오늘발송', 1, 1];
        var d = new Date(k.getTime()), n = 0; do { d = new Date(d.getTime() + 864e5); n++; } while (!biz(d));
        return [n === 1 ? '내일오전발송' : '일월화수목금토'.charAt(d.getUTCDay()) + '요일오전발송', 0, !biz(k) || m >= 16 * 60 ? 1 : 0];   // 3번째 = 화면 표시: 영업일은 16시부터, 주말·공휴일은 하루 종일(사용자 지시 2026-12-11)
      }
      function shipTag(it) {
        if (!it.price || !it.ok || it.stock === '재고없음' || it.stock === '재고납기문의') return '';
        var t = shipTxt(it.pk); return t ? '<span class="s-ship' + (t[1] ? ' today' : ' two') + '" data-ship="' + it.pk + '"' + (t[2] ? '' : ' hidden') + '>' + (t[1] ? t[0] : t[0].replace('오전발송', '<br>오전발송')) + '</span>' : '';   // 마감 뒤 16시 전(영업일)은 숨김(사용자 지시 2026-12-11)
      }
      var SHIPCOL = true, SHIPSIG = '', shipSig = function () { return ['SJ_', 'DJ_', 'DSP_'].map(function (p) { return (shipTxt(p + 'x') || []).join('/'); }).join('|'); };
      SHIPSIG = shipSig();
      setInterval(function () { var g = shipSig(); if (g !== SHIPSIG) { SHIPSIG = g; if (DRAWN) draw(); } }, 60000);   // 마감·16시가 지나 발송 표시가 바뀌면 다시 그림(발송 컬럼이 생기거나 사라짐, 2026-12-11)
      function row(it) {
        var link = it.no ? P + '/product/detail.html?product_no=' + it.no : '';
        var nm = (link ? '<a class="s-pn" href="' + link + '">' + esc(it.name) + '</a>' : '<span class="s-pn off" title="상품 등록 준비중">' + esc(it.name) + '</span>');
        var pr = it.price ? '<span class="s-was"><del>' + won(it.was) + '</del>' + (it.rate ? '<em>' + it.rate + '%</em>' : '') + '</span><b>' + won(it.price) + '</b>' : '<b>가격문의</b>';
        var ask = !it.ban && (!it.price || it.stock === '재고납기문의');   // 가격·재고 문의 상품(사용자 결정 2026-11-27)
        var st = !it.price ? '<span class="s-st0">재고납기문의</span>' : (!it.ok || it.stock === '재고없음' ? '<span class="s-st0">재고없음</span>' : it.stock === '재고납기문의' ? '<span class="s-st0">재고납기문의</span>' : '<span class="s-st1">' + esc(it.stock) + '</span>');
        var doc = it.murl ? '<a class="s-doc2" href="' + it.murl + '" target="_blank">MSDS</a>' : '';   // MSDS 없으면 단추 없음(사용자 지시 2026-12-10)
        var buy = it.ban ? '<span class="s-cart off" title="판매하지 않는 물질(화학물질관리법 제18조)">판매불가</span>' : ask ? '<button type="button" class="s-cart q" data-ask="' + it.pk + '">문의</button>' : !link ? '<span class="s-cart off" title="상품 등록 준비중">준비중</span>' : (!it.ok || it.stock === '재고없음') ? '<span class="s-cart off">품절</span>' : (!it.variant ? '<a class="s-cart" href="' + link + '" title="장바구니 담기(상세에서 포장 선택)" aria-label="장바구니 담기"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/></svg></a>' : '<button type="button" class="s-cart" data-add="' + it.pk + '" title="장바구니 담기" aria-label="장바구니 담기"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/></svg></button>');
        var qty = buy.indexOf('data-add=') >= 0 ? '<span class="s-qty"><button type="button" data-q="-1" aria-label="빼기">−</button><input type="number" min="1" max="999" value="1" inputmode="numeric" data-qty="' + it.pk + '" aria-label="수량"><button type="button" data-q="1" aria-label="더하기">+</button></span>' : '<span class="s-qx">-</span>';   // 수량(사용자 지시 2026-11-27, 기본 1)
        // 한 줄(사용자 지시 2026-11-28): 제품명(유해 태그 + 국문 + 영문) / 둘째 줄 제품코드 · [동의어] · CAS · 제조사 · 등급 | 함유량 | 포장 | 판매가 | 재고 | 수량 | 담기 | MSDS
        var title = cleanTitle(it.name, it.content, it.packing) || it.name;
        var tn = link ? '<a class="s-pn" href="' + link + '">' + esc(title) + '</a>' : '<span class="s-pn off" title="상품 등록 준비중">' + esc(title) + '</span>';
        if (it.no && S.cart && S.cart[it.no]) tn += '<span class="s-intag">✓ 담김 ' + S.cart[it.no] + '개</span>';   // 장바구니에 있는 상품(사용자 결정 2026-12-07);
        var tags = it.hz === 'Y' || it.ban ? '<span class="s-tag hz">유해</span>' : '<span class="s-tag ok">일반</span>';   // 목록 구분 칸은 유해·일반만(사용자 지시 2026-11-29). 용도제한·19+는 상세·장바구니·주문서에서 안내
        var sub = (it.hitSyn ? '<mark class="s-syn">' + esc(it.hitSyn) + '</mark>' : '') + (it.cas ? '<span>CAS ' + CASQ.reduce(function (h, c) { return h.split(c).join('<mark class="s-hl">' + c + '</mark>'); }, esc(it.cas)) + '</span>' : '') + '<span>' + esc(it.maker) + '</span>' + (it.grade ? '<span>' + esc(it.grade) + '</span>' : '');
        var dot = !it.price || !it.ok || it.stock === '재고없음' || it.stock === '재고납기문의' ? 'g' : /^10-|^\d-|^[1-9]$/.test(it.stock) ? 'o' : 'k';
        var stk = '<span class="s-stk ' + dot + '"><i></i>' + esc(!it.price ? '재고납기문의' : (!it.ok ? '재고없음' : it.stock)) + '</span>';
        var mds = it.murl ? '<a class="s-doc3" href="' + it.murl + '" target="_blank" title="MSDS 보기">📄 MSDS</a>' : '';   // MSDS 없으면 단추 없음(사용자 지시 2026-12-10)
        return '<tr><td class="s-gb"><div class="s-tags">' + tags + '</div><div class="s-code">' + esc(it.pk) + '</div></td><td class="s-nm">' + '<div class="s-l1">' + tn + '</div><div class="s-l2">' + sub + '</div></td>' +
          '<td class="s-l s-big">' + esc(it.content && it.content !== '-' ? it.content : '') + '</td><td class="s-l s-big">' + esc(it.packing || '-') + '</td><td class="s-pr2">' + pr + '</td><td class="s-c">' + stk + '</td>' + (SHIPCOL ? '<td class="s-c s-shipc">' + shipTag(it) + '</td>' : '') + '<td class="s-c">' + qty + '</td><td class="s-c">' + buy + '</td><td class="s-c">' + mds + '</td></tr>';
      }
      function table(key, title, list) {
        var size = 20, pages = Math.max(1, Math.ceil(list.length / size)); if (PAGE[key] > pages) PAGE[key] = pages;
        var rowsP = list.slice((PAGE[key] - 1) * size, PAGE[key] * size);
        SHIPCOL = rowsP.some(function (it) { var t = shipTag(it) && shipTxt(it.pk); return t && t[2]; });   // 이 쪽에 보일 발송 정보가 없으면 발송 컬럼을 숨김(사용자 지시 2026-12-11)
        // 쪽 번호(사용자 지시 2026-11-27): 위·아래 모두, 쪽이 많으면 1 … 4 5 [6] 7 8 … 100 + 이전·다음
        var cur = PAGE[key], btn = function (p, t, cls) { return '<button type="button" data-k="' + key + '" data-p="' + p + '" class="' + (cls || '') + '"' + (t === undefined ? '' : ' aria-label="' + t + '"') + '>' + (t || p) + '</button>'; };
        var nums = [], lo = Math.max(1, cur - 2), hi = Math.min(pages, cur + 2);
        if (cur <= 3) hi = Math.min(pages, 5); if (cur >= pages - 2) lo = Math.max(1, pages - 4);
        if (lo > 1) { nums.push(btn(1)); if (lo > 2) nums.push('<span class="s-dot">…</span>'); }
        for (var i = lo; i <= hi; i++) nums.push(btn(i, undefined, i === cur ? 'on' : ''));
        if (hi < pages) { if (hi < pages - 1) nums.push('<span class="s-dot">…</span>'); nums.push(btn(pages)); }
        var pg = pages < 2 ? '' : (cur > 1 ? btn(cur - 1, '‹', 'nav') : '') + nums.join('') + (cur < pages ? btn(cur + 1, '›', 'nav') : '');
        return '<div class="s-card"><div class="s-ch"><b>' + title + '</b><span>「' + esc(Q || '전체') + '」 ' + list.length.toLocaleString() + '건</span><span class="s-pg">' + pg + '</span></div>' +
          (list.length ? '<div class="s-tw"><table class="s-tb"><thead><tr><th class="s-gb">구분</th><th class="s-nm">' + sh('name', '제품명') + '</th><th class="s-l">' + sh('cnt', '함유량') + '</th><th class="s-l">' + sh('pk', '포장') + '</th><th class="s-cc">' + sh('price', '판매가') + '</th><th class="s-cc">재고</th>' + (SHIPCOL ? '<th class="s-cc s-shipc">발송</th>' : '') + '<th class="s-cc">수량</th><th class="s-cc">장바구니</th><th class="s-cc">MSDS</th></tr></thead><tbody>' +   // 컬럼 타이틀 줄(사용자 지시 2026-12-03, 모바일은 숨김)
            rowsP.map(row).join('') + '</tbody></table></div>' + (pg ? '<div class="s-pgb"><span class="s-pg">' + pg + '</span></div>' : '') : '<div class="s-empty">조건에 맞는 상품이 없습니다.</div>') + '</div>';
      }
      function sh(k, t) { var on = SORT.k === k; return '<span class="s-sort' + (on ? ' on' : '') + '" data-sort="' + k + '" title="정렬">' + t + '<i><b class="' + (on && SORT.d > 0 ? 'on' : '') + '">▲</b><b class="' + (on && SORT.d < 0 ? 'on' : '') + '">▼</b></i></span>'; }
      // 컬럼 폭(사용자 결정 2026-11-29, PC만): 제품명 = 그 표의 가장 긴 이름 + 앞 24px + 뒤 48px(최대 이름 420px, 넘으면 두 줄),
      // 함유량·포장·판매가·재고 = 남는 폭을 똑같이(최소 80), 구분 100 · 발송 92 · 수량 96 · 장바구니 64 · MSDS 84 고정(내용 폭 + 좌우 여백 8px씩, 사용자 지시 2026-12-11 '컬럼이 너무 붙었다'). 모바일(768px 이하)은 카드형 그대로
      // 필터 칩 1줄 접기(사용자 지시 2026-12-07, 예전 2줄; 고른 칩은 항상 보임). 화면 폭이 바뀌면 layout()에서 다시 계산(2026-11-29 보정)
      function collapse() {
        // 필터 줄마다 '바꾸기 -> 재기 -> 바꾸기'를 하면 줄 수만큼 화면을 다시 계산함 -> 모든 줄을 먼저 바꾸고, 한꺼번에 재고, 한꺼번에 숨김(2026-12-08). 예전엔 숨기면서 다시 재서 둘째 줄의 짧은 칩이 첫 줄 빈자리로 올라오면 보였는데, 이제는 처음 잰 첫 줄 칩만 순서대로 보임(칩 1~2개 차이)
        var rs = [].slice.call(box.querySelectorAll('[data-row]')).map(function (r) {
          return { g: r.dataset.row, cs: [].slice.call(r.querySelectorAll('.s-chips > .s-chip')), b: r.querySelector('[data-open]') };
        });
        rs.forEach(function (o) {
          o.cs.forEach(function (c) { c.style.display = ''; });   // 다시 잴 때는 모두 보이게 한 뒤
          o.b.hidden = false; o.b.textContent = '더보기 ▾ (0000)';   // 단추 자리를 먼저 잡고 줄을 셈
        });
        rs.forEach(function (o) { o.top = o.cs.map(function (c) { return c.offsetTop; }); });
        rs.forEach(function (o) {
          var g = o.g, b = o.b, first = Math.min.apply(null, o.top.length ? o.top : [0]);
          if (!o.top.some(function (t) { return t > first; })) { b.hidden = true; return; }   // 한 줄이면 단추 없음
          if (OPEN[g]) { b.textContent = '접기 ▴'; } else { var n = 0; o.cs.forEach(function (c, i) { if (o.top[i] > first && !c.classList.contains('on')) { c.style.display = 'none'; n++; } }); b.textContent = '더보기 ▾ (' + n.toLocaleString() + ')'; }
          b.onclick = function () { OPEN[g] = !OPEN[g]; draw(); };
        });
      }
      function layout() {
        collapse();
        var pc = window.matchMedia('(min-width: 769px)').matches;
        box.querySelectorAll('.s-tb').forEach(function (tb) {
          var old = tb.querySelector('colgroup'); if (old) old.remove();
          tb.classList.toggle('s-fixed', pc); if (!pc) return;
          // 줄마다 '바꾸기 -> 재기'를 번갈아 하면 브라우저가 줄 수만큼 화면을 다시 계산함 -> 모두 바꾼 뒤 한꺼번에 재고 한꺼번에 되돌림(2026-12-08, 같은 결과)
          var bw = 0, pns = [], l2s = [];
          tb.querySelectorAll('tbody tr').forEach(function (r) { var pn = r.querySelector('.s-pn'); if (pn) { pns.push(pn); l2s.push(r.querySelector('.s-l2')); } });
          pns.forEach(function (pn) { pn.style.whiteSpace = 'nowrap'; });
          pns.forEach(function (pn, i) {
            bw = Math.max(bw, pn.getBoundingClientRect().width);
            var l2 = l2s[i], t = 0; if (l2) [].slice.call(l2.children).forEach(function (c) { t += c.getBoundingClientRect().width + 8; }); bw = Math.max(bw, t - 8);
          });
          pns.forEach(function (pn) { pn.style.whiteSpace = ''; });
          var W = tb.parentNode.getBoundingClientRect().width, nameW = Math.round(Math.min(bw, 420) + 24 + 48);
          var ship = !!tb.querySelector('th.s-shipc'), FIX = [100, ship ? 92 : 0, 96, 64, 84], fixW = FIX.reduce(function (a, b) { return a + b; }, 0);   // 구분 · 발송 · 수량 · 장바구니 · MSDS
          nameW = Math.max(200, Math.min(nameW, W - fixW - 4 * 80));   // 화면이 좁으면 제품명 칸을 줄여(두 줄) 표가 넘치지 않게
          var each = Math.floor((W - nameW - fixW) / 4);
          var cg = document.createElement('colgroup');
          [FIX[0], nameW, each, each, each, each].concat(ship ? [FIX[1]] : [], [FIX[2], FIX[3], FIX[4]]).forEach(function (w) { var c = document.createElement('col'); c.style.width = w + 'px'; cg.appendChild(c); });
          tb.insertBefore(cg, tb.firstChild);
        });
      }
      var rsz, lastW = 0, relayout = function () { clearTimeout(rsz); rsz = setTimeout(layout, 120); };
      window.addEventListener('resize', relayout);
      var DRAWN = false; window.addEventListener('sian-cart', function () { if (DRAWN) draw(); });   // 장바구니가 바뀌면 '담김' 표시 다시
      // 첫 그리기 때 CSS가 늦게 들어오면 폭을 잘못 잼 -> 목록 영역 폭이 바뀔 때마다 다시 계산
      if (window.ResizeObserver) new ResizeObserver(function (e) { var w = Math.round(e[0].contentRect.width); if (w !== lastW) { lastW = w; relayout(); } }).observe(box);
      function draw() {
        DRAWN = true;
        var isList = /list\.html/.test(location.pathname), label = isList ? document.title.split(' - ')[0] : (Q || '전체 상품');
        var h = '';   // 결과 줄은 검색필터 제목 줄로 합침(사용자 지시 2026-12-07)
        var rh = '<span class="s-rh">「<b>' + esc(label) + '</b>」 ' + (isList ? '상품' : '통합검색 결과') + ' <b>' + hits.length.toLocaleString() + '</b>건</span>';
        if (PCTNEAR) rh += '<span class="s-pnear">· 함유량 ' + PCTQ.map(function (q) { return q.v + '%'; }).join(' ') + '인 상품이 없어 ' + PCTQ.map(function (q) { return (q.v - 5) + '~' + (q.v + 5) + '%'; }).join(' ') + '를 가까운 순으로 보여 줍니다</span>';
        h += '<div class="s-flt"><div class="s-ft"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/></svg>검색필터 ' + rh + '<small>· 검색 결과 내 재검색</small></div>';
        G.forEach(function (g) {
          var cnt = {}; filt(g[0]).forEach(function (it) { g[2](it).forEach(function (v) { if (v) cnt[v] = (cnt[v] || 0) + 1; }); });
          var vals = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
          if (!vals.length && g[0] === 'ship' && SEL.ship && SEL.ship.size) { vals = ['오늘발송']; cnt['오늘발송'] = 0; }
          if (!vals.length) return;
          if (g[0] === 'origin') vals = ['국내시약', '해외시약'].filter(function (v) { return cnt[v]; });
          var on = function (v) { return SEL[g[0]] && SEL[g[0]].has(v) ? ' on' : ''; };
          var chip = g[0] === 'sub' ? function (v) { var L = SUBL[v] || {}; return '<button class="s-chip s-sub' + on(v) + '" data-g="sub" data-v="' + esc(v) + '"><span><b>' + hl(L.kr || L.en || v) + '</b><small>' + cnt[v] + '</small></span>' + (CASQ.length ? '<em><mark class="s-hl">' + esc(CASQ.join(' ')) + '</mark></em>' : L.kr && L.en ? '<em>' + hl(L.en) + '</em>' : '') + '</button>'; }
            : g[0] === 'origin' ? function (v) { return '<button class="s-chip s-org' + on(v) + '" data-g="origin" data-v="' + v + '">' + v + '<small>' + cnt[v] + '</small></button>'; }
            : function (v) { return '<button class="s-chip' + on(v) + '" data-g="' + g[0] + '" data-v="' + esc(v) + '">' + esc(v) + '<small>' + cnt[v] + '</small></button>'; };
          if (g[0] === 'maker' && !MKMORE && !(SEL.maker && SEL.maker.size)) return;
          // 제조사 더보기: 다른 줄과 같은 모양·자리(사용자 지시 2026-12-07), N = 지금 결과의 제조사 수
          var mkN = {}; if (g[0] === 'origin') filt('maker').forEach(function (it) { if (it.maker) mkN[it.maker] = 1; });
          var more = g[0] === 'origin' ? '<button type="button" class="s-more s-rmore" data-more="1">' + (MKMORE || (SEL.maker && SEL.maker.size) ? '접기 ▴' : '더보기 ▾ (' + Object.keys(mkN).length.toLocaleString() + ')') + '</button>' : '';
          var clip = ['sub', 'content', 'packing', 'grade'].indexOf(g[0]) >= 0;
          h += '<div class="s-fr' + (g[0] === 'maker' ? ' s-fr2' : '') + (g[0] === 'sub' && OPEN.sub ? ' s-frscroll' : '') + '"' + (clip ? ' data-row="' + g[0] + '"' : '') + '><span>' + g[1] + '</span><div class="s-chips">' + vals.map(chip).join('') + '</div>' + more + (clip ? '<button type="button" class="s-more s-rmore" data-open="' + g[0] + '" hidden></button>' : '') + '</div>';
        });
        h += '</div>';
        var bad = function (x) { return (!x.price || !x.ok || x.stock === '재고없음' || x.stock === '재고납기문의') ? 1 : 0; };   // 재고없음·가격문의·재고납기문의는 맨 뒤(사용자 지시 2026-11-27, 2026-12-11부터 물질 묶음과 상관없이 목록 전체의 뒤, 머리 정렬 때도)
        // 정렬(사용자 결정 2026-11-29, 2026-12-11 바꿈): 0 재고없음·가격문의·재고납기문의는 목록 전체의 맨 뒤 1 검색물질(필터 칩 순 = 상품 수 많은 순) 2 (예전: 같은 물질 안에서만 뒤)
        // 3 공급사 삼전 > 덕산 > 대정 4 함유량 내림차순(없으면 뒤) 5 포장: 500g · 500mL · 1kg · 1L 먼저, 나머지는 숫자 내림차순(2026-11-29)
        var subN = {}; hits.forEach(function (x) { subN[x.subKey] = (subN[x.subKey] || 0) + 1; });
        var subR = Object.keys(subN).sort(function (a, b) { return subN[b] - subN[a] || (a < b ? -1 : 1); }), subI = {}; subR.forEach(function (k, i) { subI[k] = i; });
        var sup = function (x) { return /^SJ_/.test(x.pk) ? 0 : /^DSP_/.test(x.pk) ? 1 : /^DJ_/.test(x.pk) ? 2 : 3; };
        var cnt = function (x) { var m = String(x.content || '').match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : -1; };
        // 포장 정렬(사용자 결정 2026-12-05, 포장이 함유량보다 먼저): 단위 묶음 ① 무게 mg·g·kg ② 부피 mL·L ③ gal ④ 그 밖(3.8L*4ea 같은 묶음 포장·ea 등), 묶음 안은 실제 양 오름차순, ④는 글자 순
        var PKU = { mg: [0, 0.001], g: [0, 1], kg: [0, 1000], ml: [1, 1], l: [1, 1000], gal: [2, 1] };
        var pkp = function (x) { var m = String(x.packing || '').toLowerCase().replace(/\s/g, '').match(/^(\d+(?:\.\d+)?)(mg|g|kg|ml|l|gal)$/); return m ? [PKU[m[2]][0], parseFloat(m[1]) * PKU[m[2]][1]] : [3, 0]; };
        var tod = function (x) { var t = shipTag(x) && shipTxt(x.pk); return t && t[1] ? 0 : 1; };   // 오늘발송 먼저(사용자 지시 2026-12-07)
        var list = filt(null).sort(function (a, b) {
          return bad(a) - bad(b) || (PCTNEAR ? pctDist(a) - pctDist(b) : 0) || tod(a) - tod(b) || (subI[a.subKey] - subI[b.subKey]) || sup(a) - sup(b) || pkp(a)[0] - pkp(b)[0] || pkp(a)[1] - pkp(b)[1] ||
            String(a.packing).localeCompare(String(b.packing)) || cnt(b) - cnt(a) || a.pk.localeCompare(b.pk);
        });
        if (SORT.k) {   // 머리 정렬: 값 없는 상품(함유량 표기 없음·가격문의)은 방향과 상관없이 맨 뒤, 같으면 기본 순서
          var dflt = {}; list.forEach(function (x, i) { dflt[x.pk] = i; });
          var key = { name: function (x) { return [0, String(cleanTitle(x.name, x.content, x.packing) || x.name || '')]; }, cnt: function (x) { var c = cnt(x); return c < 0 ? [1, 0] : [0, c]; },
            pk: function (x) { var q = pkp(x); return [0, q[0] * 1e12 + q[1], q[0] === 3 ? String(x.packing || '') : '']; }, price: function (x) { return x.price ? [0, +x.price] : [1, 0]; } }[SORT.k];
          var cmp = function (u, v) { return typeof u === 'string' ? u.localeCompare(v, 'ko') : u - v; };
          list.sort(function (a, b) { var p = key(a), q = key(b); return bad(a) - bad(b) || (p[0] - q[0]) || SORT.d * cmp(p[1], q[1]) || (p[2] !== undefined ? SORT.d * cmp(p[2], q[2]) : 0) || dflt[a.pk] - dflt[b.pk]; });
        }
        h += table('own', '국산시약', list.filter(function (x) { return x.own; })) + table('imp', '수입시약', list.filter(function (x) { return !x.own; }));
        box.firstChild.innerHTML = h;
        layout();   // layout()이 collapse()도 함(예전엔 여기서 한 번 더 불러 두 번 쟀음, 2026-12-08)
        var mb = box.querySelector('[data-more]'); if (mb) mb.onclick = function () { MKMORE = !(MKMORE || (SEL.maker && SEL.maker.size)); if (!MKMORE && SEL.maker) SEL.maker.clear(); draw(); };
        box.querySelectorAll('.s-chip').forEach(function (b) { b.onclick = function () { var g = b.dataset.g, v = b.dataset.v; SEL[g] = SEL[g] || new Set(); SEL[g].has(v) ? SEL[g].delete(v) : SEL[g].add(v); PAGE = { own: 1, imp: 1 }; draw(); }; });
        box.querySelectorAll('[data-sort]').forEach(function (b) { b.onclick = function () { var k = b.dataset.sort;
          if (SORT.k !== k) SORT = { k: k, d: 1 }; else if (SORT.d > 0) SORT.d = -1; else SORT = { k: '', d: 1 }; PAGE = { own: 1, imp: 1 }; draw(); }; });
        box.querySelectorAll('.s-pg button').forEach(function (b) { b.onclick = function () { var low = !!b.closest('.s-pgb'), k = b.dataset.k; PAGE[k] = +b.dataset.p; draw();
          if (low) { var c = box.querySelector('.s-pg button[data-k="' + k + '"]'); c = c && c.closest('.s-card'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }; });
        box.querySelectorAll('[data-ask]').forEach(function (b) { b.onclick = function () {
          var it = items.filter(function (x) { return x.pk === b.dataset.ask; })[0]; if (it) S.ask('재고납기문의', it); }; });
        box.querySelectorAll('.s-qty').forEach(function (w) { var n = w.querySelector('input');
          w.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { n.value = Math.min(999, Math.max(1, (parseInt(n.value, 10) || 1) + +b.dataset.q)); }; });
          n.onchange = function () { n.value = Math.min(999, Math.max(1, parseInt(n.value, 10) || 1)); }; });
        box.querySelectorAll('[data-add]').forEach(function (b) { b.onclick = function () {
          var it = items.filter(function (x) { return x.pk === b.dataset.add; })[0]; var ih = b.innerHTML; b.disabled = true; b.textContent = '…';
          S.addCart([{ no: it.no, variant: it.variant, name: it.name, price: it.price, qty: Math.max(1, parseInt((b.closest('tr').querySelector('[data-qty]') || {}).value, 10) || 1) }]).then(function () { b.disabled = false; b.innerHTML = ih; });
        }; });
      }
      draw();
    }).catch(function (e) { console.error('sian search', e); document.documentElement.classList.remove('sian-home'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
