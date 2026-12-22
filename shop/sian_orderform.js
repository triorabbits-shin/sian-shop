/* 주문서·주문 완료 (작업 스킨, 스크립트 태그 ORDER_ORDERFORM·ORDER_ORDERRESULT), 2026-11-24~25.
   카페24 주문서(배송지·주문상품·할인·결제정보·결제수단·결제 단추)는 그대로 쓰고 모양만 바꿈. 설계: 0결제프로세스_개발내역.md
   - 주문 목적(필수, 모든 주문): 시험용·연구용·검사용 중 하나 (화학물질관리법 제29조의2제1항 고지)
   - 결제수단(2026-12-14 사용자 지시, 네이버페이 결제형 기준 재설계): 신용카드 | 네이버페이 | 계좌이체 | 무통장입금 | 가상계좌 | 학교/기관 후불결제 한 상자에서 고름. 고르면 카페24 원래 결제수단이 선택됨.
     네이버페이는 카페24 주문서에 결제수단이 생기면(승인·메뉴 오픈 뒤) 자동으로 이어지고, 없으면 '승인 대기'로 보이고 결제를 막음
   - 결제 실패·취소로 돌아오면(30분 안, 같은 상품) 적은 내용을 되살리고 안내 줄을 보임
   - 후불결제 (2026-12-22 사용자 지시: 비회원도 가능, 사업자만. 본인인증(성인) + 사업자등록증을 결제수단 아래에서 받고, 유해화학물질 때문에 위에서 받는 주문이면 위에서 한 번만. 무통장 입금만, 새로 받는 것은 입금은행·입금자명뿐: 기관명 = 등록증 칸 상호, 담당자·전화·메일 = 배송지 받는사람·휴대전화·이메일, 후불만 이메일 필수. 출고 후 30일 안 입금)
   - 현금영수증은 주문서에서 신청받지 않음(2026-12-22 사용자 지시): 카페24 칸은 숨기고 '신청안함'으로 보냄, 배송완료 후 주문내역에서 신청한다는 안내만
   - 유해화학물질(유해물질 판정 기준만, 환각물질 따로 보지 않음 2026-12-22 사용자 지시): 사업자만 구매, 주문서에서 본인인증(성인) + 사업자등록증 제출을 둘 다 해야 결제(2026-12-12 사용자 지시) -> 등록증 확인 전 출고 안 함. 담기는 목록에서 바로
   - 결과는 주문서 추가항목 구매목적 | 본인인증(성인) | 사업자 | 사업자등록증 칸(2026-12-18), 나머지 [결제] [구매정보] [점검]은 주문확인정보 칸 -> 관리자 주문 상세 */
(function () {
  if (window.SIAN_ORDER) return; window.SIAN_ORDER = 1;
  var ST = { purpose: '', pay: '', hz: 0, auth: '', adult: 0, biz: '', member: false, post: {} }, PAYLABEL = null;
  /* 등록증 게시판 글에 넣을 구매 정보(사용자 지시 2026-12-15): 구매자 = 받는사람 칸(주문자와 같음), 연락처 = 휴대전화, 상품 = 주문상품 목록(수량·금액) */
  var bizInfoF = function () {   // authGate()에서 SIAN.bizInfo로 등록(쉘이 SIAN을 새로 만들므로 그 뒤에)
    var g = function (i) { var e = document.getElementById(i); return e ? String(e.value || '').trim() : ''; };
    var ph = [g('rphone2_1'), g('rphone2_2'), g('rphone2_3')].filter(Boolean).join('-');
    var items = (ST.L || []).map(function (x) { return { d: x.d, name: (x.d && x.d.nm) || x.name, qty: x.qty, sum: x.sum }; });
    return { buyer: g('rname'), phone: ph.length > 9 ? ph : '', purpose: ST.purpose || '', items: items };
  };
  var MSGMAX = 255;   // 카페24 주문 메시지 칸 한도(maxlength 255, 2026-12-14 확인). 넘으면 뒤가 잘리므로 결제를 막고 줄이게 함
  var PERIOD = 30;   // 후불 입금 기한(출고일 기준, 사용자 결정 2026-11-25)

  var haz = function () { return !!ST.hz; }, needBiz = function () { return haz() || ST.pay === 'post'; };   // 본인인증·등록증이 필요한 주문: 유해화학물질(유해물질 판정 기준만, 2026-12-22 사용자 지시) 또는 후불

  /* 후불 정보(2026-12-22 사용자 지시: 겹치는 칸 없앰): 주문에는 후불 표시만 남기고 기관명·담당자·연락처는 따로 저장하지 않음 -> admin_notify.parse가 사업자 칸·배송지에서 읽음. ST.post는 주문완료 화면 안내에만 씀 */
  var fv = function (i) { var e = document.getElementById(i); return e ? String(e.value || '').trim() : ''; };
  var mailOf = function () { var a = fv('oemail1'), b = fv('oemail2'); return a && a.indexOf('@') < 0 && b ? a + '@' + b : a; }, mailOk = function () { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mailOf()); };
  function postLine() {
    if (ST.pay !== 'post') return;
    var ph = [fv('rphone2_1'), fv('rphone2_2'), fv('rphone2_3')].filter(Boolean).join('-');
    ST.post = { org: ST.bizv ? ST.bizv.name : '', payer: fv('pname'), name: fv('rname'), tel: ph.length > 9 ? ph : '', mail: mailOf() };
    msgLine('결제', '학교/기관 후불결제(출고 후 ' + PERIOD + '일)');
  }

  function run() {
    var S = window.SIAN; if (!S) return setTimeout(run, 80);
    if (/order_result/.test(location.pathname)) { orderResult(); return; }
    var f = document.getElementById('frm_order_act'); if (!f) return setTimeout(run, 80);
    var esc = S.esc;
    ST.member = !document.querySelector('#order_password, [name=order_password]') && !/비회원/.test(((document.querySelector('.billingNshipping') || {}).innerText || ''));
    document.documentElement.classList.add('sian-order');
    var head = document.createElement('div'); head.id = 'sian-cart-head';
    head.innerHTML = '<div class="s-ct"><h1>주문서 작성</h1><ol class="s-steps2"><li><b>01</b>장바구니</li><li class="on"><b>02</b>주문서 작성</li><li><b>03</b>주문 완료</li></ol></div>';
    f.parentNode.insertBefore(head, f);
    applyLock();   // 정보를 읽기 전에도 결제부터 막음
    S.J('shop/cartinfo.json').catch(function (e) { console.error('sian order', e); failNote('상품정보 읽기 실패'); return {}; }).then(function (I) {
      var seen = {}, lims = [];
      [].slice.call(f.querySelectorAll('a[href*="product_no="]')).forEach(function (a) {
        var m = (a.getAttribute('href') || '').match(/product_no=(\d+)/), no = m && m[1], d = no && I[no];
        if (!d || seen[no + '|' + a.closest('li,tr,div').className]) return;
        var box = a.closest('.prdBox, li, tr'); if (!box || box.querySelector('.s-ctag')) return;
        seen[no + '|' + a.closest('li,tr,div').className] = 1;
        var cls = d.cls || '';
        if (d.hz === 'Y') ST.hz++;
        if (cls.indexOf('LIM') >= 0 && d.lim) lims.push(d.pk + ': ' + d.lim);
        var t = document.createElement('div'); t.className = 's-ctag';
        t.innerHTML = (d.hz === 'Y' ? '<span class="s-tag hz">◆ 유해화학물질</span>' : '<span class="s-tag ok">◇ 일반시약</span>') +
          (cls.indexOf('LIM') >= 0 ? '<span class="s-tag lim">용도제한</span>' : '') +
          '<span>' + esc(d.pk) + '</span>' + (d.cas ? '<span>CAS ' + esc(d.cas) + '</span>' : '') + (d.murl ? '<a href="' + d.murl + '" target="_blank">MSDS</a>' : '');
        (box.querySelector('.description') || box).appendChild(t);
      });
      // 위쪽 안내: 장바구니와 같은 모양(2026-12-14). 주문서에서 할 일만
      var R = [], box = function (k, X) { return X.length ? '<dl class="sc-if ' + k + '">' + X.map(function (y) { return '<div><dt>' + y[0] + '</dt><dd>' + y[1] + '</dd></div>'; }).join('') + '</dl>' : ''; };
      if (ST.hz) R.push(['유해화학물질 ' + ST.hz + '개', '사업자만 구매 가능합니다. 구매담당자 본인인증(성인)과 사업자등록증(고유번호증)을 확인한 뒤 출고합니다.']);
      if (lims.length) R.push(['용도제한 ' + lims.length + '개', '상품에 적힌 용도로는 사용할 수 없습니다.']);
      var n = document.createElement('div'); n.innerHTML = box('r', R) + box('b', [['주문 목적', '시험용, 연구용, 검사용 중 하나를 선택해야 결제할 수 있습니다.']]); head.appendChild(n);
      try { goods(I); } catch (e) { console.error('sian order', e); failNote('상품 표시 오류'); }
      purpose(lims);
      payKind();
      if (haz()) authGate();
      checks(); retry();
      applyLock();
    });
  }

  /* 주문상품·결제 상자를 장바구니와 같은 모양으로(사용자 지시 2026-12-14). 카페24 주문상품 목록·결제정보는 숨기기만 하고 값은 거기서 읽음(쿠폰·지역별 배송비가 바뀌면 따라 바뀜).
     결제 단추(#btn_payment)는 카페24 원래 단추를 상자 안으로 옮김(잠금·결제 동작 그대로). 상품 금액 합이 카페24 합계와 다르면(못 읽음) 원래 화면을 그대로 둠 */
  function goods(I) {
    var S = window.SIAN, esc = S.esc, f = document.getElementById('frm_order_act'), payBox = document.getElementById('ec-jigsaw-area-payment'), btn = document.getElementById('btn_payment'), form = document.getElementById('mCafe24Order');
    var won = function (n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }, num = function (e) { return +String(e && e.textContent || '').replace(/[^0-9]/g, '') || 0; }, $ = function (i) { return document.getElementById(i); };
    var areas = [].filter.call(f.querySelectorAll('.orderArea'), function (a) { return a.offsetHeight > 0 && a.querySelector('.ec-base-prdInfo'); }); if (!areas.length || !payBox || !btn || !form) return;
    var L = []; areas.forEach(function (a) { [].forEach.call(a.querySelectorAll('.ec-base-prdInfo'), function (b) {
      if (!b.offsetHeight) return; var h = b.querySelector('a[href*="product_no="]'), m = h && h.getAttribute('href').match(/product_no=(\d+)/), d = m && I[m[1]] || null, pr = ((b.querySelector('.proPrice') || {}).innerText || '').match(/[0-9,]+(?=\s*원)/g) || [], q = ((b.querySelector('.info') || {}).innerText || '').match(/수량\s*:\s*([0-9,]+)/);
      var sum = pr.length ? +pr[pr.length - 1].replace(/,/g, '') : 0, qty = q ? +q[1].replace(/,/g, '') : 1, op = b.querySelector('.option'), im = b.querySelector('.thumbnail img'), cls = d && d.cls || '';
      L.push({ b: b, d: d, href: h ? h.getAttribute('href') : '#', name: ((b.querySelector('.prdName a') || b.querySelector('.prdName') || {}).textContent || '').trim(), img: im ? im.src : '', opt: op && op.offsetHeight ? op.textContent.trim() : '', qty: qty, sum: sum, was: Math.max(sum, (d && +d.was || 0) * qty), del: b.querySelector('.btnRemove'), k: d ? (d.hz === 'Y' || /BAN/.test(cls) ? 'hz' : 'ok') : 'etc', lim: /LIM/.test(cls) });
    }); });
    ST.L = L;   // 등록증 게시판 글에 쓸 상품 목록(SIAN.bizInfo)
    var base = num($('total_product_base_price_id')), tot = function (X, k) { return X.reduce(function (t, x) { return t + x[k]; }, 0); }; if (!L.length || tot(L, 'sum') !== base) return;
    var K = [['hz', '유해화학물질'], ['ok', '일반시약'], ['etc', '기타 상품']].map(function (g) { return { k: g[0], t: g[1], X: L.filter(function (x) { return x.k === g[0]; }) }; }).filter(function (g) { return g.X.length; });
    var row = function (x) {
      var d = x.d || {}, M = [d.maker, d.pk, d.cas && 'CAS ' + d.cas, d.grade !== '-' && d.grade].filter(Boolean).map(esc); if (d.murl) M.push('<a href="' + esc(d.murl) + '" target="_blank">MSDS</a>'); if (x.opt) M.push(esc(x.opt));
      return '<li class="sc-i"><a class="sc-im" href="' + esc(x.href) + '" target="_blank">' + (x.img ? '<img src="' + esc(x.img) + '" alt="">' : '') + '</a><div class="sc-n">' + (x.lim ? '<p class="sc-t"><span class="s-tag lim">용도제한</span></p>' : '') +
        '<a class="sc-nm" href="' + esc(x.href) + '" target="_blank">' + esc(x.name) + '</a><p class="sc-m">' + M.join(' | ') + '</p>' + (x.lim && d.lim ? '<p class="sc-m sc-lim"><b>용도제한</b> ' + esc(d.lim) + '</p>' : '') + '</div><span class="sc-qn">' + x.qty + '개</span>' +
        '<div class="sc-p">' + (x.was > x.sum ? '<span class="sc-was"><del>' + won(x.was) + '</del><em>' + Math.floor((x.was - x.sum) / x.was * 100) + '%</em></span>' : '') + '<b>' + won(x.sum) + '</b>' + (x.qty > 1 ? '<small>개당 ' + won(Math.round(x.sum / x.qty)) + '</small>' : '') + '</div>' +
        '<div class="sc-a">' + (x.del && L.length > 1 ? '<button type="button" data-del="' + L.indexOf(x) + '" title="삭제" aria-label="삭제">×</button>' : '') + '</div></li>';
    };
    var ord = document.createElement('div'); ord.id = 'sian-ord';
    ord.innerHTML = K.map(function (g) { return '<section class="sc-g ' + g.k + '"><h2>' + g.t + ' ' + g.X.length + (g.k === 'hz' ? '<small>사업자만 구매 가능</small>' : '') + '</h2><ul>' + g.X.map(row).join('') + '</ul><div class="sc-eq"></div></section>'; }).join('');
    // 견적서 PDF(사용자 지시 2026-12-21): 장바구니와 같은 단추. 주문서에 보이는 상품·배송비·결제금액 그대로(할인은 sian_docs가 상품 금액에 나눠 넣음)
    ord.insertAdjacentHTML('afterbegin', '<div class="sc-bar s-obar"><button type="button" class="sc-est" data-a="est">견적서 PDF 받기</button></div>');
    var est = function () {
      Promise.all([S.docsLoad(), S.J('shop/cartinfo.json').catch(function () { return {}; })]).then(function (a) {
        var X = a[0], rows = L.map(function (x) { return Object.assign(X.item(x.b, a[1]), { qty: x.qty, unit: x.sum / x.qty, sum: x.sum }); });
        if (rows.some(function (r) { return !r.sum; })) { S.toast('가격문의 상품이 있어 견적서를 만들 수 없습니다. 문의해 주세요'); return; }
        var sh = num($('total_ship_price_id')), la = $('total_local_ship_price_area'), lo = la && la.style.display !== 'none' ? num($('total_local_ship_price_id')) : 0, pay = num($('payment_total_order_sale_price_view'));
        if (sh + lo) rows.push({ name: '배송비', qty: 0, sum: sh + lo });
        var t = rows.reduce(function (s, r) { return s + r.sum; }, 0), dc = pay ? t - pay : 0; if (dc < 0) throw new Error('결제금액과 다름 ' + t + ' / ' + pay);
        if (dc) rows.push({ name: '할인', qty: 0, sum: -dc });
        X.open('est', { rows: rows, date: new Date(), to: '' });
      }).catch(function (e) { console.error('sian est', e); S.toast('견적서를 준비하지 못했습니다. 잠시 뒤 다시 해 주세요'); });
    };
    ord.addEventListener('click', function (e) { var t = e.target.closest('[data-del]'); if (t) L[+t.dataset.del].del.click(); if (e.target.closest('[data-a=est]')) est(); });
    var fold = $('ec-jigsaw-area-orderProduct') || areas[0]; fold.parentNode.insertBefore(ord, fold);
    // 주문서 순서(사용자 지시 2026-12-16): 상품 목록 맨 위 -> 비회원 주문조회 비밀번호 -> 배송지 …
    var bns = document.querySelector('.billingNshipping'); if (bns && bns.parentNode === ord.parentNode) bns.parentNode.insertBefore(ord, bns);
    var pwr = document.querySelector('.ec-orderform-NoMemberPasswdRow'); if (pwr && bns && document.getElementById('order_password')) { var pwb = document.createElement('div'); pwb.className = 'ec-base-fold selected s-pwbox'; pwb.appendChild(pwr); ord.parentNode.insertBefore(pwb, ord.nextSibling); }
    var side = document.createElement('aside'); side.id = 'sian-osum'; side.innerHTML = '<div class="sc-s"><div class="sc-b"><div class="sc-sum"></div></div></div>'; form.parentNode.insertBefore(side, form.nextSibling);
    side.querySelector('.sc-b').appendChild(btn);
    document.documentElement.classList.add('sian-o2');
    var cut = tot(L, 'was') - base, last = '';
    var draw = function () {
      var b = num($('total_product_base_price_id')), sh = num($('total_ship_price_id')), la = $('total_local_ship_price_area'), lo = la && la.style.display !== 'none' ? num($('total_local_ship_price_id')) : 0, dc = num($('payment_total_sale_price_view')), pay = num($('payment_total_order_sale_price_view')), etc = pay - (b + sh + lo - dc);
      var np = S.shipSplit(K.map(function (g) { return g.X.map(function (x) { return x.d ? x.d.pk : ''; }); }), sh), ns = {}; L.forEach(function (x) { if (x.d) ns[x.d.pk.split('_')[0]] = 1; else ns['?'] = 1; }); var n = ns['?'] ? 0 : Object.keys(ns).length;
      var h = '<div class="sc-hd">상품수<b>' + L.length + '종 총 ' + tot(L, 'qty') + '개</b></div><div class="sc-r">상품금액<b>' + won(b + cut) + '</b></div>' + (cut > 0 ? '<div class="sc-r">할인금액<b class="dc"><small class="sc-pc">' + Math.floor(cut / (b + cut) * 100) + '% 할인</small> -' + won(cut) + '</b></div>' : '') +
        (dc ? '<div class="sc-r">' + (ST.member ? '회원추가할인' : '추가 할인') + '<b class="mb"><small class="sc-pc">' + S.rateOf(dc, b) + '% 할인</small> -' + won(dc) + '</b></div>' : '') + '<div class="sc-r"><span>배송비' + (n ? '<small>시약용 포장 및 수량에 따라 ' + n + '개 포장</small>' : '') + '</span><b>' + won(sh) + '</b></div>' + (lo ? '<div class="sc-r">지역별 배송비<b>' + won(lo) + '</b></div>' : '') + (etc ? '<div class="sc-r">기타<b>' + (etc < 0 ? '-' : '+') + won(Math.abs(etc)) + '</b></div>' : '') +
        '<div class="sc-tt">총 결제금액<b>' + won(pay) + '</b></div>' + (dc ? '<p class="sc-sv">총 ' + won(cut + dc) + ' 할인받았습니다</p>' : '');
      if (h + sh === last) return; last = h + sh; side.querySelector('.sc-sum').innerHTML = h; var left = dc; [].forEach.call(ord.querySelectorAll('.sc-eq'), function (e, i) { var w = tot(K[i].X, 'was'), p = tot(K[i].X, 'sum'), m = i === K.length - 1 ? left : b ? Math.round(dc * p / b / 10) * 10 : 0; left -= m; e.innerHTML = S.eqRow(w, w - p, p - m, np[i], m); });
    };
    draw(); new MutationObserver(draw).observe(payBox, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
  }

  /* 결제 상자 안 확인 목록: 빠진 것을 누르면 그 자리로 감. 배송지·약관은 표시만 하고 검사는 카페24가 함 */
  function checks() {
    var bt = document.getElementById('btn_payment'); if (!document.getElementById('sian-osum')) return;
    var u = document.createElement('ul'); u.className = 'sc-ck2'; bt.parentNode.insertBefore(u, bt); var last = '';
    var val = function (i) { var e = document.getElementById(i); return !!(e && String(e.value).trim()); };
    var draw = function () {
      var X = [['배송지', val('rname') && val('raddr1') && val('rphone2_2') && val('rphone2_3') && (ST.pay !== 'post' || mailOk()), 'mCafe24Order'], ['주문 목적', !!ST.purpose, 's-purpose']];
      if (needBiz()) X.push(['본인인증(성인)', !!ST.adult, 's-auth'], ['사업자등록증', ST.biz === 'ok', 's-auth',   // 무엇이 빠졌는지 적음(2026-12-18 '주문완료 후 제출'을 골라도 '필요'로만 보여 헷갈림)
        ST.biz === 'ok' ? (ST.when === 'now' ? '완료' : '완료(나중 제출)') : ST.biz === 'when' ? '제출 시점 선택' : ST.biz === 'up' ? (ST.bizbad ? '다시 제출' : '파일 올리기') : '상호·번호 입력']);
      X.push(['결제수단', !payReason(), 's-pay'], ['약관 동의', agreed(), 'ec-jigsaw-area-agreement']);
      var h = X.map(function (x) { return '<li class="' + (x[1] ? 'y' : '') + '"><button type="button" data-to="' + x[2] + '">' + x[0] + '<b>' + (x[3] || (x[1] ? '완료' : '필요')) + '</b></button></li>'; }).join('');
      if (h !== last) { last = h; u.innerHTML = h; }
    };
    u.addEventListener('click', function (e) { var t = e.target.closest('[data-to]'), to = t && document.getElementById(t.dataset.to); if (to) to.scrollIntoView({ behavior: 'smooth', block: to.id === 'mCafe24Order' ? 'start' : 'center' }); });
    var ag = document.getElementById('ec-jigsaw-area-agreement'); if (ag) ag.addEventListener('click', function () { setTimeout(applyLock, 50); });   // 모두 동의는 카페24가 나머지를 바꾼 뒤 읽음
    ST.draw = draw; draw(); setInterval(function () { var x = reason(); if ((x ? x[0] : '') !== ST.lk) applyLock(); else draw(); }, 700);   // 주소 검색·주소록은 값만 바뀌고 신호가 없음
  }
  /* 결제가 끝나지 않고 주문서로 돌아옴: 안내 + 같은 주문이면 목적·본인인증·등록증·결제수단 되살림 */
  function sig() { var o = {}; [].forEach.call(document.querySelectorAll('#frm_order_act a[href*="product_no="]'), function (a) { var m = a.getAttribute('href').match(/product_no=(\d+)/); if (m) o[m[1]] = 1; }); return Object.keys(o).sort().join(','); }
  function retry() {
    var R = null; try { R = JSON.parse(sessionStorage.getItem('sian_try') || 'null'); sessionStorage.removeItem('sian_try'); } catch (e) { }
    if (!R || Date.now() - R.t > 18e5 || R.sig !== sig()) return;
    var n = document.createElement('dl'); n.className = 'sc-if r'; n.id = 's-retry'; n.innerHTML = '<div><dt>결제 미완료</dt><dd>결제가 끝나지 않아 주문이 접수되지 않았습니다. 다시 결제하거나 다른 결제수단을 골라 주세요. 주문 목적·사업자 정보·결제수단은 그대로 남아 있습니다.' + (R.adult ? ' <b>본인인증(성인)은 주문서를 다시 열면 새로 받아야 합니다.</b>' : '') + '</dd></div>';
    document.getElementById('sian-cart-head').appendChild(n);
    var pick = function (q) { var e = document.querySelector(q); if (e && !e.checked) e.click(); };
    if (R.purpose) pick('[name=s_purpose][value="' + R.purpose + '"]');
    if (R.pay) pick('[name=s_pay][value="' + R.pay + '"]');   // 후불은 결제수단을 골라야 등록증 칸이 생기므로 먼저
    var A = document.getElementById('s-auth');
    if (A && R.biz) { A.querySelector('[data-bf=name]').value = R.biz.name || ''; A.querySelector('[data-bf=no]').value = R.biz.no || ''; if (R.up) A.sianUp = true; pick('[name=s_bwhen][value="' + R.when + '"]'); }
  }

  /* 결제 잠금: 이유가 하나라도 있으면 결제 단추를 막고 이유를 단추에 씀 */
  function bizReason() {
    if (!ST.adult) return ['본인인증(성인)을 해야 결제할 수 있습니다', 's-auth'];
    if (ST.biz !== 'ok') return [ST.biz === 'when' ? '사업자등록증 제출 시점을 선택해 주세요' : ST.biz === 'up' ? (ST.bizbad ? '사업자등록번호가 등록증과 다릅니다. 다시 제출하거나 \'주문완료 후 제출\'을 골라 주세요' : '사업자등록증을 올려 주세요') : (ST.bizerr || '상호(성명)를 적어 주세요'), 's-auth'];
    return null;
  }
  var agreed = function () { return ['mallAgree', 'personAgree'].every(function (i) { var e = document.getElementById(i); return !e || !e.offsetParent || e.checked; }); };   // 화면에 보이는 필수 약관
  function payReason() {
    if (!ST.pay) return ['결제수단을 선택해 주세요', 's-pay'];
    if (ST.pay === 'np' && !payRadio('np')) return ['네이버페이는 승인이 끝나면 결제할 수 있습니다', 's-pay'];
    if ((ST.pay === 'post' || ST.pay === 'cash') && !fv('pname')) return ['입금자명을 적어 주세요', 's-pay'];
    return null;
  }
  /* 배송지·비회원 비밀번호 빈칸(2026-12-22): 화면에 보이는 칸만 봄(회원 '최근 배송지'처럼 칸이 숨으면 막지 않고 카페24 검사에 맡김) */
  function blank() {
    var X = [['order_password', '비회원 주문조회 비밀번호를 입력해 주세요'], ['order_password_confirm', '비회원 주문조회 비밀번호를 한 번 더 입력해 주세요'], ['rname', '받는사람을 입력해 주세요'], ['raddr1', '주소를 입력해 주세요'], ['rphone2_2', '휴대전화를 입력해 주세요'], ['rphone2_3', '휴대전화를 입력해 주세요']];
    for (var i = 0; i < X.length; i++) { var e = document.getElementById(X[i][0]); if (e && e.offsetParent && !String(e.value).trim()) return [X[i][1], X[i][0]]; }
    return null;
  }
  function reason() {
    var bl = blank(); if (bl) return bl;
    if (!ST.purpose) return ['주문 목적을 선택해야 결제할 수 있습니다', 's-purpose'];
    var br = haz() && bizReason(); if (br) return br;
    br = payReason() || (ST.pay === 'post' && !mailOk() && ['배송지에 이메일을 적어 주세요(후불 안내를 보냅니다)', 'oemail1']) || (!haz() && ST.pay === 'post' && bizReason()); if (br) return br;   // 후불만이면 인증 칸이 결제수단 아래에 있어 순서도 나중
    var ie = infoEl(); if (ie && ie.value.length > 250) return ['주문 확인 정보가 ' + (ie.value.length - 250) + '자 깁니다. 관리자에게 문의해 주세요', 's-pay'];
    var ta = document.getElementById('omessage'); if (!ie && ta && ta.value.length > MSGMAX) return ['입력한 내용이 ' + (ta.value.length - MSGMAX) + '자 깁니다. 배송 메시지를 줄여 주세요', haz() ? 's-auth' : 's-pay'];
    if (!agreed()) return ['약관에 동의해야 주문할 수 있습니다', 'ec-jigsaw-area-agreement'];   // 2026-12-22 사용자 지적
    return null;
  }
  function applyLock() {
    var pay = document.getElementById('btn_payment'); if (!pay) return;
    if (PAYLABEL === null) {
      PAYLABEL = pay.innerHTML;
      pay.addEventListener('click', function (e) {
        if (ST.pay === 'psys') { var pn3 = document.getElementById('pname'), on3 = document.getElementById('oname') || document.getElementById('rname'); if (pn3 && !pn3.value && on3 && on3.value) pn3.value = on3.value.trim(); }   // 연구비카드를 먼저 고르고 이름을 나중에 적은 경우 입금자명 채움
        postLine();   // 배송지를 나중에 고쳤을 수 있어 결제 직전에 다시 모음
        var r = reason();
        if (r) { e.preventDefault(); e.stopImmediatePropagation(); var t = document.getElementById(r[1]); if (t) t.scrollIntoView({ block: 'center' }); return; }
        noCash();
        // 회원 로그인 확인(2026-12-20): 주문서를 오래 열어 두면 로그인이 풀려 회원 할인이 빠지고 카페24가 '예기치 못한 수정으로 결제 금액이 변경' 경고를 냄 -> 결제 전에 확인하고 다시 로그인으로 안내
        if (ST.member && !ST.live) {
          e.preventDefault(); e.stopImmediatePropagation();
          fetch(window.SIAN.P + '/index.html', { credentials: 'same-origin', cache: 'no-store' }).then(function (x) { return x.text(); }).then(function (h) {
            if (/xans-layout-statelogon/.test(h)) { ST.live = true; pay.click(); setTimeout(function () { ST.live = false; }, 3000); return; }
            alert('로그인이 끊겼습니다(주문서를 오래 열어 두면 자동으로 로그아웃됩니다).\n다시 로그인한 뒤 장바구니에서 주문해 주세요.');
            location.href = window.SIAN.P + '/member/login.html?returnUrl=' + encodeURIComponent(window.SIAN.P + '/order/basket.html');
          }).catch(function () { ST.live = true; pay.click(); setTimeout(function () { ST.live = false; }, 3000); });
          return;
        }
        try {   // 결제 직전 기록 확인(2026-12-17): 목적·본인인증 줄이 주문확인정보에 실제로 들어갔는지, 아니면 한 번 다시 쓰고 그래도 없으면 [점검]에 남김(주문은 막지 않음)
          if (!needBiz()) ['본인인증', '구매자확인', '등록증'].forEach(function (t) { if (fieldEl(FIELD[t])) msgLine(t, '불필요'); });   // 일반 주문은 빈칸 대신 '불필요'(2026-12-18 사용자 지시, 따로 나눈 칸만)
          var need = [['구매목적', ST.purpose]].concat(ST.auth ? [['본인인증', 1], ['구매자확인', 1], ['등록증', 1]] : []);
          if (infoEl()) need.forEach(function (n) { if (n[1] && !hasLine(n[0])) { if (n[0] === '구매목적') msgLine('구매목적', ST.purpose + ' (고지 확인)'); if (!hasLine(n[0])) failNote(n[0] + ' 기록 실패'); } });
        } catch (x) { console.error('sian order', x); }
        try { sessionStorage.setItem('sian_last_order', JSON.stringify({ pay: ST.pay, post: ST.pay === 'post' ? ST.post : null, auth: ST.auth, adult: ST.adult, when: ST.when, purpose: ST.purpose, member: ST.member, nm: ST.member ? '' : ((document.getElementById('rname') || {}).value || '').trim(), biz: ST.bizv || null, hz: ST.hz, t: Date.now() }));
          sessionStorage.setItem('sian_try', JSON.stringify({ t: Date.now(), sig: sig(), purpose: ST.purpose, pay: ST.pay, adult: ST.adult, biz: ST.bizv || null, when: ST.when, up: !!(document.getElementById('s-auth') || {}).sianUp })); } catch (x) { }
      }, true);
    }
    var r = reason(); ST.lk = r ? r[0] : '';
    pay.classList.toggle('s-locked', !!r); if (ST.draw) ST.draw();
    pay.classList.toggle('s-np', !r && ST.pay === 'np');
    pay.innerHTML = r ? r[0] : (PAYS[ST.pay] || [])[2] || PAYLABEL;
  }

  /* 주문 메시지(직접 입력)에 [태그] 줄을 넣거나 바꿈 */
  /* 2026-12-16 사용자 지시: 배송 메시지는 목적이 다르므로, 카페24 주문서 추가항목 '주문확인정보'(관리자 주문 상세에 보임, 고객 화면에서는 숨김, 250자)에 [태그] 묶음을 한 줄로 넣음. 칸이 없으면 예전처럼 주문 메시지 */
  // 수집 정보 처리 실패를 주문확인정보 [점검] 줄에 남김(2026-12-17 사용자 지시) -> 관리자메뉴 '주문 확인 필요'에 보임. 주문은 막지 않음
  var FAILS = [];
  function failNote(x) { try { if (FAILS.indexOf(x) < 0) FAILS.push(x); msgLine('점검', FAILS.join(', ')); } catch (e) { console.error('sian order', e); } }
  // 2026-12-18 사용자 지시: 관리자 주문 상세에서 읽기 쉽게 항목을 나눔(카페24 주문서 추가항목 이름으로 찾음). 칸이 없으면 예전처럼 주문확인정보에 [태그]
  var FIELD = { '구매목적': '구매목적', '본인인증': '본인인증(성인)', '구매자확인': '사업자', '등록증': '사업자등록증' };
  function fieldEl(label) {
    return [].filter.call(document.querySelectorAll('input[name^="oa_content["]'), function (e) {
      var tr = e.closest('tr'), th = tr && tr.querySelector('th'); return th && th.textContent.replace(/\s|\*/g, '') === label;
    })[0] || null;
  }
  function infoEl() { return fieldEl('주문확인정보') || document.querySelector('input[name^="oa_content[1|"]'); }
  function hasLine(tag) { var f = FIELD[tag] && fieldEl(FIELD[tag]); if (f) return !!f.value; var ie = infoEl(); return !!ie && ie.value.indexOf('[' + tag + ']') >= 0; }
  function msgLine(tag, line) {
    var fe = FIELD[tag] && fieldEl(FIELD[tag]);
    if (fe) { fe.value = line || ''; fe.dispatchEvent(new Event('change', { bubbles: true })); return; }
    var ie = infoEl();
    if (ie) {
      var parts = (ie.value.match(/\[[^\]]+\][^\[]*/g) || []).map(function (s) { return s.trim(); }).filter(function (l) { return l && l.indexOf('[' + tag + ']') !== 0; });
      if (line) parts.push('[' + tag + '] ' + line);
      var od = { '[본인인증]': 0, '[구매목적]': 1, '[구매자확인]': 2, '[결제]': 3, '[구매정보]': 4 }, ky = function (l) { var m = l.match(/^\[[^\]]+\]/), x = m ? od[m[0]] : null; return x == null ? 9 : x; };
      parts.sort(function (a, b) { return ky(a) - ky(b); });
      ie.value = parts.join(' '); ie.dispatchEvent(new Event('change', { bubbles: true })); return;
    }
    var sel = document.getElementById('omessage_select'), ta = document.getElementById('omessage'); if (!ta) return;
    if (sel && sel.value !== 'oMessage-input') { sel.value = 'oMessage-input'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    var lines = ta.value.split('\n').filter(function (l) { return l && l.indexOf('[' + tag + ']') !== 0; });
    if (line) lines.push('[' + tag + '] ' + line);
    var ord = { '[본인인증]': 0, '[구매목적]': 1, '[구매자확인]': 2, '[결제]': 3, '[구매정보]': 4 };
    var key = function (l) { var m = l.match(/^\[[^\]]+\]/), x = m ? ord[m[0]] : null; return x == null ? 9 : x; };
    lines.sort(function (a, b) { return key(a) - key(b); });
    ta.value = lines.join('\n'); ta.dispatchEvent(new Event('change', { bubbles: true }));
  }
  // 결제수단: 우리 이름 | 설명 | 결제 단추 글. 카페24 원래 선택칸은 payRadio가 찾음
  var PAYS = { card: ['신용카드', '개인, 법인카드', '신용카드로 결제하기'], psys: ['연구비카드전용(PSYS)', '청구서(문자·메일)로 결제', '주문하고 청구서 받기'], np: ['네이버페이', '네이버 로그인 후 바로 결제', '<span class="s-npb" role="img" aria-label="N pay"></span> 결제'], tcash: ['계좌이체', '실시간 계좌이체', '계좌이체로 결제하기'], cash: ['무통장입금', '주문 후 입금', '주문하고 입금하기'], icash: ['가상계좌', '주문 전용 계좌로 입금', '가상계좌로 주문하기'], post: ['학교/기관 후불결제', '받고 나서 입금(사업자)', '후불로 주문하기'], cell: ['휴대폰 결제', '통신사 요금에 합산', '휴대폰으로 결제하기'] };   // cell = 카페24 휴대폰 결제(카페24에서 켜야 칸이 보임, 2026-12-19 사용자 지시)
  function payRadio(k) {
    return [].filter.call(document.querySelectorAll('input[name=addr_paymethod]'), function (r) {
      if (k === 'np') { var l = r.id && document.querySelector('label[for="' + r.id + '"]'); return /naver|npay/i.test(r.value) || /네이버\s*페이/.test(l && l.textContent || ''); }
      return r.value === (k === 'post' || k === 'psys' ? 'cash' : k);   // 연구비카드(PSYS)는 무통장입금으로 접수(2026-12-15 결정)
    })[0] || null;
  }
  // 현금영수증: 카페24 기본값이 '신청'이라 칸만 숨기면 신청됨 -> '신청안함'으로 돌림(2026-12-22)
  function noCash() { var r = document.querySelector('input[name=cashreceipt_regist][value="99"]'); if (r && !r.checked) r.click(); }
  function payArea() { return document.getElementById('ec-jigsaw-area-paymethod'); }
  function stamp(ms) { return new Date(ms || Date.now()).toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16); }

  /* 주문 목적(필수) + 화학물질관리법 고지 + 용도제한 내용 */
  function purpose(lims) {
    var pm = payArea(); if (!pm || document.getElementById('s-purpose')) return;
    var esc = window.SIAN.esc;
    var pu = document.createElement('div'); pu.id = 's-purpose'; pu.className = 's-purpose';
    pu.innerHTML = '<h2>주문 목적 <em>필수</em></h2>' +
      '<div class="s-pch">' + ['시험용', '연구용', '검사용'].map(function (v) { return '<label><input type="radio" name="s_purpose" value="' + v + '"> <b>' + v + '</b></label>'; }).join('') + '</div>' +   // 고르는 칸 먼저, NOTICE는 아래(2026-12-20 사용자 지시)
      '<div class="s-pnot"><b>NOTICE · 「화학물질관리법」 제29조의2제1항 및 같은 법 시행규칙 제31조의2에 따른 고지</b>' +
      '<ol><li>시험용·연구용·검사용 시약은 <b>해당 용도로만</b> 사용하여야 합니다.</li><li>취급 시 유해화학물질 취급기준을 준수하여야 합니다.</li>' +
      '<li>판매하는 화학물질이 유해화학물질등에 해당하는지는 상품마다 표시합니다.</li><li>용도제한이 있는 물질은 그 용도로 취급하지 말거나 그 용도로만 취급하여야 합니다.</li></ol>' +
      (lims.length ? '<div class="s-plim"><b>이 주문의 용도제한</b>' + lims.map(function (x) { return '<div>' + esc(x) + '</div>'; }).join('') + '</div>' : '') +
      '위 세 가지 중 주문 목적을 하나 선택해야 결제할 수 있습니다.</div>';
    pm.parentNode.insertBefore(pu, pm);
    pu.addEventListener('change', function () {
      ST.purpose = (pu.querySelector('[name=s_purpose]:checked') || {}).value || '';
      pu.classList.toggle('ok', !!ST.purpose);
      msgLine('구매목적', ST.purpose ? ST.purpose + ' (고지 확인' + (lims.length ? ', 용도제한 확인' : '') + ')' : '');
      applyLock();
    });
  }

  /* 결제수단 한 상자: 카페24 결제수단 목록은 숨기고 입력칸(입금은행·입금자명 등)만 이 상자로 옮김 */
  function payKind() {
    var pm = payArea(); if (!pm || document.getElementById('s-pay')) return;
    var S = window.SIAN;
    var bankOpt = [].slice.call(document.querySelectorAll('#bankaccount option')).filter(function (o) { return o.value && !/선택/.test(o.text) && /\d/.test(o.text); });
    var box = document.createElement('div'); box.id = 's-pay'; box.className = 's-pay';
    // 배치(사용자 지시 2026-12-18): 1줄 = 네이버페이 | 신용카드 | 무통장입금(3등분, 크게), 2줄 = 학교/기관 후불 | 연구비카드전용(PSYS) | 가상계좌 | 계좌이체(4등분). 기본 선택 = 네이버페이
    var has = function (k) { return k === 'np' || payRadio(k); };
    var opt = function (k) { var y = PAYS[k]; return '<label class="p-' + k + '"><input type="radio" name="s_pay" value="' + k + '"><b>' + (k === 'np' ? '<span class="s-nlogo" role="img" aria-label="N pay"></span>' : '') + '<span class="s-pnm">' + y[0] + '</span>' + (k === 'np' && !payRadio('np') ? '<u>승인 대기</u>' : '') + '</b><small>' + y[1] + '</small></label>'; };
    var R1 = ['np', 'card', 'cash'].filter(has), R2 = ['post', 'psys', 'icash', 'tcash'].filter(has);
    box.innerHTML = '<h2>결제수단 <em>필수</em></h2>' +
      '<div class="s-pk s-pk3 s-pr1" style="--n:' + R1.length + '">' + R1.map(opt).join('') + '</div>' +
      (R2.length ? '<div class="s-pk s-pk3 s-pr2" style="--n:' + R2.length + '">' + R2.map(opt).join('') + '</div>' : '') +
      '<div class="s-pdt" hidden></div><p class="s-bi-n s-pyn" hidden>입금자명은 통장에 찍히는 이름과 똑같이 적어 주세요. 이 이름과 금액으로 입금을 자동 확인합니다.</p><p class="s-bi-n s-rcn" hidden>현금영수증 또는 세금계산서는 배송완료 후 <b>주문내역</b>에서 신청할 수 있습니다.</p><p class="s-bi-n s-npn" hidden>결제하기를 누르면 네이버페이 창이 열립니다. 배송지는 이 주문서에 적은 주소를 그대로 씁니다.</p>' +
      '<div class="s-now">' +
      '<p class="s-bi-n s-cdo">법인카드는 할부가 되지 않습니다. 연구비카드는 \'연구비카드전용(PSYS)\'을 골라 주세요.</p>' +
      '<div class="s-pinfo s-psys" hidden><b>연구비카드 결제 안내</b><ul><li>주문이 접수되면 주문서에 적은 <b>휴대폰(문자)과 메일</b>로 결제 청구서를 보냅니다.</li><li>청구서의 링크에서 연구비카드로 결제하면 주문이 확정되고 출고합니다.</li><li>연구비 시스템(RCMS 등) 증빙용 카드 매출전표는 결제 후 청구서 화면에서 받을 수 있습니다.</li></ul></div></div>' +
      '<div class="s-post" hidden>' +
      '<div class="s-pinfo"><b>학교/기관 후불결제 안내</b><ul>' +
      '<li>결제수단은 <b>무통장입금</b>으로 접수되고, 상품을 받은 뒤 <b>출고일로부터 ' + PERIOD + '일 안에</b> 입금합니다.</li>' +
      '<li>주문 후 배송지에 적은 <b>휴대폰(문자)과 이메일</b>로 안내를 보냅니다. 대금 담당자가 따로 있으면 배송 메시지에 적어 주세요.</li>' +
      '<li><b>사업자등록증(고유번호증)</b>을 확인한 뒤 출고합니다.</li>' +
      '<li>현금영수증 또는 세금계산서는 배송완료 후 <b>주문내역</b>에서 신청할 수 있습니다.</li></ul></div>' +
      (haz() ? '<p class="s-bi-n">본인인증(성인)과 사업자등록증은 위 <b>사업자 구매 확인</b>에서 한 번만 받습니다.</p>' : '') + '</div>';
    pm.parentNode.insertBefore(box, pm);
    var dt = box.querySelector('.s-pdt'), ct = pm.querySelector(':scope > .contents');
    [].slice.call(ct ? ct.children : []).forEach(function (e) { if (!e.classList.contains('segment') && !/paymethod-head|card-discount/.test(e.id)) dt.appendChild(e); });
    pm.classList.add('s-pmoff');
    var mn = document.createElement('p'), oe = document.getElementById('oemail1'); mn.className = 's-bi-n'; mn.hidden = true; mn.textContent = '학교/기관 후불결제는 안내 메일을 보내므로 이메일을 꼭 적어 주세요.';
    if (oe) { oe.parentNode.appendChild(mn); oe.addEventListener('input', function () { sync(); }); }
    function sync() {
      ST.pay = (box.querySelector('[name=s_pay]:checked') || {}).value || '';
      [].slice.call(box.querySelectorAll('.s-pk label')).forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
      box.querySelector('.s-now').hidden = !ST.pay || ST.pay === 'post'; box.querySelector('.s-post').hidden = ST.pay !== 'post'; box.querySelector('.s-npn').hidden = ST.pay !== 'np';
      [].forEach.call(box.querySelectorAll('.s-cdo'), function (e) { e.hidden = ST.pay !== 'card'; }); box.querySelector('.s-psys').hidden = ST.pay !== 'psys';
      var pr = ST.pay && payRadio(ST.pay); if (pr && !pr.checked) pr.click();
      if (!haz()) { if (ST.pay === 'post') authGate(); var ab = document.getElementById('s-auth'); if (ab) { ab.hidden = ST.pay !== 'post'; ab.sianSync(); } }   // 후불만: 결제수단 바로 아래에 본인인증·등록증 칸
      box.querySelector('.s-rcn').hidden = ['cash', 'icash', 'tcash'].indexOf(ST.pay) < 0; noCash(); setTimeout(noCash, 300);   // 결제수단을 바꾸면 카페24가 잠시 뒤 '신청'으로 되돌림
      dt.hidden = !ST.pay || ST.pay === 'np' || ST.pay === 'psys';
      box.querySelector('.s-pyn').hidden = ST.pay !== 'post' && ST.pay !== 'cash'; mn.hidden = ST.pay !== 'post';
      if (((ST.pay === 'post' || ST.pay === 'cash') && bankOpt.length === 1) || (ST.pay === 'psys' && bankOpt.length)) { var bs = document.getElementById('bankaccount'); if (bs && bs.value !== bankOpt[0].value) { bs.value = bankOpt[0].value; bs.dispatchEvent(new Event('change')); } }
      if (ST.pay === 'post') {
        postLine();
        msgLine('구매정보', '');
      } else if (ST.pay === 'psys') {   // 카페24 무통장입금 칸(입금자명)은 주문자 이름으로 채움. 직원이 PSYS 가맹점 화면에서 청구서 발송
        var pn2 = document.getElementById('pname'), on2 = document.getElementById('oname') || document.getElementById('rname'); if (pn2 && !pn2.value && on2 && on2.value) pn2.value = on2.value.trim();
        msgLine('결제', '연구비카드(PSYS) 청구서 결제');
        msgLine('구매정보', '');
      } else {
        msgLine('결제', '');
        msgLine('구매정보', '');   // 카드 종류·기관명·필요 서류 칸은 뺌(2026-12-15)
      }
      applyLock();
    }
    box.addEventListener('change', sync); box.addEventListener('input', sync);
    var dnp = box.querySelector('[name=s_pay][value=np]'); if (dnp && payRadio('np') && !ST.pay) { dnp.checked = true; sync(); }   // 기본 = 네이버페이(승인된 경우만)
  }

  /* 유해화학물질과 후불결제(2026-12-22)는 사업자만 구매(개인 불가), 주문할 때 본인인증(성인) + 사업자등록증 제출(사용자 지시 2026-12-12). 등록증은 지금 또는 주문완료 후(같은 날 변경), 둘 다 채워야 결제가 열림.
     ① 본인인증: 카페24 성인인증 화면을 작은 창(#sian-auth, sian_shell.js)으로 열고 통과하면 localStorage에 시각이 남음(비회원도 가능, 주문할 때마다)
     ② 사업자등록증: 상호(성명)·사업자번호(2026-12-14)를 적고 제출 시점(지금 | 주문완료 후)을 고름. 문자·카카오톡·메일로 받음(메일은 등록증 파일의 사업자번호와 맞춰 확인, admin_bizdoc.py)
     주문 메시지 줄 이름 [본인인증] 대기 는 admin_notify.py가 읽으므로 그대로 둠 */
  function authGate() {
    window.SIAN.bizInfo = bizInfoF;
    var pay = document.getElementById('btn_payment'); if (!pay || document.getElementById('s-auth')) return;
    var S = window.SIAN, cnt = ST.hz, post = !haz(), box = document.createElement('div'); box.id = 's-auth'; box.className = 's-auth';
    box.innerHTML = '<b>사업자 구매 확인 · ' + (post ? '학교/기관 후불결제' : '유해화학물질 ' + cnt + '개') + '</b>' +
      '<span>' + (post ? '학교/기관 후불결제는' : '유해화학물질은') + ' <strong>사업자만</strong> 구매할 수 있습니다(개인 구매 불가). 본인인증(성인)은 지금, 사업자등록증은 지금 또는 주문완료 후 제출합니다. 등록증 확인이 끝나야 출고됩니다.</span>' +
      '<div class="s-gs" data-g="adult"><i>1</i><div><strong>본인인증(성인)</strong><em>구매담당자 본인 명의 휴대폰으로 인증합니다. 19세 미만은 주문할 수 없습니다.</em><div class="s-gr"><button type="button">휴대폰 본인인증</button><em class="s-gn"></em></div></div></div>' +
      '<div class="s-gs" data-g="biz"><i>2</i><div><strong>사업자등록증(고유번호증) 제출</strong><em>상호와 사업자번호를 적고, 사업자등록증 사진 또는 PDF를 올려 주세요(10MB 이하).</em>' +
      S.bizForm() + '<div class="s-gw"><label><input type="radio" name="s_bwhen" value="now"> 지금 제출</label><label><input type="radio" name="s_bwhen" value="after"> 주문완료 후 제출하겠습니다</label></div>' +
      '<div class="s-gr s-bnow" hidden>' + S.bizUp() + '</div><em class="s-gn"></em><em>적은 내용과 등록증은 구매자 확인과 판매 기록 보관을 위해서만 쓰며 5년간 보관합니다.</em></div></div>';
    box.classList.add('s-bizf');
    var at = document.getElementById('sian-osum') && document.getElementById('s-pay') || pay; at.parentNode.insertBefore(box, at);   // 결제 상자가 옆에 있으면 본문의 결제 방식 위에
    if (post) { var sp = document.getElementById('s-pay'); sp.parentNode.insertBefore(box, sp.nextSibling); }   // 후불만이면 결제수단 바로 아래
    var A = box.querySelector('[data-g=adult]'), Z = box.querySelector('[data-g=biz]'), an = A.querySelector('.s-gn'), zn = Z.querySelector('.s-gn'), timer = 0;
    var sync = function () {
      var v = S.bizRead(Z), no = Z.querySelector('[data-bf=no]');
      zn.textContent = no.value.replace(/\D/g, '').length >= 10 && !v.no ? '사업자번호를 확인해 주세요' : '';
      var wh = (box.querySelector('[name=s_bwhen]:checked') || {}).value || ''; ST.when = wh; ST.bizv = v.err ? null : { name: v.name, no: v.no }; var su = box.sianUp, upOk = su && !/name|nodoc/.test(su.st || '') && (!su.no || su.no === v.no); ST.bizbad = !!(su && !upOk); ST.biz = v.err ? '' : !wh ? 'when' : wh === 'now' && !upOk ? 'up' : 'ok'; box.querySelector('.s-bnow').hidden = wh !== 'now'; ST.bizerr = v.err || '';   // 번호상이로 올렸거나 올린 뒤 번호를 바꾸면 통과 아님(2026-12-20)
      A.classList.toggle('ok', !!ST.adult); Z.classList.toggle('ok', ST.biz === 'ok'); if (!zn.textContent && ST.biz !== 'ok') zn.textContent = ST.biz === 'when' ? '제출 시점(지금 제출 | 주문완료 후 제출)을 골라 주세요' : ST.biz === 'up' ? (ST.bizbad ? '' : '사업자등록증을 올려 주세요') : (v.err || '');   // 번호상이는 단추 옆 문구만   // 빠진 것 안내(2026-12-20 사용자 지시)
      ST.auth = needBiz() && ST.adult && ST.biz === 'ok' ? 'later' : '';   // later = 등록증 확인 뒤 출고
      postLine();
      msgLine('본인인증', ST.auth ? '완료 ' + stamp(ST.adult) + (post ? ' (학교/기관 후불결제)' : ' (유해화학물질 ' + cnt + '개)') : '');
      msgLine('구매자확인', ST.auth ? v.name + ' / ' + v.no : '');   // 상호(성명) / 사업자번호 -> admin_ledger.py가 읽음(주소 = 배송지, 용도 = 주문 목적)
      var bu = box.sianUp && box.sianUp.at ? box.sianUp : null;
      msgLine('등록증', ST.auth ? (wh === 'now' ? '제출함' + (bu ? ' ' + bu.at + (bu.st ? ' [자동확인 ' + S.BIZST[bu.st] + ']' : '') : '') : '주문완료 후 제출 예정') + ' — 확인 전' : '');   // 제출 시각·자동확인 결과(2026-12-20)   // 확인 전 = 등록증 확인 뒤 출고 -> admin_notify.py 인증대기 알림
      applyLock();
    };
    box.sianSync = sync;
    box.sianAdult = function (t) { ST.adult = t; an.textContent = '✓ 완료 ' + stamp(t); A.querySelector('button').hidden = true; sync(); };
    A.querySelector('button').onclick = function () {
      var start = Date.now(); try { localStorage.removeItem('sian_auth_done'); } catch (e) { }
      var w = window.open(S.P + '/intro/adult_i.html#sian-auth', 'sian_auth', 'width=500,height=860');
      if (!w) { an.textContent = '팝업이 막혀 있습니다. 이 사이트의 팝업을 허용해 주세요.'; return; }
      an.textContent = '열린 창에서 인증을 마쳐 주세요.'; clearInterval(timer);
      timer = setInterval(function () {
        var t = 0; try { t = +(localStorage.getItem('sian_auth_done') || 0); } catch (e) { }
        if (t >= start) { clearInterval(timer); try { localStorage.removeItem('sian_auth_done'); } catch (e) { } box.sianAdult(t); }
        else if (w.closed) { clearInterval(timer); an.textContent = '인증이 끝나지 않았습니다. 다시 눌러 주세요.'; }
      }, 500);
    };
    box.addEventListener('input', sync); box.addEventListener('change', sync);
    box.addEventListener('sian-bizup', function (e) { box.sianUp = (e && e.detail) || true; sync(); });   // 올리기 성공하면 '지금 제출' 완료
  }

  /* 비회원 주문조회(2026-12-22 사용자 지시: 로그인창 없이 주문내역): 카페24는 비회원에게 주문번호만으로 내역을 열지 않음(비밀번호 확인 필수, 12-22 확인).
     -> 카페24 비회원 조회 화면(member_passport_order.html, 같은 도메인)을 작은 창에 열고 주문자명·주문번호를 채움. 손님은 비밀번호만 넣음(비밀번호는 우리가 읽거나 저장하지 않음). 통과하면 주문내역으로 */
  function guestOrder(no, nm) {
    var P = window.SIAN.P, w = document.createElement('div'); w.id = 'sian-guest'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', '비회원 주문조회');
    w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,39,71,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    w.innerHTML = '<div style="position:relative;width:460px;max-width:100%;height:520px;max-height:100%;background:#fff;border-radius:14px;overflow:hidden"><button type="button" aria-label="닫기" style="position:absolute;right:8px;top:8px;z-index:2;width:40px;height:40px;border:0;background:none;font-size:24px;line-height:1;color:#0f2747;cursor:pointer">×</button><iframe title="비회원 주문조회" style="width:100%;height:100%;border:0"></iframe></div>';
    var f = w.querySelector('iframe'), close = function () { w.remove(); document.removeEventListener('keydown', key); }, key = function (e) { if (e.key === 'Escape') close(); };
    w.querySelector('button').onclick = close; w.onclick = function (e) { if (e.target === w) close(); }; document.addEventListener('keydown', key);
    f.onload = function () {
      var d, u; try { d = f.contentDocument; u = f.contentWindow.location; } catch (e) { location.href = P + '/myshop/order/list.html'; return; }
      if (!u || u.href === 'about:blank') return;
      if (!/member_passport_order/.test(u.pathname)) { location.href = /\/(protected|member)\//.test(u.pathname) ? u.href : P + '/myshop/order/list.html'; return; }   // 통과 -> 주문내역, '로그인으로 돌아가기' -> 로그인
      var st = d.createElement('style'); st.textContent = '#ecpp_back,#ecpp_home{display:none!important}'; d.head.appendChild(st);
      var a = d.getElementById('order_name'), b = d.getElementById('order_id'), c = d.getElementById('order_password'), typed = false;
      [a, b].forEach(function (x) { if (x) x.addEventListener('keydown', function () { typed = true; }); });
      var fill = function () { if (typed) return; [[a, nm], [b, no]].forEach(function (x) { if (x[0] && x[1] && x[0].value !== x[1]) { x[0].value = x[1]; x[0].dispatchEvent(new Event('input', { bubbles: true })); x[0].dispatchEvent(new Event('change', { bubbles: true })); } }); };
      fill(); setTimeout(fill, 400); setTimeout(fill, 1200);   // 브라우저 자동 채움이 주문번호 칸에 로그인 아이디를 넣는 것을 되돌림
      if (c) c.focus();
    };
    f.src = P + '/protected/member_passport_order.html?noMemberOrder=T&returnUrl=' + encodeURIComponent('/myshop/order/list.html');
    document.body.appendChild(w);
  }

  /* 주문 완료: 단계 03 + 후불·사업자등록증 안내 */
  function orderResult() {
    var S = window.SIAN, esc = S.esc;
    var c0 = document.getElementById('contents') || document.body;
    var L = {}; try { L = JSON.parse(sessionStorage.getItem('sian_last_order') || '{}'); } catch (e) { }
    if (L.t && Date.now() - L.t > 3600e3) L = {};
    var no = ((document.body.innerText || '').match(/\b(20\d{6}-\d{7})\b/) || [])[1] || '';
    document.documentElement.classList.add('sian-order', 'sian-ores')   // sian-ores: 아래 카페24 주문 내용도 같은 카드 모양(2026-12-18);
    var h0 = document.createElement('div'); h0.id = 'sian-cart-head';
    var html = '<div class="s-ct"><h1>주문 완료</h1><ol class="s-steps2"><li><b>01</b>장바구니</li><li><b>02</b>주문서 작성</li><li class="on"><b>03</b>주문 완료</li></ol></div>' +
      '<div class="s-odone"></div>';
    // 결제수단: 주문서에서 고른 값, 없으면(다른 창에서 돌아옴) 카페24 결과 화면 글자로
    var tx = document.body.innerText || '', pk = L.pay || (/네이버\s*페이/.test(tx) ? 'np' : /무통장/.test(tx) ? 'cash' : /가상계좌/.test(tx) ? 'icash' : /계좌이체/.test(tx) ? 'tcash' : /휴대폰\s*결제/.test(tx) ? 'cell' : /카드/.test(tx) ? 'card' : ''), wait = pk === 'cash' || pk === 'icash', post = pk === 'post';
    var psys = pk === 'psys', step = [[post || !pk ? '주문 접수' : psys ? '청구서 결제 대기' : wait ? '입금 대기' : '결제 완료', wait || psys ? 'w' : 'y']]; if (L.auth === 'later') step.push([L.when === 'now' ? '사업자등록증 확인 중' : '사업자등록증 제출 필요', L.when === 'now' ? '' : 'w']); step.push(['출고', ''], ['배송 완료', '']); if (post) step.push(['출고 후 ' + PERIOD + '일 안에 입금', '']);
    // 2026-12-18 사용자 지시: 단계 줄 바로 아래 4칸 요약이 단계와 짝처럼 보여 헷갈림 -> 손님이 할 일은 '해 주실 일' 상자로 묶어 눈에 띄게, 주문 정보는 그 아래 목록으로
    var todo = [], bank = (tx.match(/([가-힣A-Z]+은행)\s*[:：]?\s*(\d[\d-]{7,}\d)/) || []), amt = (tx.match(/(?:최종\s*|총\s*)?결제\s*(?:예정\s*)?금액\s*([\d,]+)\s*원/) || [])[1];
    if (bank[2] && /기업/.test(bank[1]) && /^\d{14}$/.test(bank[2])) bank[2] = bank[2].replace(/^(\d{3})(\d{6})(\d{2})(\d{3})$/, '$1-$2-$3-$4');   // 기업은행 14자리는 3-6-2-3(토스페이먼츠 안내 문자와 같게, 2026-12-19). 다른 은행 자리 나눔은 확인 못 해 숫자 그대로
    // 가상계좌는 주문마다 새로 발급되는 계좌라 무통장입금(우리 계좌)과 헷갈리지 않게 '가상계좌'·입금 기한을 적음(2026-12-19 사용자 지시). 가상계좌 예금주는 확인 못 해 적지 않음
    var vdue = pk === 'icash' ? ((tx.match(/(20\d\d년\s*\d+월\s*\d+일(?:\s*\([^)]*\))?)\s*까지/) || [])[1] || '') : '';
    // 입금 정보는 한 표에(2026-12-22 사용자 지시: 금액·계좌번호·예금주·입금자명이 깔끔히 보이게, 문장마다 줄바꿈). 안내 메일의 표와 같은 이름·순서
    var payer = (L.post || {}).payer || (tx.match(/입금자\s*[:：]\s*([^,\n]+)/) || [])[1] || '';
    var dep = function (due) {
      var X = [['입금금액', amt ? esc(amt) + '원' : '', 'm'], ['입금은행', esc(bank[1] || '')], [pk === 'icash' ? '가상계좌번호' : '계좌번호', esc(bank[2] || ''), 'k'], ['예금주', pk === 'icash' ? '' : '주식회사 세마리토끼 센츄리'], ['입금자명', pk === 'icash' ? '' : esc(payer.trim()), 'k'], ['입금기한', due]];
      return '<span class="s-dep">' + X.filter(function (x) { return x[1]; }).map(function (x) { return '<i>' + x[0] + '</i><b class="' + (x[2] || '') + '">' + x[1] + '</b>'; }).join('') + '</span>';
    }, ln = function (X) { return '<span class="s-tl">' + X.filter(Boolean).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span>'; }, RC = '현금영수증 또는 세금계산서는 배송완료 후 <b>주문내역</b>에서 신청할 수 있습니다.';
    if (wait) todo.push(['입금', dep(vdue ? esc(vdue) + '까지' : '') + ln([pk === 'icash' ? '이 주문 전용 계좌입니다. 입금금액을 똑같이 보내 주세요.' : '입금자명과 금액이 위와 똑같아야 입금이 자동으로 확인됩니다.', vdue && '기한이 지나면 주문이 자동 취소됩니다.', RC])]);
    if (psys) todo.push(['청구서 결제', '주문서에 적은 휴대폰(문자)과 메일로 결제 청구서를 보냅니다. 청구서의 링크에서 연구비카드로 결제하면 출고합니다.']);
    // 예시 카드에는 이번 주문의 번호·날짜·첫 상품을 넣음(2026-12-22: 예전 시험 주문번호가 고정으로 보였음)
    var gno = (String(no || '').match(/^\d{8}-\d+$/) || [''])[0], gn = document.querySelector('#mCafe24Order .prdName, #frm_order_result .prdName'), ga = tx.match(/상품구매금액\s*[:：]\s*([\d,]+)\s*원/), gq = tx.match(/수량\s*[:：]\s*(\d+)\s*개/),
      gp = [gn ? gn.textContent.replace(/\s+/g, ' ').trim() : '주문한 상품', ga ? ga[1] + '원' + (gq ? ' (' + gq[1] + '개)' : '') : ''];
    if (L.auth === 'later' && L.when !== 'now') todo.push(['사업자등록증 제출', '<figure class="s-guide s-gmw"><div class="s-gm" role="img" aria-label="주문내역 화면 예시: 사업자등록증 제출하기 단추"><div class="s-gm-h"><div class="s-gm-t"><div class="s-gm-st">' + (wait || post || psys ? '입금전' : '상품준비중') + '</div><div class="s-gm-dt">' + (gno ? gno.replace(/^(\d{4})(\d\d)(\d\d)-.*$/, '$1-$2-$3') : '주문일') + '</div><div class="s-gm-no">(' + (gno || '주문번호') + ')</div><div class="s-gm-more">상세보기 ›</div></div><div class="s-gm-b"><div class="s-gm-r">사업자등록증 제출하기</div><div>견적서 PDF</div><div>거래명세서 PDF</div></div></div><div class="s-gm-p"><img src="' + S.U('shop/guide_bottle.jpg') + '" alt=""><div><div class="s-gm-nm">' + esc(gp[0]) + '</div><div class="s-gm-pr">' + esc(gp[1]) + '</div></div></div><div class="s-gm-k">주문내역 페이지</div></div></figure>사업자등록증(고유번호증)을 확인한 뒤 출고합니다.<small>' + '<b>주문내역</b> 페이지' + (L.member ? '' : '(주문번호 · 비회원 주문 비밀번호)') + '에서 <b>사업자등록증 제출하기</b> 버튼을 눌러 올려 주세요.</small>' +
      '<a class="s-bizgo s-golist" href="' + S.P + '/myshop/order/list.html">' + (L.member ? '주문내역으로 가기' : '사업자등록증 제출하러 가기') + '</a>' +
      '']);   // 2026-12-21 그림은 글 앞에 두고 오른쪽 띄움(캡션 없음, 사용자 지시). 그 전: 단추는 비회원도 주문조회(list)로. 그림 = 제출 단추 주황 테두리 + 빈 곳에 남색 타원 '주문조회 페이지'(사용자 지시, 시안 E2)   // 주문완료에서 바로 올리지 않고 주문내역에서 제출하도록 안내 + 실제 화면 그림(2026-12-19 사용자 지시)
    if (post) todo.push(['출고 후 ' + PERIOD + '일 안에 입금', dep('상품을 받은 뒤 출고일로부터 ' + PERIOD + '일 안') + ln(['입금자명과 금액이 위와 똑같아야 입금이 자동으로 확인됩니다.', '배송지에 적은 휴대폰(문자)과 이메일로도 안내를 보냅니다.', RC])]);
    var info = L.t ? [['결제수단', (PAYS[pk] || [''])[0]], ['주문 목적', esc(L.purpose || '')]].concat(L.auth ? [['본인인증(성인)', L.adult ? '완료 ' + stamp(L.adult) : ''], ['사업자등록증', L.when === 'now' ? '보냄 — 확인 뒤 출고' : '아직 안 보냄']] : []) : [];
    var done = '<strong>' + (post ? '후불 주문이 접수되었습니다' : psys ? '주문이 접수되었습니다. 청구서로 결제해 주세요' : wait ? '주문이 접수되었습니다. 입금해 주세요' : pk ? '결제가 완료되었습니다' : '주문이 접수되었습니다') + '</strong>' + (no ? '<span>주문번호 <b>' + esc(no) + '</b></span>' : '') +
      '<ol>' + step.map(function (x) { return '<li class="' + x[1] + '">' + x[0] + '</li>'; }).join('') + '</ol>' +
      (todo.length ? '<div class="s-todo"><b>주문을 마치려면 해 주실 일 ' + todo.length + '가지</b>' + todo.map(function (x, i) { return '<div class="s-td"><i>' + (i + 1) + '</i><div><strong>' + x[0] + '</strong><span>' + x[1] + '</span></div></div>'; }).join('') + '</div>' : '') +
      (info.length ? '<dl class="s-oinfo"><dt class="s-oih">주문 정보</dt>' + info.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>' : '') +
      '<p><a class="s-golist" href="' + S.P + '/myshop/order/list.html">' + (L.member ? '주문내역 보기' : '주문내역') + '</a><a href="' + S.P + '/">쇼핑 계속하기</a></p><small>시약은 시험용, 연구용, 검사용으로만 사용해 주세요.' + (L.t && !L.member ? ' 비회원은 주문번호와 주문서에 적은 비밀번호로 조회합니다.' : '') + '</small>';
    h0.innerHTML = html; h0.querySelector('.s-odone').innerHTML = done;
    if (L.t && !L.member && no) [].forEach.call(h0.querySelectorAll('.s-golist'), function (a) { a.addEventListener('click', function (e) { e.preventDefault(); guestOrder(no, L.nm || ''); }); });
    // 등록증 안내 예시(2026-12-21): 주문조회 카드를 600px 폭 HTML로 그리고 칸 폭에 맞춰 zoom(그림보다 글자가 또렷함, 사용자 지시)
    var gfit = function () { [].forEach.call(h0.querySelectorAll('.s-gm'), function (g) { var w = g.parentNode.clientWidth; if (w) g.style.zoom = Math.min(1, w / 600); }); };   // 화면에 붙기 전에는 폭이 0이라 줄지 않고 상자 밖으로 넘침 -> 붙인 뒤 부름(2026-12-22)
    window.addEventListener('resize', gfit);
    // 아래 카페24 '결제수단' 칸: 계좌가 두 번 나오고 입금 금액이 없음 -> 계좌 한 번 + 입금 금액 + 입금자명(2026-12-18 사용자 지시)
    try {
      var pd = [].filter.call(document.querySelectorAll('#mCafe24Order .pannelArea'), function (p) { var t = p.querySelector('.title h2'); return t && /결제수단/.test(t.textContent); })[0], td = pd && pd.querySelector('td'), md = td && td.querySelector('.methodDetail');
      if (wait && md && bank[1]) {
        var who = (md.textContent.match(/입금자\s*[:：]\s*([^,\n]+)/) || [])[1] || '';
        [].slice.call(td.childNodes).forEach(function (n) { if (n.nodeType === 3) n.remove(); });
        md.innerHTML = (pk === 'icash' ? '<b class="s-pmn">가상계좌</b> <b>' + esc(bank[1] + ' ' + bank[2]) + '</b> (이 주문 전용 계좌)' : '<b class="s-pmn">무통장입금</b> <b>' + esc(bank[1] + ' ' + bank[2]) + '</b> (예금주 주식회사 세마리토끼센츄리)') + '<br>입금 금액 <b class="s-amt">' + esc(amt || '') + '원</b>' + (vdue ? ' · 입금 기한 <b>' + esc(vdue) + '</b>까지(지나면 자동 취소)' : '') + (who ? ' · 입금자명 ' + esc(who.trim()) : '');
        if (!amt) md.innerHTML = md.innerHTML.replace(/<br>입금 금액 <b class="s-amt">원<\/b>( · )?/, '<br>');
      }
    } catch (e) { }
    var fr = document.getElementById('frm_order_result'), sh = document.getElementById('sian-head');   // 주문 완료는 #contents가 없음 -> 주문 결과 양식 앞(머리글 아래)
    if (fr) fr.parentNode.insertBefore(h0, fr); else if (sh) sh.parentNode.insertBefore(h0, sh.nextSibling); else c0.insertBefore(h0, c0.firstChild);
    gfit(); setTimeout(gfit, 300);
    // 이미 신청한 증빙(주문서에서 현금영수증 신청 등): 카페24 단추는 누르면 '이미 신청' 경고만 냄 -> 단추 대신 상태 글(사용자 지시 2026-12-20)
    [].forEach.call(document.querySelectorAll('a'), function (x) {
      var k = x.textContent.trim(), m = (x.getAttribute('onclick') || '').match(/alert\('([^']+)'\)/); if (!m || !/^(현금영수증 신청|세금계산서 신청)$/.test(k)) return;
      // 2026-12-21 사용자 지시: 신청한 쪽은 'OO 발행 요청됨', 다른 쪽 단추는 흐리게 눌리지 않게 두고 옆에 이유
      var t = document.createElement('span'); t.className = 's-pst';
      if (/이미/.test(m[1])) { t.textContent = k.replace(' 신청', '') + ' 발행 요청됨'; x.parentNode.replaceChild(t, x); return; }
      x.classList.add('s-dis'); x.removeAttribute('onclick'); x.removeAttribute('href'); x.setAttribute('aria-disabled', 'true');
      t.className = 's-pnote'; t.textContent = /중복/.test(m[1]) ? (/세금계산서/.test(k) ? '현금영수증 발행 요청됨 · 세금계산서는 발행 안 함' : '세금계산서 발행 요청됨 · 현금영수증은 발행 안 함') : m[1];
      x.parentNode.insertBefore(t, x.nextSibling);
    });
    // 연구비카드(PSYS)는 카페24에 무통장으로 접수돼 현금영수증·세금계산서 신청 단추가 나옴 -> 카드 결제라 둘 다 숨기고 안내 글(사용자 지시 2026-12-21)
    if (psys) { var pn = 0; [].forEach.call(document.querySelectorAll('a'), function (x) { if (!/^(현금영수증 신청|세금계산서 신청)$/.test(x.textContent.trim())) return;
      if (!pn++) { var t = document.createElement('span'); t.className = 's-pst'; t.textContent = '연구비카드 결제는 카드매출전표가 증빙입니다(현금영수증·세금계산서 발행 안 함)'; x.parentNode.insertBefore(t, x); }
      x.style.display = 'none'; }); }
    try { sessionStorage.removeItem('sian_last_order'); sessionStorage.removeItem('sian_try'); } catch (e) { }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
