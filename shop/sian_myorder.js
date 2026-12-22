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
        Promise.all([S.docsLoad(), S.J('shop/cartinfo.json').catch(function () { return {}; }),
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
  // 주문할 때 적은 것(주문 메시지 [구매자확인] 상호 | 번호)을 주문상세에서 읽어 미리 채움
  // 2026-12-18: 추가정보 칸은 손님 화면에서 숨김(innerText에 안 나옴) -> textContent로 읽음. 새 '사업자' 칸(상호 / 번호)과 예전 [구매자확인] 상호 | 번호 둘 다
  function bizVals(c) {
    var t = '', rows = document.querySelectorAll('.xans-myshop-ordadd tr');
    [].forEach.call(rows, function (r) { var th = r.querySelector('th'), td = r.querySelector('td'); if (th && td) t += (th.textContent.trim() === '사업자' ? '[구매자확인] ' : '') + td.textContent.trim() + '\n'; });
    var m = (t || c.innerText || '').match(/\[구매자확인\] *([^|\/\n]+?) *[|\/] *(\d{3}-\d\d-\d{5})/); return m ? { name: m[1], no: m[2] } : {};
  }
  function run() {
    var S = window.SIAN; if (!S || !S.bizdoc) return setTimeout(run, 80);
    var thv = function (doc, k) { var h = [].filter.call(doc.querySelectorAll('th'), function (x) { return x.textContent.trim() === k; })[0], td = h && h.parentNode.querySelector('td'); return td ? td.textContent.trim() : ''; };   // 표의 한 칸 값(예: 주문일자)
    var c = document.getElementById('contents') || document.body;
    if (/order\/detail/.test(location.pathname)) {   // 주문상세: 이 주문 하나
      var no = (location.search.match(/order_id=([0-9-]+)/) || [])[1] || ((c.innerText || '').match(RE) || [])[1] || '';
      // 입금이 확인된 주문은 카페24 결제수단 칸의 'OO까지 미입금시 주문이 자동취소됩니다' 문장을 '입금 확인'으로 바꿈(2026-12-21 사용자 지적: 입금 뒤에도 입금 요청이 남음)
      if (!/입금전/.test(thv(document, '주문처리상태'))) [].forEach.call(c.querySelectorAll('td'), function (td) {
        var w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT), x; while ((x = w.nextNode())) if (/미입금시\s*주문이\s*자동취소/.test(x.nodeValue)) { x.nodeValue = x.nodeValue.replace(/[^\n]*미입금시\s*주문이\s*자동취소됩니다\.?/, ' 입금 확인 완료'); var pv = x.previousSibling; if (pv && /\d+년\s*\d+월\s*\d+일/.test(pv.textContent)) pv.textContent = ''; }   // 앞의 입금 기한 날짜도 지움
      });
      var box = document.createElement('div'); box.id = 'sian-myorder';
      // 제출 이유(2026-12-19 사용자 지시): 주문의 추가정보로 유해화학물질 | 후불결제를 가림
      var ad = [].map.call(c.querySelectorAll('.xans-myshop-ordadd td'), function (x) { return x.textContent; }).join(' '), bv = bizVals(c);
      bv.why = /후불결제/.test(ad) ? '학교/기관 후불결제 주문은 결제 청구서를 기관 앞으로 발행하기 위해 사업자등록증(고유번호증)이 필요합니다. 확인한 뒤 출고합니다.'
        : /확인 전|\[본인인증\]/.test(ad) ? '유해화학물질은 사업자만 구매할 수 있어, 출고 전에 구매자(사업자) 확인을 위해 사업자등록증이 필요합니다. 확인한 뒤 출고합니다.' : '';
      var area = c.querySelector('.myshopArea') || c;
      if (bv.why && !/취소/.test(thv(c, '주문처리상태'))) {
        box.innerHTML = S.bizdoc(no, bv); area.insertBefore(box, area.firstChild);
        // 이미 낸 주문: 다시 내라고 하지 않고 '등록증 제출함 - 시각 제출완료'(2026-12-20 사용자 지시)
        S.bizSentAt(no, ad, thv(c, '주문일자')).then(function (r) { var u = r && box.querySelector('.s-bup'), m = u && u.querySelector('.s-bupm'); if (!m) return;   // 결과는 올리기 단추 옆에만(맨 위 줄 없음, 2026-12-20 사용자 지시)
          m.textContent = (r.st === 'ok' ? '✓ ' : '') + S.bizSentTxt(r); m.classList.toggle('bad', /name|nodoc/.test(r.st)); if (r.st === 'ok' && S.bizUpOk) S.bizUpOk(u, true); });
      }   // 제출 칸은 필요한 주문(유해화학물질 확인 전 | 후불결제)에만, 주문내역 목록 단추와 같은 기준(2026-12-19 사용자 지시)   // 등록증 칸은 주문상세 본문 줄 맨 위(2026-12-19)
      if (location.hash === '#s-bizdoc') setTimeout(function () { var t = document.getElementById('s-bizdoc'); if (t) t.scrollIntoView({ block: 'center' }); }, 300);
      /* 증빙 서류 칸 하나로(2026-12-19 사용자 지시: 흩어진 단추·안내 정리). 카페24 단추 줄의 증빙 단추는 숨기고 여기서 대신 누름.
         카페24가 주문 상태에 따라 보이게 하는 단추(.displaynone 아님)를 그대로 기준으로 씀: 세금계산서 신청이 보이면 신청 전, 인쇄가 보이면 신청함 */
      var cb = {}; [].forEach.call(c.querySelectorAll('.ec-base-button a'), function (x) {
        var k = x.textContent.trim(); if (!/^(현금영수증 신청|현금영수증전표 인쇄|세금계산서 신청|세금계산서 인쇄|거래명세서 인쇄|카드매출전표 인쇄)$/.test(k)) return;
        if (!x.closest('.displaynone') && !/displaynone/.test(x.className)) cb[k] = x;
        x.style.display = 'none';
      });
      var pv = document.createElement('div'); pv.id = 'sian-myorder-b'; pv.className = 's-proof';
      var rowH = function (name, sub, right) { return '<div class="s-pr"><div><b>' + name + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div><div class="s-pa">' + right + '</div></div>'; };
      var btn = function (k, t) { return '<a href="#" class="s-pbtn" data-k="' + k + '">' + t + '</a>'; };
      var h = '<h3>증빙 서류</h3>' + rowH('견적서', '', '<span data-doc="est"></span>') + rowH('거래명세서', '', '<span data-doc="stmt"></span>');
      var alt = function (k) { var o = cb[k], m = o && (o.getAttribute('onclick') || '').match(/alert\('([^']+)'\)/); return m ? m[1] : ''; };   // 카페24가 이미 신청된 단추는 누르면 경고만 띄움(2026-12-20 확인) -> 상태 글로 바꿈
      var psys = /\[결제\] 연구비카드\(PSYS\)/.test(ad);   // 연구비카드(PSYS): 카페24엔 무통장 접수라 현금 증빙 단추가 나오지만 카드 결제 -> 둘 다 안 보임(2026-12-21 사용자 지시)
      if (psys) { delete cb['현금영수증 신청']; delete cb['현금영수증전표 인쇄']; delete cb['세금계산서 신청']; delete cb['세금계산서 인쇄']; h += rowH('카드매출전표', '연구비카드(PSYS) 결제 주문은 카드 결제라 카드매출전표가 증빙입니다(현금영수증·세금계산서 발행 안 됨)', ''); }
      var crDone = /이미/.test(alt('현금영수증 신청')), txNo = /중복/.test(alt('세금계산서 신청'));
      // 둘 중 하나를 신청하면 다른 쪽 단추는 흐리게 눌리지 않게 + 'OO 발행 요청됨' 글(2026-12-21 사용자 지시)
      var dis = function (t) { return '<span class="s-pbtn s-dis" aria-disabled="true">' + t + '</span>'; };
      if (cb['세금계산서 신청'] && txNo) h += rowH('세금계산서', '현금영수증 발행 요청됨 · 세금계산서는 발행하지 않습니다(둘 중 하나만)', dis('신청하기'));
      else       if (cb['세금계산서 신청']) h += rowH('세금계산서', '현금 결제 주문 · 사업자등록번호·상호·담당 메일을 적어 신청', btn('세금계산서 신청', '신청하기'));
      else if (cb['세금계산서 인쇄']) h += rowH('세금계산서', '<i data-tax>세금계산서 발행 요청됨 · 확인 중…</i>', '<span data-taxbtn></span>');
      if (cb['현금영수증 신청'] || cb['현금영수증전표 인쇄']) h += rowH('현금영수증', crDone || cb['현금영수증전표 인쇄'] ? '현금영수증 발행 요청됨' : '현금 결제 주문 · 세금계산서와 둘 중 하나만 발행', cb['현금영수증전표 인쇄'] ? btn('현금영수증전표 인쇄', '인쇄') : crDone ? '<span class="s-pst">신청 완료</span>' : btn('현금영수증 신청', '신청하기'));
      if (cb['카드매출전표 인쇄']) h += rowH('카드매출전표', '카드 결제 주문은 카드매출전표가 증빙입니다(세금계산서 발행 안 됨)', btn('카드매출전표 인쇄', '인쇄'));
      pv.innerHTML = h;
      var help = [].filter.call(c.querySelectorAll('.ec-base-help h3'), function (x) { return x.textContent.trim() === '이용안내'; })[0];
      if (help) help.parentNode.parentNode.insertBefore(pv, help.parentNode); else area.appendChild(pv);
      if (no) { var db = docBtns(no, document); [].forEach.call(db.querySelectorAll('button'), function (x, i) { x.style.cssText = ''; x.className = 's-pbtn'; x.textContent = 'PDF 받기'; pv.querySelector('[data-doc="' + (i ? 'stmt' : 'est') + '"]').appendChild(x); }); }
      [].forEach.call(pv.querySelectorAll('a[data-k]'), function (x) { x.onclick = function (e) { e.preventDefault(); var o = cb[x.getAttribute('data-k')]; if (o) o.click(); }; });
      // 주문상세의 현금영수증 신청 단추는 창을 열어야 '이미 신청'을 알 수 있음 -> 신청 창을 미리 읽어 신청했으면 상태 글로(세금계산서는 중복 발행 안 됨 안내, 2026-12-20)
      var cm = cb['현금영수증 신청'] && !crDone && (cb['현금영수증 신청'].getAttribute('onclick') || '').match(/'([^']*issue\/cash\.html[^']*)'/);
      if (cm) fetch(cm[1], { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
        if (/중복발행/.test(t)) { var a0 = pv.querySelector('a[data-k="현금영수증 신청"]'); if (a0) { a0.closest('.s-pr').querySelector('span').textContent = '세금계산서 발행 요청됨 · 현금영수증은 발행하지 않습니다(둘 중 하나만)'; a0.outerHTML = dis('신청하기'); } return; }   // 세금계산서를 먼저 신청한 주문(0078 확인)
        if (!/이미 현금 ?영수증/.test(t)) return;
        var a1 = pv.querySelector('a[data-k="현금영수증 신청"]'); if (a1) { a1.closest('.s-pr').querySelector('span').textContent = '현금영수증 발행 요청됨'; a1.outerHTML = '<span class="s-pst">신청 완료</span>'; }
        var a2 = pv.querySelector('a[data-k="세금계산서 신청"]'); if (a2) { var row = a2.closest('.s-pr'); row.querySelector('span').textContent = '현금영수증 발행 요청됨 · 세금계산서는 발행하지 않습니다(둘 중 하나만)'; a2.outerHTML = dis('신청하기'); }
      }).catch(function () { });
      // 세금계산서 신청 뒤: 인쇄 화면이 "신청이 이미 완료 … 관리자의 인증처리 후 이메일로 발송"을 내면 아직 발행 전, 아니면 발행됨 -> [인쇄]
      var tp = cb['세금계산서 인쇄'], tm = tp && (tp.getAttribute('onclick') || '').match(/'([^']*print\/tax\.html[^']*)'/);
      if (tm) fetch(tm[1], { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
        var i = pv.querySelector('[data-tax]'); if (!i) return;
        if (/신청이 이미 완료|인증처리/.test(t)) i.textContent = '세금계산서 발행 요청됨 · 관리자가 확인해 발행하면 담당 메일로 보내 드립니다';
        else { i.textContent = '발행 완료 · 담당 메일로도 보냈습니다'; pv.querySelector('[data-taxbtn]').innerHTML = btn('세금계산서 인쇄', '인쇄'); pv.querySelector('[data-taxbtn] a').onclick = function (e) { e.preventDefault(); tp.click(); }; }
      }).catch(function () { });
      return;
    }
    // 주문내역 목록: 주문마다 상태 표시 + '사업자등록증 제출'·견적서·거래명세서 단추. 2026-12-18 사용자 지시로 장바구니·주문서와 같은 카드 모양(sian-myo, CSS는 sian_basket.css)
    document.documentElement.classList.add('sian-myo');
    var seen = {}, orders = [].slice.call(c.querySelectorAll('.orderList .order'));
    orders.forEach(function (od) {
      var a0 = od.querySelector('.order__number a[href*="order_id="]') || od.querySelector('a[href*="order_id="]'), m = a0 && (a0.getAttribute('href') || '').match(/order_id=([0-9-]+)/) || (od.innerText || '').match(RE);
      var no = m && m[1]; if (!no || seen[no]) return; seen[no] = 1;
      var head = od.querySelector('.order__number') || a0.parentNode, st = ((od.querySelector('.txtStatus') || {}).textContent || '').trim();
      [].slice.call(head.querySelectorAll('br')).forEach(function (b) { b.remove(); });
      if (st) { var bd = document.createElement('em'); bd.className = 's-ost' + (/취소|반품|교환/.test(st) ? ' x' : /완료|확정/.test(st) ? ' y' : ''); bd.textContent = st; head.insertBefore(bd, head.firstChild); }
      var row = document.createElement('div'); row.className = 's-oact';
      row.appendChild(docBtns(no)); head.appendChild(row);
      // 등록증 제출 단추는 필요한 주문(유해화학물질 '확인 전' | 후불결제, 예전 [본인인증])에만, 취소된 주문은 뺌 -> 주문상세를 읽어 판단
      if (!/취소/.test(st)) fetch(S.P + '/myshop/order/detail.html?order_id=' + no, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
        var d = new DOMParser().parseFromString(h, 'text/html'), t = [].map.call(d.querySelectorAll('.xans-myshop-ordadd td'), function (x) { return x.textContent; }).join(' ');
        // 결제수단 줄(사용자 지시 2026-12-19: 주문내역에서도 결제방법 확인): 주문상세의 '결제수단' 칸을 읽어 수단 · 계좌 · 입금 기한
        var pth = [].filter.call(d.querySelectorAll('th'), function (x) { return x.textContent.trim() === '결제수단'; })[0], ptd = pth && pth.parentNode.querySelector('td');
        if (ptd) {
          var pt = ptd.textContent.replace(/\s+/g, ' ').trim(), pm = (pt.match(/^[^ :]+/) || [''])[0], acc = pt.match(/계좌번호 *: *(\S+?은행|\S+?뱅크) *(\d{8,16}?)(?=20\d\d년|\D|$)/), due = pt.match(/(20\d\d년 *\d+월 *\d+일(?: *\([^)]*\))?)까지/);
          if (acc && /기업/.test(acc[1]) && /^\d{14}$/.test(acc[2])) acc[2] = acc[2].replace(/^(\d{3})(\d{6})(\d{2})(\d{3})$/, '$1-$2-$3-$4');   // 기업은행 3-6-2-3(토스 안내와 같게)
          var amt = ([].map.call(d.querySelectorAll('th'), function (x) { return x.textContent.trim() === '총 결제금액' ? x.parentNode.querySelector('td').textContent.replace(/\s+/g, '') : ''; }).filter(function (v) { return /[1-9]/.test(v); })[0] || '').replace(/[^\d,원]/g, '');   // 입금 금액(사용자 지시 12-19)
          var wait = /입금전|입금 ?대기/.test(st), pl = document.createElement('div'); pl.className = 's-opay';
          pl.innerHTML = '결제수단 <b>' + S.esc(pm) + '</b>' + (wait && amt ? ' · 입금 금액 <b class="w">' + S.esc(amt) + '</b>' : '') + (acc && wait ? ' · ' + S.esc(acc[1] + ' ' + acc[2]) + (pm === '가상계좌' ? '(이 주문 전용)' : '') : '') + (/후불결제/.test(t) ? ' · 학교/기관 후불결제(출고일로부터 30일 안에 입금)' : due && wait ? ' · <span class="w">' + S.esc(due[1]) + '까지 입금</span>(지나면 자동 취소)' : '');
          if (pm) head.appendChild(pl);
        }
        if (!/확인 전|\[본인인증\]|후불결제/.test(t)) return;
        var a = document.createElement('a'); a.className = 's-bizlink'; a.textContent = '사업자등록증 제출하기';
        S.bizSentAt(no, t, thv(d, '주문일자')).then(function (r) {   // 이미 낸 주문: 단추 모양 그대로(일치면 녹색), 단추 줄 아래에 제출 문구(2026-12-20 사용자 지시)
          if (!r) return; var ok = r.st === 'ok', cm = document.createElement('div'); if (ok) { a.classList.add('s-bok'); a.textContent = '사업자등록증 제출완료'; }
          cm.className = 's-bcmt' + (ok ? '' : /name|nodoc/.test(r.st) ? ' x' : ' n'); cm.textContent = (ok ? '✓ ' : '') + S.bizSentTxt(r); row.parentNode.insertBefore(cm, row.nextSibling);
        });
        a.href = S.P + '/myshop/order/detail.html?order_id=' + no + '#s-bizdoc';   // 주문상세의 제출 칸(상호·사업자번호 + 첨부 안내)으로(2026-12-14)
        row.insertBefore(a, row.firstChild);
      }).catch(function () { });
    });
    if (!orders.length) [].slice.call(c.querySelectorAll('a[href*="order_id="]')).forEach(function (el) {   // 목록 모양이 다른 경우(예전 방식): 링크 옆에 단추
      var m = (el.getAttribute('href') || '').match(/order_id=([0-9-]+)/), no = m && m[1]; if (!no || seen[no]) return; seen[no] = 1;
      el.parentNode.appendChild(docBtns(no));
    });
    if (Object.keys(seen).length) {
      var n = document.createElement('div'); n.className = 's-cnote';
      n.innerHTML = '<b>사업자등록증(고유번호증) 제출</b>후불결제·유해화학물질 주문은 <b>사업자등록증 제출</b>을 눌러 상호 · 사업자번호를 확인하고 등록증을 보내 주세요. 등록증을 확인한 뒤 출고합니다.';
      var ta = c.querySelector('.myshopArea .titleArea'); if (ta) ta.parentNode.insertBefore(n, ta.nextSibling); else c.insertBefore(n, c.firstChild);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
