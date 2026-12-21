/* 견적서·거래명세서 PDF (사용자 지시 2026-12-12). 양식 = 사용자가 준 '0견적서_세마리토끼_….xlsx'의 견적서·거래명세서 시트.
   - 견적서: 장바구니·주문내역 / 거래명세서: 주문내역에서만. 주문(장바구니) 하나에 한 부
   - sian_basket.js·sian_myorder.js가 단추를 누를 때 이 파일을 불러 SIAN.docs.open(종류, 자료)를 부름
   - 손님 브라우저에서 A4 그림을 그려 PDF로 저장(서버로 보내는 것 없음). 품목이 많으면 여러 쪽
   - 금액: 사이트 가격은 부가세 포함 -> 공급가액 = 줄 금액/1.1 반올림, 세액 = 합계 - 공급가총액(합계가 결제금액과 항상 같게) */
(function () {
  var S = window.SIAN = window.SIAN || {}; if (S.docs) return;
  // 공급자 정보는 여기 한 곳. 2026-12-21 사용자 지시로 ㈜세마리토끼 -> ㈜세마리토끼센츄리(쇼핑몰·ETAX 사업자와 같게), 주소는 원래 양식 주소 유지(사용자 지시)
  var SUP = { no: '549-85-01874', name: '㈜세마리토끼센츄리', ceo: '임현영', addr: '서울특별시 구로구 디지털로33길 55 이앤씨벤처드림타워2차 1104호', tel: '010-2135-5533' };
  var VALID = 14;      // 견적 유효기간(일) - 양식: 11/16 견적, 11/30까지
  var W = 785.4, H = 1110.9, K = 2.6, ROWS = 20, LAST = 17;   // 좌표 = 95dpi, K배로 그림(약 250dpi). 마지막 쪽은 18번 줄이 반품 안내라 17줄까지
  var FONT = '"Malgun Gothic","Noto Sans KR","Apple SD Gothic Neo",sans-serif';
  var won = function (n) { return Math.round(n).toLocaleString('ko-KR'); };
  var kdate = function (d) { return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };
  var num = function (t) { return +String(t || '').replace(/[^0-9]/g, '') || 0; };

  /* rows = [{name, spec, qty, unit, sum}](부가세 포함) -> 공급가액 줄과 합계 */
  function calc(rows) {
    var sup = 0, tot = 0, L = rows.map(function (r) { var s = Math.round(r.sum / 1.1); sup += s; tot += r.sum; return { name: r.name, spec: r.spec || '', qty: r.qty, unit: r.qty ? Math.round(r.unit / 1.1) : null, sup: s }; });
    return { rows: L, supply: sup, vat: tot - sup, total: tot };
  }
  function pagesOf(L) { var out = [], i = 0; while (L.length - i > LAST) { var n = Math.min(ROWS, L.length - i); out.push(L.slice(i, i + n)); i += n; } out.push(L.slice(i)); return out; }

  function draw(kind, D, C, part, pi, pn, seal) {
    var est = kind === 'est', cv = document.createElement('canvas'); cv.width = Math.round(W * K); cv.height = Math.round(H * K);
    var x = cv.getContext('2d'); x.scale(K, K); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'middle';
    var line = function (x1, y1, x2, y2, w) { x.lineWidth = w || 1; x.strokeStyle = '#000'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
    // 칸 안 글자: 넘치면 줄이고, 그래도 넘치면 두 줄
    var text = function (t, x1, x2, y, o) {
      o = o || {}; t = String(t == null ? '' : t); if (!t) return; var sz = o.size || 14, pad = o.pad == null ? 4 : o.pad, mw = x2 - x1 - pad * 2, f = function (z) { x.font = (o.bold ? '700 ' : '400 ') + z + 'px ' + FONT; };
      x.fillStyle = o.color || '#000'; f(sz); var min = o.min || 8, lines = [t];
      while (x.measureText(t).width > mw && sz > (o.two ? 10.5 : min)) { sz -= .5; f(sz); }
      if (o.two && x.measureText(t).width > mw) {
        sz = 9.5; f(sz);
        var split = function () { var a = '', k = 0; while (k < t.length && x.measureText(a + t[k]).width <= mw) a += t[k++]; if (k < t.length) { var sp = a.lastIndexOf(' '); if (sp > a.length * .5) { a = a.slice(0, sp); k = sp; } } return [a, t.slice(k).trim()]; };
        lines = split(); while (x.measureText(lines[1]).width > mw && sz > 6.5) { sz -= .5; f(sz); lines = split(); }
        if (x.measureText(lines[1]).width > mw) { while (x.measureText(lines[1] + '…').width > mw) lines[1] = lines[1].slice(0, -1); lines[1] += '…'; }
      }
      x.textAlign = o.align || 'center'; var px = o.align === 'left' ? x1 + pad : o.align === 'right' ? x2 - pad : (x1 + x2) / 2;
      lines.forEach(function (s, i) { x.fillText(s, px, y + (lines.length > 1 ? (i - .5) * (sz + 1.5) : 0)); });
    };
    var spread = function (t, x1, x2, y) { x.font = '400 14px ' + FONT; x.fillStyle = '#000'; x.textAlign = 'center'; var a = x1 + 12, b = x2 - 12; for (var i = 0; i < t.length; i++) x.fillText(t[i], a + (b - a) * i / (t.length - 1), y); };
    var X = [52, 121, 299, 390, 463, 607, 752];
    x.fillStyle = '#ff0'; x.fillRect(121, 275, 224, 40);
    text(est ? '견 적 서' : '거래명세서', 0, W, 121, { size: 40, bold: true });
    // 왼쪽 위: 날짜·문구·받는 곳·합계금액
    text(kdate(D.date), 52, 299, 175); text(est ? '아래와 같이 견적합니다.' : '아래와 같이 거래하였습니다.', 52, 299, 214);
    text(D.to ? D.to + ' 귀하' : '', 52, 299, 254, { bold: true, size: 15 }); line(52, 275, 299, 275, 2.4);
    text('합계금액', 52, 121, 295); text(won(C.total) + ' 원정', 121, 345, 295, { align: 'right', size: 15, pad: 12 });
    // 공급자 표
    ['공', '급', '자'].forEach(function (c, i) { text(c, 345, 390, 213 + i * 22); });
    [['등록번호', 175], ['사 업 장', 255], [est ? '연락처' : '전화번호', 295]].forEach(function (a) { text(a[0], 390, 463, a[1]); });
    text('상     호', 390, 463, 205); text('(법인명)', 390, 463, 225);
    text(SUP.no, 463, 752, 175); text(SUP.name, 463, 607, 215); text('성명', 607, 680, 215); text(SUP.ceo, 680, 752, 215, { align: 'left', pad: 14 });
    text(SUP.addr, 463, 752, 255, { min: 7 }); text(SUP.tel, 463, 752, 295);
    [195, 235, 275].forEach(function (y) { line(390, y, 752, y); }); line(390, 155, 390, 315); line(463, 155, 463, 315); line(607, 195, 607, 235); line(680, 195, 680, 235);
    x.lineWidth = 2.4; x.strokeRect(345, 155, 407, 160);
    // 품목 표
    var Y0 = 340, RH = 24, last = pi === pn - 1;
    ['번호', '품명', '규격', '수량', est ? '단가(공급가액)' : '단가', '공급가액'].forEach(function (t, i) { text(t, X[i], X[i + 1], 328, { bold: true }); });
    line(52, 338, 752, 338); line(52, 341, 752, 341);
    for (var r = 0; r < ROWS; r++) {
      var y = Y0 + 1 + RH * r + RH / 2, it = part[r], base = D.first[pi];
      text(base + r + 1, X[0], X[1], y);
      if (it) {
        text(it.name, X[1], X[2], y, { align: 'left', two: true }); text(it.spec, X[2], X[3], y, { min: 7 });
        if (it.qty) { text(it.qty, X[3], X[4], y); text(won(it.unit), X[4], X[5], y, { align: 'right', pad: 8 }); }
        text((it.sup < 0 ? '-' : '') + won(Math.abs(it.sup)), X[5], X[6], y, { align: 'right', pad: 8 });
      } else if (last && r === LAST) text('*단순변심에 의한 반품은 불가합니다.', X[1], X[3], y, { align: 'left' });
      if (r) line(52, Y0 + 1 + RH * r, 752, Y0 + 1 + RH * r);
    }
    var YB = Y0 + 1 + RH * ROWS; line(52, YB, 752, YB); line(52, YB + 3, 752, YB + 3);
    for (var c = 1; c < 6; c++) {
      if (c === 2 && last) { line(X[2], 315, X[2], Y0 + 1 + RH * LAST); line(X[2], Y0 + 1 + RH * (LAST + 1), X[2], YB); }
      else line(X[c], 315, X[c], YB);
    }
    // 합계 3줄
    var T = YB + 3, TH = 32;
    if (last) { x.fillStyle = '#ff0'; x.fillRect(X[5], T + TH * 2, X[6] - X[5], TH); }
    text('비고 :', X[0], X[1], T + TH / 2);
    if (D.order) { text('주문번호', X[1], X[2], T + TH / 2, { align: 'left', size: 12 }); text(D.order, X[1], X[2], T + TH * 1.5, { align: 'left', size: 12 }); }
    ['공급가총액', '세액(부가가치세)', '합계금액'].forEach(function (t, i) {
      var y = T + TH * i + TH / 2; spread(t, X[2], X[5], y);
      if (last) { text('₩', X[5], X[6], y, { align: 'left', pad: 8 }); text(won([C.supply, C.vat, C.total][i]), X[5], X[6], y, { align: 'right', pad: 8 }); } else if (i === 2) text('다음 쪽에 계속', X[5], X[6], y, { size: 12 });
      if (i) line(52, T + TH * i, 752, T + TH * i);
    });
    var E = T + TH * 3; line(X[1], T, X[1], E); line(X[2], T, X[2], E); line(X[5], T, X[5], E);
    x.lineWidth = 2.4; x.strokeRect(52, 315, 700, E - 315);
    if (est) {
      var u = new Date(D.date); u.setDate(u.getDate() + VALID);
      text('※ 상기 견적 금액은 예고없이 변동될 수 있습니다.', 52, 500, E + 18, { align: 'left', pad: 2 }); text('※ 유효기간 : ' + kdate(u), 52, 500, E + 48, { align: 'left', pad: 2 });
    }
    text(SUP.name, 400, 690, E + 35, { size: 27, bold: true, align: 'right' });
    if (pn > 1) text((pi + 1) + ' / ' + pn, 0, W, H - 40, { size: 12 });
    if (seal) { x.globalCompositeOperation = 'multiply'; x.drawImage(seal, 692, 185, 60, 60); x.drawImage(seal, 688, E + 5, 60, 60); x.globalCompositeOperation = 'source-over'; }
    return cv;
  }

  /* 그림(JPEG) 여러 장 -> PDF 파일 */
  function pdf(jpgs, w, h) {
    var enc = new TextEncoder(), parts = [], pos = 0, off = [], n = jpgs.length;
    var add = function (b) { if (typeof b === 'string') b = enc.encode(b); parts.push(b); pos += b.length; };
    var obj = function (i, f) { off[i] = pos; add(i + ' 0 obj\n'); f(); add('\nendobj\n'); };
    add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, function () { add('<</Type/Catalog/Pages 2 0 R>>'); });
    obj(2, function () { add('<</Type/Pages/Count ' + n + '/Kids[' + jpgs.map(function (_, i) { return (3 + i * 3) + ' 0 R'; }).join(' ') + ']>>'); });
    jpgs.forEach(function (j, i) {
      var p = 3 + i * 3, c = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
      obj(p, function () { add('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ' + (p + 2) + ' 0 R>>>>/Contents ' + (p + 1) + ' 0 R>>'); });
      obj(p + 1, function () { add('<</Length ' + c.length + '>>stream\n' + c + '\nendstream'); });
      obj(p + 2, function () { add('<</Type/XObject/Subtype/Image/Width ' + w + '/Height ' + h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + j.length + '>>stream\n'); add(j); add('\nendstream'); });
    });
    var x = pos, N = 3 + n * 3; add('xref\n0 ' + N + '\n0000000000 65535 f \n');
    for (var i = 1; i < N; i++) add(('0000000000' + off[i]).slice(-10) + ' 00000 n \n');
    add('trailer<</Size ' + N + '/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  function loadSeal() { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = S.U('shop/seal.png'); }); }

  function make(kind, D) {   // -> Promise<Blob>
    var C = calc(shipRow(foldDc(D.rows))), P = pagesOf(C.rows), n = 0; D.first = P.map(function (p) { var a = n; n += p.length; return a; });
    return loadSeal().then(function (seal) {
      if (!seal) throw new Error('도장 그림을 읽지 못했습니다');
      var cvs = P.map(function (p, i) { return draw(kind, D, C, p, i, P.length, seal); });
      return Promise.all(cvs.map(function (c) { return new Promise(function (ok) { c.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }); }, 'image/jpeg', .9); }); })).then(function (j) { return pdf(j, cvs[0].width, cvs[0].height); });
    });
  }

  /* 주문상세 화면(문서) -> 자료. 사은품·취소 내역 표는 읽지 않음 */
  function fromOrder(doc, I) {
    var row = function (label) { var th = [].slice.call(doc.querySelectorAll('th')).filter(function (e) { return e.textContent.trim() === label && !e.closest('.displaynone'); })[0]; return th ? th.parentNode.querySelector('td').textContent.trim() : ''; };
    var prds = [].slice.call(doc.querySelectorAll('.xans-myshop-orderhistorydetailbasic .prdBox, .xans-myshop-orderhistorydetailindividual .prdBox')).filter(function (b) { return !b.closest('.displaynone'); });
    var rows = prds.map(function (b) {
      var q = num((b.querySelector('strong[title="수량"]') || {}).textContent) || 1, a = num((b.querySelector('[title="상품구매금액"] strong') || {}).textContent);
      return Object.assign(item(b, I), { qty: q, sum: a, unit: a / q });
    });
    if (!rows.length) return null;
    var goods = num(row('상품 금액')), sum = function () { return rows.reduce(function (t, r) { return t + r.sum; }, 0); };
    if (goods && sum() !== goods) {   // '상품구매금액'이 1개 값으로 나오는 경우
      var alt = rows.reduce(function (t, r) { return t + r.sum * r.qty; }, 0);
      if (alt === goods) rows.forEach(function (r) { r.unit = r.sum; r.sum *= r.qty; });
      else return null;
    }
    // 2026-12-21: 주문상세 표에서 '배송비' 줄이 숨겨지고(displaynone) '총 주문금액 > 내역보기' 안의 <strong class=term>배송비</strong><span class=desc>로 옮겨짐 -> 둘 다 읽음
    var term = function (label) { var t = [].slice.call(doc.querySelectorAll('strong.term')).filter(function (e) { return e.textContent.trim() === label; })[0], v = t && t.nextElementSibling; return v ? v.textContent.trim() : ''; };
    var ship = (num(row('배송비')) + num(row('지역별 배송비'))) || (num(term('배송비')) + num(term('지역별 배송비')));
    if (ship) rows.push({ name: '배송비', qty: 0, sum: ship });
    var h = [].slice.call(doc.querySelectorAll('h3')).filter(function (e) { return e.textContent.trim() === '총 할인금액'; })[0], dc = (h && num((h.parentNode.querySelector('p') || {}).textContent)) || num(row('총 할인금액'));   // 2026-12-21: 총 할인금액이 표의 th 줄로 바뀜
    if (dc) rows.push({ name: '할인', qty: 0, sum: -dc });
    var d = (row('주문일자').match(/(\d{4})-(\d\d)-(\d\d)/) || []), no = (row('주문번호').match(/20\d{6}-\d{7}/) || [''])[0];
    return { rows: rows, order: no, date: d[1] ? new Date(+d[1], d[2] - 1, +d[3]) : new Date(), to: row('주문자'), state: (function () { var th = [].slice.call(doc.querySelectorAll('th')).filter(function (e) { return e.textContent.trim() === '주문처리상태' && !e.closest('.displaynone'); })[0], td = th && th.parentNode.querySelector('td'); if (!td) return ''; td = td.cloneNode(true); [].forEach.call(td.querySelectorAll('a,button'), function (x) { x.remove(); }); return td.textContent.replace(/\s+/g, ' ').trim(); })() };   // 상태 칸의 '주문취소'·'취소신청' 단추 글자는 빼고 읽음(2026-12-19: 배송완료 주문이 '취소된 주문'으로 잘못 막힘)
  }
  function item(b, I) {   // 상품 줄 -> 품명(첫 국문·영문·함량), 규격(포장)
    var a = b.querySelector('a[href*="product_no="], .prdName a'), m = a && (a.getAttribute('href') || '').match(/product_no=(\d+)|\/(\d+)\/category\//), o = (I || {})[m && (m[1] || m[2])] || {};
    var nm = o.nm || ((b.querySelector('.prdName') || {}).textContent || '').replace(/\s+/g, ' ').trim(), pk = o.pack || '';
    if (pk && nm.slice(-pk.length) === pk) nm = nm.slice(0, -pk.length).trim();
    return { name: nm, spec: pk, sup: (String(o.pk || '').match(/^(SJ|DJ|DSP)_/) || [''])[0] };   // sup = 공급사(배송비 건수)
  }

  // 배송비는 모두 합쳐 한 줄: 배송비 | 건 | 공급사 수(사용자 지시 2026-12-14, 예: 두 곳이면 2) | 1건 단가 | 금액. 견적서·거래명세서의 항목과 금액은 같음 (사용자 지시 2026-12-13)
  // 할인 줄은 따로 안 보이고 상품 금액에 나눠 넣음(사용자 지시 2026-12-21: 상품금액과 배송비만 표시). 금액 비율로 나누고 끝전은 마지막 상품에
  function foldDc(rows) {
    var dc = rows.filter(function (r) { return r.name === '할인' && !r.qty; }).reduce(function (t, r) { return t - r.sum; }, 0), R = rows.filter(function (r) { return !(r.name === '할인' && !r.qty); });
    var G = R.filter(function (r) { return r.qty; }), tot = G.reduce(function (t, r) { return t + r.sum; }, 0); if (!dc || !tot) return R;
    var left = dc; return R.map(function (r) { if (!r.qty) return r; var last = r === G[G.length - 1], cut = last ? left : Math.round(dc * r.sum / tot); left -= cut; var sum = r.sum - cut; return Object.assign({}, r, { sum: sum, unit: sum / r.qty }); });
  }
  function shipRow(rows) { var n = Object.keys(rows.reduce(function (m, r) { if (r.sup) m[r.sup] = 1; return m; }, {})).length || 1; return rows.map(function (r) { return r.name === '배송비' && !r.qty ? Object.assign({}, r, { spec: '건', qty: n, unit: r.sum / n }) : r; }); }

  /* 받는 곳을 묻고 PDF로 저장 */
  function open(kind, D) {
    var title = kind === 'est' ? '견적서' : '거래명세서', old = document.getElementById('s-docbox'); if (old) old.remove();
    var saved = ''; try { saved = localStorage.getItem('sian_doc_to') || ''; } catch (e) { }
    var bx = document.createElement('div'); bx.id = 's-docbox';
    bx.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(15,39,71,.45);display:flex;align-items:center;justify-content:center;font:14px/1.6 "Noto Sans KR",sans-serif';
    bx.innerHTML = '<form style="background:#fff;border-radius:14px;padding:22px 24px;width:360px;max-width:92vw;box-sizing:border-box"><b style="font-size:17px">' + title + ' PDF 받기</b><label style="display:block;margin:12px 0 4px">받는 곳 (학교·기관·회사 이름 또는 성함)</label>' +
      '<input maxlength="40" style="width:100%;height:42px;border:1px solid #c9d2de;border-radius:8px;padding:0 12px;box-sizing:border-box;font-size:15px"><div style="display:flex;gap:8px;margin-top:16px"><button type="button" style="flex:1;height:42px;border:1px solid #c9d2de;border-radius:8px;background:#fff;cursor:pointer">닫기</button><button type="submit" style="flex:2;height:42px;border:0;border-radius:8px;background:#0f2747;color:#fff;font-weight:700;cursor:pointer">PDF 다운로드</button></div></form>';
    document.body.appendChild(bx); var inp = bx.querySelector('input'), go = bx.querySelector('[type=submit]'); inp.value = saved || D.to || ''; inp.focus();
    bx.querySelector('[type=button]').onclick = function () { bx.remove(); };
    bx.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); D.to = inp.value.trim(); if (!D.to) { inp.focus(); return; }
      try { localStorage.setItem('sian_doc_to', D.to); } catch (x) { }
      go.disabled = true; go.textContent = '만드는 중';
      make(kind, D).then(function (b) {
        var u = URL.createObjectURL(b), a = document.createElement('a'), t = new Date(), p = function (n) { return ('0' + n).slice(-2); };
        a.href = u; a.download = title + '_' + D.to.replace(/[\\\/:*?"<>|]/g, '') + '_' + (D.order || t.getFullYear() + p(t.getMonth() + 1) + p(t.getDate())) + '.pdf';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); bx.remove();
      }).catch(function (x) { console.error('sian docs', x); go.disabled = false; go.textContent = 'PDF 다운로드'; alert(title + '를 만들지 못했습니다. 잠시 뒤 다시 해 주세요.'); });
    };
  }
  S.docs = { open: open, make: make, fromOrder: fromOrder, item: item, calc: calc, num: num };
})();
