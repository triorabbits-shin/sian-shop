/* 장바구니 (작업 스킨, 스크립트 태그 ORDER_BASKET), 2026-11-24.
   2026-12-14 3안(사용자 결정): 유해화학물질 묶음(위) | 일반시약 묶음 + 오른쪽 결제 상자. 카페24 원래 장바구니는 화면에서만 숨기고, 수량·삭제·관심상품·주문은 그 단추·함수를 그대로 부름(서버 동작 같음).
   유해화학물질이 있으면 본인인증(성인) 안내, 비었으면 시약 검색 안내 */
(function () {
  if (window.SIAN_BASKET) return; window.SIAN_BASKET = 1;
  if (location.hash === '#sian-frame') return;   // 장바구니 팝업이 쓰는 숨은 창에서는 꾸미지 않음(2026-12-07)
  function autoOrder() {   // 장바구니 팝업 '주문하기'(#sian-order) -> 카페24 전체상품주문 단추를 눌러 줌(우리 잠금 처리도 그대로 거침)
    if (location.hash !== '#sian-order') return;
    var t = 0, go = function () { var b = document.querySelector('a[onclick*="Basket.orderAll"]'); if (b && window.SIAN_CART_READY) { /* 금지·문의 상품 잠금이 걸린 뒤에 누름 */ history.replaceState(null, '', location.pathname + location.search); setTimeout(function () { window.SIAN_CART_ORDER(true); }, 400); } else if (++t < 40) setTimeout(go, 150); };
    go();
  }
  autoOrder(); window.addEventListener('hashchange', autoOrder);   // 장바구니 화면에서 팝업 '주문하기'를 누르면 새로 열리지 않고 #만 바뀜
  function run() {
    var S = window.SIAN; if (!S) return setTimeout(run, 80);
    var esc = S.esc, P = S.P, c = document.getElementById('contents'); if (!c) return;
    document.documentElement.classList.add('sian-basket');
    var items = [].slice.call(document.querySelectorAll('.xans-order-list .prdBox'));
    var head = document.createElement('div'); head.id = 'sian-cart-head';
    head.innerHTML = '<div class="s-ct"><h1>장바구니</h1><ol class="s-steps2"><li class="on"><b>01</b>장바구니</li><li><b>02</b>주문서 작성</li><li><b>03</b>주문 완료</li></ol></div>';
    c.insertBefore(head, c.firstChild);
    if (!items.length) {
      var e = document.createElement('div'); e.className = 's-cempty';
      e.innerHTML = '<b>장바구니가 비어 있습니다</b><span>필요한 시약을 검색해서 담아 주세요.</span><a href="' + S.search('') + '">시약 검색하기</a>';
      head.appendChild(e); document.documentElement.classList.add('sian-cart-empty'); return;
    }
    var won = function (n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }, num = function (e) { return +String(e && e.textContent || '').replace(/[^\d]/g, '') || 0; };
    var main = document.createElement('div'); main.id = 'sian-cart'; main.innerHTML = '<div class="sc-load">장바구니를 불러오는 중입니다</div>'; c.insertBefore(main, head.nextSibling);
    S.J('shop/cartinfo.json').catch(function (e) { console.error('sian basket', e); return {}; }).then(function (I) {
      var D = window.aBasketProductData || [], off = {}; try { off = JSON.parse(sessionStorage.getItem('sian-off') || '{}'); } catch (e) { }
      var L = items.map(function (b) {
        var a = b.querySelector('a[href*="product_no="], .prdName a'), m = a && (a.getAttribute('href') || '').match(/product_no=(\d+)|\/(\d+)\/category\//), no = m && (m[1] || m[2]), d = no && I[no] || null;
        var ck = b.querySelector('input[id^="basket_chk_id"]'), ix = ck ? +ck.id.replace(/\D+/g, '') : -1, q = b.querySelector('input[id^="quantity_id"]'), cls = d && d.cls || '', qty = q ? parseInt(q.defaultValue, 10) || 1 : 1;
        var sum = num(b.querySelector('.sumPrice strong') || b.querySelector('.price strong')), im = b.querySelector('.thumbnail img'), B = D[ix] || {};
        var opt = [].slice.call(b.querySelectorAll('.optionGroup li .name')).map(function (e) { var k = e.cloneNode(true); k.querySelectorAll('.displaynone').forEach(function (x) { x.remove(); }); k.querySelectorAll('a[href="#none"]').forEach(function (x) { x.remove(); }); return k.innerHTML.trim(); }).filter(Boolean).join('<br>');
        var has = function (k) { return cls.indexOf(k) >= 0; };
        return { b: b, ix: ix, ck: ck, q: q, qty: qty, sum: sum, d: d, href: a ? a.getAttribute('href') : '#', name: ((b.querySelector('.prdName a') || b.querySelector('.prdName') || {}).textContent || '').replace(/\s+/g, ' ').trim(), img: im && /\.(jpe?g|png|gif|webp)/i.test(im.src) ? im.src : '', opt: opt, id: String(B.basket_prd_no || no),
          ban: has('BAN'), hal: has('HAL'), lim: has('LIM'), ask: !!d && d.stock === '재고납기문의', hz: !!d && (d.hz === 'Y' || has('HAL') || has('BAN')), max: d && S.qmax ? S.qmax(d.stock) : 999, unit: B.product_sale_price || Math.round(sum / qty) };
      });
      L.forEach(function (x) { x.on = !off[x.id] && !x.ban && !x.ask; });

      // 수량: 재고 한도(사용자 지시 2026-12-11, SIAN.qmax: 50+ 무제한, 10- = 9, 숫자 = 그 수) 안에서 바꾸고 잠시 뒤 카페24에 저장(화면이 새로 열림)
      var tm = 0, dirty = false, busy = false;
      function save() { clearTimeout(tm); if (!dirty || busy) return; busy = true; main.classList.add('busy'); Basket.modifyQuantity(); setTimeout(function () { busy = false; main.classList.remove('busy'); }, 8000); }
      function setQ(x, n, box) {
        n = parseInt(n, 10) || 1; if (n < 1) n = 1; if (n > x.max) { n = x.max; S.toast('재고 ' + x.max + '개까지 주문할 수 있습니다'); }
        box.value = n; x.q.value = n; dirty = L.some(function (y) { return y.q && +y.q.value !== y.qty; }); clearTimeout(tm); if (dirty) tm = setTimeout(save, 900);
      }
      var over = L.filter(function (x) { return x.q && x.qty > x.max; });
      if (over.length && !sessionStorage.getItem('sian-qfix')) {   // 이미 재고보다 많이 담긴 상품은 재고 수로 줄여 저장(한 번만)
        sessionStorage.setItem('sian-qfix', '1'); over.forEach(function (x) { x.q.value = x.max; }); S.toast('재고보다 많이 담긴 상품의 수량을 재고 수로 줄였습니다'); setTimeout(function () { Basket.modifyQuantity(); }, 300);
      } else sessionStorage.removeItem('sian-qfix');

      function row(x, i) {
        var d = x.d || {}, out = d.stock === '재고없음', T = [];
        if (x.ban) T.push('<span class="s-tag hz">판매불가</span>'); if (x.hal) T.push('<span class="s-tag hal">19세 이상</span>'); if (x.lim) T.push('<span class="s-tag lim">용도제한</span>');
        var M = [d.maker, d.pk, d.cas && 'CAS ' + d.cas, d.grade !== '-' && d.grade].filter(Boolean).map(esc);
        if (d.stock) M.push('<span class="' + (out || x.ask ? 'st0' : '') + '">' + (x.ask ? '' : '재고 ') + esc(d.stock) + '</span>'); if (d.murl) M.push('<a href="' + esc(d.murl) + '" target="_blank">MSDS</a>'); if (x.opt) M.push(x.opt);
        M.push('<button type="button" class="sc-w" data-a="wish">관심상품</button>');
        return '<li class="sc-i" data-i="' + i + '"><input type="checkbox" class="sc-ck" aria-label="선택"' + (x.on ? ' checked' : '') + '><a class="sc-im" href="' + esc(x.href) + '">' + (x.img ? '<img src="' + esc(x.img) + '" alt="">' : '') + '</a>' +
          '<div class="sc-n">' + (T.length ? '<p class="sc-t">' + T.join('') + '</p>' : '') + '<a class="sc-nm" href="' + esc(x.href) + '">' + esc(x.name) + '</a>' + '<p class="sc-m">' + M.join(' | ') + '</p>' +
          (x.lim && d.lim ? '<p class="sc-m sc-lim"><b>용도제한</b> ' + esc(d.lim) + '</p>' : '') + '</div>' +
          '<span class="sc-q"><button type="button" data-q="-1" aria-label="수량 빼기">−</button><input type="text" inputmode="numeric" value="' + x.qty + '" aria-label="수량"><button type="button" data-q="1" aria-label="수량 더하기">+</button></span>' +
          '<div class="sc-p"><b>' + (x.sum ? won(x.sum) : '가격문의') + '</b>' + (x.qty > 1 && x.sum ? '<small>개당 ' + won(x.unit) + '</small>' : '') + '</div>' +
          '<div class="sc-a"><button type="button" data-a="del" title="삭제" aria-label="삭제">×</button></div></li>';
      }
      function group(k, t, note) {
        var G = L.map(function (x, i) { return [x, i]; }).filter(function (y) { return (y[0].d ? (y[0].hz ? 'hz' : 'ok') : 'etc') === k; }); if (!G.length) return '';
        return '<section class="sc-g ' + k + '" data-g="' + k + '"><h2><label><input type="checkbox" class="sc-gk">' + t + ' ' + G.length + '</label><span>소계 <b>' + won(G.reduce(function (s, y) { return s + y[0].sum; }, 0)) + '</b></span></h2>' + (note ? '<p class="sc-gn">' + note + '</p>' : '') + '<ul>' + G.map(function (y) { return row(y[0], y[1]); }).join('') + '</ul></section>';
      }
      var prod = num(document.querySelector('.total_product_price_display_front')), ship = num(document.querySelector('.total_delv_price_front')), pay = num(document.querySelector('.total_order_price_front')) || prod + ship, dc = prod + ship - pay;
      var sup = {}; L.forEach(function (x) { var m = x.d && /^(SJ|DJ|DSP)_/.exec(x.d.pk); sup[m ? m[1] : '?'] = 1; }); var ns = sup['?'] ? 0 : Object.keys(sup).length, cnt = L.reduce(function (s, x) { return s + x.qty; }, 0);
      // 위쪽 안내(사용자 지시 2026-12-14): 담긴 상품에 맞는 줄만. 빨강 = 주문 전에 꼭 볼 것, 파랑 = 결제·서류·배송
      var N = function (f) { return L.filter(f).length; }, nBan = N(function (x) { return x.ban; }), nAsk = N(function (x) { return x.ask; }), nHz = N(function (x) { return x.hz && !x.ban; }), nHal = N(function (x) { return x.hal; }), nLim = N(function (x) { return x.lim; }), nEtc = N(function (x) { return !x.d; }), R = [], B = [];
      if (nBan) R.push(['판매불가 ' + nBan + '개', '금지물질(화학물질관리법 제18조제1항)은 주문할 수 없습니다. 선택을 풀거나 삭제하고 주문해 주세요.']);
      if (nAsk) R.push(['재고납기문의 ' + nAsk + '개', '공급사 재고와 납기를 확인해야 해서 바로 주문할 수 없습니다. 상품 화면에서 문의하고, 나머지 상품을 먼저 주문해 주세요.']);
      if (nHz) R.push(['유해화학물질 ' + nHz + '개', '<b>사업자만 구매할 수 있습니다(개인 구매 불가).</b> 주문서에서 구매담당자 휴대폰 본인인증(성인)을 하고, 사업자등록증(고유번호증)은 주문할 때 또는 주문완료 후 제출해 주세요. 등록증 확인이 끝나야 출고됩니다.' + (nHz < L.length ? ' 일반시약만 골라 먼저 주문할 수도 있습니다.' : '')]);
      if (nHal) R.push(['19세 이상 ' + nHal + '개', '환각물질(청소년유해약물)은 19세 미만에게 판매하지 않습니다(청소년 보호법 제28조).']);
      if (nLim) R.push(['용도제한 ' + nLim + '개', '상품 아래에 적힌 용도로는 취급할 수 없습니다. 주문서에서 한 번 더 확인합니다.']);
      if (!R.length && !nEtc) B.push(['주문', '일반시약만 담겨 있어 비회원도 주문할 수 있습니다. 주문서에서 주문 목적(시험용, 연구용, 검사용)을 선택해 주세요.']);
      B.push(['결제', '연구비카드와 법인카드는 주문서에서 <b>신용카드</b>로 결제합니다(할부 불가). 기관명, 과제번호, 필요한 서류는 주문서의 <b>구매 정보</b>에 적어 주세요.']);
      B.push(['서류', '견적서는 이 화면의 <b>견적서 PDF 받기</b>에서, 거래명세서는 주문 후 주문내역에서 받습니다.']);
      B.push(['재고 | 배송', (ns > 1 ? '배송비는 공급사마다 따로 붙습니다(지금 공급사 ' + ns + '곳). ' : '') + '재고와 가격은 공급사 사정으로 바뀔 수 있어 주문서에서 최종 금액을 확인합니다. 택배불가 상품은 따로 안내해 드립니다.']);
      var box = function (k, X) { return X.length ? '<dl class="sc-if ' + k + '">' + X.map(function (y) { return '<div><dt>' + y[0] + '</dt><dd>' + y[1] + '</dd></div>'; }).join('') + '</dl>' : ''; };
      var info = document.createElement('div'); info.innerHTML = box('r', R) + box('b', B); head.appendChild(info);
      main.innerHTML = '<div class="sc-l"><div class="sc-bar"><label><input type="checkbox" id="sc-all">전체선택 <span id="sc-cnt"></span></label><button type="button" data-a="dels">선택삭제</button></div>' +
        group('hz', '유해화학물질') +
        group('ok', '일반시약') + group('etc', '기타 상품') + '</div>' +
        '<aside class="sc-s"><h2>결제 예정 금액</h2><div class="sc-b"><div class="sc-r">상품금액 (' + L.length + '종 ' + cnt + '개)<b>' + won(prod) + '</b></div><div class="sc-r">배송비' + (ns ? ' (공급사 ' + ns + '곳)' : '') + '<b>' + won(ship) + '</b></div>' + (dc > 0 ? '<div class="sc-r">할인<b>-' + won(dc) + '</b></div>' : '') +
        '<div class="sc-tt">합계<b>' + won(pay) + '</b></div><p class="sc-sel" hidden></p><button type="button" class="sc-o" data-a="all">전체 주문하기</button><button type="button" class="sc-o w" data-a="sel">선택한 상품만 주문</button><a class="sc-est" href="#none" data-a="est">견적서 PDF 받기</a><div class="sc-np" hidden></div></div></aside>';

      // 네이버페이(카페24 원래 단추)는 우리 주문서를 거치지 않아 본인인증·사업자 확인을 받을 수 없음 -> 유해·19세·용도제한·문의 상품이 하나라도 있으면 안 보임(상품 상세와 같은 기준)
      var NP = document.getElementById('NaverChk_Button'), npb = main.querySelector('.sc-np');
      if (NP && !L.some(function (x) { return x.hz || x.lim || x.ask || (x.d && x.d.lim); })) {
        npb.appendChild(NP); var npShow = function () { npb.hidden = !NP.children.length; }; npShow(); if (window.MutationObserver) new MutationObserver(npShow).observe(NP, { childList: true });
      }

      function sync() {   // 우리 선택칸 -> 카페24 선택칸(선택주문·선택삭제·네이버페이가 이 칸을 읽음)
        var n = 0, s = 0, o = {}; L.forEach(function (x, i) { if (x.ck) x.ck.checked = x.on; if (x.on) { n++; s += x.sum; } else o[x.id] = 1; main.querySelector('.sc-i[data-i="' + i + '"] .sc-ck').checked = x.on; });
        try { sessionStorage.setItem('sian-off', JSON.stringify(o)); } catch (e) { }
        var A = main.querySelector('#sc-all'); A.checked = n === L.length; A.indeterminate = n > 0 && n < L.length; main.querySelector('#sc-cnt').textContent = n + ' / ' + L.length;
        main.querySelectorAll('.sc-g').forEach(function (g) { var k = [].slice.call(g.querySelectorAll('.sc-ck')), m = k.filter(function (e) { return e.checked; }).length, h = g.querySelector('.sc-gk'); h.checked = m === k.length; h.indeterminate = m > 0 && m < k.length; });
        var t = main.querySelector('.sc-sel'); t.hidden = n === L.length; t.innerHTML = n ? '선택한 상품 ' + n + '종 <b>' + won(s) + '</b><br>배송비는 주문서에서 계산됩니다' : '선택한 상품이 없습니다';
        main.querySelector('[data-a="sel"]').disabled = !n;
      }
      function order(all) {
        var X = all ? L : L.filter(function (x) { return x.on; }); if (!X.length) { S.toast('주문할 상품을 선택해 주세요'); return; }
        if (X.some(function (x) { return x.ban; })) { S.toast('판매하지 않는 물질이 있습니다. 삭제하거나 선택을 풀고 주문해 주세요'); return; }
        if (X.some(function (x) { return x.ask; })) { S.toast('재고납기문의 상품이 있습니다. 선택을 풀고 주문해 주세요'); return; }
        if (dirty || busy) { S.toast('수량을 저장하고 있습니다. 잠시 뒤 다시 눌러 주세요'); save(); return; }
        if (all) { var b = document.querySelector('a[onclick*="Basket.orderAll"]'); Basket.orderAll(b); } else Basket.orderSelectBasket(document.querySelector('a[onclick*="Basket.orderSelectBasket"]'));
      }
      window.SIAN_CART_ORDER = order;
      main.addEventListener('change', function (e) {
        var t = e.target, li = t.closest('.sc-i'), x = li && L[+li.dataset.i];
        if (t.id === 'sc-all') { L.forEach(function (y) { y.on = t.checked; }); sync(); }
        else if (t.classList.contains('sc-gk')) { t.closest('.sc-g').querySelectorAll('.sc-i').forEach(function (r) { L[+r.dataset.i].on = t.checked; }); sync(); }
        else if (t.classList.contains('sc-ck')) { x.on = t.checked; sync(); }
        else if (x) setQ(x, t.value, t);
      });
      main.addEventListener('click', function (e) {
        var t = e.target.closest('[data-q],[data-a]'); if (!t) return; var li = t.closest('.sc-i'), x = li && L[+li.dataset.i];
        if (t.dataset.q) { if (busy) return; var bx = li.querySelector('.sc-q input'); setQ(x, (+bx.value || 1) + +t.dataset.q, bx); return; }
        var a = t.dataset.a; e.preventDefault();
        if (a === 'del') Basket.deleteBasketItem(x.ix);
        else if (a === 'wish') BasketNew.moveWish(x.ix);
        else if (a === 'dels') { if (L.some(function (y) { return y.on; })) Basket.deleteBasket(); else S.toast('삭제할 상품을 선택해 주세요'); }
        else if (a === 'all') order(true); else if (a === 'sel') order(false); else if (a === 'est') est();
      });
      sync(); window.SIAN_CART_READY = 1;
    });
    // 연구비·법인카드 결제 안내 + 견적서 (2026-11-25, 2026-12-12 PDF)
    function est() {   // 견적서 PDF(sian_docs.js, 2026-12-12). 거래명세서는 주문내역에서만
      Promise.all([S.docsLoad(), S.J('shop/cartinfo.json').catch(function () { return {}; })]).then(function (a) {
        var X = a[0], rows = items.map(function (b) {
          // 카페24 장바구니의 금액(.sumPrice)은 이미 수량을 곱한 줄 합계. 수량은 '변경'을 누르기 전 값(서버 값)을 씀
          var i = b.querySelector('input[id^="quantity"]'), q = +((i && i.defaultValue) || 1), t = X.num((b.querySelector('.sumPrice strong') || b.querySelector('.price strong') || {}).textContent);
          return Object.assign(X.item(b, a[1]), { qty: q, unit: t / q, sum: t });
        });
        if (rows.some(function (r) { return !r.sum; })) { S.toast('가격문의 상품이 있어 견적서를 만들 수 없습니다. 문의해 주세요'); return; }
        var ship = X.num((document.querySelector('.total_delv_price_front') || {}).textContent);
        if (ship) rows.push({ name: '배송비', qty: 0, sum: ship });
        // 화면의 결제예정금액과 맞춤: 적으면 할인 줄, 많으면(잘못 읽음) 만들지 않음
        var pay = [].slice.call(document.querySelectorAll('#contents *')).map(function (e) { return e.children.length < 8 && !e.closest('.displaynone') && e.textContent.replace(/\s+/g, '').match(/^결제예정금액([\d,]+)원$/); }).filter(Boolean)[0];
        var tot = rows.reduce(function (t, r) { return t + r.sum; }, 0), dc = pay ? tot - X.num(pay[1]) : 0;
        if (!pay || dc < 0) throw new Error('결제예정금액과 다름 ' + tot + ' / ' + (pay && pay[1]));
        if (dc) rows.push({ name: '할인', qty: 0, sum: -dc });
        X.open('est', { rows: rows, date: new Date(), to: '' });
      }).catch(function (e) { console.error('sian est', e); S.toast('견적서를 준비하지 못했습니다. 잠시 뒤 다시 해 주세요'); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
