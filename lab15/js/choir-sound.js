

"use strict";
(function(){
  const PC={C:0,Ds:3,Fs:6,A:9},PIANO=[];
  for(let o=0;o<=8;o++)for(const n of ['C','Ds','Fs','A']){const m=(o+1)*12+PC[n];if(m>=21&&m<=108)PIANO.push({m,url:`audio/piano/${n}${o}.mp3`});}
  const CS={ctx:null,loading:null,ok:false};window.CS=CS;
  CS.credit='반주 피아노 음원: Salamander Grand Piano (Alexander Holm, CC-BY 3.0)';

  CS.ready=(ctx,onProg)=>{if(CS.ctx===ctx&&CS.loading)return CS.loading;CS.ctx=ctx;CS.ok=false;let done=0;
    CS.loading=Promise.all(PIANO.map(s=>fetch(s.url).then(r=>{if(!r.ok)throw new Error(s.url);return r.arrayBuffer();})
      .then(a=>new Promise((res,rej)=>ctx.decodeAudioData(a,res,rej))).then(b=>{s.b=b;onProg&&onProg(++done,PIANO.length);})))
      .then(()=>{CS.ok=true;}).catch(e=>{console.warn('피아노 음원을 못 불러옴',e);CS.loading=null;throw e;});
    return CS.loading;};
  

  const FIX={"21":[0.0,-0.5],"24":[0.0,0.1],"27":[0.0,-0.4],"30":[0.0,-1.2],"33":[0.0,0.9],"36":[-4.9,1.6],"39":[-6,-0.5],"42":[-1.2,-1.1],"45":[-2.2,0.5],"48":[1.8,-0.5],"51":[0.3,-1.6],"54":[0,3.3],"57":[-4.8,5.4],"60":[-2.3,-2.6],"63":[-5.4,-0.9],"66":[0.3,-2.2],"69":[-5,-0.3],"72":[-8.3,3.9],"75":[-4.1,0.4],"78":[-4.6,-3.2],"81":[-7.1,-1.2],"84":[-10.3,1.0],"87":[-9.1,-3.6],"90":[-13.3,-1.1],"93":[-14.8,1.2],"96":[-23.6,-1.6],"99":[-18.6,3.9],"102":[-23.9,0.8],"105":[-39.0,0.7],"108":[-59.4,-1.1]};CS.fix=FIX;
  const near=m=>PIANO.reduce((a,s)=>Math.abs(s.m-m)<Math.abs(a.m-m)?s:a,PIANO[0]);

   
  CS.note=(ctx,out,midi,t0,dur,vel,rev)=>{if(!CS.ok||CS.ctx!==ctx)return null;
    const s=near(midi),src=ctx.createBufferSource();src.buffer=s.b;src.playbackRate.value=window.BCTuning?BCTuning.hz(midi)/(440*Math.pow(2,(s.m-69)/12)):Math.pow(2,(midi-s.m)/12);const fx=FIX[s.m]||[0,0];src.playbackRate.value*=Math.pow(2,fx[0]/1200);    
    const g=ctx.createGain(),end=t0+Math.max(dur,0.25);g.gain.setValueAtTime(0.55*(vel||0.5)*Math.pow(10,fx[1]/20),t0);g.gain.setTargetAtTime(0,end,0.5);
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;lp.Q.value=0.5;
    src.connect(g);g.connect(lp);lp.connect(out);if(rev)lp.connect(rev);src.start(t0);src.stop(end+2.5);return [src];};

   
  if(typeof window.planOf!=='function'||typeof window.play!=='function')return;
  const synthPiano=window.pianoNote;    
  window.pianoNote=pianoNote=function(ctx,out,midi,t0,dur,vel){
    return CS.note(ctx,out,midi,t0,dur,vel,typeof ST!=='undefined'&&ST.rev||null)||synthPiano(ctx,out,midi,t0,dur,vel);};
   
  const origPlay=window.play;
  window.play=play=async function(withMic){const ctx=ensureCtx();await ctx.resume();const st=document.getElementById('status');
    try{await CS.ready(ctx,(d,t)=>{if(st)st.textContent=`피아노 음원 불러오는 중… ${d}/${t}`;});}
    catch(e){if(typeof toast==='function')toast('피아노 음원을 못 불러와서 합성음으로 연주해요');}
    return origPlay(withMic);};
})();
