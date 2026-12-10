/* bc-redesign (12-09) — 성악가 80명 의견 1순위 반영층. final.js 다음에 불린다.
   하는 일: [A] 초보자/전문가 모드 · 전문가 '분석' 허브  [B1] 파사지오 띠  [B2] 노래 중 표시 끄기 + 끝난 뒤 요약
   [B3] 발성 연습 설정  [B4] 녹음 저장·비교·내보내기  [B5] 신뢰도·찌그러짐 경고  [B7] 한 음 자세히의 크기·음정 곡선  [B8] 세부 성부
   기존 기능은 지우지 않고, 화면 이동(go)·결과 함수(vzResult·showFeedback)를 감싸서 덧붙인다. */
"use strict";
(function(){
const app=$('app');
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const nk=m=>(typeof noteKo==='function'?noteKo(Math.round(m)):noteName(m));
const BC=window.BC={allowToday:false};
BC.base=window.BCBase; /* bc-final H15: 개인 기준선 한 곳(engine.js BCBase) */

/* =========================================================
   [A] 모드: 'easy'(초보자) | 'pro'(전문가). 저장은 localStorage 'bc_mode'
   ========================================================= */
const mode=()=>{let m=ls.get('bc_mode',null);if(m==null)try{m=localStorage.getItem('bc_mode');}catch(e){}return m==='pro'||m==='easy'?m:null;}; /* W4: 따옴표 없이 저장된 값도 읽는다 */
function setMode(m,silent){ls.set('bc_mode',m);app.dataset.mode=m;navFix();if(ls.get('bc_quiet',null)==null)app.dataset.quietDef=m==='pro'?'1':'';
  if(!silent)toast(m==='pro'?'전문가 모드예요. 첫 화면이 분석으로 바뀌어요':'초보자 모드예요. 오늘 한 가지씩 해요','info',3200);}
function navFix(){const b=document.querySelector('#f3Nav [data-n="today"],#f3Nav [data-n="pro"]');if(!b)return;
  if(mode()==='pro'){b.dataset.n='pro';b.textContent='분석';}else{b.dataset.n='today';b.textContent='오늘';}}

/* 새 화면 등록: 분석(pro) · 내 녹음(recs) */
VIEWS.pro=['분석',''];VIEWS.recs=['내 녹음',''];
GROUPS.bc={name:'전문가',views:['pro','recs'],hide:['pro','recs'],labels:{}};
const views=document.querySelector('#app .views');
const secPro=el('section','view');secPro.id='bc-pro';secPro.dataset.view='pro';
secPro.innerHTML=`<div class="f3-page bc-pro">
  <h2 class="f3-big sm">지금 내 소리</h2>
  <p class="bc-rel" id="bcRel" aria-live="polite">마이크를 켜면 재기 시작해요</p>
  <div class="bc-graph"><canvas id="bcPitch" aria-label="음높이 그래프. 회색 띠는 소리가 바뀌는 구간"></canvas><p class="bc-leg"><i class="pz"></i>소리가 바뀌는 구간 <span id="bcPassL"></span></p></div>
  <div class="bc-tiles" id="bcTiles"></div>
  <button class="f3-btn solid bc-main" id="bcMic" type="button">마이크 켜기</button>
  <div class="bc-links">
    <button type="button" class="bc-tl" id="bcRecB">녹음 시작</button>
    <button type="button" class="bc-tl" data-go="sing">그냥 부르기</button>
    <button type="button" class="bc-tl" data-go="stage">발성 연습</button>
    <button type="button" class="bc-tl" data-go="studio">한 음 자세히</button>
    <button type="button" class="bc-tl" data-go="recs">내 녹음</button>
    <button type="button" class="bc-tl" data-go="free">모든 연습</button>
  </div></div>`;
const secRec=el('section','view');secRec.id='bc-recs';secRec.dataset.view='recs';
secRec.innerHTML=`<div class="f3-page bc-recs"><h2 class="f3-big sm">내 녹음</h2><p class="f3-say">두 개를 고르면 나란히 듣고 비교해요.</p>
  <div class="bc-cmp" id="bcCmp" hidden></div><div id="bcRecList"></div></div>`;
views.appendChild(secPro);views.appendChild(secRec);

/* 처음 실행: 모드 고르기 (처음 안내보다 먼저 위에 뜬다) */
const dlg=el('div','bc-mode');dlg.id='bcMode';dlg.hidden=true;dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-labelledby','bcModeT');
dlg.innerHTML=`<div class="bc-mode-card"><h2 id="bcModeT">어떻게 쓰실 건가요?</h2><p class="bc-mode-say">나중에 '나'에서 언제든 바꿀 수 있어요.</p>
  <button type="button" class="bc-mode-ch" data-m="easy"><b>초보자</b><small>오늘 한 가지씩. 숫자 대신 색과 한 줄</small></button>
  <button type="button" class="bc-mode-ch" data-m="pro"><b>전문가</b><small>실시간 수치·그래프, 자유 연습 바로</small></button></div>`;
document.body.appendChild(dlg);
dlg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{setMode(b.dataset.m,true);dlg.hidden=true;if(b.dataset.m==='pro'&&app.dataset.v==='today')go('pro');});
if(!mode()){dlg.hidden=false;setTimeout(()=>{const b=dlg.querySelector('[data-m]');if(b)b.focus();},50);}else app.dataset.mode=mode();
if(ls.get('bc_quiet',null)==null&&mode()==='pro')app.dataset.quietDef='1';
navFix();

/* 화면 이동 감싸기: 전문가는 '오늘' 대신 '분석'. 12주 과정은 '나'에서 연다 */
const HUB2={pro:'pro',recs:'me'};
const goF=window.go;
window.go=go=function(v){if(mode()==='pro'&&v==='today'&&!BC.allowToday)v='pro';BC.allowToday=false;goF(v);after(v);};
function after(v){const pro=mode()==='pro';
  let hub=HUB2[v]||null;if(pro&&['today','lesson','weeks'].includes(v))hub='me';
  if(hub){app.dataset.hub=hub;document.querySelectorAll('#f3Nav [data-n]').forEach(b=>{const on=b.dataset.n===hub;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});}
  if(v==='pro'){app.dataset.body='full';proOn();}
  if(v==='recs'){app.dataset.body='desk';$('f3BackL').textContent='나';$('f3Back').onclick=()=>go('me');recList();}
  if(pro&&v==='weeks'){$('f3BackL').textContent='나';$('f3Back').onclick=()=>go('me');}
  if(v==='me')meExtra();
  if(v==='sing')singExtra();
  if(v==='stage')vzExtra();
  quietSync();}

/* =========================================================
   [B8] 세부 성부 · 음역 반영 (engine.js VOICES의 lo/hi를 바꿔 끼운다, 원래 값은 보관)
   ========================================================= */
const VO={};Object.keys(VOICES).forEach(k=>VO[k]={lo:VOICES[k].lo,hi:VOICES[k].hi});
function applySub(fire){Object.keys(VOICES).forEach(k=>{const s=PartCfg.sub(k),r=s?PartCfg.range(k):VO[k];VOICES[k].lo=r.lo;VOICES[k].hi=r.hi;if(VOICES[k].def<r.lo||VOICES[k].def>r.hi)VOICES[k].def=Math.round((r.lo+r.hi)/2);});
  if(fire){const v=$('voice');v.dispatchEvent(new Event('change',{bubbles:true}));}}
applySub(false);

/* =========================================================
   '나'에 붙이는 것: 모드 바꾸기 · 세부 성부 · 12주 과정(전문가) · 내 녹음 · 파사지오
   ========================================================= */
function meExtra(){const page=document.querySelector('#f3-me .f3-page');let box=$('bcMe');if(!box){box=el('div','bc-me');box.id='bcMe';page.insertBefore(box,page.children[1]);}
  const voice=PartCfg.voice(),subs=SUBTYPES[voice]||[],cur=PartCfg.sub(voice),pro=mode()==='pro';
  const pz=PartCfg.pass().map(p=>p.lo===p.hi?nk(p.lo):`${nk(p.lo)}–${nk(p.hi)}`).join(' · ');
  box.innerHTML=`<div class="bc-seg" role="radiogroup" aria-label="모드"><button type="button" role="radio" data-m="easy" aria-checked="${!pro}">초보자</button><button type="button" role="radio" data-m="pro" aria-checked="${pro}">전문가</button></div>
    <label class="bc-field"><span>세부 성부</span><select id="bcSub" aria-label="세부 성부"><option value="">${esc(VOICES[voice].name)} (기본)</option>${subs.map(s=>`<option value="${s.k}"${cur&&cur.k===s.k?' selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
    <p class="bc-small">소리가 바뀌는 구간: <b>${pz||'–'}</b></p>
    <ul class="f3-list bc-melist">${pro?`<li><button type="button" data-k="@weeks"><b>12주 과정</b><small>오늘 레슨과 열두 주 전체</small></button></li>`:''}<li><button type="button" data-k="recs"><b>내 녹음</b><small>날짜별로 두 개 골라 비교해요</small></button></li></ul>`;
  box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{setMode(b.dataset.m);meExtra();});
  $('bcSub').onchange=e=>{PartCfg.setSub(voice,e.target.value||null);applySub(true);meExtra();toast('음역과 소리가 바뀌는 구간을 맞췄어요','info',2600);};
  box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='@weeks'){BC.allowToday=true;go('today');}else go(k);});}
$('voice').addEventListener('change',()=>{applySub(false);if(app.dataset.v==='me')setTimeout(meExtra,0);});

/* =========================================================
   [B5] 찌그러짐(클리핑) 경고 · 측정 신뢰도
   ========================================================= */
const CL={t:-9,buf:null,n:0};
const clipBar=el('p','bc-clip');clipBar.id='bcClip';clipBar.hidden=true;clipBar.setAttribute('role','alert');clipBar.textContent='소리가 찌그러져요 — 휴대폰을 30 cm(두 뼘) 떨어뜨려요'; /* bc-final F2: 판정 보류 글과 같은 안내 */
document.querySelector('.f3-main').prepend(clipBar);
setInterval(()=>{if(!S.stream||!S.analyser){if(!clipBar.hidden)clipBar.hidden=true;return;}
  if(!CL.buf||CL.buf.length!==S.analyser.fftSize)CL.buf=new Float32Array(S.analyser.fftSize);
  S.analyser.getFloatTimeDomainData(CL.buf);let pk=0,hit=0;for(let i=0;i<CL.buf.length;i++){const a=Math.abs(CL.buf[i]);if(a>pk)pk=a;if(a>=0.985)hit++;}
  const now=performance.now()/1000;if(hit>=3||pk>=0.999){CL.t=now;CL.n++;}
  const on=now-CL.t<2;if(clipBar.hidden===on)clipBar.hidden=!on;},90);
BC.clipped=(sec)=>performance.now()/1000-CL.t<(sec||2);
/* frames: 분석 프레임 목록(f.voiced, f.db, f.t). 돌려줌 {lv:'높음'|'보통'|'낮음', why} */
function reliab(frames,opt){opt=opt||{};const v=frames.filter(f=>f.voiced),u=frames.filter(f=>!f.voiced);
  if(!frames.length||!v.length)return{lv:'낮음',why:'소리가 거의 안 잡혔어요',cls:'low'};
  const span=v[v.length-1].t-v[0].t,ratio=v.length/frames.length;
  const sig=median(v.map(f=>f.db)),noise=S.A&&S.A.noise!=null?S.A.noise:(u.length?median(u.map(f=>f.db)):sig-30),snr=sig-noise;
  if(opt.clip||BC.clipped(opt.clipWin))return{lv:'낮음',why:'소리가 찌그러졌어요(너무 가까움)',cls:'low'};
  if(span<(opt.minDur||0.8))return{lv:'낮음',why:'소리가 너무 짧아요',cls:'low'};
  /* bc-final H15 (적용안 H 3): 음질 측정은 SNR 30 dB 넘을 때만(10.1016/j.jvoice.2004.07.003) — tone:false면 음색 판정(H1−H2·CPP·울림·성구·F1)을 쉰다. 음정은 12 dB 넘으면 그대로.
     앱 SNR = 유성 소리 dB 중앙값 − 방 소음(대역 전체 dB 차)이라 논문 SNR과 똑같지는 않다 → 사람 녹음 검증(검증/결과.md)으로 다시 본다 */
  const tone=snr>=BC_SNR_TONE;
  if(snr<12)return{lv:'낮음',why:'주변 소음이 커요',cls:'low',snr,tone};
  if(snr<22||ratio<0.45)return{lv:'보통',why:snr<22?'소음이 조금 있어요':'소리가 자주 끊겼어요',cls:'mid',snr,tone};
  return{lv:'높음',why:tone?'또렷하게 잡혔어요':'음정은 또렷해요 — 음색은 조금 더 조용한 곳에서',cls:'high',snr,tone};}
const BC_SNR_TONE=(()=>{let v=30;try{const x=+localStorage.getItem('bc_snr_tone');if(x>0&&x<60)v=x;}catch(e){}return v;})(); /* 기본 30 dB. 시험용으로만 bc_snr_tone으로 바꿔 잼(검증/결과.md) */
BC.reliab=reliab;

/* =========================================================
   [A] 전문가 '분석' 허브: 실시간 수치 + 음높이 그래프(파사지오 띠)
   ========================================================= */
let proRAF=0,proT=0;
function proOn(){$('bcMic').onclick=()=>$('micBtn').click();
  secPro.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  $('bcRecB').onclick=()=>Rec.toggle('분석');
  $('bcPassL').textContent=PartCfg.pass().map(p=>p.lo===p.hi?nk(p.lo):`${nk(p.lo)}–${nk(p.hi)}`).join(' · ');
  cancelAnimationFrame(proRAF);proLoop();}
function vibOf(fr){/* 최근 2.5초 연속 유성음에서 비브라토 속도(Hz)·폭(±cent) */
  const v=fr.filter(f=>f.voiced&&f.f0);if(v.length<20)return null;const span=v[v.length-1].t-v[0].t;if(span<1)return null;
  const c=v.map(f=>1200*Math.log2(f.f0/v[0].f0)),t=v.map(f=>f.t),W=Math.max(3,Math.round(v.length/span*0.35));
  const d=c.map((x,i)=>{const a=c.slice(Math.max(0,i-W),i+W+1);return x-a.reduce((p,q)=>p+q,0)/a.length;});
  let zc=0;for(let i=1;i<d.length;i++)if((d[i-1]<0)!==(d[i]<0))zc++;const rate=zc/2/span;
  const ext=Math.sqrt(2)*Math.sqrt(d.reduce((p,q)=>p+q*q,0)/d.length);
  if(rate<2.5||rate>9)return{rate:null,ext};return{rate,ext,trill:ext>=90};}
/* 스타카토: 최근 2.5초에 0.06~0.3초짜리 짧은 소리 덩어리 수 */
function staccOf(fr){let n=0,st=null,last=null;for(const f of fr){if(f.voiced){if(st==null)st=f.t;last=f.t;}else if(st!=null){const d=last-st;if(d>=0.06&&d<=0.3)n++;st=null;}}return n;}
function tile(k,label,val,unit,note){return `<div class="bc-tile" data-k="${k}"><small>${label}</small><b>${val}<i>${unit||''}</i></b>${note?`<em>${note}</em>`:''}</div>`;}
function proTiles(){const now=performance.now()/1000,rec=S.live.filter(f=>now-f.t<0.5&&f.voiced),win=S.live.filter(f=>now-f.t<2.5);
  const on=!!S.stream,m=k=>{const a=rec.map(f=>f[k]).filter(x=>x!=null);return a.length?median(a):null;};
  const f0=m('f0'),mid=f0?hzToMidi(f0):null,cents=mid!=null?(mid-Math.round(mid))*100:null,vb=vibOf(win);
  const h12=m('h1h2'),ring=m('ring'),hnr=m('hnr'),cpp=m('cpp');
  /* bc-final D4: F1·F2는 남성 380 Hz↑·LPC 실패 때 배음으로 짐작(teacher.js BCMeas.fm), 비정상 값을 거른 프레임은 '쉼' 표시(P55·P57) */
  const fmE=window.BCMeas&&BCMeas.fm?BCMeas.fm(rec):{F1:m('F1'),F2:m('F2')},F1=fmE.F1,F2=fmE.F2,odd=rec.length&&rec.some(f=>f.odd||f.weak)?'값 이상·작은 소리 — 쉼':'';
  const hold=typeof liveHold==='function'&&f0?liveHold(f0):null,inP=mid!=null&&PartCfg.inPass(mid);
  const d=v=>v==null?'–':v;
  /* bc-final F2: 칸마다 '판정 쉼'이면 값은 보이되 왜 쉬는지 한 줄 — 실시간 판정·성구 줄과 같은 판정 문(A2.gate)과 같은 F1 추정(A2.f1Stable)을 쓴다 */
  const G=on&&rec.length&&window.A2&&A2.gate?A2.gate(win.filter(f=>now-f.t<1.5)):null,gh=G&&G.hold;
  const femHi=f0&&(window.hiZone?hiZone(f0):f0>500)&&!!(VOICES[PartCfg.voice()]||{}).female,hxH=rec.filter(f=>f.hx&&f.hx.length>=2),h12x0=h12!=null?h12:femHi&&hxH.length?median(hxH.map(f=>f.hx[0]-f.hx[1])):null;
  const restWhy=k=>gh?G.short:femHi?(k==='h12'?'F1 짐작에만 씀 — 고음은 모음 영향이 커 성대 판정엔 안 써요':'판정에 안 씀 — 고음은 공명 맞추기라 울림 기준이 달라요'):hold&&hold.low?'판정에 안 씀 — 아주 낮은 음은 마이크가 기본음을 깎아요':'이 음은 판정 쉼';
  let h12x=h12x0;const fS=femHi&&!gh&&window.A2&&A2.f1Stable?A2.f1Stable():null;if(fS)h12x=fS.h12; /* 위 판정 근거와 같은 1.2초 값 */
  const fT=fS?{txt:(fS.st==='tuned'?'≈':fS.st==='below'?'<':fS.st==='above'?'>':'≈')+A2.f1Hz(fS),note:`${{tuned:'F1이 음에 맞음',near:'F1 거의 맞음',below:'F1이 음 아래',above:'F1이 음 위'}[fS.st]}${fS.range?'(오가요)':''} · 추정 ${A2.confBar(fS.conf)}`}:null;
  $('bcTiles').innerHTML=[
    tile('pitch','음정',mid!=null?nk(mid):'–','',cents!=null?`${cents>=0.5?'+':''}${Math.round(cents)||0} cent${inP?' · 전환 구간':''}`:''),
    tile('vib',vb&&vb.trill?'트릴':'비브라토',vb&&vb.rate?vb.rate.toFixed(1):'–','Hz',(vb?`폭 ±${vb.ext.toFixed(0)} cent`:'')+((n=>n>=2?` · 스타카토 ${n}개`:'')(staccOf(win)))),
    tile('h12','H1−H2',h12x!=null?h12x.toFixed(1):'–','dB',gh||(hold&&hold.folds)?restWhy('h12'):h12==null?odd:h12<-2?'눌린 쪽':h12>10?'숨 섞인 쪽':'균형'),
    tile('ring','울림 2–4kHz',ring!=null?ring.toFixed(1):'–','dB',gh||(hold&&hold.ring)?restWhy('ring'):ring==null?odd:''),
    tile('hnr','맑기 HNR · CPP',hnr!=null?hnr.toFixed(0):'–','dB',cpp!=null?`CPP ${cpp.toFixed(2)}`:''),
    tile('fm','F1 · F2',fT?fT.txt:fmE.txt||(F1?`${F1.toFixed(0)}·${F2?F2.toFixed(0):'–'}`:'–'),'Hz',gh?G.short:fT?fT.note:fmE.note||(fmE.est?'배음으로 짐작':''))].join(''); /* bc-final E6: txt·note는 trust.js가 채움(여성 고음 F1 추정, 남성 'F1 2f0 아래') */
  const r=on?reliab(win,{minDur:0.6}):null,rl=$('bcRel');
  rl.className='bc-rel'+(gh?' low':r?' '+r.cls:'');rl.textContent=!on?'마이크를 켜면 재기 시작해요':gh?`신뢰도 낮음 · ${G.title} — ${G.how}`:`신뢰도 ${r.lv} · ${r.why}${hold&&hold.why?' · '+hold.why:''}`;
  $('bcMic').textContent=on?'마이크 끄기':'마이크 켜기';$('bcRecB').textContent=Rec.on?'녹음 멈추고 저장':'녹음 시작';}
function proGraph(){const cv=$('bcPitch');if(!cv)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const dpr=Math.min(2,devicePixelRatio||1);
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
  const cs=getComputedStyle(app),ink=cs.getPropertyValue('--f-ink').trim()||'#222',ink2=cs.getPropertyValue('--f-ink2').trim()||'#666',acc=cs.getPropertyValue('--accent-data').trim()||ink;
  const R=PartCfg.range(),lo=R.lo-2,hi=R.hi+2,Y=m=>h-6-(m-lo)/(hi-lo)*(h-24),now=performance.now()/1000,T=6;
  /* 파사지오 띠 */
  g.fillStyle=cs.getPropertyValue('--band').trim()||'rgba(128,128,128,.22)';
  PartCfg.pass().forEach(p=>{const y1=Y(p.hi+0.5),y2=Y(p.lo-0.5);g.fillRect(0,y1,w,y2-y1);});
  if(window.A2&&A2.bands)try{A2.bands(g,Y,w);}catch(e){} /* bc-final W3: 노래로 찾은 '내 전환 음' 띠 */
  /* 눈금: C마다 */
  g.font='12px '+(cs.getPropertyValue('--font-body').trim()||'sans-serif');g.fillStyle=ink2;g.strokeStyle=ink2;g.globalAlpha=0.35;g.lineWidth=1;
  for(let m=Math.ceil(lo);m<=hi;m++)if(m%12===0){const y=Y(m);g.beginPath();g.moveTo(28,y);g.lineTo(w,y);g.stroke();g.globalAlpha=0.9;g.fillText(noteName(m),2,y+4);g.globalAlpha=0.35;}
  g.globalAlpha=1;
  /* 음높이 선 */
  g.strokeStyle=acc;g.lineWidth=2.5;g.beginPath();let pen=false,pt=null;
  for(const f of S.live){const x=w-(now-f.t)/T*w;if(x<0)continue;if(!f.voiced||!f.f0){pen=false;continue;}const y=Y(hzToMidi(f.f0));if(!pen){g.moveTo(x,y);pen=true;}else g.lineTo(x,y);pt=[x,y];}
  g.stroke();if(pt){g.fillStyle=acc;g.beginPath();g.arc(pt[0],pt[1],4,0,7);g.fill();}
  /* 크기(dB) 작은 선: 아래 1/5 */
  g.strokeStyle=ink2;g.globalAlpha=0.6;g.lineWidth=1.5;g.beginPath();pen=false;
  for(const f of S.live){const x=w-(now-f.t)/T*w;if(x<0)continue;const y=h-2-Math.max(0,Math.min(1,(f.db+70)/60))*h*0.2;if(!pen){g.moveTo(x,y);pen=true;}else g.lineTo(x,y);}
  g.stroke();g.globalAlpha=1;}
function proLoop(){if(app.dataset.v!=='pro')return;const t=performance.now();if(t-proT>140){proT=t;proTiles();}proGraph();proRAF=requestAnimationFrame(proLoop);}

/* =========================================================
   [B4] 녹음: MediaRecorder → IndexedDB 'bc_rec'. 날짜별 목록·두 개 비교·내보내기
   ========================================================= */
const DB={db:null,open(){if(this.db)return Promise.resolve(this.db);return new Promise((res,rej)=>{const q=indexedDB.open('bc_rec',1);q.onupgradeneeded=()=>{q.result.createObjectStore('rec',{keyPath:'id',autoIncrement:true});};q.onsuccess=()=>{this.db=q.result;res(this.db);};q.onerror=()=>rej(q.error);});},
  async put(o){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('rec','readwrite');const r=t.objectStore('rec').add(o);r.onsuccess=()=>res(r.result);t.onerror=()=>rej(t.error);});},
  async all(){const d=await this.open();return new Promise((res,rej)=>{const r=d.transaction('rec').objectStore('rec').getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error);});},
  async del(id){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('rec','readwrite');t.objectStore('rec').delete(id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);});}};
BC.DB=DB;
const Rec=BC.Rec={on:false,mr:null,chunks:[],t0:0,where:'',lo:null,hi:null,
  async toggle(where){if(this.on)return this.stop();if(!S.stream){$('micBtn').click();toast('마이크를 켠 뒤 다시 눌러 주세요','info',3000);return;}
    try{this.chunks=[];this.mr=new MediaRecorder(S.stream);}catch(e){toast('이 브라우저는 녹음을 못 해요','warn',3500);return;}
    this.where=where||'';this.t0=performance.now();this.on=true;this.lo=null;this.hi=null;this.clip=CL.n;
    this.mr.ondataavailable=e=>{if(e.data&&e.data.size)this.chunks.push(e.data);};this.mr.start(500);recUI();
    this.iv=setInterval(()=>{const f=S.live[S.live.length-1];if(f&&f.voiced&&f.f0){const m=hzToMidi(f.f0);this.lo=this.lo==null?m:Math.min(this.lo,m);this.hi=this.hi==null?m:Math.max(this.hi,m);}},120);},
  stop(){if(!this.on)return;const mr=this.mr;this.on=false;clearInterval(this.iv);
    return new Promise(res=>{mr.onstop=async()=>{const blob=new Blob(this.chunks,{type:mr.mimeType||'audio/webm'});const dur=(performance.now()-this.t0)/1000;
      const o={ts:Date.now(),dur:+dur.toFixed(1),type:blob.type,blob,where:this.where,voice:PartCfg.label(),lo:this.lo,hi:this.hi,clip:CL.n>this.clip};
      try{await DB.put(o);toast(`녹음을 저장했어요 (${dur.toFixed(0)}초) — 나 › 내 녹음`,'good',3500);}catch(e){toast('녹음을 저장하지 못했어요','warn',3500);}
      recUI();res();};try{mr.stop();}catch(e){res();}});}};
function recUI(){const t=Rec.on?'녹음 멈추고 저장':'녹음 시작';['bcRecB','bcSingRec'].forEach(i=>{const b=$(i);if(b){b.textContent=t;b.classList.toggle('rec',Rec.on);}});}
const dayK=ts=>new Date(ts).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short'});
const hm=ts=>new Date(ts).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});
const ext=t=>/mp4|aac|m4a/.test(t)?'m4a':/ogg/.test(t)?'ogg':'webm';
const URLS=new Map();const urlOf=r=>{if(!URLS.has(r.id))URLS.set(r.id,URL.createObjectURL(r.blob));return URLS.get(r.id);};
let pick=[];
async function recList(){const box=$('bcRecList');let L=[];try{L=await DB.all();}catch(e){box.innerHTML='<p class="f3-note">이 브라우저에선 녹음 보관을 쓸 수 없어요.</p>';return;}
  L.sort((a,b)=>b.ts-a.ts);pick=pick.filter(id=>L.some(r=>r.id===id));
  if(!L.length){box.innerHTML='<p class="f3-note">아직 녹음이 없어요. 분석이나 그냥 부르기에서 "녹음 시작"을 눌러 보세요.</p>';cmpDraw(L);return;}
  const days=[];L.forEach(r=>{const k=dayK(r.ts);let d=days.find(x=>x.k===k);if(!d)days.push(d={k,L:[]});d.L.push(r);});
  box.innerHTML=days.map(d=>`<h3 class="bc-day">${esc(d.k)}</h3><ul class="bc-reclist">${d.L.map(r=>`<li data-id="${r.id}">
    <label class="bc-pick"><input type="checkbox" data-pick="${r.id}"${pick.includes(r.id)?' checked':''}><span><b>${hm(r.ts)} · ${r.dur.toFixed(0)}초</b><small>${esc(r.where||'녹음')} · ${esc(r.voice||'')}${r.lo!=null?` · ${nk(r.lo)}–${nk(r.hi)}`:''}${r.clip?' · 찌그러짐 있음':''}</small></span></label>
    <details class="bc-recmore"><summary>듣기 · 내보내기</summary><audio controls preload="none" src="${urlOf(r)}"></audio>
      <div class="bc-recact"><button type="button" class="bc-tl" data-dl="${r.id}">파일로 받기</button><button type="button" class="bc-tl" data-sh="${r.id}">보내기</button><button type="button" class="bc-tl warn" data-del="${r.id}">지우기</button></div></details></li>`).join('')}</ul>`).join('');
  box.querySelectorAll('[data-pick]').forEach(c=>c.onchange=()=>{const id=+c.dataset.pick;if(c.checked){pick.push(id);if(pick.length>2)pick.shift();}else pick=pick.filter(x=>x!==id);
    box.querySelectorAll('[data-pick]').forEach(x=>x.checked=pick.includes(+x.dataset.pick));cmpDraw(L);});
  const byId=id=>L.find(r=>r.id===+id),fname=r=>`벨칸토_${new Date(r.ts).toISOString().slice(0,16).replace(/[-:T]/g,'')}.${ext(r.type)}`;
  box.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>{const r=byId(b.dataset.dl),a=document.createElement('a');a.href=urlOf(r);a.download=fname(r);document.body.appendChild(a);a.click();a.remove();});
  box.querySelectorAll('[data-sh]').forEach(b=>b.onclick=async()=>{const r=byId(b.dataset.sh);try{const f=new File([r.blob],fname(r),{type:r.type});
      if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{box.querySelector(`[data-dl="${r.id}"]`).click();toast('이 기기는 바로 보내기를 못 해서 파일로 받았어요. 파일을 카톡에 올려 주세요','info',5000);}}
      catch(e){if(e&&e.name==='AbortError')return;/* bc-final(W1): 공유가 막히면 파일로 받기로 이어 준다 */const d=box.querySelector(`[data-dl="${b.dataset.sh}"]`);if(d)d.click();toast('보내기가 안 돼서 파일로 받았어요. 파일을 카톡에 올려 주세요','info',5000);}});
  box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('이 녹음을 지울까요? 되돌릴 수 없어요.'))return;await DB.del(+b.dataset.del);recList();});
  cmpDraw(L);}
function cmpDraw(L){const c=$('bcCmp');const P=pick.map(id=>L.find(r=>r.id===id)).filter(Boolean).sort((a,b)=>a.ts-b.ts);
  if(P.length<2){c.hidden=true;c.innerHTML='';return;}c.hidden=false;
  c.innerHTML=`<h3 class="bc-cmp-h">비교해 듣기</h3>${P.map((r,i)=>`<div class="bc-cmp-i"><b>${i?'나중':'먼저'} · ${new Date(r.ts).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})} ${hm(r.ts)}</b><audio controls preload="none" src="${urlOf(r)}"></audio></div>`).join('')}<p class="bc-small">같은 곡·같은 음을 날짜를 달리해 들으면 바뀐 점이 잘 들려요.</p>`;}

/* =========================================================
   [B2] 그냥 부르기: 노래 중 표시 끄기 + 끝난 뒤 요약
   ========================================================= */
const quiet=()=>{const q=ls.get('bc_quiet',null);return q==null?mode()==='pro':!!q;};
function quietSync(){app.dataset.quiet=quiet()&&app.dataset.v==='sing'?'1':'';}
const SS=BC.SS={on:false,n:0,tally:{},mids:[],dbs:[],fr:[],t0:0};
function singExtra(){const page=document.querySelector('#f3-sing .f3-page');let x=$('bcSing');
  if(!x){x=el('div','bc-sing');x.id='bcSing';const say=page.querySelector('.f3-say');say.after(x);
    const sum=el('div','bc-sum');sum.id='bcSum';sum.hidden=true;sum.setAttribute('aria-live','polite');page.querySelector('.f3-big').after(sum);
    x.innerHTML=`<label class="bc-chk"><input type="checkbox" id="bcQuiet"><span>노래하는 동안 색·지적 끄기<small>끝나면 요약만 보여 줘요</small></span></label>
      <button type="button" class="bc-tl" id="bcSingRec">녹음 시작</button>`;
    $('bcQuiet').onchange=e=>{ls.set('bc_quiet',e.target.checked);quietSync();};$('bcSingRec').onclick=()=>Rec.toggle('그냥 부르기');}
  $('bcQuiet').checked=quiet();recUI();quietSync();}
setInterval(()=>{if(app.dataset.v!=='sing'){if(SS.on)singEnd();return;}
  const on=!!S.stream;if(!on){if(SS.on)singEnd();return;}
  if(!SS.on){Object.assign(SS,{on:true,n:0,tally:{},mids:[],dbs:[],fr:[],t0:performance.now()/1000,pz:0,clip0:CL.n});const s=$('bcSum');if(s)s.hidden=true;}
  let r=null;try{r=liveCore();}catch(e){}const f=S.live[S.live.length-1];if(f)SS.fr.push({voiced:f.voiced,db:f.db,t:f.t});
  if(r){SS.n++;probs(r).forEach(([lv,t,fx])=>{if(lv!=='good')SS.tally[t]=[(SS.tally[t]||[0])[0]+1,fx,lv];});const m=hzToMidi(r.f0);SS.mids.push(m);if(PartCfg.inPass(m))SS.pz++;}},300);
function singEnd(){SS.on=false;if(SS.n<6)return;const s=$('bcSum');if(!s)return;const n=SS.n;
  const top=Object.entries(SS.tally).filter(([k,v])=>v[0]/n>=0.15).sort((a,b)=>b[1][0]-a[1][0]);
  const lo=Math.min(...SS.mids),hi=Math.max(...SS.mids),sec=Math.round(n*0.3),rel=reliab(SS.fr,{clip:CL.n>SS.clip0});
  const one=top.length?top[0][0]:'고칠 점이 거의 없었어요',fix=top.length?top[0][1][1]:'이 느낌을 기억하세요';
  s.hidden=false;s.className='bc-sum '+(top.length?'fix':'good');
  s.innerHTML=`<h3>부른 결과</h3><p class="bc-one"><b>${esc(one)}</b><small>${esc(fix)}</small></p>
    <p class="bc-small">${sec}초 · ${nk(lo)}–${nk(hi)} · 신뢰도 ${rel.lv}${SS.pz?` · 소리가 바뀌는 구간에서 ${Math.round(SS.pz/n*100)}%`:''}</p>
    ${top.length>1?`<details class="f3-fold"><summary><b>자세히</b></summary><ul class="bc-sumlist">${top.slice(1).map(([k,v])=>`<li><b>${esc(k)}</b> ${Math.round(v[0]/n*100)}% — ${esc(v[1])}</li>`).join('')}</ul></details>`:''}`;}

/* =========================================================
   [B3] 발성 연습 설정: 시작음(건반)·끝음(상한)·모음·방향·이어 하기·파사지오 직전 반복  + [B1] 건반에 파사지오 띠
   ========================================================= */
const VS=Object.assign({end:null,dir:'up',chain:false,vowel:null},ls.get('bc_vz_set',{}));
const saveVS=()=>ls.set('bc_vz_set',VS);
const SAY0=VZ_EX.map(e=>({say:e.say,how:e.how}));
function vzVowel(){const v=VS.vowel;VZ_EX.forEach((e,i)=>{if(!v||e.id==='trill'||e.id==='hum'){e.say=SAY0[i].say;e.how=SAY0[i].how;return;}
  const ko=VOWEL_KO[v];e.say=SAY0[i].say.replace(/"아/g,'"'+ko);e.how=SAY0[i].how.replace(/"아/g,'"'+ko).replace(/"아"/g,`"${ko}"`);});
  if(v&&$('vowel'))$('vowel').value=v;}
const endLim=()=>{const R=vzRange();return VS.end!=null?Math.max(R.lo+vzTop(),Math.min(R.hi,VS.end)):R.hi;};
const clamp0=vzClamp;vzClamp=function(m){const R=vzRange();return Math.max(R.lo,Math.min(endLim()-vzTop(),m));};
const keys0=vzDrawKeys;vzDrawKeys=function(){keys0();const P=PartCfg.pass(),E=endLim();
  document.querySelectorAll('#vzKeys .vk').forEach(k=>{const m=+k.dataset.m;k.classList.toggle('pz',P.some(p=>m>=p.lo&&m<=p.hi));k.classList.toggle('over',m>E);k.classList.toggle('mypz',!!(window.A2&&A2.isMine&&A2.isMine(m)));});};
/* 80명 성부별 요구: 테너 하이 B·C 시도(시도 횟수·피로 경고), 베이스 저음 pp 지지 */
VZ_EX.push({id:'hiC',name:'고음 시도',say:'"아"로 도미솔도 — 꼭대기가 높은 음',pat:[0,4,7,12,7,4,0],d:0.7,how:'꼭대기에서 모음을 조금 닫아요(아→어 쪽). 힘으로 밀면 바로 멈추고 쉬어요. 15분에 6번까지만.'},
  {id:'lowpp',name:'저음 여리게',say:'"음—" 낮은 음 6초, 아주 여리게',pat:[0],d:6,how:'편한 가장 낮은 음에서 아주 작게, 끝까지 같은 크기로. 작아져도 숨 받침은 그대로예요.'},
  /* bc-final W3: 알토 저음 워밍업(하행·허밍) — 위에서 아래로 내려오며 가슴 소리를 무겁게 누르지 않게 */
  {id:'altoLow',name:'저음 풀기 (알토)',say:'"음—" 허밍으로 솔파미레도 내려오기',pat:[7,5,4,2,0],d:0.8,how:'입을 다물고 가볍게 "음—". 위에서 내려오며 낮은 음일수록 더 여리게. 가슴 쪽을 눌러 굵게 만들지 않아요.'},
  {id:'altoSlide',name:'내려오는 "우" (알토)',say:'"우"로 솔에서 도까지 미끄러지기',pat:[7,4,0],d:1.1,how:'"우"를 둥글게 물고 위 음에서 아래로 미끄러지듯 내려와요. 바뀌는 구간에서 소리가 뚝 끊기지 않게 이어요.'});
SAY0.push(...VZ_EX.slice(SAY0.length).map(e=>({say:e.say,how:e.how})));
const HI={get(){const now=Date.now();return ls.get('bc_hiC',[]).filter(t=>now-t<15*60e3);},add(){const L=this.get();L.push(Date.now());ls.set('bc_hiC',L);return L.length;}};
const res0=vzResult;vzResult=function(){res0.apply(this,arguments);
  if(VZ.ex==='hiC'){const n=HI.add();const r=$('vzRes');if(r){const p=el('p','bc-small',n>=6?`15분 동안 고음 시도 ${n}번 — 목을 쉬게 5분 쉬어요`:`고음 시도 ${n}번째 (15분에 6번까지)`);r.prepend(p);}
    if(n>=6){toast(`고음 시도 ${n}번 — 5분 쉬어요`,'warn',4500);return;}}
  try{vzChain();}catch(e){}};
let chainT=0;
function vzChain(){if(!VS.chain||app.dataset.flow==='run')return;const top=vzTop(),E=endLim(),R=vzRange();let nx=VZ.start;
  if(VS.dir==='up')nx=VZ.start+1;else if(VS.dir==='down')nx=VZ.start-1;else if(VS.dir==='bounce'){VS.goingDown=VS.goingDown&&VZ.start>R.lo;if(!VS.goingDown&&VZ.start+top+1>E)VS.goingDown=true;nx=VZ.start+(VS.goingDown?-1:1);}
  const stopNow=VS.dir==='up'&&nx+top>E||VS.dir==='down'&&nx<R.lo||VS.dir==='bounce'&&VS.goingDown&&nx<(VS.from??R.lo);
  if(stopNow){toast(VS.dir==='down'?'가장 낮은 음까지 했어요':'끝음까지 했어요. 여기서 멈춰요','info',3000);return;}
  clearTimeout(chainT);chainT=setTimeout(()=>{if(VZ.busy||app.dataset.v!=='stage'||!VS.chain)return;vzSetStart(nx,true);vzRun();},1600);}
function vzExtra(){const host=document.querySelector('#v-stage .vz');if(!host||$('bcVz'))return vzSync();
  const d=el('details','f3-fold bc-vz');d.id='bcVz';
  d.innerHTML=`<summary><b>연습 설정</b></summary><div class="f3-fold-b">
    <label class="bc-field"><span>끝음 (이 위로는 안 올라가요)</span><select id="bcVzEnd"></select></label>
    <label class="bc-field"><span>모음</span><select id="bcVzVow"><option value="">아 (기본)</option><option value="e">에</option><option value="i">이</option><option value="o">오</option><option value="u">우</option></select></label>
    <div class="bc-seg" role="radiogroup" aria-label="방향" id="bcVzDir"><button type="button" role="radio" data-d="up">오름</button><button type="button" role="radio" data-d="down">내림</button><button type="button" role="radio" data-d="bounce">오르내림</button><button type="button" role="radio" data-d="same">제자리 반복</button></div>
    <label class="bc-chk"><input type="checkbox" id="bcVzChain"><span>한 번 끝나면 다음 음으로 이어 하기<small>끝음에 닿으면 저절로 멈춰요</small></span></label>
    <button type="button" class="bc-tl" id="bcVzPass">소리가 바뀌는 구간 바로 아래로 맞추기</button></div>`;
  host.appendChild(d);
  $('bcVzEnd').onchange=e=>{VS.end=e.target.value?+e.target.value:null;saveVS();VZ.start=vzClamp(VZ.start);vzDrawKeys();};
  $('bcVzVow').onchange=e=>{VS.vowel=e.target.value||null;saveVS();vzVowel();vzDrawEx();};
  $('bcVzDir').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{VS.dir=b.dataset.d;VS.goingDown=false;VS.from=VZ.start;saveVS();vzSync();});
  $('bcVzChain').onchange=e=>{VS.chain=e.target.checked;VS.from=VZ.start;VS.goingDown=false;saveVS();};
  $('bcVzPass').onclick=()=>{const P=PartCfg.pass();if(!P.length)return;const top=vzTop();VS.dir='same';VS.chain=true;saveVS();vzSetStart(P[0].lo-1-top);vzSync();toast(`꼭대기 음이 ${nk(P[0].lo-1)} — 전환 바로 아래예요. 같은 자리를 되풀이해요`,'info',3800);};
  vzSync();}
function vzSync(){const s=$('bcVzEnd');if(!s)return;const R=vzRange();let h=`<option value="">${nk(R.hi)} (성부 최고음)</option>`;for(let m=R.hi;m>=R.lo+4;m--)h+=`<option value="${m}"${VS.end===m?' selected':''}>${nk(m)}</option>`;s.innerHTML=h;
  $('bcVzVow').value=VS.vowel||'';$('bcVzChain').checked=!!VS.chain;
  $('bcVzDir').querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.d===VS.dir)));vzDrawKeys();}
vzVowel();

/* =========================================================
   [B7] 한 음 자세히: 시간에 따른 크기(dB)·음정(cent) 곡선 + 신뢰도
   ========================================================= */
const fb0=showFeedback;showFeedback=function(s,opt){fb0.apply(this,arguments);try{takeExtra(s,opt);}catch(e){}};
function takeExtra(s,opt){const card=$('fbCard');let x=$('bcTake');if(!x){x=el('div','bc-take');x.id='bcTake';/* 점수 바로 아래(접히지 않는 자리)에 둔다 */let n=$('scoreSub');while(n&&n.parentElement&&n.parentElement!==card)n=n.parentElement;if(n&&n.parentElement===card)n.after(x);else card.prepend(x);}
  const fr=(S.frames||[]).filter(f=>f.voiced&&f.f0);if(!s.ok||fr.length<8){x.innerHTML='';return;}
  const rel=reliab(S.frames,{minDur:1,clipWin:(performance.now()/1000-(S.recStart||0))+1});
  x.innerHTML=`<p class="bc-rel ${rel.cls}">신뢰도 ${rel.lv} · ${rel.why}</p><h3 class="bc-take-h">크기와 음정 — 메사 디 보체 곡선</h3><canvas id="bcMessa" aria-label="시간에 따른 소리 크기와 음정"></canvas>
    <p class="bc-leg"><i class="db"></i>크기(dB) <i class="ct"></i>음정(목표에서 cent)</p>`;
  requestAnimationFrame(()=>messaDraw(fr,opt));}
function messaDraw(fr,opt){const cv=$('bcMessa');if(!cv)return;const w=cv.clientWidth||320,h=cv.clientHeight||160,dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);const cs=getComputedStyle(app),ink=cs.getPropertyValue('--text').trim(),ink2=cs.getPropertyValue('--text2').trim(),acc=cs.getPropertyValue('--accent-data').trim()||ink,c2=cs.getPropertyValue('--accent-2').trim()||ink2;
  const t0=fr[0].t,t1=fr[fr.length-1].t,X=t=>34+(t-t0)/Math.max(0.5,t1-t0)*(w-40);
  const ref=opt&&opt.targetMidi!=null?opt.targetMidi:Math.round(median(fr.map(f=>hzToMidi(f.f0))));
  const db=fr.map(f=>f.db),dlo=Math.min(...db),dhi=Math.max(...db),Yd=v=>h-16-(v-dlo)/Math.max(6,dhi-dlo)*(h*0.45);
  const Yc=c=>h*0.28-Math.max(-100,Math.min(100,c))/100*(h*0.22);
  g.strokeStyle=ink2;g.globalAlpha=0.35;g.beginPath();g.moveTo(34,Yc(0));g.lineTo(w,Yc(0));g.stroke();g.globalAlpha=1;
  g.fillStyle=ink2;g.font='12px sans-serif';g.fillText('0¢',4,Yc(0)+4);g.fillText(`${Math.round(dhi-dlo)}dB`,4,h-18);
  const line=(Y,col,wd)=>{g.strokeStyle=col;g.lineWidth=wd;g.beginPath();fr.forEach((f,i)=>{const x=X(f.t),y=Y(i);if(!i)g.moveTo(x,y);else g.lineTo(x,y);});g.stroke();};
  const sm=(a,k)=>a.map((_,i)=>{const s=a.slice(Math.max(0,i-k),i+k+1);return s.reduce((p,q)=>p+q,0)/s.length;});
  const dbs=sm(db,4),cts=sm(fr.map(f=>(hzToMidi(f.f0)-ref)*100),2);
  line(i=>Yd(dbs[i]),acc,2.5);line(i=>Yc(cts[i]),c2,1.8);}

/* 화면 처음 그리기 */
setTimeout(()=>{const v=app.dataset.v;if(mode()==='pro'&&(v==='today')&&!(window.HL&&HL.on))go('pro');else after(v);},0);
})();
