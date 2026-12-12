/* 홈 (작업 스킨, 카페24 스크립트 태그 MAIN) */
(function () {
  if (window.SIAN_HOME) return; window.SIAN_HOME = 1;
  function run() {
    var S = window.SIAN; if (!S) return setTimeout(run, 50);
    var esc = S.esc, P = S.P;
    document.documentElement.classList.add('sian-home');
    fetch(S.B + 'shop/home.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (H) {
      /* 홈 (사용자 결정 2026-12-07, 시안 2 '인기 먼저'): 메이커 영역 없앰. 남색 머리(소개·검색·숫자 | 인기 TOP 5) -> 인기 시약 카드 -> 주문 과정(일반/유해 나란히) -> 장점 | 결제. 이모티콘 대신 선 아이콘 */
      var won = function (n) { return n ? Number(n).toLocaleString('ko-KR') + '원' : ''; };
      var sv = function (d) { return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
      var IC = { search: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'), cmp: sv('<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>'),
        doc: sv('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'), truck: sv('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
        card: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'), bank: sv('<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
        school: sv('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'), rcpt: sv('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
        box: sv('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
        file: sv('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'), shield: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>') };
      var sub = { '등록 시약': '개 품목', '메이커': '곳 (국내·일본·미국·유럽)', 'MSDS 원문': '건 바로 보기', '유해화학물질 판정': '개 품목 법정 기준 판정' };
      var why = [['search', 'CAS·동의어 통합검색', '국문·영문 이름, 동의어, CAS No., 상품코드 어느 것으로 찾아도 같은 물질이 나옵니다.'], ['cmp', '한 화면에서 비교', '함량·포장·가격을 한 목록에서 나란히 비교합니다.'],
        ['truck', '"오늘발송" 발송정보 표시', '오늘발송 표기된 상품은 구매시 오늘 발송됩니다.'], ['box', '정확한 실시간 재고수량', '상품별 철저한 재고수량관리로 품절걱정없이 구매할 수 있습니다.'], ['doc', 'MSDS 정보제공', '공급사 MSDS 원문과 유해화학물질 여부를 주문 전에 확인합니다.']];   // 사용자 지시 2026-12-07
      var pays = [['card', '법인·연구비카드', '카드결제(할부 불가)'], ['bank', '무통장입금', '국민은행 계좌'], ['school', '학교·기관 후불', '출고 후 30일 결제'], ['rcpt', '거래명세서', '주문내역에서 PDF'], ['file', '견적서', '장바구니·주문내역에서 PDF'], ['shield', '구매안전 서비스', '토스페이먼츠 에스크로']];
      var GEN = [['검색·담기', '목록에서 바로 장바구니에 담습니다.', ['비회원 주문']], ['서류 받기', '결제 전에는 견적서를, 주문 후에는 주문내역에서 거래명세서를 받습니다.', ['거래명세서', '견적서']], ['주문 목적 선택', '시험용·연구용·검사용 중 목적을 고릅니다.', ['모든 주문 필수']],
        ['결제', '편한 방법으로 결제합니다.', ['법인·연구비카드', '무통장', '학교·기관 후불']], ['배송', '재고 확인 후 포장해 보내 드립니다.', ['구매안전(에스크로)']]];
      var HZ = [['검색·담기', '목록에서 <span class="s-tag hz">유해</span> 태그 확인 후 장바구니에 담습니다.', ['유해 태그']], ['서류 받기', '결제 전에는 견적서를, 주문 후에는 주문내역에서 거래명세서를 받습니다.', ['거래명세서', '견적서']], ['주문 목적 선택', '주문 목적과 사용 용도·기관 정보를 적습니다.', ['화학물질관리법 고지']],   // 순서·문구: 사용자 지시 2026-12-12
        ['결제', '일반 시약과 같은 방법으로 결제하며, 본인인증(성인)과 사업자등록증 제출을 함께 합니다.', ['거래명세서', '견적서']], ['규정 포장 출고', '유해화학물질 관련 규정에 맞게 포장해 보냅니다.', ['택배 가능 여부 안내']]];
      var pcard = function (p) { return '<a class="pc" href="' + P + '/product/detail.html?product_no=' + p.no + '"><span class="tg ' + (p.hz === 'Y' ? 'h' : 'g') + '">' + (p.hz === 'Y' ? '유해' : '일반') + '</span><b>' + esc(p.name) + '</b><small>CAS ' + esc(p.cas) + ' · ' + esc(p.maker) + '</small><div class="pr">' + (p.price ? won(p.price) : '가격문의') + '</div></a>'; };
      var vt = function (c, t, d, L) { return '<div class="vt ' + c + '"><h3>' + t + '</h3><p>' + d + '</p><ol>' + L.map(function (x, i) { return '<li data-n="' + (i + 1) + '"><b>' + x[0] + '</b><p>' + x[1] + '</p></li>'; }).join('') + '</ol></div>'; };
      var head = function (k, t, d) { return '<span class="kk">' + k + '</span><h2>' + t + '</h2><p class="sub">' + d + '</p>'; };
      var html = '<div class="hm3 hm2">' +
        '<div class="hero2"><div class="in"><div><span class="kk">ABOUT JIIN SCIENCE</span><h1>찾기 어려운 시약도<br><em>이름 하나로</em> 찾아 드립니다</h1>' +
        '<p class="lead">지인과학은 국내 3대 시약 공급사와 해외 메이커의 시약을 한곳에 모았습니다. 같은 물질의 여러 이름을 정리해 두어 어떤 이름으로 검색해도 같은 시약이 나옵니다.</p>' +
        '<form class="srch" action="' + P + '/product/search.html"><input name="keyword" placeholder="CAS No. · 시약명 · 동의어 · 상품코드" autocomplete="off"><button>검색</button></form>' +
        '<div class="pop"><span>인기 검색</span>' + H.popular.map(function (k) { return '<a href="' + S.search(k) + '">' + esc(k) + '</a>'; }).join('') + '</div>' +
        '<div class="nums">' + H.stats.map(function (x) { return '<div><small>' + esc(x[0] === '메이커' ? '취급 메이커' : x[0]) + '</small><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div></div>' +
        '<div class="rank"><h4>인기 시약 TOP 5 <small>최근 30일</small></h4>' + H.featured.slice(0, 5).map(function (p, i) {
          return '<a href="' + P + '/product/detail.html?product_no=' + p.no + '"><i>' + (i + 1) + '</i><span><span class="tg ' + (p.hz === 'Y' ? 'h' : 'g') + '">' + (p.hz === 'Y' ? '유해' : '일반') + '</span> ' + esc(p.name) + '</span><b>' + (p.price ? won(p.price) : '가격문의') + '</b></a>'; }).join('') + '</div></div></div>' +
        '<div class="sec"><div class="in two w">' +
        '<div>' + head('WHY JIIN', '쉽고 빠르고 명쾌한 검색', '학교·연구소·기업 실험실을 위한 시약 전문 쇼핑몰입니다.') + '<div class="plist">' + why.map(function (x) { return '<div class="prow"><div class="ico">' + IC[x[0]] + '</div><div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></div>'; }).join('') + '</div></div>' +
        '<div>' + head('PAYMENT', '기관 구매에 맞춘 결제 방법', '편한 방법으로 결제하고 필요한 서류를 바로 받습니다.') + '<div class="pays">' + pays.map(function (x) { return '<div class="pay"><div class="ico">' + IC[x[0]] + '</div><b>' + x[1] + '</b><p>' + x[2] + '</p></div>'; }).join('') + '</div></div>' +
        '</div></div>' +
        '<div class="sec alt2"><div class="in">' + head('HOW TO ORDER', '주문 과정', '일반 시약과 유해화학물질은 주문 단계가 다릅니다.') +
        '<div class="two">' + vt('g', '일반 시약', '<mark>개인 및 사업자 모두 구매가능</mark>하며 개인은 본인인증을 사업자는 사업장을 배송지로 주문하셔야 합니다.', GEN) + vt('h', '유해화학물질', '<mark>사업자만 구매가능</mark>하며 주문할 때 본인인증(성인)과 사업자등록증 제출을 함께 합니다.', HZ) + '</div></div></div>' +
        '<div class="sec"><div class="in">' + head('POPULAR', '인기 시약', '최근 30일 많이 본 시약입니다.') + '<div class="pg">' + H.featured.slice(0, 8).map(pcard).join('') + '</div></div></div>' +
        '</div>';
      var box = document.createElement('div'); box.id = 'sian-home'; box.innerHTML = html;
      var c = document.getElementById('contents') || document.body; c.insertBefore(box, c.firstChild);
    }).catch(function (e) { console.error('sian home', e); document.documentElement.classList.remove('sian-home'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
