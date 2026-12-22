/* 벨칸토 코치 — 소리 기능 창구 BCSound (2026-12-10 소리 준비)
   화면(디자인)과 떼어 놓은 소리 기능 모음. 새 디자인이 오면 버튼만 이 함수들에 이어 붙이면 된다. DOM을 건드리지 않는다.
   - BCSound.piano : 녹음 그랜드 피아노(Salamander, choir-sound.js CS) — 음정·크기 보정됨. 못 불러오면 합성음.
   - BCSound.voice : 성부별 올바른 소리·문제 소리 예시(voice.js 합성 — 녹음 아님, 저작권 없음). 앱 엔진으로 다시 판정해 맞춘 값.
   - BCSound.analyze : 소리 조각 → 앱 판정(엔진 그대로).
   필요: engine.js(VOICES·analyzeBuffer·summarize·diagnose), voice.js(KINDS·renderVoice), choir-sound.js(CS). app.js의 ensureCtx·S.master가 있으면 그걸 씀. */
"use strict";
(function(){
  if(window.BCSound)return;
  const ORDER=['soprano','mezzo','alto','tenor','baritone','bass'];
  const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],NK=['도','도#','레','레#','미','파','파#','솔','솔#','라','라#','시'];
  const noteName=m=>NN[((m%12)+12)%12]+(Math.floor(m/12)-1),noteKo=m=>NK[((m%12)+12)%12]+(Math.floor(m/12)-1);
  const hz=m=>window.BCTuning&&BCTuning.hz?BCTuning.hz(m):440*Math.pow(2,(m-69)/12);
  let own=null;
  const ctx=()=>{if(typeof window.ensureCtx==='function')return window.ensureCtx();if(!own)own=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});return own;};
  const out=()=>{const c=ctx();return (window.S&&S.master&&S.master.context===c)?S.master:c.destination;};
  const live=new Set();
  const track=n=>{live.add(n);n.addEventListener&&n.addEventListener('ended',()=>live.delete(n));return n;};
  function stop(){live.forEach(n=>{try{n.stop(0);}catch(e){}try{n.disconnect();}catch(e){}});live.clear();}
  const now=(when)=>ctx().currentTime+0.06+(when||0);

  /* ---------------- 피아노 ---------------- */
  function synthNote(c,dest,m,t0,dur,vel){const f=hz(m),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(4000,f*6);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(0.25*(vel||0.6),t0+0.008);g.gain.setTargetAtTime(0,t0+0.02,0.6);g.gain.setTargetAtTime(0,t0+dur,0.15);
    [1,2,3].forEach((h,i)=>{const o=c.createOscillator();o.type=i?'sine':'triangle';o.frequency.value=f*h*(1+0.0004*h*h);const og=c.createGain();og.gain.value=[1,0.35,0.15][i];o.connect(og);og.connect(g);o.start(t0);o.stop(t0+dur+1.2);track(o);});
    g.connect(lp);lp.connect(dest);}
  const piano={
    credit:()=>window.CS?CS.credit:'',
    isReady:()=>!!(window.CS&&CS.ok&&CS.ctx===ctx()),
    /* 음원 불러오기(약 5MB, 30음). onProg(done,total) */
    ready(onProg){if(!window.CS)return Promise.reject(new Error('choir-sound.js 없음'));return CS.ready(ctx(),onProg);},
    /* 한 음. 반환: 끝나는 시각(AudioContext 시간) */
    note(midi,o={}){const c=ctx(),t=o.at!=null?o.at:now(o.when),dur=o.dur||1,vel=o.vel||0.6,dest=o.dest||out();
      const r=window.CS&&CS.note&&CS.note(c,dest,midi,t,dur,vel);if(r)r.forEach(track);else synthNote(c,dest,midi,t,dur,vel);return t+dur;},
    chord(midis,o={}){const t=o.at!=null?o.at:now(o.when),roll=o.roll||0;midis.forEach((m,i)=>piano.note(m,{...o,at:t+i*roll,vel:(o.vel||0.5)*(i?0.85:1)}));return t+(o.dur||1.5);},
    arpeggio(midis,o={}){const t=o.at!=null?o.at:now(o.when),gap=o.gap||0.3;midis.forEach((m,i)=>piano.note(m,{...o,at:t+i*gap,dur:o.dur||gap*1.6}));return t+gap*midis.length;},
    /* 음계: type major|minor|chromatic|five(도레미파솔), dir up|down|updown */
    scale(root,o={}){const T={major:[0,2,4,5,7,9,11,12],minor:[0,2,3,5,7,8,10,12],chromatic:[...Array(13).keys()],five:[0,2,4,5,7]}[o.type||'major'];
      let seq=T.map(x=>root+x);if(o.dir==='down')seq=seq.reverse();else if(o.dir==='updown')seq=seq.concat(seq.slice(0,-1).reverse());
      return piano.arpeggio(seq,{gap:o.gap||0.4,dur:(o.gap||0.4)*1.3,when:o.when,at:o.at,vel:o.vel});},
    /* 조성 잡아 주기: I–IV–V–I 화음 */
    cadence(root,o={}){const t=o.at!=null?o.at:now(o.when),g=o.gap||0.7,b=root-12;
      [[b,root,root+4,root+7],[b+5,root+5,root+9,root+12],[b+7,root+7,root+11,root+14],[b,root,root+4,root+7]].forEach((ch,i)=>piano.chord(ch,{at:t+i*g,dur:g*1.1,vel:0.45}));return t+4*g;},
    /* 기준음 주기: 화음 한 번 → 그 음 길게 */
    give(midi,o={}){const t=o.at!=null?o.at:now(o.when);piano.chord([midi-12,midi-5,midi],{at:t,dur:0.9,vel:0.4});return piano.note(midi,{at:t+1.0,dur:o.dur||2,vel:0.6});},
    /* 반음보다 잘게 어긋난 음(cent) — 음높이 구분 연습용 */
    detuned(midi,cents,o={}){return piano.note(midi+cents/100,o);},
    noteName,noteKo,hz
  };

  /* ---------------- 성부 예시 목소리 ---------------- */
  const NUM=['oq','cq','asp','vibR','vibE','jit','shim','cluster','lar','att','scoop','tilt','b1','pre','sharp','collapse','spread'];
  /* 좋은 소리 → 문제 소리 사이를 sev(0~1)만큼 옮긴 손질값. sev=1이 KINDS의 문제 소리 그대로, 0이 좋은 소리 */
  function morph(kind,sev){if(kind==='good'||sev==null||sev>=1)return null;const G=KINDS.good.p,K=KINDS[kind].p,o={};
    for(const k of NUM){const a=G[k]||0,b=K[k]||0;if(a!==b)o[k]=a+(b-a)*Math.max(0,sev);}return o;}
  const RANGE_KO={soprano:'가장 높은 여성 성부',mezzo:'소프라노와 알토 사이 여성 성부',alto:'가장 낮은 여성 성부',tenor:'가장 높은 남성 성부',baritone:'테너와 베이스 사이 남성 성부',bass:'가장 낮은 남성 성부'};
  const TIMBRE={soprano:'밝고 가볍게 위로 뻗는 소리',mezzo:'소프라노보다 둥글고 중음이 따뜻한 소리',alto:'어둡고 깊은 여성 소리, 낮은 음이 꽉 참',tenor:'밝고 힘 있는 남성 소리, 높은 음에서 빛남',baritone:'따뜻하고 둥근 중간 남성 소리',bass:'깊고 어두운 남성 소리, 낮은 음이 울림'};
  /* 파트 음색(합창 안내 목소리): 소프라노는 성대가 더 오래 열린 가볍고 밝은 소리·숨 조금, 베이스는 더 닫힌 굵은 소리.
     비브라토 5.4~5.7회/초, 폭 ±36~42 cent(독창보다 조금 좁게 — 여럿이 함께 부르니까). 울림 모임(cluster)은 남자 파트에서 싱어즈 포먼트(2.75~3.1 kHz)를 또렷이. */
  var SING={
    soprano:{oq:0.68,cq:0.34,asp:0.03,vibR:5.6,vibE:42,jit:0.0035,shim:0.02,cluster:1.5,lar:1,vibD:0.2},
    mezzo:{oq:0.68,cq:0.34,asp:0.03,vibR:5.5,vibE:38,jit:0.004,shim:0.022,cluster:1.35,lar:1,vibD:0.21},
    alto:{oq:0.68,cq:0.34,asp:0.03,vibR:5.4,vibE:36,jit:0.004,shim:0.022,cluster:1.15,lar:0.99,vibD:0.22},
    tenor:{oq:0.6,cq:0.3,asp:0.02,vibR:5.7,vibE:38,jit:0.004,shim:0.025,cluster:0.95,lar:1,vibD:0.2},
    baritone:{oq:0.57,cq:0.29,asp:0.018,vibR:5.5,vibE:38,jit:0.0045,shim:0.026,cluster:0.92,lar:0.99,vibD:0.22},
    bass:{oq:0.55,cq:0.28,asp:0.016,vibR:5.4,vibE:40,jit:0.005,shim:0.028,cluster:0.9,lar:0.98,vibD:0.24}};
  var ART={
    b:{att:0.09,breath:0.14,bAmp:0.09,attN:0.03,vibG:0.45,swell:0.12},
    a:{att:0.06,attN:0.035,vibG:0.45,swell:0.12},
    u:{att:0.035,glide:-70,vibG:0.4,swell:0.1},
    d:{att:0.035,glide:70,vibG:0.4,swell:0.1},
    r:{att:0.04,attN:0.03,vibG:0.4,swell:0.1}};/* 12-11 끊어 부르기: 같은 음 다시는 앞 음을 잠깐 비운 뒤라 시작에 숨을 조금 더 섞어 '다시 낸 소리'로 들리게 */
  const voice={
    order:ORDER,
    types:()=>ORDER.map(id=>{const V=VOICES[id];return{id,name:V.name,female:V.female,lo:V.lo,hi:V.hi,def:V.def,range:`${noteName(V.lo)}–${noteName(V.hi)}`,rangeKo:`${noteKo(V.lo)}–${noteKo(V.hi)}`,desc:RANGE_KO[id],timbre:TIMBRE[id]};}),
    /* 4성부(합창 SATB)만: 소프라노·알토·테너·베이스 */
    satb:()=>voice.types().filter(t=>['soprano','alto','tenor','bass'].includes(t.id)),
    kinds:()=>Object.keys(KINDS).map(id=>({id,name:KINDS[id].name,desc:KINDS[id].desc})),
    /* 예시 소리 만들기(재생 없이) → {data:Float32Array, sr} */
    render(id,o={}){const V=VOICES[id];const sr=o.sr||ctx().sampleRate;const r=renderVoice({kind:o.kind||'good',midi:o.midi!=null?o.midi:V.def,vowel:o.vowel||'a',voice:id,dur:o.dur||2.4,pmod:o.pmod||morph(o.kind||'good',o.sev)||undefined,sing:o.sing||undefined},sr);return{data:r.data,sr,pre:r.pre};},
    /* 합창 파트 목소리(노래방 12-11): 파트마다 조금 다른 음색(SING) + 음 잇기(art). 반환 {data, sr, pre(소리 앞 숨 길이 — 이만큼 먼저 틀기)}
       art: 'b' 숨 쉬고 시작(악구 첫 음) · 'a' 짧게 끊고 다시 · 'u' 아래 음에서 이어 올라옴 · 'd' 위 음에서 이어 내려옴 · 'r' 같은 음 다시(앞 음을 잠깐 끊고 다시 냄) */
    sing(id,o){o=o||{};var V=VOICES[id],k=SING[id]?id:'tenor',pm={},q;for(q in SING[k])pm[q]=SING[k][q];
      var A=ART[o.art]||ART.a,sg={};for(q in A)sg[q]=A[q];sg.vibD=pm.vibD;delete pm.vibD;
      return voice.render(id,{midi:o.midi!=null?o.midi:V.def,dur:o.dur||1,vowel:o.vowel||'a',sr:o.sr,pmod:pm,sing:sg});},
    /* 예시 소리 듣기. o: {kind='good', midi=성부 기본음, vowel='a', dur=2.4, sev(0~1, 문제 정도), when, at}. 반환: 끝나는 시각 */
    example(id,o={}){const V=VOICES[id],c=ctx(),kind=o.kind||'good',pm=o.pmod||morph(kind,o.sev);
      const b=voiceBuffer(c,{kind,midi:o.midi!=null?o.midi:V.def,vowel:o.vowel||'a',voice:id,dur:o.dur||2.4,pmod:pm||undefined,pk:pm?JSON.stringify(pm):''});
      const src=c.createBufferSource();src.buffer=b;const g=c.createGain();g.gain.value=o.gain||0.55;src.connect(g);g.connect(o.dest||out());const t=o.at!=null?o.at:now(o.when);src.start(t);track(src);return t+b.duration;},
    /* 성부 맛보기: 그 성부의 편한 음역에서 '아'로 도–레–미–파–솔–파–미–레–도(피아노 기준음 먼저) */
    demo(id,o={}){const V=VOICES[id],root=o.root!=null?o.root:V.def-4,kind=o.kind||'good';let t=o.at!=null?o.at:now(o.when);
      if(o.piano!==false){piano.chord([root-12,root,root+4,root+7],{at:t,dur:1.0,vel:0.4});t+=1.1;}
      const seq=[0,2,4,5,7,5,4,2,0],d=o.step||0.55;seq.forEach((x,i)=>voice.example(id,{kind,midi:root+x,vowel:o.vowel||'a',dur:i===seq.length-1?1.4:d,at:t+i*d,sev:o.sev}));return t+d*seq.length+1;},
    /* 좋은 소리와 문제 소리 나란히(같은 음·모음): 좋은 → 문제 → 좋은 */
    compare(id,kind,o={}){let t=o.at!=null?o.at:now(o.when);const base={midi:o.midi,vowel:o.vowel,dur:o.dur||2};
      t=voice.example(id,{...base,kind:'good',at:t})+0.5;t=voice.example(id,{...base,kind,sev:o.sev,at:t})+0.5;if(o.back!==false)t=voice.example(id,{...base,kind:'good',at:t});return t;},
    morph
  };

  /* ---------------- 판정(엔진 그대로) ---------------- */
  /* data: Float32Array(모노), sr. o: {voice='tenor', mode='take'|'profile', midi(목표음), vowel='a'}. 반환 {ok, s(측정값), F(판정 목록), score, phon, vib} */
  async function analyze(data,sr,o={}){const v=o.voice||'tenor',V=VOICES[v];let pk=0;for(let i=0;i<data.length;i++)pk=Math.max(pk,Math.abs(data[i]));
    const y=new Float32Array(data.length);if(pk>0)for(let i=0;i<data.length;i++)y[i]=data[i]*0.5/pk;
    const fr=await analyzeBuffer(y,sr);const mode=o.mode||'take';const opt={mode,targetMidi:o.midi!=null?o.midi:null,voice:v,vowel:o.vowel||'a',hold:data.length/sr,hop:0.02,frames:fr,free:!!o.free};
    const s=summarize(fr,opt);if(!s.ok)return{ok:false,why:s.reason};const d=diagnose(s,opt);
    return{ok:true,s,F:d.F,score:d.score,bad:d.F.filter(f=>f.level!=='good'&&!f.hold).map(f=>f.key),hard:d.F.filter(f=>f.level==='bad'&&!f.hold).map(f=>f.key),
      phon:typeof phonJudge==='function'?phonJudge(s,V.female):null,vib:typeof vibJudge==='function'?vibJudge(s.vibRate,s.vibExt,s.vibCV,V.female,mode):null};}

  /* 예시 목소리 자기 점검: 모든 성부×종류를 앱 엔진으로 다시 판정 → 맞는 비율. UI 없이 콘솔에서 BCSound.selfCheck() */
  async function selfCheck(o={}){const WANT={good:[],pressed:['pressed','pressGuard','throat'],breathy:['breathy','noisy','onsetB'],wobble:['wobble'],bleat:['bleat'],straight:['straight'],noring:['ring','ringF']};
    const PH=['pressed','pressGuard','breathy','noisy','throat','wobble','bleat','straight','vibirr','onsetH'];const rows=[];
    for(const id of (o.voices||ORDER)){const V=VOICES[id];for(const kind of (o.kinds||Object.keys(WANT)))for(const m of (o.midis?o.midis(V):[V.lo+5,V.def,V.hi-5])){
      const r=voice.render(id,{kind,midi:m,dur:2.6,sr:48000});const a=await analyze(r.data,r.sr,{voice:id,midi:m});
      /* 엔진이 일부러 쉬는 곳: 여성 560 Hz 넘는 음과 남성 D3 아래는 울림 판정을 쉼(휴대폰 마이크·포먼트 맞추기) → '쉼'으로 따로 셈 */
      const hold=kind==='noring'&&(V.female?hz(m)>560:m<=50);
      const hit=a.ok&&(kind==='good'?!a.bad.some(k=>PH.includes(k)):a.bad.some(k=>WANT[kind].includes(k)));rows.push({voice:id,kind,midi:m,note:noteName(m),ok:hit,hold:hold&&!hit,bad:a.ok?a.bad:['측정 실패']});}}
    return{n:rows.length,ok:rows.filter(r=>r.ok).length,hold:rows.filter(r=>r.hold).length,wrong:rows.filter(r=>!r.ok&&!r.hold).length,rows};}

  window.BCSound={ctx,out,stop,piano,voice,analyze,selfCheck,noteName,noteKo,hz,version:'2026-12-10'};
})();
