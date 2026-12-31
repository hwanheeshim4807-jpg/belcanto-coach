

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

   
  function synthNote(c,dest,m,t0,dur,vel){const f=hz(m),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(4000,f*6);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(0.25*(vel||0.6),t0+0.008);g.gain.setTargetAtTime(0,t0+0.02,0.6);g.gain.setTargetAtTime(0,t0+dur,0.15);
    [1,2,3].forEach((h,i)=>{const o=c.createOscillator();o.type=i?'sine':'triangle';o.frequency.value=f*h*(1+0.0004*h*h);const og=c.createGain();og.gain.value=[1,0.35,0.15][i];o.connect(og);og.connect(g);o.start(t0);o.stop(t0+dur+1.2);track(o);});
    g.connect(lp);lp.connect(dest);}
  const piano={
    credit:()=>window.CS?CS.credit:'',
    isReady:()=>!!(window.CS&&CS.ok&&CS.ctx===ctx()),
     
    ready(onProg){if(!window.CS)return Promise.reject(new Error('choir-sound.js 없음'));return CS.ready(ctx(),onProg);},
     
    note(midi,o={}){const c=ctx(),t=o.at!=null?o.at:now(o.when),dur=o.dur||1,vel=o.vel||0.6,dest=o.dest||out();
      const r=window.CS&&CS.note&&CS.note(c,dest,midi,t,dur,vel);if(r)r.forEach(track);else synthNote(c,dest,midi,t,dur,vel);return t+dur;},
    chord(midis,o={}){const t=o.at!=null?o.at:now(o.when),roll=o.roll||0;midis.forEach((m,i)=>piano.note(m,{...o,at:t+i*roll,vel:(o.vel||0.5)*(i?0.85:1)}));return t+(o.dur||1.5);},
    arpeggio(midis,o={}){const t=o.at!=null?o.at:now(o.when),gap=o.gap||0.3;midis.forEach((m,i)=>piano.note(m,{...o,at:t+i*gap,dur:o.dur||gap*1.6}));return t+gap*midis.length;},
     
    scale(root,o={}){const T={major:[0,2,4,5,7,9,11,12],minor:[0,2,3,5,7,8,10,12],chromatic:[...Array(13).keys()],five:[0,2,4,5,7]}[o.type||'major'];
      let seq=T.map(x=>root+x);if(o.dir==='down')seq=seq.reverse();else if(o.dir==='updown')seq=seq.concat(seq.slice(0,-1).reverse());
      return piano.arpeggio(seq,{gap:o.gap||0.4,dur:(o.gap||0.4)*1.3,when:o.when,at:o.at,vel:o.vel});},
     
    cadence(root,o={}){const t=o.at!=null?o.at:now(o.when),g=o.gap||0.7,b=root-12;
      [[b,root,root+4,root+7],[b+5,root+5,root+9,root+12],[b+7,root+7,root+11,root+14],[b,root,root+4,root+7]].forEach((ch,i)=>piano.chord(ch,{at:t+i*g,dur:g*1.1,vel:0.45}));return t+4*g;},
     
    give(midi,o={}){const t=o.at!=null?o.at:now(o.when);piano.chord([midi-12,midi-5,midi],{at:t,dur:0.9,vel:0.4});return piano.note(midi,{at:t+1.0,dur:o.dur||2,vel:0.6});},
     
    detuned(midi,cents,o={}){return piano.note(midi+cents/100,o);},
    noteName,noteKo,hz
  };

   
  const NUM=['oq','cq','asp','vibR','vibE','jit','shim','cluster','lar','att','scoop','tilt','b1','pre','sharp','collapse','spread'];
   
  function morph(kind,sev){if(kind==='good'||sev==null||sev>=1)return null;const G=KINDS.good.p,K=KINDS[kind].p,o={};
    for(const k of NUM){const a=G[k]||0,b=K[k]||0;if(a!==b)o[k]=a+(b-a)*Math.max(0,sev);}return o;}
  const RANGE_KO={soprano:'가장 높은 여성 성부',mezzo:'소프라노와 알토 사이 여성 성부',alto:'가장 낮은 여성 성부',tenor:'가장 높은 남성 성부',baritone:'테너와 베이스 사이 남성 성부',bass:'가장 낮은 남성 성부'};
  const TIMBRE={soprano:'밝고 가볍게 위로 뻗는 소리',mezzo:'소프라노보다 둥글고 중음이 따뜻한 소리',alto:'어둡고 깊은 여성 소리, 낮은 음이 꽉 참',tenor:'밝고 힘 있는 남성 소리, 높은 음에서 빛남',baritone:'따뜻하고 둥근 중간 남성 소리',bass:'깊고 어두운 남성 소리, 낮은 음이 울림'};
  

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
    r:{att:0.04,attN:0.03,vibG:0.4,swell:0.1}}; 
  const voice={
    order:ORDER,
    types:()=>ORDER.map(id=>{const V=VOICES[id];return{id,name:V.name,female:V.female,lo:V.lo,hi:V.hi,def:V.def,range:`${noteName(V.lo)}–${noteName(V.hi)}`,rangeKo:`${noteKo(V.lo)}–${noteKo(V.hi)}`,desc:RANGE_KO[id],timbre:TIMBRE[id]};}),
     
    satb:()=>voice.types().filter(t=>['soprano','alto','tenor','bass'].includes(t.id)),
    kinds:()=>Object.keys(KINDS).map(id=>({id,name:KINDS[id].name,desc:KINDS[id].desc})),
     
    render(id,o={}){const V=VOICES[id];const sr=o.sr||ctx().sampleRate;const r=renderVoice({kind:o.kind||'good',midi:o.midi!=null?o.midi:V.def,vowel:o.vowel||'a',voice:id,dur:o.dur||2.4,pmod:o.pmod||morph(o.kind||'good',o.sev)||undefined,sing:o.sing||undefined},sr);return{data:r.data,sr,pre:r.pre};},
    

    sing(id,o){o=o||{};var V=VOICES[id],k=SING[id]?id:'tenor',pm={},q;for(q in SING[k])pm[q]=SING[k][q];
      var A=ART[o.art]||ART.a,sg={};for(q in A)sg[q]=A[q];sg.vibD=pm.vibD;delete pm.vibD;
      return voice.render(id,{midi:o.midi!=null?o.midi:V.def,dur:o.dur||1,vowel:o.vowel||'a',sr:o.sr,pmod:pm,sing:sg});},
     
    example(id,o={}){const V=VOICES[id],c=ctx(),kind=o.kind||'good',pm=o.pmod||morph(kind,o.sev);
      const b=voiceBuffer(c,{kind,midi:o.midi!=null?o.midi:V.def,vowel:o.vowel||'a',voice:id,dur:o.dur||2.4,pmod:pm||undefined,pk:pm?JSON.stringify(pm):''});
      const src=c.createBufferSource();src.buffer=b;const g=c.createGain();g.gain.value=o.gain||0.55;src.connect(g);g.connect(o.dest||out());const t=o.at!=null?o.at:now(o.when);src.start(t);track(src);return t+b.duration;},
     
    demo(id,o={}){const V=VOICES[id],root=o.root!=null?o.root:V.def-4,kind=o.kind||'good';let t=o.at!=null?o.at:now(o.when);
      if(o.piano!==false){piano.chord([root-12,root,root+4,root+7],{at:t,dur:1.0,vel:0.4});t+=1.1;}
      const seq=[0,2,4,5,7,5,4,2,0],d=o.step||0.55;seq.forEach((x,i)=>voice.example(id,{kind,midi:root+x,vowel:o.vowel||'a',dur:i===seq.length-1?1.4:d,at:t+i*d,sev:o.sev}));return t+d*seq.length+1;},
     
    compare(id,kind,o={}){let t=o.at!=null?o.at:now(o.when);const base={midi:o.midi,vowel:o.vowel,dur:o.dur||2};
      t=voice.example(id,{...base,kind:'good',at:t})+0.5;t=voice.example(id,{...base,kind,sev:o.sev,at:t})+0.5;if(o.back!==false)t=voice.example(id,{...base,kind:'good',at:t});return t;},
    morph
  };

   
   
  async function analyze(data,sr,o={}){const v=o.voice||'tenor',V=VOICES[v];let pk=0;for(let i=0;i<data.length;i++)pk=Math.max(pk,Math.abs(data[i]));
    const y=new Float32Array(data.length);if(pk>0)for(let i=0;i<data.length;i++)y[i]=data[i]*0.5/pk;
    const fr=await analyzeBuffer(y,sr);const mode=o.mode||'take';const opt={mode,targetMidi:o.midi!=null?o.midi:null,voice:v,vowel:o.vowel||'a',hold:data.length/sr,hop:0.02,frames:fr,free:!!o.free};
    const s=summarize(fr,opt);if(!s.ok)return{ok:false,why:s.reason};const d=diagnose(s,opt);
    return{ok:true,s,F:d.F,score:d.score,bad:d.F.filter(f=>f.level!=='good'&&!f.hold).map(f=>f.key),hard:d.F.filter(f=>f.level==='bad'&&!f.hold).map(f=>f.key),
      phon:typeof phonJudge==='function'?phonJudge(s,V.female):null,vib:typeof vibJudge==='function'?vibJudge(s.vibRate,s.vibExt,s.vibCV,V.female,mode):null};}

   
  async function selfCheck(o={}){const WANT={good:[],pressed:['pressed','pressGuard','throat'],breathy:['breathy','noisy','onsetB'],wobble:['wobble'],bleat:['bleat'],straight:['straight'],noring:['ring','ringF']};
    const PH=['pressed','pressGuard','breathy','noisy','throat','wobble','bleat','straight','vibirr','onsetH'];const rows=[];
    for(const id of (o.voices||ORDER)){const V=VOICES[id];for(const kind of (o.kinds||Object.keys(WANT)))for(const m of (o.midis?o.midis(V):[V.lo+5,V.def,V.hi-5])){
      const r=voice.render(id,{kind,midi:m,dur:2.6,sr:48000});const a=await analyze(r.data,r.sr,{voice:id,midi:m});
       
      const hold=kind==='noring'&&(V.female?hz(m)>560:m<=50);
      const hit=a.ok&&(kind==='good'?!a.bad.some(k=>PH.includes(k)):a.bad.some(k=>WANT[kind].includes(k)));rows.push({voice:id,kind,midi:m,note:noteName(m),ok:hit,hold:hold&&!hit,bad:a.ok?a.bad:['측정 실패']});}}
    return{n:rows.length,ok:rows.filter(r=>r.ok).length,hold:rows.filter(r=>r.hold).length,wrong:rows.filter(r=>!r.ok&&!r.hold).length,rows};}

  window.BCSound={ctx,out,stop,piano,voice,analyze,selfCheck,noteName,noteKo,hz,version:'2026-12-10'};
})();
