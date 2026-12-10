/* 성가대 반주 — 실제 녹음한 그랜드 피아노 소리 (사용자가 고른 "녹음 그랜드 · 부드럽게")
   Salamander Grand Piano (Yamaha C5, Alexander Holm, CC-BY 3.0) — audio/piano, 단3도마다 한 음씩 녹음(A0~C8)
   - 어디서나: CS.ready(ctx) 로 음원을 불러오고, CS.note(ctx,out,midi,t0,dur,vel,rev) 로 한 음 재생.
   - 성가대 시험판(choir.html, choir.js 다음에 불러올 때): pianoNote()·play()를 녹음 피아노용으로 바꿔 끼움.
     본 앱(index.html)에서는 바꿔 끼우지 않음(본 앱 pianoNote는 다른 기능이 쓰는 다른 함수라서).
   음원을 못 불러오면 합성음으로 돌아감. */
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
  /* 소리 준비(2026-12-10): 녹음 30음을 하나씩 잼(검증/소리준비/결과.md). [cent 보정, dB 보정]
     음높이: C2–F#6은 앱이 노래를 재는 같은 음높이 측정(analyzeBuffer)으로 잰 값에 맞춤(원음 −2~+13 cent → 보정 뒤 ±1.5 안쪽 목표) — 노래 음정을 이 피아노와 같은 잣대로 잼.
     A6 위는 기본음 주파수 분석값(늘여 조율로 +15~+59 cent), A0–A1은 측정이 안 돼 보정 안 함(노래 음역 밖).
     크기: 이웃 녹음끼리 최대 7.4 dB 튀던 것(A3 −26 → C4 −19 dB)을 매끈한 곡선에 맞춰 2 dB 안쪽으로. */
  const FIX={"21":[0.0,-0.5],"24":[0.0,0.1],"27":[0.0,-0.4],"30":[0.0,-1.2],"33":[0.0,0.9],"36":[-4.9,1.6],"39":[-6,-0.5],"42":[-1.2,-1.1],"45":[-2.2,0.5],"48":[1.8,-0.5],"51":[0.3,-1.6],"54":[0,3.3],"57":[-4.8,5.4],"60":[-2.3,-2.6],"63":[-5.4,-0.9],"66":[0.3,-2.2],"69":[-5,-0.3],"72":[-8.3,3.9],"75":[-4.1,0.4],"78":[-4.6,-3.2],"81":[-7.1,-1.2],"84":[-10.3,1.0],"87":[-9.1,-3.6],"90":[-13.3,-1.1],"93":[-14.8,1.2],"96":[-23.6,-1.6],"99":[-18.6,3.9],"102":[-23.9,0.8],"105":[-39.0,0.7],"108":[-59.4,-1.1]};CS.fix=FIX;
  const near=m=>PIANO.reduce((a,s)=>Math.abs(s.m-m)<Math.abs(a.m-m)?s:a,PIANO[0]);

  // 가장 가까운 녹음음을 골라 재생 빠르기로 음높이를 맞춤. 부드럽게: 음량 0.55배, 손 뗀 뒤 0.5초에 걸쳐 사라짐, 2200Hz 위를 깎음
  CS.note=(ctx,out,midi,t0,dur,vel,rev)=>{if(!CS.ok||CS.ctx!==ctx)return null;
    const s=near(midi),src=ctx.createBufferSource();src.buffer=s.b;src.playbackRate.value=window.BCTuning?BCTuning.hz(midi)/(440*Math.pow(2,(s.m-69)/12)):Math.pow(2,(midi-s.m)/12);const fx=FIX[s.m]||[0,0];src.playbackRate.value*=Math.pow(2,fx[0]/1200);   /* E3: 녹음음(A=440 평균율)을 기준음·조율에 맞춰 재생 */
    const g=ctx.createGain(),end=t0+Math.max(dur,0.25);g.gain.setValueAtTime(0.55*(vel||0.5)*Math.pow(10,fx[1]/20),t0);g.gain.setTargetAtTime(0,end,0.5);
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;lp.Q.value=0.5;
    src.connect(g);g.connect(lp);lp.connect(out);if(rev)lp.connect(rev);src.start(t0);src.stop(end+2.5);return [src];};

  // ---- 시험판(choir.html)에서만: choir.js의 pianoNote·play를 감쌈 ----
  if(typeof window.planOf!=='function'||typeof window.play!=='function')return;
  const synthPiano=window.pianoNote;   // choir.js의 합성 피아노 (음원이 없을 때만)
  window.pianoNote=pianoNote=function(ctx,out,midi,t0,dur,vel){
    return CS.note(ctx,out,midi,t0,dur,vel,typeof ST!=='undefined'&&ST.rev||null)||synthPiano(ctx,out,midi,t0,dur,vel);};
  // 재생 전에 음원을 다 불러오도록 play()를 감쌈
  const origPlay=window.play;
  window.play=play=async function(withMic){const ctx=ensureCtx();await ctx.resume();const st=document.getElementById('status');
    try{await CS.ready(ctx,(d,t)=>{if(st)st.textContent=`피아노 음원 불러오는 중… ${d}/${t}`;});}
    catch(e){if(typeof toast==='function')toast('피아노 음원을 못 불러와서 합성음으로 연주해요');}
    return origPlay(withMic);};
})();
