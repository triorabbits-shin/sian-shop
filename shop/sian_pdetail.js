/* 상품 상세 위쪽 (작업 스킨, 스크립트 태그 PRODUCT_DETAIL), 2026-11-24.
   월드시약 배치를 따름: 왼쪽 = 메이커 배너 + 제목 + MSDS·문의 단추 + 정보 칸, 오른쪽 = 같은 시약의 다른 포장(여러 개면 목록) 또는 구매 상자(하나면).
   카페24 원래 사진·정보·구매 영역(.detailArea)은 숨기고, 수량(#quantity)·장바구니(#actionCart)·바로구매(#actionBuy)는 원래 것을 눌러 씀.
   아래 본문(유해물질 띠·물성·판정·MSDS·공공데이터·등급)은 상세설명의 sian_detail.js가 그림 */
(function () {
  if (window.SIAN_PDETAIL) return; window.SIAN_PDETAIL = 1;
  /* PC(1024px 이상): 오른쪽 구매 상자를 페이지 오른쪽 세로 띠로 옮겨 스크롤해도 보이게(sticky), 아래 탭·상세정보는 왼쪽 칸 폭으로(사용자 지시 2026-11-28).
     모바일은 그대로 위아래로 쌓음 */
  function rail(box) {
    var C = document.getElementById('contents'), side = box.querySelector('.s-side'), sec = box.parentNode;
    if (!C || !side || !sec) return;
    var mq = window.matchMedia('(min-width: 1024px)'), ph = document.createElement('div'), R = document.createElement('div');
    ph.className = 's-side-ph'; R.id = 'sian-rail';
    while (sec.parentNode && sec.parentNode !== C) sec = sec.parentNode;
    var after = function () { var a = [], e = sec.nextElementSibling; for (; e; e = e.nextElementSibling) if (e !== R) a.push(e); return a; };
    var on = function () {
      if (side.parentNode === R) return;
      side.parentNode.insertBefore(ph, side); R.appendChild(side); C.appendChild(R); C.classList.add('sian-rail-on'); document.documentElement.classList.add('sian-rail-on');
      after().forEach(function (e) { e.classList.add('sian-narrow'); });
      R.style.top = '14px';   // 띠를 머리글 바로 아래부터 둬야 화면이 낮아도 맨 위에서부터 아래에 붙음(2026-12-12)
    };
    var off = function () {
      if (side.parentNode !== R) return;
      ph.parentNode.insertBefore(side, ph); ph.remove(); R.remove(); C.classList.remove('sian-rail-on'); document.documentElement.classList.remove('sian-rail-on');
      after().forEach(function (e) { e.classList.remove('sian-narrow'); });
    };
    var set = function () { if (mq.matches) on(); else off(); };
    set();
    if (mq.addEventListener) mq.addEventListener('change', set); else mq.addListener(set);
  }
  function crc32(str) {
    var t = window.__crcT; if (!t) { t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } window.__crcT = t; }
    var b = new TextEncoder().encode(str), x = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) x = t[(x ^ b[i]) & 0xFF] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function run() {
    var S = window.SIAN, holder = document.getElementById('sian-detail');
    if (!S || !holder) return setTimeout(run, 80);
    var esc = S.esc, P = S.P, pk = holder.dataset.pk;
    var area = document.querySelector('.detailArea');
    if (!area) return;
    fetch(S.B + 'shop/family/index.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (IX) {
      var key = IX.key[pk]; if (!key) return;
      return fetch(S.B + 'shop/family/' + String(crc32(key) % IX.n).padStart(2, '0') + '.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (F) {
        var fam = F[key] || [], me = fam.filter(function (x) { return x.pk === pk; })[0]; if (!me) return;
        var has = function (x, f) { return (x.cls || '').indexOf(f) >= 0; };
        var BAN = has(me, 'BAN'), HAL = has(me, 'HAL'), STRICT = BAN;   // 2026-12-10 사용자 지시: 유해·환각물질도 여러 포장 담기, 확인은 결제할 때
        // 구매 조건 안내 (2026-11-25, 화학물질관리법 제28조의2·제29조의2, 청소년 보호법 제28조)
        var cond = [];
        if (BAN) cond.push('<div class="s-cond hz"><b>판매하지 않는 물질</b>금지물질로 판정되어 판매하지 않습니다(화학물질관리법 제18조제1항).</div>');
        if (me.hz === 'Y') cond.push('<div class="s-cond hz"><b>유해화학물질</b>사업자만 구매할 수 있습니다(개인 구매 불가). 주문할 때 구매담당자가 휴대폰 본인인증(성인)을 하고, 사업자등록증(고유번호증)은 주문할 때 또는 주문완료 후 제출합니다. 등록증 확인이 끝나야 출고됩니다.</div>');
        if (HAL) cond.push('<div class="s-cond hal"><b>19세 미만 구매 불가</b>환각물질(청소년유해약물)이라 19세 미만에게는 판매하지 않습니다. 사업자만 구매할 수 있으며, 구매담당자 본인인증(성인)과 사업자등록증을 제시합니다(청소년 보호법 제28조).</div>');
        if (has(me, 'LIM') || me.lim) cond.push('<div class="s-cond lim"><b>' + (has(me, 'LIM') ? '용도제한' : '확인 필요') + '</b>' + esc(me.lim) + (has(me, 'LIM') ? ' 이 용도로는 취급할 수 없습니다(화학물질관리법 제29조의2제1항제4호).' : '') + '</div>');
        if (!cond.length) cond.push('<div class="s-cond"><b>구매 조건 안내</b>시험용·연구용·검사용으로만 판매합니다. 주문할 때 주문 목적을 선택합니다.</div>');
        else cond = ['<div class="s-cgrp"><div class="s-cgh"><b>판매자 고지</b>' + (me.hz === 'Y' || has(me, 'LIM') || has(me, 'PER') ? '<span>(화학물질관리법 제29조의2제1항) ① 시험용·연구용·검사용 시약은 해당 용도로만 사용 ② 취급 시 유해화학물질 취급기준 준수 ③ 이 상품은 유해화학물질등에 해당' + (has(me, 'LIM') ? ' ④ 아래 용도제한 용도로 취급 금지' : '') + '</span>' : '') + '</div>' + cond.join('') + '</div>'];   // 판매자 고지가 맨 위 제목, 그 안에 유해화학물질·19세 미만·용도제한 등을 묶음(사용자 지시 2026-12-12). 제한이 없으면 '구매 조건 안내'만
        var RET = '용기는 약품종류, 사이즈에 따라 이미지와 다르게 배송될 수 있습니다.';
        if (!BAN) cond.push('<div class="s-cond ret"><b>구매 안내</b>' + RET + '</div>');   // 모든 판매 상품. 용기 문구만(사용자 지시 2026-12-14), 반품은 아래 '배송/교환/환불 안내' 탭에 있음
        // '배송/교환/환불 안내' 탭(카페24 공통 글)의 교환·반품 부분을 쇼핑몰에 맞는 쉬운 말로(사용자 지시 2026-12-13, 서면·계약·재화·청약철회 같은 말 뺌. 디지털 콘텐츠·복제 항목은 시약과 무관해 뺌).
        // 시약 상품 화면에서만 바꿔 보이고 카페24 설정은 그대로. 앞의 '교환 및 반품 주소'는 카페24 값 그대로
        document.querySelectorAll('.ec-base-fold .info').forEach(function (g) {
          // 태그 없이 줄바꿈으로만 적은 글(SERVICE INFO)은 줄바꿈 그대로 보임(사용자 지시 2026-12-14)
          if (!g.children.length && /\n/.test(g.textContent.trim())) { g.textContent = g.textContent.trim().replace(/\n\s*\n+/g, '\n'); g.style.whiteSpace = 'pre-line'; }
        });
        document.querySelectorAll('.detail_guide .info').forEach(function (g) {
          var h = [].slice.call(g.children).filter(function (e) { return /반품이\s*가능한\s*경우/.test(e.textContent); })[0]; if (!h) return;
          while (h.nextSibling) g.removeChild(h.nextSibling); g.removeChild(h);
          var li = function (t, L) { return '<strong>' + t + '</strong>' + L.map(function (x) { return '<br>- ' + x; }).join('') + '<br><br>'; };
          g.insertAdjacentHTML('beforeend', li('교환·반품이 가능한 경우', ['배송완료 후 7일 이내에 신청하신 미개봉 상품', '상품이 파손·변질되어 도착했거나 상품 설명·주문 내용과 다른 경우']) +
            li('교환·반품이 불가능한 경우', ['용기를 개봉한 경우', '냉동/냉장 보관 상품 등 변질될 우려가 있는 경우', '직사광선·습기 등 보관 부주의로 변질되거나 오염된 경우', '용기·라벨·포장이 훼손된 경우', '다시 판매하기 어려워진 경우', '고객님 주문에 맞춰 준비하는 상품의 경우']) + '※ 용기는 약품종류, 사이즈에 따라 이미지와 다르게 배송될 수 있습니다.');
        });
        var won = function (n) { return n ? Number(n).toLocaleString('ko-KR') + '원' : ''; };
        var ct = function (x) { return String(x.content || '').replace(/\s+/g, '').toLowerCase().replace(/(\.\d*?)0+(?!\d)/g, '$1').replace(/\.(?!\d)/g, ''); };   // 99.0% = 99%만 같게. 98%·98+%·>98%는 다른 값
        var canBuy = function (x) { return !!(x.no && x.variant && x.price && x.ok && x.stock !== '재고없음' && x.stock !== '재고납기문의'); };
        // 포장 글자 -> [무게 g | 부피 mL, 양]. '5x2mL'는 곱한 값. 못 읽는 것(1pack·1gal·100/box 등)은 null
        var vol = function (t) { var m = String(t || '').toLowerCase().replace(/[\s,]/g, '').match(/^(?:(\d+)[x×*])?(\d+(?:\.\d+)?)(mg|kg|g|ml|l)$/), k = m && { mg: ['g', .001], g: ['g', 1], kg: ['g', 1000], ml: ['mL', 1], l: ['mL', 1000] }[m[3]], v = m && (+m[1] || 1) * m[2] * k[1]; return v ? [k[0], v] : null; };
        var group = fam.filter(function (x) { return x.maker === me.maker && (x.grade || '') === (me.grade || '') && ct(x) === ct(me); });   // CAS·제조사·등급·함유량이 모두 같은 상품(사용자 지시 2026-12-13)
        // 현 상품보다 싼 것만(사용자 지시 2026-12-13): 현 상품 용량으로 환산해 1% 이상 싼 포장. 판매가격 자체가 현 상품보다 낮은 포장은 뺌(사용자 지시 2026-12-14). 같은 값·비싼 것·환산할 수 없는 것(무게와 부피, 못 읽는 용량, 현 상품 가격 없음)은 뺌. 하나도 없으면 비교 없는 구매 상자
        var cheaper = function (x) { var a = vol(me.packing), v = vol(x.packing); return !!(me.price && x.price && x.price >= me.price && a && v && a[0] === v[0] && Math.round((me.price - x.price * a[1] / v[1]) / me.price * 100) >= 1); };
        var sizes = group.filter(function (x) { return x.pk === pk || (canBuy(x) && cheaper(x)); });   // 재고납기문의·재고없음·가격문의 등 당장 살 수 없는 상품은 빼고, 지금 보는 상품은 남김(사용자 지시 2026-12-13)
        var img = S.B + 'shop/img/' + (me.state === '액체' ? 'liquid' : 'solid') + '.svg';
        var stockTxt = function (x) { return !x.price ? '재고납기문의' : (!x.ok || x.stock === '재고없음' ? '재고없음' : (/^\d/.test(x.stock) ? '재고 ' : '') + x.stock); };
        var ASK = me.price && me.stock === '재고납기문의';   // 덕산 Call 재고: 주문 대신 문의(사용자 결정 2026-11-26)
        // 배송안내: 공급사별 '○시 전 주문 시 오늘발송'(사용자 지시 2026-12-12). 재고가 없거나 납기문의면 오늘 발송이 안 되므로 따로, 택배 제한은 앞에 표시
        var shipGuide = function () { var c = ((S.CUT || {})[(me.pk.match(/^(SJ|DJ|DSP)_/) || [])[1]]), m = c % 60, h = Math.floor(c / 60);
          if (me.ship === '택배불가') return me.ship;
          var t = !c || /^재고(없음|납기문의)$/.test(stockTxt(me)) ? '재고·납기 확인 후 발송' : (h < 12 ? '오전 ' : '오후 ') + (h > 12 ? h - 12 : h) + '시' + (m ? ' ' + m + '분' : '') + ' 전 주문\u00a0시\u00a0오늘발송';
          return (me.ship ? me.ship + ' · ' : '') + t; };
        var info = [['자체코드', me.pk], ['CAS No.', me.cas || '-'], ['상품명', (S.cleanTitle && S.cleanTitle(me.name, me.content, me.packing)) || me.name], ['함유량', me.content || '-'], ['포장', me.packing || '-'],
          ['기타', [me.maker, me.grade].filter(Boolean).join(' / ') || '-'], ['재고', stockTxt(me).replace(/^재고 /, '')], ['배송정보', shipGuide(), /오늘발송/.test(shipGuide()) ? '영업일 기준' : '']];   // 순서 사용자 지시 2026-12-12: 자체코드 | CAS No. | 상품명 | 함유량 | 포장 | 기타(제조사 / 등급) | 재고 | 배송안내
        // 맨 위 상자 = 카페24 대표이미지 | 상품명 | 영문명 | #동의어 3개(사용자 지시 2026-12-12, 예전: 병 그림·제조사). 동의어는 상세 자료가 온 뒤 SIAN.propsMove 가 채움
        var og = document.querySelector('meta[property="og:image"]'), pic = og && /\/web\/product\//.test(og.content) ? og.content : '';
        var left = '<div class="s-dl"><div class="s-ban' + (me.hz === 'Y' ? ' hz' : '') + '"><img' + (pic ? ' class="pic"' : '') + ' src="' + esc(pic || img) + '" alt="' + esc(me.name) + '"><div class="s-bt">' +
          (me.hz === 'Y' ? '<div class="s-hzt">⚠ 유해화학물질</div>' : '') + '<h1 class="s-ttl">' + esc(me.name) + '</h1><div class="s-st2">' + esc(me.orig) + '</div><div class="s-tags"></div></div></div>' +
          '<div class="s-info">' + info.map(function (r) { return '<div><small>' + r[0] + '</small><b>' + esc(r[1]) + '</b>' + (r[2] ? '<em>' + esc(r[2]) + '</em>' : '') + '</div>'; }).join('') + '</div>' +
          cond.join('') + '</div>';
        var right, LIST = sizes.length > 1;   // LIST = 아래에 비교할 포장이 있음. 없으면 같은 모양에서 구분선·비교 목록만 뺌(사용자 지시 2026-12-13, 예전엔 다른 모양)
        {
          /* 다른 포장과 가격비교(사용자 선택 시안 3번, 2026-12-13): 위 상자 = 지금 보는 상품, 남색 선 'vs. 가격비교', 아래 상자 = 같은 제조사·등급·함유량의 다른 포장.
             아래는 위 상품 용량으로 환산한 값과 차이(저렴·비쌈). 무게와 부피처럼 단위가 다르거나 용량을 못 읽거나 위 상품 가격이 없으면 환산 줄은 뺌 */
          var mBase = vol(me.packing);
          var cmp = function (x) {
            var v = vol(x.packing); if (!me.price || !x.price || !mBase || !v || v[0] !== mBase[0]) return '';
            var u = Math.round(x.price * mBase[1] / v[1]), d = me.price - u, pc = Math.round(Math.abs(d) / me.price * 100);
            return '<div class="s-cmp' + (d < 0 ? ' up' : '') + '"><span>' + esc(me.packing) + ' 기준 <b>' + won(u) + '</b></span>' + (pc ? '<em>' + pc + '% ' + (d > 0 ? '저렴' : '비쌈') + '</em><i>' + won(Math.abs(d)) + (d > 0 ? ' ↓' : ' ↑') + '</i>' : '<em class="eq">같은 값</em>') + '</div>';
          };
          var line = function (x) {
            var cur = x.pk === pk, can = !STRICT && canBuy(x);
            return '<div class="s-sz' + (cur ? ' on' : '') + '" data-pk="' + esc(x.pk) + '">' + (!STRICT ? '<input type="checkbox" class="s-ck"' + (LIST ? '' : ' tabindex="-1"') + ' aria-label="' + esc(x.packing) + ' 선택" data-pk="' + esc(x.pk) + '"' + (can ? (cur ? ' checked' : '') : ' disabled') + '>' : '<span></span>') +
              '<div class="s-szl"><b>' + esc(x.packing || '-') + '</b><small>' + esc(x.pk) + '</small></div>' +
              (can ? '<div class="s-qty sm"><button type="button" data-d="-1" aria-label="수량 줄이기">−</button><input class="s-rq" value="1" inputmode="numeric" aria-label="수량"><button type="button" data-d="1" aria-label="수량 늘리기">+</button></div>' : '<span></span>') +
              '<div class="s-szm">' + esc(stockTxt(x)) + '</div><div class="s-szr"><b>' + (x.price ? won(x.price) : '문의') + '</b>' +
              (cur ? '' : '<a href="' + P + '/product/detail.html?product_no=' + x.no + '">상품보기</a>') + '</div>' + (cur ? '' : cmp(x)) + '</div>';
          };
          // 비교 목록 순서 = 저렴 % 작은 것부터(사용자 지시 2026-12-14): 용량당 값이 비싼 순과 같음
          right = '<div class="s-side cmp' + (LIST ? '' : ' one') + '"><div class="s-sh">' + (LIST ? '현 상품과 가격비교' : '구매') + ' <small>' + esc([(S.cleanTitle && S.cleanTitle(me.name, me.content, me.packing)) || me.name, me.content].filter(Boolean).join(' · ')) + '</small></div>' +
            '<div class="s-now">' + line(me) + '</div>' + (LIST ? '<div class="s-div"><span>vs. 가격비교</span></div>' +
            '<div class="s-szs">' + sizes.filter(function (x) { return x.pk !== pk; }).sort(function (a, b) { return b.price / vol(b.packing)[1] - a.price / vol(a.packing)[1]; }).map(line).join('') + '</div>' : '') +
            '<div class="s-buy"><div class="s-tot"><span>총 합계금액</span><b id="s-tot"></b></div>' +
            '<div class="s-bb"><button type="button" class="c">장바구니</button><button type="button" class="b">바로구매</button></div>' +
            (LIST && !STRICT && !canBuy(me) ? '<button type="button" class="s-multi">체크한 포장 장바구니에 담기</button>' : '') + '</div></div>';   // 장바구니 단추가 체크한 포장을 담으므로 따로 두지 않음. 지금 상품을 살 수 없어 장바구니 단추가 문의로 바뀔 때만 둠(2026-12-13)
        }
        var box = document.createElement('div'); box.id = 'sian-pd'; box.className = 's-pd';
        box.innerHTML = '<div class="s-crumb"><a href="' + P + '/">홈</a> › ' + (me.own ? '국산시약' : '수입시약') + ' › ' + esc(me.maker) + '</div><div class="s-pdg">' + left + right + '</div>';
        area.parentNode.insertBefore(box, area);
        document.documentElement.classList.add('sian-pd-on'); if (S.propsMove) S.propsMove();
        // 수량 -> 원래 수량 칸, 단추 -> 원래 단추
        var nq = document.getElementById('quantity'), tot = box.querySelector('#s-tot');
        var sideEl = box.querySelector('.s-side');   // PC에서는 rail()이 box 밖으로 옮기므로 미리 잡아 둠
        var by = {}; sizes.forEach(function (x) { by[x.pk] = x; });
        var cap = function (v, mx) { v = Math.max(1, parseInt(v, 10) || 1); if (v > mx) { v = mx; if (S.toast) S.toast('재고 ' + mx + '개까지 주문할 수 있습니다'); } return v; };
        var native = function (v) { if (nq) { nq.value = v; nq.dispatchEvent(new Event('change', { bubbles: true })); } };   // 카페24 원래 수량 칸(바로구매·장바구니 단추가 씀)
        // 가격비교 상자: 줄마다 수량, 합계 = 체크한 포장의 합
        var picks = function () { return [].slice.call(sideEl.querySelectorAll('.s-ck:checked')).map(function (c) { var x = by[c.dataset.pk], i = c.closest('.s-sz').querySelector('.s-rq'); return { pk: x.pk, no: x.no, variant: x.variant, name: x.name, price: x.price, qty: i ? +i.value || 1 : 1 }; }); };
        var mb = box.querySelector('.s-multi');
        var sumUp = function () { var L = picks(), t = L.reduce(function (a, x) { return a + x.price * x.qty; }, 0); tot.textContent = t ? won(t) : me.price ? (STRICT || !LIST ? won(me.price) : '0원') : '가격문의'; };
        var addAll = function (btn) { var L = picks(); if (!L.length) { S.toast('담을 포장을 체크해 주세요'); return; } btn.disabled = true; var end = function () { btn.disabled = false; }; S.addCart(L).then(function (n) { end(); if (n && S.cartDim) S.cartDim(); }, end); };   // 담으면 뒤 화면을 어둡게 하고 장바구니 미리보기를 펼침(사용자 지시 2026-12-14, 예전: 카페24 옆 창)
        {
          box.querySelectorAll('.s-sz').forEach(function (r) {
            var x = by[r.dataset.pk], i = r.querySelector('.s-rq'), c = r.querySelector('.s-ck'); if (c) c.onchange = sumUp; if (!i) return;
            var put = function (v) { i.value = cap(v, S.qmax ? S.qmax(x.stock) : 999); if (x.pk === pk) native(i.value); sumUp(); };
            r.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { if (c && !c.checked && +b.dataset.d > 0) { c.checked = true; put(i.value); return; } put((+i.value || 1) + +b.dataset.d); }; });   // 체크 안 한 줄에서 +를 누르면 먼저 체크(1개)
            i.onchange = function () { if (c) c.checked = true; put(i.value); };
          });
          sumUp(); if (mb) mb.onclick = function () { addAll(mb); };
        }
        var AK = { pk: me.pk, name: me.name, packing: me.packing, cas: me.cas, content: me.content, state: me.state, no: (location.search.match(/product_no=(\d+)/) || location.pathname.match(/\/(\d+)\/category\//) || [])[1] || me.no };   // 문의 글에 이 상품 연결
        box.querySelectorAll('[data-ask]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); S.ask(a.dataset.ask, AK); }; });
        box.querySelectorAll('[data-msave]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); if (S.msdsSave) S.msdsSave(a.dataset.msave, 'MSDS_' + me.pk); }; });
        var off = !me.price || !me.ok || me.stock === '재고없음';
        box.querySelectorAll('.s-bb button').forEach(function (b, i) {
          if (!me.price && !BAN) {   // 가격문의: 첫 단추는 문의 게시판으로, 둘째는 숨김
            if (i) { b.style.display = 'none'; return; }
            b.textContent = '재고납기문의'; b.style.gridColumn = '1 / 3';
            b.onclick = function () { S.ask('재고납기문의', AK); }; return;
          }
          if (ASK && !BAN) {   // 재고납기문의: 장바구니·바로구매 대신 문의 단추 하나
            if (i) { b.style.display = 'none'; return; }
            b.textContent = '재고납기문의'; b.className = 'b'; b.style.gridColumn = '1 / 3';
            b.onclick = function () { S.ask('재고납기문의', AK); }; return;
          }
          if (BAN) { b.disabled = true; b.textContent = i ? '' : '판매하지 않는 물질'; if (i) b.style.display = 'none'; else b.style.gridColumn = '1 / 3'; return; }
          if (off) { b.disabled = true; b.textContent = '재고없음'; return; }
          b.onclick = function () {
            if (b.className === 'c' && picks().length) { addAll(b); return; }
            if (LIST) {   // 바로구매는 지금 보는 상품만
              var L = picks(), only = L.length === 1 && L[0].pk === pk;
              if (!only) { if (b.className === 'c' || !L.length) addAll(b); else S.toast('바로구매는 지금 보는 상품만 됩니다. 여러 포장은 장바구니에 담아 주문해 주세요'); return; }
            }
            var t = document.getElementById(b.className === 'c' ? 'actionCart' : 'actionBuy'); if (t) t.click();
          };
        });
        // 휴대폰 아래 고정 줄의 카페24 CART 단추도 같은 담기(장바구니 미리보기 펼침)로(2026-12-14)
        document.addEventListener('click', function (e) {
          var t = e.target.closest && e.target.closest('.gFixed .actionCart'), c = t && sideEl.querySelector('.s-bb .c'); if (!c || c.disabled || !picks().length || c.textContent !== '장바구니') return;
          e.preventDefault(); e.stopImmediatePropagation(); c.click();
        }, true);
        /* 네이버페이: 카페24 원래 단추(#NaverChk_Button)를 구매 단추 아래로 옮김(사용자 지시 2026-12-13). 지금 보는 상품과 원래 수량 칸 값으로 주문됨. 로그인한 회원에게는 카페24가 단추를 내보내지 않고, 그대로 안 보이는 것이 맞음(사용자 결정 2026-12-13).
           네이버페이는 우리 주문서를 거치지 않아 본인인증·사업자등록증·용도 확인을 받을 수 없으므로 유해화학물질·환각물질·용도제한·금지물질과 지금 살 수 없는 상품에는 안 보임 */
        var NP = document.getElementById('NaverChk_Button');
        if (NP && /CheckoutButton\.apply/.test([].slice.call(document.scripts).map(function (e) { return e.src ? '' : e.textContent; }).join('')) && canBuy(me) && me.hz !== 'Y' && !HAL && !BAN && !has(me, 'LIM') && !me.lim) {
          var npw = document.createElement('div'); npw.className = 's-npay'; npw.appendChild(NP); sideEl.querySelector('.s-buy').appendChild(npw);
          npw.addEventListener('click', function (e) {
            if (!LIST || !e.target.closest('.npay_btn_pay')) return; var L = picks(); if (L.length === 1 && L[0].pk === pk) return;
            e.preventDefault(); e.stopImmediatePropagation(); S.toast('네이버페이는 지금 보는 상품만 됩니다. 여러 포장은 장바구니에 담아 주문해 주세요');
          }, true);
        }
        /* 제목 옆 '오늘발송'(사용자 지시 2026-12-14): 상자에 보이는 포장이 모두 지금 주문하면 오늘 나갈 때만. 수입 제품은 공급사(마감 시각)가 섞일 수 있어 하나라도 마감이 지났으면 안 보임. 1분마다 다시 봄 */
        var td = document.createElement('em'); td.className = 's-today'; td.textContent = '오늘발송'; sideEl.querySelector('.s-sh').appendChild(td);
        var today = function () { var ok = !!S.shipTxt && !BAN && sizes.every(function (x) { var t = canBuy(x) && x.ship !== '택배불가' && S.shipTxt(x.pk); return t && t[1]; }); td.hidden = !ok; };
        today(); setInterval(today, 60000);
        rail(box);
        // PC: 비교 포장은 2개 높이까지만 보이고 나머지는 스크롤(사용자 지시 2026-12-14). 높이는 세 번째 줄 위치로 잼
        var szs = sideEl.querySelector('.s-szs'), two = function () { var t = szs && szs.children[2]; if (t && t.offsetTop) szs.style.setProperty('--two', (t.offsetTop + 1) + 'px'); };
        two(); window.addEventListener('resize', two); if (document.fonts && document.fonts.ready) document.fonts.ready.then(two);
      });
    }).catch(function (e) { console.error('sian pdetail', e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
