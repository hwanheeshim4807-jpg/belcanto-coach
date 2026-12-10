/* bc-final E6: trust.js — 판정 믿음도 점검 (나 › 판정 믿음도 점검, go('trust'))
   평가자 다수가 "실제 내 목소리와 맞는지 써 봐야 안다"고 했다(P02·P04·P12·P15·P17·P27·P30·P39·P60).
   1) 내 녹음(IndexedDB bc_rec) 몇 개를 앱이 다시 판정(성구·눌림·숨 섞임·음정)하고, 나나 선생님이 귀로 적은 판정과 견줘 맞은 비율을 보인다.
   2) 자주 어긋나는 판정은 그 사람에게만 문턱을 조금 옮기거나 숨기는 '내 목소리 맞춤'을 제안한다(localStorage bc_trust_v1.adj).
      쓰는 곳: engine.js diagnose(숨 섞임), xray.js liveCore/probs(숨 섞임·눌림·음정), analysis2.js regOf(성구) — window.BCTrust.adj(k) → {d, hide}
   3) 앱이 각 판정을 어떻게 시험했는지(가짜 마이크·합성 목소리 시험 수, 한계)를 밝힌다.
   4) 분석 허브 F1 칸: 여성 고음은 F1 맞추기 추정값, 남성 배음 짐작이 기본음에 붙으면 'F1 2f0 아래' 범위(BCMeas.fm 감쌈). */
"use strict";
try{if(typeof GROUPS!=='undefined'&&!Object.values(GROUPS).some(G=>G.views.includes('trust')))GROUPS.e6={name:'믿음도',views:['trust'],hide:['trust'],labels:{}};
  if(typeof VIEWS!=='undefined')VIEWS.trust=['판정 믿음도 점검',''];}catch(e){}
(function(){
const app=document.getElementById('app');if(!app)return;
const $i=id=>document.getElementById(id);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='bc_trust_v1';
const load=()=>{const o=ls.get(KEY,null)||{};o.items=o.items||{};o.adj=o.adj||{};o.who=o.who||'me';return o;};
const save=o=>ls.set(KEY,o);
const isFem=()=>{try{return!!(VOICES[PartCfg.voice()]||{}).female;}catch(e){return false;}};

/* ---------- 판정 항목 ---------- */
const IT=[
  {k:'reg',name:'성구',sub:'가슴·믹스·가성',opts:[['chest','가슴'],['mix','믹스'],['fals','가성·두성']],adjK:'reg'},
  {k:'press',name:'눌림',sub:'목을 조인 소리',opts:[['yes','눌림'],['no','안 눌림']],adjK:'pressed'},
  {k:'breath',name:'숨 섞임',sub:'바람이 새는 소리',opts:[['yes','섞임'],['no','안 섞임']],adjK:'breathy'},
  {k:'pitch',name:'음정',sub:'음 한가운데',opts:[['ok','맞음'],['hi','높음'],['lo','낮음']],adjK:'pitch'}];
const OPTN=Object.fromEntries(IT.map(t=>[t.k,Object.fromEntries(t.opts)]));
/* 내 목소리 맞춤: d = 문턱 옮김 단계(+는 '덜 지적'), hide = 숨김 */
const ADJ_T={breathy:{name:'숨 섞임',step:'문턱 +2 dB(H1−H2)'},pressed:{name:'눌림',step:'흔적 하나 더 있어야 지적'},reg:{name:'성구',step:'가슴 쪽으로 한 칸'},pitch:{name:'음정',step:'허용 +10 cent'}};
function adj(k){const a=load().adj[k];return{d:a&&+a.d||0,hide:!!(a&&a.hide)};}

/* ---------- 앱이 각 판정을 어떻게 시험했나 (notes/E6.md 시험 결과와 같은 숫자) ---------- */
const TESTS=[
  {k:'성구',n:'가짜 마이크 29곳',how:'톱니·사인·배음 지수(1/n^1.5)·고역 통과(휴대폰 저음 흉내)로 가슴·믹스·가성, 성부·음높이 24곳(W3·E6 측정)',lim:'휴대폰 마이크 소리로 짐작해요. 여성 E5 위는 두성 구역 + F1 맞추기로, G2 아래는 저음 보정(참고)으로 봐요.'},
  {k:'눌림',n:'판정 시험 17 + 실시간 4 + 합성 목소리 24 + 가짜 마이크 12',how:'성부별 눌린 소리 대조(좋아요가 안 나와야 함, 실패 0) · 합성 눌린 소리 성부 12곳 × 모음 2 · 가짜 마이크 눌린/좋은/숨 섞인 × 저·중·고 × 4성부',lim:'목 근육은 못 봐요. 기본음이 약하고 높은 배음이 거친 모양으로 짐작해요. 여성 고음은 F1 판정으로 대신해요.'},
  {k:'숨 섞임',n:'합성 목소리 48 + 가짜 마이크 60',how:'H1−H2(남 10·여 12 dB)를 넘고 배음 선명도(CPP)가 낮을 때만 — 합성 바람 소리 22/24 잡음, 좋은 소리에 잘못 붙음 0/24',lim:'방 소음도 CPP를 낮춰요. 조용한 곳에서 재요. G2 아래는 쉬어요.'},
  {k:'울림 2–4 kHz',n:'가짜 마이크 36',how:'2–4 kHz 봉우리 − 0–2 kHz 봉우리(문턱 −22 dB, 알토·저음 −28 dB)',lim:'휴대폰마다 높은 소리 받는 정도가 달라요. 여성 A4 위는 쉬어요.'},
  {k:'호흡 지지',n:'근거만 밝힘',how:'최근 1.5초 소리 세기 흔들림(3.5 dB 넘으면) · 카메라를 켜면 어깨 높이',lim:'숨 자체는 마이크로 못 재요 — 늘 참고예요.'},
  {k:'음정',n:'가짜 마이크 C2~C6',how:'비브라토 섞인 음에서 가운데 음높이, 저음은 긴 창(0.34초)으로 ±4 cent',lim:'기준음은 설정(A=440 등)을 따라요. 아주 짧은 음은 못 재요.'},
  {k:'F1(모음 공간)',n:'가짜 마이크 13',how:'봉우리 필터로 소프라노 E5~C6 F1 맞춤/떨어짐, 테너 A4·C5 닫힘/열림',lim:'배음 사이의 F1은 값 하나가 아니라 범위·방향으로만 알려 줘요(추정).'},
  {k:'진짜 목소리',n:'공개 성악 녹음',how:'위 "실제 사람 녹음으로 시험했어요" 표를 보세요(bc-final F1)',lim:'공개 녹음은 내 휴대폰·내 목소리와 달라요 — 내 녹음으로도 재 보세요.'}];

/* ---------- bc-final F1: 실제 사람 녹음 시험 결과(data/calib.json, js/calib.js) ----------
   공개 성악 녹음(VocalSet CC BY 4.0, Phonation Modes Dataset CC BY-NC-SA)을 앱의 실시간 분석 경로에 그대로 흘려 넣어
   0.1초마다 앱 판정을 모았다. 학습 몫(가수 단위)으로만 문턱을 고르고, 떼어 둔 가수의 녹음으로 잰 숫자를 보인다. */
const VKO={soprano:'소프라노',mezzo:'메조',alto:'알토(카운터테너)',tenor:'테너',baritone:'바리톤',bass:'베이스'};
/* bc-final H15+ (bc 결정 20261210T000919): 녹음 판정 phrase_v1(engine.js JUDGE_CRIT, m2-bc-sounddata 3ce97f7)의 정확도를 그대로 밝힌다 — 숫자는 bc-sounddata 정확도.md */
function phraseHTML(){const R=window.JUDGE_CRIT&&JUDGE_CRIT.phrase_v1;if(!R||!R.acc)return'';const A=R.acc,q=v=>`${(v*100).toFixed(1)}%`;
  return`<p class="bc-small"><b>녹음 판정</b>(한 음 자세히·녹음 살펴보기, 여성 ${R.f0[0]}–${R.f0[1]} Hz)은 따로 맞춘 기준을 써요(믿음 '${R.strength}'). 여성 성악가 한 명(Phonation Modes)의 떼어 둔 녹음 ${A.n}개에서 눌린 소리를 '바름'으로 본 비율 <b>${q(A.pressAsGood)}(${A.pressAsGoodN})</b>, 균형 정확도 <b>${Math.round(A.bal*100)}%</b>. VocalSet의 좋은 소리(곧은 소리·비브라토)를 눌림으로 잘못 본 비율(0.5초 구간마다) 여 <b>${q(A.vsFalseF)}</b>·남 ${q(A.vsFalseM)} — 남성에는 이 기준을 쓰지 않고, 비브라토가 큰 소리에서 잘못 보기가 많아요. 한 음은 500 Hz가 넘으면 판정을 쉬어요. 5% 목표에는 못 미쳐 '조임 흔적이 보여요(참고)'로만 말해요.</p>`;}
function realHTML(){const d=window.BCCalib&&BCCalib.d;
  if(!d)return`<h3 class="a2-ch">실제 사람 녹음으로 시험했어요</h3><p class="bc-small" id="f1Real">시험 결과를 불러오는 중…</p>`;
  const a=d.after,b=d.before||{},n=d.n,p=v=>v==null?'–':`${Math.round(v)}%`,arrow=(x,y)=>y==null?p(x):`${p(y)} → <b>${p(x)}</b>`;
  const row=(name,easy,x,y,goal)=>`<tr><th scope="row">${name}<small>${easy}</small></th><td>${arrow(x,y)}</td><td>${goal}</td></tr>`;
  const vr=Object.entries(d.voice||{}).map(([v,B])=>['저','중','고'].map(k=>{const c=B[k];if(!c||!c.n)return'';
      return`<tr><th scope="row">${VKO[v]||v} ${k}</th><td>${p(c.gF)}</td><td>${c.bC==null?'–':p(c.bC)}</td><td>${c.pG==null?'–':p(c.pG)}</td><td>${p(c.rest)}</td></tr>`;}).join('')).join('');
  const pt=d.pitch||{};
  return`<h3 class="a2-ch" id="f1Real">실제 사람 녹음으로 시험했어요 <small>공개 성악 녹음 ${n.rec}개 · 가수 ${n.singer}명</small></h3>
    <p class="f1-say">떼어 둔 가수 ${n.testSinger}명의 녹음 ${n.testRec}개로 잰 값이에요. 눌린 소리를 '좋아요'로 본 비율 <b>${p(a.pG)}</b>, 숨 섞인 소리를 잡은 비율 <b>${p(a.bC)}</b>, 좋은 소리를 잘못 지적한 비율 <b>${p(a.gF)}</b>, 판정 쉼 <b>${p(a.rest)}</b>.</p>
    <div class="f1-tw"><table class="e6-tb f1-tb"><caption>실시간 판정(0.1초마다) · 3회차 → 지금</caption><thead><tr><th scope="col">무엇을</th><th scope="col">비율</th><th scope="col">바라는 쪽</th></tr></thead><tbody>
      ${row('눌린 소리 → 좋아요','틀리면 위험해요',a.pG,b.pG,'낮게 (5% 이하 목표)')}
      ${row('눌린 소리 → 눌림 지적','잡은 비율',a.pC,b.pC,'높게')}
      ${row('숨 섞인 소리 → 숨 섞임','잡은 비율',a.bC,b.bC,'높게')}
      ${row('좋은 소리 → 잘못 지적','눌림·숨 섞임이라 함',a.gF,b.gF,'낮게')}
      ${row('판정 쉼','값을 못 믿어 쉰 때',a.rest,b.rest,'낮게')}</tbody></table></div>
    ${a.rest!=null&&a.rest>=10?`<p class="bc-small">주의: 지금은 주변 소음이 있으면(앱이 잰 소리 대 소음 30 dB 아래) 음색 판정을 쉬어서 판정 쉼이 ${p(a.rest)}예요. 눌린 소리를 '좋아요'로 본 비율이 낮아진 데에는 이렇게 쉬거나 '단정 안 함'으로 말한 몫도 커요 — 그만큼 좋은 소리에 '좋아요'라고 말하는 때도 줄었어요(${p(a.gG)}).</p>`:''}
    ${d.afterRec?`<p class="bc-small">한 녹음 전체로 보면(가장 많이 낸 판정): 눌린 소리 → 좋아요 ${p(d.afterRec.pG)}, 숨 섞임 잡음 ${p(d.afterRec.bC)}, 좋은 소리 잘못 지적 ${p(d.afterRec.gF)}.</p>`:''}
    ${d.prec?`<p class="bc-small">앱이 이렇게 말했을 때 맞은 비율: 눌림 ${p(d.prec.pressed)} · 숨 섞임 ${p(d.prec.breathy)} · 좋아요 ${p(d.prec.good)}</p>`:''}
    ${phraseHTML()}
    <details class="f1-more"><summary>성부·음높이별, 음높이 정확도</summary>
      <div class="f1-tw"><table class="e6-tb f1-tb"><thead><tr><th scope="col">성부·음역</th><th scope="col">좋은 소리 잘못 지적</th><th scope="col">숨 섞임 잡음</th><th scope="col">눌림→좋아요</th><th scope="col">쉼</th></tr></thead><tbody>${vr}</tbody></table></div>
      ${pt.notes?`<p class="bc-small">음높이: 음계 ${pt.notes}음(성악가 ${pt.singers||''}명)에서 앱이 잰 음과 악보 음의 차이 가운데값 ${pt.medAbs} cent · ±25 cent 안 ${p(pt.in25)} · ±50 cent 안 ${p(pt.in50)} · 옥타브 튐 ${pt.oct}% (가수 자신의 음정 오차도 들어 있어요)</p>`:''}</details>
    <details class="f1-more"><summary>어떤 녹음인가요 · 한계</summary>
      <ul class="f1-src"><li><b>VocalSet</b> — 성악가 20명(여 9·남 11)의 음계: 곧은 소리·비브라토(좋은 소리), 숨 섞인 소리, 벨트, 크게 부른 음계. Wilkins 등 2018, CC BY 4.0.</li>
        <li><b>Phonation Modes Dataset</b> — 여성 성악가 1명이 숨 섞임·보통·눌림으로 부른 모음(A3~G5). Proutskova 2012, CC BY-NC-SA. 앱에는 소리를 넣지 않고 잰 숫자만 실어요.</li></ul>
      <p class="bc-small">한계: 눌린 소리 이름표는 한 사람(여성)뿐이라 남성 눌림은 시험하지 못했어요. 녹음은 좋은 마이크로 했고 휴대폰과 달라요. 성부가 소프라노·바리톤 쪽으로 치우쳤고, 여성 고음(E5 위)은 판정을 '추정'으로만 내요. 가수가 아는 대로 부른 이름표라 사람 귀 판정과 다를 수 있어요.</p></details>`;}
if(window.BCCalib&&BCCalib.ready)BCCalib.ready.then(()=>{try{if(app.dataset.v==='trust')render();}catch(e){}});

/* ---------- 녹음 하나를 앱이 다시 판정 ---------- */
async function analyzeRec(r){const c=typeof ensureCtx==='function'?ensureCtx():new AudioContext();
  const buf=await c.decodeAudioData(await r.blob.arrayBuffer());const sr=buf.sampleRate,n=Math.min(buf.length,Math.round(sr*20));
  const mono=new Float32Array(n);for(let ch=0;ch<buf.numberOfChannels;ch++){const d=buf.getChannelData(ch);for(let i=0;i<n;i++)mono[i]+=d[i]/buf.numberOfChannels;}
  const fr=await analyzeBuffer(mono,sr);const v=fr.filter(f=>f.voiced&&f.f0);if(v.length<20)return{rest:'소리가 짧거나 작아요'};
  const voice=PartCfg.voice(),vowel=($i('vowel')&&$i('vowel').value)||'a';
  const out={f0:median(v.map(f=>f.f0)),n:v.length};
  /* 성구: analysis2 regOf (여성 고음은 두성 구역 → '가성·두성'으로 셈) */
  try{const R=A2.regOf(fr,{noRel:true,min:5});out.reg=R.k?R.k:R.zone==='head'?'fals':null;out.regWhy=R.k||R.zone?'':R.why;}catch(e){out.reg=null;}
  /* 눌림·숨 섞임·음정: 한 음 자세히와 같은 요약·판정(summarize + diagnose) */
  try{const opt={mode:'take',voice,vowel,hop:0.02};const s=summarize(fr,opt);if(s.ok){const d=diagnose(s,opt);const bad=k=>d.F.some(f=>f.key===k&&f.level!=='good'&&!f.hold);
      const heldF=d.F.some(f=>(f.key==='phon'||f.key==='pressed'||f.key==='breathy')&&f.hold);
      out.press=heldF&&!bad('pressed')&&!bad('pressGuard')?null:(bad('pressed')||bad('pressGuard')||bad('throat'))?'yes':'no';
      out.breath=s.f0>600&&isFem()?null:heldF&&!bad('breathy')?null:bad('breathy')?'yes':'no';
      const cents=window.BCTuning&&BCTuning.cents?median(v.map(f=>{const m=Math.round(hzToMidi(f.f0));return BCTuning.cents(f.f0,m);})):s.cents;
      const tol=30+10*Math.max(0,adj('pitch').d);out.cents=cents;out.pitch=cents==null?null:Math.abs(cents)<=tol?'ok':cents>0?'hi':'lo';
      out.h12=s.h1h2;out.cpp=s.cpp;}}catch(e){console.warn('e6',e);}
  return out;}

/* ---------- 맞은 비율과 맞춤 제안 ---------- */
const same=(k,a,e)=>a===e;
function stats(){const o=load(),S={};
  for(const t of IT){const P=Object.values(o.items).filter(x=>x.app&&x.ear&&x.app[t.k]!=null&&x.ear[t.k]);let ok=0,fp=0,fn=0,up=0,dn=0;
    for(const x of P){const a=x.app[t.k],e=x.ear[t.k];if(same(t.k,a,e)){ok++;continue;}
      if(t.k==='reg'){const R={chest:0,mix:1,fals:2};if(R[a]>R[e])up++;else dn++;}
      else if(t.k==='pitch'){if(a!=='ok'&&e==='ok')fp++;else if(a==='ok')fn++;else up++;}
      else{if(a==='yes'&&e==='no')fp++;else fn++;}}
    S[t.k]={n:P.length,ok,fp,fn,up,dn,rate:P.length?ok/P.length:null};}
  return S;}
/* 제안: 3개 넘게 견주었고 맞은 비율 60% 아래, 어긋남이 한쪽으로 쏠리면 */
function suggest(S){const L=[];for(const t of IT){const s=S[t.k],a=adj(t.adjK);if(!s||s.n<3||s.rate>=0.6||a.hide)continue;
    if(t.k==='reg'){if(s.up>=2&&s.up>s.dn)L.push({t,d:+1,why:`앱이 내 귀보다 가벼운 성구(가성 쪽)로 ${s.up}번 봤어요`});else if(s.dn>=2&&s.dn>s.up)L.push({t,d:-1,why:`앱이 내 귀보다 무거운 성구(가슴 쪽)로 ${s.dn}번 봤어요`});else L.push({t,d:0,why:'어긋남이 한쪽으로 쏠리지 않아요 — 숨기기를 권해요'});}
    else if(s.fp>=2&&s.fp>=s.fn)L.push({t,d:+1,why:`앱만 지적한 것이 ${s.fp}번이에요`});
    else if(t.k!=='pressed'&&t.k!=='press'&&s.fn>=2)L.push({t,d:-1,why:`내 귀는 들었는데 앱이 놓친 것이 ${s.fn}번이에요`});
    else L.push({t,d:0,why:'어긋남이 한쪽으로 쏠리지 않아요'});}
  return L;}

/* ---------- 화면 ---------- */
const TV={recs:[],busy:{},msg:''};
function ensureRoot(){let root=$i('trustRoot');if(root)return root;
  const ref=$i('f3-report')||document.querySelector('.view[data-view="me"]');if(!ref||!ref.parentNode)return null;
  const sec=document.createElement('section');sec.className='view';sec.id='e6-trust';sec.dataset.view='trust';sec.innerHTML='<div class="f3-page" id="trustRoot"></div>';ref.parentNode.insertBefore(sec,ref.nextSibling);return $i('trustRoot');}
ensureRoot();
async function loadRecs(){try{const L=(window.BC&&BC.DB)?await BC.DB.all():[];TV.recs=L.filter(r=>r.blob).sort((a,b)=>b.ts-a.ts).slice(0,10);}catch(e){TV.recs=[];}}
const when=ts=>new Date(ts).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
const pct=x=>Math.round(x*100);
function sumHTML(S){return`<div class="e6-sum">${IT.map(t=>{const s=S[t.k],a=adj(t.adjK);const w=s.n?pct(s.rate):0;
    return`<div class="e6-row" data-k="${t.k}"><p class="e6-rn"><b>${t.name}</b><small>${t.sub}</small></p>
      <div class="e6-bar" role="img" aria-label="${t.name} 맞은 비율 ${s.n?w+'%':'아직 없음'}"><i style="width:${w}%"></i></div>
      <p class="e6-rv">${s.n?`<b>${w}%</b><small>${s.ok}/${s.n} 맞음</small>`:'<small>아직 없어요</small>'}</p>
      ${a.hide||a.d?`<p class="e6-adjnow">내 목소리 맞춤: ${a.hide?'이 판정 숨김':ADJ_T[t.adjK].step+(a.d<0?' (반대로)':'')} <button type="button" class="bc-tl" data-undo="${t.adjK}">되돌리기</button></p>`:''}</div>`;}).join('')}</div>`;}
function sugHTML(L){if(!L.length)return'';
  return`<div class="e6-sug">${L.map(({t,d,why})=>`<div class="e6-sc"><p><b>${t.name} 판정이 자주 어긋나요</b><small>${esc(why)}</small></p><div class="e6-acts">
    ${d?`<button type="button" class="f3-btn solid" data-adj="${t.adjK}" data-d="${d}">${d>0?'문턱 조금 옮기기':'더 잘 잡게 옮기기'}<small>${ADJ_T[t.adjK].step}</small></button>`:''}
    ${t.adjK==='pressed'?'':`<button type="button" class="f3-btn weak" data-hide="${t.adjK}">이 판정 숨기기</button>`}</div></div>`).join('')}</div>`;}
function chip(id,k,val,cur){return`<button type="button" class="e6-chip" role="radio" aria-checked="${cur===val}" data-id="${id}" data-k="${k}" data-v="${val}">${val==='?'?'모름':OPTN[k][val]}</button>`;}
function recHTML(r,o){const it=o.items[r.id]||{},A=it.app,E=it.ear||{};
  const appV=t=>{if(!A)return'<small>–</small>';if(A.rest)return`<small>쉼 · ${esc(A.rest)}</small>`;const v=A[t.k];
    if(v==null)return`<small>쉼${t.k==='reg'&&A.regWhy?' · '+esc(A.regWhy):''}</small>`;
    const e=E[t.k],mark=e&&e!=='?'?(v===e?'<i class="e6-ok" aria-label="맞음">맞음</i>':'<i class="e6-no" aria-label="어긋남">어긋남</i>'):'';return`<b>${esc(OPTN[t.k][v])}</b>${mark}`;};
  return`<li class="e6-rec" data-id="${r.id}"><div class="e6-rh"><b>${esc(when(r.ts))} · ${esc(Math.round(r.dur))}초</b><small>${esc(r.where||'녹음')}${r.lo!=null&&typeof noteName==='function'?` · ${esc(noteName(r.lo))}–${esc(noteName(r.hi))}`:''}</small></div>
    <details class="e6-listen"><summary>듣기</summary><audio controls preload="none" data-aud="${r.id}"></audio></details>
    ${A?'':`<button type="button" class="f3-btn weak e6-an" data-an="${r.id}"${TV.busy[r.id]?' disabled':''}>${TV.busy[r.id]?'앱이 듣는 중…':'앱 판정 보기'}</button>`}
    <table class="e6-tb"><thead><tr><th scope="col">판정</th><th scope="col">앱</th><th scope="col">${o.who==='teacher'?'선생님 귀':'내 귀'}</th></tr></thead><tbody>
    ${IT.map(t=>`<tr><th scope="row">${t.name}</th><td>${appV(t)}</td><td><div class="e6-chips" role="radiogroup" aria-label="${t.name} 귀로 판정">${t.opts.map(([v])=>chip(r.id,t.k,v,E[t.k])).join('')}${chip(r.id,t.k,'?',E[t.k])}</div></td></tr>`).join('')}</tbody></table></li>`;}
function render(){const root=ensureRoot();if(!root)return;const o=load(),S=stats(),L=suggest(S);
  const nAll=Object.values(o.items).filter(x=>x.app&&x.ear&&Object.keys(x.ear).length).length;
  root.innerHTML=`<div class="e6-tr">
    <p class="d4-lead">앱 판정이 내 귀와<br>얼마나 맞을까요</p>
    <p class="bc-small">녹음 몇 개를 귀로 판정해 적으면, 앱 판정과 맞은 비율을 보여 줘요. 자주 어긋나는 판정은 내 목소리에 맞게 옮기거나 숨길 수 있어요.</p>
    <h3 class="a2-ch">맞은 비율 <small>${nAll?`녹음 ${nAll}개로 견줌`:'아직 견준 녹음이 없어요'}</small></h3>
    ${sumHTML(S)}${sugHTML(L)}
    <h3 class="a2-ch">녹음마다 귀로 판정 적기</h3>
    <div class="bc-seg d4-seg e6-who" role="radiogroup" aria-label="누가 판정했나요">${[['me','내가 들음'],['teacher','선생님이 들음']].map(([k,t])=>`<button type="button" role="radio" data-who="${k}" aria-checked="${o.who===k}">${t}</button>`).join('')}</div>
    ${TV.recs.length?`<ul class="e6-recs">${TV.recs.map(r=>recHTML(r,o)).join('')}</ul>`:`<p class="f3-note">아직 녹음이 없어요. 분석이나 그냥 부르기에서 "녹음 시작"으로 5초쯤 불러 두세요.</p><button type="button" class="f3-btn solid" id="e6GoRec">녹음하러 가기</button>`}
    <p class="bc-small" id="e6Say" aria-live="polite">${esc(TV.msg||'')}</p>
    ${realHTML()}
    <details class="e6-tests"${TV.openTests?' open':''}><summary>앱은 이 판정을 이렇게 시험했어요</summary>
      <dl class="e6-tl">${TESTS.map(x=>`<div class="e6-t"><dt>${esc(x.k)} <small>${esc(x.n)}</small></dt><dd>${esc(x.how)}<small>한계: ${esc(x.lim)}</small></dd></div>`).join('')}</dl>
      <p class="bc-small">가짜 마이크는 앱 안에서 만든 톱니파·잡음 소리, 합성 목소리는 앱의 '소리 종류' 예시음이에요. 사람 목소리로 맞춰 본 결과가 아니에요.</p></details>
  </div>`;
  bind(root);}
function bind(root){
  root.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>{const o=load();o.who=b.dataset.who;save(o);render();});
  root.querySelectorAll('.e6-chip').forEach(b=>b.onclick=()=>{const o=load(),id=b.dataset.id,it=o.items[id]||(o.items[id]={ts:Date.now()});it.ear=it.ear||{};it.ear[b.dataset.k]=b.dataset.v;it.who=o.who;save(o);render();});
  root.querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>analyzeOne(+b.dataset.an));
  root.querySelectorAll('details.e6-listen').forEach(d=>d.ontoggle=()=>{const a=d.querySelector('audio');if(d.open&&a&&!a.src){const r=TV.recs.find(x=>x.id===+a.dataset.aud);if(r)a.src=URL.createObjectURL(r.blob);}});
  root.querySelectorAll('[data-adj]').forEach(b=>b.onclick=()=>{const o=load(),k=b.dataset.adj;o.adj[k]={d:+b.dataset.d,hide:false,ts:Date.now()};save(o);TV.msg=`${ADJ_T[k].name} 판정을 내 목소리에 맞게 옮겼어요 — 실시간·한 음 자세히 판정에 바로 써요`;render();});
  root.querySelectorAll('[data-hide]').forEach(b=>b.onclick=()=>{const o=load(),k=b.dataset.hide;o.adj[k]={d:0,hide:true,ts:Date.now()};save(o);TV.msg=`${ADJ_T[k].name} 판정을 숨겼어요 — 되돌리기로 다시 켤 수 있어요`;render();});
  root.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{const o=load();delete o.adj[b.dataset.undo];save(o);TV.msg='앱 기본 판정으로 되돌렸어요';render();});
  const g=$i('e6GoRec');if(g)g.onclick=()=>go('pro');
  const t=root.querySelector('details.e6-tests');if(t)t.ontoggle=()=>{TV.openTests=t.open;};}
async function analyzeOne(id){const r=TV.recs.find(x=>x.id===id);if(!r||TV.busy[id])return;TV.busy[id]=1;render();
  let A;try{A=await analyzeRec(r);}catch(e){A={rest:'이 녹음은 읽을 수 없어요'};}
  delete TV.busy[id];const o=load(),it=o.items[id]||(o.items[id]={ts:Date.now()});it.app=A;it.appTs=Date.now();save(o);render();}
async function open(){await loadRecs();render();}
new MutationObserver(()=>{if(app.dataset.v==='trust'){if(!TV.shown){TV.shown=1;open();}}else TV.shown=0;}).observe(app,{attributes:true,attributeFilter:['data-v']});
window.BCTrust={adj,open(){if(typeof go==='function')go('trust');},stats,analyzeRec,analyzeAll:async()=>{await loadRecs();for(const r of TV.recs){const o=load();if(!(o.items[r.id]&&o.items[r.id].app))await analyzeOne(r.id);}render();},render:open,TESTS};

/* ---------- 분석 허브 F1 칸: 여성 고음 F1 추정 · 남성 'F1 2f0 아래' (BCMeas.fm 감쌈) ---------- */
if(window.BCMeas&&BCMeas.fm&&!BCMeas.fm.__e6){const fm0=BCMeas.fm;const fm=rec=>{const r=fm0(rec)||{};
    try{const v=rec.filter(f=>f.voiced&&f.f0);const f0=v.length?median(v.map(f=>f.f0)):null;
      if(isFem()&&f0&&f0>500&&window.A2&&A2.f1Of){const f=A2.f1Of(rec.length>=4?rec:S.live.filter(x=>performance.now()/1000-x.t<0.7));const T=A2.f1Tile&&A2.f1Tile(f);if(T)return{...r,F1:f.F1,F2:null,est:true,txt:T.txt,note:T.note};}
      if(r.est&&r.lo&&r.f0)return{...r,txt:`<${Math.round(2*r.f0)}`,note:'F1이 2f0 아래 · 배음 짐작'};}catch(e){}
    return r;};fm.__e6=1;BCMeas.fm=fm;}
})();
