/* 벨칸토 코치 — 소리 구분 연습 세션 BCEar (2026-12-10 소리 준비)
   화면 없이 돌아가는 문제 내기·채점·적응형 난이도·기록. 새 디자인은 아래 흐름만 화면에 이어 붙이면 된다:
     const ses=BCEar.start('ab',{voice:'tenor'});      // 세션 시작
     const q=ses.next();  q.prompt, q.choices[{id,label}], q.play(), q.replay(id)
     const r=ses.answer(id);  r.ok, r.correct, r.explain, r.hear[{label,play}]   // 맞힘 여부와 다시 듣기
     ses.done, ses.progress(), ses.summary()            // 끝·진행·결과(종류별 정답률·귀 민감도)
     BCEar.types(), BCEar.stats(), BCEar.reset()
   세션 종류:
     ab       어느 쪽이 좋은 소리? (A/B) — 문제 정도를 맞힐수록 약하게(2번 맞히면 약하게, 1번 틀리면 세게)
     name     이 소리는 무엇? (좋은 소리·눌림·숨 섞임·워블·염소 떨림·직선음·울림 없음 중 고르기)
     voice    어느 성부? (소프라노·알토·테너·베이스, hard는 6성부·같은 음높이)
     pitch    두 피아노 음 중 어느 쪽이 높은가? — 차이를 100 cent에서 5 cent까지 줄여 감
     interval 두 음 사이 거리(음정) 맞히기
   필요: soundkit.js(BCSound). 기록은 localStorage 'bc_ear2'. */
"use strict";
(function(){
  if(window.BCEar)return;
  const B=()=>window.BCSound;
  const rnd=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const KEY='bc_ear2',load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return{};}},save=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}};

  const FAULT={
    pressed:{name:'목을 누른 소리',short:'눌림',tip:'딱딱하고 빽빽하게 짜내는 소리예요. 얇고 날이 서 있고, 떨림이 거의 없어요.',fix:'소리를 반으로 줄이고 "하" 하듯 가볍게 시작해 보세요.'},
    breathy:{name:'숨이 새는 소리',short:'숨 섞임',tip:'소리 뒤에 "스—" 하는 바람이 붙어서 흐려요. 시작 전에 숨이 먼저 나가요.',fix:'"응" 하고 가볍게 성대를 붙인 뒤 그 느낌 그대로 모음으로 열어 보세요.'},
    wobble:{name:'워블(느리고 넓은 흔들림)',short:'워블',tip:'음이 느리고 크게 출렁여서 음정이 흔들려 들려요.',fix:'작은 소리로 길게 끌며 숨 흐름을 고르게 — 메사 디 보체 연습.'},
    bleat:{name:'염소 떨림(빠른 떨림)',short:'염소 떨림',tip:'잘고 빠르게 떨려서 염소 울음처럼 들려요. 목과 턱에 힘이 들어간 소리예요.',fix:'턱을 손으로 받치고 혀끝을 아랫니 뒤에 둔 채, 떨림을 일부러 멈췄다 풀어 보세요.'},
    straight:{name:'직선음(떨림 없음)',short:'직선음',tip:'떨림이 전혀 없이 굳은 소리예요. 합창에서 쓰는 곧은 소리와 비슷하지만 혼자 부를 때는 굳어 들려요.',fix:'후두를 편하게 내려 두고 "우"로 길게 끌면서 숨을 계속 흘려 보세요.'},
    noring:{name:'울림 없는 소리',short:'울림 없음',tip:'곱지만 멀리 뻗지 않아요. 좋은 소리에 있는 "앵" 하는 반짝임이 없어요.',fix:'"응"이나 "냐"로 앞쪽 울림을 찾은 뒤 모음을 열어 보세요.'},
    collapse:{name:'호흡 지지가 무너지는 소리',short:'지지 무너짐',tip:'처음은 괜찮다가 뒤로 갈수록 작아지고 처져요.',fix:'들숨을 옆구리까지 채우고, 내쉴 때 갈비뼈를 천천히 내려 보세요.'}};
  const GOOD_TIP='성대가 부드럽게 끝까지 닫히고, "앵" 하는 반짝이는 울림과 초당 5~6회의 고른 떨림이 있어요.';
  const LEVELS={easy:['pressed','breathy','wobble','bleat'],normal:['pressed','breathy','wobble','bleat','straight'],hard:['pressed','breathy','wobble','bleat','straight','noring']};
  const IV=[[1,'단2도','반음'],[2,'장2도','온음'],[3,'단3도'],[4,'장3도'],[5,'완전4도'],[7,'완전5도'],[9,'장6도'],[12,'옥타브']];

  /* 성부별 문제 낼 음: 그 성부 편한 음역(기본음 ±3) */
  const midiFor=v=>{const V=VOICES[v];return V.def-3+Math.floor(Math.random()*7);};

  /* 2번 맞히면 한 칸 어렵게, 1번 틀리면 한 칸 쉽게(2-down-1-up, 정답률 약 71% 지점에 모임). 뒤집힌 지점들 평균 = 문턱 */
  function stair(start,min,max,factor){return{v:start,min,max,f:factor,run:0,dir:0,rev:[],
    step(ok){const s=this;if(ok){if(++s.run>=2){s.run=0;if(s.dir===1)s.rev.push(s.v);s.dir=-1;s.v=Math.max(s.min,s.v*s.f);}}
      else{s.run=0;if(s.dir===-1)s.rev.push(s.v);s.dir=1;s.v=Math.min(s.max,s.v/s.f);}},
    thr(){const r=this.rev.slice(-6);return r.length?r.reduce((a,b)=>a+b,0)/r.length:null;}};}

  const TYPES={
    ab:{name:'좋은 소리 고르기',desc:'두 소리 중 좋은 성악 소리를 골라요. 맞힐수록 문제 소리가 미묘해져요.',n:12},
    name:{name:'소리 이름 맞히기',desc:'한 소리를 듣고 어떤 소리인지 골라요(좋은 소리일 수도 있어요).',n:10},
    voice:{name:'성부 맞히기',desc:'소프라노·알토·테너·베이스 중 어느 성부인지 골라요.',n:8},
    pitch:{name:'음높이 구분',desc:'두 피아노 음 중 어느 쪽이 높은지 골라요. 차이가 점점 작아져요.',n:20},
    interval:{name:'음정 듣기',desc:'두 음 사이가 얼마나 떨어져 있는지 골라요.',n:10}};

  function start(type,o={}){
    if(!TYPES[type])throw new Error('모르는 세션: '+type);
    const voiceId=o.voice||'tenor',lvl=o.level||'normal',N=o.n||TYPES[type].n,set=o.kinds||LEVELS[lvl]||LEVELS.normal;
    const ses={type,voice:voiceId,level:lvl,n:N,i:0,ok:0,done:false,log:[],cur:null,
      st:{},pitchSt:stair(100,3,200,0.7)};
    set.forEach(k=>ses.st[k]=stair(1,0.15,1,0.75));
    const play=(f)=>{B().stop();return f();};

    function makeQ(){const i=ses.i;let q;
      if(type==='ab'){const k=rnd(set),sev=+ses.st[k].v.toFixed(3),m=midiFor(voiceId),vw=rnd(['a','o','e']),goodA=Math.random()<0.5;
        const pA=()=>B().voice.example(voiceId,{kind:goodA?'good':k,sev:goodA?null:sev,midi:m,vowel:vw,dur:1.8}),
              pB=at=>B().voice.example(voiceId,{kind:goodA?k:'good',sev:goodA?sev:null,midi:m,vowel:vw,dur:1.8,at});
        q={prompt:'A와 B 중 좋은 소리는?',choices:[{id:'A',label:'A'},{id:'B',label:'B'}],answer:goodA?'A':'B',kind:k,sev,midi:m,vowel:vw,
          play:()=>play(()=>{const t=pA();return pB(t+0.6);}),replay:id=>play(()=>id==='A'?pA():pB()),
          explain:()=>`좋은 소리는 ${goodA?'A':'B'}였어요. 다른 쪽은 ${FAULT[k].name}${sev<0.99?`(정도 ${Math.round(sev*100)}%)`:''} — ${FAULT[k].tip}`,
          hear:[{label:'좋은 소리',play:()=>play(()=>B().voice.example(voiceId,{kind:'good',midi:m,vowel:vw,dur:1.8}))},{label:FAULT[k].short,play:()=>play(()=>B().voice.example(voiceId,{kind:k,sev,midi:m,vowel:vw,dur:1.8}))}]};}
      else if(type==='name'){const pool=['good',...set],k=Math.random()<0.25?'good':rnd(set),m=midiFor(voiceId),vw=rnd(['a','o']);
        const p=()=>B().voice.example(voiceId,{kind:k,midi:m,vowel:vw,dur:2.2});
        q={prompt:'이 소리는 어떤 소리일까요?',choices:pool.map(id=>({id,label:id==='good'?'좋은 소리':FAULT[id].short})),answer:k,kind:k,midi:m,
          play:()=>play(p),replay:()=>play(p),explain:()=>k==='good'?`좋은 소리였어요 — ${GOOD_TIP}`:`${FAULT[k].name}였어요 — ${FAULT[k].tip} 고치는 법: ${FAULT[k].fix}`,
          hear:[{label:'방금 소리',play:()=>play(p)},{label:'좋은 소리와 견주기',play:()=>play(()=>B().voice.compare(voiceId,k==='good'?rnd(set):k,{midi:m,vowel:vw,dur:1.6}))}]};}
      else if(type==='voice'){const pool=lvl==='hard'?B().voice.order:['soprano','alto','tenor','bass'],v=rnd(pool),V=VOICES[v];
        /* hard: 같은 성별 안에서 같은 음높이(음색으로만), 그 밖: 그 성부의 편한 음역에서 짧은 음계 */
        const shared=V.female?65:52,m=lvl==='hard'?shared:V.def-4;
        const p=()=>lvl==='hard'?B().voice.example(v,{midi:m,vowel:'a',dur:2.4}):B().voice.demo(v,{root:m,piano:false,step:0.45});
        q={prompt:lvl==='hard'?'같은 높이로 부른 소리예요. 어느 성부일까요?':'어느 성부의 소리일까요?',choices:pool.map(id=>({id,label:VOICES[id].name})),answer:v,midi:m,
          play:()=>play(p),replay:()=>play(p),explain:()=>{const T=B().voice.types().find(t=>t.id===v);return`${T.name}였어요 — ${T.desc}, 음역 ${T.rangeKo}. ${T.timbre}.`;},
          hear:pool.map(id=>({label:VOICES[id].name,play:()=>play(()=>lvl==='hard'?B().voice.example(id,{midi:VOICES[id].female===V.female?m:VOICES[id].def,vowel:'a',dur:2.4}):B().voice.demo(id,{piano:false,step:0.45}))}))};}
      else if(type==='pitch'){const c=+ses.pitchSt.v.toFixed(1),base=(VOICES[voiceId].def)+Math.floor(Math.random()*5)-2,up=Math.random()<0.5;
        const p=()=>{const t=B().piano.note(base,{dur:1});return B().piano.note(base+(up?c:-c)/100,{at:t+0.25,dur:1});};
        q={prompt:'두 번째 음이 첫 번째보다…',choices:[{id:'up',label:'높아요'},{id:'down',label:'낮아요'}],answer:up?'up':'down',cents:c,midi:base,
          play:()=>play(p),replay:()=>play(p),explain:()=>`두 번째 음이 ${c.toFixed(0)} cent ${up?'높았어요':'낮았어요'}(반음 = 100 cent).`,hear:[{label:'다시 듣기',play:()=>play(p)}]};}
      else if(type==='interval'){const pool=lvl==='easy'?IV.filter(x=>[2,4,7,12].includes(x[0])):IV,iv=rnd(pool),base=VOICES[voiceId].def-5+Math.floor(Math.random()*4),harm=lvl==='hard'&&Math.random()<0.4;
        const p=()=>harm?B().piano.chord([base,base+iv[0]],{dur:1.6}):(()=>{const t=B().piano.note(base,{dur:0.9});return B().piano.note(base+iv[0],{at:t+0.05,dur:1.1});})();
        q={prompt:harm?'동시에 울린 두 음의 거리는?':'두 음 사이 거리는?',choices:pool.map(x=>({id:String(x[0]),label:x[1]+(x[2]?` (${x[2]})`:'')})),answer:String(iv[0]),midi:base,
          play:()=>play(p),replay:()=>play(p),explain:()=>`${iv[1]}였어요 — ${B().noteKo(base)}에서 ${B().noteKo(base+iv[0])}까지 반음 ${iv[0]}개.`,hear:[{label:'다시 듣기',play:()=>play(p)}]};}
      q.i=i+1;q.n=N;return q;}

    ses.next=()=>{if(ses.done)return null;ses.cur=makeQ();ses.cur.answered=false;return ses.cur;};
    ses.answer=(id)=>{const q=ses.cur;if(!q||q.answered)return null;q.answered=true;const ok=String(id)===String(q.answer);
      if(ok)ses.ok++;ses.i++;
      if(type==='ab')ses.st[q.kind].step(ok);if(type==='pitch')ses.pitchSt.step(ok);
      const lab=x=>(q.choices.find(c=>c.id===String(x))||{}).label||String(x);
      ses.log.push({q:q.i,answer:q.answer,pick:String(id),ok,kind:q.kind,sev:q.sev,cents:q.cents,aL:lab(q.answer),pL:lab(id)});
      if(ses.i>=N){ses.done=true;record(ses);}
      return{ok,correct:q.answer,correctLabel:(q.choices.find(c=>c.id===q.answer)||{}).label,explain:q.explain(),hear:q.hear,done:ses.done};};
    ses.progress=()=>({i:ses.i,n:N,ok:ses.ok});
    ses.summary=()=>{const by={};ses.log.forEach(l=>{const k=l.kind||l.answer;(by[k]=by[k]||{n:0,ok:0}).n++;if(l.ok)by[k].ok++;});
      const out={type,name:TYPES[type].name,n:ses.i,ok:ses.ok,acc:ses.i?ses.ok/ses.i:0,by};
      /* 귀 민감도: ab = 종류마다 알아챈 가장 약한 문제 정도(%), pitch = 구분 가능한 cent 차이 */
      if(type==='ab'){out.thr={};for(const k in ses.st){const t=ses.st[k].thr();out.thr[k]=t!=null?Math.round(t*100):null;}}
      if(type==='pitch')out.cents=ses.pitchSt.thr()!=null?+ses.pitchSt.thr().toFixed(1):+ses.pitchSt.v.toFixed(1);
      /* 헷갈린 짝(정답 → 고른 것) */
      const conf={};if(['name','voice','interval'].includes(type))ses.log.filter(l=>!l.ok).forEach(l=>{const k=l.aL+'→'+l.pL;conf[k]=(conf[k]||0)+1;});out.confused=conf;
      out.words=words(out);return out;};
    return ses;}

  function words(s){const p=Math.round(s.acc*100);let w=`${s.n}문제 중 ${s.ok}개(${p}%)를 맞혔어요.`;
    if(s.thr){const e=Object.entries(s.thr).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1]);if(e.length)w+=` 가장 잘 알아채는 소리: ${FAULT[e[0][0]].short}(${e[0][1]}%만 섞여도 앎)`+(e.length>1?`, 더 들어 볼 소리: ${FAULT[e[e.length-1][0]].short}.`:'.');}
    if(s.cents!=null)w+=` 지금 귀는 약 ${s.cents} cent 차이까지 구분해요(${s.cents<=10?'성악가 수준':s.cents<=25?'좋아요':'연습하면 금방 줄어요'}).`;
    const c=Object.entries(s.confused||{}).sort((a,b)=>b[1]-a[1])[0];if(c&&c[1]>=2){const [x,y]=c[0].split('→');w+=` 자주 헷갈린 것: '${x}'를 '${y}'(으)로 들었어요(${c[1]}번).`;}return w;}

  function record(ses){const d=load(),s=ses.summary(),r=d[ses.type]||{runs:0,n:0,ok:0,best:null,last:null,thr:{}};
    r.runs++;r.n+=s.n;r.ok+=s.ok;r.last={t:Date.now(),acc:s.acc,voice:ses.voice,level:ses.level};
    if(s.thr)for(const k in s.thr)if(s.thr[k]!=null)r.thr[k]=r.thr[k]==null?s.thr[k]:Math.round((r.thr[k]+s.thr[k])/2);
    if(s.cents!=null)r.best=r.best==null?s.cents:Math.min(r.best,s.cents);d[ses.type]=r;save(d);}

  window.BCEar={start,types:()=>Object.entries(TYPES).map(([id,t])=>({id,...t})),levels:LEVELS,faults:FAULT,stats:load,reset:()=>save({}),words};
})();
