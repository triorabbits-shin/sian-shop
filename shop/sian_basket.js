/* 장바구니 (작업 스킨, 스크립트 태그 ORDER_BASKET), 2026-11-24.
   카페24 원래 장바구니(상품 줄·수량·삭제·금액·주문 단추)는 그대로 쓰고 모양만 바꿈 + 우리 정보(유해/일반·제품코드·CAS·MSDS·재고)를 상품마다 붙임.
   유해화학물질이 있으면 본인인증(성인) 안내, 비었으면 시약 검색 안내 */
(function () {
  if (window.SIAN_BASKET) return; window.SIAN_BASKET = 1;
  if (location.hash === '#sian-frame') return;   // 장바구니 팝업이 쓰는 숨은 창에서는 꾸미지 않음(2026-12-07)
  function autoOrder() {   // 장바구니 팝업 '주문하기'(#sian-order) -> 카페24 전체상품주문 단추를 눌러 줌(우리 잠금 처리도 그대로 거침)
    if (location.hash !== '#sian-order') return;
    var t = 0, go = function () { var b = document.querySelector('a[onclick*="Basket.orderAll"]'); if (b && document.querySelector('#sian-cart-head .s-cnote')) { /* 금지·문의 상품 잠금이 걸린 뒤에 누름 */ history.replaceState(null, '', location.pathname + location.search); setTimeout(function () { b.click(); }, 400); } else if (++t < 40) setTimeout(go, 150); };
    go();
  }
  autoOrder();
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
    fetch(S.B + 'shop/cartinfo.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (I) {
      var hz = 0, hal = 0, ban = 0, lim = 0, ask = 0;
      items.forEach(function (b) {
        var a = b.querySelector('a[href*="product_no="], .prdName a'), m = a && (a.getAttribute('href') || '').match(/product_no=(\d+)|\/(\d+)\/category\//);
        var no = m && (m[1] || m[2]), d = no && I[no]; if (!d) return;
        var cls = d.cls || '';
        if (d.hz === 'Y') hz++; if (cls.indexOf('HAL') >= 0) hal++; if (cls.indexOf('BAN') >= 0) ban++; if (cls.indexOf('LIM') >= 0) lim++; if (d.stock === '재고납기문의') ask++;
        var t = document.createElement('div'); t.className = 's-ctag';
        t.innerHTML = (cls.indexOf('BAN') >= 0 ? '<span class="s-tag hz">판매불가</span>' : d.hz === 'Y' ? '<span class="s-tag hz">◆ 유해화학물질</span>' : '<span class="s-tag ok">◇ 일반시약</span>') +
          (cls.indexOf('HAL') >= 0 ? '<span class="s-tag hal">19세 이상</span>' : '') + (cls.indexOf('LIM') >= 0 ? '<span class="s-tag lim" title="' + esc(d.lim || '') + '">용도제한</span>' : '') +
          '<span>' + esc(d.maker) + '</span><span>' + esc(d.pk) + '</span>' + (d.cas ? '<span>CAS ' + esc(d.cas) + '</span>' : '') +
          (d.grade ? '<span>' + esc(d.grade) + '</span>' : '') + '<span class="' + (d.stock === '재고없음' || d.stock === '재고납기문의' ? 's-st0' : 's-st1') + '">' + esc(d.stock || '-') + '</span>' +
          (d.murl ? '<a href="' + d.murl + '" target="_blank">MSDS</a>' : '');
        var desc = b.querySelector('.description') || b; desc.appendChild(t);
      });
      // 수량 한도(사용자 지시 2026-12-11, SIAN.qmax: 50+ 무제한, 10- = 9, 숫자 = 그 수): 카페24 수량 칸의 + 단추·직접 입력·변경 단추를 한도 안으로
      var QM = {}, over = 0;
      items.forEach(function (b) {
        var a = b.querySelector('a[href*="product_no="], .prdName a'), m = a && (a.getAttribute('href') || '').match(/product_no=(\d+)|\/(\d+)\/category\//);
        var no = m && (m[1] || m[2]), d = no && I[no], q = b.querySelector('input[id^="quantity_id"]'); if (!d || !q) return;
        var mx = S.qmax ? S.qmax(d.stock) : 999; QM[q.id] = mx;
        if ((+q.value || 1) > mx) { q.value = mx; over++; }
      });
      var clampAll = function () { var n = 0; Object.keys(QM).forEach(function (id) { var q = document.getElementById(id); if (q && (parseInt(q.value, 10) || 1) > QM[id]) { q.value = QM[id]; n++; } }); return n; };
      document.addEventListener('click', function (e) {
        var up = e.target.closest && e.target.closest('.ec-base-qty .up');
        if (up) { var q = up.parentElement.querySelector('input[id^="quantity_id"]'); if (q && QM[q.id] && (parseInt(q.value, 10) || 1) >= QM[q.id]) { e.preventDefault(); e.stopImmediatePropagation(); S.toast('재고 ' + QM[q.id] + '개까지 주문할 수 있습니다'); } return; }
        var ch = e.target.closest && e.target.closest('[onclick*="modifyQuantity"], [onclick*="Basket.order"]');
        if (ch && clampAll()) S.toast('재고보다 많은 수량은 재고 수로 줄였습니다');
      }, true);
      document.addEventListener('change', function (e) { var q = e.target; if (q.id && QM[q.id] && (parseInt(q.value, 10) || 1) > QM[q.id]) { q.value = QM[q.id]; S.toast('재고 ' + QM[q.id] + '개까지 주문할 수 있습니다'); } }, true);
      if (over && !sessionStorage.getItem('sian-qfix') && window.Basket && Basket.modifyQuantity) {   // 이미 재고보다 많이 담긴 상품은 재고 수로 줄여 저장(한 번만)
        sessionStorage.setItem('sian-qfix', '1'); S.toast('재고보다 많이 담긴 상품의 수량을 재고 수로 줄였습니다'); setTimeout(function () { Basket.modifyQuantity(); }, 300);
      } else sessionStorage.removeItem('sian-qfix');
      var n = document.createElement('div');
      n.className = 's-cnote' + (hz || hal || ban || ask ? ' hz' : '');
      var L = [];
      if (ban) L.push('<b>판매하지 않는 물질 ' + ban + '개가 있습니다</b>금지물질(화학물질관리법 제18조제1항)은 주문할 수 없습니다. 삭제한 뒤 주문해 주세요.');
      if (ask) L.push('<b>재고납기문의 상품 ' + ask + '개가 있습니다</b>공급사 재고·납기를 확인해야 하는 상품은 바로 주문할 수 없습니다. 삭제한 뒤 상품 화면의 <b>재고납기문의</b>로 문의해 주세요.');
      if (hz) L.push('<b>유해화학물질 ' + hz + '개가 담겨 있습니다</b>사업자만 구매할 수 있습니다(개인 구매 불가). 주문서에서 구매담당자 휴대폰 본인인증(성인)을 하고, 사업자등록증(고유번호증)은 주문할 때 또는 주문완료 후 제출해 주세요. 등록증 확인이 끝나야 출고됩니다.');
      if (hal) L.push('<b>19세 미만 구매 불가 상품 ' + hal + '개</b>환각물질(청소년유해약물)은 유해화학물질과 같이 사업자만 구매할 수 있으며, 구매담당자 본인인증(성인)과 사업자등록증을 제시합니다(청소년 보호법 제28조).');
      if (lim) L.push('<b>용도제한 상품 ' + lim + '개</b>제한된 용도로는 취급할 수 없습니다. 주문서에서 내용을 확인합니다.');
      if (!L.length) L.push('<b>일반 시약만 담겨 있습니다</b>비회원도 주문할 수 있습니다. 주문할 때 주문 목적(시험용·연구용·검사용)을 선택합니다.');
      n.innerHTML = L.map(function (x) { return '<div>' + x + '</div>'; }).join('');
      head.appendChild(n);
      if (ban || ask) {   // 금지물질·재고납기문의 상품이 있으면 주문 단추 잠금
        [].slice.call(document.querySelectorAll('a[onclick*="Basket.orderAll"], a[onclick*="Basket.orderSelectBasket"], a[onclick*="orderAll"], .btnSubmit, #btn_order_all')).forEach(function (b) {
          b.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); S.toast(ban ? '판매하지 않는 물질을 삭제한 뒤 주문해 주세요' : '재고납기문의 상품을 삭제한 뒤 주문해 주세요'); }, true);
          b.style.opacity = '.45';
        });
      }
    }).catch(function (e) { console.error('sian basket', e); });
    // 연구비·법인카드 결제 안내 + 견적서 (2026-11-25, 2026-12-12 PDF)
    var inst = document.createElement('div'); inst.className = 's-cinst';
    inst.innerHTML = '<div><b>연구비카드·법인카드 결제</b><span>연구비카드·법인카드는 주문서의 <b>신용카드</b>로 결제합니다(할부 불가). 결제 전에 견적서를 내려받아 기관 결재에 쓰세요. 거래명세서는 주문 후 주문내역에서 받을 수 있습니다. ' +
      '주문서의 <b>구매 정보</b>에 기관명·과제번호와 필요한 서류를 적으면 주문과 함께 전달됩니다.</span></div>' +
      '<div class="s-cib"><button type="button" data-doc="est">견적서 PDF</button></div>';
    head.appendChild(inst);
    inst.querySelector('[data-doc="est"]').onclick = function () {   // 견적서 PDF(sian_docs.js, 2026-12-12). 거래명세서는 주문내역에서만
      Promise.all([S.docsLoad(), fetch(S.B + 'shop/cartinfo.json').then(function (r) { return r.json(); }).catch(function () { return {}; })]).then(function (a) {
        var X = a[0], rows = items.map(function (b) {
          // 카페24 장바구니의 금액(.sumPrice)은 이미 수량을 곱한 줄 합계. 수량은 '변경'을 누르기 전 값(서버 값)을 씀
          var i = b.querySelector('input[id^="quantity"]'), q = +((i && i.defaultValue) || 1), t = X.num((b.querySelector('.sumPrice strong') || b.querySelector('.price strong') || {}).textContent);
          var fl = [].slice.call(b.querySelectorAll('.info li')).filter(function (e) { return /^\s*배송\s*:/.test(e.textContent); })[0], fe = fl && fl.querySelector('.notranslate');   // 카페24가 상품마다 보여 주는 배송비(공급사별로 나눠 적을 때 씀)
          return Object.assign(X.item(b, a[1]), { qty: q, unit: t / q, sum: t }, fe ? { fee: X.num(fe.textContent) } : {});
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
    };
    var guide = document.createElement('div'); guide.className = 's-cguide';
    guide.innerHTML = '<h3>이용안내</h3><ul><li>선택한 상품만 주문하려면 체크한 뒤 <b>선택상품주문</b>을 누르세요.</li><li>재고·가격은 공급사 사정으로 바뀔 수 있으며, 주문서에서 최종 금액을 확인합니다.</li>' +
      '<li>택배불가 표시 상품은 별도 배송 안내를 드립니다.</li><li>MSDS는 상품마다 공급사 원문을 내려받을 수 있습니다. 견적서는 위의 <b>견적서 PDF</b>로 받을 수 있습니다.</li></ul>';
    c.appendChild(guide);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
