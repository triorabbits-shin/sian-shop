/* 상품 화면의 추가입력옵션 '주문목적' 칸 숨김(2026-12-17 사용자 결정 '보완안').
   이 옵션은 네이버페이 주문형 때 장바구니가 값을 붙이는 용도(purpose_option.py)라 손님이 직접 쓰지 않음. 필수가 아니어서 숨김이 실패해도 주문은 막히지 않음.
   skin7(개발)과 대표 디자인 PC(skin1)·모바일(skin4·skin5)에 상품상세 스크립트 태그로 붙임(cafe24_site.py tags). 다른 화면 코드에 기대지 않고 혼자 돎 */
(function () {
  var st = document.createElement('style');   // 그려지기 전에 먼저 가림: 추가입력옵션 줄은 '주문목적'만 쓰므로 줄 전체를 가리고, 다른 이름이면 아래에서 다시 보임
  st.textContent = '.xans-product-addoption{display:none!important}.xans-product-addoption.sian-keep{display:revert!important}';
  (document.head || document.documentElement).appendChild(st);
  function run() {
    var rows = document.querySelectorAll('.xans-product-addoption');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], t = (r.textContent || '').replace(/\s+/g, '');
      if (t.indexOf('주문목적') < 0) r.classList.add('sian-keep');   // 우리 옵션이 아니면 원래대로 보임
    }
    var ins = document.querySelectorAll('input[name^="add_option"]');   // 줄 이름표가 다른 모양인 화면 대비: 입력칸 이름표로 다시 확인
    for (var j = 0; j < ins.length; j++) {
      var box = ins[j].closest('tr,li,dl,.xans-product-addoption') || ins[j].parentNode;
      if (box && /주문목적/.test(box.textContent || '')) box.style.setProperty('display', 'none', 'important');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setTimeout(run, 1500);
})();
