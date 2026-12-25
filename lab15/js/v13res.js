/* =====================================================================
   벨칸토 코치 13차 — '세로로 내는 소리' 화면을 '높은 음에서 턱 열기'로 (시험판 bc-13-app 전용, 사용자 피드백 12-12)
   근거(요약): 높은 음에서 턱을 열면 첫 울림(F1)이 올라가 음 높이를 따라갈 수 있음(Sundberg & Skoog 1997 · Joliveau 외 2004).
             '소리가 세로로 간다'는 비유. 입을 옆으로 벌리는 것 자체가 나쁘다는 근거는 약함(웃는 입도 F1을 올림) →
             판정은 '높은 음에서 입(턱)이 덜 열렸나'만 봄.
   - 입 그림(정면 아래 얼굴) 하나가 설명을 대신함: 예시 = 음이 오를수록 턱이 세로로 열림, 틀린 예 = 턱은 닫힌 채 옆으로 벌어지고 조임(빨강)
   - 부를 때 마이크 프레임(BCMic: f0·F1·F2)으로 입 열림·벌림을 짐작해 그림이 따라감. 높은 음인데 F1이 낮으면 빨강 테두리, 맞으면 초록
   - 끝까지 부른 뒤 큰 색 면 + 한 줄. 설명 글·막대 판·음이름 알약은 숨기고 진행 막대로
   - v3drills.js(판정·피아노 순서·결과 계산)는 그대로 두고 감싸기만. var/function만. 움직임 줄이기면 움직임 끔
   ===================================================================== */
(function(){
  'use strict';
  var view = document.getElementById('view-resonance'), card = document.getElementById('resCard');
  if (!view || !card || !window.BCDrills) return;
  function E(id){ return document.getElementById(id); }
  function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
  function med(a){ if(!a.length) return null; var b=a.slice().sort(function(x,y){return x-y;}),h=b.length>>1; return b.length%2?b[h]:(b[h-1]+b[h])/2; }
  function reduced(){ return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-reduced') === '1'); }
  function actx(){ try { return window.ensureCtx ? ensureCtx() : null; } catch(e){ return null; } }
  function voiceId(){ try { var v = window.BCPrefs && BCPrefs.voice ? BCPrefs.voice() : 'tenor'; return (typeof VOICES !== 'undefined' && VOICES[v]) ? v : 'tenor'; } catch(e){ return 'tenor'; } }
  function female(){ try { var g = BCDrills.guess && BCDrills.guess(); if (g && BCDrills.partUnknown && BCDrills.partUnknown()) return g === 'f'; } catch(e){} return !!(typeof VOICES !== 'undefined' && VOICES[voiceId()] && VOICES[voiceId()].female); }
  function vowel(){ return (typeof drillState !== 'undefined' && drillState.resonance && drillState.resonance.mode) || 'a'; }
  function ref(v){ try { return BCDrills.vref(v); } catch(e){ return [650,1080]; } }
  var STEPS = [0,2,4,5,7,5,4,2,0];
  var NK = ['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
  function ko(m){ m = Math.round(m); return NK[((m%12)+12)%12] + (Math.floor(m/12)-1); }
  function midiOf(f){ return f>0 ? 69 + 12*Math.log(f/440)/Math.LN2 : null; }
  var COL = { good:'#16B364', warn:'#F5A400', bad:'#E5484D' };

  /* ---------- 화면 틀 ---------- */
  var h1 = view.querySelector('h1'); if (h1) h1.textContent = '높은 음에서 턱 열기';
  var wrap = document.createElement('section'); wrap.className = 'v13r'; wrap.setAttribute('aria-label','입 모양 그림');
  wrap.innerHTML =
    '<div class="v13r-fig" data-q="">' +
      '<svg class="v13r-svg" viewBox="25 14 250 192" role="img" aria-label="입 모양">' +
        '<path class="v13r-face" fill="#F2E3D5" stroke="#09131F" stroke-width="3" stroke-linejoin="round"/>' +
        '<path class="v13r-nose" d="M132 40 Q150 58 168 40" fill="none" stroke="#09131F" stroke-width="3" stroke-linecap="round"/>' +
        '<g class="v13r-mouth">' +
          '<ellipse class="v13r-lip" fill="#E89A8E" stroke="#09131F" stroke-width="3"/>' +
          '<ellipse class="v13r-hole" fill="#2A1216"/>' +
          '<rect class="v13r-teeth" fill="#FFFFFF" rx="3"/>' +
          '<ellipse class="v13r-tongue" fill="#D9707A"/>' +
        '</g>' +
        '<g class="v13r-tense"><circle class="v13r-c1" r="10" fill="none" stroke="#E5484D" stroke-width="4"/><circle class="v13r-c2" r="10" fill="none" stroke="#E5484D" stroke-width="4"/>' +
          '<path class="v13r-neck" fill="none" stroke="#E5484D" stroke-width="5" stroke-linecap="round"/></g>' +
        '<g class="v13r-arrow" stroke="#FFFFFF" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="v13r-ar"/></g>' +
      '</svg>' +
      '<div class="v13r-note" aria-live="off"><b></b><span class="v13r-pbar"><i></i></span></div>' +
      '<div class="v13r-res" hidden><p></p></div>' +
    '</div>' +
    '<p class="v13r-cue" aria-live="polite"></p>' +
    '<div class="v13r-ex"><button type="button" class="v13r-exg">예시</button><button type="button" class="v13r-exb">틀린 예</button></div>';
  card.parentNode.insertBefore(wrap, card);
  var fig = wrap.querySelector('.v13r-fig'), svg = wrap.querySelector('svg');
  var Q = function(s){ return wrap.querySelector(s); };
  var face = Q('.v13r-face'), lip = Q('.v13r-lip'), hole = Q('.v13r-hole'), teeth = Q('.v13r-teeth'), tongue = Q('.v13r-tongue');
  var c1 = Q('.v13r-c1'), c2 = Q('.v13r-c2'), neck = Q('.v13r-neck'), tenseG = Q('.v13r-tense'), ar = Q('.v13r-ar');
  var noteB = Q('.v13r-note b'), pbar = Q('.v13r-pbar i'), noteBox = Q('.v13r-note'), cue = Q('.v13r-cue'), resBox = Q('.v13r-res'), resP = Q('.v13r-res p');
  var btnG = Q('.v13r-exg'), btnB = Q('.v13r-exb');

  /* 입 그리기: open 0~1(세로 열림) · spread 0~1(옆 벌림) · tense 0~1(조임, 빨강) */
  var S = { open:0.25, spread:0.15, tense:0, arrow:0 };
  function drawMouth(o, sp, te, arw){
    var cx = 150, cy = 112 + o*14;
    var rx = 34 + sp*30 - o*6, ry = 5 + o*34;
    var chin = 196 + o*22;
    face.setAttribute('d', 'M40 0 L40 110 C40 ' + (chin-30) + ' 95 ' + chin + ' 150 ' + chin + ' C205 ' + chin + ' 260 ' + (chin-30) + ' 260 110 L260 0 Z');
    lip.setAttribute('cx', cx); lip.setAttribute('cy', cy); lip.setAttribute('rx', (rx+7).toFixed(1)); lip.setAttribute('ry', (ry+7).toFixed(1));
    var hr = Math.max(0.8, ry - 2), hx = Math.max(4, rx - 2);
    hole.setAttribute('cx', cx); hole.setAttribute('cy', cy); hole.setAttribute('rx', hx.toFixed(1)); hole.setAttribute('ry', hr.toFixed(1));
    var tw = hx*1.2, th = Math.min(7, hr*0.5);
    teeth.setAttribute('x', (cx - tw/2).toFixed(1)); teeth.setAttribute('y', (cy - hr).toFixed(1)); teeth.setAttribute('width', tw.toFixed(1)); teeth.setAttribute('height', Math.max(0, th).toFixed(1));
    tongue.setAttribute('cx', cx); tongue.setAttribute('cy', (cy + hr*0.55).toFixed(1)); tongue.setAttribute('rx', (hx*0.7).toFixed(1)); tongue.setAttribute('ry', Math.max(0, hr*0.42).toFixed(1));
    c1.setAttribute('cx', (cx - rx - 9).toFixed(1)); c1.setAttribute('cy', cy); c2.setAttribute('cx', (cx + rx + 9).toFixed(1)); c2.setAttribute('cy', cy);
    neck.setAttribute('d', 'M118 ' + (chin+6) + ' Q150 ' + (chin+16) + ' 182 ' + (chin+6));
    tenseG.setAttribute('opacity', te.toFixed(2));
    lip.setAttribute('stroke', te > 0.5 ? '#E5484D' : '#09131F');
    /* 세로 화살표(턱 내림)는 예시에서만 */
    var ay0 = cy - ry - 14, ay1 = cy + ry + 14;
    ar.setAttribute('d', 'M272 ' + (ay0).toFixed(1) + ' L272 ' + (ay1).toFixed(1) + ' M265 ' + (ay1-8).toFixed(1) + ' L272 ' + (ay1).toFixed(1) + ' L279 ' + (ay1-8).toFixed(1));
    ar.parentNode.setAttribute('opacity', arw.toFixed(2));
    sidePaint(o, te, arw);
  }
  /* ---------- 고침 12-13 anat: 뮤즈 새 해부도 그림 — 옆 단면을 크게, 앞모습 입은 왼쪽 위 작은 판으로 ----------
     바른 예(턱 세로로 열림) = oral_side_ma, 틀린 예·덜 열림 = oral_side_basic. 같은 구도라 0.4초 교차 페이드.
     빛·화살표·이름표 칩은 그림 위 층(그림 좌표 = 원본 1440×960 픽셀: 입 (695,478) · 턱 끝 (660,560)) */
  var NSs = 'http://www.w3.org/2000/svg', side = document.createElementNS(NSs, 'svg'), SK = { k:'', q:'-' };
  side.setAttribute('class', 'v13r-side'); side.setAttribute('viewBox', '390 250 400 470'); side.setAttribute('preserveAspectRatio', 'xMidYMid slice'); side.setAttribute('aria-hidden', 'true');
  side.innerHTML = '<defs><filter id="v13rBlur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter></defs>' +
    '<rect x="0" y="0" width="1440" height="960" fill="#fff"/>' +
    '<g class="v13r-sim" data-k="ma"><rect x="0" y="0" width="1440" height="960" fill="#fff"/></g>' +
    '<ellipse class="v13r-sglow" cx="712" cy="492" rx="30" ry="52" filter="url(#v13rBlur)"/>' +
    '<path class="v13r-sar" d="M752 430 L752 560 M738 546 L752 562 L766 546"/>';
  fig.insertBefore(side, svg);
  var sCss = document.createElement('style');
  sCss.textContent =
    '.v13r-side,.v13r-chip,.v13r-lead{display:none !important}' +/* bc-58(사용자): 연습 화면은 코드로 그린 그림만 — 수채화 옆 단면 끔 */
    '.v13r-sim{opacity:0;transition:opacity .4s ease}.v13r-sim.on{opacity:1}' +
    '.v13r-sglow{opacity:0;transition:opacity .25s}.v13r-sglow.on{opacity:.5}' +
    '.v13r-sar{fill:none;stroke:#09131F;stroke-opacity:.7;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:0;transition:opacity .2s}' +
    '.v13r-chip{position:absolute;z-index:2;display:flex;flex-direction:column;gap:1px;padding:6px 11px 7px 13px;background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(9,19,31,.22);opacity:0;transition:opacity .3s;pointer-events:none}' +
    '.v13r-chip.on{opacity:1}.v13r-chip i{position:absolute;left:0;top:8px;bottom:8px;width:4px;border-radius:9999px}' +
    '.v13r-chip b{font-size:15px;line-height:20px;font-weight:700;color:#09131F}.v13r-chip span{font-size:14px;line-height:19px;font-weight:600;color:#09131F;white-space:nowrap}' +
    '.v13r-lead{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:1;opacity:0;transition:opacity .3s}' +
    '.v13r-chip.on + .v13r-lead{opacity:1}.v13r-lead line{stroke:#09131F;stroke-width:1.5}.v13r-lead circle{fill:#09131F;stroke:#fff;stroke-width:1.5}' +
    '.v13r-fig[data-res] .v13r-side,.v13r-fig[data-res] .v13r-chip,.v13r-fig[data-res] .v13r-lead{visibility:hidden}' +
    '@media (prefers-reduced-motion:reduce){.v13r-sim,.v13r-sglow,.v13r-chip,.v13r-lead{transition:none}}';
  document.head.appendChild(sCss);
  var sChip = document.createElement('div'); sChip.className = 'v13r-chip'; sChip.setAttribute('aria-hidden', 'true'); sChip.innerHTML = '<i></i><b>턱</b><span></span>'; fig.appendChild(sChip);
  var sLead = document.createElementNS(NSs, 'svg'); sLead.setAttribute('class', 'v13r-lead'); sLead.setAttribute('aria-hidden', 'true'); sLead.innerHTML = '<line/><circle r="4"/>'; fig.appendChild(sLead);
  function sidePaint(o, te, arw){
    SK.last = [o, te, arw];/* 12-13 화면 배치: 화면을 돌리거나 크기를 바꾸면 이름표 자리를 다시 놓음(아래 resize) */
    var k = (o >= 0.5 && te < 0.5) ? 'ma' : 'basic', q = fig.getAttribute('data-q') || '', gl = side.querySelector('.v13r-sglow');
    if (SK.k !== k){ SK.k = k; side.querySelector('.v13r-sim').classList.toggle('on', k === 'ma'); }
    side.querySelector('.v13r-sar').style.opacity = arw > 0.5 ? 1 : 0;
    var col = q === 'good' ? COL.good : (q === 'bad' ? COL.bad : (q === 'warn' ? COL.warn : ''));
    gl.style.fill = col || 'transparent'; gl.classList.toggle('on', !!col);
    if (SK.q !== q){ SK.q = q; sChip.classList.toggle('on', !!col);
      sChip.querySelector('i').style.background = col || '#8B95A1';
      sChip.querySelector('span').textContent = q === 'good' ? '세로로 열려요' : (q === 'bad' ? '덜 열렸어요' : (q === 'warn' ? '조금 더 열어요' : '')); }
    if (!col) return;
    try {
      var c = side.getScreenCTM(), F = fig.getBoundingClientRect(); if (!c || !F.width) return;
      var p = side.createSVGPoint(); p.x = 690; p.y = 520; p = p.matrixTransform(c);
      var px = p.x - F.left, py = p.y - F.top, ch = sChip.offsetHeight, cx = 12, cy = F.height - ch - 12;
      sChip.style.left = cx + 'px'; sChip.style.top = cy + 'px';
      var ln = sLead.firstChild, dt = sLead.lastChild, ex = cx + sChip.offsetWidth;
      ln.setAttribute('x1', px.toFixed(1)); ln.setAttribute('y1', py.toFixed(1)); ln.setAttribute('x2', ex.toFixed(1)); ln.setAttribute('y2', (cy + ch/2).toFixed(1));
      dt.setAttribute('cx', px.toFixed(1)); dt.setAttribute('cy', py.toFixed(1));
    } catch(e){}
  }
  var rzT13 = 0;
  function rePlace13(){ clearTimeout(rzT13); rzT13 = setTimeout(function(){ try { if (SK.last) sidePaint(SK.last[0], SK.last[1], SK.last[2]); } catch(e){} }, 120); }
  window.addEventListener('resize', rePlace13); window.addEventListener('orientationchange', function(){ rePlace13(); setTimeout(rePlace13, 400); });
  function setQ(q){ if (fig.getAttribute('data-q') !== q) fig.setAttribute('data-q', q); }
  function setNote(m, lo, hi){
    if (m == null){ noteB.textContent = ''; noteBox.classList.remove('on'); return; }
    noteB.textContent = ko(m); noteBox.classList.add('on');
    var p = hi > lo ? clamp((m - lo)/(hi - lo), 0, 1) : 0.5; pbar.style.height = Math.round(8 + p*92) + '%';
  }
  function setCue(t){ if (cue.textContent !== t) cue.textContent = t; }
  drawMouth(S.open, S.spread, 0, 0);

  /* ---------- 예시 소리 + 입 움직임(합성 소리 시간에 맞춤) ---------- */
  var EXS = { on:null, keys:[], tok:0, end:0, timer:0 };
  function withVow(v, k1, k2, fn){
    if (typeof VOW === 'undefined') return fn();
    var g = female() ? 'f' : 'm', o = VOW[g] && VOW[g][v]; if (!o) return fn();
    var keep = o.slice(); var nv = o.slice(); nv[0] = o[0]*k1; nv[1] = o[1]*k2; VOW[g][v] = nv;
    try { return fn(); } finally { VOW[g][v] = keep; }
  }
  function vex(o){ try { return BCSound.voice.example(voiceId(), o); } catch(e){ return o.at + (o.dur || 1); } }
  function pNote(m, t, d){ try { BCSound.piano.note(m, { at:t, dur:d, vel:0.22 }); } catch(e){} }
  function pChord(r, t){ try { BCSound.piano.chord([r-12, r, r+4, r+7], { at:t, dur:1.0, vel:0.4 }); } catch(e){} }
  function exStopMine(){
    EXS.tok++; clearTimeout(EXS.timer);
    var was = EXS.on; EXS.on = null; EXS.keys = [];
    if (was && window.BCSound) try { BCSound.stop(); } catch(e){}
    exBtns(); if (!run()) idlePose();
  }
  function exBtns(){
    btnG.textContent = EXS.on === 'good' ? '멈추기' : '예시';
    btnB.textContent = EXS.on === 'bad' ? '멈추기' : '틀린 예';
    btnG.classList.toggle('on', EXS.on === 'good'); btnB.classList.toggle('on', EXS.on === 'bad');
    btnG.disabled = btnB.disabled = run();
  }
  function exPlay(wrong){
    if (run() || !window.BCSound || !BCSound.voice) return;
    if (EXS.on === (wrong ? 'bad' : 'good')){ exStopMine(); return; }
    exStopMine(); try { BCSound.stop(); } catch(e){}
    try { BCDrills.exStop(); } catch(e){}
    var c = actx(); if (!c) return;
    clearResult();
    EXS.on = wrong ? 'bad' : 'good'; exBtns();
    var v = vowel(), R = BCDrills.rootOf('resonance'), t = c.currentTime + 0.15, keys = [], cf = v === 'a' ? coverLo() : null, upMax = 1;
    /* 전환 위에서는 입을 더 벌리지 않음: 전환 바로 아래 음에서 벌린 만큼만 */
    if (cf != null) for (upMax = 0, j = 0; j < STEPS.length; j++) if (R + STEPS[j] < cf) upMax = Math.max(upMax, STEPS[j]/7);
    pChord(R, t); keys.push({ t0:t, t1:t+1.1, open:0.25, spread:0.15, tense:0, midi:null, cue:'피아노를 들어요' }); t += 1.1;
    for (var j = 0; j < STEPS.length; j++){
      var d = j === STEPS.length-1 ? 1.2 : 0.6, up = STEPS[j]/7, m = R + STEPS[j], k, cv = cf != null && m >= cf, uo = Math.min(up, upMax);
      if (!wrong){
        /* 예시: 음이 오를수록 턱을 세로로 → 첫 울림(F1)도 함께 올라감 */
        var k1 = v === 'a' ? 1 + 0.22*uo : 1 + 0.15*up;
        withVow(v, k1, 1, function(){ return vex({ kind:'good', vowel:v, midi:m, dur:d, at:t, pmod:{ jawk:+k1.toFixed(3) } }); });
        k = { open:(v==='a'?0.35:0.2) + 0.6*uo, spread:0.1, tense:0 };
      } else {
        /* 틀린 예: 턱은 닫힌 채 옆으로 벌리고 위로 갈수록 조임 */
        var w1 = 1 - 0.18*up, w2 = 1 + 0.35*up;
        if (up >= 0.7) withVow(v, w1, w2, function(){ return vex({ kind:'pressed', vowel:v, midi:m, dur:d, at:t, pmod:{ oq:0.34, cq:0.1, asp:0.006, vibR:7.2, vibE:8, jit:0.009, shim:0.05, cluster:0.3, lar:1.1, att:0.004, scoop:0, sharp:12, jawk:+w1.toFixed(3) } }); });
        else withVow(v, w1, w2, function(){ return vex({ kind:'good', vowel:v, midi:m, dur:d, at:t, pmod:{ jawk:+w1.toFixed(3), spk:+w2.toFixed(3) } }); });
        k = { open:0.18 - 0.08*up, spread:0.3 + 0.7*up, tense:clamp((up - 0.35)/0.4, 0, 1) };
      }
      pNote(m, t, d*0.9);
      keys.push({ t0:t, t1:t+d, open:k.open, spread:k.spread, tense:k.tense, midi:m, cov:cv, cue:wrong ? (up >= 0.6 || cv ? '옆으로 벌리면 조여요' : '턱이 닫혀 있어요') : (cv ? COVER_TX : up >= 0.5 ? '음이 높을수록 크게' : '턱을 세로로') });
      t += d;
    }
    keys.push({ t0:t, t1:t+0.5, open:keys[keys.length-1].open, spread:keys[keys.length-1].spread, tense:keys[keys.length-1].tense, midi:null, cue:'' });
    EXS.keys = keys; EXS.end = t + 0.5; EXS.lo = R; EXS.hi = R + 7;
    var tok = EXS.tok;
    EXS.timer = setTimeout(function(){ if (tok !== EXS.tok) return; EXS.on = null; EXS.keys = []; exBtns(); idlePose(); }, Math.max(300, (EXS.end - c.currentTime)*1000 + 200));
    kick();
  }
  btnG.addEventListener('click', function(){ exPlay(false); });
  btnB.addEventListener('click', function(){ exPlay(true); });

  /* ---------- 부를 때: 마이크로 입 모양 짐작 ---------- */
  var LIVE = { f:[], hist:[], q:'' };
  function D(){ return BCDrills.DS && BCDrills.DS.resonance; }
  function run(){ var d = D(); return !!(d && d.run); }
  function segAt(Dd, t){ var s = Dd.segs; for (var i = s.length-1; i >= 0; i--){ if (t >= s[i].t0 && t < s[i].t1) return s[i]; if (s[i].t1 <= t) break; } return null; }
  /* 프레임 하나 → 이 음에서 입이 충분히 열렸나. 'a': 높은 음이면 F1 ≥ max(0.8×모음 기준 F1, 1.1×f0)(v3drills 턱 판정과 같은 식),
     낮은 음이면 0.65×기준. '이·우': 음이 첫 울림 근처(f0 > 0.8×기준 F1)까지 오를 때만 F1 ≥ f0 */
  /* 2차(12-23): 남성은 전환(파사지오) 위에서 '아'를 '어' 쪽으로 살짝 덮는 것이 맞음 → 그 음은 턱 판정에서 뺌.
     v3drills.js coverFrom()과 같은 식(여성·'이·우'는 해당 없음) */
  var COVER_TX = '‘아’를 ‘어’ 쪽으로 살짝';
  function coverLo(){
    try { if (female()) return null; var un = BCDrills.partUnknown && BCDrills.partUnknown() && BCDrills.guess && BCDrills.guess() === 'm';
      var b = window.BCPass && BCPass.band(un ? 'baritone' : voiceId()); return b ? b.lo : null; } catch(e){ return null; }
  }
  function covered(v, m){ if (v !== 'a' || m == null) return false; var c = coverLo(); return c != null && m >= c; }
  function needF1(v, f0, hi){
    var r1 = ref(v)[0];
    if (v === 'a') return hi ? Math.max(0.8*r1, 1.1*f0) : 0.65*r1;
    return f0 > 0.8*r1 ? f0 : 0;
  }
  function liveTick(){
    var Dd = D(), c = actx(); if (!Dd || !c || !window.BCMic || !BCMic.on) return null;
    var now = c.currentTime, pn = performance.now()/1000, fr = BCMic.frames || [], v = vowel(), r = ref(v);
    var seg = segAt(Dd, now);
    var F1 = [], F2 = [], f0 = [];
    for (var i = fr.length-1; i >= 0; i--){
      var f = fr[i], ft = now - (pn - BCMic.t0 - f.t);
      if (now - ft > 0.35) break;
      if (!f.voiced || !f.f0 || f.weak || f.f0 < 70) continue;
      f0.push(f.f0); if (f.F1 != null) F1.push(f.F1); if (f.F2 != null && f.F2 < 3200 && f.F2 > 400) F2.push(f.F2);
      /* 결과용 기록(한 프레임 한 번) */
      if (f._v13r !== Dd.tok){ f._v13r = Dd.tok; var sg = segAt(Dd, ft);
        if (sg && sg.kind === 'open' && f.F1 != null){ var hi = sg.midi > (Dd.r1 != null && sg.r === 1 ? Dd.r1 : Dd.root0) + 1, nd = needF1(v, f.f0, hi), cv = covered(v, sg.midi);
          LIVE.hist.push({ hi:hi, cov:cv, ok:cv || f.F1 >= nd*0.97, bad:!cv && nd > 0 && f.F1 < nd*0.88, midi:sg.midi, i:sg.i, f0:f.f0, t:ft }); } }
    }
    var o = { seg:seg, f0:med(f0), F1:F1.length >= 2 ? med(F1) : null, F2:F2.length >= 2 ? med(F2) : null };
    return o;
  }
  function liveCue(seg, voiced){
    var Dd = D();
    if (!seg) return '마이크 켜는 중';
    if (seg.kind === 'quiet') return '잠깐 조용히';
    if (seg.kind === 'chord') return '피아노를 들어요';
    if (seg.kind === 'rest') return '숨 쉬어요';
    if (seg.kind === 'open'){
      if (!voiced && Dd && performance.now()/1000 - (LIVE.lastV || 0) > 1.5) return '소리가 안 들려요';
      return seg.base ? '“' + ({a:'아',i:'이',u:'우'}[vowel()] || '아') + '—” 길게' : (covered(vowel(), seg.midi) ? COVER_TX : '따라 불러요');
    }
    return '';
  }

  /* ---------- 결과: 큰 색 면 한 줄 ---------- */
  function showResult(){
    var H = LIVE.hist.filter(function(x){ return x.hi; }), n = H.length, bad = 0, i, nj = 0;
    for (i = 0; i < n; i++){ if (!H[i].cov) nj++; if (x(H[i])) bad++; }
    var br = nj >= 15 ? bad/nj : 0, noJaw = n >= 15 && nj < 15; /* 전환 위 음만 불렀으면 턱은 판정하지 않음 */
    function x(h){ return h.bad; }
    var Dd = D(), thr = 0; if (Dd && Dd.events) for (i = 0; i < Dd.events.length; i++) if (Dd.events[i].k === 'throat') thr++;
    var q, t;
    if (n < 15){ q = 'none'; t = '소리를 거의 못 쟀어요'; }
    else if (br >= 0.4){ q = 'bad'; t = '높은 음에서 입이 덜 열렸어요'; }
    else if (thr >= 5){ q = 'warn'; t = '목에 힘이 들어갔어요'; }
    else if (br >= 0.2){ q = 'warn'; t = '높은 음에서 조금 덜 열렸어요'; }
    else { q = 'good'; t = noJaw ? COVER_TX : '높은 음에서도 잘 열렸어요'; }
    resP.textContent = t; resBox.hidden = false; fig.setAttribute('data-res', q); setQ('');
    try { noteRow(Dd); } catch(eN){}
    /* 3차 리뷰 E16: 음 칩이 빨강·노랑인데 제목·판만 초록이 되지 않게(턱은 열렸어도 음이 틀리면 그대로 말함) */
    var NS = LIVE.nrSum; if (NS && n >= 15 && !window.BC_RES_TITLE_OLD){ var q2 = NS.bad ? 'bad' : (NS.warn ? 'warn' : 'good');
      if (q === 'good' && q2 !== 'good'){ q = q2; t = NS.pit ? ((noJaw ? '' : '턱은 잘 열렸는데 ') + '음이 ' + (NS.lo >= NS.hi ? '낮았어요' : '높았어요')) : t; }
      else if (q === 'warn' && q2 === 'bad') q = 'bad';
      resP.textContent = t; fig.setAttribute('data-res', q); }
    setCue(''); setNote(null);
    LIVE.result = { q:q, t:t, n:n, bad:bad, thr:thr };
  }
  /* bc-59(사용자): 끝난 뒤 한 번에 — 음마다 초록·노랑·빨강 한 줄 + 큰 문제 1~2개 + 다시 하기·다음(스스로 안 넘어감)
     턱 열림은 기존 기록(bad·ok)을 그대로 모음. 음높이 색은 srTol 기준 */
  var NSH = ['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
  var NSOL = ['도','도','레','레','미','파','파','솔','솔','라','라','시'], STEPS9 = [0,2,4,5,7,5,4,2,0];
  function noteRow(Dd){
    var box = resBox.querySelector('.v13r-nr'); if (!box){ box = document.createElement('div'); box.className = 'v13r-nr'; resBox.appendChild(box);
      box.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('button[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
        if (a === 're'){ clearResult(); try { window.ctaBtn.click(); } catch(e1){} } else { clearResult(); try { stopAll(); } catch(e2){} try { show('practice'); } catch(e3){} } }); }
    var root = (Dd && Dd.root0 != null) ? (Dd.r1 != null && Dd.round <= 1 ? Dd.r1 : Dd.root0) : 57, S = [], i, k, h, html = '<div class="v13r-nrow">', prob = [];
    var TL = { good:15, big:40 }; try { if (typeof window.srTol === 'function') TL = window.srTol(); } catch(eT){} /* 1차 리뷰 A8: 음높이 기준은 소리 내기와 같은 srTol(초보 15/40, 전문가 10/30) */
    var NS = { bad:0, warn:0, pit:0, lo:0, hi:0 }; LIVE.nrSum = NS;
    for (i = 0; i < 9; i++) S.push({ n:0, j:0, bad:0, c:[], M:{} });
    /* bc-68: 음높이는 앞뒤 0.23초의 중심음(소리 내기와 같은 srCenter)으로 — 비브라토가 있으면 가운데값이 한쪽 끝으로 쏠려 바른 음도 어긋났다고 나왔음 */
    var HT = LIVE.hist.slice().sort(function(a, b){ return a.t - b.t; }), cf = function(h){ if (!window.srCenter || h.t == null) return h.f0; var w = HT.filter(function(x){ return x.f0 > 0 && x.i === h.i && x.midi === h.midi && Math.abs(x.t - h.t) <= 0.23; }); return w.length ? window.srCenter(w) : h.f0; };
    for (k = 0; k < LIVE.hist.length; k++){ h = LIVE.hist[k]; if (h.i == null || !S[h.i]) continue; var hc = h.f0 > 0 ? cf(h) : 0; S[h.i].n++; if (!h.cov) S[h.i].j++; if (h.hi && h.bad) S[h.i].bad++;
      var mm = S[h.i].M[h.midi] || (S[h.i].M[h.midi] = { n:0, bad:0, c:[] }); mm.n++; if (h.hi && h.bad) mm.bad++; if (h.f0 > 0) mm.c.push(1200 * Math.log(hc / (440 * Math.pow(2, (h.midi - 69) / 12))) / Math.LN2);
      if (h.f0 > 0) S[h.i].c.push(1200 * Math.log(hc / (440 * Math.pow(2, (h.midi - 69) / 12))) / Math.LN2); }
    for (i = 0; i < 9; i++){ var s = S[i], q = 'none', nm = NSH[(((root + STEPS9[i]) % 12) + 12) % 12], cm = s.c.length ? med(s.c) : null, open = s.j ? s.bad / s.j : 0;
      
      /* bc-65: 판마다 반음씩 올라가므로 이름은 실제로 문제가 난 음 높이로 */
      var pickM = function(sc){ var b = null, bv = -1; for (var kk in s.M){ var v0 = sc(s.M[kk]); if (v0 > bv + 1e-9){ bv = v0; b = +kk; } } return b == null ? nm : NSH[((b % 12) + 12) % 12]; };
      var nmO = pickM(function(x){ return x.bad; }), nmP = pickM(function(x){ var y = x.c.length ? med(x.c) : 0; return cm != null && y * cm > 0 ? Math.abs(y) : 0; });
      if (s.n >= 3){ q = 'good'; if (open >= 0.2 || (cm != null && Math.abs(cm) > TL.good)) q = 'warn'; if (open >= 0.4 || (cm != null && Math.abs(cm) > TL.big)) q = 'bad';
        if (open >= 0.2) prob.push({ w:open + 1, t:nmO + '에서 턱이 덜 열렸어요' }), nm = nmO; else if (cm != null && Math.abs(cm) > TL.good) prob.push({ w:Math.abs(cm) / 100, t:nmP + '에서 음이 ' + (cm < 0 ? '낮았어요' : '높았어요') }), nm = nmP; }
      if (q === 'bad') NS.bad++; else if (q === 'warn') NS.warn++;
      if (s.n >= 3 && cm != null && Math.abs(cm) > TL.good){ NS.pit++; if (cm < 0) NS.lo++; else NS.hi++; }
      html += '<i data-q="' + q + '">' + nm + '</i>'; }
    prob.sort(function(a, b){ return b.w - a.w; });
    html += '</div><div class="v13r-np">' + prob.filter(function(p, x){ for (var y = 0; y < x; y++) if (prob[y].t === p.t) return false; return true; })/* bc-68: 같은 문장은 한 번만 */.slice(0, 2).map(function(p){ return '<span>' + p.t + '</span>'; }).join('') + '</div>' +
      '<div class="v13r-nb"><button type="button" class="press" data-a="re">다시 하기</button><button type="button" class="press" data-a="next">다음</button></div>';
    box.innerHTML = html;
  }
  function clearResult(){ resBox.hidden = true; fig.removeAttribute('data-res'); }

  /* ---------- 그리기 고리 ---------- */
  var raf = 0, wasRun = false;
  function idlePose(){ S.open = 0.25; S.spread = 0.15; S.tense = 0; S.arrow = 0; drawMouth(S.open, S.spread, 0, 0); setQ(''); setNote(null); if (!run()) setCue(''); }
  function ease(cur, tgt, k){ return cur + (tgt - cur)*k; }
  function frame(){
    raf = 0;
    if (typeof current !== 'undefined' && current !== 'resonance'){ return; }
    var c = actx(), k = reduced() ? 1 : 0.18, tgt = null, cueT = null, q = '';
    if (EXS.on && c){
      var now = c.currentTime, ks = EXS.keys;
      for (var i = 0; i < ks.length; i++){ if (now >= ks[i].t0 && now < ks[i].t1){ tgt = ks[i]; break; } }
      if (tgt){ cueT = tgt.cue; setNote(tgt.midi, EXS.lo, EXS.hi); q = EXS.on === 'bad' ? (tgt.tense > 0.5 ? 'bad' : '') : (tgt.midi != null ? 'good' : ''); }
      if (tgt){ S.arrow = EXS.on === 'good' && tgt.midi != null && !tgt.cov ? 1 : 0; }
    } else if (run()){
      wasRun = true;
      var L = liveTick(), v = vowel(), r = ref(v), Dd = D();
      if (L){
        var voiced = L.f0 != null; if (voiced) LIVE.lastV = performance.now()/1000;
        cueT = liveCue(L.seg, voiced);
        if (L.seg && L.seg.kind === 'open' && voiced && L.F1 != null){
          var op = clamp((L.F1/r[0] - 0.55)/(1.3 - 0.55), 0, 1), sp = L.F2 != null ? clamp((L.F2/r[1] - 0.9)/0.45, 0, 1) : S.spread;
          var hi = L.seg.midi > (Dd.r1 != null && L.seg.r === 1 ? Dd.r1 : Dd.root0) + 1, nd = needF1(v, L.f0, hi);
          q = covered(v, L.seg.midi) ? '' : nd > 0 && L.F1 < nd*0.88 ? 'bad' : (nd > 0 && L.F1 < nd*0.97 ? 'warn' : 'good');
          tgt = { open:op, spread:sp, tense:0 };
          if (LIVE.q !== q){ LIVE.qc = LIVE.qc === q ? LIVE.qc : q; }
        } else if (L.seg && L.seg.kind === 'open' && voiced){ q = ''; }
        var lo = Dd.r1 != null && (!L.seg || L.seg.r <= 1) ? Dd.r1 : Dd.root0 + Math.max(0, (L.seg ? L.seg.r : 1) - 1), mm = L.f0 ? midiOf(L.f0) : null;
        setNote(L.seg && L.seg.kind === 'open' ? (mm != null ? mm : L.seg.midi) : null, lo, lo + 7);
      } else cueT = (Dd && Dd.noMic) ? '' : '마이크 켜는 중';
      S.arrow = 0;
    } else {
      if (wasRun){ wasRun = false; }
      return;
    }
    if (tgt){ S.open = ease(S.open, tgt.open, k); S.spread = ease(S.spread, tgt.spread, k); S.tense = ease(S.tense, tgt.tense || 0, k); }
    drawMouth(S.open, S.spread, S.tense, S.arrow);
    setQ(q); if (cueT != null) setCue(cueT);
    raf = requestAnimationFrame(frame);
  }
  function kick(){ if (!raf) raf = requestAnimationFrame(frame); }

  /* ---------- 진행 막대(음이름 알약 9개 → 막대, 지금 음만 굵게) ---------- */
  /* v3drills가 .scale-row span에 now/done/dx-c-* 클래스를 줌 → 글은 숨기고 막대로 보이게(CSS) */

  /* ---------- 감싸기: 시작·멈춤·화면 이동 ---------- */
  var _cta = window.drillCta;
  window.drillCta = function(key){
    if (key === 'resonance'){ exStopMine(); clearResult(); var wasR = run(); var r = _cta.apply(this, arguments);
      if (!wasR && run()){ LIVE.hist = []; LIVE.lastV = performance.now()/1000; kick(); }
      return r; }
    return _cta.apply(this, arguments);
  };
  var _sd = window.stopDrill;
  window.stopDrill = function(key){
    var wasR = key === 'resonance' && run(), nm = false; try { nm = !!(D() && D().noMic); } catch(eM){}
    var r = _sd.apply(this, arguments);
    if (wasR && nm){ clearResult(); setCue(''); setNote(null); setQ(''); idlePose(); ctaLabel(); } /* bc-60(사용자): 마이크 없이 한 판은 결과 없이 처음 화면으로 */
    else if (wasR){ showResult(); ctaLabel(); }
    else if (key === 'resonance') ctaLabel();
    exBtns();
    return r;
  };
  var _sa = window.stopAll;
  window.stopAll = function(){ var r = _sa.apply(this, arguments); if (EXS.on) exStopMine(); return r; };
  var _sh = window.show;
  window.show = function(v){
    if (EXS.on && v !== 'resonance') exStopMine();
    var r = _sh.apply(this, arguments);
    if (v === 'resonance'){ ctaLabel(); exBtns(); if (!run() && resBox.hidden) idlePose(); }
    return r;
  };
  function ctaLabel(){ if (typeof current !== 'undefined' && current === 'resonance' && !run() && window.ctaBtn) ctaBtn.textContent = '부르기 시작'; }
  /* 모음 칩을 바꾸면 결과·예시 지움 */
  var row = card.querySelector('.drill-row');
  if (row) row.addEventListener('click', function(){ if (EXS.on) exStopMine(); clearResult(); idlePose(); });
  document.addEventListener('visibilitychange', function(){ if (document.hidden && EXS.on) exStopMine(); });
  exBtns();

  /* ---------- 모양 ---------- */
  var css = document.createElement('style'); css.id = 'v13ResCss';
  css.textContent =
    /* 글·막대 판·예전 그림 숨김(요소는 그대로) */
    '#view-resonance .dx6-figs,#view-resonance > p.sub,#resCard .drill-status,#resCard .drill-sub,#resCard .drill-panel,#resCard .drill-steps,#resCard .pose-stop,#resCard .dx-guide,#resCard .dx-result,#resCard .dx-planhd{display:none !important}' +
    '#view-resonance #resCard{background:transparent !important;border:0 !important;box-shadow:none !important;padding:0 !important;margin-top:10px !important;display:flex;flex-direction:column-reverse;gap:12px}' +
    '#resCard .drill-row{display:flex;justify-content:center;gap:8px;margin:0 !important}' +
    '#resCard .drill-row .drill-btn{flex:0 0 auto;min-width:56px;min-height:44px;padding:0 16px;border-radius:9999px !important;font-size:17px}' +
    /* 진행 막대 */
    '#resCard .dx-plan{margin:0 !important}' +
    '#resCard .dx-plan .scale-row{display:flex;gap:5px;align-items:flex-end;height:22px;margin:0 !important}' +
    '#resCard .dx-plan .scale-row span{flex:1 1 0;height:8px;padding:0 !important;border-radius:9999px;font-size:0 !important;color:transparent !important;background:rgba(255,255,255,.18) !important;transition:height .2s ease}' +
    '#resCard .dx-plan .scale-row span.done{background:rgba(255,255,255,.5) !important}' +
    '#resCard .dx-plan .scale-row span.now{height:18px;background:#fff !important}' +
    '#resCard .dx-plan .scale-row span.dx-c-good{background:#16B364 !important}#resCard .dx-plan .scale-row span.dx-c-warn{background:#F5A400 !important}#resCard .dx-plan .scale-row span.dx-c-bad{background:#E5484D !important}' +
    /* 입 그림 */
    '.v13r{margin-top:12px;display:flex;flex-direction:column;gap:10px}' +
    '.v13r-fig{position:relative;border-radius:16px;background:#C3BDE9;height:clamp(220px,calc(100dvh - 470px),400px);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 0 transparent;transition:box-shadow .2s ease,background-color .4s ease;overflow:hidden}' +
    '.v13r-fig[data-q="good"]{box-shadow:inset 0 0 0 6px #16B364}.v13r-fig[data-q="warn"]{box-shadow:inset 0 0 0 6px #F5A400}.v13r-fig[data-q="bad"]{box-shadow:inset 0 0 0 6px #E5484D}' +
    '.v13r-svg{height:100%;width:auto;max-width:100%;display:block}' +
    '.v13r-note{position:absolute;right:12px;top:12px;bottom:12px;width:44px;display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0;transition:opacity .2s}' +
    '.v13r-note.on{opacity:1}' +
    '.v13r-note b{font-size:17px;line-height:22px;font-weight:800;color:#09131F;white-space:nowrap}' +
    '.v13r-pbar{flex:1;width:8px;border-radius:9999px;background:rgba(9,19,31,.15);position:relative;overflow:hidden}' +
    '.v13r-pbar i{position:absolute;left:0;right:0;bottom:0;height:10%;border-radius:9999px;background:#09131F;transition:height .15s linear}' +
    '.v13r-res{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;text-align:center}' +
    '.v13r-res[hidden]{display:none}' +
    '.v13r-res{flex-direction:column;gap:12px;z-index:6}' +
    '.v13r-nr{display:flex;flex-direction:column;gap:12px}' +
    '.v13r-nrow{display:flex;gap:3px;justify-content:center}.v13r-nrow i{font-style:normal;width:28px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#fff;background:#8B95A1}' +
    '.v13r-nrow i[data-q="good"]{background:#16B364}.v13r-nrow i[data-q="warn"]{background:#F5A400;color:#09131F}.v13r-nrow i[data-q="bad"]{background:#E5484D}' +
    '.v13r-nrow i{box-shadow:0 0 0 2px #fff}.v13r-np{display:flex;flex-direction:column;gap:2px;min-height:22px}.v13r-np span{font-size:16px;line-height:22px;font-weight:700;color:#09131F}' +
    '.v13r-nb{display:flex;gap:8px;justify-content:center}.v13r-nb button{height:48px;min-width:112px;padding:0 16px;border-radius:14px;border:2px solid #09131F;background:#fff;color:#09131F;font-size:16px;font-weight:800}.v13r-nb button[data-a="next"]{background:#09131F;color:#fff}' +
    '#view-resonance .v13r-res p{margin:0;font-size:26px;line-height:34px;font-weight:800;color:#09131F !important;opacity:1 !important;word-break:keep-all}' +
    '.v13r-fig[data-res="good"]{background:#16B364}.v13r-fig[data-res="warn"]{background:#F5A400}.v13r-fig[data-res="bad"]{background:#E5484D}.v13r-fig[data-res="none"]{background:#8B95A1}' +
    '.v13r-fig[data-res] .v13r-svg,.v13r-fig[data-res] .v13r-note{visibility:hidden}' +
    
    '#view-resonance .v13r-cue{margin:0;min-height:28px;font-size:20px;line-height:28px;font-weight:700;color:#fff !important;opacity:1 !important;text-align:center}' +
    '.v13r-ex{display:flex;gap:8px}' +
    '.v13r-ex button{flex:1 1 0;min-height:48px;border-radius:9999px;border:1.5px solid rgba(255,255,255,.55);background:rgba(255,255,255,.12);color:#fff;font-size:17px;font-weight:700;font-family:inherit;cursor:pointer}' +
    '.v13r-ex button.on{background:#fff;color:#09131F;border-color:#fff}' +
    '.v13r-ex button:active{transform:scale(.97)}' +
    '.v13r-ex button[disabled]{opacity:.4;cursor:default}' +
    /* 가로: 왼쪽 그림, 오른쪽 아래 조작 */
    '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){' +
      '#view-resonance.on{display:grid !important;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);column-gap:16px;align-content:start}' +
      '#view-resonance.on > .back-btn,#view-resonance.on > h1{grid-column:1 / -1}' +
      '#view-resonance.on > h1{display:none}' +
      '#view-resonance.on > .v13r{grid-column:1;margin-top:0}' +
      '#view-resonance.on > #resCard{grid-column:2;grid-row:2;margin-top:0 !important;flex-direction:column;justify-content:flex-start}' +
      '.v13r-fig{height:calc(100dvh - 150px);min-height:180px}' +
      '.v13r-ex{position:absolute;visibility:hidden}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){.v13r *{transition:none !important}}';
  document.head.appendChild(css);

  /* 가로에서는 예시 단추를 오른쪽 칸(모음 칩 위)으로 옮겨 보이게 */
  var exRow = Q('.v13r-ex'), mqL = window.matchMedia ? matchMedia('(orientation:landscape) and (max-height:560px) and (max-width:1023px)') : null;
  function placeEx(){
    var land = mqL && mqL.matches;
    if (land && exRow.parentNode !== card){ card.appendChild(exRow); exRow.classList.add('in-card'); }
    else if (!land && exRow.parentNode !== wrap){ wrap.appendChild(exRow); exRow.classList.remove('in-card'); }
  }
  var css2 = document.createElement('style');
  css2.textContent = '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){.v13r-ex.in-card{position:static;visibility:visible}}';
  document.head.appendChild(css2);
  placeEx(); if (mqL){ if (mqL.addEventListener) mqL.addEventListener('change', placeEx); else if (mqL.addListener) mqL.addListener(placeEx); }

  window.BCRes13 = { draw:drawMouth, state:S, live:LIVE, ex:EXS, showResult:showResult, needF1:needF1 };
})();
