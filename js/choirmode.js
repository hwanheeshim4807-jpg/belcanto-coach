/* 벨칸토 코치 — 성가대 모드 (곡 연습 화면 안)
   4파트(S·A·T·B) 곡을 고르면 나타남: 내 파트 고르기 · 반주 3단계(내 파트 크게 / 작게 / 빼기) · 파트별 음량 · 피아노/합창 소리
   부른 뒤: 틀린 음(마디·박·가사) · 다른 파트 음을 따라갔는지 · 점점 밀리는지 · 쉼표 뒤 입장 · 틀린 곳만 다시.
   곡 데이터·채점은 songs.js(parts, songUsePart, buildPlan의 P.others, scoreNote)를 그대로 씀. 이름은 모두 ch/CHM으로 시작.
   (같은 폴더의 js/choir.js·choir.html은 따로 도는 시험판이라 이 파일과 섞지 않음) */
"use strict";
const CHM={mode:load('bc_ch_mode','big'),sound:load('bc_ch_sound','piano'),vols:load('bc_ch_vols',{S:1,A:1,T:1,B:1}),ear:load('bc_ch_ear',false),retry:null};
const CH_COL={S:'#e88aa0',A:'#d9a548',T:'#5aa6dc',B:'#6fbf6a'};
function chPartColor(p){return CH_COL[p]||'#888';}
const CH_MODES=[['big','내 파트 크게','내 파트가 크게, 나머지 세 파트는 작게 — 처음 익힐 때'],['small','내 파트 작게','네 파트가 고르게, 내 파트는 살짝만 — 화음 속에서 듣기'],['minus','내 파트 빼기','나머지 세 파트만 — 혼자 버티기 시험']];
const CH_SOUNDS=[['piano','피아노'],['choir','합창 소리'],['both','둘 다']];

/* ---------- 화면: 곡 연습의 조절 줄 아래에 성가대 칸을 붙임 ---------- */
(function chBuild(){const ctrl=document.querySelector('#t-song .sg-ctrl');if(!ctrl||$('chPanel'))return;
  const el=document.createElement('div');el.id='chPanel';el.className='ch-panel';el.hidden=true;
  el.innerHTML=`<div class="ch-row"><span class="ch-k">내 파트</span><div class="ch-seg" id="chParts"></div></div>
    <div class="ch-row"><span class="ch-k">반주</span><div class="ch-seg" id="chModes">${CH_MODES.map(([k,t,d])=>`<button class="chip" data-m="${k}" title="${d}">${t}</button>`).join('')}</div>
      <button class="btn sm" id="chListen"><svg class="i"><use href="#i-music"/></svg>반주 듣기</button></div>
    <label class="ch-ear"><input type="checkbox" id="chEar"> 이어폰을 꼈어요 <span class="hint">— 스피커로 반주를 틀면 채점이 틀어져요</span></label>
    <details class="ch-more" id="chMore"><summary class="hint">소리 더 보기 (피아노·합창 · 파트별 음량 · 유튜브)</summary>
    <div class="ch-row" style="margin-top:6px"><span class="ch-k">소리</span><div class="ch-seg" id="chSounds">${CH_SOUNDS.map(([k,t])=>`<button class="chip" data-s="${k}">${t}</button>`).join('')}</div></div>
    <div class="ch-vol"><span class="hint">파트별 음량</span><div class="ch-vols" id="chVols"></div></div>
    <details class="ch-yt" id="chYtBox"><summary class="hint">원곡 보기 (유튜브)</summary>
      <div class="ch-row" style="margin-top:6px"><input type="text" id="chYtUrl" placeholder="유튜브 링크 붙여 넣기" style="flex:1;min-width:180px"><button class="btn sm" id="chYtGo">띄우기</button></div>
      <div class="ch-ytv" id="chYtV" hidden></div>
      <div class="ch-row" id="chYtCtl" hidden><button class="btn sm" id="chYtSync" title="영상과 앱 반주를 같이 시작합니다">같이 맞춰 보기</button><button class="btn sm ghost" id="chYtTap" title="영상에서 첫 박이 들릴 때 누르세요">지금이 첫 박</button><span class="hint" id="chYtOff"></span></div>
      <p class="hint" style="margin:6px 0 0">유튜브 영상은 원곡 감 잡기·화면 속 악보 보기용입니다. 영상 소리에서 파트를 갈라낼 수는 없어서, 채점은 앱이 만든 반주에 맞춰 부를 때만 정확합니다.</p></details>
    </details>
    <p class="hint ch-credit">${window.CS?CS.credit:''}</p>`;
  ctrl.after(el);
  const res=$('sgCoach');if(res){const r=document.createElement('div');r.id='chRes';r.className='ch-res';r.hidden=true;res.after(r);}
  $('chModes').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{CHM.mode=b.dataset.m;store('bc_ch_mode',CHM.mode);chPaint();chLive();});
  $('chSounds').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{CHM.sound=b.dataset.s;store('bc_ch_sound',CHM.sound);chPaint();});
  $('chEar').checked=!!CHM.ear;$('chEar').onchange=()=>{CHM.ear=$('chEar').checked;store('bc_ch_ear',CHM.ear);};
  $('chListen').onclick=chListen;
  $('chYtGo').onclick=()=>{const id=chYtId($('chYtUrl').value);if(!id)return toast('유튜브 링크를 확인해 주세요','warn');const s=SG.cur,Y=load('bc_ch_yt',{});Y[s.id]={...(Y[s.id]||{}),id};store('bc_ch_yt',Y);chYtShow(s);};
  $('chYtTap').onclick=()=>{const s=SG.cur;if(CHM.ytT==null)return toast('영상을 먼저 재생하세요','warn');const Y=load('bc_ch_yt',{});if(!Y[s.id])return;Y[s.id].offset=+CHM.ytT.toFixed(2);store('bc_ch_yt',Y);chYtShow(s,true);toast(`첫 박을 ${Y[s.id].offset}초로 맞췄어요`,'good');};
  $('chYtSync').onclick=chYtSync;
  // 유튜브 플레이어가 보내는 현재 시간 받기 (공식 삽입 플레이어의 postMessage)
  window.addEventListener('message',e=>{let h='';try{h=new URL(e.origin).hostname;}catch(x){return;}if(!/(^|\.)youtube(-nocookie)?\.com$/.test(h))return;let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data;}catch(x){return;}
    if(d&&d.info&&typeof d.info.currentTime==='number')CHM.ytT=d.info.currentTime;});})();
function chYtId(u){const m=String(u||'').match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)||String(u||'').match(/^([\w-]{11})$/);return m?m[1]:null;}
function chYtCmd(func,args){const f=$('chYtV').querySelector('iframe');if(f&&f.contentWindow)f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'*');}
function chYtShow(s,keep){const Y=(load('bc_ch_yt',{})[s.id])||(s.yt?{id:s.yt.id,offset:s.yt.offset}:null),v=$('chYtV');
  $('chYtUrl').value=Y?'https://youtu.be/'+Y.id:'';$('chYtCtl').hidden=!Y;$('chYtOff').textContent=Y&&Y.offset!=null?`영상 첫 박: ${Y.offset}초`:'영상에서 첫 박이 들릴 때 "지금이 첫 박"을 누르면 맞춰집니다';
  if(!Y){v.hidden=true;v.innerHTML='';return;}if(keep&&v.dataset.id===Y.id)return;
  v.hidden=false;v.dataset.id=Y.id;CHM.ytT=null;v.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${Y.id}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}" title="원곡 영상" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  const f=v.querySelector('iframe');f.onload=()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1}),'*');}catch(e){}};}
// 같이 맞춰 보기: 영상을 첫 박 위치로 옮겨 재생하고, 같은 순간 앱 반주도 시작 (참고용 — 영상 버퍼링 때문에 조금 어긋날 수 있음)
async function chYtSync(){const s=SG.cur,Y=load('bc_ch_yt',{})[s.id];if(!Y)return;if(Y.offset==null)return toast('먼저 영상에서 첫 박을 맞춰 주세요 ("지금이 첫 박")','warn');
  if($('sgPhrase').value!=='all'){$('sgPhrase').value='all';SG.last=null;sgRefresh();}
  chYtCmd('seekTo',[Math.max(0,Y.offset-0.6),true]);chYtCmd('playVideo');await new Promise(r=>setTimeout(r,600));await chListen();const st=SG.demoStop;if(st)SG.demoStop=()=>{st();chYtCmd('pauseVideo');};
  $('sgStatus').textContent='영상과 앱 반주를 같이 틀었어요 — 참고용이라 채점은 하지 않아요';}
function chPaint(){const s=SG.cur;if(!s||!s.choir)return;
  $('chParts').innerHTML=CH_PARTS.map(p=>`<button class="chip ch-p${p===s.part?' on':''}" data-p="${p}" ${s.parts[p]?'':'disabled'} style="--pc:${CH_COL[p]}">${CH_NAME[p]}</button>`).join('');
  $('chParts').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>chSetPart(b.dataset.p));
  $('chModes').querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===CHM.mode));
  $('chSounds').querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s===CHM.sound));
  $('chVols').innerHTML=CH_PARTS.filter(p=>s.parts[p]).map(p=>`<label class="ch-vl"><span style="color:${CH_COL[p]}">${CH_NAME[p]}</span><input type="range" min="0" max="1.5" step="0.05" value="${CHM.vols[p]??1}" data-v="${p}" aria-label="${CH_NAME[p]} 음량"></label>`).join('');
  $('chVols').querySelectorAll('[data-v]').forEach(i=>i.oninput=()=>{CHM.vols[i.dataset.v]=+i.value;store('bc_ch_vols',CHM.vols);chLive();});}
// songs.js의 pickSong이 곡을 고를 때마다 부름
function chOnSong(s){const p=$('chPanel');if(!p)return;p.hidden=!s.choir;
  const gl=$('sgGuide')&&$('sgGuide').closest('label');if(gl)gl.hidden=!!s.choir;   // 성가대 곡은 "따라 부를 때" 대신 반주 칸을 씀
  if(s.choir){chPaint();chYtShow(s);}}
function chSetPart(p){const s=SG.cur;if(!s||!s.choir||SG.running||!s.parts[p])return;sgStopDemo();store('bc_choir_part',p);songUsePart(s,p);CHM.retry=null;
  SG.last=null;sgClearResult();$('sgScrubRow').hidden=true;pickSong();toast(`${CH_NAME[p]} 파트로 바꿨어요`,'good');}

/* ---------- 반주 만들기 ---------- */
// 모드별 음량: 내 파트 / 다른 파트
function chGain(p,mine){const v=CHM.vols[p]??1;if(CHM.mode==='big')return v*(mine?1:0.32);if(CHM.mode==='small')return v*(mine?0.38:0.8);return mine?0:v*0.8;}
function chLive(){const A=CHM.live;if(!A)return;const now=A.c.currentTime;Object.keys(A.g).forEach(p=>A.g[p].gain.setTargetAtTime(chGain(p,p===A.mine),now,0.05));}
// 부드러운 피아노 (배음 몇 개, 빠른 시작·천천히 사라짐)
function chPiano(c,out,m,t,dur,vel){const rec=window.CS&&CS.note(c,out,m,t,dur,vel*1.9,null);if(rec)return rec;   // 녹음 그랜드 피아노 (js/choir-sound.js, 녹음이 합성음보다 작아서 2배 가까이 키움), 없으면 아래 합성음
  const f=midiToHz(m),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(4200,900+f*3);
  const pk=0.2*vel,len=Math.max(0.5,Math.min(4,dur));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+0.01);g.gain.exponentialRampToValueAtTime(pk*0.38,t+0.45);
  g.gain.setTargetAtTime(0.0001,t+len,0.12);lp.connect(g);g.connect(out);const os=[];
  [[1,1],[2,0.3],[3,0.11],[4,0.04]].forEach(([h,a])=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f*h;const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(lp);o.start(t);o.stop(t+len+0.9);os.push(o);});return os;}
// 합창 소리: 파트마다 3명 — 톱니파 + "아" 포먼트 필터, 사람마다 음정·비브라토·들어오는 때가 조금씩 다름
const CH_FORM={f:[[800,1,80],[1150,0.5,90],[2900,0.25,120]],m:[[650,1,70],[1080,0.45,80],[2650,0.22,110]]};
function chChoirBus(c,p,out){const fem=p==='S'||p==='A',inG=c.createGain(),sum=c.createGain();sum.gain.value=fem?0.5:0.7;
  CH_FORM[fem?'f':'m'].forEach(([f,g,bw])=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=f/bw;const gg=c.createGain();gg.gain.value=g*3;inG.connect(bp);bp.connect(gg);gg.connect(sum);});
  const body=c.createBiquadFilter();body.type='lowpass';body.frequency.value=fem?1400:900;const bg=c.createGain();bg.gain.value=0.25;inG.connect(body);body.connect(bg);bg.connect(sum);sum.connect(out);
  const sg=[];for(let k=0;k<3;k++){const o=c.createOscillator();o.frequency.value=4.8+Math.random()*1.2;const g=c.createGain();g.gain.value=12+Math.random()*10;o.connect(g);o.start();sg.push({o,g,det:(k-1)*6+(Math.random()*4-2),lag:Math.random()*0.04});}
  return{inG,sg};}
function chSing(c,bus,m,t,dur){const f=midiToHz(m),os=[];bus.sg.forEach(L=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=L.det;L.g.connect(o.detune);
    const g=c.createGain(),a=t+L.lag,e=t+dur,v=0.09;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,a+0.12);g.gain.setValueAtTime(v,Math.max(a+0.12,e-0.08));g.gain.linearRampToValueAtTime(0,e+0.05);
    o.connect(g);g.connect(bus.inG);o.start(t);o.stop(e+0.1);os.push(o);});return os;}
/* songs.js가 부르기 시작할 때 부름: P(연주 계획)의 내 파트 P.notes + 다른 파트 P.others를 z(오디오 시각, x=0)에 맞춰 울림.
   음은 앞으로 1.5초씩만 미리 만들어 둠(긴 곡도 가볍게). 돌려주는 함수를 부르면 멈춤. */
function chAccomp(c,P,z){const out=c.createGain();out.gain.value=0.9;out.connect(S.voiceBus||S.master);
  const mine=P.part,lines={[mine]:P.notes};Object.keys(P.others||{}).forEach(p=>lines[p]=P.others[p]);
  const g={},bus={},nodes=[],idx={},PAN={S:-0.4,A:-0.13,T:0.13,B:0.4};   // 성가대 서는 자리처럼 좌우로 조금씩
  Object.keys(lines).forEach(p=>{g[p]=c.createGain();g[p].gain.value=chGain(p,p===mine);if(c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=PAN[p]||0;g[p].connect(pn);pn.connect(out);}else g[p].connect(out);idx[p]=0;
    if(CHM.sound!=='piano')bus[p]=chChoirBus(c,p,g[p]);});
  const A={c,g,mine,out};CHM.live=A;
  const pump=()=>{const until=c.currentTime-z+1.5;Object.keys(lines).forEach(p=>{const L=lines[p];while(idx[p]<L.length&&L[idx[p]].x0<until){const n=L[idx[p]++],t=Math.max(c.currentTime,z+n.x0),d=Math.max(0.12,z+n.x1-t);
      if(CHM.sound!=='choir')nodes.push(...chPiano(c,g[p],n.m,t,d*0.96,CHM.sound==='both'?0.45:0.75));
      if(bus[p])nodes.push(...chSing(c,bus[p],n.m,t,d*0.97));}});
    while(nodes.length>600)nodes.shift();};
  // 준비 박 동안 첫 화음을 피아노로 아래부터 펼쳐 깔아 첫 음을 알려 줌 (시간이 1박 이상 있을 때만)
  const ti=Math.max(c.currentTime+0.05,z-P.meter*P.spb);if(z-ti>=P.spb){const first=Object.keys(lines).map(p=>lines[p][0]).filter(n=>n&&n.x0<0.01).map(n=>n.m).sort((a,b)=>a-b),step=Math.min(P.spb*0.5,(z-ti)/Math.max(1,first.length));
    first.forEach((m,i)=>nodes.push(...chPiano(c,out,m,ti+i*step,Math.max(0.3,z-ti-i*step),0.5)));}
  pump();const tm=setInterval(pump,250);
  return()=>{clearInterval(tm);if(CHM.live===A)CHM.live=null;const now=c.currentTime;out.gain.setTargetAtTime(0,now,0.04);
    setTimeout(()=>{nodes.forEach(o=>{try{o.stop();}catch(e){}});Object.values(bus).forEach(b=>b.sg.forEach(L=>{try{L.o.stop();}catch(e){}}));try{out.disconnect();}catch(e){}},300);};}
// 반주만 듣기 (마이크 없이): 레인에 커서가 같이 흐름
async function chPreload(c){if(!window.CS||CHM.sound==='choir')return;try{await CS.ready(c,(d,t)=>{$('sgStatus').textContent=`피아노 음원 불러오는 중… ${d}/${t}`;});}catch(e){toast('피아노 음원을 못 불러와서 합성음으로 연주해요','warn');}}
async function chListen(){if(SG.running||!SG.cur||!SG.cur.choir)return;sgStopDemo();const c=await ctxReady();await chPreload(c);const P=buildPlan(null),z=c.currentTime+0.2;
  const stop=chAccomp(c,P,z);SG.demoStop=stop;$('sgStatus').textContent=`반주 듣기 — ${CH_MODES.find(m=>m[0]===CHM.mode)[1]} · 앱이 합성한 소리입니다`;demoCursor(P,z,c);}

/* ---------- 분석 (부른 뒤) ---------- */
const chFold=c=>{c=((c%1200)+1200)%1200;return c>600?c-1200:c;};   // 옥타브 차이는 봐줌
const CH_ORD=['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째','열째','열한째','열두째'];
// 음 위치를 말로: "3마디 둘째 박 '찬'"
function chWhere(s,n){const sn=s.notes[n.i],t=sn?sn.t:0,M=s.meter,off=((s.bar0%M)+M)%M;let bar,bt;
  if(off&&t<off-1e-6){bar=0;bt=t+(M-off);}else{bar=Math.floor((t-off)/M+1e-6)+1;bt=(t-off)-(bar-1)*M;}
  const bi=Math.floor(bt+1e-6),fr=bt-bi>0.05;const ly=(n.ly||'').replace(/-$/,'');
  return `${bar?bar+'마디':'못갖춘마디'} ${CH_ORD[bi]||(bi+1)+'번째'} 박${fr?' 뒤':''}${ly?` '${escH(ly)}'`:''}`;}
function chAnalyze(P,fr,Z,s){const ns=P.notes,spb=P.spb,others=P.others||{};
  const out=ns.map((n,j)=>{const o={j,n,ph:(P.phrases.find(p=>j>=p.i0&&j<=p.i1)||{}).k};
    if(n.miss){o.miss=true;return o;}
    o.wrong=n.c!=null&&(Math.abs(n.c)>50||n.sc<50);
    if(o.wrong){const sung=n.m+n.c/100,mid=(n.x0+n.x1)/2;   // 실제로 낸 음(옥타브 접음)
      for(const p of CH_PARTS){const L=others[p];if(!L)continue;const on=L.find(x=>x.x0<=mid&&x.x1>mid);if(on&&on.m!==n.m&&Math.abs(chFold((sung-on.m)*100))<=40){o.follow={p,m:on.m};break;}}}
    // 들어간 때: 바로 앞이 같은 음으로 이어지면 음높이로는 구분이 안 되므로 뺌
    const pv=ns[j-1],fresh=!pv||pv.m!==n.m||n.x0-pv.x1>0.05;if(fresh&&n.late!=null)o.late=n.late;
    o.afterRest=!pv||n.x0-pv.x1>=spb*0.9;return o;});
  const timed=out.filter(o=>o.late!=null);
  // 박자 흐름: 들어간 때(초)를 곡 시간에 대해 직선으로 맞춘 기울기 → 처음과 끝의 차이
  let slope=null,span=0;if(timed.length>=6){const xs=timed.map(o=>o.n.x0),ys=timed.map(o=>o.late),mx=mean(xs),my=mean(ys);let nu=0,de=0;xs.forEach((x,k)=>{nu+=(x-mx)*(ys[k]-my);de+=(x-mx)**2;});slope=de?nu/de:0;span=xs[xs.length-1]-xs[0];}
  const drag=slope==null?null:slope*span;
  const rest=out.filter(o=>o.afterRest&&o.late!=null).map(o=>o.late),restLate=rest.length>=2?median(rest):null;
  const lateMed=timed.length?median(timed.map(o=>o.late)):null;
  const wrong=out.filter(o=>o.wrong),follow=out.filter(o=>o.follow),late=out.filter(o=>o.late!=null&&o.late>0.12),early=out.filter(o=>o.late!=null&&o.late<-0.12);
  const flatEnd=out.filter(o=>!o.miss&&o.n.drift!=null&&o.n.drift<-22);
  const badPh=[...new Set(wrong.map(o=>o.ph).filter(k=>k!=null))].sort((a,b)=>a-b);
  // 결과를 레인에 표시하도록 음에 붙임 (늦은 음: 오른쪽 밀림 표시)
  out.forEach(o=>{o.n.chLate=o.late!=null&&Math.abs(o.late)>0.12?o.late:null;o.n.chFollow=o.follow?o.follow.p:null;});
  const summary={파트:CH_NAME[P.part],틀린음:wrong.length,전체음:ns.length,다른파트따라감:follow.map(o=>({위치:chWhere(s,o.n).replace(/&#?\w+;/g,''),파트:CH_NAME[o.follow.p]})),
    평균들어가기초:lateMed!=null?+lateMed.toFixed(2):null,끝까지밀린초:drag!=null?+drag.toFixed(2):null,쉼표뒤늦음초:restLate!=null?+restLate.toFixed(2):null,반주:CH_MODES.find(m=>m[0]===CHM.mode)[1],이어폰:!!CHM.ear};
  return{out,wrong,follow,late,early,flatEnd,slope,drag,span,lateMed,restLate,badPh,mode:CHM.mode,ear:!!CHM.ear,summary,phrase:$('sgPhrase').value};}
function chShowResult(R,P,s){const box=$('chRes');if(!box)return;const C=R.choir;if(!C){box.hidden=true;box.innerHTML='';return;}
  const sec=v=>Math.abs(v).toFixed(2)+'초';const tips=[];
  if(!C.ear&&C.mode!=='minus')tips.push(['warn','이어폰 없이 불렀다면 스피커의 내 파트 소리가 마이크로 들어가 점수가 실제보다 좋게 나올 수 있어요.']);
  if(C.follow.length)tips.push(['bad',`<b>다른 파트 음을 따라간 곳 ${C.follow.length}군데</b> — ${C.follow.slice(0,4).map(o=>`${chWhere(s,o.n)}: ${CH_NAME[o.follow.p]} 음(${noteKo(o.follow.m)})을 따라갔어요`).join(' · ')}${C.follow.length>4?' …':''}. 성가대에서 가장 흔한 실수예요. "내 파트 크게"로 그 구절을 익힌 뒤 "내 파트 빼기"로 버텨 보세요.${!C.ear&&C.mode==='minus'?' (이어폰 없이 했다면 스피커 소리를 잡은 것일 수도 있어요)':''}`]);
  const wr=C.wrong.filter(o=>!o.follow);if(wr.length)tips.push(['bad',`<b>틀린 음 ${C.wrong.length}개</b> — ${wr.slice(0,5).map(o=>{const c=Math.round(o.n.c),how=Math.abs(c)>=150?`${Math.round(Math.abs(c)/100)}반음 ${c<0?'낮게':'높게'}`:Math.abs(c)>=80?`반음 ${c<0?'낮게':'높게'}`:`조금 ${c<0?'낮게':'높게'}`;return `${chWhere(s,o.n)} — ${how} 불렀어요 (목표 ${noteKo(o.n.m)})`;}).join(' · ')}${wr.length>5?' …':''}`]);
  if(C.drag!=null&&C.drag>=0.15)tips.push(['warn',`<b>박자가 점점 밀려요</b> — 끝으로 갈수록 ${sec(C.drag)}쯤 늦어져요. 박을 앞에서 잡고, 긴 음을 박 수만큼 채운 뒤 바로 다음 음으로.`]);
  else if(C.drag!=null&&C.drag<=-0.15)tips.push(['warn',`<b>점점 서둘러요</b> — 끝으로 갈수록 ${sec(C.drag)}쯤 빨라져요. 긴 음을 끝까지 채우세요.`]);
  if(C.restLate!=null&&C.restLate>0.15)tips.push(['warn',`<b>쉼표 뒤에 늦게 들어가요</b> (평균 ${sec(C.restLate)}). 쉼표 동안 다음 첫 음을 속으로 듣고, 쉼표 끝 박에서 미리 숨을 쉬어 두세요.`]);
  else if(C.lateMed!=null&&C.lateMed>0.12)tips.push(['warn',`<b>전체적으로 늦게 들어가요</b> (평균 ${sec(C.lateMed)}).`]);
  else if(C.lateMed!=null&&C.lateMed<-0.12)tips.push(['warn',`<b>반주보다 먼저 들어가요</b> (평균 ${sec(C.lateMed)}). 반주를 듣고 박 위에 정확히.`]);
  if(C.flatEnd.length)tips.push(['warn',`긴 음 끝이 처지는 곳 ${C.flatEnd.length}군데 — 끝 음일수록 숨의 흐름을 유지하고 음을 위에서 생각하세요.`]);
  // 틀린 곳만 다시: 고르던 구절 목록 이어 가기
  let rt='';const curPh=$('sgPhrase').value;
  if(CHM.retry&&curPh!=='all'){if(!C.badPh.includes(+curPh))CHM.retry=CHM.retry.filter(k=>k!==+curPh);rt=CHM.retry.length?`<p class="hint">틀린 구절 남은 것: ${CHM.retry.map(k=>k+1+'구절').join(', ')}</p>`:'<p class="good"><b>틀렸던 구절을 모두 다시 불렀어요.</b> 이제 "전체"로 한 번 이어 불러 보세요.</p>';if(!CHM.retry.length)CHM.retry=null;}
  if(!tips.length)tips.push(['good',`<b>${CH_NAME[P.part]} 파트 음과 박자 모두 안정적이에요.</b> ${C.mode==='minus'?'혼자 버티기까지 성공!':'다음엔 "내 파트 빼기"로 혼자 버티기에 도전해 보세요.'}`]);
  const st=(k,v,cl)=>`<div class="sg-stat"><div class="k">${k}</div><div class="v"${cl?` style="color:var(--${cl})"`:''}>${v}</div></div>`;
  const nextK=CHM.retry?CHM.retry.find(k=>k!==+curPh)??CHM.retry[0]:C.badPh[0];
  box.innerHTML=`<div class="ch-res-h"><b>성가대 분석 · ${CH_NAME[P.part]}</b><span class="hint">${CH_MODES.find(m=>m[0]===C.mode)[1]}</span></div>
    <div class="sg-stats">${st('틀린 음',`${C.wrong.length}<small>/${P.notes.length}</small>`,C.wrong.length?'rose':'green')}${st('파트 따라감',C.follow.length,C.follow.length?'rose':'green')}${st('박자 흐름',C.drag==null?'–':Math.abs(C.drag)<0.15?'고르게':C.drag>0?'밀림':'서두름',C.drag==null?'':Math.abs(C.drag)<0.15?'green':'amber')}${st('쉼표 뒤',C.restLate==null?'–':C.restLate>0.15?'늦음':'좋음',C.restLate==null?'':C.restLate>0.15?'amber':'green')}</div>
    ${tips.map(([c,t])=>`<p class="ch-tip ${c}">${t}</p>`).join('')}${rt}
    ${C.badPh.length||CHM.retry?`<button class="btn sm primary" id="chRetry"><svg class="i"><use href="#i-repeat"/></svg>틀린 곳만 다시${nextK!=null?` (${nextK+1}구절${(CHM.retry||C.badPh).length>1?' 부터':''})`:''}</button>`:''}`;
  box.hidden=false;
  const rb=$('chRetry');if(rb)rb.onclick=()=>{if(SG.cur.id!==s.id)return toast('곡이 바뀌었어요. 다시 불러 주세요.','warn');
    if(!CHM.retry){CHM.retry=[...C.badPh];}const k=nextK;if(k==null)return;$('sgPhrase').value=String(k);$('sgLoop').value='1';
    if(CHM.mode==='minus'){CHM.mode='big';store('bc_ch_mode','big');chPaint();}
    SG.last=null;sgRefresh();toast(`${k+1}구절을 다시 부릅니다 — "${CH_MODES.find(m=>m[0]===CHM.mode)[1]}"`,'good');songRun();};}
// 소리 지킴이(js/soundguard.js)가 화면·탭이 바뀌면 불러 반주 예약(setInterval)까지 끊음
window.CH_stopAll=()=>{if(typeof sgStopDemo==='function')sgStopDemo();if(SG.accStop){SG.accStop();SG.accStop=null;}};
