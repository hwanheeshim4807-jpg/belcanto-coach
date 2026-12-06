/* 벨칸토 코치 — 거장 측정 데이터, 감정 프레이즈, 스타일 프로필, 성악가 라이브러리 */
"use strict";
/* =========================================================
   거장에게 배우기: 퍼블릭 도메인 녹음 8곡을 이 분석기로 잰 결과
   (측정: 2026-11-26, 0.02초 단위. 나팔 녹음이라 H1−H2는 신뢰 낮음)
   ========================================================= */
const WM='https://upload.wikimedia.org/wikipedia/commons/';
const MASTERS=[
  {id:'ombra',who:'엔리코 카루소',vt:'테너',work:'헨델 «옴브라 마이 푸» (세르세)',emo:'고요한 기도 · 레가토',url:WM+'2/29/Enrico_Caruso%2C_George_Frideric_Handel%2C_Ombra_mai_fu_%28Serse%29.ogg',page:'File:Enrico_Caruso,_George_Frideric_Handel,_Ombra_mai_fu_(Serse).ogg',
    m:{vibR:6.54,vibE:47,vibOn:80,scoop:14,glide:290,legato:0.89,corr:0.51,ring:-14.0,dyn:16.7,shapes:'메사 2 · 크레셴도 3 · 디크레셴도 4 · 평평 14'},
    clips:[{t:172.5,d:3.4,note:'C4',what:'C4를 3.4초 끌며 −20→−17 dB로 서서히 키웁니다. 비브라토 주기가 거의 흔들리지 않습니다(변동 7%).'},{t:23.3,d:2.2,note:'G#3',what:'첫 긴 음. 소리 시작과 거의 동시에 비브라토가 들어옵니다.'}]},
  {id:'recondita',who:'엔리코 카루소',vt:'테너',work:'푸치니 «토스카» 중 «오묘한 조화»',emo:'사랑 · 열정',url:WM+'1/13/Enrico_Caruso%2C_Recondita_armonia_%28Tosca%29_unrestored.ogg',page:'File:Enrico_Caruso,_Recondita_armonia_(Tosca)_unrestored.ogg',
    m:{vibR:6.67,vibE:53,vibOn:70,scoop:28,glide:null,legato:0.89,corr:0.67,ring:-8.8,dyn:16.1,shapes:'크레셴도 2 · 디크레셴도 4 · 평평 5'},
    clips:[{t:127.4,d:2.5,note:'G#4',what:'절정의 G#4. 8곡 중 울림대가 가장 강합니다(−8.8 dB). 높을수록 커지는 성향도 가장 뚜렷합니다(상관 0.67).'},{t:27.6,d:1.9,note:'E4',what:'중간 음역의 노래하는 레가토. 음 사이를 끊지 않습니다.'}]},
  {id:'soave',who:'카루소 & 넬리 멜바',vt:'테너 · 소프라노',work:'푸치니 «라 보엠» 중 «오, 사랑스러운 아가씨»',emo:'사랑 · 이중창',url:WM+'6/69/Enrico_Caruso_-_Nellie_Melba_-_La_boh%C3%A8me_-_O_soave_fanciulla_%28restored%29.ogg',page:'File:Enrico_Caruso_-_Nellie_Melba_-_La_bohème_-_O_soave_fanciulla_(restored).ogg',
    m:{vibR:6.27,vibE:33,vibOn:80,scoop:11,glide:60,legato:0.94,corr:0.36,ring:-16.9,dyn:19.8,shapes:'크레셴도 6 · 디크레셴도 2 · 평평 5'},
    clips:[{t:76.6,d:3.9,note:'D4',what:'3.9초 동안 −25→−22 dB로 부풀어 오르는 사랑의 긴 음. 레가토가 8곡 중 가장 높습니다(94%).'},{t:183.4,d:2.6,note:'C6',what:'마지막 하이 C. 멜바가 2.6초 동안 흔들림 없이 띄웁니다.'}]},
  {id:'ernani',who:'표도르 샬리아핀',vt:'베이스',work:'베르디 «에르나니» 중 «불행한 자여!» (1910)',emo:'비탄 · 분노',url:WM+'0/0b/Chaliapine_-_Verdi_-_Ernani_-_Infelice%21..e_tuo_credevi_%281910%29.ogg',page:'File:Chaliapine_-_Verdi_-_Ernani_-_Infelice!..e_tuo_credevi_(1910).ogg',
    m:{vibR:6.52,vibE:41,vibOn:60,scoop:24,glide:null,legato:0.83,corr:0.46,ring:-10.9,dyn:15.5,shapes:'평평 8'},
    clips:[{t:109.7,d:3.7,note:'D#4',what:'베이스의 높은 D#4를 3.7초, −17→−15→−16 dB로 부풀렸다 놓는 메사 디 보체. 비브라토가 60 ms 만에 들어옵니다.'}]},
  {id:'chefaro',who:'에르네스티네 슈만하인크',vt:'콘트랄토',work:'글루크 «에우리디체 없이 어찌 살리» (독일어, 1907)',emo:'비탄 · 그리움',url:WM+'2/2f/Gluck_-_Schumann_-_Heink_-_Che_faro_senza_Euridice_%28In_German%29_%281907%29.ogg',page:'File:Gluck_-_Schumann_-_Heink_-_Che_faro_senza_Euridice_(In_German)_(1907).ogg',
    m:{vibR:7.5,vibE:37,vibOn:100,scoop:34,glide:null,legato:0.85,corr:0.48,ring:-25.1,dyn:22.7,shapes:'메사 4 · 크레셴도 8 · 디크레셴도 2 · 평평 3'},
    clips:[{t:222.7,d:1.6,note:'F5',what:'F5에서 −21→−17→−19 dB 메사 디 보체. 긴 음 17개 중 12개를 크레셴도나 메사로 모양을 줍니다.'},{t:149.3,d:2.0,note:'C5',what:'−35→−29 dB로 크게 부풀리는 탄식. 다이내믹 폭이 8곡 중 가장 넓습니다(22.7 dB).'}]},
  {id:'danza',who:'엔리코 카루소',vt:'테너',work:'로시니 «라 단차»',emo:'기쁨 · 춤',url:WM+'2/2d/Caruso-Rossini-LaDanza.ogg',page:'File:Caruso-Rossini-LaDanza.ogg',
    m:{vibR:null,vibE:null,vibOn:null,scoop:0,glide:null,legato:0.65,corr:0.2,ring:-12.5,dyn:17.4,shapes:'긴 음 거의 없음'},
    clips:[{t:8,d:12,note:'',what:'빠른 타란텔라. 음을 짧게 튕기고(레가토 65%), 비브라토를 걸 시간 없이 리듬으로 흥을 냅니다.'}]},
  {id:'flea',who:'표도르 샬리아핀',vt:'베이스',work:'무소륵스키 «벼룩의 노래»',emo:'풍자 · 익살',url:WM+'1/1f/Feodor_Chaliapin_-_Song_of_the_Flea_-_Victor_14901B.ogg',page:'File:Feodor_Chaliapin_-_Song_of_the_Flea_-_Victor_14901B.ogg',
    m:{vibR:5.59,vibE:36,vibOn:80,scoop:43,glide:null,legato:0.73,corr:0.23,ring:-22.5,dyn:19.7,shapes:'긴 음 거의 없음'},
    clips:[{t:10,d:15,note:'',what:'음을 아래에서 끌어올리는 스쿠프가 43% — 8곡 중 가장 많습니다. 웃음과 비꼼을 소리의 굴곡으로 연기합니다.'}]},
  {id:'volga',who:'표도르 샬리아핀',vt:'베이스',work:'러시아 민요 «볼가강의 뱃노래»',emo:'어둡고 묵직한 노동가',url:WM+'e/ee/Feodor_Chaliapin_-_Song_of_the_Volga_Boatmen_-_Victor_14901A.ogg',page:'File:Feodor_Chaliapin_-_Song_of_the_Volga_Boatmen_-_Victor_14901A.ogg',
    m:{vibR:5.61,vibE:31,vibOn:140,scoop:6,glide:null,legato:0.73,corr:0.17,ring:-19.3,dyn:15.8,shapes:'크레셴도 3 · 평평 2'},
    clips:[{t:5,d:15,note:'',what:'멀리서 다가오듯 점점 커지는 크레셴도. 비브라토를 늦게(140 ms) 걸어 소리를 곧고 무겁게 둡니다.'}]}
];
const HABITS=[
  ['비브라토는 소리와 거의 동시에, 그리고 아주 규칙적으로','8곡 모두 음 시작 후 60–140 ms 안에 비브라토가 들어왔고, 속도는 5.6–7.5 Hz, 주기 변동은 4–8%에 불과했습니다. 거장의 비브라토는 "나중에 얹는 장식"이 아니라 처음부터 흐르는 호흡의 결과입니다. 폭은 ±30–53 cent로, 오늘날 가수보다 좁고 약간 빠른 그 시대의 특징도 보입니다.'],
  ['높은 음은 저절로 조금 커질 뿐 — 일부러 키우지 않는다','거장 녹음에서 음높이와 음량이 함께 오르는 경향(서정곡·열정곡 상관 +0.46~+0.67)은 있었지만, 이것은 곡의 절정에서 숨과 울림이 함께 커진 결과입니다. 초보가 따라 하면 "올라갈수록 질러 커지는" 버릇이 됩니다. 연습할 때는 아래 음과 같은 크기로 올라가고, 크기를 키우는 것은 곡 해석 단계에서 하세요.'],
  ['서정곡에서는 소리를 끊지 않는다 (레가토)','프레이즈 안에서 소리가 이어진 비율: 사랑·기도·비탄 곡 83–94%, 춤곡·익살·민요 65–73%. 같은 가수(카루소)도 «라 단차» 65% ↔ «옴브라 마이 푸» 89%로 곡의 감정에 따라 완전히 바꿉니다.'],
  ['스쿠프(아래에서 살짝 올려 잡기)는 감정의 도구','음을 아래에서 끌어올리며 시작한 비율: 기도 14% → 열정 28% → 비탄 24–34% → 익살 43%. 습관처럼 모든 음에 쓰면 음정 불안으로 들리지만, 거장들은 감정이 짙은 곳에만 골라 씁니다.'],
  ['긴 음은 평평하게 두지 않는다','1초 넘는 음을 크레셴도·메사 디 보체(여리게→세게→여리게)로 모양을 준 비율이 비탄곡에서 70%(슈만하인크 17개 중 12개). 샬리아핀도 고음 D#4를 3.7초 동안 부풀렸다 놓습니다. 지지가 없으면 불가능한 기술입니다.'],
  ['울림대(싱어즈 포먼트)는 강하다','고음역이 잘리는 나팔 녹음인데도 카루소의 울림대는 −8.8~−14 dB, 샬리아핀 −10.9 dB였습니다(이 앱의 좋은 기준 −15 dB). 반주 없이도 소리가 앞으로 뻗는 이유입니다.']
];
function fmtM(v,d,u=''){return v==null?'–':(+v).toFixed(d)+u;}
function buildMasters(){
  $('clips').innerHTML=MASTERS.map((M,i)=>`<div class="clip" id="clip-${M.id}"><div class="who">${M.who} <span class="muted">· ${M.vt}</span></div><div class="wk">${M.work}</div><span class="tag2">${M.emo}</span>
    ${M.clips.map((c,j)=>`<p>${c.note?`<b>${c.note}</b> · `:''}${c.what}</p><button class="btn sm" data-m="${i}" data-c="${j}">${ICON('play')}${Math.floor(c.t/60)}:${String(Math.floor(c.t%60)).padStart(2,'0')}부터 듣기</button>`).join('')}
    <p class="muted small"><a href="https://commons.wikimedia.org/wiki/${encodeURI(M.page)}" target="_blank" rel="noopener">전곡·출처 (퍼블릭 도메인)</a></p></div>`).join('');
  $('clips').querySelectorAll('button[data-m]').forEach(b=>b.onclick=()=>playClip(+b.dataset.m,+b.dataset.c));
  $('habits').innerHTML=HABITS.map(([t,d])=>`<div class="habit"><b>${t}</b>${d}</div>`).join('');
  $('masterTable').innerHTML='<tr><th>곡</th><th>비브라토</th><th>시작</th><th>스쿠프</th><th>레가토</th><th>높을수록 크게</th><th>다이내믹 폭</th><th>울림대</th><th>긴 음의 모양</th></tr>'+
    MASTERS.map(M=>`<tr><td><b>${M.who}</b><br><span class="muted small">${M.work}</span></td><td>${M.m.vibR?M.m.vibR.toFixed(1)+' Hz ±'+M.m.vibE:'–'}</td><td>${fmtM(M.m.vibOn,0,' ms')}</td><td>${M.m.scoop}%</td><td>${Math.round(M.m.legato*100)}%</td><td>${M.m.corr.toFixed(2)}</td><td>${M.m.dyn.toFixed(1)} dB</td><td>${M.m.ring.toFixed(1)} dB</td><td class="small">${M.m.shapes}</td></tr>`).join('');
  $('emos').innerHTML=Object.entries(EMO).map(([k,E])=>`<div class="emo"><b>${E.name}</b><p>${E.ref}</p><ul>${E.how.map(h=>`<li>${h}</li>`).join('')}</ul>
    <div class="row"><button class="btn sm primary" data-e="${k}">${ICON('play')}이 감정으로 부른 예시</button><button class="btn sm" data-real="${E.real}">${ICON('vol')}거장의 실제 소리</button></div></div>`).join('');
  $('emos').querySelectorAll('button[data-e]').forEach(b=>b.onclick=()=>playPhrase(b.dataset.e));
  $('emos').querySelectorAll('button[data-real]').forEach(b=>b.onclick=()=>{const i=MASTERS.findIndex(M=>M.id===b.dataset.real);playClip(i,0);});
}
let clipTimer=null;
function playClip(i,j){const M=MASTERS[i],c=M.clips[j],a=$('mPlayer');clearTimeout(clipTimer);document.querySelectorAll('.clip').forEach(x=>x.classList.remove('playing'));
  $('clip-'+M.id).classList.add('playing');
  const go=()=>{try{a.currentTime=Math.max(0,c.t-1);}catch(e){}a.play().catch(()=>{});clipTimer=setTimeout(()=>{a.pause();$('clip-'+M.id).classList.remove('playing');},(c.d+3)*1000);};
  if(a.dataset.src!==M.url){a.dataset.src=M.url;a.src=M.url;a.addEventListener('loadedmetadata',go,{once:true});a.load();}else go();}

/* 감정 프레이즈: 거장 측정값을 옮긴 합성 노래 */
const EMO={
  legato:{name:'고요한 기도 · 레가토',ref:'참고: 카루소 «옴브라 마이 푸»',real:'ombra',how:['소리를 끊지 않고 음과 음을 잇기 (레가토 89%)','긴 음은 메사 디 보체로 부풀렸다 놓기','스쿠프는 아껴서(14%), 비브라토는 고르게'],
    notes:[[0,1.1],[4,0.8],[7,1.4],[9,0.7],[7,0.7],[5,0.8],[4,0.8],[2,0.9],[0,2.4]],gap:0,glide:0.16,scoopP:0.14,dyn:{base:-5,pitch:2.5,messa:4},vib:1,pmod:{vibR:6.2,vibE:47}},
  passion:{name:'사랑 · 열정',ref:'참고: 카루소 «오묘한 조화»',real:'recondita',how:['높은 음으로 갈수록 크게 (음높이–음량 상관 0.67)','절정 음에서 울림을 가장 밝게','감정이 짙은 음은 아래서 올려 잡기(28%)'],
    notes:[[0,0.55],[2,0.5],[4,0.55],[7,0.9],[9,0.55],[12,2.6],[11,0.5],[9,0.6],[7,1.6]],gap:0,glide:0.12,scoopP:0.3,dyn:{base:-3,pitch:7,messa:2,climax:true},vib:1.1,pmod:{vibR:6.6,vibE:55,cq:0.32}},
  lament:{name:'비탄 · 그리움',ref:'참고: 슈만하인크 «에우리디체 없이», 샬리아핀 «에르나니»',real:'chefaro',how:['긴 음을 크레셴도·메사로 (비탄곡 긴 음의 70%)','흐느끼듯 아래서 끌어올리기(24–34%)','다이내믹을 넓게 (22.7 dB), 소리는 조금 어둡게'],
    notes:[[7,1.0],[5,0.6],[3,0.8],[2,1.3],[0,0.6],[-1,0.9],[0,2.8]],gap:0,glide:0.2,scoopP:0.35,dyn:{base:-6,pitch:3,messa:6},vib:0.95,pmod:{vibR:6.0,vibE:45,lar:0.96,tilt:3600,asp:0.02}},
  playful:{name:'기쁨 · 익살',ref:'참고: 카루소 «라 단차», 샬리아핀 «벼룩의 노래»',real:'danza',how:['음을 짧게 튕기기 (레가토 65–73%)','첫 박에 악센트, 리듬으로 흥 내기','짧은 음에는 비브라토를 거의 걸지 않기'],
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
    ring:medOf(vf,'ring'),shapes:longN?`메사 ${shp.messa} · 크레셴도 ${shp.cresc} · 디크레셴도 ${shp.decresc} · 평평 ${shp.flat}`:'긴 음 거의 없음',
    range:`${noteName(pct(sm,0.05))}–${noteName(pct(sm,0.95))}`,sec:+(vf.length*hop).toFixed(0)};}

/* =========================================================
   성악가 라이브러리: 탭 소리·마이크·파일로 재고 저장
   ========================================================= */
const LIB={items:load('bc_lib',[]),cap:null};
function libSave(prof,src){const name=$('libName').value.trim()||'이름 없음';if(!prof){$('libStat').textContent='노래 소리가 충분히 잡히지 않았습니다 (반주가 크거나 너무 짧음). 30초 이상, 노래가 또렷한 부분으로 다시 해 주세요.';return;}
  LIB.items.unshift({name,song:$('libSong').value.trim(),src,date:new Date().toLocaleDateString('ko-KR'),p:r2(prof)});LIB.items=LIB.items.slice(0,60);store('bc_lib',LIB.items);
  $('libStat').textContent=`저장했습니다: ${name} (노래 ${prof.sec}초 분석)`;renderLib();markFresh();}
function libBegin(stream,isMic,label){const c=ensureCtx(),A=new Analyzer(c.sampleRate),an=c.createAnalyser();an.fftSize=A.N;an.smoothingTimeConstant=0;
  c.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(an);const buf=new Float32Array(A.N),fr=[],t0=performance.now()/1000;
  LIB.cap={stream,isMic,fr,label,timer:setInterval(()=>{an.getFloatTimeDomainData(buf);const f=A.frame(buf);f.t=performance.now()/1000;fr.push(f);
    if(fr.length%10===0){const vs=fr.filter(x=>x.voiced).length*0.02;$('libStat').textContent=`${label} 듣는 중 ${(f.t-t0).toFixed(0)}초 · 노래 소리 ${vs.toFixed(0)}초${f.voiced?' · '+noteName(hzToMidi(f.f0)):''}`;}
    if(f.t-t0>600)libEnd();},20)};
  stream.getAudioTracks().forEach(tr=>tr.addEventListener('ended',()=>libEnd()));
  $('libStop').disabled=false;$('libTab').disabled=true;$('libMic').disabled=true;}
function libEnd(){const C=LIB.cap;if(!C)return;LIB.cap=null;clearInterval(C.timer);if(!C.isMic)C.stream.getTracks().forEach(t=>t.stop());
  $('libStop').disabled=true;$('libTab').disabled=false;$('libMic').disabled=false;libSave(styleProfile(C.fr,0.02),C.label);}
$('libTab').onclick=async()=>{if(!navigator.mediaDevices.getDisplayMedia){alert('이 기기에서는 탭 소리 듣기를 쓸 수 없습니다. PC의 크롬이나 엣지에서 사용하거나, "마이크로 듣기"를 쓰세요.');return;}
  try{const st=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},systemAudio:'include',selfBrowserSurface:'exclude'});
    if(!st.getAudioTracks().length){st.getTracks().forEach(t=>t.stop());alert('소리가 공유되지 않았습니다. 탭을 고를 때 아래의 "탭 오디오도 공유"를 켜 주세요.');return;}
    st.getVideoTracks().forEach(t=>t.stop());libBegin(st,false,'탭 소리');}catch(e){$('libStat').textContent='탭 선택이 취소되었습니다.';}};
$('libMic').onclick=async()=>{if(!await ensureMic())return;libBegin(S.stream,true,'마이크');};
$('libStop').onclick=libEnd;
$('libFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('libStat').textContent='불러오는 중…';
  try{const c=ensureCtx(),b=await c.decodeAudioData(await f.arrayBuffer()),n=b.length,m=new Float32Array(n);
    for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)m[i]+=d[i]/b.numberOfChannels;}
    let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(m[i]));if(pk)for(let i=0;i<n;i++)m[i]*=0.5/pk;
    const fr=await analyzeBuffer(m,b.sampleRate,p=>$('libStat').textContent=`분석 중 ${(p*100).toFixed(0)}%`);
    if(!$('libSong').value)$('libSong').value=f.name;libSave(styleProfile(fr,0.02),'파일');}catch(err){$('libStat').textContent='이 파일은 읽을 수 없습니다.';}
  e.target.value='';};
function renderLib(){const rows=[...LIB.items.map((x,i)=>({lab:`<b>${escH(x.name)}</b><br><span class="muted small">${escH(x.song||'')} · ${x.src} · ${x.date}</span> <button class="btn small" data-del="${i}" style="padding:2px 8px">삭제</button>`,p:x.p})),
    ...MASTERS.slice(0,5).map(M=>({lab:`<b>${M.who}</b><br><span class="muted small">${M.work} · 측정 기준</span>`,p:M.m}))];
  if(S.last)rows.unshift({lab:'<b>나 (마지막 레슨 한 음)</b>',p:{vibR:S.last.vibRate,vibE:S.last.vibExt,ring:S.last.ring}});
  const cell=(v,d,u='')=>v==null?'–':(+v).toFixed(d)+u;
  $('libTable').innerHTML='<tr><th>성악가</th><th>비브라토</th><th>시작</th><th>스쿠프</th><th>포르타멘토</th><th>레가토</th><th>높을수록 크게</th><th>다이내믹</th><th>울림대</th><th>긴 음 모양</th></tr>'+
    rows.map(r=>`<tr><td>${r.lab}</td><td>${r.p.vibR?cell(r.p.vibR,1,' Hz')+' ±'+cell(r.p.vibE,0):'–'}</td><td>${cell(r.p.vibOn,0,' ms')}</td><td>${cell(r.p.scoop,0,'%')}</td><td>${cell(r.p.glide,0,' ms')}</td><td>${r.p.legato!=null?Math.round(r.p.legato*100)+'%':'–'}</td><td>${cell(r.p.corr,2)}</td><td>${cell(r.p.dyn,1,' dB')}</td><td>${cell(r.p.ring,1,' dB')}</td><td class="small">${r.p.shapes||'–'}</td></tr>`).join('');
  $('libTable').querySelectorAll('button[data-del]').forEach(b=>b.onclick=()=>{LIB.items.splice(+b.dataset.del,1);store('bc_lib',LIB.items);renderLib();});}
const escH=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

