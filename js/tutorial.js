/* 벨칸토 코치 — 처음 온 사람을 위한 튜토리얼
   듀오링고·요시션 같은 앱에서 가져온 원칙:
   1) 설명보다 먼저 해 보기 — 1분 안에 첫 소리를 내고 바로 반응을 받음
   2) 한 화면에 한 가지만, 위에 진행 막대
   3) "왜 왔는지"와 "하루 몇 분"을 먼저 정해 맞춤 코스를 추천
   4) 실제 버튼을 밝혀서 가리키기(코치마크), 소리를 낼 때까지 기다려 주기
   5) 끝나면 축하하고 연속 1일째를 시작, 언제든 건너뛰기·다시 보기 */
"use strict";
const TUT={on:false,i:0,el:null,spot:null,timer:null,goal:null,mins:null,voiced:0,last:null,heard:[]};
const TUT_GOALS=[
  {k:'basic',t:'처음이라 기초부터',d:'숨 쉬는 법부터 차근차근'},
  {k:'high',t:'고음을 편하게',d:'목으로 지르지 않고 올라가기'},
  {k:'throat',t:'목에 힘이 들어가요',d:'조이는 느낌 풀기'},
  {k:'pitch',t:'음정이 불안해요',d:'뜨거나 처지는 음 잡기'},
  {k:'ring',t:'소리를 더 울리게',d:'작고 먹먹한 소리 펴기'}];
const TUT_MINS=[[5,'가볍게'],[10,'꾸준히'],[15,'진지하게'],[20,'열심히']];
const tutVisible=el=>!!(el&&el.offsetParent!==null&&el.getBoundingClientRect().width>0);
const tutPick=(...ids)=>ids.map(i=>document.querySelector(i)).find(tutVisible)||null;

const TUT_STEPS=[
  {id:'hi',render:()=>`<div class="tut-emoji" aria-hidden="true"><svg class="i"><use href="#i-logo"/></svg></div>
    <h2>반가워요! 1분이면 준비가 끝나요</h2>
    <p>벨칸토 코치는 내 노래를 듣고, 몸 속에서 무슨 일이 일어나는지 그림으로 보여 주는 성악 선생님이에요. 목소리 종류 고르기, 마이크 켜기, "아—" 한 번. 이 세 가지만 하면 돼요.</p>`,
   next:'시작하기'},
  {id:'voice',render:()=>`<div class="eyebrow">내 목소리</div><h2>내 목소리 종류를 골라 주세요</h2>
    <p class="hint">잘 모르겠으면 남자는 테너, 여자는 소프라노나 알토를 고르세요. 나중에 "기록"의 "음역 · 마이크"에서 바꿀 수 있어요.</p>
    <div class="vcards">${Object.entries(VOICES).map(([k,V])=>`<button class="vcard ${$('voice').value===k?'on':''}" data-voice="${k}"><b>${V.name}</b><span>${noteKo(V.lo)}–${noteKo(V.hi)}</span></button>`).join('')}</div>`,
   next:'다음'},
  {id:'mic',spot:()=>tutPick('#micBtn'),render:()=>S.stream?`<div class="eyebrow">준비</div><h2>마이크가 켜져 있어요</h2><p>다음으로 넘어가서 첫 소리를 내 봐요.</p>`:
    `<div class="eyebrow">준비</div><h2>마이크를 켜 주세요</h2>
    <p>제가 듣지 못하면 가르칠 수 없어요. 아래 단추를 누르고, 화면에 물음이 뜨면 <b>허용</b>을 눌러 주세요. 녹음은 이 기기 밖으로 나가지 않아요.</p>
    <ul class="checklist"><li><svg class="i"><use href="#i-head"/></svg>이어폰을 끼면 더 정확해요</li><li><svg class="i"><use href="#i-mic"/></svg>입과 휴대폰 사이는 한 뼘 반쯤 띄워요</li></ul>
    <button class="btn primary tut-big" id="tutMic"><svg class="i"><use href="#i-mic"/></svg>마이크 켜기</button>`,
   ready:()=>!!S.stream,next:'다음',alt:'마이크 없이 둘러보기',altGo:'menu'},
  {id:'sing',render:()=>`<div class="eyebrow">첫 소리</div><h2>편한 높이로 "아—" 2초만 내 보세요</h2>
    <p>크게 낼 필요 없어요. 말하듯 편하게, 숨을 들이쉬고 길게 "아—".</p>
    <div class="tut-sing"><div class="tut-ring" id="tutRing" style="--p:0"><b id="tutNote">…</b><small id="tutSub">듣고 있어요</small></div></div>`,
   ready:()=>TUT.voiced>=2,next:'다음',enter:()=>{TUT.voiced=0;TUT.last=null;TUT.heard=[];},tick:tutListen},
  {id:'body',spot:()=>tutPick('#xrM','#bodySide'),render:()=>{const side=tutVisible($('xrM'))||tutVisible($('bodySide'));const m=TUT.heard.length?noteKo(median(TUT.heard)):null;
    return `<div class="tut-burst" aria-hidden="true">${'<i></i>'.repeat(12)}</div><div class="eyebrow">잘했어요!</div>
    <h2>${m?`방금 낸 음은 <span class="gold">${m}</span>이에요`:'첫 소리를 냈어요'}</h2>
    <p>${side?'<b>이 몸 속 그림</b>을 보세요. 소리를 내는 동안 성대와 목, 숨 쉬는 근육이 바로바로 움직이고, 문제가 생기면 그 자리에 빨간 이름표가 붙어요.':'휴대폰을 <b>가로로 돌리면</b> 옆에 몸 속 그림이 크게 붙어서, 소리를 내는 동안 성대와 목, 울림이 바로바로 움직이는 걸 볼 수 있어요.'}</p>`;},
   next:'다음'},
  {id:'menu',spot:()=>tutPick('.rail','.tabbar'),render:()=>`<div class="eyebrow">둘러보기</div><h2>메뉴는 네 개예요</h2>
    <ul class="tut-menu"><li><b>발성</b> 예시를 듣고 따라 부르면 몸 속 그림과 고칠 점이 나와요</li><li><b>연습</b> 호흡 · 노래 · 내 노래 고치기</li><li><b>배우기</b> 좋은 소리 듣기 · 성악 이야기</li><li><b>기록</b> 얼마나 늘었는지 · 음역과 마이크</li></ul>
    <p class="hint">모르면 첫 화면 <b>발성</b>에서 <b>시작</b> 단추만 누르면 돼요.</p>`,next:'다음'},
  {id:'done',render:()=>`<div class="tut-burst big" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
    <h2>준비 끝! 이제 따라 불러 볼까요</h2>
    <p>첫 화면에서 <b>① 연습 고르기, ② 시작 음, ③ 시작</b> 순서로 누르면 돼요. 피아노가 먼저 예시를 쳐 주고, 따라 부르면 <b>한 줄로</b> 결과를 알려 줘요.</p>`,
   next:'발성 연습 시작',last:true}
];

function tutBuild(){if(TUT.el)return;
  const sp=document.createElement('div');sp.className='tut-spot';sp.hidden=true;document.body.appendChild(sp);TUT.spot=sp;
  const el=document.createElement('div');el.className='tut';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','처음 안내');
  el.innerHTML=`<div class="tut-card"><div class="tut-top"><div class="tut-bar" id="tutBar"></div><button class="tut-skip" id="tutSkip">건너뛰기</button></div>
    <div class="tut-body" id="tutBody"></div><div class="tut-foot"><button class="btn ghost" id="tutAlt" hidden></button><button class="btn primary" id="tutNext"></button></div></div>`;
  document.body.appendChild(el);TUT.el=el;
  $('tutSkip').onclick=()=>tutClose(false);
  $('tutNext').onclick=()=>{const s=TUT_STEPS[TUT.i];if(s.ready&&!s.ready())return;if(s.last)return tutFinish(true);tutShow(TUT.i+1);};
  $('tutAlt').onclick=()=>{const s=TUT_STEPS[TUT.i];if(s.last)return tutFinish(false);if(s.altGo)tutShow(TUT_STEPS.findIndex(x=>x.id===s.altGo));};
  el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.goal){TUT.goal=b.dataset.goal;tutShow(TUT.i);}
    else if(b.dataset.mins){TUT.mins=+b.dataset.mins;tutShow(TUT.i);}
    else if(b.dataset.voice){$('voice').value=b.dataset.voice;$('voice').dispatchEvent(new Event('change'));tutShow(TUT.i);}
    else if(b.id==='tutMic'){b.disabled=true;await startMic();if(TUT.on)tutShow(TUT.i);}});
  addEventListener('keydown',e=>{if(TUT.on&&e.key==='Escape')tutClose(false);});
  addEventListener('resize',tutPlace);}

function tutShow(i){TUT.i=Math.max(0,Math.min(TUT_STEPS.length-1,i));const s=TUT_STEPS[TUT.i],first=TUT.el.dataset.step!==s.id;
  if(first&&s.enter)s.enter();TUT.el.dataset.step=s.id;
  $('tutBody').innerHTML=s.render();if(first)$('tutBody').classList.remove('anim'),void $('tutBody').offsetWidth,$('tutBody').classList.add('anim');
  $('tutBar').innerHTML=TUT_STEPS.map((_,j)=>`<i class="${j<TUT.i?'done':j===TUT.i?'on':''}"></i>`).join('');
  const ok=!s.ready||s.ready();$('tutNext').textContent=s.next||'다음';$('tutNext').disabled=!ok;
  $('tutAlt').hidden=!s.alt;$('tutAlt').textContent=s.alt||'';$('tutSkip').hidden=!!s.last;
  tutPlace();}

/* 가리킬 버튼이 있으면 그 둘레를 밝히고, 안내 카드는 그 반대쪽에 */
function tutPlace(){if(!TUT.on)return;const s=TUT_STEPS[TUT.i],t=s.spot&&s.spot(),sp=TUT.spot,card=TUT.el.querySelector('.tut-card');
  TUT.el.classList.toggle('spotting',!!t);
  if(!t){sp.hidden=true;card.style.removeProperty('--x');TUT.el.dataset.side='';return;}
  const r=t.getBoundingClientRect(),pad=6;sp.hidden=false;
  Object.assign(sp.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});
  const W=innerWidth,H=innerHeight,cx=r.left+r.width/2;
  /* 넓은 대상(옆 그림·메뉴 줄)이면 반대편 절반에, 작은 버튼이면 아래쪽에 */
  TUT.el.dataset.side=r.width>W*0.3&&r.height>H*0.5?(cx>W/2?'left':'right'):r.height<H*0.3&&r.width>W*0.7?(r.top>H/2?'top':'bottom'):r.width<120&&r.height>H*0.5?'right':(r.top<H/2?'bottom':'top');}

/* 소리를 낼 때까지 기다리기: 실제로 목소리가 들린 시간만 셈 */
function tutListen(){if(!S.stream){$('tutSub')&&($('tutSub').textContent='마이크가 꺼져 있어요');return;}
  const f=S.live[S.live.length-1];if(!f||f===TUT.last)return;const dt=TUT.last?Math.min(0.2,Math.max(0,f.t-TUT.last.t)):0.05;TUT.last=f;
  const ring=$('tutRing'),note=$('tutNote'),sub=$('tutSub');if(!ring)return;
  if(f.voiced&&f.f0){TUT.voiced+=dt;TUT.heard.push(hzToMidi(f.f0));note.textContent=noteKo(hzToMidi(f.f0));sub.textContent='좋아요, 계속…';}
  else{sub.textContent=TUT.voiced>0?'조금만 더 길게':'듣고 있어요';}
  ring.style.setProperty('--p',Math.min(1,TUT.voiced/2));
  if(TUT.voiced>=2){ring.classList.add('ok');sub.textContent='아주 좋아요!';$('tutNext').disabled=false;clearTimeout(TUT.auto);TUT.auto=setTimeout(()=>{if(TUT.on&&TUT_STEPS[TUT.i].id==='sing')tutShow(TUT.i+1);},900);}}

function tutStart(force){if(!force&&load('bc_onb'))return;tutBuild();TUT.on=true;TUT.goal=load('bc_goal')||null;TUT.mins=load('bc_dgoal')||null;TUT.el.dataset.step='';
  TUT.el.classList.add('on');tutShow(0);clearInterval(TUT.timer);
  TUT.timer=setInterval(()=>{if(!TUT.on)return;const s=TUT_STEPS[TUT.i];if(s.tick)s.tick();if(s.ready&&s.id!=='sing'){const ok=s.ready();if(ok===$('tutNext').disabled)tutShow(TUT.i);}tutPlace();},100);}
function tutClose(done){TUT.on=false;clearInterval(TUT.timer);clearTimeout(TUT.auto);TUT.el.classList.remove('on');TUT.spot.hidden=true;store('bc_onb',1);
  if(TUT.goal)store('bc_goal',TUT.goal);if(TUT.mins)store('bc_dgoal',TUT.mins);
  if(!done)toast('언제든 첫 화면 맨 아래 "처음 안내 다시 보기"로 다시 볼 수 있어요','info',4500);
  if(typeof renderHome==='function')try{renderHome();}catch(e){}}
function tutFinish(startCourse){
  try{const D=load('bc_daily',{}),k=dayKey();D[k]=Object.assign(D[k]||{},{tutorial:1});store('bc_daily',D);}catch(e){}
  tutClose(true);go('stage');
  toast('① 연습 고르기, ② 시작 음, ③ 시작 순서로 눌러 보세요','good',5000);}
/* 기존 "처음 방문 안내" 자리를 튜토리얼로 바꿈 */
/* 최종본 3: 첫 안내는 js/final.js의 '한 화면에 하나' 안내가 맡는다. 옛 안내(tutStart)는 남겨 두되 열지 않음 */
function onboarding(force){if(force&&window.F3&&F3.hello)F3.hello(true);}
