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
    var items = [].slice.call(document.querySelectorAll('.xans-order-list .prdBox'));  var picked = null;   // 선택한 상품 금액 계산(결제 상자·견적서 공용)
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
        return { b: b, ix: ix, ck: ck, q: q, qty: qty, sum: sum, d: d, href: a ? a.getAttribute('href') : '#', name: ((b.querySelector('.prdName a') || b.querySelector('.prdName') || {}).textContent || '').replace(/\s+/g, ' ').trim(), img: im && /\.(jpe?g|png|gif|webp)/i.test(im.src) ? im.src : '', opt: opt, id: String(B.basket_prd_no || no), no: String(B.product_no || no), variant: B.item_code || '', plain: B.has_option === 'F' && B.is_set_product !== 'T' && !(+B.custom_data_idx > 0), cat: +B.main_cate_no || 0,
          ban: has('BAN'), hal: has('HAL'), lim: has('LIM'), ask: !!d && d.stock === '재고납기문의', hz: !!d && (d.hz === 'Y' || has('HAL') || has('BAN')), max: d && S.qmax ? S.qmax(d.stock) : 999, unit: B.product_sale_price || Math.round(sum / qty) };
      });
      // 할인 = 소비자가 − 판매가(검색 목록의 취소선 가격과 같은 값) + 회원 할인(사용자 지시 2026-12-14). 소비자가를 모르거나 판매가보다 싸면 할인 없음
      L.forEach(function (x) { x.was = x.sum ? Math.max(x.sum, (x.d && +x.d.was || 0) * x.qty) : 0; });
      L.forEach(function (x) { x.on = !off[x.id] && !off['p' + x.no] && !x.ban && !x.ask; });
      // 주문목적 옵션(네이버페이 주문형, 2026-12-17): 카페24가 줄에 '[주문목적:주문목적 : 연구용]'으로 붙여 보여 줌 -> 값만 따로(x.pur), 원래 옵션 글자는 숨김. addOk = 상품에 옵션이 달려 있음(purpose_option.py)
      L.forEach(function (x) { var m = /\[주문목적\s*:\s*([^\]]*)\]/.exec(x.b.textContent || ''); x.pur = m ? m[1].replace(/\s+/g, ' ').trim() : ''; if (m) x.opt = ''; x.B = D[x.ix] || {}; x.addOk = x.B.has_option_add === 'T'; });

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
        if (d.stock) M.push('<span class="' + (out || x.ask ? 'st0' : '') + '">' + (x.ask ? '' : '재고 ') + esc(d.stock) + '</span>'); if (d.murl) M.push('<a href="' + esc(d.murl) + '" target="_blank">MSDS</a>'); if (x.opt) M.push(x.opt); if (x.pur) M.push('<span class="sc-pur">' + esc(x.pur) + '</span>');
        M.push('<button type="button" class="sc-w" data-a="wish">관심상품</button>');
        return '<li class="sc-i" data-i="' + i + '"><input type="checkbox" class="sc-ck" aria-label="선택"' + (x.on ? ' checked' : '') + '><a class="sc-im" href="' + esc(x.href) + '">' + (x.img ? '<img src="' + esc(x.img) + '" alt="">' : '') + '</a>' +
          '<div class="sc-n">' + (T.length ? '<p class="sc-t">' + T.join('') + '</p>' : '') + '<a class="sc-nm" href="' + esc(x.href) + '">' + esc(x.name) + '</a>' + '<p class="sc-m">' + M.join(' | ') + '</p>' +
          (x.lim && d.lim ? '<p class="sc-m sc-lim"><b>용도제한</b> ' + esc(d.lim) + '</p>' : '') + '</div>' +
          '<span class="sc-q"><button type="button" data-q="-1" aria-label="수량 빼기">−</button><input type="text" inputmode="numeric" value="' + x.qty + '" aria-label="수량"><button type="button" data-q="1" aria-label="수량 더하기">+</button></span>' +
          '<div class="sc-p">' + (x.was > x.sum ? '<span class="sc-was"><del>' + won(x.was) + '</del><em>' + Math.floor((x.was - x.sum) / x.was * 100) + '%</em></span>' : '') + '<b>' + (x.sum ? won(x.sum) : '가격문의') + '</b>' + (x.qty > 1 && x.sum ? '<small>개당 ' + won(x.unit) + '</small>' : '') + '</div>' +
          '<div class="sc-a"><button type="button" data-a="del" title="삭제" aria-label="삭제">×</button></div></li>';
      }
      function gk(x) { return x.d ? (x.hz ? 'hz' : 'ok') : 'etc'; }
      function group(k, t, note) {
        var G = L.map(function (x, i) { return [x, i]; }).filter(function (y) { return gk(y[0]) === k; }); if (!G.length) return '';
        return '<section class="sc-g ' + k + '" data-g="' + k + '"><h2><label><input type="checkbox" class="sc-gk">' + t + ' ' + G.length + '</label>' + (k === 'hz' ? '<small>사업자만 구매 가능</small>' : '') + '</h2>' + (note ? '<p class="sc-gn">' + note + '</p>' : '') + '<ul>' + G.map(function (y) { return row(y[0], y[1]); }).join('') + '</ul><div class="sc-eq"></div></section>';
      }
      var prod = num(document.querySelector('.total_product_price_display_front')), ship = num(document.querySelector('.total_delv_price_front')), pay = num(document.querySelector('.total_order_price_front, #total_order_price_front')) || prod + ship - num(document.getElementById('total_product_discount_price_front')), dc = prod + ship - pay;   // 이 스킨에는 앞의 칸이 없을 수 있어 총 할인금액 칸으로 계산(2026-12-14)
      var nsup = function (X) { var o = {}; X.forEach(function (x) { var m = x.d && /^(SJ|DJ|DSP)_/.exec(x.d.pk); o[m ? m[1] : '?'] = 1; }); return o['?'] ? 0 : Object.keys(o).length; }, ns = nsup(L);
      // 결제 상자·견적서는 선택한 상품 기준(사용자 지적 2026-12-14). 전부 선택 = 카페24 금액 그대로, 일부 선택 = 상품 금액 합 + 배송비(공급사마다 같은 금액이라 건당 x 공급사 수), 할인은 금액 비율
      // ship null = 우리 자료에 없는 상품이 섞여 계산할 수 없음(주문서에서 계산)
      var calc = function () {
        var X = L.filter(function (x) { return x.on; }), all = X.length === L.length, p = X.reduce(function (t, x) { return t + x.sum; }, 0), k = nsup(X), r = { X: X, all: all, n: X.length, cnt: X.reduce(function (t, x) { return t + x.qty; }, 0), ns: k, cut: X.reduce(function (t, x) { return t + x.was - x.sum; }, 0) };
        if (all) { r.prod = prod; r.ship = ship; r.dc = dc; r.pay = pay; return r; }
        r.prod = p; r.ship = !X.length || !ship ? 0 : ns && k && ship % ns === 0 ? ship / ns * k : null; r.dc = dc > 0 && prod ? Math.round(dc * p / prod / 10) * 10 : 0; r.pay = p + (r.ship || 0) - r.dc; return r;
      };
      picked = calc;
      // 묶음별 금액 줄(2안, 사용자 결정 2026-12-14): 상품금액(소비자가) − 할인 + 배송비 = 주문금액(사용자 지시 2026-12-14)
      var bands = function (c) {
        var left = c.dc, K = ['hz', 'ok', 'etc'].filter(function (k) { return main.querySelector('.sc-g.' + k); }), last = K.filter(function (k) { return c.X.some(function (x) { return gk(x) === k; }); }).pop();
        var SP = S.shipSplit(K.map(function (k) { return c.X.filter(function (x) { return gk(x) === k; }).map(function (x) { return x.d ? x.d.pk : ''; }); }), c.ship);
        K.forEach(function (k, n) {
          var X = c.X.filter(function (x) { return gk(x) === k; }), p = X.reduce(function (t, x) { return t + x.sum; }, 0), wp = X.reduce(function (t, x) { return t + x.was; }, 0);
          var d = !X.length ? 0 : k === last ? left : c.prod ? Math.round(c.dc * p / c.prod / 10) * 10 : 0; left -= d;
          main.querySelector('.sc-g.' + k + ' .sc-eq').innerHTML = S.eqRow(wp, wp - p, p - d, SP[n], d);
        });
      };
      // 위쪽 안내(사용자 지시 2026-12-14): 상품에 맞는 줄만. 빨강 = 주문 전에 꼭 볼 것, 파랑 = 결제·서류·배송
      // 2026-12-17 사용자 결정: 유해·19세·용도제한·일반시약 줄은 체크한 상품 기준(선택을 바꾸면 다시 그림). 판매불가·재고납기문의는 주문에서 빠지므로 담긴 상품 기준(삭제 안내)
      // 문구는 장바구니에서 필요한 것만 짧게. 주문서에서 할 일(주문 목적·구매 정보 등)은 주문서에서 안내(사용자 지시 2026-12-14)
      var info = document.createElement('div'); head.appendChild(info);
      var HZ_NOTE = '유해화학물질 구매시 <b>사업자만</b> 구매 가능합니다.<br>주문서에서 <b>본인인증(성인)</b>과 <b>사업자등록증</b>을 확인합니다.';   // 위쪽 '구매' 줄과 [구매하기] 아래에 같은 문구(사용자 지시 2026-12-17)
      var notes = function (c) {
        var N = function (X, f) { return X.filter(f).length; }, X = c.X, nBan = N(L, function (x) { return x.ban; }), nAsk = N(L, function (x) { return x.ask; }), nHz = N(X, function (x) { return x.hz && !x.ban; }), nHal = N(X, function (x) { return x.hal; }), nLim = N(X, function (x) { return x.lim; }), R = [], B = [], k = c.ns || ns;
        if (nBan) R.push(['판매불가 ' + nBan + '개', '주문할 수 없는 상품입니다. 삭제해 주세요.']);
        if (nAsk) R.push(['재고납기문의 ' + nAsk + '개', '바로 주문할 수 없습니다. 상품 화면에서 문의해 주세요.']);
        if (nHal) R.push(['19세 이상 ' + nHal + '개', '19세 미만은 구매할 수 없습니다.']);
        if (nLim) R.push(['용도제한 ' + nLim + '개', '상품에 적힌 용도로는 사용할 수 없습니다.']);
        var nOk = N(X, function (x) { return x.d && !x.hz && !x.ask; });
        // 유해화학물질은 따로 빨간 줄로 빼지 않고 '구매' 줄에 적음(사용자 지시 2026-12-17)
        if (nHz) B.push(['구매', '<span class="hzb">' + HZ_NOTE + '</span>']);
        else if (nOk) B.push(['구매', '개인 및 사업자 구매 가능, 비회원도 모두 구매 가능합니다.']);
        B.push(['결제', '신용카드(연구비, 법인카드 포함), 네이버페이, 계좌이체, 무통장입금, 학교/기관 후불 결제(회원 전용)를 주문서에서 고를 수 있습니다.']);
        B.push(['견적서', '주문 전에 견적서 PDF를 받을 수 있습니다.']);
        if (k) B.push(['배송비', '시약 배송용 특수 포장으로 발송되며, 주문 수량에 따라 ' + k + '개 택배로 발송됩니다.']);   // 택배 수 = 공급사 수(배송비 건수와 같음)
        var box = function (t, Y) { return Y.length ? '<dl class="sc-if ' + t + '">' + Y.map(function (y) { return '<div><dt>' + y[0] + '</dt><dd>' + y[1] + '</dd></div>'; }).join('') + '</dl>' : ''; };
        info.innerHTML = box('r', R) + box('b', B);
      };
      main.innerHTML = '<div class="sc-l"><div class="sc-bar"><label><input type="checkbox" id="sc-all">전체선택 <span id="sc-cnt"></span></label><button type="button" data-a="dels">선택삭제</button><button type="button" class="sc-est" data-a="est">견적서 PDF 받기</button></div>' +
        group('hz', '유해화학물질') +
        group('ok', '일반시약') + group('etc', '기타 상품') + '</div>' +
        '<aside class="sc-s"><div class="sc-b"><div class="sc-sum"></div><button type="button" class="sc-o sc-go" data-a="order"></button><p class="sc-mt" hidden>' + HZ_NOTE + '</p><div class="sc-np" hidden></div></div></aside>';

      var member = !!document.querySelector('.xans-layout-statelogon');
      // 네이버페이 주문형(사용자 지시 2026-12-17, 12-14에 뺐던 것을 다시, 예전 코드 Git 6f2812b): 고른 상품이 모두 일반시약이고, 고르지 않은 상품이 유해화학물질(분류 159)뿐일 때만 보임.
      // 카페24는 선택칸을 보지 않고 장바구니 전체를 넘기되 분류 159만 빼 줌 -> 이 조건이어야 고른 것 = 넘어가는 것. 159가 담기면 카페24가 단추를 안 만들어 네이버 단추를 작은 틀(iframe)에 직접 만듦
      // 주문형은 우리 주문서를 거치지 않으므로 단추를 누르면 먼저 주문 목적(시험용·연구용·검사용)과 화학물질관리법 고지 확인을 받음(사용자 지시 2026-12-17).
      // 고른 목적은 상품 추가입력옵션 '주문목적'(purpose_option.py)의 값 '주문목적 : 연구용'으로 장바구니 줄에 붙임 -> 네이버 주문서에 옵션으로 보이고 카페24 주문 품목 additional_option_value 로 들어옴(실결제 시험 2026-12-17)
      // 오류 막기(사용자 지시 '보완안'): ① 옵션 붙은 줄을 먼저 담고 모두 성공해야 원래 줄을 지움(실패하면 아무것도 안 지우고, 새로 담긴 줄을 걷어 냄) ② 다시 열린 화면에서 모든 줄에 같은 목적·같은 수량인지 확인한 뒤에만 네이버로
      // ③ 두 번 누름·다른 창 동시 처리 잠금 ④ 어느 단계든 실패하면 네이버페이 대신 [구매하기](우리 주문서, 목적 저장됨) 안내
      var NP = document.getElementById('NaverChk_Button'), npb = main.querySelector('.sc-np'), npf = null;
      var native = !!NP && [].some.call(document.scripts, function (e) { return !e.src && /CheckoutButton\.apply/.test(e.textContent); });
      var npSafe = function (x) { return !!x.d && !(x.hz || x.hal || x.ban || x.lim || x.ask || x.d.lim) && x.sum > 0 && x.addOk; }, npCut = function (x) { return x.cat === 159 && !native; };
      var npOk = function () { var X = L.filter(function (x) { return x.on; }); return S.NPAY !== 0 && !member && X.length > 0 && X.every(npSafe) && !X.some(npCut) && L.every(function (x) { return x.on || npCut(x); }); };
      var PV = ['시험용', '연구용', '검사용'].map(function (v) { return '주문목적 : ' + v; });
      var npFail = function (msg) { S.toast(msg || '네이버페이 준비에 실패했습니다. [구매하기]로 주문해 주세요'); };
      var keyOf = function (B) { return B.product_no + ':' + B.opt_id + ':' + (+B.set_product_no > 0 ? 'T' : 'F') + ':' + B.basket_prd_no + ':' + B.custom_data_idx + ':' + B.delvtype; };   // 카페24 Basket._getCheckedProduct 와 똑같이(빈 값도 'null' 그대로)
      var bpost = function (f) {   // 카페24 장바구니 서버 호출 -> 결과 JSON(result < 0 이면 실패)
        return fetch(P + '/exec/front/order/basket/', { method: 'POST', body: f, credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' } })
          .then(function (r) { return r.json(); }).then(function (d) { if (!d || d.result < 0) throw new Error((d && (d.alertMSG || d.result)) || 'basket'); return d; });
      };
      var addPur = function (x, v) {   // 같은 상품을 목적 옵션을 붙여 같은 수량으로 담음(카페24 상품 화면이 보내는 값과 같게, 2026-12-17 확인). v 없으면 옵션 없이(실패 때 원래대로 되돌리기)
        var f = new URLSearchParams();
        (v ? [['custom_data', JSON.stringify([{ item_code: x.variant, custom_option: [{ key: 'item_option_add', type: 'text', value: v, info: '주문목적' }] }])]] : []).concat([['selected_item[]', x.qty + '||' + x.variant], ['relation_product', 'yes'], ['is_individual', 'F'],
         ['product_no', x.no], ['product_name', x.name], ['main_cate_no', '0'], ['display_group', '0'], ['option_type', 'T'], ['product_min', '1'], ['command', 'add'], ['has_option', 'F'], ['product_price', x.unit],
         ['delvType', 'A'], ['redirect', '2'], ['product_max_type', 'F'], ['product_max', '-1'], ['basket_type', 'A0000'], ['prd_detail_ship_type', 'P'], ['quantity', x.qty], ['is_direct_buy', 'F']],
         v ? [['option_add[]', v], ['add_option_name', '주문목적'], ['item_add_option_name', '주문목적']] : [], [['quantity_override_flag', 'F'], ['is_cultural_tax', 'F']]).forEach(function (kv) { f.append(kv[0], kv[1]); });
        return bpost(f);
      };
      var updPur = function (x, v) {   // 장바구니 줄의 추가입력옵션만 바꿈(카페24 BasketNew.modify가 보내는 값과 같게)
        var B = x.B, f = new URLSearchParams();
        [['command', 'update'], ['product_no', B.product_no], ['item_code', B.item_code], ['opt_id', B.opt_id], ['quantity', B.quantity], ['item_code_before', B.item_code], ['opt_id_before', B.opt_id],
         ['set_product_no', B.set_product_no], ['option_add[0]', v], ['add_option_name', '주문목적'], ['option_change', 'T'], ['is_new_product', 'T'], ['delvtype', B.delvtype || window.sBasketDelvType || 'A'],
         ['selected_item[]', B.quantity + '||' + B.item_code], ['num_of_prod', 1], ['call_from', 'option_modify'], ['is_cultural_tax', B.is_product_culture || 'F']].forEach(function (kv) { f.append(kv[0], kv[1]); });
        return bpost(f);
      };
      var cartRows = function (withHtml) {   // 서버의 지금 장바구니 줄(장바구니 화면 HTML의 aBasketProductData[i] = {...})
        return fetch(P + '/order/basket.html', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (h) {
          var R = [], re = /aBasketProductData\[(\d+)\]\s*=\s*(\{[^\n]*\});/g, m;
          while ((m = re.exec(h))) R.push(JSON.parse(m[2]));
          if (!R.length && !/aBasketProductData\s*=\s*\[\]/.test(h)) throw new Error('장바구니 읽기 실패');
          return withHtml ? { rows: R, html: h } : R;
        });
      };
      var purOf = function (b) { var s = ((b.custom_data || {}).option_str || []).join(' '), m = /\[주문목적:([^\]]*)\]/.exec(s); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; };
      var delKeys = function (keys) { if (!keys.length) return Promise.resolve(); var f = new URLSearchParams(); f.append('command', 'select_delete'); f.append('checked_product', keys.join(',')); f.append('delvtype', window.sBasketDelvType || 'A'); return bpost(f); };
      var LOCK = 'sian-np-lock', lockOn = function () { try { var t = +localStorage.getItem(LOCK) || 0; if (Date.now() - t < 30000) return false; localStorage.setItem(LOCK, String(Date.now())); return true; } catch (e) { return true; } }, lockOff = function () { try { localStorage.removeItem(LOCK); } catch (e) { } };
      var ST = function (k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null'); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
      // 빠진 상품 되살리기(백업): 지운 뒤 담기 전에 끊기거나 담기가 모두 실패해 장바구니에서 사라진 상품을 원래 수량대로 옵션 없이 다시 담음
      var restore = function (items) {
        return cartRows().then(function (R) {
          var miss = items.filter(function (x) { return !R.some(function (b) { return String(b.product_no) === String(x.no); }); });
          return miss.reduce(function (pr, x) { return pr.then(function () { return addPur(x, '').catch(function (e) { console.error('sian np restore', e); }); }); }, Promise.resolve()).then(function () { return miss.length; });
        }).catch(function (e) { console.error('sian np restore', e); return 0; });
      };
      // 다시 열렸을 때 하다 만 작업(창을 닫는 등)이 남아 있으면 빠진 상품을 되살림
      var pend = ST('sian-np-pending');
      if (pend) {
        ST('sian-np-pending', null);
        if (pend.items && pend.items.length) { restore(pend.items).then(function (n) { if (n) location.reload(); }); }
      }
      var qtyOk = function (b) { var u = (+b.product_price || 0) + (+b.opt_price || 0), s = +b.sum_price_org; return !u || !s || s === u * (+b.quantity || 0); };   // 숨은 수량 없음(금액 = 단가 × 수량)
      var npReady = function () { var X = L.filter(function (x) { return x.on; }); return X.length > 0 && X.every(function (x) { return PV.indexOf(x.pur) >= 0 && x.pur === X[0].pur && qtyOk(x.B); }); };
      // 상품마다 '원래 줄 지우기 -> 목적 붙여 같은 수량 담기'(2026-12-17 Chrome 시험으로 바꿈: 카페24는 옵션 없는 수량을 같은 줄 번호 안에 숨겨 두어,
      // 먼저 담으면 화면은 1개인데 값은 2개가 되고, 원래 줄 키로 지우면 같은 상품 줄이 모두 지워짐). 담기가 실패하면 같은 수량을 옵션 없이 다시 담아 원래대로.
      // 마지막에 장바구니를 다시 읽어 상품마다 목적 줄 하나·수량·금액(단가×수량)이 맞는지 확인. 어디서 실패해도 빠진 상품을 되살린 뒤 목적 없이라도 네이버로 진행(주문 우선)
      // 네이버로 보내기(사용자 지시 2026-12-17 '팝업에서 누르면 바로 네이버로'): PC는 카페24가 새 창을 열어 주문서를 보내는데, 목적 붙이기(서버 왕복) 뒤에는 브라우저가 새 창을 막음
      // -> 확인 단추를 누른 순간 빈 창(w)을 먼저 열고, 카페24가 새 창을 열려 할 때 그 창을 내줌. 휴대폰 폭(또는 시험용 sian-np-same)은 같은 화면으로 넘어감
      var sameWin = function () { return window.innerWidth < 760 || localStorage.getItem('sian-np-same') === '1'; };
      var naver = function (w) {
        window.is_order_page = 'N'; window.bIsMobile = !w;
        if (!w) { Basket.orderNaverCheckout(); return; }
        var o = window.open;
        window.open = function (u, n) { if (!u && /^navercheckout_/.test(n || '') && !w.closed) { w.name = n; return w; } return o.apply(window, arguments); };
        try { Basket.orderNaverCheckout(); } finally { window.open = o; }
        setTimeout(function () { location.reload(); }, 1500);   // 장바구니에 붙은 목적이 보이게
      };
      var npApply = function (v, w) {
        // 실패해도 주문은 무조건 진행(사용자 지시 2026-12-17): 목적 없이(또는 일부만) 그대로 네이버로. 목적 없는 주문은 관리자메뉴 '주문목적 확인 필요'로 잡힘. 손님이 네이버 창을 닫았으면 그때만 멈춤
        var fail = function (e) {
          console.error('sian np', e);
          restore(X).then(function () { ST('sian-np-pending', null); lockOff(); busy = false; if (w && w.closed) { location.reload(); return; } naver(w); });
        };
        var X = L.filter(function (x) { return x.on && !(x.pur === v && qtyOk(x.B)); });
        if (!X.length) { naver(w); return; }
        if (!lockOn()) { naver(w); return; }   // 다른 창에서 붙이는 중 -> 그대로 진행(주문 우선)
        busy = true; main.classList.add('busy');
        ST('sian-np-pending', { items: X.map(function (x) { return { no: x.no, variant: x.variant, qty: x.qty, name: x.name, unit: x.unit }; }) });
        var want = {}; X.forEach(function (x) { want[String(x.no)] = (want[String(x.no)] || 0) + x.qty; });
        // 기존 줄에 옵션만 바꿔 붙임(사용자 지시 2026-12-17 '갈아 끼우기 대신 기존 장바구니에 옵션 추가', 카페24 옵션변경 명령 update: 줄·수량 그대로, Chrome 시험 확인)
        X.reduce(function (pr, x) { return pr.then(function () { return updPur(x, v); }); }, Promise.resolve())
          .then(function () { return cartRows(true); })
          .then(function (r) {
            var R = r.rows, bad = Object.keys(want).filter(function (n) {
              var M = R.filter(function (b) { return String(b.product_no) === n; });
              return M.length !== 1 || +M[0].quantity !== want[n] || !qtyOk(M[0]);
            });
            if (r.html.split('[주문목적 : ' + v + ']').length - 1 < X.length) bad.push('목적');
            if (bad.length) throw new Error('확인 실패 ' + bad.join(','));
            if (w && w.closed) throw new Error('네이버 창 닫힘');
          })
          .then(function () { ST('sian-np-pending', null); lockOff(); naver(w); }, fail);
      };
      var npPurpose = function (go) {   // 주문 목적 창. 고르고 확인하면 go(값)
        var m = document.createElement('div'); m.className = 'sc-pm';
        m.innerHTML = '<div class="sc-pmb" role="dialog" aria-modal="true" aria-label="주문 목적"><h3>주문 목적 <em>필수</em></h3>' +
          '<div class="sc-pmn"><b>NOTICE · 「화학물질관리법」 제29조의2제1항 및 같은 법 시행규칙 제31조의2에 따른 고지</b><ol><li>시험용·연구용·검사용 시약은 <b>해당 용도로만</b> 사용하여야 합니다.</li><li>취급 시 유해화학물질 취급기준을 준수하여야 합니다.</li>' +
          '<li>판매하는 화학물질이 유해화학물질등에 해당하는지는 상품마다 표시합니다.</li><li>용도제한이 있는 물질은 그 용도로 취급하지 말거나 그 용도로만 취급하여야 합니다.</li></ol></div>' +
          '<p>네이버페이로 주문하기 전에 주문 목적을 하나 선택해 주세요.</p><div class="sc-pmc">' + ['시험용', '연구용', '검사용'].map(function (v) { return '<label><input type="radio" name="sc_purpose" value="' + v + '"> <b>' + v + '</b></label>'; }).join('') + '</div>' +
          '<p class="sc-pmh">고른 목적은 상품마다 \'주문목적\' 옵션으로 붙어 네이버페이 주문에 함께 남습니다.</p>' +
          '<div class="sc-pma"><button type="button" data-x="0">취소</button><button type="button" data-x="1" disabled>네이버페이로 주문</button></div></div>';
        document.body.appendChild(m);
        var ok = m.querySelector('[data-x="1"]'), close = function () { m.remove(); };
        m.addEventListener('change', function () { ok.disabled = !m.querySelector('input:checked'); });
        m.addEventListener('click', function (e) {
          var b = e.target.closest('[data-x]'); if (e.target === m || (b && b.dataset.x === '0')) return close(); if (!b || ok.disabled) return;
          var v = '주문목적 : ' + m.querySelector('input:checked').value, w = null;
          if (!sameWin()) { w = window.open('', 'sian_npay'); if (w) try { w.document.title = '네이버페이'; w.document.body.innerHTML = '<p style="font:15px sans-serif;padding:40px;text-align:center">주문목적을 붙이고 네이버페이로 이동합니다…</p>'; } catch (er) { } }
          close(); go(v, w);
        });
      };
      var npGo = function () {   // 우리 틀의 단추 또는 카페24 단추를 누름: 목적이 모두 붙어 있으면 네이버로, 아니면 목적 창 -> 붙이기
        if (busy) { S.toast('처리 중입니다. 잠시 뒤 다시 눌러 주세요'); return; }
        if (dirty) { S.toast('수량을 저장하고 있습니다. 잠시 뒤 다시 눌러 주세요'); save(); return; }
        if (!npOk()) { npFail('네이버페이로 주문할 수 없는 상태입니다. [구매하기]로 주문해 주세요'); return; }
        npPurpose(npApply);
      };
      window.SIAN_NPAY = npGo;
      npb.innerHTML = '<p class="sc-npr" hidden></p><div class="sc-npb"></div><p class="sc-nph" hidden>네이버페이는 일반시약을 모두 선택하면 쓸 수 있습니다.</p>';
      var npRdy = npb.firstChild, npBox = npRdy.nextSibling, npHint = npb.lastChild;
      if (native) { npBox.appendChild(NP); npBox.addEventListener('click', function (e) { if (e.target.closest('a,button,input,img')) { e.preventDefault(); e.stopImmediatePropagation(); npGo(); } }, true); }
      var npShow = function () {
        var ok = npOk(), X = L.filter(function (x) { return x.on; });
        if (ok && !native && !npf) {
          npf = document.createElement('iframe'); npf.title = '네이버페이 구매'; npf.setAttribute('scrolling', 'no');
          npf.srcdoc = '<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;display:flex;justify-content:center;overflow:hidden}#NaverChk_Button{zoom:1.16}@media(min-width:297px){#NaverChk_Button{zoom:1.26}}</style><div id="NaverChk_Button"></div><script src="https://checkout.naver.com/customer/js/checkoutButton.js"><\/script><script>nhn.CheckoutButton.apply({EMBED_ID:"NaverChk_Button",BUTTON_KEY:"5C4CBD72-B483-406D-B8AF-4BD378D89F35",TYPE:"A",COLOR:"1",COUNT:"1",ENABLE:"Y",BUY_BUTTON_HANDLER:function(){parent.SIAN_NPAY();return false},"":""})<\/script>';
          npBox.appendChild(npf);
        }
        npBox.hidden = !ok; npHint.hidden = ok || member || S.NPAY === 0 || !X.length || !X.every(npSafe) || !L.some(function (x) { return !x.on && !npCut(x) && npSafe(x); });
        npRdy.hidden = true;   // (예전 '적용됨' 안내 자리, 지금은 목적 창에서 바로 네이버로)
        npb.hidden = npBox.hidden && npHint.hidden;
      };

      function sync() {   // 우리 선택칸 -> 카페24 선택칸(선택주문·선택삭제가 이 칸을 읽음. 네이버페이는 안 읽고 장바구니 전체를 넘김)
        var n = 0, o = {}; L.forEach(function (x, i) { if (x.ck) x.ck.checked = x.on; if (x.on) n++; else o[x.id] = 1; main.querySelector('.sc-i[data-i="' + i + '"] .sc-ck').checked = x.on; });
        try { sessionStorage.setItem('sian-off', JSON.stringify(o)); } catch (e) { }
        var A = main.querySelector('#sc-all'); A.checked = n === L.length; A.indeterminate = n > 0 && n < L.length; main.querySelector('#sc-cnt').textContent = n + ' / ' + L.length;
        main.querySelectorAll('.sc-g').forEach(function (g) { var k = [].slice.call(g.querySelectorAll('.sc-ck')), m = k.filter(function (e) { return e.checked; }).length, h = g.querySelector('.sc-gk'); h.checked = m === k.length; h.indeterminate = m > 0 && m < k.length; });
        var c = calc(), bt = main.querySelector('.sc-o');
        notes(c); bands(c); npShow(); L.forEach(function (x, i) { main.querySelector('.sc-i[data-i="' + i + '"]').classList.toggle('off', !x.on); });
        main.querySelector('.sc-sum').innerHTML = '<div class="sc-hd">상품수<b>' + c.n + '종 총 ' + c.cnt + '개</b></div><div class="sc-r">상품금액<b>' + won(c.prod + c.cut) + '</b></div>' + (c.cut > 0 ? '<div class="sc-r">할인금액<b class="dc">' + Math.floor(c.cut / (c.prod + c.cut) * 100) + '% 할인 -' + won(c.cut) + '</b></div>' : '') +
          (c.dc > 0 ? '<div class="sc-r">회원 추가 할인<b class="mb">' + S.rateOf(c.dc, c.prod) + '% 할인 -' + won(c.dc) + '</b></div>' : '<p class="sc-mr">회원 ' + S.MEMBER_RATE + '% 추가할인</p>') +   // 할인이 안 붙었으면(비회원) 작은 글씨 안내만(사용자 지시 2026-12-17)
          '<div class="sc-r"><span>배송비' + (c.ns ? '<small>시약용 포장 및 수량에 따른 ' + c.ns + '개 포장</small>' : '') + '</span><b>' + (c.ship == null ? '주문서에서 계산' : won(c.ship)) + '</b></div><div class="sc-tt">총 결제금액<b>' + won(c.pay) + '</b></div>' + (c.dc > 0 ? '<p class="sc-sv">총 ' + won(c.cut + c.dc) + ' 할인받았습니다</p>' : '');
// 구매 단추(사용자 지시 2026-12-17): [구매하기] 하나. 회원 금액 상자·[회원으로 구매하기]는 뺌. 로그인 전이면 로그인 화면 없이 주문서로(유해화학물질도 비회원 구매 가능, 주문서에서 본인인증·사업자등록증 확인)
        bt.disabled = !c.n; bt.dataset.a = member ? 'order' : 'guest'; bt.textContent = '구매하기';
        main.querySelector('.sc-mt').hidden = !c.X.some(function (x) { return x.hz; });
      }
      function order(all, guest) {
        var X = all ? L : L.filter(function (x) { return x.on; }); if (!X.length) { S.toast('주문할 상품을 선택해 주세요'); return; }
        if (X.some(function (x) { return x.ban; })) { S.toast('판매하지 않는 물질이 있습니다. 삭제하거나 선택을 풀고 주문해 주세요'); return; }
        if (X.some(function (x) { return x.ask; })) { S.toast('재고납기문의 상품이 있습니다. 선택을 풀고 주문해 주세요'); return; }
        if (dirty || busy) { S.toast('수량을 저장하고 있습니다. 잠시 뒤 다시 눌러 주세요'); save(); return; }
var b = document.querySelector('a[onclick*="Basket.' + (all ? 'orderAll' : 'orderSelectBasket') + '"]');
        if (guest) {   // 카페24가 로그인 화면 대신 갈 주소를 단추의 link-login에서 읽음 -> 주문서 주소(뒤에 붙는 값은 # 뒤로 보냄)
          b = b.cloneNode(false); b.setAttribute('link-login', S.P + '/order/orderform.html?basket_type=all_buy' + (window.sBasketDelvType ? '&delvtype=' + window.sBasketDelvType : '') + '#');
        }
        if (all) Basket.orderAll(b); else Basket.orderSelectBasket(b);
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
        else if (a === 'order' || a === 'guest') order(calc().all, a === 'guest'); else if (a === 'est') est();
      });
      sync(); window.SIAN_CART_READY = 1;
    });
    // 연구비·법인카드 결제 안내 + 견적서 (2026-11-25, 2026-12-12 PDF)
    function est() {   // 견적서 PDF(sian_docs.js, 2026-12-12). 거래명세서는 주문내역에서만
      var c = picked && picked(); if (c && !c.n) { S.toast('견적서에 넣을 상품을 선택해 주세요'); return; }
      if (c && c.ship == null) { S.toast('선택한 상품의 배송비를 계산할 수 없습니다. 전체선택 후 받아 주세요'); return; }
      Promise.all([S.docsLoad(), S.J('shop/cartinfo.json').catch(function () { return {}; })]).then(function (a) {
        var X = a[0], part = c && !c.all, its = part ? c.X.map(function (x) { return x.b; }) : items, rows = its.map(function (b) {
          // 카페24 장바구니의 금액(.sumPrice)은 이미 수량을 곱한 줄 합계. 수량은 '변경'을 누르기 전 값(서버 값)을 씀
          var i = b.querySelector('input[id^="quantity"]'), q = +((i && i.defaultValue) || 1), t = X.num((b.querySelector('.sumPrice strong') || b.querySelector('.price strong') || {}).textContent);
          return Object.assign(X.item(b, a[1]), { qty: q, unit: t / q, sum: t });
        });
        if (rows.some(function (r) { return !r.sum; })) { S.toast('가격문의 상품이 있어 견적서를 만들 수 없습니다. 문의해 주세요'); return; }
        var ship = X.num((document.querySelector('.total_delv_price_front') || {}).textContent);
        if (part) {   // 일부 선택: 결제 상자와 같은 금액
          if (c.ship) rows.push({ name: '배송비', qty: 0, sum: c.ship }); if (c.dc) rows.push({ name: '할인', qty: 0, sum: -c.dc });
          X.open('est', { rows: rows, date: new Date(), to: '' }); return;
        }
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
