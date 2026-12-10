/* bc-final E3 — 기준음(A4)과 조율 고르기: window.BCTuning
   - 기준음: 440(기본)·442·443·430·415·392·466·직접 입력(380~480 Hz)
   - 조율: 평균율(기본) · 1/4 쉼표 중간음률(미들톤) · 베르크마이스터 III · 발로티 · 순정률. 조율은 으뜸음(조)을 고른다.
   - 약속(notes/공통.md 3회차): BCTuning = { a4() → Hz, name() → '평균율 A=440', hz(midi) → Hz, cents(hz, midi) → cent, onChange(fn) }
     더: midi(hz) → 조율에 맞춘 소수 midi(가까운 음 + cent/100), short() → 'A=415 · 베르크마이스터', get()/set({a4,t,k}), off() → 12음 cent 차이(평균율 대비)
   - engine.js의 midiToHz·hzToMidi가 이것을 부르므로(있을 때만), 조율기·음높이 타일·한 음 자세히·음정 연습·사이렌·노래 채점·피아노 소리가 모두 따라간다.
   - 고정점: 조율(미들톤·베르크마이스터·발로티)은 건반 조율처럼 A를 기준음에 맞춘다. 순정률은 으뜸음을 평균율 자리에 두고 나머지를 순정 비로 잡는다. */
(()=>{
"use strict";
const KEY='bc_tuning',LO=380,HI=480;
const PC=['C','C#','D','E♭','E','F','F#','G','A♭','A','B♭','B'];
const PCKO=['도','도#','레','미♭','미','파','파#','솔','라♭','라','시♭','시'];
const A4S=[[440,'440 · 지금 표준'],[442,'442 · 유럽 악단'],[443,'443 · 독일·빈 악단'],[430,'430 · 고전(모차르트 무렵)'],[415,'415 · 바로크'],[392,'392 · 프랑스 바로크'],[466,'466 · 베네치아(17세기)']];
const PF=701955/1000;                       // 순정 5도(cent)
/* 5도 사슬로 12음 만들기: lo = 으뜸음에서 몇 번째 5도부터 시작하는지, sz = 이어지는 5도 11개의 크기 */
function chain(lo,sz){const c=new Array(12),at={0:0};   // 으뜸음(위치 0)을 0 cent로, 위치 p→p+1 5도 크기 = sz[p-lo]
  let v=0;for(let p=0;p>lo;p--){v-=sz[p-1-lo];at[p-1]=v;}
  v=0;for(let p=0;p<lo+11;p++){v+=sz[p-lo];at[p+1]=v;}
  for(let p=lo;p<=lo+11;p++){const pc=((p*7)%12+12)%12;c[pc]=((at[p]%1200)+1200)%1200;}
  return c;}
const MT=1200*Math.log2(Math.pow(5,0.25));  // 1/4 쉼표 중간음률 5도 696.578
const JI=[1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8].map(r=>1200*Math.log2(r));
const T={
  et:{n:'평균율',s:'평균율',d:'열두 반음을 똑같이 나눔 · 피아노 기본',c:Array.from({length:12},(_,i)=>i*100)},
  mt:{n:'1/4 쉼표 중간음률(미들톤)',s:'미들톤',d:'장3도가 맑게 울림(−14 cent) · 르네상스·초기 바로크',c:chain(-3,Array(11).fill(MT))},
  wk:{n:'베르크마이스터 III',s:'베르크마이스터',d:'모든 조를 쓰되 조마다 색이 다름 · 바흐 무렵',c:chain(0,[1,1,1,0,0,1,0,0,0,0,0].map(t=>t?PF-23.46/4:PF))},
  va:{n:'발로티',s:'발로티',d:'5도 여섯 개를 조금씩 좁힘 · 후기 바로크·고전',c:chain(-1,[1,1,1,1,1,1,0,0,0,0,0].map(t=>t?PF-23.46/6:PF))},
  ji:{n:'순정률',s:'순정률',d:'으뜸음 위 화음이 가장 맑음 · 아카펠라·합창',c:JI}};
const L={a4:440,t:'et',k:0},fns=[];
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v){if(+v.a4>=LO&&+v.a4<=HI)L.a4=+v.a4;if(T[v.t])L.t=v.t;if(v.k>=0&&v.k<12)L.k=v.k|0;}}catch(e){}
let OFF=new Array(12).fill(0),FLAT=true;
/* 음 이름(pc)별 평균율 대비 cent 차이 */
function calc(){const c=T[L.t].c,d=pc=>{const g=((pc-L.k)%12+12)%12;return c[g]-g*100;};
  const anc=L.t==='ji'?0:d(9);OFF=Array.from({length:12},(_,pc)=>d(pc)-anc);FLAT=OFF.every(x=>Math.abs(x)<1e-9);}
calc();
const pcOf=n=>((n%12)+12)%12;
function hz(m){if(FLAT)return L.a4*Math.pow(2,(m-69)/12);const n=Math.round(m);return L.a4*Math.pow(2,(n-69)/12+OFF[pcOf(n)]/1200+(m-n)/12);}
function midi(f){const m0=69+12*Math.log2(f/L.a4);if(FLAT)return m0;const n=Math.round(m0);let bj=n,bc=Infinity;
  for(let j=n-1;j<=n+1;j++){const c=(m0-j)*100-OFF[pcOf(j)];if(Math.abs(c)<Math.abs(bc)){bc=c;bj=j;}}return bj+bc/100;}
const cents=(f,m)=>1200*Math.log2(f/hz(m));
const tonic=()=>PC[L.k];
const name=()=>L.t==='et'?`평균율 A=${fmt(L.a4)}`:`${T[L.t].s}(${tonic()}) A=${fmt(L.a4)}`;
const short=()=>`A=${fmt(L.a4)} · ${T[L.t].s}${L.t==='et'?'':' '+tonic()}`;
const fmt=x=>Number.isInteger(x)?String(x):x.toFixed(1);
function set(o){o=o||{};if(o.a4!=null){const a=+o.a4;if(a>=LO&&a<=HI)L.a4=Math.round(a*10)/10;}if(o.t&&T[o.t])L.t=o.t;if(o.k!=null&&o.k>=0&&o.k<12)L.k=o.k|0;
  calc();try{localStorage.setItem(KEY,JSON.stringify(L));}catch(e){}
  fns.forEach(f=>{try{f(get());}catch(e){console.warn('BCTuning',e);}});try{window.dispatchEvent(new CustomEvent('bc:tuning',{detail:get()}));}catch(e){}paint();}
const get=()=>({a4:L.a4,t:L.t,k:L.k,name:name(),short:short()});
window.BCTuning={a4:()=>L.a4,name,short,hz,midi,cents,get,set,off:()=>OFF.slice(),
  onChange(fn){if(typeof fn==='function')fns.push(fn);return()=>{const i=fns.indexOf(fn);if(i>=0)fns.splice(i,1);};},
  list:{a4:A4S.map(x=>x[0]),t:Object.keys(T).map(k=>({id:k,name:T[k].n}))}};

/* =========================================================
   화면: '나 › 음역·마이크' 안 "기준음 · 조율" 카드, '나' 목록 줄, 음정 화면 위 작은 표시
   ========================================================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function cardHTML(){const pre=A4S.some(x=>x[0]===L.a4);
  return `<div class="eyebrow">음높이 기준</div><h2>기준음 · 조율</h2>
  <p class="e3-lede">반주에 맞춰 바꾸면 음 이름·cent·피아노가 모두 따라가요.</p>
  <div class="e3-f"><label class="e3-l" for="e3A4">기준음 <small>(라 A4의 높이)</small></label>
   <select id="e3A4" class="e3-in">${A4S.map(([v,t])=>`<option value="${v}"${pre&&v===L.a4?' selected':''}>A = ${esc(t)}</option>`).join('')}<option value="x"${pre?'':' selected'}>직접 입력</option></select>
   <div class="e3-own" id="e3OwnW"${pre?' hidden':''}><input id="e3Own" class="e3-in" type="number" inputmode="decimal" min="${LO}" max="${HI}" step="0.5" value="${L.a4}" aria-label="기준음 직접 입력(Hz)"><span>Hz <small>(${LO}~${HI})</small></span></div></div>
  <div class="e3-f"><label class="e3-l" for="e3T">조율 <small>(음 사이를 나누는 법)</small></label>
   <select id="e3T" class="e3-in">${Object.keys(T).map(k=>`<option value="${k}"${k===L.t?' selected':''}>${esc(T[k].n)}</option>`).join('')}</select>
   <p class="e3-d" id="e3D">${esc(T[L.t].d)}</p></div>
  <div class="e3-f" id="e3KW"${L.t==='et'?' hidden':''}><label class="e3-l" for="e3K">으뜸음 <small>(곡의 조)</small></label>
   <select id="e3K" class="e3-in">${PC.map((p,i)=>`<option value="${i}"${i===L.k?' selected':''}>${p} (${PCKO[i]})</option>`).join('')}</select></div>
  <div class="e3-now" id="e3Now" role="status"></div>
  <div class="e3-bars" id="e3Bars" aria-label="음마다 평균율과의 차이(cent)"></div>
  <p class="e3-d e3-leg">막대: 평균율 피아노보다 높게(위)·낮게(아래) 잡는 cent</p>
  <div class="e3-acts"><button type="button" class="f3-btn" id="e3HearA">기준음 듣기</button><button type="button" class="f3-btn" id="e3HearC">으뜸 화음 듣기</button><button type="button" class="bc-tl" id="e3Reset">440 평균율로</button></div>`;}
function bars(){const w=$('e3Bars');if(!w)return;const mx=Math.max(16,...OFF.map(Math.abs));
  w.innerHTML=PC.map((p,i)=>{const v=OFF[i];return `<div class="e3-b${i===L.k&&L.t!=='et'?' k':''}"><span class="e3-z"><i class="${v<0?'dn':'up'}" style="height:${(Math.abs(v)/mx*2.4).toFixed(2)}em"></i></span><b>${v>0.05?'+':''}${Math.abs(v)<0.05?'0':v.toFixed(0)}</b><small>${p}</small></div>`;}).join('');
  const n=$('e3Now');if(n){const third=1200*Math.log2(hz(L.k+64)/hz(L.k+60));
    n.innerHTML=`<b>지금: ${esc(name())}</b><span>A4 ${fmt(Math.round(hz(69)*10)/10)} Hz · 으뜸음 위 장3도 ${third.toFixed(1)} cent(평균율 400)</span>`;}}
function hear(list){try{const c=window.ensureCtx&&ensureCtx();if(!c)return;if(window.CS&&CS.ready&&!CS.ok)try{const p=CS.ready(c);if(p&&p.catch)p.catch(()=>{});}catch(e){}
  const t=c.currentTime+0.06;list.forEach(([m,dt,d])=>{const real=window.CS&&CS.ok&&CS.ctx===c&&window.S&&S.master?CS.note(c,S.master,m,t+dt,d,0.8,null):null;if(!real&&typeof pianoNote==='function')pianoNote(c,m,t+dt,d,0.3);});}catch(e){console.warn('e3 hear',e);}}
function bind(){const a=$('e3A4'),o=$('e3Own'),t=$('e3T'),k=$('e3K');if(!a)return;
  a.onchange=()=>{if(a.value==='x'){$('e3OwnW').hidden=false;o.focus();return;}$('e3OwnW').hidden=true;set({a4:+a.value});};
  o.onchange=()=>{const v=+o.value;if(!(v>=LO&&v<=HI)){o.value=L.a4;if(window.toast2)toast2(`${LO}~${HI} Hz 사이로 넣어 주세요`,'warn',2500);return;}set({a4:v});};
  t.onchange=()=>{set({t:t.value});$('e3KW').hidden=L.t==='et';$('e3D').textContent=T[L.t].d;};
  k.onchange=()=>set({k:+k.value});
  $('e3HearA').onclick=()=>hear([[69,0,1.6]]);
  $('e3HearC').onclick=()=>{const r=60+L.k-(L.k>6?12:0);hear([[r,0,2.2],[r+4,0.45,1.8],[r+7,0.9,1.4],[r,1.6,1.4],[r+4,1.6,1.4],[r+7,1.6,1.4]]);};
  $('e3Reset').onclick=()=>{set({a4:440,t:'et'});mountCard(true);};}
function mountCard(re){const page=document.querySelector('#t-setup .page');if(!page)return;let c=$('e3Card');
  if(!c){c=document.createElement('div');c.className='card e3-card';c.id='e3Card';
    const mic=$('calMic')&&$('calMic').closest('.card'),after=$('d4StrSet')||mic;if(after&&after.parentElement===page)after.after(c);else page.appendChild(c);re=true;}
  if(re){c.innerHTML=cardHTML();bind();}bars();}
/* '나' 목록에 한 줄 */
function meRow(){const L0=$('meList');if(!L0)return;let b=L0.querySelector('[data-k="@tuning"]');
  if(!b){const li=document.createElement('li');li.innerHTML=`<button type="button" data-k="@tuning"><b>기준음 · 조율</b><small></small></button>`;
    const s=L0.querySelector('[data-k="setup"]'),at=s&&s.closest('li');if(at)at.after(li);else L0.appendChild(li);b=li.firstChild;
    b.onclick=()=>openSet();}
  const sm=b.querySelector('small'),txt=`지금 ${short()} · 바로크 피치·옛 조율`;if(sm.textContent!==txt)sm.textContent=txt;}
function openSet(){if(typeof go==='function')go('setup');setTimeout(()=>{mountCard(false);const c=$('e3Card');if(c){c.scrollIntoView({block:'start',behavior:'smooth'});c.classList.add('e3-flash');setTimeout(()=>c.classList.remove('e3-flash'),1600);}},120);}
/* 음정 화면 위 작은 표시 */
const PV=['pro','studio','stage','sing','song','routine'];
function chip(){const app=$('app');if(!app)return;const v=app.dataset.v;let c=$('e3Ref');
  if(!PV.includes(v)){if(c)c.hidden=true;return;}
  const sec=document.querySelector(`#app .view[data-view="${v}"]`);if(!sec)return;
  if(!c){c=document.createElement('button');c.type='button';c.id='e3Ref';c.className='e3-ref';c.onclick=openSet;}
  c.hidden=false;const txt=short();if(c.dataset.t!==txt){c.dataset.t=txt;c.innerHTML=`<i aria-hidden="true">♪</i>${esc(txt)}`;c.setAttribute('aria-label',`음높이 기준 ${txt} — 눌러서 바꾸기`);}
  if(sec.contains(c))return;
  const h=v==='stage'?sec.querySelector('.vz'):sec.querySelector('h2');
  if(v==='stage'&&h)h.prepend(c);else if(h)h.after(c);else sec.prepend(c);}
function paint(){mountCard(false);meRow();chip();}
function boot(){paint();const app=$('app');
  if(app)new MutationObserver(()=>chip()).observe(app,{attributes:true,attributeFilter:['data-v']});
  const ml=$('meList');if(ml)new MutationObserver(()=>meRow()).observe(ml,{childList:true});
  const sp=document.querySelector('#t-setup .page');if(sp)new MutationObserver(()=>{if(!$('e3Card'))mountCard(true);}).observe(sp,{childList:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setTimeout(paint,1500);
})();
