/* 시약 상세 (카페24 상세설명용). 상세설명: <div id="sian-detail" data-pk="상품코드"></div><script src="https://triorabbits-shin.github.io/sian-shop/sian_detail.js"></script> */
(function () {
const BASE = '/web/sian/';
const DATA = BASE + 'data/';
const ROOT = document.getElementById('sian-detail');
if (!ROOT || ROOT.dataset.done) return;
ROOT.dataset.done = '1';
const CODE = ROOT.dataset.pk || '';
let MANIFEST = null, D = null, M = null, SUB = null;
const NAMES = {};
function prefixOf(pk) { return pk.split('_')[0]; }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function won(n) { return n ? n.toLocaleString('ko-KR') + '원' : ''; }
/* 월드시약 흉내 딱지: kind = '이미지' | '문구' */
function ws(kind) { return `<span class="wstag">월드시약 ${kind}</span>`; }
function src(label) { return `<span class="src">${esc(label)}</span>`; }

/* crc32 (export_web.shard 와 같은 값) */
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(str) { const b = new TextEncoder().encode(str); let c = 0xFFFFFFFF; for (const x of b) c = CRC[(c ^ x) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function shard(key, n) { return crc32(key) % n; }


function ws() { return ''; }
function src() { return ''; }
async function getJSON(rel, fresh) { const v = fresh ? Date.now() : ((MANIFEST && MANIFEST.files[rel]) || Date.now()); const r = await fetch(DATA + rel.replace(/\.json$/, '.txt') + '?v=' + v, { cache: fresh ? 'no-store' : 'force-cache' }); if (!r.ok) throw new Error(rel + ' ' + r.status); return r.json(); }
function nameOf(pk) { return (NAMES[prefixOf(pk)] || {})[pk] || ['', '', 0]; }
const ymd = s => /^\d{8}$/.test(s || '') ? `${s.slice(0, 4)}.${s.slice(4, 6)}.${s.slice(6)}` : (s || '');
const lines = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
const val = (v, label) => v ? `${esc(v)}${label ? src(label) : ''}` : `<span class="res-n">-</span>${label ? src(label) : ''}`;

function buyBox(n, p) {
  const ok = p[4] && p[1];
  return `<aside class="card buy"><div class="code">${esc(CODE)}</div><div class="nm">${esc(n[0])}</div>
   ${p[1] ? `<div class="row"><span>소비자가</span><span class="was">${won(p[0])}</span></div>
   <div class="row"><span>할인판매가 <b style="color:var(--red)">${p[2]}%</b></span><span class="now">${won(p[1])}</span></div>` : '<div class="row"><span>판매가</span><span class="now">가격문의</span></div>'}
   ${src('price/' + prefixOf(CODE) + '.json: 상품가 x1.4 / x1.2, 10원 올림')}
   <div class="row"><span>재고</span>${stockHtml(p)}</div>
   <div class="row"><span>수량</span><div class="qty"><button disabled>−</button><span>1</span><button disabled>+</button></div></div>
   <div class="row total"><span>판매가 합계 (VAT 포함)</span><b>${p[1] ? won(p[1]) : '-'}</b></div>
   ${ok ? '' : `<div class="soldout">${p[1] ? '재고없음 · 주문할 수 없습니다' : '가격문의 상품 · 주문할 수 없습니다'}</div>`}
   <button class="cta" disabled>장바구니 담기</button><button class="cta" disabled>바로 구매</button>
   <small class="n">테스트 사이트: 주문 기능은 회색 처리(카페24에서는 카페24 장바구니가 동작).</small>
   ${D.hazard_yn === 'Y' ? `<small class="n">${ws('문구')}유해화학물질은 주문 단계에서 본인인증(성인)·사업자등록증 확인.</small>` : ''}</aside>`;
}

// 유해화학물질 판정 (2026-11-23 다시 그림): 요약 배지 + 로그 눈금 미터(법정 기준선·이 상품 함량) + 분류별 카드 + 범례·근거고시
const SHORT = { '인체급성유해성물질': '급성', '인체만성유해성물질': '만성', '생태유해성물질': '생태', '사고대비물질': '사고대비', '금지물질': '금지', '제한물질': '제한', '허가물질': '허가' };
// 판정기준 끝의 '(5N = 5 mol/L × 분자량 … (밀도 1로 계산))'은 실제 밀도로 구한 함유량이 있으면 그 값으로 바꿔 보여 줌(2026-12-22)
function basisText() {
  const b = String(D.hazard_basis || '');
  return /\(약 [\d.]+%\)$/.test(D.content_v || '') ? b.replace(/\([^\n]*\(밀도 [\d.]+로 계산\)\)\s*$/, `(이 상품 ${D.content_v})`) : b;
}
function judgeBox(n) {
  const J = D.judge || [];
  if (!J.length) return '';
  const num = s => { const m = String(s || '').match(/(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : null; };
  // 함유량이 mol/L·N·ppm이거나 비었으면 판정근거의 환산 %를 씀('20 ≥ 5 (5N = 5 mol/L × 분자량 40 ÷ 10 …)', hazard_guess.py, 2026-12-22)
  const isPct = /\d/.test(D.content || '') && !/mol|ppm|mg|\d\s*[MN](?![A-Za-z])/i.test(D.content);
  const cv = isPct ? null : J.map(j => String(j.jd_why || '').match(/^([\d.]+) [≥<>≤] [\d.]+ \((.+)\)$/)).filter(Boolean)[0];
  const pure = !isPct && J.some(j => /순수 물질/.test(j.jd_why || ''));
  // 묽은 용액의 정확한 환산값('0.1mol/L (약 0.36%)', content_pct.py)이면 기준과 비교해 보여 줌. ppm은 금속 농도라 CAS 물질(바탕 산일 수 있음)과 비교하지 않음(2026-12-22)
  const ev = isPct ? null : String(D.content_v || '').match(/\(약 ([\d.]+)%\)$/), ep = ev ? parseFloat(ev[1]) : null;
  const below = j => ep != null && j.jd_res === '확인필요' && (j.jd_disp === '유해화학물질' || j.jd_disp === '판매금지') && parseFloat(j.jd_pct) > 0 && ep < parseFloat(j.jd_pct) * .95;
  const c = isPct ? num(D.content) : ep != null ? ep : cv ? parseFloat(cv[1]) : null;   // 실제 밀도로 구한 %가 있으면 판정 계산값(밀도 1)보다 먼저
  const RES = j => below(j) ? '미해당' : j.jd_res;
  const mine = isPct ? D.content : ev ? D.content_v : cv ? `판정 계산값 약 ${cv[1]}% (${cv[2]})` : pure ? '순수 물질로 봄(함량 표기 없음)' : (D.content_v || D.content || '함량 표기 없음');
  const hit = J.filter(j => j.jd_res === '해당' || j.jd_res === '시행예정');
  const nHz = hit.filter(j => j.jd_disp === '유해화학물질').length, ban = hit.some(j => j.jd_disp === '판매금지');
  const LO = -2, HI = 2, pos = v => Math.min(100, Math.max(0, (Math.log10(Math.max(v, 0.01)) - LO) / (HI - LO) * 100));   // 0.01% ~ 100%
  const ticks = {};
  J.filter(j => (j.jd_disp === '유해화학물질' || j.jd_disp === '판매금지') && j.jd_pct !== '' && j.jd_pct != null && !isNaN(parseFloat(j.jd_pct))).forEach(j => {
    const p = parseFloat(j.jd_pct); (ticks[p] = ticks[p] || []).push(SHORT[j.jd_kind || j.jd_cls] || (j.jd_kind || j.jd_cls));
  });
  const tv = Object.keys(ticks).map(Number).sort((a, b) => a - b);
  const low = tv.find(p => c != null && c >= p);
  const near = p => c != null && Math.abs(pos(p) - pos(c)) < 18;   // 글자가 겹치면 서로 반대쪽으로 붙임(2026-12-22)
  const meter = tv.length ? `<div class="jmeter"><div class="bar">
      ${low != null ? `<div class="fill" style="left:${pos(low)}%"></div>` : ''}
      ${tv.map(p => `<div class="tick" style="left:${pos(p)}%"><span${near(p) ? ` style="transform:translateX(${p <= c ? '-100%' : '0'})"` : ''}>${esc([...new Set(ticks[p])].join('·'))} ${p}%</span></div>`).join('')}
      ${c != null ? `<div class="dot" style="left:${pos(c)}%"><span${tv.some(near) ? ` style="transform:translateX(${tv.filter(near).every(p => p <= c) ? '0' : '-100%'})"` : ''}>${cv && !ev ? '판정 계산값' : '이 상품'} ${esc(String(c))}%</span></div>` : ''}</div>
     <div class="scale">${['0.01%', '0.1%', '1%', '10%', '100%'].map((t, i) => `<span style="left:${i * 25}%">${t}</span>`).join('')}</div></div>` : '';
  const order = { '해당': 0, '시행예정': 1, '확인필요': 2, '용도제한': 3, '허가필요': 3, '주의정보': 4, '미해당': 5 };
  const item = j => {
    const on = j.jd_res === '해당' || j.jd_res === '시행예정';
    const why = j.jd_pct !== '' && j.jd_pct != null ? `함량기준 ${esc(j.jd_pct)}% 이상 → 이 상품 ${esc(mine)}` : esc(j.jd_crit || j.jd_why || '');
    return `<div class="jitem ${on ? 'on' : 'off'}"><div class="h"><b>${esc(j.jd_kind || j.jd_cls)}</b><span class="r">${on ? '● ' : ''}${esc(RES(j))}</span>
      ${j.jd_unq ? `<small>${esc(j.jd_unq)}</small>` : ''}</div><div class="d">${why}${j.jd_eff ? ` (시행 ${esc(j.jd_eff)})` : ''}</div></div>`;
  };
  const anns = [...new Set(J.map(j => j.jd_ann).filter(Boolean))];
  return `<section class="card box jbox"><div class="jt">${esc(n[0])}</div>
   <div class="js">CAS ${esc(D.cas || '-')} · 상품 함량 ${esc(D.content_v || D.content || '표기 없음')}</div>
   <div class="jchips"><span class="${nHz ? 'y' : ''}">유해화학물질 ${nHz ? `<b>${nHz}</b>` : '해당 없음'}</span><span class="${ban ? 'y' : ''}">금지물질 ${ban ? '<b>해당</b>' : '해당 없음'}</span></div>
   ${meter}
   <div class="jlist">${[...J].sort((a, b) => (order[RES(a)] ?? 9) - (order[RES(b)] ?? 9)).map(item).join('')}</div>
   <div class="note">미터: 빨간 선 = 법정 기준, ● = 이 상품 함량, 분홍 = 해당 구간(로그 눈금)${anns.length ? ' · ' + anns.map(esc).join(' · ') : ''} ${src('결과엑셀/유해물질판정상세')}</div>
   <div class="note">${ws('문구')}최종 구매 전 최신 고시·MSDS를 다시 확인합니다.</div></section>`;
}

// 본인인증(성인) 묶음(사용자 지시 2026-12-11): 맨 위 막대의 '구매인증 필요' 태그를 빼고 구매절차와 묶어 유해화학물질 막대 같은 모양으로, 판정 근거(#judge) 바로 다음(접으면 막대 바로 아래)
function authBox() {
  if (D.hazard_yn !== 'Y') return '';
  return `<div class="hzbar y sian-auth" style="display:block">${ws('문구')}<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px"><span class="main">🔒 사업자구매인증 필요</span><div class="why">유해화학물질 구매 시 ①구매담당자 휴대폰인증과 ②사업자등록증을 제공해야 합니다.</div></div><div class="s-acards" style="display:none;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:8px;margin-top:10px"><div style="display:flex;gap:10px;align-items:flex-start;padding:12px;background:#fff;border:1px solid #f5d5d5;border-radius:10px;word-break:keep-all"><span style="flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9px;background:#ffecec"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#c62828" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V5l8-3v19M12 9h8v12M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/></svg></span><div style="min-width:0"><b style="display:block;font-size:13.5px;line-height:18px;color:#1c2430">사업자만 구매 가능</b><span style="display:block;margin-top:3px;font-size:12.5px;line-height:18px;color:#c62828">개인 구매 불가</span></div></div><div style="display:flex;gap:10px;align-items:flex-start;padding:12px;background:#fff;border:1px solid #f5d5d5;border-radius:10px;word-break:keep-all"><span style="flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9px;background:#ffecec"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#c62828" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M9.5 12l2 2 3.5-4M11 18.5h2"/></svg></span><div style="min-width:0"><b style="display:block;font-size:13.5px;line-height:18px;color:#1c2430">구매자 명의 휴대폰인증</b><span style="display:block;margin-top:3px;font-size:12.5px;line-height:18px;color:#c62828">19세 미만 주문 불가</span></div></div><div style="display:flex;gap:10px;align-items:flex-start;padding:12px;background:#fff;border:1px solid #f5d5d5;border-radius:10px;word-break:keep-all"><span style="flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9px;background:#ffecec"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#c62828" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7zM14 2v5h5M9 12h6M9 16h6"/></svg></span><div style="min-width:0"><b style="display:block;font-size:13.5px;line-height:18px;color:#1c2430">사업자등록증(고유번호증) 제출</b><span style="display:block;margin-top:3px;font-size:12.5px;line-height:18px;color:#4a5566">주문 또는 주문완료 후 제출 가능</span></div></div></div><a class="go" href="#" role="button" onclick="var c=this.previousElementSibling,o=c.style.display==='none';c.style.display=o?'grid':'none';this.textContent=o?'▴ 상세정보접기':'▾ 상세정보보기';return false">▾ 상세정보보기</a></div>`;
}

// 유해물질 표시 띠 (2026-11-23): 제목 바로 아래. 유해화학물질이면 빨간 띠 + 해당 분류 태그, 아니면 초록, 판정 자료가 없으면 회색
function hazardBar() {
  const J = D.judge || [], m = M || {};
  const hit = J.filter(j => j.jd_res === '해당' || j.jd_res === '시행예정');
  const kinds = [...new Set(hit.filter(j => j.jd_disp === '유해화학물질').map(j => j.jd_kind || j.jd_cls))];
  const ban = hit.some(j => j.jd_disp === '판매금지');
  const notes = [...new Set(J.filter(j => ['용도제한', '허가필요', '주의정보'].includes(j.jd_res)).map(j => j.jd_res))];
  const sig = /위험|경고/.test(m.ghs_signal || '') ? m.ghs_signal : '';
  const more = `${notes.map(x => `<span class="t amber">${esc(x)}</span>`).join('')}${sig ? `<span class="t sig">GHS 신호어 ${esc(sig)}</span>` : ''}`;
  if (D.hazard_yn === 'Y' || ban) {
    return `<div class="hzbar y"><span class="main">⚠ ${ban ? '판매금지 물질' : '유해화학물질'}</span>
      ${kinds.map(k => `<span class="t">${esc(k)}</span>`).join('')}${more}
      <a class="go" href="#judge" onclick="var j=document.getElementById('judge');if(!j)return true;j.hidden=!j.hidden;this.textContent=j.hidden?'▾ 상세정보보기':'▴ 상세정보접기';return false">▾ 상세정보보기</a>
      <div class="why">${esc(lines(basisText()).join(' · '))}</div></div>`;
  }
  if (J.length) return `<div class="hzbar n"><span class="main">✓ 유해화학물질 해당 없음</span>${more}<a class="go" href="#judge" onclick="var j=document.getElementById('judge');if(!j)return true;j.hidden=!j.hidden;this.textContent=j.hidden?'▾ 상세정보보기':'▴ 상세정보접기';return false">▾ 상세정보보기</a></div>`;
  if (SUB && SUB.keco) return `<div class="hzbar n"><span class="main">✓ 유해화학물질 해당 없음</span>${more}<span class="why2">공단 물질분류에 판매 관련 지정 없음</span></div>`;
  return `<div class="hzbar u"><span class="main">유해화학물질 판정 자료 없음</span>${more}<span class="why2">CAS ${esc(D.cas || '없음')} · 공단 물질분류 자료가 없습니다</span></div>`;
}

// 물성·특성 (2026-11-23): 상품 기본 정보 + MSDS 물성 + 이명(동의어)을 한 섹션에
// 밀도표 팝업: 물 용액의 농도별·온도별 밀도(content_pct.tables_json -> data/density.json)
const DSRC = { P: "International Critical Tables (Perry's Chemical Engineers' Handbook 수록)", E: 'The Engineering ToolBox' };
async function openDens(btn) {
  let t;
  for (const fresh of [false, true]) { try { t = (await getJSON('density.json', fresh))[D.dt]; break; } catch (e) { t = null; } }   // 브라우저가 저장해 둔 실패 응답이면 새로 받음
  if (!t) { btn.textContent = '불러오지 못함'; setTimeout(() => { btn.textContent = '밀도표'; }, 2500); return; }
  document.getElementById('sian-dens')?.remove();
  const pm = /([\d.]+)%\)/.exec(D.content_v || '') || /^\D{0,2}([\d.]+)\s*%$/.exec(D.content || ''), p = pm ? +pm[1] : null, solid = !D.dens && !/\(/.test(D.content_v || '');
  const near = p === null || solid ? null : t.r.reduce((a, r) => Math.abs(r[0] - p) < Math.abs(a - p) ? r[0] : a, t.r[0][0]);
  const w = document.createElement('div'); w.id = 'sian-dens'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', '밀도표');
  w.innerHTML = `<style>#sian-dens{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:16px;font-size:14px;line-height:1.5;color:#1e293b;text-align:left}
#sian-dens .b{position:relative;background:#fff;border-radius:14px;max-width:min(960px,100%);max-height:86vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.25)}
#sian-dens .h{display:flex;justify-content:space-between;gap:16px;align-items:center;padding:14px 18px;border-bottom:1px solid #e2e8f0;font-weight:700;font-size:16px}#sian-dens .h small{font-weight:400;color:#64748b;font-size:13px}
#sian-dens .h button{border:0;background:none;font-size:18px;line-height:1;padding:8px;cursor:pointer;color:#475569}#sian-dens .t{overflow:auto;padding:0 18px;flex:1 1 auto;min-height:0}
#sian-dens table{border-collapse:separate;border-spacing:0;width:100%;font-variant-numeric:tabular-nums}#sian-dens th,#sian-dens td{padding:7px 12px;text-align:right;white-space:nowrap;border-bottom:1px solid #eef2f7}
#sian-dens thead th{position:sticky;top:0;background:#fff;z-index:1;border-bottom:1px solid #cbd5e1}#sian-dens th:first-child{position:sticky;left:0;background:#fff;text-align:left}#sian-dens thead th:first-child{z-index:2}
#sian-dens .n th,#sian-dens .n td{background:#eaf1fe;font-weight:700}#sian-dens .f{padding:12px 18px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0}
#sian-dens .rz{position:absolute;z-index:3;touch-action:none}#sian-dens .rz[data-d=e],#sian-dens .rz[data-d=w]{top:14px;bottom:14px;width:7px;cursor:ew-resize}#sian-dens .rz[data-d=n],#sian-dens .rz[data-d=s]{left:14px;right:14px;height:7px;cursor:ns-resize}
#sian-dens .rz[data-d*=e]{right:0}#sian-dens .rz[data-d*=w]{left:0}#sian-dens .rz[data-d*=n]{top:0}#sian-dens .rz[data-d*=s]{bottom:0}#sian-dens .rz.c{width:18px;height:18px}
#sian-dens .rz[data-d=se],#sian-dens .rz[data-d=nw]{cursor:nwse-resize}#sian-dens .rz[data-d=ne],#sian-dens .rz[data-d=sw]{cursor:nesw-resize}
#sian-dens .rz[data-d=se]{background:linear-gradient(135deg,transparent 50%,#94a3b8 50% 56%,transparent 56% 68%,#94a3b8 68% 74%,transparent 74%)}#sian-dens .rz[data-d=ne]{width:9px;height:9px}@media (pointer:coarse){#sian-dens .rz{display:none}}</style>
<div class="b"><div class="h"><span>${esc(t.ko)} 물 용액 밀도표 <small>g/cm³</small></span><button type="button" aria-label="닫기">✕</button></div>
<div class="t" tabindex="0"><table><thead><tr><th>농도(질량 %)</th>${t.t.map(x => `<th>${x}℃</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr${r[0] === near ? ' class="n"' : ''}><th>${r[0]}%</th>${t.t.map((_, i) => `<td>${r[i + 1] ? r[i + 1].toFixed(4) : '-'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="f">${near === null ? '' : `파란 줄: 이 상품 농도(${p}%)와 가장 가까운 농도<br>`}순수한 물 용액의 문헌 값이며, 실제 제품은 조금 다를 수 있습니다. 출처: ${DSRC[t.s]}</div>${['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se'].map(d => `<i class="rz${d[1] ? ' c' : ''}" data-d="${d}"></i>`).join('')}</div>`;
  const was = document.activeElement, key = e => { if (e.key === 'Escape') close(); }, close = () => { w.remove(); document.removeEventListener('keydown', key); if (was && was.focus) was.focus(); };
  // 네 변·모서리를 끌어 크기 조절(사용자 지시 2026-12-22). 끌고 난 직후의 click은 바깥을 누른 것으로 보지 않음
  const box = w.querySelector('.b'); let dragged = 0;
  w.addEventListener('pointerdown', e => {
    const h = e.target.closest('.rz'); if (!h || e.button) return;
    e.preventDefault(); h.setPointerCapture(e.pointerId);
    const d = h.dataset.d, r = box.getBoundingClientRect(), x = e.clientX, y = e.clientY, lim = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));
    const mv = ev => {
      let L = r.left, T = r.top, R = r.right, B = r.bottom; const dx = ev.clientX - x, dy = ev.clientY - y;
      if (d.includes('e')) R = lim(R + dx, L + 300, innerWidth - 4); if (d.includes('w')) L = lim(L + dx, 4, R - 300);
      if (d.includes('s')) B = lim(B + dy, T + 220, innerHeight - 4); if (d.includes('n')) T = lim(T + dy, 4, B - 220);
      Object.assign(box.style, { position: 'fixed', left: L + 'px', top: T + 'px', width: R - L + 'px', height: B - T + 'px', maxWidth: 'none', maxHeight: 'none' });
    };
    const up = () => { dragged = Date.now(); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  });
  w.addEventListener('click', e => { if (Date.now() - dragged < 300) return; if (e.target === w || e.target.closest('.h button')) close(); });
  document.addEventListener('keydown', key); document.body.appendChild(w); w.querySelector('.h button').focus();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dbtn'); if (b) openDens(b); });

function propsBox(n, p) {
  const m = M || {};
  const tile = ([k, v, cls]) => `<div class="${cls || ''}"><div class="k">${k}</div><div class="v">${v ? esc(v) : '<span class="res-n">-</span>'}</div></div>`;
  const basic = [['CAS No.', D.cas], ['자체코드', CODE], ['제조사', D.maker], ['등급', D.grade], ['포장', D.packing], ['함유량', D.content_v || D.content]];   // 재고·상품가·배송안내는 물성과 관계없어 뺌(2026-11-23)
  const phys = [['성상', m['성상']], ['색상', m['색상']], ['냄새', m['냄새']], null, ['녹는점', m['녹는점']], ['끓는점', m['끓는점']], ['인화점', m['인화점']], ['pH', m['ph']]];
  // 중요 물성 8개 추가(사용자 지시 2026-12-12): 기본 8개도 같이 값이 있을 때만 보임('자료없음' 숨김). 분자식·분자량은 MSDS에 없으면 공단 자료
  const kc = (SUB && SUB.keco) || {}, has = v => v && /[0-9A-Za-z가-힣]/.test(v) && !/^(자료\s*없음|해당\s*없음|확인\s*불가|없음|N\/?A)/i.test(v.trim());
  // 분자식·구조식 그림을 한 칸에(사용자 지시 2026-12-12). 정확한 것만: pubchem_check.py가 확정한 SUB.pc = {f, cid}
  const pc = (SUB && SUB.pc) || {}, sub = f => esc(f).replace(/([A-Za-z)\]])(\d+(?:\.\d+)?)/g, '$1<sub>$2</sub>');
  const mw = /^\s*(\d+(?:\.\d+)?)\s*(?:g\/mol)?\s*$/.exec(m['분자량'] || ''), cid = pc.cid && !(mw && pc.mw && Math.abs(mw[1] - pc.mw) > Math.max(.06, pc.mw * .0015)) ? pc.cid : 0;   // 이 상품 MSDS 분자량이 그림과 다르면 그림을 뺌(모두 일치하는 것만)
  const fTile = pc.f ? `<div class="pf${cid ? ' im' : ''}"><div class="k">분자식</div><div class="v">${sub(pc.f)}</div>${cid ? `<img src="${BASE}struct/${cid}.svg" alt="${esc(pc.f)} 구조식" loading="lazy" onerror="this.remove()">` : ''}</div>` : '';
  // 비중이 MSDS에 없으면 농도로 구한 용액 밀도, 밀도표가 있는 물질이면 작은 '밀도표' 단추(사용자 지시 2026-12-22)
  const sg = has(m['비중']), dv = sg ? esc(m['비중']) : D.dens ? `${esc(D.dens)}<small class="dsrc">밀도표로 계산</small>` : '';
  const dTile = dv || D.dt ? `<div><div class="k">${sg ? '비중' : '밀도'}${D.dt ? '<button type="button" class="dbtn">밀도표</button>' : ''}</div><div class="v">${dv || '물 용액 밀도표 참고'}</div></div>` : '';
  phys.push(...[['분자량', has(m['분자량']) ? m['분자량'] : kc.mw], ['용해도', m['용해도']], ['증기압', m['증기압']], ['증기밀도', m['증기밀도']], ['자연발화온도', m['자연발화온도']], ['폭발한계(상한/하한)', m['폭발']], ['점도', m['점도']]]);
  const syn = n[1] ? n[1].split(' | ') : [];
  return `<section class="card box props"><h2>물성·특성</h2>${M ? '<p class="pnote">물성·특성은 MSDS 값 기준으로 표기하였습니다.</p>' : ''}
   <div class="ptiles">${basic.map(tile).join('')}</div>
   <div class="psub">물리·화학적 특성 <small>${M ? 'MSDS 9번' : 'MSDS 없음'}${has(kc.formula) || has(kc.mw) ? ' · 한국환경공단' : ''}</small></div>
   <div class="ptiles phys2">${[...phys.slice(0, 3).filter(x => has(x[1])).map(tile), fTile, dTile, ...phys.slice(4).filter(x => has(x[1])).map(tile)].join('')}</div>
   <div class="psub">이명(동의어)${n[2] & 2 ? '<span class="sug">제안 동의어</span>' : ''}${src(n[2] & 2 ? '상품명작업/(제안)노출동의어' : '상품명작업/노출동의어')}</div>
   <div class="syntags">${syn.length ? syn.map(s => `<span>${esc(s)}</span>`).join('') : '<span class="res-n">-</span>'}</div></section>`;
}

// 값이 있는 것만(자료없음·이용 가능하지 않음 등은 없는 것으로)
const real = v => { const t = String(v || '').trim(); return t && !/^[\s·\-.]*(자료\s*없음|해당\s*없음|없음|이용\s*가능(하지\s*않음|한\s*자료가\s*없음)|Y|N\/?A)?[\s.]*$/i.test(t) ? t : ''; };
const msdsSrc = () => M && M.msds_file ? `공급사 MSDS ${esc(M.msds_file)}` : '';

// 1그룹 = 취급·보관·폐기(사용자 지시 2026-12-12: 응급조치와 나눔). 있는 항목만, 하나도 없으면 구역을 만들지 않음
function msdsBox(n) {
  const m = M || {};
  const rows = [['취급 방법', m['취급']], ['보관 방법', m['저장']], ['피해야 할 물질', m['회피물질']], ['폐기 시 주의사항', real(m['폐기주의사항']) || m['폐기방법']]].map(r => [r[0], real(r[1])]).filter(r => r[1]);
  if (!rows.length) return '';
  return `<section class="card box"><h2>취급 및 저장방법·폐기</h2>
   <dl class="kv">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>
   <div class="note">출처: ${msdsSrc()} ${src('msds/' + String(shard(CODE, MANIFEST.shards.msds)).padStart(3, '0') + '.json')}</div></section>`;
}

// 2그룹 = 노출 시 증상(화학물질안전원) + 응급조치(MSDS)를 노출 경로끼리 나란히(사용자 지시 2026-12-12). 있는 것만, 증상은 앞 3개까지 보이고 나머지는 펼침
function exposeBox() {
  const m = M || {}, ni = (SUB && SUB.nics[0]) || {}, KEEP = 3;
  const lines = v => real(v).split(/\n+/).map(x => x.replace(/^\s*·\s*/, '').trim()).filter(real);
  const ul = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const sym = a => a.length > KEEP + 1 ? `${ul(a.slice(0, KEEP))}<details><summary><span class="o">${a.length - KEEP}개 더 보기</span><span class="c">접기</span></summary>${ul(a.slice(KEEP))}</details>` : ul(a);
  const gen = lines(ni.ni_symptom);
  const rows = [['흡입', 'ni_inhale', '흡입'], ['피부', 'ni_skin', '피부'], ['눈', 'ni_eye', '눈'], ['섭취', 'ni_oral', '먹었을때']].map(r => [r[0], lines(ni[r[1]]), real(m[r[2]])]).filter(r => r[1].length || r[2]);
  if (!gen.length && !rows.length) return '';
  const hs = gen.length || rows.some(r => r[1].length), ha = rows.some(r => r[2]);
  const from = [ha ? '응급조치 ' + msdsSrc() : '', hs ? '노출 시 증상 화학물질안전원 화학물질 안전관리정보' : ''].filter(Boolean).join(' · ');
  return `<section class="card box"><h2>${[hs ? '노출 시 증상' : '', ha ? '응급조치' : ''].filter(Boolean).join('·')}</h2>
   <div class="xp${hs && ha ? '' : ' one'}">
    ${hs && ha && rows.length ? `<div class="xh"><span></span><b>노출 시 증상</b><b>응급조치</b></div>` : ''}
    ${gen.length ? `<div class="xr"><div class="xk">일반증상</div><div class="xs all">${sym(gen)}</div></div>` : ''}
    ${rows.map(r => `<div class="xr"><div class="xk">${r[0]}</div>${r[1].length ? `<div class="xs${r[2] ? '' : ' all'}"><em>노출 시 증상</em>${sym(r[1])}</div>` : hs ? '<div class="xs no"></div>' : ''}${r[2] ? `<div class="xa"><em>응급조치</em>${esc(r[2])}</div>` : ''}</div>`).join('')}
   </div>
   <div class="note">출처: ${from}</div></section>`;
}

function infoTab(n, p) {
  const m = M || {};
  const kinds = [...new Set((D.judge || []).filter(j => j.jd_res === '해당').map(j => j.jd_kind || j.jd_cls))];
  const pict = (m.ghs_pict || '').split(/\s*\|\s*|\s+/).filter(x => /^GHS0\d$/.test(x));
  // 기본정보 표·탭 삭제(사용자 지시 2026-12-11: 위쪽 상품 정보와 겹침). 유해화학물질 법정 고지·분류표시가 있으면 그 상자만, 없으면 시약 용도 안내만
  const legal = D.hazard_yn === 'Y' || m.ghs_signal || pict.length || m.ghs_class;
  if (!legal) return '';   // 2026-12-11: 법정 고지·분류표시 상자는 판정 근거(#judge) 안에 넣어 '판정 근거 보기'를 누를 때 보임, 시약 용도 안내·정부 공공데이터 구역은 삭제(2026-12-12)
  return `<section class="card box">
   ${D.hazard_yn === 'Y' ? `<h3 style="font-size:15px;margin:18px 0 6px">유해화학물질등 판매자 법정 고지</h3>
    <dl class="kv"><dt>유해화학물질 해당 여부</dt><dd>${ws('문구')}이 제품은 유해화학물질등에 해당합니다.</dd><dt>유해화학물질 구분</dt><dd>${val(kinds.join(' · '), '유해물질판정상세/해당 분류')}</dd>
     <dt>함량기준</dt><dd>${esc(basisText())}${src('공급사상품목록/유해물질판정기준')}</dd></dl>` : ''}
   ${m.ghs_signal || pict.length || m.ghs_class ? `<h3 style="font-size:15px;margin:18px 0 6px">분류표시 (MSDS 2번)</h3>
    <div>신호어 <b class="res-y">${esc(m.ghs_signal || '-')}</b> · UN No. ${esc(m.un_no || '-')}</div>
    <div class="ghs">${pict.map(g => `<img src="${BASE}ghs/${g}.svg" alt="${g}" title="${g}">`).join('')}</div>
    <table class="t"><thead><tr><th>유해성 분류</th><th>유해·위험문구</th></tr></thead><tbody><tr><td style="white-space:pre-line">${esc(m.ghs_class)}</td><td style="white-space:pre-line">${esc(m.ghs_h)}</td></tr></tbody></table>
    ${m.ghs_p ? `<details style="margin-top:8px"><summary>예방조치문구</summary><div style="white-space:pre-line;font-size:13px">${esc(m.ghs_p)}</div></details>` : ''}` : ''}
   </section>`;
}

// 등급 안내 (2026-11-23): 상품 등급마다 영문 이름·국문 뜻(대정 사이트 등급 설명으로 만든 data/grades.json), 아래에 주요 등급 표
// 보강(2026-11-23): grades.json = {g: {등급: [영문, 국문, 분류, 용도]}, groups, ladder}. 표는 분류별로 전체 등급, 용도 컬럼, 순도 순서 막대
let GRADES = { g: {}, groups: [], ladder: [] };
function gradeBox() {
  const G = GRADES.g || {};
  const mine = (D.grade || '').split(' | ').filter(Boolean);
  if (!mine.length) return '';
  const card = g => {
    const i = G[g];
    return `<div class="gcard${i ? '' : ' none'}"><div class="gcode">${esc(g)}</div><div class="gtxt">
      ${i ? `<div class="gkr">${esc(i[1] || i[0])}</div>${i[1] && i[0] ? `<div class="gen">${esc(i[0])}</div>` : ''}${i[3] ? `<div class="guse">${esc(i[3])}</div>` : ''}`
          : '<div class="gen">등급 설명 자료 없음</div>'}</div></div>`;
  };
  const ladder = (GRADES.ladder || []).map(g => `<span class="${mine.includes(g) ? 'on' : ''}"><b>${esc(g)}</b>${esc((G[g] || [])[1] || '')}</span>`).join('<i>›</i>');
  const groups = (GRADES.groups || []).map(gr => {
    const rows = (GRADES.order || Object.keys(G)).filter(g => G[g] && G[g][2] === gr);
    if (!rows.length) return '';
    return `<tr class="grp"><td colspan="4">${esc(gr)}</td></tr>` + rows.map(g => `<tr class="${mine.includes(g) ? 'on' : ''}"><td><b>${esc(g)}</b></td><td>${esc(G[g][1] || '-')}</td><td class="en">${esc(G[g][0] || '-')}</td><td>${esc(G[g][3] || '-')}</td></tr>`).join('');
  }).join('');
  return `<section class="card box grade"><h2>등급 안내</h2>
   <div class="gcards">${mine.map(card).join('')}</div>
   ${ladder ? `<div class="gladder"><span class="lbl">일반 등급 순도</span>${ladder}<span class="lo">높음 → 낮음</span></div>` : ''}
   <details class="gall"><summary>시약 등급 전체 보기 <small>${Object.keys(G).length}종 · 분류별</small></summary>
    <div style="overflow-x:auto"><table class="t"><thead><tr><th style="width:96px">등급</th><th style="width:120px">뜻</th><th>영문</th><th>주요 용도</th></tr></thead><tbody>${groups}</tbody></table></div></details>
   <div class="note">같은 물질이라도 등급에 따라 순도·불순물 규격과 용도가 다릅니다. 실험 목적에 맞는 등급을 선택하세요.<br>
    등급 이름·뜻은 공급사 표기, 용도는 일반적인 시약 등급 기준이며 세부 규격은 제조사마다 다를 수 있습니다. ${src('grades.json: 대정 등급 설명 + grades.USE')}</div></section>`;
}

function draw() {
  const n = nameOf(CODE), p = [0, 0, 0, '', 0];
  ROOT.innerHTML = `${hazardBar()}<div id="judge" hidden>${judgeBox(n)}${infoTab(n, p)}</div>${authBox()}${propsBox(n, p)}${msdsBox(n)}${exposeBox()}${gradeBox()}`;
}
(async () => {
  try {
    MANIFEST = await getJSON('manifest.json', true);
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = BASE + 'sian_detail.css?v=041a8009ee'; document.head.appendChild(css);
    const pre = prefixOf(CODE), n = MANIFEST.shards.product[pre];
    if (!n) { ROOT.textContent = ''; return; }
    const prod = await getJSON(`product/${pre}_${String(shard(CODE, n)).padStart(2, '0')}.json`);
    D = prod[CODE];
    if (!D) { ROOT.textContent = ''; return; }
    const [ms, sub, nm, gr] = await Promise.all([
      getJSON(`msds/${String(shard(CODE, MANIFEST.shards.msds)).padStart(3, '0')}.json`),
      D.cas ? getJSON(`substance/${shard(D.cas, MANIFEST.shards.substance)}.json`) : Promise.resolve({}),
      getJSON(`names_sh/${pre}_${String(shard(CODE, n)).padStart(2, '0')}.json`), getJSON('grades.json').catch(() => null)]);
    M = ms[CODE] || null; SUB = sub[D.cas] || null; NAMES[pre] = nm; if (gr) GRADES = gr;
    draw();
  } catch (e) { ROOT.textContent = '상세 정보를 불러오지 못했습니다.'; console.error('sian', e); }
})();
})();
