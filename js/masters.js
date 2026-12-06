/* 벨칸토 코치 — 거장 측정 데이터, 감정 프레이즈, 스타일 프로필, 성악가 라이브러리 */
"use strict";
/* =========================================================
   거장에게 배우기: 퍼블릭 도메인 녹음 8곡을 이 분석기로 잰 결과
   (측정: 2026-11-26, 0.02초 단위. 나팔 녹음이라 H1−H2는 신뢰 낮음)
   ========================================================= */
const WM='https://upload.wikimedia.org/wikipedia/commons/';
const MASTERS=[
  {id:'ombra',who:'엔리코 카루소',vt:'테너',work:'헨델 «옴브라 마이 푸» (세르세)',emo:'고요한 기도 · 음 잇기',url:WM+'2/29/Enrico_Caruso%2C_George_Frideric_Handel%2C_Ombra_mai_fu_%28Serse%29.ogg',page:'File:Enrico_Caruso,_George_Frideric_Handel,_Ombra_mai_fu_(Serse).ogg',
    m:{vibR:6.54,vibE:47,vibOn:80,scoop:14,glide:290,legato:0.89,corr:0.51,ring:-14.0,dyn:16.7,shapes:'키웠다 줄이기 2 · 점점 크게 3 · 점점 작게 4 · 평평 14'},
    clips:[{t:172.5,d:3.4,note:'도 (C4)',what:'한 음을 3.4초 끌면서 천천히 키워요. 떨림의 빠르기가 거의 흔들리지 않아요.'},{t:23.3,d:2.2,note:'솔# (G#3)',what:'첫 긴 음이에요. 소리가 시작되자마자 떨림이 함께 들어와요.'}]},
  {id:'recondita',who:'엔리코 카루소',vt:'테너',work:'푸치니 «토스카» 중 «오묘한 조화»',emo:'사랑 · 열정',url:WM+'1/13/Enrico_Caruso%2C_Recondita_armonia_%28Tosca%29_unrestored.ogg',page:'File:Enrico_Caruso,_Recondita_armonia_(Tosca)_unrestored.ogg',
    m:{vibR:6.67,vibE:53,vibOn:70,scoop:28,glide:null,legato:0.89,corr:0.67,ring:-8.8,dyn:16.1,shapes:'점점 크게 2 · 점점 작게 4 · 평평 5'},
    clips:[{t:127.4,d:2.5,note:'솔# (G#4)',what:'노래가 가장 높이 오르는 대목이에요. 여덟 곡 가운데 울림이 가장 세요. 높아질수록 소리가 커지는 모습도 가장 뚜렷해요.'},{t:27.6,d:1.9,note:'미 (E4)',what:'가운데 높이에서 노래하듯 음을 이어요. 음과 음 사이를 끊지 않아요.'}]},
  {id:'soave',who:'카루소 & 넬리 멜바',vt:'테너 · 소프라노',work:'푸치니 «라 보엠» 중 «오, 사랑스러운 아가씨»',emo:'사랑 · 이중창',url:WM+'6/69/Enrico_Caruso_-_Nellie_Melba_-_La_boh%C3%A8me_-_O_soave_fanciulla_%28restored%29.ogg',page:'File:Enrico_Caruso_-_Nellie_Melba_-_La_bohème_-_O_soave_fanciulla_(restored).ogg',
    m:{vibR:6.27,vibE:33,vibOn:80,scoop:11,glide:60,legato:0.94,corr:0.36,ring:-16.9,dyn:19.8,shapes:'점점 크게 6 · 점점 작게 2 · 평평 5'},
    clips:[{t:76.6,d:3.9,note:'레 (D4)',what:'3.9초 동안 부풀어 오르는 사랑의 긴 음이에요. 여덟 곡 가운데 음을 가장 잘 이었어요.'},{t:183.4,d:2.6,note:'높은 도 (C6)',what:'마지막 높은 도예요. 멜바가 2.6초 동안 흔들림 없이 띄워요.'}]},
  {id:'ernani',who:'표도르 샬리아핀',vt:'베이스',work:'베르디 «에르나니» 중 «불행한 자여!» (1910)',emo:'깊은 슬픔 · 분노',url:WM+'0/0b/Chaliapine_-_Verdi_-_Ernani_-_Infelice%21..e_tuo_credevi_%281910%29.ogg',page:'File:Chaliapine_-_Verdi_-_Ernani_-_Infelice!..e_tuo_credevi_(1910).ogg',
    m:{vibR:6.52,vibE:41,vibOn:60,scoop:24,glide:null,legato:0.83,corr:0.46,ring:-10.9,dyn:15.5,shapes:'평평 8'},
    clips:[{t:109.7,d:3.7,note:'레# (D#4)',what:'베이스에게는 높은 음을 3.7초 동안 부풀렸다가 놓아요. 소리가 나자마자 떨림이 들어와요.'}]},
  {id:'chefaro',who:'에르네스티네 슈만하인크',vt:'콘트랄토 (가장 낮은 여성 목소리)',work:'글루크 «에우리디체 없이 어찌 살리» (독일어, 1907)',emo:'깊은 슬픔 · 그리움',url:WM+'2/2f/Gluck_-_Schumann_-_Heink_-_Che_faro_senza_Euridice_%28In_German%29_%281907%29.ogg',page:'File:Gluck_-_Schumann_-_Heink_-_Che_faro_senza_Euridice_(In_German)_(1907).ogg',
    m:{vibR:7.5,vibE:37,vibOn:100,scoop:34,glide:null,legato:0.85,corr:0.48,ring:-25.1,dyn:22.7,shapes:'키웠다 줄이기 4 · 점점 크게 8 · 점점 작게 2 · 평평 3'},
    clips:[{t:222.7,d:1.6,note:'파 (F5)',what:'한 음을 키웠다 줄여요. 긴 음 열일곱 개 가운데 열두 개를 점점 크게 하거나 키웠다 줄여서 모양을 만들어요.'},{t:149.3,d:2.0,note:'도 (C5)',what:'크게 부풀리는 탄식이에요. 여덟 곡 가운데 셈여림의 폭이 가장 넓어요.'}]},
  {id:'danza',who:'엔리코 카루소',vt:'테너',work:'로시니 «라 단차»',emo:'기쁨 · 춤',url:WM+'2/2d/Caruso-Rossini-LaDanza.ogg',page:'File:Caruso-Rossini-LaDanza.ogg',
    m:{vibR:null,vibE:null,vibOn:null,scoop:0,glide:null,legato:0.65,corr:0.2,ring:-12.5,dyn:17.4,shapes:'긴 음 거의 없음'},
    clips:[{t:8,d:12,note:'',what:'빠른 춤곡이에요. 음을 짧게 튕기고, 떨림을 넣을 틈도 없이 박자로 흥을 내요.'}]},
  {id:'flea',who:'표도르 샬리아핀',vt:'베이스',work:'무소륵스키 «벼룩의 노래»',emo:'비꼼 · 익살',url:WM+'1/1f/Feodor_Chaliapin_-_Song_of_the_Flea_-_Victor_14901B.ogg',page:'File:Feodor_Chaliapin_-_Song_of_the_Flea_-_Victor_14901B.ogg',
    m:{vibR:5.59,vibE:36,vibOn:80,scoop:43,glide:null,legato:0.73,corr:0.23,ring:-22.5,dyn:19.7,shapes:'긴 음 거의 없음'},
    clips:[{t:10,d:15,note:'',what:'음을 아래에서 끌어올리며 시작한 곳이 여덟 곡 가운데 가장 많아요. 웃음과 비꼼을 소리의 굴곡으로 그려 내요.'}]},
  {id:'volga',who:'표도르 샬리아핀',vt:'베이스',work:'러시아 민요 «볼가강의 뱃노래»',emo:'어둡고 묵직한 일노래',url:WM+'e/ee/Feodor_Chaliapin_-_Song_of_the_Volga_Boatmen_-_Victor_14901A.ogg',page:'File:Feodor_Chaliapin_-_Song_of_the_Volga_Boatmen_-_Victor_14901A.ogg',
    m:{vibR:5.61,vibE:31,vibOn:140,scoop:6,glide:null,legato:0.73,corr:0.17,ring:-19.3,dyn:15.8,shapes:'점점 크게 3 · 평평 2'},
    clips:[{t:5,d:15,note:'',what:'멀리서 다가오듯 점점 커져요. 떨림을 늦게 넣어서 소리를 곧고 묵직하게 두어요.'}]}
];
const HABITS=[
  ['떨림은 소리와 거의 함께, 아주 고르게 시작해요','여덟 곡 모두 음이 시작되고 0.1초쯤 만에 떨림이 들어왔어요. 빠르기는 1초에 다섯 번 반에서 일곱 번 반 사이였고, 아주 고르게 이어졌어요. 거장의 떨림은 나중에 얹는 꾸밈이 아니라, 처음부터 흐르는 숨에서 저절로 나오는 거예요. 폭은 반음의 3분의 1에서 절반쯤이에요. 요즘 가수보다 좁고 조금 빠른데, 그 시대의 특징이에요. <span class="ln-h">1900년대 초의 방식</span> 그때는 빠르고 좁은 떨림이 보통이었어요. 그 뒤 백 년 동안 떨림은 점점 느리고 넓어졌어요(페란테, 2011년 연구). 그러니 요즘 기준으로 점수를 깎지 않아요. 옛 녹음은 폭이 조금 크게 잡힐 수 있어요.'],
  ['높은 음은 저절로 조금 커질 뿐이에요. 일부러 키우지 않아요','거장의 녹음에서도 음이 높아지면 소리가 함께 커지는 흐름은 있었어요. 하지만 그것은 노래가 가장 높이 오르는 대목에서 숨과 울림이 함께 커진 결과예요. 처음 배우는 사람이 따라 하면 "올라갈수록 질러서 커지는" 버릇이 돼요. 연습할 때는 아래 음과 같은 크기로 올라가세요. 크기를 키우는 일은 노래에 감정을 입히는 단계에서 하세요.'],
  ['잔잔한 노래에서는 소리를 끊지 않아요 (음 잇기)','한 구절 안에서 소리가 이어진 정도를 쟀어요. 사랑, 기도, 슬픔의 노래는 83–94%였고, 춤곡과 익살스러운 노래, 민요는 65–73%였어요. 같은 가수 카루소도 «라 단차»에서는 65%, «옴브라 마이 푸»에서는 89%로, 노래의 감정에 따라 완전히 바꿔 불러요.'],
  ['아래에서 끌어올리기는 감정을 싣는 도구예요','음을 아래에서 끌어올리며 시작한 정도는 노래마다 달랐어요. 기도의 노래는 14%, 열정의 노래는 28%, 슬픔의 노래는 24–34%, 익살스러운 노래는 43%였어요. 버릇처럼 모든 음에 쓰면 음정이 흔들리는 것처럼 들려요. 거장들은 감정이 짙은 곳에만 골라 써요.'],
  ['긴 음은 평평하게 두지 않아요','1초가 넘는 음을 점점 크게 하거나, 여리게 시작해 세게 키웠다가 다시 여리게 줄인 정도가 슬픔의 노래에서는 70%였어요. 슈만하인크는 긴 음 열일곱 개 가운데 열두 개를 그렇게 불렀어요. 샬리아핀도 높은 음을 3.7초 동안 부풀렸다가 놓아요. 숨 받침이 없으면 할 수 없는 기술이에요.'],
  ['멀리 가는 울림은 이 녹음들로는 잴 수 없어요','1925년보다 앞선 나팔 녹음에는 높은 소리가 거의 담기지 않아요. 그래서 울림 점수를 낼 수도, 견줄 수도 없어요(아래 표에서 "잴 수 없음"). 연구에 따르면 훈련된 남성 목소리와 낮은 여성 목소리는 높은 쪽 소리에 힘을 모아서 오케스트라 너머로 소리를 보내요(순드베리, 1974년과 1987년 연구). 이 화면은 그 대신 옛 녹음에서도 믿을 수 있는 떨림, 음 잇기, 셈여림을 봐요.']
];
function fmtM(v,d,u=''){return v==null?'–':(+v).toFixed(d)+u;}
/* 표에 쓰는 쉬운 단위: 천분의 1초 → 초, 높을수록 커지는 정도 → 말, 긴 음 모양의 옛 낱말 → 쉬운 말 */
const secKo=v=>v==null?'–':(v/1000).toFixed(2)+'초';
const corrKo=v=>v==null?'–':v>=0.45?'뚜렷해요':v>=0.3?'조금 있어요':'거의 없어요';
const vibKo=(r,e)=>r?`1초에 ${(+r).toFixed(1)}번${e!=null?` · 폭 ${Math.round(e)}센트`:''}`:'–';
const shapeKo=s=>String(s||'–').replace(/메사/g,'키웠다 줄이기').replace(/디크레셴도/g,'점점 작게').replace(/크레셴도/g,'점점 크게');
const TBL_NOTE='떨림의 폭은 센트로 적었어요. 센트는 반음을 100칸으로 나눈 눈금이에요. "크기 차이"는 가장 여린 소리와 가장 큰 소리가 얼마나 다른지를 나타내고, 숫자가 클수록 차이가 커요.';
const tblCap=t=>`<caption class="small muted" style="caption-side:bottom;text-align:left;padding-top:8px">${t}</caption>`;
function buildMasters(){
  $('clips').innerHTML=MASTERS.map((M,i)=>`<div class="clip" id="clip-${M.id}"><div class="who">${M.who} <span class="muted">· ${M.vt}</span></div><div class="wk">${M.work}</div><span class="tag2">${M.emo}</span>
    ${M.clips.map((c,j)=>`<p>${c.note?`<b>${c.note}</b> · `:''}${c.what}</p><button class="btn sm" data-m="${i}" data-c="${j}" aria-pressed="false">${ICON('play')}${Math.floor(c.t/60)}:${String(Math.floor(c.t%60)).padStart(2,'0')}부터 듣기</button>`).join('')}
    <p class="muted small"><a href="https://commons.wikimedia.org/wiki/${encodeURI(M.page)}" target="_blank" rel="noopener">노래 전체와 나온 곳 (저작권이 끝난 녹음)</a></p></div>`).join('');
  $('clips').querySelectorAll('button[data-m]').forEach(b=>b.onclick=()=>playClip(+b.dataset.m,+b.dataset.c,b));
  $('habits').innerHTML=HABITS.map(([t,d])=>`<div class="habit"><b>${t}</b>${d}</div>`).join('');
  $('masterTable').innerHTML=tblCap(TBL_NOTE)+'<tr><th>노래</th><th>떨림 빠르기와 폭</th><th>떨림이 시작되는 때</th><th>아래에서 끌어올린 음</th><th>소리를 이어 부른 정도</th><th>높을수록 커지는 정도</th><th>크기 차이</th><th>멀리 가는 울림</th><th>긴 음의 모양</th></tr>'+
    MASTERS.map(M=>`<tr><td><b>${M.who}</b><br><span class="muted small">${M.work}</span></td><td>${vibKo(M.m.vibR,M.m.vibE)}</td><td>${M.m.vibOn==null?'–':secKo(M.m.vibOn)+' 뒤'}</td><td>${M.m.scoop}%</td><td>${Math.round(M.m.legato*100)}%</td><td>${corrKo(M.m.corr)}</td><td>${M.m.dyn.toFixed(1)}</td><td class="small muted">잴 수 없음<br>(옛 녹음)</td><td class="small">${shapeKo(M.m.shapes)}</td></tr>`).join('');
  $('emos').innerHTML=Object.entries(EMO).map(([k,E])=>`<div class="emo"><b>${E.name}</b><p>${E.ref}</p><ul>${E.how.map(h=>`<li>${h}</li>`).join('')}</ul>
    <div class="row"><button class="btn sm primary" data-e="${k}">${ICON('play')}이 감정으로 부른 예시</button><button class="btn sm" data-real="${E.real}" aria-pressed="false">${ICON('vol')}거장의 실제 소리</button></div></div>`).join('');
  $('emos').querySelectorAll('button[data-e]').forEach(b=>b.onclick=()=>playPhrase(b.dataset.e));
  $('emos').querySelectorAll('button[data-real]').forEach(b=>b.onclick=()=>{const i=MASTERS.findIndex(M=>M.id===b.dataset.real);playClip(i,0,b);});
}
/* 재생 중 표시: 재생을 시작한 단추에 aria-pressed="true" 와 class "playing" 을 붙이고(그 곡 카드에도 "playing"),
   멈추거나 끝나거나 다른 것을 틀면 뗀다. clipWait 는 새 소리를 불러오는 동안 앞 소리의 pause 가 새 표시를 지우지 않게 막는다. */
let clipTimer=null,clipBtn=null,clipCard=null,clipSeq=0,clipWait=false;
function clipMark(on){document.querySelectorAll('#clips button[data-m],#emos button[data-real]').forEach(x=>{const p=!!on&&x===clipBtn;x.classList.toggle('playing',p);x.setAttribute('aria-pressed',p?'true':'false');});
  document.querySelectorAll('.clip').forEach(x=>x.classList.toggle('playing',!!on&&x===clipCard));}
function playClip(i,j,btn){const M=MASTERS[i],c=M.clips[j],a=$('mPlayer'),my=++clipSeq;clearTimeout(clipTimer);
  clipBtn=btn||$('clips').querySelector(`button[data-m="${i}"][data-c="${j}"]`);clipCard=$('clip-'+M.id);clipWait=true;clipMark(true);
  const go=()=>{if(my!==clipSeq)return;try{a.currentTime=Math.max(0,c.t-1);}catch(e){}
    const ok=()=>{if(my===clipSeq){clipWait=false;clipMark(true);}},no=()=>{if(my===clipSeq){clipWait=false;clipMark(false);}};
    const p=a.play();if(p&&p.then)p.then(ok,no);else ok();
    clipTimer=setTimeout(()=>a.pause(),(c.d+3)*1000);};
  if(a.dataset.src!==M.url){a.dataset.src=M.url;a.src=M.url;a.addEventListener('loadedmetadata',go,{once:true});a.load();}else go();}
/* 화면을 떠나거나 다른 소리를 틀면(소리 지킴이가 모두 끊을 때) 아직 불러오는 중인 소리도 차례표에서 빼서, 늦게 도착해도 틀지 않는다 */
if(window.SoundGuard)SoundGuard.register(()=>{clipSeq++;clearTimeout(clipTimer);clipWait=false;clipMark(false);});
(a=>{if(!a)return;
  a.addEventListener('play',()=>{if(clipBtn)clipMark(true);});
  a.addEventListener('pause',()=>{if(!clipWait)clipMark(false);});
  a.addEventListener('ended',()=>{clipWait=false;clipMark(false);});
  a.addEventListener('error',()=>{clipWait=false;clipMark(false);});})($('mPlayer'));

/* 감정 프레이즈: 거장 측정값을 옮긴 합성 노래 */
const EMO={
  legato:{name:'고요한 기도 · 음 잇기',ref:'참고: 카루소 «옴브라 마이 푸»',real:'ombra',how:['소리를 끊지 않고 음과 음을 이어요','긴 음은 부풀렸다가 놓아요','아래에서 끌어올리기는 아끼고, 떨림은 고르게 해요'],
    notes:[[0,1.1],[4,0.8],[7,1.4],[9,0.7],[7,0.7],[5,0.8],[4,0.8],[2,0.9],[0,2.4]],gap:0,glide:0.16,scoopP:0.14,dyn:{base:-5,pitch:2.5,messa:4},vib:1,pmod:{vibR:6.2,vibE:47}},
  passion:{name:'사랑 · 열정',ref:'참고: 카루소 «오묘한 조화»',real:'recondita',how:['높은 음으로 갈수록 크게 불러요','가장 높이 오르는 음에서 울림을 가장 밝게 해요','감정이 짙은 음은 아래에서 끌어올려 잡아요'],
    notes:[[0,0.55],[2,0.5],[4,0.55],[7,0.9],[9,0.55],[12,2.6],[11,0.5],[9,0.6],[7,1.6]],gap:0,glide:0.12,scoopP:0.3,dyn:{base:-3,pitch:7,messa:2,climax:true},vib:1.1,pmod:{vibR:6.6,vibE:55,cq:0.32}},
  lament:{name:'깊은 슬픔 · 그리움',ref:'참고: 슈만하인크 «에우리디체 없이», 샬리아핀 «에르나니»',real:'chefaro',how:['긴 음을 점점 크게 하거나 키웠다 줄여요','흐느끼듯 아래에서 끌어올려요','셈여림을 넓게, 소리는 조금 어둡게 해요'],
    notes:[[7,1.0],[5,0.6],[3,0.8],[2,1.3],[0,0.6],[-1,0.9],[0,2.8]],gap:0,glide:0.2,scoopP:0.35,dyn:{base:-6,pitch:3,messa:6},vib:0.95,pmod:{vibR:6.0,vibE:45,lar:0.96,tilt:3600,asp:0.02}},
  playful:{name:'기쁨 · 익살',ref:'참고: 카루소 «라 단차», 샬리아핀 «벼룩의 노래»',real:'danza',how:['음을 짧게 튕겨요','첫 박을 세게 짚고 박자로 흥을 내요','짧은 음에는 떨림을 거의 넣지 않아요'],
    notes:[[0,0.24],[4,0.24],[7,0.24],[4,0.24],[0,0.24],[4,0.24],[7,0.24],[12,0.9],[7,0.24],[4,0.24],[0,0.8]],gap:0.1,glide:0.03,scoopP:0.06,dyn:{base:-3,pitch:3,messa:0,accent:true},vib:0.7,pmod:{vibR:6.2,vibE:38}}
};
function phraseContour(E,root,seedN){const segs=[];let t=0.05,sd=seedN||7;const r=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
  E.notes.forEach(([iv,d],i)=>{segs.push({m:root+iv,t0:t,t1:t+d,scoop:i>0?r()<E.scoopP:E.scoopP>0.25});t+=d;});
  const maxM=Math.max(...segs.map(s=>s.m)),total=t+0.25;
  const fn=ts=>{let k=0;while(k<segs.length-1&&ts>=segs[k].t1)k++;const s=segs[k],u=Math.max(0,ts-s.t0),dur=s.t1-s.t0;let midi=s.m;
    const nx=segs[k+1];if(nx&&!E.gap&&ts>s.t1-E.glide){const x=Math.min(1,(ts-(s.t1-E.glide))/E.glide);midi=s.m+(nx.m-s.m)*(0.5-0.5*Math.cos(Math.PI*x));}
    if(s.scoop)midi-=0.6*Math.exp(-u/0.08);
    let db=E.dyn.base+E.dyn.pitch*(s.m-root)/12;if(E.dyn.climax&&s.m===maxM)db+=2;
    if(dur>0.9&&E.dyn.messa)db+=E.dyn.messa*(Math.sin(Math.PI*Math.min(1,u/dur))-0.4);
    if(E.dyn.accent)db+=3*Math.exp(-u/0.05)*(k%4===0?1.3:0.7);
    let g=Math.pow(10,db/20);
    if(E.gap)g*=Math.max(0,Math.min(1,u/0.015,(dur-E.gap-u)/0.02));
    if(k===segs.length-1)g*=Math.max(0,Math.min(1,(dur-u)/0.35));
    const vib=dur<0.35?0.2:(u<0.08?0:Math.min(1,(u-0.08)/0.25));
    return{midi,gain:g,vib:vib*E.vib};};
  return{fn,total};}
function playPhrase(k){const E=EMO[k],o=curOpt(),V=VOICES[o.voice];const top=Math.max(...E.notes.map(n=>n[0])),low=Math.min(...E.notes.map(n=>n[0]));
  const root=Math.max(V.lo+2-low,Math.min(V.def-2,V.hi-2-top));const {fn,total}=phraseContour(E,root,root*13+k.length);
  const c=ensureCtx();buildTone(c,{kind:'good',midi:root,vowel:o.vowel,voice:o.voice,dur:total,contour:fn,pmod:E.pmod,pk:'emo-'+k},c.currentTime+0.05,S.master);}

/* =========================================================
   스타일 프로필 (노래 전체에서 거장 습관 6가지 재기)
   ========================================================= */
function styleProfile(frames,hop){
  const v=frames.map(f=>f.voiced&&f.clarity>0.75?f:null),cents=v.map(f=>f?1200*Math.log2(f.f0/440)+6900:null);
  const notes=[];let cur=null;
  for(let i=0;i<v.length;i++){if(!v[i]){if(cur){notes.push(cur);cur=null;}continue;}
    const a=Math.max(0,i-6),b=Math.min(v.length-1,i+6);let s=0,c=0;for(let k=a;k<=b;k++)if(cents[k]!=null){s+=cents[k];c++;}const tr=s/c;
    if(cur&&Math.abs(tr-cur.tr)>70){notes.push(cur);cur=null;}if(!cur)cur={idx:[],tr};cur.idx.push(i);cur.tr=cur.tr*0.9+tr*0.1;}
  if(cur)notes.push(cur);
  const N=notes.filter(n=>n.idx.length*hop>=0.3).map(n=>{const c=n.idx.map(i=>cents[i]);return{i0:n.idx[0],i1:n.idx[n.idx.length-1],dur:n.idx.length*hop,med:median(c),c,d:n.idx.map(i=>v[i].db)};});
  const vibs=[],onsets=[],shp={messa:0,cresc:0,decresc:0,flat:0};let sc=0,scN=0;
  N.forEach(n=>{if(n.c.length>=3){scN++;if(mean(n.c.slice(0,3))-n.med<-40)sc++;}
    if(n.dur>=0.6){const vb=vibrato(n.c.map(x=>x-n.med),hop);if(vb&&vb.ext>=15&&vb.rate)vibs.push(vb);
      const dt=movAvg(n.c,13);for(let k=3;k<n.c.length;k++){if(Math.abs(n.c[k]-dt[k])>25){onsets.push(k*hop);break;}}}
    if(n.dur>=1){const q=Math.floor(n.d.length/3),a=mean(n.d.slice(0,q)),b=mean(n.d.slice(q,2*q)),c=mean(n.d.slice(2*q));
      if(b>a+1.5&&b>c+1.5)shp.messa++;else if(c>a+2)shp.cresc++;else if(a>c+2)shp.decresc++;else shp.flat++;}});
  const gl=[];for(let k=1;k<N.length;k++){const A=N[k-1],B=N[k];if(B.i0-A.i1>3)continue;const iv=B.med-A.med;if(Math.abs(iv)<200)continue;
    let t0=null,t1=null;for(let i=A.i1-10;i<=B.i0+10;i++){if(cents[i]==null)continue;const x=(cents[i]-A.med)/iv;if(t0==null&&x>0.15)t0=i;if(t0!=null&&x>0.85){t1=i;break;}}if(t0!=null&&t1!=null)gl.push((t1-t0)*hop*1000);}
  const vf=v.filter(Boolean);if(vf.length<50)return null;
  const dbs=vf.map(f=>f.db).sort((a,b)=>a-b),pct=(a,p)=>a[Math.floor(p*(a.length-1))];
  const mids=vf.map(f=>hzToMidi(f.f0)),dd=vf.map(f=>f.db),mm=mean(mids),md=mean(dd);let sxy=0,sxx=0,syy=0;mids.forEach((m,i)=>{sxy+=(m-mm)*(dd[i]-md);sxx+=(m-mm)**2;syy+=(dd[i]-md)**2;});
  let inP=0,vo=0,gap=99;for(const f of frames){if(f.voiced){if(gap<=15)inP+=gap;vo++;inP++;gap=0;}else gap++;}
  const md2=a=>a.length?median(a):null,longN=N.filter(n=>n.dur>=1).length,sm=[...mids].sort((a,b)=>a-b);
  return{vibR:md2(vibs.map(x=>x.rate)),vibE:md2(vibs.map(x=>x.ext)),vibCV:md2(vibs.filter(x=>x.cv!=null).map(x=>x.cv)),vibOn:onsets.length?median(onsets)*1000:null,
    scoop:scN?100*sc/scN:null,glide:md2(gl),legato:inP?vo/inP:null,corr:sxx&&syy?sxy/Math.sqrt(sxx*syy):null,dyn:pct(dbs,0.95)-pct(dbs,0.05),
    ring:medOf(vf,'ring'),shapes:longN?`키웠다 줄이기 ${shp.messa} · 점점 크게 ${shp.cresc} · 점점 작게 ${shp.decresc} · 평평 ${shp.flat}`:'긴 음 거의 없음',
    range:`${noteKo(pct(sm,0.05))}–${noteKo(pct(sm,0.95))}`,sec:+(vf.length*hop).toFixed(0)};}

/* =========================================================
   성악가 라이브러리: 탭 소리·마이크·파일로 재고 저장
   ========================================================= */
const LIB={items:load('bc_lib',[]),cap:null};
function libSave(prof,src){const name=$('libName').value.trim()||'이름 없음';if(!prof){$('libStat').textContent='노래 소리가 충분히 잡히지 않았어요. 반주가 크거나 너무 짧았을 수 있어요. 노래가 또렷하게 들리는 대목으로 30초 넘게 다시 들려주세요.';return;}
  LIB.items.unshift({name,song:$('libSong').value.trim(),src,date:new Date().toLocaleDateString('ko-KR'),p:r2(prof)});LIB.items=LIB.items.slice(0,60);store('bc_lib',LIB.items);
  $('libStat').textContent=`저장했어요: ${name} (노래 ${prof.sec}초를 살펴봤어요)`;renderLib();markFresh();}
function libBegin(stream,isMic,label){const c=ensureCtx(),A=new Analyzer(c.sampleRate),an=c.createAnalyser();an.fftSize=A.N;an.smoothingTimeConstant=0;
  c.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(an);const buf=new Float32Array(A.N),fr=[],t0=performance.now()/1000;
  LIB.cap={stream,isMic,fr,label,timer:setInterval(()=>{an.getFloatTimeDomainData(buf);const f=A.frame(buf);f.t=performance.now()/1000;fr.push(f);
    if(fr.length%10===0){const vs=fr.filter(x=>x.voiced).length*0.02;$('libStat').textContent=`${label} 듣는 중 ${(f.t-t0).toFixed(0)}초 · 노래 소리 ${vs.toFixed(0)}초${f.voiced?' · '+noteKo(hzToMidi(f.f0)):''}`;}
    if(f.t-t0>600)libEnd();},20)};
  stream.getAudioTracks().forEach(tr=>tr.addEventListener('ended',()=>libEnd()));
  $('libStop').disabled=false;$('libTab').disabled=true;$('libMic').disabled=true;}
function libEnd(){const C=LIB.cap;if(!C)return;LIB.cap=null;clearInterval(C.timer);if(!C.isMic)C.stream.getTracks().forEach(t=>t.stop());
  $('libStop').disabled=true;$('libTab').disabled=false;$('libMic').disabled=false;libSave(styleProfile(C.fr,0.02),C.label);}
$('libTab').onclick=async()=>{if(!navigator.mediaDevices.getDisplayMedia){alert('이 기기에서는 탭 소리 듣기를 쓸 수 없어요. 컴퓨터의 크롬이나 엣지에서 쓰거나, "마이크로 듣기"를 눌러 주세요.');return;}
  try{const st=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},systemAudio:'include',selfBrowserSurface:'exclude'});
    if(!st.getAudioTracks().length){st.getTracks().forEach(t=>t.stop());alert('소리가 함께 넘어오지 않았어요. 탭을 고를 때 아래에 있는 "탭 오디오도 공유"를 켜 주세요.');return;}
    st.getVideoTracks().forEach(t=>t.stop());libBegin(st,false,'탭 소리');}catch(e){$('libStat').textContent='탭 고르기를 그만두었어요.';}};
$('libMic').onclick=async()=>{if(!await ensureMic())return;libBegin(S.stream,true,'마이크');};
$('libStop').onclick=libEnd;
$('libFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('libStat').textContent='불러오는 중…';
  try{const c=ensureCtx(),b=await c.decodeAudioData(await f.arrayBuffer()),n=b.length,m=new Float32Array(n);
    for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)m[i]+=d[i]/b.numberOfChannels;}
    let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(m[i]));if(pk)for(let i=0;i<n;i++)m[i]*=0.5/pk;
    const fr=await analyzeBuffer(m,b.sampleRate,p=>$('libStat').textContent=`살펴보는 중 ${(p*100).toFixed(0)}%`);
    if(!$('libSong').value)$('libSong').value=f.name;libSave(styleProfile(fr,0.02),'파일');}catch(err){$('libStat').textContent='이 파일은 읽을 수 없어요.';}
  e.target.value='';};
function renderLib(){const rows=[...LIB.items.map((x,i)=>({lab:`<b>${escH(x.name)}</b><br><span class="muted small">${escH(x.song||'')} · ${x.src} · ${x.date}</span> <button class="btn small" data-del="${i}" style="padding:2px 8px">지우기</button>`,p:x.p})),
    ...MASTERS.slice(0,5).map(M=>({lab:`<b>${M.who}</b><br><span class="muted small">${M.work} · 견주어 볼 기준</span>`,p:M.m}))];
  if(S.last)rows.unshift({lab:'<b>나 (마지막으로 잰 한 음)</b>',p:{vibR:S.last.vibRate,vibE:S.last.vibExt,ring:S.last.ring}});
  const cell=(v,d,u='')=>v==null?'–':(+v).toFixed(d)+u;
  $('libTable').innerHTML=tblCap(TBL_NOTE+' "멀리 가는 울림"은 숫자가 0에 가까울수록 세요.')+'<tr><th>성악가</th><th>떨림 빠르기와 폭</th><th>떨림이 시작되는 때</th><th>아래에서 끌어올린 음</th><th>미끄러지듯 잇는 시간</th><th>소리를 이어 부른 정도</th><th>높을수록 커지는 정도</th><th>크기 차이</th><th>멀리 가는 울림</th><th>긴 음의 모양</th></tr>'+
    rows.map(r=>`<tr><td>${r.lab}</td><td>${vibKo(r.p.vibR,r.p.vibE)}</td><td>${r.p.vibOn==null?'–':secKo(r.p.vibOn)+' 뒤'}</td><td>${cell(r.p.scoop,0,'%')}</td><td>${secKo(r.p.glide)}</td><td>${r.p.legato!=null?Math.round(r.p.legato*100)+'%':'–'}</td><td>${corrKo(r.p.corr)}</td><td>${cell(r.p.dyn,1)}</td><td>${cell(r.p.ring,1)}</td><td class="small">${shapeKo(r.p.shapes)}</td></tr>`).join('');
  $('libTable').querySelectorAll('button[data-del]').forEach(b=>b.onclick=()=>{LIB.items.splice(+b.dataset.del,1);store('bc_lib',LIB.items);renderLib();});}
const escH=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

