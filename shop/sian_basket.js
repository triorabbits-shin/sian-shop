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
      // 위쪽 안내(사용자 지시 2026-12-14): 담긴 상품에 맞는 줄만. 빨강 = 주문 전에 꼭 볼 것, 파랑 = 결제·서류·배송
      var N = function (f) { return L.filter(f).length; }, nBan = N(function (x) { return x.ban; }), nAsk = N(function (x) { return x.ask; }), nHz = N(function (x) { return x.hz && !x.ban; }), nHal = N(function (x) { return x.hal; }), nLim = N(function (x) { return x.lim; }), R = [], B = [];
      // 문구는 장바구니에서 필요한 것만 짧게. 주문서에서 할 일(주문 목적·구매 정보 등)은 주문서에서 안내(사용자 지시 2026-12-14)
      if (nBan) R.push(['판매불가 ' + nBan + '개', '주문할 수 없는 상품입니다. 삭제해 주세요.']);
      if (nAsk) R.push(['재고납기문의 ' + nAsk + '개', '바로 주문할 수 없습니다. 상품 화면에서 문의해 주세요.']);
      if (nHz) R.push(['유해화학물질 ' + nHz + '개', '사업자만 구매 가능합니다. 본인인증(성인)과 사업자등록증(고유번호증)을 확인한 뒤 출고합니다.']);
      if (nHal) R.push(['19세 이상 ' + nHal + '개', '19세 미만은 구매할 수 없습니다.']);
      if (nLim) R.push(['용도제한 ' + nLim + '개', '상품에 적힌 용도로는 사용할 수 없습니다.']);
      var nOk = N(function (x) { return x.d && !x.hz && !x.ask; });
      if (nOk) B.push([nHz ? '일반시약 ' + nOk + '개' : '구매', '개인 및 사업자 회원 또는 비회원도 구매 가능합니다.' + (nHz ? ' 일반시약만 선택해 먼저 주문할 수 있습니다.' : '')]);
      B.push(['결제', '신용카드, 연구비카드, 법인카드, 학교/기관 후불 결제(회원 전용)를 이용할 수 있습니다.']);
      B.push(['견적서', '주문 전에 견적서 PDF를 받을 수 있습니다.']);
      if (ns) B.push(['배송비', '시약 배송용 특수 포장으로 발송되며, 주문 수량에 따라 <span class="sc-nbox">' + ns + '</span>개 택배로 발송됩니다.']);   // 택배 수 = 공급사 수(배송비 건수와 같음)
      var box = function (k, X) { return X.length ? '<dl class="sc-if ' + k + '">' + X.map(function (y) { return '<div><dt>' + y[0] + '</dt><dd>' + y[1] + '</dd></div>'; }).join('') + '</dl>' : ''; };
      var info = document.createElement('div'); info.innerHTML = box('r', R) + box('b', B); head.appendChild(info);
      main.innerHTML = '<div class="sc-l"><div class="sc-bar"><label><input type="checkbox" id="sc-all">전체선택 <span id="sc-cnt"></span></label><button type="button" data-a="dels">선택삭제</button><button type="button" class="sc-est" data-a="est">견적서 PDF 받기</button></div>' +
        group('hz', '유해화학물질') +
        group('ok', '일반시약') + group('etc', '기타 상품') + '</div>' +
        '<aside class="sc-s"><div class="sc-b"><div class="sc-sum"></div><button type="button" class="sc-o sc-go" data-a="order"></button><div class="sc-mx" hidden></div><p class="sc-mt" hidden>회원은 ' + S.MEMBER_RATE + '% 추가 할인이 적용됩니다.</p><div class="sc-np" hidden></div></div></aside>';

      // 네이버페이(사용자 지시 2026-12-14): 고른 상품만 결제. 카페24는 선택칸을 보지 않고 장바구니 전체를 넘기므로(분류 159 유해화학물질만 빼 줌, 네이버 주문 화면으로 확인) 넘기는 순간에만 안 고른 상품을 빼고 곧바로 되돌림(SIAN.npKeep·npRestore)
      // 유해·19세·용도제한·판매금지·문의 상품을 골랐으면 안 보임: 우리 주문서를 거치지 않아 본인인증·사업자 확인을 못 받음. 159가 담기면 카페24가 단추를 안 만들어 네이버 단추를 작은 틀(iframe)에 직접 만듦
      var NP = document.getElementById('NaverChk_Button'), npb = main.querySelector('.sc-np'), npf = null, member = !!document.querySelector('.xans-layout-statelogon');   // 로그인 회원에게는 카페24가 원래 안 보임(그대로 둠)
      var native = !!NP && [].some.call(document.scripts, function (e) { return !e.src && /CheckoutButton\.apply/.test(e.textContent); });
      var npSafe = function (x) { return !(x.hz || x.hal || x.ban || x.lim || x.ask || (x.d && x.d.lim)) && x.sum > 0; }, npCut = function (x) { return x.cat === 159 && !native; };
      var npOk = function () { var X = L.filter(function (x) { return x.on; }); return !member && X.length > 0 && X.every(npSafe) && !X.some(npCut) && L.every(function (x) { return x.on || npCut(x) || (x.plain && x.variant); }); };
      var npGo = function () {
        if (dirty || busy) { S.toast('수량을 저장하고 있습니다. 잠시 뒤 다시 눌러 주세요'); save(); return; }
        if (!npOk()) return; window.bIsMobile = window.innerWidth < 760; window.is_order_page = 'N';
        var out = L.filter(function (x) { return !x.on && !npCut(x); });
        if (!out.length) { Basket.orderNaverCheckout(); return; }
        if (!S.npKeep(out.map(function (x) { return { no: x.no, variant: x.variant, qty: x.qty, name: x.name, price: x.unit, cat: x.cat }; }))) { S.toast('네이버페이로 일부 상품만 주문할 수 없는 브라우저입니다. 전체선택 후 이용해 주세요'); return; }
        try { var o = JSON.parse(sessionStorage.getItem('sian-off') || '{}'); out.forEach(function (x) { o['p' + x.no] = 1; }); sessionStorage.setItem('sian-off', JSON.stringify(o)); } catch (e) { }
        busy = true; main.classList.add('busy');
        var ok = false, val = out.map(function (x) { var y = D[x.ix]; return y.product_no + ':' + y.opt_id + ':F:' + y.basket_prd_no + ':' + y.custom_data_idx + ':' + y.delvtype; }).join(',');
        // 같은 차례에 새 창을 열어야 팝업이 막히지 않으므로 기다렸다가(동기) 넘김
        EC$.ajax({ type: 'POST', url: S.P + '/exec/front/order/basket/', async: false, data: { command: 'select_delete', checked_product: val, delvtype: window.sBasketDelvType || 'A' }, dataType: 'json', success: function (d) { ok = !(d && d.result < 0); } });
        var win = null, op = window.open, end = function () { S.npRestore().then(function () { location.reload(); }); };
        if (!ok) { localStorage.removeItem('sian-np-keep'); S.toast('네이버페이로 넘기지 못했습니다. 잠시 뒤 다시 눌러 주세요'); setTimeout(function () { location.reload(); }, 1500); return; }   // 빼지 못했으므로 다시 담지 않음(수량이 두 배가 되지 않게)
        window.open = function () { win = op.apply(window, arguments); return win; };
        try { Basket.orderNaverCheckout(); } finally { window.open = op; }
        if (window.bIsMobile) return;   // 같은 창이 네이버로 감 -> 돌아왔을 때 되돌림(npBack)
        var t0 = Date.now(), iv = setInterval(function () {   // 새 창이 네이버로 넘어가면(주소를 읽을 수 없음) 주문이 등록된 것 -> 되돌림
          var gone = !win || win.closed; if (!gone) try { void win.location.href; } catch (e) { gone = true; }
          if (gone || Date.now() - t0 > 12000) { clearInterval(iv); end(); }
        }, 250);
      };
      window.SIAN_NPAY = npGo;
      npb.innerHTML = '<div class="sc-npb"></div><p class="sc-nph" hidden>네이버페이는 일반시약만 선택하면 쓸 수 있습니다.</p>';
      var npBox = npb.firstChild, npHint = npb.lastChild;
      if (native) { npBox.appendChild(NP); npBox.addEventListener('click', function (e) { if ((dirty || busy || L.some(function (x) { return !x.on; })) && e.target.closest('a,button,input')) { e.preventDefault(); e.stopImmediatePropagation(); npGo(); } }, true); }
      var npShow = function () {
        var ok = npOk(), X = L.filter(function (x) { return x.on; });
        if (ok && !native && !npf) {
          npf = document.createElement('iframe'); npf.title = '네이버페이 구매'; npf.setAttribute('scrolling', 'no');
          npf.srcdoc = '<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;display:flex;justify-content:center;overflow:hidden}#NaverChk_Button{zoom:1.16}@media(min-width:297px){#NaverChk_Button{zoom:1.26}}</style><div id="NaverChk_Button"></div><script src="https://checkout.naver.com/customer/js/checkoutButton.js"><\/script><script>nhn.CheckoutButton.apply({EMBED_ID:"NaverChk_Button",BUTTON_KEY:"5C4CBD72-B483-406D-B8AF-4BD378D89F35",TYPE:"A",COLOR:"1",COUNT:"1",ENABLE:"Y",BUY_BUTTON_HANDLER:function(){parent.SIAN_NPAY();return false},"":""})<\/script>';
          npBox.appendChild(npf);
        }
        npBox.hidden = !ok; npHint.hidden = ok || member || !X.length || X.every(npSafe) || !L.some(npSafe);
        npb.hidden = npBox.hidden && npHint.hidden;
      };

      function sync() {   // 우리 선택칸 -> 카페24 선택칸(선택주문·선택삭제가 이 칸을 읽음. 네이버페이는 안 읽고 장바구니 전체를 넘김)
        var n = 0, o = {}; L.forEach(function (x, i) { if (x.ck) x.ck.checked = x.on; if (x.on) n++; else o[x.id] = 1; main.querySelector('.sc-i[data-i="' + i + '"] .sc-ck').checked = x.on; });
        try { sessionStorage.setItem('sian-off', JSON.stringify(o)); } catch (e) { }
        var A = main.querySelector('#sc-all'); A.checked = n === L.length; A.indeterminate = n > 0 && n < L.length; main.querySelector('#sc-cnt').textContent = n + ' / ' + L.length;
        main.querySelectorAll('.sc-g').forEach(function (g) { var k = [].slice.call(g.querySelectorAll('.sc-ck')), m = k.filter(function (e) { return e.checked; }).length, h = g.querySelector('.sc-gk'); h.checked = m === k.length; h.indeterminate = m > 0 && m < k.length; });
        var c = calc(), nb = head.querySelector('.sc-nbox'), bt = main.querySelector('.sc-o'); if (nb) nb.textContent = c.ns || ns;
        bands(c); L.forEach(function (x, i) { main.querySelector('.sc-i[data-i="' + i + '"]').classList.toggle('off', !x.on); });
        main.querySelector('.sc-sum').innerHTML = '<div class="sc-hd">상품수<b>' + c.n + '종 총 ' + c.cnt + '개</b></div><div class="sc-r">상품금액<b>' + won(c.prod + c.cut) + '</b></div>' + (c.cut > 0 ? '<div class="sc-r">할인금액<b class="dc">' + Math.floor(c.cut / (c.prod + c.cut) * 100) + '% 할인 -' + won(c.cut) + '</b></div>' : '') +
          (c.dc > 0 ? '<div class="sc-r">회원 추가 할인<b class="mb">' + S.rateOf(c.dc, c.prod) + '% 할인 -' + won(c.dc) + '</b></div>' : '') +
          '<div class="sc-r"><span>배송비' + (c.ns ? '<small>시약용 포장 및 수량에 따른 ' + c.ns + '개 포장</small>' : '') + '</span><b>' + (c.ship == null ? '주문서에서 계산' : won(c.ship)) + '</b></div><div class="sc-tt">총 결제금액<b>' + won(c.pay) + '</b></div>' + (c.dc > 0 ? '<p class="sc-sv">총 ' + won(c.cut + c.dc) + ' 할인받았습니다</p>' : '');
        npShow();
// 구매 단추(사용자 결정 2026-12-14): 로그인 전에 일반시약만 고르면 [비회원으로 구매하기](로그인 화면 없이 주문서로) 위, 회원 금액 상자 아래. 그 밖(로그인 회원, 유해화학물질을 고름)은 [구매하기] 하나
        var two = !member && c.n && c.X.every(function (x) { return gk(x) === 'ok'; }) && c.prod > 0, mx = main.querySelector('.sc-mx'), mc = S.memberCut(c.prod);
        bt.disabled = !c.n; bt.dataset.a = two ? 'guest' : 'order'; bt.innerHTML = two ? '비회원으로 구매하기<span>' + won(c.pay) + '</span>' : '구매하기';
        mx.hidden = !two; main.querySelector('.sc-mt').hidden = two || member || !c.n;
        mx.innerHTML = two ? '<div class="a">회원 ' + S.MEMBER_RATE + '% 추가 할인<em>-' + won(mc) + '</em></div><div>회원 결제금액<strong>' + won(c.pay - mc) + '</strong></div><button type="button" class="sc-o" data-a="order">회원으로 구매하기</button><p>로그인하면 바로 적용됩니다. <a href="' + S.P + '/member/agreement.html">회원가입</a></p>' : '';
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
