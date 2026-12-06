/* 벨칸토 코치 — 발성 루틴, 음역 측정, Claude에게 보낼 맥락 */
"use strict";
/* =========================================================
   발성 루틴
   ========================================================= */
const PATTERNS={
  five:{name:'5음 음계 (도레미파솔파미레도)',notes:[0,2,4,5,7,5,4,2,0],beat:0.5},
  arp:{name:'아르페지오 (도미솔미도)',notes:[0,4,7,4,0],beat:0.6},
  oct:{name:'옥타브 아르페지오 (도미솔도솔미도)',notes:[0,4,7,12,7,4,0],beat:0.55},
  trill:{name:'립트릴·"응" 허밍 5음',notes:[0,2,4,5,7,5,4,2,0],beat:0.5},
  messa:{name:'메사 디 보체 (한 음 6초: 여리게→세게→여리게)',notes:[0],beat:6}
};
const R={running:false,results:[]};
$('rtPat').innerHTML=Object.entries(PATTERNS).map(([k,p])=>`<option value="${k}">${p.name}</option>`).join('');
function fillRoutineNotes(force){const V=VOICES[$('voice').value],lo=$('rtLo'),hi=$('rtHi');if(!force&&lo.dataset.v===$('voice').value)return;lo.dataset.v=$('voice').value;
  lo.innerHTML='';hi.innerHTML='';for(let m=V.lo-2;m<=V.hi-5;m++)[lo,hi].forEach(s=>{const o=document.createElement('option');o.value=m;o.textContent=noteName(m);s.appendChild(o);});
  lo.value=V.lo+2;hi.value=V.def+3;}
function pianoNote(c,midi,t,dur,amp){amp=amp||0.35;const f=midiToHz(midi),g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+0.006);
  g.gain.exponentialRampToValueAtTime(amp*0.34,t+0.25);g.gain.exponentialRampToValueAtTime(0.0008,t+dur+0.6);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(8000,f*6);lp.connect(g);g.connect(S.master);
  [[1,1],[2,0.45],[3,0.2],[4,0.1]].forEach(([h,a])=>{const o=c.createOscillator();o.type=h===1?'triangle':'sine';o.frequency.value=f*h;const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(lp);o.start(t);o.stop(t+dur+0.7);});}
let clickBuf=null;
function clickSound(c,t,acc){if(!clickBuf)clickBuf=noiseBuffer(c,0.03);const s=c.createBufferSource();s.buffer=clickBuf;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=3000;
  const g=c.createGain();g.gain.setValueAtTime(acc?0.5:0.25,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.03);s.connect(hp);hp.connect(g);g.connect(S.master);s.start(t);s.stop(t+0.04);}
async function runRoutine(){if(R.running||!runLock('직접 골라 연습'))return;if(!await ensureMic()){runFree('직접 골라 연습');return;}await ctxReady();
  const P=PATTERNS[$('rtPat').value],tempo=+$('rtTempo').value,lo=+$('rtLo').value,hi=Math.max(lo,+$('rtHi').value);
  const keys=[];for(let m=lo;m<=hi;m++)keys.push(m);if($('rtDir').value==='updown')for(let m=hi-1;m>=lo;m--)keys.push(m);
  R.running=true;R.results=[];$('rtStart').disabled=true;$('rtStop').disabled=false;$('rtResCard').style.display='block';$('rtSummary').style.display='none';
  const n=P.notes.length;$('rtTable').innerHTML='<tr><th>키</th><th>음별 음정 (cent)</th><th>점수</th><th>메모</th></tr>';
  for(const root of keys){if(!R.running)break;
    const c=ensureCtx(),beat=P.beat*tempo,cnt=Math.min(beat,0.7),t=c.currentTime+0.15;
    P.notes.forEach((iv,i)=>pianoNote(c,root+iv,t+i*beat,Math.min(beat*0.95,1.5)));
    const cin=t+n*beat+0.35;clickSound(c,cin,true);clickSound(c,cin+cnt,false);
    const sing=cin+2*cnt;if(n>1)for(let i=0;i<n;i++)clickSound(c,sing+i*beat,i===0);
    const off=ctxOffset(c);const singP=sing+off,endP=singP+n*beat+0.35;
    $('rtStatus').textContent=`${noteName(root)} — 피아노를 들으세요`;
    setTimeout(()=>{if(R.running)$('rtStatus').textContent=`${noteName(root)} — 지금 부르세요! ("${VOWEL_KO[$('rtVowel').value]}")`},Math.max(0,(sing-c.currentTime)*1000));
    const fr=await captureUntil(endP);if(!R.running)break;
    const res=evalPattern(fr,root,P,singP,beat);R.results.push(res);addRoutineRow(res);await sleep(300);}
  const stopped=!R.running;runFree('직접 골라 연습');R.running=false;$('rtStart').disabled=false;$('rtStop').disabled=true;$('rtStatus').textContent=R.results.length?'루틴 끝! 아래 요약을 확인하세요.':'멈췄습니다.';
  if(R.results.length)routineSummary(P,stopped);}
$('rtStart').onclick=runRoutine;$('rtStop').onclick=()=>{R.running=false;S.abort=true;};
function evalPattern(fr,root,P,t0,beat){const n=P.notes.length;
  const notes=P.notes.map((iv,i)=>{const a=t0+i*beat+Math.min(0.12,beat*0.25),b=t0+(i+1)*beat-Math.min(0.05,beat*0.1);
    const fs=fr.filter(f=>f.voiced&&f.t>=a&&f.t<=b);if(fs.length<2)return{iv,c:null};
    let c=median(fs.map(f=>1200*Math.log2(f.f0/midiToHz(root+iv))));while(c>600)c-=1200;while(c<-600)c+=1200; // 옥타브 위·아래로 부른 경우
    return{iv,c};});
  const win=fr.filter(f=>f.voiced&&f.t>=t0&&f.t<=t0+n*beat);
  const vwl=$('rtVowel').value,vc=$('voice').value;
  const hc=win.filter(f=>f.h1h2!=null).map(f=>h1h2Corr(f.h1h2,f.f0,vc,vwl));
  const st={h1h2:hc.length?median(hc):null,ring:medOf(win,'ring'),hnr:medOf(win,'hnr')};calApply(st);
  const got=notes.filter(x=>x.c!=null),hit=got.filter(x=>Math.abs(x.c)<=25).length,near=got.filter(x=>Math.abs(x.c)>25&&Math.abs(x.c)<=50).length;
  let score=Math.round(100*(hit+0.5*near)/n);const flags=[];
  if(got.length<n*0.6)flags.push('소리가 끊기거나 박을 놓침');
  if(st.h1h2!=null&&st.h1h2<-2){flags.push('눌린 소리(목)');score-=10;}
  if(st.h1h2!=null&&st.h1h2>12){flags.push('바람 섞임');score-=8;}
  if(st.ring!=null&&st.ring<-25&&!(VOICES[$('voice').value].female&&midiToHz(root)>600)){flags.push('울림 약함');score-=5;}
  const hiN=got.filter(x=>x.iv>=7),loN=got.filter(x=>x.iv<=2);
  if(hiN.length&&loN.length){const d=mean(hiN.map(x=>x.c))-mean(loN.map(x=>x.c));if(d<-30)flags.push('높은 음에서 처짐');else if(d>30)flags.push('높은 음에서 뜸(밀어 올림)');}
  if(n===1&&win.length>30){const dbs=win.map(f=>f.db),cs=win.map(f=>1200*Math.log2(f.f0/midiToHz(root)));const range=Math.max(...dbs)-Math.min(...dbs),sl=slope(dbs,cs);
    if(range<6)flags.push(`음량 변화 폭이 작음(${range.toFixed(0)} dB) — 크레셴도·디크레셴도를 더 크게`);
    if(sl>1.5)flags.push('커질 때 음이 뜸 — 목으로 밀고 있음');else if(sl<-1.5)flags.push('작아질 때 음이 처짐 — 지지 유지 부족');}
  return{root,notes,score:Math.max(0,Math.min(100,score)),...st,flags};}
const chipCls=c=>c==null?'none':Math.abs(c)<=25?'good':Math.abs(c)<=50?'warn':'bad';
function addRoutineRow(r){const tr=document.createElement('tr');
  tr.innerHTML=`<td><b>${noteName(r.root)}</b></td><td>${r.notes.map(x=>`<span class="chip ${chipCls(x.c)}" title="${noteName(r.root+x.iv)}">${x.c==null?'–':(x.c>0?'+':'')+x.c.toFixed(0)}</span>`).join('')}</td><td><b>${r.score}</b></td><td>${r.flags.join(', ')||'좋음'}</td>`;
  $('rtTable').appendChild(tr);}
function routineSummary(P,stopped){if(!stopped&&window.markLesson)markLesson("routine",{ex:"free"});const rs=R.results,avg=Math.round(mean(rs.map(r=>r.score))),firstWeak=rs.find(r=>r.score<60);
  const cnt={};rs.forEach(r=>r.flags.forEach(f=>{const k=f.split(' — ')[0].replace(/\(.*\)/,'').trim();cnt[k]=(cnt[k]||0)+1;}));
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,3);
  let t=`평균 ${avg}점 (${rs.length}개 키). `;
  t+=firstWeak?`${noteName(firstWeak.root)} 근처부터 정확도가 떨어집니다 — 이 높이가 지금의 과제 구간입니다. `:'모든 키를 안정적으로 소화했습니다. 다음에는 가장 높은 시작 음을 반음~온음 올려 보세요. ';
  if(top.length)t+='자주 나온 문제: '+top.map(([k,v])=>`${k}(${v}회)`).join(', ')+'. ';
  const tips=[];if(cnt['눌린 소리']||cnt['높은 음에서 뜸']||cnt['커질 때 음이 뜸'])tips.push(EX.sovt);
  if(cnt['높은 음에서 처짐']||cnt['바람 섞임']||cnt['작아질 때 음이 처짐'])tips.push(EX.breath);if(cnt['울림 약함'])tips.push(EX.ring);
  $('rtSummary').style.display='block';$('rtSummary').innerHTML=t+(tips.length?'<div class="fix" style="margin-top:8px">'+tips.join('<br><br>')+'</div>':'');
  S.lastRoutine={패턴:P.name,모음:VOWEL_KO[$('rtVowel').value],성부:VOICES[$('voice').value].name,평균점수:avg,
    키별:rs.map(r=>({키:noteName(r.root),점수:r.score,음별음정:r.notes.map(x=>x.c==null?null:Math.round(x.c)),H1H2:r.h1h2!=null?+r.h1h2.toFixed(1):null,울림대:r.ring!=null?+r.ring.toFixed(1):null,메모:r.flags}))};
  store('bc_routine_last',S.lastRoutine);markFresh();}

/* =========================================================
   음역 · 성부 측정
   ========================================================= */
const TYPES={bass:{lo:40,hi:64,p1:57,sex:'m'},baritone:{lo:43,hi:67,p1:59,sex:'m'},tenor:{lo:48,hi:72,p1:62,sex:'m'},mezzo:{lo:57,hi:81,p1:64,sex:'f'},alto:{lo:53,hi:77,p1:62,sex:'f'},soprano:{lo:60,hi:84,p1:65,sex:'f'}};
const RG=load('bc_range',{});
function stableRuns(fr){const runs=[];let cur=[];const flush=()=>{if(cur.length>=10)runs.push(median(cur.map(f=>hzToMidi(f.f0))));cur=[];};
  fr.forEach(f=>{if(!f.voiced||f.clarity<0.8){flush();return;}const m=hzToMidi(f.f0);if(cur.length&&Math.abs(m-median(cur.map(x=>hzToMidi(x.f0))))>0.6)flush();cur.push(f);});flush();return runs;}
function analyzeSiren(fr){const v=fr.filter(f=>f.voiced);if(v.length<50)return{text:'소리가 충분히 잡히지 않았습니다. 다시 해 주세요.'};
  const breaks=[];for(let i=1;i<fr.length;i++){const a=fr[i-1],b=fr[i];if(a.voiced&&b.voiced){const d=1200*Math.log2(b.f0/a.f0);if(Math.abs(d)>250&&Math.abs(d)<1500)breaks.push(Math.round(hzToMidi(Math.max(a.f0,b.f0))));}}
  const bins={};v.forEach(f=>{if(f.h1h2==null)return;const m=Math.round(hzToMidi(f.f0));(bins[m]=bins[m]||[]).push(f.h1h2);});
  const ms=Object.keys(bins).map(Number).filter(m=>bins[m].length>=3).sort((a,b)=>a-b);
  const sm=movAvg(ms.map(m=>median(bins[m])),3);let trans=null,best=0;
  for(let i=0;i+2<sm.length;i++){if(ms[i+2]-ms[i]>3)continue;const d=sm[i+2]-sm[i];if(d>best){best=d;trans=ms[i+1];}}
  const out={lo:ms[0],hi:ms[ms.length-1],breaks:[...new Set(breaks)],trans:best>=4?trans:null};
  let t=ms.length?`사이렌 범위 ${noteName(out.lo)}–${noteName(out.hi)}. `:'';
  if(out.trans!=null)t+=`<b>${noteName(out.trans)}</b> 근처에서 소리 색이 바뀝니다(성구 전환 추정). `;
  t+=out.breaks.length?`<span style="color:var(--bad)">${out.breaks.map(noteName).join(', ')}에서 소리가 뒤집혔습니다.</span> 이 구간을 "우" 사이렌과 립트릴로 부드럽게 잇는 연습이 필요합니다.`:'소리가 끊기지 않고 이어졌습니다.';
  out.text=t;return out;}
async function rgStep(kind){if(!await ensureMic())return;const sec=kind==='siren'?11:8,res=$('rg'+kind[0].toUpperCase()+kind.slice(1)+'Res');
  const fr=await captureFor(sec,(f,t)=>{$('rgLive').textContent=`${Math.max(0,sec-t).toFixed(1)}초 남음 · ${f.voiced?noteName(hzToMidi(f.f0))+' ('+f.f0.toFixed(0)+' Hz)':'…'}`;});
  $('rgLive').textContent='';
  if(kind==='siren'){const r=analyzeSiren(fr);RG.siren=r;res.innerHTML=r.text;}
  else{const runs=stableRuns(fr);if(!runs.length){res.textContent='안정된 음을 찾지 못했습니다. 끝 음에서 0.5초 머물러 주세요.';return;}
    const v=kind==='low'?Math.min(...runs):Math.max(...runs);RG[kind]=v;res.innerHTML=`<b>${noteName(v)}</b> (${midiToHz(v).toFixed(0)} Hz)`;}
  store('bc_range',RG);rgRecommend();markFresh();}
['Low','High','Siren'].forEach(k=>$('rg'+k).onclick=()=>rgStep(k.toLowerCase()));
function rgRecommend(){if(RG.low==null&&RG.high==null)return;const sex=$('rgSex').value;
  const cands=Object.entries(TYPES).filter(([k,t])=>t.sex===sex).map(([k,t])=>{let s=0,w=0;
    if(RG.low!=null){s+=Math.abs(RG.low-t.lo);w++;}
    if(RG.high!=null){const d=RG.high-t.hi;s+=d<0?-d*0.5:d;w++;} // 높은 음은 아직 덜 개발된 경우가 많아 덜 반영
    if(RG.siren&&RG.siren.trans!=null){s+=Math.abs(RG.siren.trans-t.p1)*1.2;w++;}
    return{k,t,fit:s/w};}).sort((a,b)=>a.fit-b.fit);
  const best=cands[0];RG.rec=best.k;store('bc_range',RG);$('rgResult').style.display='block';
  const span=RG.low!=null&&RG.high!=null?`${noteName(RG.low)}–${noteName(RG.high)} (${Math.round(RG.high-RG.low)}반음)`:'일부만 측정';
  $('rgCoach').innerHTML=`측정 음역: <b>${span}</b>. 가장 가까운 성부는 <b>${VOICES[best.k].name}</b>입니다${cands[1]&&cands[1].fit-best.fit<1.5?` (${VOICES[cands[1].k].name}와도 가깝습니다)`:''}. 성부는 음역뿐 아니라 음색, 편하게 오래 부를 수 있는 음역(테시투라), 파사지오 위치로 정하므로 이 결과는 출발점입니다. 훈련하면 높은 음이 몇 반음 더 늘어나는 것이 보통입니다.`;
  $('rgTable').innerHTML='<tr><th>성부</th><th>대표 음역</th><th>첫 전환점(대표)</th><th>나와의 차이</th></tr>'+cands.map(c=>`<tr><td>${VOICES[c.k].name}</td><td>${noteName(c.t.lo)}–${noteName(c.t.hi)}</td><td>${noteName(c.t.p1)}</td><td>평균 ${c.fit.toFixed(1)} 반음</td></tr>`).join('');}
$('rgSex').onchange=rgRecommend;
$('rgApply').onclick=()=>{if(!RG.rec)return;$('voice').value=RG.rec;$('voice').dispatchEvent(new Event('change'));fillRoutineNotes(true);alert(`${VOICES[RG.rec].name}로 설정했습니다.`);};

/* =========================================================
   Claude 선생님에게 보낼 맥락
   ========================================================= */
function markFresh(){const a=$('ctxAttach'),b=$('specAttach');if(a)a.checked=true;if(b&&S.lastSpec)b.checked=true;}
const r2=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(2):v));
function buildContext(){const p=[];
  if(S.last&&S.lastDiag)p.push('【최근 레슨 녹음 (한 음 길게)】\n'+JSON.stringify(r2({설정:{성부:VOICES[S.lastOpt.voice].name,모음:VOWEL_KO[S.lastOpt.vowel],목표음:noteName(S.lastOpt.targetMidi),목표지속초:S.lastOpt.hold},측정:S.last,점수:S.lastDiag.score,진단:S.lastDiag.F.map(f=>({분류:f.cat,판정:f.level,제목:f.title,근거:f.ev}))})));
  const rt=S.lastRoutine||load('bc_routine_last');if(rt)p.push('【최근 발성 루틴】\n'+JSON.stringify(rt));
  if(RG.low!=null||RG.high!=null)p.push('【음역 측정】\n'+JSON.stringify({최저:RG.low!=null?noteName(RG.low):null,최고:RG.high!=null?noteName(RG.high):null,전환점:RG.siren&&RG.siren.trans!=null?noteName(RG.siren.trans):null,음끊김:RG.siren&&RG.siren.breaks?RG.siren.breaks.map(noteName):null,추천성부:RG.rec?VOICES[RG.rec].name:null}));
  if(TR.results.length)p.push('【호흡 훈련 ("스—" 내쉬기)】\n'+JSON.stringify(r2(TR.results)));
  if(LIB.items.length)p.push('【성악가 라이브러리 (사용자가 직접 잰 프로필)】\n'+JSON.stringify(LIB.items.slice(0,12).map(x=>({성악가:x.name,곡:x.song,출처:x.src,프로필:x.p}))));
  if(S.lastSong)p.push('【최근 곡 연습】\n'+JSON.stringify(S.lastSong));
  if(CAL.voice||CAL.mic)p.push('【보정】 '+calText());
  const h=load('bc_hist',[]).slice(0,8);if(h.length)p.push('【최근 레슨 기록 (최신순)】\n'+JSON.stringify(h.map(x=>({시각:x.t,음:x.n,점수:x.sc,과제:x.top}))));
  return p.length?'다음은 벨칸토 코치 앱이 마이크로 측정한 데이터입니다. 음향 추정값이며 장비에 따라 몇 dB 오차가 있을 수 있습니다.\n\n'+p.join('\n\n'):null;}
$('askClaude').onclick=()=>{showTab('coach');$('chatIn').value='방금 녹음을 해석하고, 가장 먼저 고칠 점과 그 이유, 오늘 할 연습을 알려 주세요.';$('chatIn').focus();};

