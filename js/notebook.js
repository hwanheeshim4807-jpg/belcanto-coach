/* 벨칸토 코치 — 내 소리 노트
   1) 부르기 전에: 내 발성 규칙을 연습 화면마다 같은 자리에 띄움
   2) 내 기준 소리: 앱이 좋다고 잰 테이크를 녹음 + 몸의 느낌 메모로 저장하고, 다음 테이크를 그것과 비교
   3) 귀 훈련: 좋은 소리와 문제 소리를 블라인드로 맞히기 */
"use strict";
const NB={refs:[],db:null,urls:{},audio:null,ear:null};
const RULE_DEF=[
  {id:'r1',w:'all',t:'자세',d:'발은 어깨너비로 벌리고 무릎은 살짝 풀어요. 정수리는 위로, 턱은 들지 말고 살짝 당겨 목 뒤를 길게 해요.'},
  {id:'r2',w:'all',t:'숨 들이쉬기',d:'어깨는 그대로 두고, 옆구리와 등이 넓어지게 조용히 들이쉬어요. 숨소리가 크면 서두른 거예요.'},
  {id:'r3',w:'all',t:'시작',d:'숨과 소리가 함께 나와요. "하" 하고 바람이 먼저 새지도, "억" 하고 막았다 터뜨리지도 않게 해요.'},
  {id:'r4',w:'all',t:'입 안 공간',d:'하품하기 바로 전처럼 입 안(목젖 쪽)을 세로로 넓혀요. 입꼬리는 옆으로 당기지 않고, 혀끝은 아랫니 뒤에 둬요.'},
  {id:'r5',w:'all',t:'숨의 흐름',d:'크게가 아니라 길게 내요. 음과 음 사이를 모음으로 잇고, 갈비뼈는 끝까지 열어 둬요.'},
  {id:'r6',w:'high',t:'소리가 바뀌는 구간 위',d:'올라갈수록 소리를 키우지 말고 모음을 좁혀 덮어요("아"를 "어·오" 사이로). 아래에서 밀지 말고 위에서 내려 앉히듯 내요.'},
  {id:'r7',w:'song',t:'노래',d:'가사보다 모음이 먼저예요. 자음은 짧고 빠르게, 모음은 길게 내요. 숨표에서만 숨을 쉬어요.'}];
const RULE_QUICK=[['세로로','입꼬리를 옆으로 당기지 말고 입 안을 위아래로 길게 열어요. 모음이 납작해지지 않아요.'],['소리를 앞으로','앞니 뒤와 코 둘레, 얼굴 앞쪽이 울리는 느낌으로 내요.'],['숨은 아래로','배꼽 아래와 옆구리로 버티고, 가슴과 어깨는 편하게 내려놓아요.'],['턱 힘 빼기','턱은 툭 떨어뜨려 두기만 해요. 씹듯이 움직이지 않아요.'],['음은 위에서','올라가는 음을 밑에서 밀지 말고, 높이를 미리 떠올려 위에서 내려 앉혀요.'],['음 잇기','음과 음 사이를 끊지 않고 모음으로 한 줄로 이어요.'],['따뜻한 숨','손바닥에 김을 불듯 따뜻한 숨을 먼저 흘려보내요. 소리를 억지로 내려 하지 않아도 저절로 나와요.'],['턱·어깨 힘 빼기','입과 턱 모양을 굳게 잡지 말고 어깨도 내려놓아요. 입은 모음에 따라 자연스럽게 바뀌게 둬요.'],['끝 음에서 힘 놓기','한 구절의 끝 음을 내고 나면 배 힘을 툭 놓았다가 다시 들이쉬어요.']];
const FEEL=['하품 공간','뒷목 길게','옆구리로 버팀','가볍게 시작','얼굴 앞쪽에서 울림','모음 덮음','턱 힘 뺌','숨을 아낌'];
const W_KO={all:'언제나',high:'고음에서',song:'노래에서'};

/* ---------- 저장소: 녹음은 IndexedDB (이 기기 안에만) ---------- */
function nbDB(){if(NB.db)return Promise.resolve(NB.db);return new Promise((res,rej)=>{let r;try{r=indexedDB.open('bc_notes',2);}catch(e){rej(e);return;}
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('refs'))d.createObjectStore('refs',{keyPath:'id'});if(!d.objectStoreNames.contains('scores'))d.createObjectStore('scores',{keyPath:'id'});};r.onsuccess=()=>{NB.db=r.result;NB.db.onversionchange=()=>{NB.db.close();NB.db=null;};res(NB.db);};r.onblocked=()=>{if(typeof toast==='function')toast('이 앱이 다른 창에도 열려 있어요. 다른 창을 닫으면 저장할 수 있어요.','warn',6000);};r.onerror=()=>rej(r.error);});}
function nbTx(mode,fn){return nbDB().then(db=>new Promise((res,rej)=>{const tx=db.transaction('refs',mode),q=fn(tx.objectStore('refs'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);}));}
async function nbLoad(){try{NB.refs=(await nbTx('readonly',st=>st.getAll()))||[];}catch(e){NB.refs=[];}NB.refs.sort((a,b)=>b.ts-a.ts);}
async function nbPut(r){await nbTx('readwrite',st=>st.put(r));await nbLoad();nbRenderAll();}
async function nbReplace(oldId,r){await nbTx('readwrite',st=>{if(oldId)st.delete(oldId);return st.put(r);});if(oldId&&NB.urls[oldId]){URL.revokeObjectURL(NB.urls[oldId]);delete NB.urls[oldId];}await nbLoad();nbRenderAll();}
async function nbDel(id){await nbTx('readwrite',st=>st.delete(id));if(NB.urls[id]){URL.revokeObjectURL(NB.urls[id]);delete NB.urls[id];}await nbLoad();nbRenderAll();}
function refUrl(r){if(!r||!r.blob)return null;return NB.urls[r.id]||(NB.urls[r.id]=URL.createObjectURL(r.blob));}
function nbStopAudio(){if(NB.audio){NB.audio.onended=null;NB.audio.pause();NB.audio=null;}}
function nbPlay(urls){nbStopAudio();const q=urls.filter(Boolean);if(!q.length)return toast('들려 드릴 녹음이 없어요','warn');
  const next=()=>{const u=q.shift();if(!u){NB.audio=null;return;}const a=new Audio(u);NB.audio=a;a.onended=()=>setTimeout(next,450);a.play().catch(()=>{});};next();}
function refName(r){return r.kind==='song'?`${r.title} · ${r.score}점`:`${noteKo(r.midi)} · ${VOWEL_KO[r.vowel]||r.vowel} · ${r.score}점`;}

/* ---------- 내 발성 규칙 ---------- */
function nbRules(){const R=load('bc_rules',null);return Array.isArray(R)?R:RULE_DEF.map(r=>({...r,on:true}));}
function nbSaveRules(R){store('bc_rules',R);nbRenderAll();}
function isHighNow(where){if(VOICES[$('voice').value].female||typeof lvZone!=='function')return false;const z=lvZone();
  if(where==='routine')return true;
  if(where==='song'&&typeof SG!=='undefined'&&SG.cur&&typeof curShift==='function')return SG.cur.hi+curShift()>=z.p1;
  return +$('note').value>=z.p1;}
function nbPickRef(where){const v=$('voice').value;
  if(where==='song'&&typeof SG!=='undefined'&&SG.cur){const r=NB.refs.find(r=>r.kind==='song'&&r.songId===SG.cur.id&&r.voice===v);if(r)return r;}
  const takes=NB.refs.filter(r=>r.kind==='take'&&r.voice===v);if(!takes.length)return null;
  const m=where==='routine'&&typeof lvZone==='function'?lvZone().p1:+$('note').value,vw=$('vowel').value;
  return takes.slice().sort((a,b)=>(Math.abs(a.midi-m)+(a.vowel===vw?0:3))-(Math.abs(b.midi-m)+(b.vowel===vw?0:3)))[0];}
function renderPrep(){const open=load('bc_prep_open',false);
  document.querySelectorAll('[data-prep]').forEach(el=>{const where=el.dataset.prep,hi=isHighNow(where);
    const R=nbRules().filter(r=>r.on&&(r.w==='all'||(r.w==='high'&&hi)||(r.w==='song'&&where==='song')));
    const ref=nbPickRef(where);
    el.innerHTML=`<div class="prep-h"><button class="prep-t" aria-expanded="${open}"><svg class="i"><use href="#i-flag"/></svg><b>부르기 전에</b><span class="prep-chips">${R.map(r=>`<i>${escH(r.t)}</i>`).join('')}</span></button>
      ${ref?`<button class="btn sm" data-ref="${ref.id}" title="저장해 둔 기준 소리 듣기"><svg class="i"><use href="#i-play"/></svg>내 기준 소리</button>`:''}</div>
      <div class="prep-body"${open?'':' hidden'}><ol class="prep-list">${R.map(r=>`<li><b>${escH(r.t)}</b><span>${escH(r.d)}</span></li>`).join('')}</ol>
      ${ref?`<div class="prep-ref"><span class="hint">기준 소리 · ${escH(refName(ref))}</span>${ref.cues&&ref.cues.length?`<div class="prep-feel">${ref.cues.map(c=>`<i>${escH(c)}</i>`).join('')}</div>`:''}${ref.memo?`<p>"${escH(ref.memo)}"</p>`:''}</div>`:`<p class="hint" style="margin:8px 0 0">좋게 나온 녹음을 <b>기준 소리</b>로 저장해 두면 여기서 바로 다시 듣고, 그때 적은 느낌도 볼 수 있어요.</p>`}
      <button class="btn sm ghost" data-goto="notes" style="margin-top:8px">규칙 고치기 · 기준 소리 모음</button></div>`;
    el.querySelector('.prep-t').onclick=()=>{store('bc_prep_open',!open);renderPrep();};
    el.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>nbPlay([refUrl(NB.refs.find(r=>r.id===b.dataset.ref))]));
    el.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));});}

/* ---------- 한 음 진단: 기준과 비교 + 기준으로 저장 ---------- */
const STAT_KEYS=['h1h2','ring','cpp','hnr','vibRate','vibExt','F1','F2','cents','f0'];
function pickStats(s){const o={};STAT_KEYS.forEach(k=>{if(s[k]!=null&&isFinite(s[k]))o[k]=+(+s[k]).toFixed(3);});return o;}
function cmpTake(a,r){const D=[];const d=k=>a[k]!=null&&r[k]!=null?a[k]-r[k]:null;
  const ring=d('ring');if(ring!=null&&ring<=-4)D.push(['bad',`울림이 기준보다 약해요`,'울림 자리가 빠졌어요. 입 안을 다시 세로로 열고, 얼굴 앞쪽에서 울리던 느낌을 찾으세요.']);
  const h=d('h1h2');if(h!=null&&h>=4)D.push(['bad',`기준보다 숨이 많이 섞여요`,'성대가 덜 붙었어요. 숨을 더 내보내지 말고 아끼면서, 작게라도 또렷하게 내세요.']);
  else if(h!=null&&h<=-4)D.push(['bad',`기준보다 목으로 눌러요`,'목에 힘이 들어갔어요. 크기를 줄이고 "하" 한숨처럼 가볍게 다시 시작하세요.']);
  const cpp=d('cpp');if(cpp!=null&&cpp<=-0.4)D.push(['warn','기준보다 소리가 흐려요','소리의 결이 덜 또렷해요. 시작을 또렷하게, 숨과 소리를 함께 내세요.']);
  if(r.vibExt!=null&&r.vibExt>=25&&a.vibExt!=null&&a.vibExt<15)D.push(['warn','기준에 있던 고른 떨림이 사라졌어요','목을 붙잡고 있어요. 턱과 혀의 힘을 빼고 숨을 흘려 보내세요.']);
  else if(r.vibRate!=null&&a.vibRate!=null&&Math.abs(a.vibRate-r.vibRate)>=1)D.push(['warn',`떨림이 기준보다 ${a.vibRate>r.vibRate?'빨라요':'느려요'} (지금은 1초에 ${a.vibRate.toFixed(1)}번, 기준은 ${r.vibRate.toFixed(1)}번)`,a.vibRate>r.vibRate?'빨라지는 건 몸에 힘이 들어갔다는 신호예요. 힘을 빼세요.':'느려지는 건 숨 받침이 풀렸다는 신호예요. 옆구리로 버티세요.']);
  if(r.F2!=null&&a.F2!=null&&(r.f0||0)<360&&a.F2>r.F2*1.12)D.push(['warn','모음이 옆으로 벌어졌을 수 있어요 (참고)','같은 모음인데 기준보다 소리가 납작하고 밝아졌어요. 입꼬리를 당기지 말고 세로로 여세요.']);
  return D;}
function nbAfterTake(s,d,opt){const box=$('refBox');if(!box)return;if(!s||!s.ok||opt.mode!=='take'){box.innerHTML='';return;}
  const st=pickStats(s),v=opt.voice;
  const ref=NB.refs.filter(r=>r.kind==='take'&&r.voice===v&&r.vowel===opt.vowel&&Math.abs(r.midi-opt.targetMidi)<=2).sort((a,b)=>Math.abs(a.midi-opt.targetMidi)-Math.abs(b.midi-opt.targetMidi)||b.ts-a.ts)[0];
  let h='';
  if(ref){const D=cmpTake(st,ref.stats||{}),bad=D.filter(x=>x[0]==='bad').length;
    const verdict=!D.length?['good','기준 소리와 같은 소리예요']:bad?['bad','기준 소리와 다른 소리예요']:['warn','기준 소리와 거의 같아요'];
    h+=`<div class="ref-cmp ${verdict[0]}"><div class="ref-h"><div><div class="eyebrow">내 기준 소리와 비교 · ${escH(refName(ref))}</div><b>${verdict[1]}</b></div>
      <div class="row"><button class="btn sm" data-ab="ref">기준</button><button class="btn sm" data-ab="me">방금</button><button class="btn sm primary" data-ab="both">번갈아 듣기</button></div></div>
      ${D.length?`<ul class="ref-d">${D.map(x=>`<li class="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></li>`).join('')}</ul>`:'<p class="hint" style="margin:6px 0 0">울림, 성대가 붙는 정도, 또렷함, 떨림이 기준과 비슷해요. 지금 몸의 느낌을 기억해 두세요.</p>'}
      ${ref.cues&&ref.cues.length||ref.memo?`<div class="prep-ref"><span class="hint">그때 적은 느낌</span>${ref.cues&&ref.cues.length?`<div class="prep-feel">${ref.cues.map(c=>`<i>${escH(c)}</i>`).join('')}</div>`:''}${ref.memo?`<p>"${escH(ref.memo)}"</p>`:''}</div>`:''}</div>`;}
  const good=d.score>=75;
  h+=`<details class="ref-save"${!ref&&good?' open':''}><summary><b>${ref?'이 소리를 새 기준으로':'이 소리를 기준으로 저장'}</b> <span class="hint">${good?'앱이 좋다고 잰 소리예요. 그때의 느낌을 함께 적어 두세요.':'아직 고칠 곳이 보여요 (기준 소리는 75점 이상일 때 저장하기를 권해요).'}</span></summary>
    <div class="feel-chips">${FEEL.map(f=>`<button class="chip" data-feel="${escH(f)}">${escH(f)}</button>`).join('')}</div>
    <textarea id="refMemo" rows="2" placeholder="어떻게 불렀나요? 몸의 느낌으로 (예: 뒷목이 길어지고, 소리가 이마 앞으로 나가는 느낌)"></textarea>
    <button class="btn sm primary" id="refSaveBtn" style="margin-top:8px">기준 소리로 저장</button></details>
    <button class="btn sm ghost" data-goto="setup" style="margin-top:4px">음마다 쌓인 내 기록 보기</button>`;
  box.innerHTML=h;
  box.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>{const a=b.dataset.ab,ru=refUrl(ref),mu=S.takeUrl;nbPlay(a==='ref'?[ru]:a==='me'?[mu]:[ru,mu]);});
  box.querySelectorAll('[data-feel]').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
  box.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{go(b.dataset.goto);setTimeout(()=>{const c=$('vmCard');if(c)c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});},120);});
  $('refSaveBtn').onclick=async()=>{let blob=null;try{if(S.takeUrl)blob=await (await fetch(S.takeUrl)).blob();}catch(e){}
    const cues=[...box.querySelectorAll('[data-feel].on')].map(b=>b.dataset.feel);
    try{await nbPut({id:'t'+Date.now().toString(36),ts:Date.now(),kind:'take',voice:v,vowel:opt.vowel,midi:opt.targetMidi,score:d.score,stats:st,cues,memo:$('refMemo').value.trim().slice(0,300),blob});
      toast(`${noteKo(opt.targetMidi)} "${VOWEL_KO[opt.vowel]}" 기준 소리를 저장했어요. 다음 녹음부터 비교해 드려요.`,'good',4000);nbAfterTake(s,d,opt);}
    catch(e){toast('이 브라우저에서는 녹음을 저장하지 못했어요','bad');}};}

/* ---------- 곡 연습: 기준 녹음과 비교 + 저장 ---------- */
function nbAfterSong(R,P,song){const box=$('sgRefBox');if(!box)return;const v=$('voice').value,pv=$('sgPhrase').value;
  const ref=NB.refs.find(r=>r.kind==='song'&&r.songId===song.id&&r.voice===v&&r.phrase===pv);let h='';
  if(ref){const dd=R.total-ref.score,notes=[];
    R.ph.forEach(p=>{const q=(ref.ph||[]).find(x=>x.k===p.k);if(!q)return;
      if(p.st.ring!=null&&q.ring!=null&&p.st.ring-q.ring<=-4)notes.push(`구절 ${p.k+1}: 울림이 기준보다 약해요`);
      if(p.st.h1h2!=null&&q.h1h2!=null&&Math.abs(p.st.h1h2-q.h1h2)>=4)notes.push(`구절 ${p.k+1}: 기준보다 ${p.st.h1h2>q.h1h2?'바람이 더 섞여요':'목으로 더 눌러요'}`);});
    h+=`<div class="ref-cmp ${dd>=-3&&!notes.length?'good':'warn'}"><div class="ref-h"><div><div class="eyebrow">기준 녹음과 비교 · ${ref.score}점</div><b>${dd>0?`기준보다 ${dd}점 높아요`:dd<0?`기준보다 ${-dd}점 낮아요`:'기준과 점수가 같아요'}${notes.length?'':' · 소리의 느낌도 기준과 같아요'}</b></div>
      <div class="row"><button class="btn sm" data-ab="ref">기준</button><button class="btn sm" data-ab="me">방금</button></div></div>
      ${notes.length?`<ul class="ref-d">${notes.map(n=>`<li class="warn"><b>${n}</b></li>`).join('')}</ul>`:''}${ref.memo?`<div class="prep-ref"><span class="hint">그때 적은 느낌</span><p>"${escH(ref.memo)}"</p></div>`:''}</div>`;}
  h+=`<details class="ref-save"><summary><b>${ref?'이번 녹음을 새 기준으로':'이번 녹음을 기준으로 저장'}</b> <span class="hint">같은 곡·같은 구절을 다음에 부르면 비교해 드려요</span></summary>
    <textarea id="sgRefMemo" rows="2" placeholder="이번에 어떻게 불렀나요? (예: 2구절 꼭대기에서 오로 덮으니 편했다)"></textarea><button class="btn sm primary" id="sgRefSave" style="margin-top:8px">기준으로 저장</button></details>`;
  box.innerHTML=h;
  const myUrl=()=>P.takeUrl||SG.takeUrl;
  box.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>nbPlay([b.dataset.ab==='ref'?refUrl(ref):myUrl()]));
  $('sgRefSave').onclick=async()=>{let blob=null;try{if(myUrl())blob=await (await fetch(myUrl())).blob();}catch(e){}
    try{await nbReplace(ref&&ref.id,{id:'s'+Date.now().toString(36),ts:Date.now(),kind:'song',songId:song.id,title:song.title.slice(0,40),phrase:pv,voice:v,score:R.total,memo:$('sgRefMemo').value.trim().slice(0,300),
        ph:R.ph.map(p=>({k:p.k,sc:p.sc,ring:p.st.ring,h1h2:p.st.h1h2,cpp:p.st.cpp})),blob});toast('이번 녹음을 기준으로 저장했어요','good');nbAfterSong(R,P,song);}
    catch(e){toast('이 브라우저에서는 녹음을 저장하지 못했어요','bad');}};}

/* ---------- 노트 화면 ---------- */
function renderNotes(){const el=$('nbRules');if(!el)return;const R=nbRules();
  el.innerHTML=R.map((r,i)=>`<div class="nb-rule${r.on?'':' off'}"><label class="chk"><input type="checkbox" data-on="${i}" aria-label="${escH(r.t)} 규칙 쓰기"${r.on?' checked':''}></label>
    <div class="nb-rt"><div><b>${escH(r.t)}</b><span class="tag">${W_KO[r.w]||'언제나'}</span></div><p>${escH(r.d)}</p></div>
    <div class="nb-ra"><button class="btn sm icon ghost" data-up="${i}" aria-label="위로" title="위로"${i?'':' disabled'}>↑</button><button class="btn sm ghost" data-edit="${i}">고치기</button><button class="btn sm ghost" data-del="${i}">지우기</button></div></div>`).join('')||'<p class="hint">규칙이 없어요. 아래에서 더하세요.</p>';
  el.querySelectorAll('[data-on]').forEach(b=>b.onchange=()=>{const R=nbRules();R[+b.dataset.on].on=b.checked;nbSaveRules(R);});
  el.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const R=nbRules(),i=+b.dataset.up;[R[i-1],R[i]]=[R[i],R[i-1]];nbSaveRules(R);});
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const R=nbRules(),r=R[+b.dataset.del];if(!r||!confirm(`"${r.t}" 규칙을 지울까요?`))return;R.splice(+b.dataset.del,1);nbSaveRules(R);});
  el.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const R=nbRules(),r=R[+b.dataset.edit];$('nbRuleT').value=r.t;$('nbRuleD').value=r.d;$('nbRuleW').value=r.w;$('nbRuleAdd').dataset.edit=r.id;$('nbRuleAdd').textContent='고친 내용 저장';$('nbRuleT').focus();});
  $('nbQuick').innerHTML=RULE_QUICK.map(([t,d])=>`<button class="chip" data-qt="${escH(t)}" data-qd="${escH(d)}">${escH(t)}</button>`).join('');
  $('nbQuick').querySelectorAll('[data-qt]').forEach(b=>b.onclick=()=>{$('nbRuleT').value=b.dataset.qt;$('nbRuleD').value=b.dataset.qd;$('nbRuleD').focus();});
  const rf=$('nbRefs');
  rf.innerHTML=NB.refs.length?NB.refs.map(r=>`<div class="nb-ref"><div class="nb-rh"><div><b>${escH(refName(r))}</b><span class="hint">${r.kind==='song'?'노래':'한 음'} · ${VOICES[r.voice]?VOICES[r.voice].name:''} · ${new Date(r.ts).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})}</span></div>
      <div class="row"><button class="btn sm" data-play="${r.id}"${r.blob?'':' disabled'}><svg class="i"><use href="#i-play"/></svg>듣기</button><button class="btn sm ghost" data-rdel="${r.id}">지우기</button></div></div>
      ${r.cues&&r.cues.length?`<div class="prep-feel">${r.cues.map(c=>`<i>${escH(c)}</i>`).join('')}</div>`:''}
      <textarea rows="2" data-memo="${r.id}" placeholder="그때의 느낌 (몸·숨·공간)">${escH(r.memo||'')}</textarea></div>`).join(''):
    '<p class="muted">아직 없어요. <b>한 음 자세히</b>나 <b>노래</b>에서 좋게 나온 녹음 아래의 "기준으로 저장"을 누르세요.</p>';
  rf.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>nbPlay([refUrl(NB.refs.find(r=>r.id===b.dataset.play))]));
  rf.querySelectorAll('[data-rdel]').forEach(b=>b.onclick=()=>{if(confirm('이 기준 소리를 지울까요? 녹음도 함께 지워져요.'))nbDel(b.dataset.rdel);});
  rf.querySelectorAll('[data-memo]').forEach(t=>t.onchange=async()=>{const r=NB.refs.find(r=>r.id===t.dataset.memo);if(!r)return;r.memo=t.value.trim().slice(0,300);try{await nbTx('readwrite',st=>st.put(r));renderPrep();toast('메모를 고쳤어요','good');}catch(e){toast('메모를 저장하지 못했어요','bad');}});
  const E=load('bc_ear',{n:0,ok:0});$('nbEar').textContent=E.n?`귀 훈련 ${E.n}문제 가운데 ${E.ok}개를 맞혔어요`:'귀 훈련을 아직 안 했어요';}
function nbRenderAll(){renderPrep();if(typeof window.myRecSync==='function')window.myRecSync();if($('t-notes')&&$('t-notes').classList.contains('on'))renderNotes();}
function nbEditClear(){const b=$('nbRuleAdd');delete b.dataset.edit;b.textContent='더하기';}
$('nbRuleAdd').onclick=()=>{const t=$('nbRuleT').value.trim(),d=$('nbRuleD').value.trim();if(!t)return toast('짧은 제목을 적어 주세요','warn');
  const R=nbRules(),b=$('nbRuleAdd'),ei=b.dataset.edit!=null?R.findIndex(x=>x.id===b.dataset.edit):-1;if(ei>=0)Object.assign(R[ei],{t:t.slice(0,20),d:d.slice(0,160),w:$('nbRuleW').value});
  else R.push({id:'m'+Date.now().toString(36),t:t.slice(0,20),d:d.slice(0,160),w:$('nbRuleW').value,on:true,mine:true});
  delete b.dataset.edit;b.textContent='더하기';$('nbRuleT').value='';$('nbRuleD').value='';nbSaveRules(R);renderNotes();};
$('nbRuleReset').onclick=()=>{if(!confirm('기본 규칙으로 되돌릴까요? 직접 더한 규칙은 지워져요.'))return;store('bc_rules',null);nbEditClear();nbRenderAll();renderNotes();};

/* ---------- 귀 훈련: 어느 쪽이 옳은 소리? ---------- */
const EAR_SET={easy:['pressed','breathy','wobble','bleat'],hard:['noring','straight','collapse','pressed','breathy']};
const EAR_TIP={pressed:'딱딱하고 빽빽하게 짜내는 소리예요. 얇고 날이 서 있어요.',breathy:'소리 뒤에 "스—" 하는 바람이 붙어서 흐려요.',wobble:'음이 느리고 크게 출렁여서 음정이 흔들려 들려요.',
  bleat:'염소 울음처럼 들려요. 목과 턱에 힘이 들어간 소리예요.',noring:'곱지만 멀리 뻗지 않아요. 좋은 소리에 있는 "앵" 하는 반짝임이 없어요.',
  straight:'떨림이 전혀 없이 굳은 소리예요. 합창에서 소리를 맞출 때 쓰는 곧은 소리와 비슷하지만, 혼자 부를 때는 굳어 들려요.',collapse:'처음은 괜찮다가 뒤로 갈수록 작아지고 처져요. 숨 받침이 풀린 소리예요.'};
function earMidi(){const v=$('voice').value,V=VOICES[v];
  if(!V.female&&typeof lvZone==='function'){const z=lvZone();return z.p1-2+Math.floor(Math.random()*(z.p2-z.p1+4));}
  return V.def-2+Math.floor(Math.random()*7);}
function earTone(kind,t){const c=ensureCtx();return buildTone(c,{midi:NB.ear.midi,vowel:NB.ear.vowel,voice:$('voice').value,kind,dur:1.8},t,S.master);}
function earPlayPair(){if(window.SoundGuard)SoundGuard.stopAll('ear');const c=ensureCtx(),E=NB.ear,t=c.currentTime+0.1;earTone(E.A,t);earTone(E.B,t+2.4);
  $('earRes').innerHTML=`<span class="hint">A 다음에 B 순서로 들려 드려요 (${noteKo(E.midi)} · "${VOWEL_KO[E.vowel]}")</span>`;}
function earNew(){const lv=$('earLv').value,set=EAR_SET[lv],bad=set[Math.floor(Math.random()*set.length)],goodA=Math.random()<0.5;
  NB.ear={midi:earMidi(),vowel:['a','o','e'][Math.floor(Math.random()*3)],A:goodA?'good':bad,B:goodA?bad:'good',bad,ans:goodA?'A':'B',done:false};
  document.querySelectorAll('[data-ear]').forEach(b=>b.disabled=false);earPlayPair();}
$('earPlay').onclick=()=>{if(!NB.ear||NB.ear.done)earNew();else earPlayPair();};
document.querySelectorAll('[data-ear]').forEach(b=>b.onclick=()=>{const E=NB.ear;if(!E||E.done)return;E.done=true;const ok=b.dataset.ear===E.ans;
  const S0=load('bc_ear',{n:0,ok:0});S0.n++;if(ok)S0.ok++;store('bc_ear',S0);
  $('earRes').innerHTML=`<div class="ear-ans ${ok?'good':'bad'}"><b>${ok?'맞았어요!':'아쉬워요.'} 좋은 소리는 ${E.ans}였어요.</b><p>다른 쪽은 <b>${KINDS[E.bad].name}</b> — ${EAR_TIP[E.bad]}</p>
    <div class="row"><button class="btn sm" data-k="good">좋은 소리 다시 듣기</button><button class="btn sm" data-k="bad">고칠 소리 다시 듣기</button><button class="btn sm primary" id="earNext">다음 문제</button></div></div>`;
  $('earRes').querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{if(window.SoundGuard)SoundGuard.stopAll('ear');earTone(x.dataset.k==='good'?'good':E.bad,ensureCtx().currentTime+0.05);});
  $('earNext').onclick=earNew;document.querySelectorAll('[data-ear]').forEach(x=>x.disabled=true);
  $('earScore').textContent=`지금까지 ${S0.n}문제 가운데 ${S0.ok}개를 맞혔어요`;});

/* ---------- 시작 ---------- */
async function nbInit(){document.querySelectorAll('.nb-how [data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));
  new MutationObserver(()=>{const v=document.querySelector('.app').dataset.v;if(v==='notes')renderNotes();renderPrep();}).observe(document.querySelector('.app'),{attributes:true,attributeFilter:['data-v']});
  await nbLoad();renderPrep();if(document.querySelector('.app').dataset.v==='notes')renderNotes();const E=load('bc_ear',null);if(E&&E.n)$('earScore').textContent=`지금까지 ${E.n}문제 가운데 ${E.ok}개를 맞혔어요`;
  document.querySelectorAll('[data-ear]').forEach(b=>b.disabled=true);
  ['voice','note','vowel','sgSel','sgKey','lvFach'].forEach(id=>{const e=$(id);if(e)e.addEventListener('change',()=>setTimeout(renderPrep,0));});
}

/* ---------- 보이스 맵: 음마다 점수·울림·문제를 쌓아 "어디까지 편하고 어디서 무너지는지" ---------- */
const VM_LABEL={break:'끊김',push:'밀어 올림',loud:'질러 올라감',thin:'뒤집힘',ring:'울림 잃음',flat:'음 모자람',sharp:'음 뜸',pressed:'눌림',breathy:'바람',support:'숨 받침 모자람',throat:'목에 힘',pitch:'음정',straight:'곧은 소리',wobble:'넓은 흔들림',bleat:'빠른 떨림',onsetH:'바람 먼저',onsetB:'딱딱한 시작',larynx:'목이 올라감',dark:'어두움',vibirr:'고르지 않은 떨림',noisy:'잡음',vib:'떨림',camChest:'어깨로 숨 쉼',camChin:'턱 들림',camJaw:'입 작음',camSpread:'입 벌어짐',camShoulderSing:'어깨 굳음'};
function vmAdd(midi,score,ring,issues,src){if(midi==null||score==null)return;const M=load('bc_vmap',{}),k=String(Math.round(midi)),a=M[k]=M[k]||[];
  a.push({t:Date.now(),sc:Math.round(score),r:ring!=null&&isFinite(ring)?+ring.toFixed(1):null,i:(issues||[]).slice(0,4),s:src==='lesson'?'l':'t'});if(a.length>24)a.splice(0,a.length-24);store('bc_vmap',M);
  if($('t-setup')&&$('t-setup').classList.contains('on'))renderVmap();}
function renderVmap(){const el=$('vmMap');if(!el)return;const M=load('bc_vmap',{}),ks=Object.keys(M).map(Number).filter(k=>M[k].length).sort((a,b)=>a-b);
  if(!ks.length){el.innerHTML='<p class="muted">아직 기록이 없어요. "한 음 자세히"나 단계별 레슨을 하면 음마다 쌓여요.</p>';$('vmText').hidden=true;return;}
  const lo=ks[0],hi=ks[ks.length-1],z=typeof lvZone==='function'?lvZone():null,cols=[];
  for(let m=lo;m<=hi;m++){const a=M[m]||[],rec=a.slice(-8),sc=rec.length?Math.round(mean(rec.map(x=>x.sc))):null,cnt={};rec.forEach(x=>x.i.forEach(k=>cnt[k]=(cnt[k]||0)+1));
    const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];cols.push({m,sc,n:a.length,top:top&&top[1]>=2?top[0]:null});}
  el.innerHTML=`<div class="vm">${cols.map(c=>`<div class="vm-c${z&&c.m>=z.p1&&c.m<=z.p2?' pz':''}" title="${noteKo(c.m)}${c.sc!=null?` · 요즘 평균 ${c.sc}점 · ${c.n}번 불렀어요`:' · 기록 없음'}${c.top?' · 자주 나온 문제: '+(VM_LABEL[c.top]||'여러 문제'):''}">
    <div class="vm-b"><i style="height:${c.sc!=null?Math.max(6,c.sc):0}%;background:${c.sc==null?'transparent':c.sc>=75?'var(--green)':c.sc>=55?'var(--gold)':'var(--rose)'}"></i></div>
    <span class="vm-n">${noteKo(c.m).replace(/(\d)$/,'<sub>$1</sub>')}</span>${c.top?`<span class="vm-i">${escH((VM_LABEL[c.top]||'여러 문제').slice(0,4))}</span>`:''}</div>`).join('')}</div>
    <p class="hint" style="margin:6px 0 0">막대는 그 음을 요즘 여덟 번 부른 평균 점수예요. 테두리는 지금 정해 둔 소리가 바뀌는 구간이고, 아래 글자는 자주 나온 문제예요.</p>`;
  const ok=cols.filter(c=>c.sc!=null&&c.sc>=75&&c.n>=2).map(c=>c.m),bad=cols.find(c=>c.sc!=null&&c.n>=2&&c.sc<60&&(!ok.length||c.m>Math.min(...ok)));
  let t='';if(ok.length)t+=`<p><b>편하게 나는 구간</b> ${noteKo(Math.min(...ok))}–${noteKo(Math.max(...ok))} (두 번 이상 불러서 75점 이상 나온 음)</p>`;
  if(bad)t+=`<p><b>무너지기 시작하는 음</b> ${noteKo(bad.m)}${bad.top?` — 자주 나온 문제: ${VM_LABEL[bad.top]||'여러 문제'}`:''}</p>`;
  // 고음이 좋아지는가: 소리가 바뀌는 구간 위 음들의 처음 절반 vs 최근 절반
  if(z){const up=ks.filter(k=>k>=z.p2-1).flatMap(k=>M[k]);if(up.length>=8){up.sort((a,b)=>a.t-b.t);const h=Math.floor(up.length/2),a0=mean(up.slice(0,h).map(x=>x.sc)),a1=mean(up.slice(h).map(x=>x.sc));
    t+=`<p><b>${noteKo(z.p2-1)} 위 고음</b> 처음에는 ${Math.round(a0)}점, 요즘은 ${Math.round(a1)}점이에요 ${a1-a0>=5?'(좋아지고 있어요)':a1-a0<=-5?'(나빠졌어요. 쉬어 가세요)':'(비슷해요)'}</p>`;}}
  t+=`<p class="hint" style="margin:6px 0 0">목소리 종류(테너·알토 같은 것)는 가장 높은 음이 아니라 <b>편한 구간의 가운데</b>와 <b>소리가 바뀌는 자리</b>를 보고 정해요. 몇 주 쌓인 뒤에 보는 것이 정확하고, 이 앱만으로 딱 잘라 말하지는 않아요.</p>`;
  $('vmText').hidden=false;$('vmText').innerHTML=t;}
new MutationObserver(()=>{if(document.querySelector('.app').dataset.v==='setup')renderVmap();}).observe(document.querySelector('.app'),{attributes:true,attributeFilter:['data-v']});

/* ---------- 레슨 녹음 분석 → 규칙·코스 ---------- */
const MY_RULES=[
  {id:'a1',w:'all',t:'따뜻한 숨으로 첫 소리',d:'손바닥에 김을 불듯 따뜻한 숨을 먼저 흘려보내요. 소리를 억지로 내려 하지 말고, 첫 소리부터 밀지 않아요.'},
  {id:'a2',w:'all',t:'같은 크기로',d:'올라갈수록 소리가 커지는 버릇이 있어요(녹음에서 찾음). 꼭대기 음도 아래 음과 같은 크기로 내고, 귀보다 앱이 알려 주는 말로 확인해요.'},
  {id:'a3',w:'all',t:'턱·어깨 힘 빼기',d:'입과 턱 모양을 굳게 잡지 않아요. 어깨는 내려놓고, 턱은 툭 떨어뜨려 모음에 따라 움직이게 둬요.'},
  {id:'a4',w:'high',t:'E4부터 덮기',d:'E4부터 음이 처지고 울림이 빠져요(녹음에서 찾음). 소리를 키우는 대신 모음을 "어·오" 쪽으로 좁히고, 음은 위에서 떠올려요.'},
  {id:'a5',w:'all',t:'끝 음에서 힘 놓기',d:'한 구절이 끝나면 배 힘을 툭 놓았다가, 다시 몸통을 넓히며 들이쉬어요.'}];
function myRecInit(){const g=$('myRecGo'),r=$('myRecRules');if(!g)return;
  g.onclick=()=>{if(typeof crsStart==='function')crsStart('mine');};
  const sync=window.myRecSync=()=>{const R=nbRules(),has=MY_RULES.every(m=>R.some(x=>x.id===m.id));r.disabled=has;r.textContent=has?'내 규칙에 들어 있어요':'선생님 말씀과 녹음에서 찾은 것을 내 규칙에 넣기';};
  r.onclick=()=>{const R=nbRules();MY_RULES.forEach(m=>{if(!R.some(x=>x.id===m.id))R.push({...m,on:true,mine:true});});
    // 기본 "시작" 규칙은 입냄새 규칙과 겹치므로 끔
    const st=R.find(x=>x.id==='r3');if(st)st.on=false;nbSaveRules(R);renderNotes();sync();toast('"부르기 전에"에 다섯 가지를 넣었어요','good');};
  sync();}
myRecInit();
