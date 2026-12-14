/* 분자 3D 보기 (2026-12-14 사용자 지시). 상세 화면에서 '3D'를 누를 때만 받음(sian_shell.js molBtn). 외부 프로그램 없이 캔버스에 공·막대로 그림.
   자료 = mol3d/<CID>.json (pubchem_3d.py가 계산. 측정값이 아니라 계산한 모양이라 화면에 적음). 원자 색 = 분자 모형 관례(CPK) 색, 값은 Jmol 색표(jmol.sourceforge.net/jscolors) 그대로(사용자 지시 2026-12-14). 큰 창에 색 설명 */
(function () {
  var COL = { H: ['#ffffff', '#b8b8b8', '#ffffff'], C: ['#9d9d9d', '#373737', '#909090'], O: ['#ff2a2a', '#940808', '#ff0d0d'], N: ['#4965f9', '#1c2e90', '#3050f8'], S: ['#ffff30', '#b2b222', '#ffff30'], P: ['#ff8f1f', '#944a00', '#ff8000'], F: ['#9de465', '#54822e', '#90e050'], Cl: ['#3af23a', '#128b12', '#1ff01f'], Br: ['#b14343', '#601818', '#a62929'], I: ['#a11fa1', '#560056', '#940094'], Si: ['#f2cfab', '#9c8268', '#f0c8a0'] };   // [밝은 쪽, 어두운 쪽, 표준 색]
  var R = { H: .3, C: .46, N: .45, O: .45, F: .42, S: .56, P: .56, Cl: .54, Br: .58, I: .64, Si: .58 };
  var NM = { H: '수소', C: '탄소', O: '산소', N: '질소', S: '황', P: '인', F: '플루오린', Cl: '염소', Br: '브로민', I: '아이오딘', Si: '규소' };
  var DATA = {};
  var get = function (cid) { return DATA[cid] || (DATA[cid] = fetch(window.SIAN.B + 'mol3d/' + cid + '.json').then(function (r) { if (!r.ok) throw new Error('mol3d ' + r.status); return r.json(); }).catch(function (e) { delete DATA[cid]; throw e; })); };

  function view(cv, m, zoom) {
    var ax = .38, ay = -.5, z = 1, drag = null, spin = true, vis = true, raf = 0, last = 0, rest = 0;   // 늘 천천히 돎(사용자 지시 2026-12-14): PC의 '움직임 줄이기' 설정이 켜져 있어도. 끌면 멈추고 놓은 뒤 1.5초에 다시 돎
    var A = m.a.map(function (a) { return { e: a[0], x: a[1], y: a[2], z: a[3], h: Math.hypot(a[1], a[3]), r: R[a[0]] || .5 }; });
    var RH = Math.max.apply(0, A.map(function (a) { return Math.hypot(a.h, a.y) + a.r; }));
    var draw = function () {
      var w = cv.clientWidth, h = cv.clientHeight, d = window.devicePixelRatio || 1; if (!w || !h) return;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      var ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay);
      var Q = A.map(function (a) { var t = a.z * cb - a.x * sb; return [a.x * cb + a.z * sb, a.y * ca - t * sa, a.y * sa + t * ca]; });
      var RV = Math.max.apply(0, A.map(function (a) { return Math.abs(a.y * ca) + a.h * Math.abs(sa) + a.r; }));   // 도는 동안 위아래로 잘리지 않는 크기
      var s = Math.min(w / 2 / RH, h / 2 / RV) * .88 * z, D = RH * 8;
      var pr = function (p) { var k = s * D / (D - p[2]); return [w / 2 + p[0] * k, h / 2 - p[1] * k, k]; };
      var L = A.map(function (a, i) { return [Q[i][2], 0, i]; });
      m.b.forEach(function (b) {
        var P = Q[b[0]], S = Q[b[1]], mid = [0, 1, 2].map(function (k) { return (P[k] + S[k]) / 2; });
        L.push([P[2] + (mid[2] > P[2] ? .01 : -.01), 1, b[0], mid, b], [S[2] + (mid[2] > S[2] ? .01 : -.01), 1, b[1], mid, b]);   // 뒤로 가는 막대는 원자보다 먼저, 앞으로 오는 막대는 나중에
      });
      L.sort(function (p, q) { return p[0] - q[0]; }).forEach(function (o) {
        var a = A[o[2]], c = COL[a.e] || COL.Si, O = Q[o[2]], p, i;
        if (!o[1]) {
          p = pr(O); var r = a.r * p[2], G = g.createRadialGradient(p[0] - r * .35, p[1] - r * .4, r * .1, p[0], p[1], r);
          G.addColorStop(0, '#fff'); G.addColorStop(.35, c[0]); G.addColorStop(1, c[1]); g.fillStyle = G; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); return;
        }
        var v = [0, 1, 2].map(function (k) { return o[3][k] - O[k]; }), t = a.r * .86 / (Math.hypot(v[0], v[1], v[2]) || 1), n = o[4][2];
        p = pr([0, 1, 2].map(function (k) { return O[k] + v[k] * t; }));
        var q = pr(o[3]), e0 = pr(Q[o[4][0]]), e1 = pr(Q[o[4][1]]), dx = e1[0] - e0[0], dy = e1[1] - e0[1], l = Math.hypot(dx, dy) || 1, W = (n > 1 ? .13 : .2) * q[2];
        for (i = 0; i < n; i++) { var f = (i - (n - 1) / 2) * .24 * q[2], X = -dy / l * f, Y = dx / l * f;
          [[W, c[1]], [W * .45, c[0]]].forEach(function (u) { g.strokeStyle = u[1]; g.lineWidth = u[0]; g.beginPath(); g.moveTo(p[0] + X, p[1] + Y); g.lineTo(q[0] + X, q[1] + Y); g.stroke(); }); }
      });
    };
    cv.onpointerdown = function (e) { drag = [e.clientX, e.clientY]; spin = false; clearTimeout(rest); try { cv.setPointerCapture(e.pointerId); } catch (x) { } };
    cv.onpointermove = function (e) { if (!drag) return; ay += (e.clientX - drag[0]) * .011; ax = Math.max(-1.57, Math.min(1.57, ax + (e.clientY - drag[1]) * .011)); drag = [e.clientX, e.clientY]; draw(); };
    cv.onpointerup = cv.onpointercancel = function () { drag = null; clearTimeout(rest); rest = setTimeout(function () { spin = true; loop(); }, 1500); };
    if (zoom) cv.addEventListener('wheel', function (e) { e.preventDefault(); z = Math.min(4, Math.max(.6, z * (e.deltaY < 0 ? 1.1 : .9))); draw(); }, { passive: false });
    if (window.ResizeObserver) new ResizeObserver(draw).observe(cv);
    if (window.IntersectionObserver) new IntersectionObserver(function (E) { var was = vis; vis = E[E.length - 1].isIntersecting; if (vis && !was) loop(); }).observe(cv);
    var step = function (t) { raf = 0; if (!cv.isConnected || !spin || !vis) return; ay += Math.min(50, last ? t - last : 16) * .0005; last = t; draw(); raf = requestAnimationFrame(step); };   // 한 바퀴 약 12초
    var loop = function () { if (raf) return; last = 0; raf = requestAnimationFrame(step); };
    draw(); loop();
  }

  var big = function (cid, name, f) {
    get(cid).then(function (m) {
      var E = []; m.a.forEach(function (a) { if (E.indexOf(a[0]) < 0) E.push(a[0]); });
      var b = document.createElement('div'); b.id = 'sian-m3'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', '분자 3D 보기');
      b.innerHTML = '<div class="b"><div class="h"><span></span><button type="button" aria-label="닫기">✕</button></div><canvas></canvas><div class="f">' +
        E.map(function (e) { return '<span><i style="background:' + (COL[e] || COL.Si)[2] + '"></i>' + (NM[e] || '') + ' ' + e + '</span>'; }).join('') +
        '<em>' + (window.matchMedia('(pointer: coarse)').matches ? '손가락으로 밀어서 돌리기' : '끌어서 돌리기 · 휠로 확대') + '<br>계산으로 만든 모양입니다(측정값 아님). 실제 분자는 결합이 돌면서 모양이 달라질 수 있습니다.</em></div></div>';
      b.querySelector('.h span').innerHTML = window.SIAN.esc(name) + ' <small>' + f + '</small>';
      var was = document.activeElement, close = function () { b.remove(); document.removeEventListener('keydown', key); if (was && was.focus) was.focus(); }, key = function (e) { if (e.key === 'Escape') close(); };
      b.addEventListener('click', function (e) { if (e.target === b || e.target.closest('.h button')) close(); });
      document.addEventListener('keydown', key); document.body.appendChild(b); view(b.querySelector('canvas'), m, true); b.querySelector('.h button').focus();
    }).catch(fail);
  };
  var fail = function () { window.SIAN.toast('3D 자료를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.'); };
  window.SIAN.mol3d = {
    // 구조식 칸(.pf.im) 안에서 구조식 그림 자리에 3D를 보임
    show: function (box, cid, name, f, quiet) {
      return get(cid).then(function (m) {
        if (box.querySelector('.s-m3w')) return;
        var w = document.createElement('div'); w.className = 's-m3w'; w.innerHTML = '<canvas aria-label="분자 3D 모양"></canvas><small>계산한 모양</small><button type="button">⤢ 크게</button>';
        box.appendChild(w); box.classList.add('m3on'); view(w.querySelector('canvas'), m, false); w.querySelector('button').onclick = function () { big(cid, name, f); };
      }).catch(function (e) { if (!quiet) fail(); throw e; });
    },
    hide: function (box) { var w = box.querySelector('.s-m3w'); if (w) w.remove(); box.classList.remove('m3on'); }
  };
})();
