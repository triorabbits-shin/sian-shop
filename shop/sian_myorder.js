/* 마이쇼핑 주문내역·주문상세 (작업 스킨, 스크립트 태그), 2026-11-26.
   주문마다 '사업자등록증 제출'(공통 SIAN.bizdoc, 메일 첨부) + 세금계산서·후불 안내. 카페24 원래 주문내역은 그대로 둠 */
(function () {
  if (window.SIAN_MYORDER) return; window.SIAN_MYORDER = 1;
  var RE = /\b(20\d{6}-\d{7})\b/;
  /* 견적서·거래명세서 PDF 단추(사용자 지시 2026-12-12): 주문마다. 목록에서는 그 주문의 상세 화면을 읽어 만듦 */
  function docBtns(no, doc) {
    var S = window.SIAN, w = document.createElement('span'); w.className = 's-docs'; w.style.cssText = 'display:inline-flex;gap:6px;margin:6px 0;vertical-align:middle';
    [['est', '견적서 PDF'], ['stmt', '거래명세서 PDF']].forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = k[1];
      b.style.cssText = 'height:32px;padding:0 12px;border:1px solid #0f2747;border-radius:8px;background:#fff;color:#0f2747;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer';
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        Promise.all([S.docsLoad(), fetch(S.B + 'shop/cartinfo.json').then(function (r) { return r.json(); }).catch(function () { return {}; }),
          doc || fetch(S.P + '/myshop/order/detail.html?order_id=' + no, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) { return new DOMParser().parseFromString(h, 'text/html'); })]).then(function (a) {
          var D = a[0].fromOrder(a[2], a[1]); if (!D || (no && D.order !== no)) throw new Error('주문 내용을 읽지 못함 ' + no);
          if (k[0] === 'stmt' && /취소/.test(D.state)) { S.toast('취소된 주문은 거래명세서를 받을 수 없습니다'); return; }
          if (k[0] === 'est') D.date = new Date();
          a[0].open(k[0], D);
        }).catch(function (x) { console.error('sian doc', x); S.toast('주문 내용을 읽지 못했습니다. 주문상세에서 다시 해 주세요'); });
      };
      w.appendChild(b);
    });
    return w;
  }
  // 주문할 때 적은 4항목(주문 메시지 [구매자확인] 상호 | 번호 | 주소 | 용도)을 주문상세에서 읽어 미리 채움
  function bizVals(c) { var m = (c.innerText || '').match(/\[구매자확인\] *([^|\n]+?) \| (\d{3}-\d\d-\d{5}) \| ([^|\n]+?) \| ([^|\n\[]+)/); return m ? { name: m[1], no: m[2], addr: m[3], use: m[4].trim() } : {}; }
  function run() {
    var S = window.SIAN; if (!S || !S.bizdoc) return setTimeout(run, 80);
    var c = document.getElementById('contents') || document.body;
    if (/order\/detail/.test(location.pathname)) {   // 주문상세: 이 주문 하나
      var no = (location.search.match(/order_id=([0-9-]+)/) || [])[1] || ((c.innerText || '').match(RE) || [])[1] || '';
      var box = document.createElement('div'); box.id = 'sian-myorder';
      box.innerHTML = '<div class="s-cnote"><b>학교/기관 후불결제 · 유해화학물질 주문 안내</b>후불결제 주문과 유해화학물질 주문(사업자만 구매 가능)은 사업자등록증(고유번호증)을 받은 뒤 출고합니다. ' +
        '세금계산서는 배송완료 후 이 화면의 <b>세금계산서 신청</b>으로 신청하면 발행됩니다(무통장 등 현금 결제만).</div>' + S.bizdoc(no, bizVals(c));
      c.insertBefore(box, c.firstChild);
      if (no) box.insertBefore(docBtns(no, document), box.firstChild);
      if (location.hash === '#s-bizdoc') setTimeout(function () { var t = document.getElementById('s-bizdoc'); if (t) t.scrollIntoView({ block: 'center' }); }, 300);
      // 세금계산서 신청(사용자 지시 2026-11-26: 고객이 주문내역에서 단추를 눌러 발행) — 카페24 원래 '세금계산서 신청' 단추를 대신 눌러 줌
      var taxBtn = [].slice.call(document.querySelectorAll('a[onclick*="issue/tax.html"]'))[0];
      if (taxBtn) {
        var tx = document.createElement('div'); tx.className = 's-bizdoc';
        tx.innerHTML = '<div><b>세금계산서 발행 신청</b><span>무통장 등 현금 결제 주문은 아래 단추로 신청하면, 입금 확인·배송완료 후 전자 세금계산서가 발행됩니다(카드 결제는 카드 전표가 증빙). 사업자등록번호·상호·담당 메일을 적어 주세요.</span></div><a href="#none">세금계산서 신청</a>';
        tx.querySelector('a').onclick = function (e) { e.preventDefault(); taxBtn.click(); };
        box.appendChild(tx);
        // 이미 신청한 주문이면 '신청 완료'로 표시 (카페24가 두 번째 신청을 "전자세금계산서 신청이 이미 완료되었습니다"로 막음, 2026-11-26 확인)
        var m = (taxBtn.getAttribute('onclick') || '').match(/'([^']*issue\/tax\.html[^']*)'/);
        if (m) fetch(m[1], { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
          if (/신청이 이미 완료/.test(h)) {
            var a = tx.querySelector('a'); a.outerHTML = '<span class="s-done">✓ 신청 완료</span>';
            tx.querySelector('span').innerHTML = '세금계산서 신청이 접수되었습니다. 입금 확인·배송완료 후 약 1시간 뒤 전자 세금계산서가 발행되며, 발행되면 이 화면의 <b>세금계산서 인쇄</b>로 볼 수 있습니다.';
          }
        }).catch(function () { });
      }
      return;
    }
    // 주문내역 목록: 주문번호마다 작은 '등록증 제출' 링크
    var seen = {};
    [].slice.call(c.querySelectorAll('a[href*="order_id="], .number, td')).forEach(function (el) {
      var m = (el.getAttribute && (el.getAttribute('href') || '').match(/order_id=([0-9-]+)/)) || (el.innerText || '').match(RE);
      var no = m && m[1]; if (!no || seen[no] || el.children.length > 3) return; seen[no] = 1;
      var a = document.createElement('a'); a.className = 's-bizlink'; a.textContent = '사업자등록증 제출';
      a.href = S.P + '/myshop/order/detail.html?order_id=' + no + '#s-bizdoc';   // 주문상세의 제출 칸(4항목 + 첨부 안내)으로(2026-12-14)
      var hold = el.tagName === 'A' ? el.parentNode : el; hold.appendChild(document.createElement('br')); hold.appendChild(a);
      hold.appendChild(docBtns(no));
    });
    if (Object.keys(seen).length) {
      var n = document.createElement('div'); n.className = 's-cnote';
      n.innerHTML = '<b>사업자등록증(고유번호증) 제출</b>후불결제·유해화학물질 주문은 주문번호 옆 <b>사업자등록증 제출</b>을 눌러 상호 · 사업자번호 · 주소 · 구매용도를 확인하고 등록증을 보내 주세요.';
      c.insertBefore(n, c.firstChild);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
