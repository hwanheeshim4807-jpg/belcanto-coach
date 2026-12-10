/* 벨칸토 코치 — 내 소리 거울
   아는 곡을 30~40초 부르면 음마다 소리를 재서 세 가지 소리를 나란히 들려 준다.
     ① 문제가 난 내 실제 소리
     ② 앱이 고친 내 소리 (내 녹음을 브라우저 안에서 교정: 음정·떨림·크기·울림·숨소리·눌림)
     ③ 같은 곡에서 이미 맞게 낸 내 실제 소리
   그리고 ② 또는 ③을 들은 뒤 그 음만 따라 불러 다시 재고(다시 부르기),
   맞게 낸 음들로 "내 목소리 지문"을 만들어 앱 전체의 모범 소리를 내 목소리 쪽으로 바꾼다.
   녹음은 기기 밖으로 나가지 않는다. 화면에는 숫자 대신 쉬운 말만 쓴다. */
"use strict";
const MR={running:false,res:null,buf:null,nodes:[],plan:null,raf:0,tap:null,fix:{},trying:false};

/* ---------- 곡: 우리말 가사 ---------- */
// 베토벤 환희의 송가 선율(공개 저작물)에 이 앱이 직접 붙인 우리말 가사. 구절 1·2·4의 선율을 씀
const MR_KO_SONG={id:'mr-joy',title:'환희의 송가 (우리말 가사)',sub:'베토벤의 가락 · 가사는 이 앱이 붙였어요',bpm:84,meter:4,
  txt:`E4:1:밝 E4:1:은 F4:1:해 G4:1:가 | G4:1:떠 F4:1:오 E4:1:르 D4:1:면 | C4:1:온 C4:1:세 D4:1:상 E4:1:이 | E4:1.5:노 D4:.5:래 D4:2:해 ,
       E4:1:높 E4:1:은 F4:1:산 G4:1:과 | G4:1:넓 F4:1:은 E4:1:바 D4:1:다 | C4:1:모 C4:1:두 D4:1:함 E4:1:께 | D4:1.5:노 C4:.5:래 C4:2:해 ,
       E4:1:기 E4:1:쁜 F4:1:마 G4:1:음 | G4:1:하 F4:1:나 E4:1:되 D4:1:어 | C4:1:높 C4:1:이 D4:1:높 E4:1:이 | D4:1.5:날 C4:.5:아 C4:2:라 ,`};
const MR_SONGS=[
  {id:'mr-joy',label:'환희의 송가 · 우리말 가사 (약 34초)',own:true},
  {id:'v-tenor',label:'테너 연습곡 · 소리가 바뀌는 구간 위로 (약 45초)'},
  {id:'v-legato',label:'연습곡 1 · 계단 잇기 (약 27초)'}];
let MR_OWN=null;
function mrSongObj(id){if(id==='mr-joy'){if(!MR_OWN)MR_OWN=normSong(MR_KO_SONG);return MR_OWN;}return SG.songs.find(s=>s.id===id);}

/* ---------- 문제 종류: 쉬운 이름 · 들어 볼 점 · 고치는 법 ---------- */
const MR_INFO={
  pressed:{lv:'bad',t:'목에 힘이 들어가 눌린 소리',ear:'문제 음은 납작하고 조여 있고, 맞게 낸 음은 둥글고 편안해요. 번갈아 들으며 조이는 느낌이 어떻게 다른지 귀에 익히세요.',fix:'크기를 반으로 줄이고 "하" 하고 한숨 쉬듯 가볍게 시작하세요. 같은 음을 입술 떨기("부르르")나 허밍("음—")으로 먼저 낸 뒤 모음으로 바꾸면 목이 풀려요.'},
  breathy:{lv:'bad',t:'바람이 새는 소리',ear:'문제 음에는 "쉬—" 하는 숨소리가 섞여 흐릿하고, 맞게 낸 음은 소리의 심이 또렷해요.',fix:'숨을 더 내보내지 말고 아끼는 느낌으로 내세요. 작은 소리라도 또렷하게 "이"로 불러 본 뒤 가사로 돌아오세요.'},
  louder:{lv:'warn',t:'높아질수록 커지는 소리',ear:'문제 음은 앞의 낮은 음보다 확 커지며 밀고 올라가고, 맞게 낸 음은 크기가 비슷한 채 높이만 바뀌어요.',fix:'높은 음일수록 "작게, 위에서"라고 생각하세요. 크기는 그대로 두고 입 안을 세로로 넓혀서 높은 음을 받아 주세요.'},
  noring:{lv:'warn',t:'울림이 빠진 소리',ear:'문제 음은 입 안에 갇혀 멀게 들리고, 맞게 낸 음은 앞으로 "칭" 하고 뻗는 심이 있어요.',fix:'하품하기 직전처럼 입 안을 넓히세요. "니"나 허밍("음—") 같은 소리로 울리는 자리를 찾은 뒤 가사로 옮기세요.'},
  wobble:{lv:'bad',t:'느리고 크게 출렁이는 떨림',ear:'문제 음은 음이 크게 출렁이고, 맞게 낸 음은 잔잔하게 떨려요.',fix:'숨을 세게 밀지 말고, 옆구리와 등을 넓힌 채 일정하게 흘려 보내세요.'},
  bleat:{lv:'bad',t:'잘고 빠르게 떨리는 소리',ear:'문제 음은 염소처럼 잘게 떨리고, 맞게 낸 음은 떨림이 여유로워요.',fix:'턱과 혀, 목의 힘을 빼세요. 입술 떨기("부르르")로 같은 음을 낸 뒤 그 느낌 그대로 모음으로 바꿔요.'},
  straight:{lv:'warn',t:'떨림 없이 굳은 소리',ear:'문제 음은 쭉 뻗은 채 굳어 있고, 맞게 낸 음은 저절로 살짝 흔들려요.',fix:'목을 붙잡고 있을 수 있어요. 소리를 굳히지 말고 숨을 흘려 보내면 흔들림이 저절로 생겨요.'},
  sharp:{lv:'warn',t:'음정이 위로 뜬 소리',ear:'문제 음은 피아노보다 높게 떠 있고, 맞게 낸 음은 음 한가운데에 앉아 있어요.',fix:'힘을 빼고 소리를 앞으로 밀지 마세요. 피아노 음을 먼저 듣고 한가운데에 내려앉히세요.'},
  flat:{lv:'warn',t:'음정이 아래로 떨어진 소리',ear:'문제 음은 피아노보다 낮게 처져 있고, 맞게 낸 음은 음 한가운데에 있어요.',fix:'숨의 흐름이 약할 때 생겨요. 음을 "위에서" 짚는다고 생각하고 모음을 밝게 유지하세요.'}};
// 결과 맨 위에 쓰는 고치는 법 한 줄
const MR_DO={pressed:'소리 크기를 반으로 줄이고, 하품하듯 목을 연 채 "하—" 하고 편하게 내 보세요.',breathy:'숨을 아끼듯 조금씩 내보내며, 작은 소리라도 또렷하게 내 보세요.',
  louder:'높은 음일수록 더 작게, 위에서 살짝 얹는다고 생각하며 불러 보세요.',noring:'하품 직전처럼 입 안을 넓히고, 소리를 앞으로 보내 보세요.',
  wobble:'숨을 세게 밀지 말고, 옆구리를 넓힌 채 일정하게 흘려 보내 보세요.',bleat:'턱과 혀, 목의 힘을 빼고 편하게 불러 보세요.',
  straight:'소리를 붙잡지 말고, 숨을 흘려 보내며 편하게 불러 보세요.',sharp:'힘을 빼고, 피아노 음을 먼저 들은 뒤 그 높이에 살짝 앉히듯 불러 보세요.',
  flat:'음을 위에서 생각하고, 숨을 끝까지 꾸준히 흘려 보내 보세요.'};
const MR_PRIO=['pressed','breathy','louder','noring','wobble','bleat','straight','sharp','flat'];
const SOLFA=['도','도#','레','레#','미','파','파#','솔','솔#','라','라#','시'];
const mrLy=t=>String(t||'').replace(/[,.;:!?]+$/,'');
const mrNote=m=>`${SOLFA[((Math.round(m)%12)+12)%12]}(${noteKo(m)})`;
// 쉬운 말: 문제 음 한 줄
function mrSay(k,r){const deg=(v,a,b)=>v>=b?'많이':v>=a?'꽤':'조금';const ac=Math.abs(r.c||0);
  switch(k){
    case 'sharp':return `음정이 ${ac>=100?'반음 넘게':ac>=60?'반음 가까이':'조금'} 위로 떴어요`;
    case 'flat':return `음정이 ${ac>=100?'반음 넘게':ac>=60?'반음 가까이':'조금'} 아래로 떨어졌어요`;
    case 'pressed':return `목에 힘이 ${deg(-(r.h1h2||0),4,8)} 들어가 소리가 눌렸어요`;
    case 'breathy':return `숨소리가 ${deg(r.h1h2||0,13,17)} 섞였어요`;
    case 'noring':return '울림이 약해 소리가 입 안에 갇혔어요';
    case 'louder':return `앞의 낮은 음보다 ${(r.up||0)>=9?'훨씬':'꽤'} 크게 밀어서 불렀어요`;
    case 'wobble':return '떨림이 느리고 크게 출렁였어요';
    case 'bleat':return '떨림이 너무 잘고 빨랐어요';
    case 'straight':return '떨림 없이 소리가 굳어 있었어요';}
  return '';}
const MR_GOODSAY={sharp:'음 한가운데에 맞게 앉았어요',flat:'음 한가운데에 맞게 앉았어요',pressed:'목이 편하게 열린 채로 났어요',breathy:'숨이 새지 않고 또렷했어요',noring:'앞으로 뻗는 울림이 있었어요',louder:'크기를 키우지 않고 높이만 바꿨어요',wobble:'잔잔하게 알맞은 빠르기로 떨렸어요',bleat:'여유 있게 알맞은 빠르기로 떨렸어요',straight:'저절로 알맞게 떨렸어요'};

/* ---------- 곡 고르기 · 연주 계획 ---------- */
function mrFill(){const sel=$('mrSong');if(!sel)return;
  if(!sel.options.length){sel.innerHTML=MR_SONGS.filter(o=>o.own||SG.songs.some(s=>s.id===o.id)).map(o=>`<option value="${o.id}">${escH(o.label)}</option>`).join('');
    const want=load('bc_mirror_song','mr-joy');sel.value=[...sel.options].some(o=>o.value===want)?want:'mr-joy';}
  mrRefresh();mrModelUI();}
// 곡의 가장 높은 음이 그 사람의 전환음 구간에 걸리도록 옮김: 문제는 거기서 드러나므로
function mrShift(s){const v=$('voice').value,V=VOICES[v];let z=null;try{z=lvZone();}catch(e){}
  const top=z?Math.round((z.p1+z.p2)/2):V.hi-5;let sh=top-s.hi;sh=Math.max(sh,V.lo+1-s.lo);return sh;}
function mrBuildPlan(){const id=$('mrSong').value||'mr-joy',s=mrSongObj(id);if(!s)return null;
  const spb=60/s.bpm,sh=mrShift(s),def=s.vowel||'a',notes=[];
  s.notes.forEach(n=>notes.push({m:n.m+sh,ly:n.ly,br:n.br,x0:(n.t-s.notes[0].t)*spb,x1:(n.t+n.d-s.notes[0].t)*spb,vw:vowelOf(n.ly,def)}));
  for(let i=1;i<notes.length;i++)if(!notes[i].ly)notes[i].vw=notes[i-1].vw;
  return{id:s.id,title:s.title,sh,spb,meter:s.meter||4,notes,total:notes[notes.length-1].x1};}
function mrRefresh(){if(MR.running)return;const P=mrBuildPlan();if(!P)return;MR.plan=P;store('bc_mirror_song',P.id);
  const lo=Math.min(...P.notes.map(n=>n.m)),hi=Math.max(...P.notes.map(n=>n.m));
  $('mrMeta').textContent=`${VOICES[$('voice').value].name} · ${mrNote(lo)}부터 ${mrNote(hi)}까지 · 가장 높은 음을 내 소리가 바뀌는 구간에 맞췄어요 · 약 ${Math.round(P.total)}초`;
  if(!MR.res||MR.res.P.id!==P.id||MR.res.P.sh!==P.sh)mrStrip(P,null);}
function mrStrip(P,res,cur){const el=$('mrStrip');if(!el)return;
  el.hidden=!res&&cur===undefined; // 부르기 전에는 숨겨 화면을 단순하게: 부르는 동안과 결과에서만 보임
  el.innerHTML=P.notes.map((n,i)=>{const r=res&&res.notes[i],cls=r?(r.miss?'miss':r.flags.length?(r.flags.some(k=>MR_INFO[k].lv==='bad')?'bad':'warn'):r.good?'good':'unk'):'';
    const tip=r?(r.miss?'소리가 잡히지 않았어요':r.flags.length?r.flags.map(k=>mrSay(k,r)).join(' · '):r.good?'맞게 났어요':'또렷하게 재지 못해서 맞았는지 가리지 않았어요')+' · 눌러서 듣기':mrNote(n.m);
    return `<button class="mr-n ${cls}${cur===i?' cur':''}" data-i="${i}" title="${escH(tip)}"${r&&!r.miss?'':' tabindex="-1"'}><b>${escH(mrLy(n.ly)||'~')}</b><small>${SOLFA[((n.m%12)+12)%12]}</small></button>`;}).join('');
  if(res)el.querySelectorAll('.mr-n').forEach(b=>b.onclick=()=>{const r=res.notes[+b.dataset.i];if(r&&!r.miss)mrPlay([{r}]);});}

/* ---------- 녹음: 마이크 원음을 그대로 받아 둠 ---------- */
function mrTapStart(){const c=ensureCtx(),src=c.createMediaStreamSource(S.stream),sp=c.createScriptProcessor(4096,1,1),mute=c.createGain();mute.gain.value=0;
  let lat=0.01;try{const st=S.stream.getAudioTracks()[0].getSettings();if(st.latency)lat=st.latency;}catch(e){}
  const T={chunks:[],t0:null,sr:c.sampleRate};
  sp.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);if(T.t0==null)T.t0=performance.now()/1000-d.length/c.sampleRate-lat;T.chunks.push(new Float32Array(d));};
  src.connect(sp);sp.connect(mute);mute.connect(c.destination);
  T.stop=()=>{try{src.disconnect();sp.disconnect();mute.disconnect();}catch(e){}sp.onaudioprocess=null;
    const n=T.chunks.reduce((a,b)=>a+b.length,0),x=new Float32Array(n);let o=0;T.chunks.forEach(ch=>{x.set(ch,o);o+=ch.length;});T.chunks=null;return{x,t0:T.t0,sr:T.sr};};
  return T;}

/* ---------- 부르기 ---------- */
function mrBusyUI(on){['mrStart','mrSong','mrListen','mrDemo'].forEach(id=>{const b=$(id);if(b)b.disabled=on;});$('mrStop').disabled=!on;}
async function mrRun(){if(MR.running||!runLock('내 노래 고치기'))return;
  try{await mrRunInner();}catch(e){console.error(e);mrStopPlay();if(window.SoundGuard)SoundGuard.stopAll('error'); /* 문제가 생기면 예약된 반주도 같이 끊는다 */toast('녹음 중 문제가 생겼어요. 다시 해 주세요.','bad');}
  finally{runFree('내 노래 고치기');MR.running=false;S.sink=null;if(MR.tap){MR.tap.stop();MR.tap=null;}cancelAnimationFrame(MR.raf);mrBusyUI(false);$('mrLive').hidden=true;}}
async function mrRunInner(){if(!await ensureMic())return;await ctxReady();mrStopPlay();
  const P=mrBuildPlan();if(!P)return;MR.plan=P;MR.running=true;mrBusyUI(true);
  const c=ensureCtx(),spb=P.spb,bar=P.meter*spb,t0=c.currentTime+0.35,z=t0+bar,gd=$('mrGuide').value;
  for(let i=0;i<P.meter;i++)clickSound(c,t0+i*spb,i===0);
  if(gd==='soft')P.notes.forEach(n=>pianoNote(c,n.m,z+n.x0,Math.max(0.15,(n.x1-n.x0)*0.92),0.12));
  else for(let k=0;k*spb<P.total-1e-6;k++)clickSound(c,z+k*spb,k%P.meter===0);
  P.zero=z+ctxOffset(c);MR.tap=mrTapStart();
  const fr=[],tEnd=P.zero+P.total+0.5;S.abort=false;S.sink=f=>fr.push(f);
  $('mrLive').hidden=false;$('mrStatus').textContent='박을 세고 들어가요';mrStrip(P,null,-1);let lastI=-2;
  await new Promise(res=>{const step=()=>{const now=performance.now()/1000,t=now-P.zero,i=P.notes.findIndex(n=>t>=n.x0-0.1&&t<n.x1);
      if(t<0){$('mrLy').textContent=Math.ceil(-t/spb);$('mrNext').textContent='첫 가사: '+mrLy(P.notes[0].ly||'아');}
      else if(i>=0&&i!==lastI){$('mrLy').textContent=mrLy(P.notes[i].ly)||'~';const nx=P.notes.slice(i+1).find(n=>n.ly);$('mrNext').textContent=nx?'다음: '+mrLy(nx.ly):'';
        $('mrStatus').textContent='부르세요!';mrStrip(P,null,i);lastI=i;}
      $('mrProg').style.width=Math.max(0,Math.min(100,t/P.total*100)).toFixed(1)+'%';
      if(now>=tEnd||!MR.running||S.abort){S.sink=null;res();return;}MR.raf=requestAnimationFrame(step);};MR.raf=requestAnimationFrame(step);});
  const pcm=MR.tap.stop();MR.tap=null;const stopped=!MR.running||S.abort;MR.running=false;
  if(stopped&&fr.length<P.total/0.02*0.6){$('mrStatus').textContent='멈췄어요. 끝까지 불러야 살펴볼 수 있어요.';mrStrip(P,null);return;}
  $('mrStatus').textContent='음마다 재는 중…';await sleep(30);
  mrFinish(P,fr,pcm,false);}
function mrFinish(P,fr,pcm,demo){const R=mrAnalyze(P,fr,pcm);R.pcm=pcm;R.demo=demo;MR.res=R;MR.buf=null;MR.fix={};mrShow(R);}
function mrStopRun(){if(!MR.running)return;MR.running=false;S.abort=true;}

/* 마이크 없이 보기: 앱이 합성한 목소리로 곡을 부르게 하고(일부 음은 일부러 문제 소리로) 똑같이 분석 */
async function mrDemo(){if(MR.running)return;await ctxReady();mrStopPlay();const P=mrBuildPlan();if(!P)return;
  $('mrStatus').textContent='예시 목소리를 만드는 중… (몇 초 걸려요)';mrBusyUI(true);await sleep(40);
  try{const sr=ensureCtx().sampleRate,tot=Math.ceil((P.total+0.6)*sr),x=new Float32Array(tot),vc=$('voice').value;
    const top=Math.max(...P.notes.map(n=>n.m));
    P.notes.forEach((n,i)=>{const kind=n.m>=top-1&&i%2?'pressed':i%9===4?'breathy':i===P.notes.length-1?'wobble':i%11===7?'noring':'good';
      const {data:v,pre}=renderVoice({kind,midi:n.m,vowel:n.vw,voice:vc,dur:n.x1-n.x0,pmod:kind==='good'&&i%13===5?{sharp:55}:null},sr);
      const o=Math.floor((n.x0-(pre||0))*sr),L=Math.floor((n.x1-n.x0+(pre||0))*sr);for(let k=0;k<L&&k<v.length&&o+k<tot;k++)if(o+k>=0)x[o+k]+=v[k]*0.3;});
    const A=new Analyzer(sr),fr=[],hop=Math.round(0.02*sr);for(let s=0;s+A.N<tot;s+=hop){const f=A.frame(x.subarray(s,s+A.N));f.t=(s+A.N/2)/sr;fr.push(f);}
    P.zero=0;mrFinish(P,fr,{x,t0:0,sr},true);}
  catch(e){console.error(e);toast('예시를 만들지 못했어요','bad');}finally{mrBusyUI(false);}}

/* ---------- 분석: 음마다 소리 재기 ---------- */
// 녹음 원음으로 음높이 다시 확인: 목표음 ±400 cent 안에서 배음 5개의 합이 가장 큰 높이.
// 앱의 실시간 음높이 측정이 "에"·"이" 모음에서 1~2반음 높게 잡는 일이 있어서, 원음이 있는 이 기능에서는 이것으로 바로잡음
function mrPcmPitch(pcm,t0,t1,m){if(!pcm)return null;const sr=pcm.sr,len=Math.min(t1-t0,0.6),mid=(t0+t1)/2,a=Math.floor((mid-len/2-pcm.t0)*sr),n=Math.floor(len*sr);
  if(a<0||a+n>pcm.x.length||n<sr*0.12)return null;let L=1;while(L<n*4)L<<=1;L=Math.min(L,65536);
  const re=new Float64Array(L),im=new Float64Array(L);for(let i=0;i<n;i++)re[i]=pcm.x[a+i]*(0.5-0.5*Math.cos(2*Math.PI*i/(n-1)));fft(re,im);
  const mag=new Float64Array(L/2);for(let k=0;k<L/2;k++)mag[k]=Math.hypot(re[k],im[k]);
  const at=f=>{const k=f/sr*L,i=Math.floor(k);if(i+1>=L/2)return 0;let b=Math.max(mag[i],mag[i+1]);if(i>0)b=Math.max(b,mag[i-1]);return b;};
  const tg=midiToHz(m);let best=-1,bc=0;for(let c=-400;c<=400;c+=5){const f=tg*Math.pow(2,c/1200);let sc=0;for(let h=1;h<=5;h++)sc+=at(f*h)/Math.sqrt(h);if(sc>best){best=sc;bc=c;}}
  return{c:bc,f0:tg*Math.pow(2,bc/1200)};}
function mrNoteStats(n,fr,Z,vc,pcm){const ts=Z+n.x0,te=Z+n.x1,dur=te-ts,a=ts+Math.min(0.1,dur*0.25),b=te-Math.min(0.06,dur*0.15);
  // 배음을 음높이로 잘못 잡은 프레임은 빼고 잼: 목표음에서 옥타브를 접어 ±350 cent 안의 것만
  const all=fr.filter(f=>f.t>=a&&f.t<=b),fs=all.filter(f=>f.voiced&&Math.abs(frameCents(f,n.m))<=350),vf=all.length?fs.length/all.length:0;
  const r={dur,vf,miss:fs.length<3||vf<0.35,flags:[]};if(r.miss)return r;
  r.c=median(fs.map(f=>frameCents(f,n.m)));r.f0=median(fs.map(f=>f.f0));
  const hc=fs.filter(f=>f.h1h2!=null).map(f=>h1h2Corr(f.h1h2,f.f0,vc,n.vw));
  const st={h1h2:hc.length?median(hc):null,ring:medOf(fs,'ring')};calApply(st);
  const raw=medOf(fs,'h1h2');r.h1h2=st.h1h2;r.h1h2Raw=raw!=null&&CAL.mic?raw-CAL.mic.h1h2:raw;r.ring=st.ring;r.alpha=medOf(fs,'alpha');
  r.hnr=medOf(fs,'hnr');r.cpp=medOf(fs,'cpp');r.db=medOf(fs,'db');r.F1=medOf(fs,'F1');r.F2=medOf(fs,'F2');
  // 원음으로 잰 음높이와 60 cent 넘게 다르면 원음 쪽을 믿고, 틀린 높이로 잰 성대 닫힘·맑기 값은 판정에 쓰지 않음
  const pp=mrPcmPitch(pcm,a,b,n.m);
  if(pp&&Math.abs(pp.c-r.c)>60){r.c=pp.c;r.f0=pp.f0;r.pitchFix=true;r.h1h2=null;r.h1h2Raw=null;r.hnr=null;r.cpp=null;}
  if(dur>=0.7){const w=fr.filter(f=>f.voiced&&f.t>=ts+0.15&&f.t<=te-0.05&&Math.abs(frameCents(f,n.m))<=350);
    if(w.length>=30){const v=vibrato(w.map(f=>{let x=1200*Math.log2(f.f0/r.f0);while(x>600)x-=1200;while(x<-600)x+=1200;return x;}),0.02);if(v){r.vibExt=v.ext;r.vibRate=v.rate;}}}
  return r;}
function mrFlags(r,n,vc,ctx){if(r.miss)return r;const F=r.flags=[],fem=VOICES[vc].female;
  if(r.c>35)F.push('sharp');else if(r.c<-35)F.push('flat');
  /* 피드백 13: H1−H2 낮음 + 알파비 높음 = 조인 소리 */
  if(r.h1h2!=null&&((r.h1h2<-2&&(r.h1h2Raw==null||r.h1h2Raw<5))||(r.h1h2<1&&r.alpha!=null&&r.alpha>-6)))F.push('pressed');
  else if(r.h1h2!=null&&((r.h1h2>10&&(r.hnr==null||r.hnr<25))||(r.cpp!=null&&r.cpp<0.6&&r.h1h2>6)))F.push('breathy');
  const RL=ringLimits(vc,n.vw);if(r.ring!=null&&!(fem&&r.f0>600)&&r.ring<RL.bad)F.push('noring');
  if(ctx.base!=null&&r.db!=null&&n.m>=ctx.hi-3&&n.m>ctx.mMed){r.up=r.db-ctx.base;if(r.up>=6)F.push('louder');}
  if(r.vibExt!=null){if(r.vibRate&&r.vibRate>7.2&&r.vibExt>=15)F.push('bleat');else if(r.vibExt>120||(r.vibRate&&r.vibRate<4.6&&r.vibExt>=15))F.push('wobble');else if(r.vibExt<15)F.push('straight');}
  const bad=F.filter(k=>MR_INFO[k].lv==='bad').length;
  r.q=Math.max(0,Math.round(100-30*bad-12*(F.length-bad)-Math.abs(r.c)/2-(r.vf<0.6?15:0)));
  r.good=!F.length&&Math.abs(r.c)<=25&&r.vf>=0.6&&!r.pitchFix;return r;}
function mrAnalyze(P,fr,pcm){const vc=$('voice').value,Z=P.zero;
  const N=P.notes.map(n=>mrNoteStats(n,fr,Z,vc,pcm)),ok=N.map((r,i)=>({r,n:P.notes[i]})).filter(x=>!x.r.miss);
  // "높아질수록 커짐": 같은 곡 안의 내 아래쪽 음 크기를 기준으로
  const mids=ok.map(x=>x.n.m),mMed=mids.length?median(mids):0,hi=mids.length?Math.max(...mids):0;
  const lowDb=ok.filter(x=>x.n.m<=mMed&&x.r.db!=null).map(x=>x.r.db),base=lowDb.length>=3?median(lowDb):null,ctx={base,mMed,hi};
  N.forEach((r,i)=>{mrFlags(r,P.notes[i],vc,ctx);r.i=i;});
  const by={};N.forEach((r,i)=>r.flags.forEach(k=>(by[k]=by[k]||[]).push(i)));
  return{P,notes:N,by,ctx,ts:Date.now(),good:N.filter(r=>r.good).length,miss:N.filter(r=>r.miss).length};}
// 문제마다: 가장 뚜렷한 문제 음 하나 + 그와 가장 비슷한 높이·모음에서 맞게 낸 음 하나
function mrPair(R,k){const P=R.P,idx=R.by[k]||[];if(!idx.length)return null;
  const score={pressed:r=>-r.h1h2,breathy:r=>r.h1h2,noring:r=>-r.ring,louder:r=>r.up,sharp:r=>r.c,flat:r=>-r.c,wobble:r=>r.vibExt,bleat:r=>r.vibRate||0,straight:r=>-r.vibExt}[k];
  const bad=idx.map(i=>R.notes[i]).sort((a,b)=>score(b)-score(a))[0],m=P.notes[bad.i].m,vw=P.notes[bad.i].vw;
  const dist=r=>Math.abs(P.notes[r.i].m-m)+(P.notes[r.i].vw===vw?0:2)+(['straight','wobble','bleat'].includes(k)?(r.vibExt!=null?0:6):0);
  let good=R.notes.filter(r=>r.good).sort((a,b)=>dist(a)-dist(b))[0],kind='good';
  if(!good){good=R.notes.filter(r=>!r.miss&&!r.flags.includes(k)).sort((a,b)=>b.q-a.q||dist(a)-dist(b))[0];kind='partial';}
  return{k,bad,good,kind,count:idx.length};}

/* =========================================================
   ② 교정한 내 소리 — 내 녹음을 브라우저 안에서 고침
   음높이: 원음에서 음높이 줄기를 다시 따서(배음 합) 주기 단위(PSOLA)로 옮김 (음색은 그대로)
   떨림: 원래 흔들림을 초당 5.6회 · 알맞은 폭의 흔들림 쪽으로 섞음
   울림·눌림: 주파수 대역 다듬기 / 숨소리: 배음 사이 잡음 줄이기 / 커짐: 크기 맞춤
   ========================================================= */
function mrTrack(x,sr,tg){const hop=Math.round(sr*0.01),W=Math.round(sr*0.04),L=8192,c=[];let mx=0;for(let i=0;i<x.length;i++)mx=Math.max(mx,Math.abs(x[i]));
  const re=new Float64Array(L),im=new Float64Array(L),mag=new Float64Array(L/2);
  for(let s=0;s+W<=x.length;s+=hop){let e=0;re.fill(0);im.fill(0);for(let i=0;i<W;i++){const v=x[s+i];e+=v*v;re[i]=v*(0.5-0.5*Math.cos(2*Math.PI*i/(W-1)));}
    if(Math.sqrt(e/W)<mx*0.06){c.push(null);continue;}
    fft(re,im);for(let k=0;k<L/2;k++)mag[k]=Math.hypot(re[k],im[k]);
    const at=f=>{const k=f/sr*L,i=Math.floor(k),u=k-i;return i+1<L/2?mag[i]*(1-u)+mag[i+1]*u:0;};
    const sc=q=>{const f=tg*Math.pow(2,q/1200);let v=0;for(let h=1;h<=6;h++)v+=at(f*h)/Math.sqrt(h);return v;};
    let bc=0,bv=-1;for(let q=-450;q<=450;q+=10){const v=sc(q);if(v>bv){bv=v;bc=q;}}
    for(let q=bc-10;q<=bc+10;q++){const v=sc(q);if(v>bv){bv=v;bc=q;}}c.push(bc);}
  for(let i=1;i<c.length-1;i++)if(c[i]!=null&&c[i-1]!=null&&c[i+1]!=null){const m=[c[i-1],c[i],c[i+1]].sort((a,b)=>a-b)[1];if(Math.abs(c[i]-m)>80)c[i]=m;}
  return{hop,off:W/2,c};}
function mrPsola(x,sr,f0At,ratioAt){const marks=[];let i=0;const T10=Math.round(sr*0.01);
  while(i<x.length){const f=f0At(i);if(!f){marks.push({p:i,T:T10,v:false});i+=T10;continue;}
    const T=Math.max(16,Math.round(sr/f)),r=Math.round(T*0.25);let best=i,bv=-Infinity;
    for(let k=Math.max(0,i-r);k<=Math.min(x.length-1,i+r);k++)if(x[k]>bv){bv=x[k];best=k;}
    if(marks.length&&best<=marks[marks.length-1].p)best=marks[marks.length-1].p+Math.round(T*0.5);
    marks.push({p:best,T,v:true});i=best+T;}
  const y=new Float32Array(x.length),ws=new Float32Array(x.length);let ts=marks.length?marks[0].p:0,mi=0;
  while(ts<x.length&&marks.length){while(mi+1<marks.length&&Math.abs(marks[mi+1].p-ts)<=Math.abs(marks[mi].p-ts))mi++;
    const m=marks[mi],T=m.T,rat=m.v?Math.max(0.6,Math.min(1.6,ratioAt(Math.round(ts)))):1,d0=Math.round(ts);
    for(let k=-T;k<=T;k++){const si=m.p+k,di=d0+k;if(si<0||si>=x.length||di<0||di>=y.length)continue;const w=0.5+0.5*Math.cos(Math.PI*k/T);y[di]+=x[si]*w;ws[di]+=w;}
    ts+=m.v?T/rat:T;}
  for(let k=0;k<y.length;k++)y[k]/=Math.max(ws[k],0.5);return y;}
// 숨소리 줄이기: 배음 사이(잡음) 주파수만 낮춤
function mrHarmClean(x,sr,f0At,amt){const N=2048,H=512,w=new Float64Array(N);for(let i=0;i<N;i++)w[i]=0.5-0.5*Math.cos(2*Math.PI*i/N);
  const y=new Float64Array(x.length+N),ws=new Float64Array(x.length+N),re=new Float64Array(N),im=new Float64Array(N),floor=Math.pow(10,-14*amt/20);
  for(let s=0;s<x.length;s+=H){for(let i=0;i<N;i++){re[i]=(x[s+i]||0)*w[i];im[i]=0;}fft(re,im);const f0=f0At(Math.min(x.length-1,s+N/2));
    if(f0){for(let k=1;k<N/2;k++){const f=k*sr/N;if(f<f0*0.6)continue;const d=Math.abs(f-Math.round(f/f0)*f0)/f0;const g=d<0.16?1:1-(1-floor)*Math.min(1,(d-0.16)/0.12);
      re[k]*=g;im[k]*=g;re[N-k]=re[k];im[N-k]=-im[k];}}
    fft(im,re);for(let i=0;i<N;i++){y[s+i]+=re[i]/N*w[i];ws[s+i]+=w[i]*w[i];}}
  const out=new Float32Array(x.length);for(let i=0;i<x.length;i++)out[i]=ws[i]>1e-3?y[i]/ws[i]:0;return out;}
async function mrEQ(x,sr,list){if(!list.length)return x;const oc=new OfflineAudioContext(1,x.length,sr),b=oc.createBuffer(1,x.length,sr);b.copyToChannel(x,0);
  const src=oc.createBufferSource();src.buffer=b;let node=src;
  list.forEach(([type,f,q,g])=>{const bq=oc.createBiquadFilter();bq.type=type;bq.frequency.value=f;bq.Q.value=q;bq.gain.value=g;node.connect(bq);node=bq;});
  node.connect(oc.destination);src.start();const out=await oc.startRendering();return out.getChannelData(0).slice();}
async function mrCorrect(R,p,s){const key=p.k+'|'+p.bad.i+'|'+s;if(MR.fix[key])return MR.fix[key];
  const r=p.bad,n=R.P.notes[r.i],[a,d]=mrSpan(R,r),sr=R.pcm.sr,x=R.pcm.x.slice(Math.floor(a*sr),Math.floor((a+d)*sr)),tg=midiToHz(n.m),k=p.k;
  const tr=mrTrack(x,sr,tg),C=tr.c,nf=C.length,idxOf=i=>Math.max(0,Math.min(nf-1,Math.round((i-tr.off)/tr.hop)));
  // 음높이 줄기: 큰 흐름(0.25초 평균)은 음 한가운데로, 잔떨림은 문제에 따라 고침
  const filled=C.slice();let last=null;for(let i=0;i<nf;i++){if(filled[i]==null)filled[i]=last;else last=filled[i];}last=null;for(let i=nf-1;i>=0;i--){if(filled[i]==null)filled[i]=last;else last=filled[i];}
  const base=filled.map(v=>v==null?0:v),trend=movAvg(base,25),vibFix=['wobble','bleat','straight'].includes(k),noteDur=n.x1-n.x0,on0=C.findIndex(v=>v!=null);
  const want=base.map((v,i)=>{const dev=v-trend[i],nt=trend[i]*(1-s);let nd=dev;
    if(vibFix){const t=(i-Math.max(0,on0))*tr.hop/sr,ramp=noteDur>=0.6?Math.max(0,Math.min(1,(t-0.12)/0.25)):0;const q=Math.min(1,s/0.7);nd=(1-q)*dev+q*45*ramp*Math.sin(2*Math.PI*5.6*t);}
    return nt+nd;});
  const f0At=i=>{const j=idxOf(i);return C[j]==null?null:tg*Math.pow(2,C[j]/1200);},ratioAt=i=>{const j=idxOf(i);return C[j]==null?1:Math.pow(2,(want[j]-C[j])/1200);};
  let y=mrPsola(x,sr,f0At,ratioAt);
  const f0n=tg*Math.pow(2,(r.c||0)*(1-s)/1200),f0New=i=>{const j=idxOf(i);return C[j]==null?null:tg*Math.pow(2,want[j]/1200);};
  if(k==='breathy')y=mrHarmClean(y,sr,f0New,s);
  const eq=[];
  // 울림: 2.5~3.5kHz 모으기 / 눌림: 첫째 배음(기본음)을 살리고 둘째 배음·거친 고음을 줄임 / 바람: 첫째 배음만 큰 것을 줄이고 울림대를 조금 살림
  if(k==='noring'){eq.push(['peaking',3000,0.9,13*s]);eq.push(['peaking',1200,0.8,-2*s]);}
  if(k==='pressed'){eq.push(['peaking',f0n,1.2,10*s]);eq.push(['peaking',f0n*2,1.6,-5*s]);eq.push(['highshelf',4200,0.7,-4*s]);}
  if(k==='breathy'){eq.push(['peaking',f0n,1.4,-9*s]);eq.push(['peaking',2900,1.0,5*s]);}
  y=await mrEQ(y,sr,eq);
  // 크기: 커짐은 줄이고, 나머지는 원래 크기에 맞춤
  let e0=0,e1=0;for(let i=0;i<x.length;i++){e0+=x[i]*x[i];e1+=y[i]*y[i];}let g=e1>0?Math.sqrt(e0/e1):1;
  if(k==='louder'&&r.up!=null)g*=Math.pow(10,-s*Math.max(0,r.up-2)/20);
  for(let i=0;i<y.length;i++)y[i]=Math.max(-1,Math.min(1,y[i]*g));
  MR.fix[key]=y;return y;}

/* ---------- 듣기 ---------- */
function mrBuffer(R){if(MR.buf&&MR.buf._r===R)return MR.buf;const c=ensureCtx(),p=R.pcm,b=c.createBuffer(1,p.x.length,p.sr);b.copyToChannel(p.x,0);b._r=R;MR.buf=b;return b;}
function mrSpan(R,r){const n=R.P.notes[r.i],p=R.pcm,a=Math.max(0,R.P.zero+n.x0-0.08-p.t0),b=Math.min(p.x.length/p.sr,R.P.zero+n.x1+0.12-p.t0);return[a,Math.max(0.2,b-a)];}
function mrStopPlay(){(MR.nodes||[]).forEach(s=>{try{s.stop();}catch(e){}});MR.nodes=[];}
// items: {r} = 녹음의 한 음 · {y} = 만든 소리. 크기를 고르게 맞춰 들려줌 (크기에 귀가 속지 않게. "커짐" 비교는 원래 크기)
function mrPlay(items,o={}){const R=MR.res;if(!R||!R.pcm)return 0;mrStopPlay();const c=ensureCtx(),buf=mrBuffer(R),gap=o.gap??0.45;let t=c.currentTime+0.05;
  items.forEach(it=>{if(!it)return;const src=c.createBufferSource(),g=c.createGain();let a=0,d,amp=1;
    if(it.y){const b=c.createBuffer(1,it.y.length,R.pcm.sr);b.copyToChannel(it.y,0);src.buffer=b;d=it.y.length/R.pcm.sr;if(!o.keep&&it.db!=null)amp=Math.min(4,Math.pow(10,(-22-it.db)/20));}
    else{[a,d]=mrSpan(R,it.r);src.buffer=buf;if(!o.keep&&it.r.db!=null)amp=Math.min(4,Math.pow(10,(-22-it.r.db)/20));}
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+0.03);g.gain.setValueAtTime(amp,t+d-0.06);g.gain.linearRampToValueAtTime(0,t+d);
    src.connect(g);g.connect(S.master);src.start(t,a,d);MR.nodes.push(src);t+=d+gap;});
  return t-c.currentTime;}

/* ---------- 결과 화면 ---------- */
function mrShow(R){const P=R.P,el=$('mrOut');mrStrip(P,R);
  const sung=P.notes.length-R.miss,fixN=R.notes.filter(r=>!r.miss&&r.flags.length).length,unk=sung-R.good-fixN,prev=load('bc_mirror_last',null),same=!R.demo&&prev&&prev.id===P.id;
  const keys=MR_PRIO.filter(k=>R.by[k]&&R.by[k].length);
  if(R.miss>P.notes.length*0.5){$('mrStatus').textContent='소리가 많이 잡히지 않았어요';el.innerHTML=`<div class="card"><p class="coach"><b>소리가 절반 넘게 잡히지 않았어요.</b> 마이크 가까이에서 조금 더 크게, 화면에 뜨는 가사를 따라 불러 주세요.</p></div>`;return;}
  const k0=keys[0],p0=k0?mrPair(R,k0):null;
  let top=`<div class="card mr-top">${R.demo?'<span class="tag warn">예시 · 앱이 만든 목소리</span>':''}`;
  if(p0){const bn=P.notes[p0.bad.i],nb=R.by[k0].length;
    top+=`<p class="mr-big">"${escH(mrLy(bn.ly)||VOWEL_KO[bn.vw])}" ${mrNote(bn.m)}에서 ${mrSay(k0,p0.bad)}.</p>
      ${nb>1?`<p class="mr-also">같은 문제가 ${nb}군데 있어요.</p>`:''}
      <p class="mr-do"><b>이렇게 해 보세요</b>${MR_DO[k0]}</p>
      <button class="btn primary mr-hear" id="mrHearFix">${ICON('play')}고친 내 소리 듣기</button>
      <p class="mr-small">방금 부른 내 목소리를 앱이 고친 소리예요.</p>`;}
  else top+=`<p class="mr-big">잘 불렀어요! 뚜렷하게 고칠 곳이 없어요.</p><p class="mr-do">음 ${R.good}개가 맞게 났어요. 다음에는 다른 노래로 불러 보세요.</p>`;
  top+=`<button class="btn mr-hear2" id="mrAgain">${ICON('mic')}같은 노래 다시 부르기</button></div>`;
  let h=`<div class="card mr-sum"><div class="card-h"><h3>결과</h3><span class="hint">${new Date(R.ts).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})}</span></div>
    <div class="mr-nums"><div><b style="color:var(--green)">${R.good}</b><span>맞게 난 음</span></div><div><b style="color:var(--amber)">${fixN}</b><span>고칠 음</span></div><div><b style="color:var(--text3)">${R.miss+unk}</b><span>가리지 못한 음</span></div></div>`;
  if(same){const ch=MR_PRIO.map(k=>{const a=prev.cnt[k]||0,b=(R.by[k]||[]).length;return a===b?null:`${MR_INFO[k].t} ${a}음에서 <b>${b}음</b>으로`;}).filter(Boolean);
    h+=`<p class="mr-prev">지난번(${new Date(prev.ts).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})})보다 맞게 난 음이 ${R.good>prev.good?`<b>${R.good-prev.good}개 늘었어요</b>`:R.good<prev.good?`${prev.good-R.good}개 줄었어요`:'같아요'}${ch.length?' · '+ch.join(' · '):''}</p>`;}
  h+=keys.length?`<p class="coach" style="margin-top:12px"><b>가장 먼저 들어 볼 것: ${MR_INFO[keys[0]].t}</b> (${R.by[keys[0]].length}음). 아래 카드에서 ① 문제가 난 내 소리, ② 앱이 고친 내 소리, ③ 이미 맞게 낸 내 소리를 차례로 들어 보세요.</p>`
    :`<p class="coach" style="margin-top:12px"><b>뚜렷한 문제가 보이지 않아요.</b> 맞게 난 음들을 아래에서 다시 듣고, 그중 하나를 기준 소리로 저장해 두세요.</p>`;
  h+=`<details class="mr-list"><summary>음마다 한 줄로 보기</summary><ol>${P.notes.map((n,i)=>{const r=R.notes[i];
      const t=r.miss?'<span class="hint">소리가 잡히지 않았어요</span>':r.flags.length?r.flags.map(k=>mrSay(k,r)).join(' · '):r.good?'<span style="color:var(--green)">맞게 났어요</span>':'<span class="hint">또렷하게 재지 못해서 맞았는지 가리지 않았어요</span>';
      return `<li><button class="lnk" data-one="${i}"${r.miss?' disabled':''}>"${escH(mrLy(n.ly)||'~')}" ${mrNote(n.m)}</button> ${t}</li>`;}).join('')}</ol></details>
    <p class="hint" style="margin:8px 0 0">위 음 줄의 칸을 누르면 그 음만 들려요. 초록은 맞게 난 음, 주황과 빨강은 고칠 음, 회색은 가리지 않은 음이에요.</p></div>`;
  keys.slice(0,4).forEach(k=>{const I=MR_INFO[k],p=mrPair(R,k);if(!p)return;MR['pair_'+k]=p;const bn=P.notes[p.bad.i],gn=p.good&&P.notes[p.good.i];
    const lab=n=>`"${escH(mrLy(n.ly)||VOWEL_KO[n.vw])}" ${mrNote(n.m)}`;
    h+=`<div class="card mr-card" data-k="${k}"><div class="mr-ch"><span class="tag ${I.lv}">${p.count}음</span><h3>${I.t}</h3></div>
      <p class="mr-say">${lab(bn)}에서 <b>${mrSay(k,p.bad)}</b>.${gn?` ${lab(gn)}에서는 ${MR_GOODSAY[k]}.`:''}</p>
      <div class="mr-ab">
        <button class="mr-clip bad" data-p="bad"><span class="mr-num">①</span><span><b>문제가 난 내 소리</b><small>${lab(bn)}</small></span>${ICON('play')}</button>
        <button class="mr-clip fix" data-p="fix"><span class="mr-num">②</span><span><b>앱이 고친 내 소리</b><small>같은 음을 고쳐서</small></span>${ICON('play')}</button>
        ${gn?`<button class="mr-clip ${p.kind==='good'?'good':'warn'}" data-p="good"><span class="mr-num">③</span><span><b>${p.kind==='good'?'이미 맞게 낸 내 소리':'이 문제가 없던 내 소리'}</b><small>${lab(gn)}</small></span>${ICON('play')}</button>`:''}
      </div>
      <div class="row mr-row2"><button class="btn sm primary" data-p="all">${ICON('repeat')}${gn?'①, ②, ③ 차례로 듣기':'①, ② 차례로 듣기'}</button>
        <label class="mr-amt">고치는 정도 <input type="range" min="0" max="100" step="10" value="70" data-amt><b>70%</b></label>
        <button class="btn sm" data-p="try">${ICON('mic')}이 음 따라 불러 보기</button></div>
      <p class="hint mr-fixnote">②는 방금 녹음한 내 목소리를 앱이 고친 소리예요. 정답 녹음이 아니라 어느 쪽으로 바꾸면 되는지 보여 주는 소리예요.${k==='pressed'?' 눌린 소리는 기계로 다 풀 수 없어서, 고치는 정도를 높이면 조금 어색하게 들릴 수 있어요.':''}</p>
      ${p.kind==='partial'&&gn?`<p class="hint" style="margin:4px 0 0">완전히 맞게 난 음이 없어서, 이 문제만은 없던 음을 ③으로 골랐어요.</p>`:''}
      ${!gn?`<p class="hint" style="margin:4px 0 0">이번 곡에서는 이 문제가 없는 음이 없었어요. ② 앱이 고친 소리를 기준으로 들어 보세요.</p>`:''}
      <div class="mr-try" hidden></div>
      <p class="mr-ear"><b>들어 볼 점</b> ${I.ear}</p><p class="mr-fix"><b>고치는 법</b> ${I.fix}</p>
      ${R.by[k].length>1?`<p class="hint" style="margin:6px 0 0">이 문제가 난 음: ${R.by[k].map(i=>`<button class="lnk" data-one="${i}">"${escH(mrLy(P.notes[i].ly)||'~')}" ${SOLFA[((P.notes[i].m%12)+12)%12]}</button>`).join(' ')}</p>`:''}</div>`;});
  const goods=R.notes.filter(r=>r.good).sort((a,b)=>b.q-a.q);
  if(goods.length){h+=`<div class="card mr-card"><div class="mr-ch"><span class="tag good">${goods.length}음</span><h3>이미 맞게 낸 내 소리</h3></div>
    <p class="muted" style="margin:6px 0 10px">이 소리들은 내가 이미 맞게 낼 수 있다는 증거예요. 몸이 벌써 알고 있는 소리이니 이것부터 기억하세요.</p>
    <div class="mr-goods">${goods.slice(0,8).map(r=>{const n=P.notes[r.i];return `<button class="btn sm" data-one="${r.i}">${ICON('play')}"${escH(mrLy(n.ly)||VOWEL_KO[n.vw])}" ${mrNote(n.m)}</button>`;}).join('')}</div>
    ${R.demo?'':`<div class="row" style="margin-top:10px"><button class="btn sm primary" id="mrSaveRef">${ICON('flag')}가장 좋은 음을 기준 소리로 저장</button><span class="hint" id="mrSaveStat"></span></div>`}</div>`;}
  el.innerHTML=top+`<details class="mr-more" id="mrDetail"><summary>자세히 보기</summary>${h}</details>`;
  requestAnimationFrame(()=>{const c=el.querySelector('.mr-top');if(c)c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}); // 결과가 바로 눈에 들어오게
  const hf=$('mrHearFix');if(hf)hf.onclick=async()=>{hf.disabled=true;const l=hf.lastChild.textContent;hf.lastChild.textContent='고친 소리 만드는 중…';
    try{const y=await mrCorrect(R,p0,0.7);mrPlay([{y,db:p0.bad.db}],{keep:k0==='louder'});}catch(e){console.error(e);toast('고친 소리를 만들지 못했어요','bad');}finally{hf.lastChild.textContent=l;hf.disabled=false;}};
  el.querySelectorAll('.mr-card[data-k]').forEach(card=>{const k=card.dataset.k,p=MR['pair_'+k],keep=k==='louder',amt=card.querySelector('[data-amt]');
    const sNow=()=>+amt.value/100;amt.oninput=()=>{amt.nextElementSibling.textContent=amt.value+'%';};
    const fixItem=async()=>{const y=await mrCorrect(R,p,sNow());return{y,db:p.bad.db};};
    card.querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{const w=b.dataset.p;
      if(w==='try')return mrTry(card,R,p,fixItem);
      if(w==='bad')return mrPlay([{r:p.bad}],{keep});if(w==='good')return mrPlay([{r:p.good}],{keep});
      b.disabled=true;try{const f=await fixItem();if(w==='fix')mrPlay([f],{keep});else mrPlay([{r:p.bad},f,p.good?{r:p.good}:null],{keep,gap:0.55});}
      catch(e){console.error(e);toast('고친 소리를 만들지 못했어요','bad');}finally{b.disabled=false;}});});
  el.querySelectorAll('[data-one]').forEach(b=>b.onclick=()=>mrPlay([{r:R.notes[+b.dataset.one]}]));
  const sv=$('mrSaveRef');if(sv)sv.onclick=()=>mrSaveRef(R,goods[0]);
  $('mrAgain').onclick=()=>{$('t-mirror').querySelector('.card').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});mrRun();};
  $('mrStatus').textContent=keys.length?`맞게 난 음 ${R.good}개 · "${MR_INFO[keys[0]].t}"부터 들어 보세요`:`맞게 난 음 ${R.good}개 · 잘 불렀어요`;
  if(R.demo)return;
  const cnt={};MR_PRIO.forEach(k=>cnt[k]=(R.by[k]||[]).length);store('bc_mirror_last',{id:P.id,ts:R.ts,good:R.good,cnt});
  mrPrint(R,goods);mrModelUI();
  const hs=load('bc_hist',[]);hs.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:VOICES[$('voice').value].name,vw:'고치기',n:P.title.replace(/\s*\(.*$/,'').slice(0,28),
    sc:Math.round(100*R.good/Math.max(1,R.good+fixN)),dur:+P.total.toFixed(1),c:null,vr:null,ring:null,h:null,top:keys.length?MR_INFO[keys[0]].t:'—'});store('bc_hist',hs.slice(0,200));}

/* ---------- 다시 부르기: ②·③을 듣고 그 음만 따라 불러 다시 잼 ---------- */
async function mrTry(card,R,p,fixItem){if(MR.trying||MR.running||!runLock('내 노래 고치기'))return;const box=card.querySelector('.mr-try');box.hidden=false;MR.trying=true;
  const btns=[...card.querySelectorAll('button')];btns.forEach(b=>b.disabled=true);let tap=null;
  try{if(!await ensureMic()){box.hidden=true;return;}await ctxReady();mrStopPlay();
    const n=R.P.notes[p.bad.i],dur=Math.max(1.4,n.x1-n.x0+0.5),c=ensureCtx(),lab=`"${escH(mrLy(n.ly)||VOWEL_KO[n.vw])}" ${mrNote(n.m)}`;
    box.innerHTML=`<b>들어 보세요.</b> 고친 소리${p.good?'와 맞게 낸 소리':''}를 들려 드린 뒤, 피아노 음이 나오면 따라 부르세요. 부를 음: <b>${lab}</b>`;
    const f=await fixItem(),len=mrPlay([f,p.good?{r:p.good}:null],{gap:0.5,keep:p.k==='louder'});
    const tp=c.currentTime+len+0.35;pianoNote(c,n.m,tp,0.6,0.25);
    const zero=tp+0.75+ctxOffset(c),fr=[];await sleep(Math.max(0,(tp-c.currentTime)*1000));
    box.innerHTML=`<b>지금 부르세요!</b> ${lab} · ${dur.toFixed(1)}초 동안`;
    tap=mrTapStart();S.abort=false;S.sink=f=>fr.push(f);
    await sleep((0.75+dur+0.35)*1000);S.sink=null;const pcm=tap.stop();tap=null;
    const nn={m:n.m,vw:n.vw,ly:n.ly,x0:0,x1:dur},vc=$('voice').value,r2=mrNoteStats(nn,fr,zero,vc,pcm);mrFlags(r2,nn,vc,R.ctx);
    if(r2.miss){box.innerHTML='<b>소리가 잡히지 않았어요.</b> 피아노 음이 끝나면 바로 이어서, 조금 더 크게 불러 주세요.';return;}
    const still=r2.flags.includes(p.k),other=r2.flags.filter(k=>k!==p.k);
    box.innerHTML=`${still?`<b style="color:var(--amber)">아직 남아 있어요.</b> ${mrSay(p.k,r2)}.`:`<b style="color:var(--green)">좋아요! 이 문제가 사라졌어요.</b>`}
      ${other.length?` 다만 ${other.map(k=>mrSay(k,r2)).join(', ')}.`:still?'':' 이 느낌을 기억하세요.'}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-tp="me">${ICON('play')}방금 내 소리</button><button class="btn sm" data-tp="ab">${ICON('repeat')}처음 소리와 번갈아 듣기</button></div>`;
    const clip=()=>{const sr=pcm.sr,a=Math.max(0,Math.floor((zero-0.05-pcm.t0)*sr)),b=Math.min(pcm.x.length,Math.floor((zero+dur+0.1-pcm.t0)*sr));return{y:pcm.x.slice(a,b),db:r2.db};};
    box.querySelector('[data-tp="me"]').onclick=()=>mrPlay([clip()]);box.querySelector('[data-tp="ab"]').onclick=()=>mrPlay([{r:p.bad},clip()],{gap:0.55});}
  catch(e){console.error(e);box.innerHTML='문제가 생겼어요. 다시 해 주세요.';}
  finally{S.sink=null;if(tap)tap.stop();runFree('내 노래 고치기');MR.trying=false;btns.forEach(b=>b.disabled=false);}}

/* ---------- 저장: 기준 소리 · 내 목소리 지문 ---------- */
function mrPrint(R,goods){if(goods.length<2)return;const m=k=>{const v=goods.map(r=>r[k]).filter(v=>v!=null&&isFinite(v));return v.length?+median(v).toFixed(2):null;};
  const byV={};goods.forEach(r=>{const vw=R.P.notes[r.i].vw;(byV[vw]=byV[vw]||[]).push(r);});
  const fm={};for(const vw in byV){const g=byV[vw],F1=g.map(r=>r.F1).filter(Boolean),F2=g.map(r=>r.F2).filter(Boolean);if(F1.length&&F2.length)fm[vw]={F1:Math.round(median(F1)),F2:Math.round(median(F2))};}
  store('bc_voice_print',{ts:R.ts,voice:$('voice').value,n:goods.length,h1h2:m('h1h2'),ring:m('ring'),cpp:m('cpp'),hnr:m('hnr'),vibRate:m('vibRate'),vibExt:m('vibExt'),formants:fm,
    range:[Math.min(...goods.map(r=>R.P.notes[r.i].m)),Math.max(...goods.map(r=>R.P.notes[r.i].m))]});
  if(typeof VCACHE!=='undefined')VCACHE.clear();}
function mrWav(x,sr){const n=x.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
  w(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++){const s=Math.max(-1,Math.min(1,x[i]));v.setInt16(44+i*2,s<0?s*0x8000:s*0x7fff,true);}return new Blob([b],{type:'audio/wav'});}
async function mrSaveRef(R,r){if(!r)return;const n=R.P.notes[r.i],[a,d]=mrSpan(R,r),sr=R.pcm.sr,seg=R.pcm.x.slice(Math.floor(a*sr),Math.floor((a+d)*sr));
  const stats=pickStats({h1h2:r.h1h2,ring:r.ring,cpp:r.cpp,hnr:r.hnr,vibRate:r.vibRate,vibExt:r.vibExt,F1:r.F1,F2:r.F2,cents:r.c,f0:r.f0});
  try{await nbPut({id:'t'+Date.now().toString(36),ts:Date.now(),kind:'take',voice:$('voice').value,vowel:n.vw,midi:n.m,score:r.q,stats,cues:[],memo:`내 노래 고치기에서 맞게 난 음 (${R.P.title.slice(0,20)}, "${mrLy(n.ly)}")`,blob:mrWav(seg,sr)});
    $('mrSaveStat').textContent=`${mrNote(n.m)} "${VOWEL_KO[n.vw]}" 기준 소리로 저장했어요`;toast('기준 소리로 저장했어요. 모범 소리 단추에서도 이 녹음을 먼저 들려 드려요.','good',4500);mrModelUI();}
  catch(e){toast('이 브라우저에서는 녹음을 저장하지 못했어요','bad');}}

/* =========================================================
   앱 전체 모범 소리를 내 목소리 쪽으로
   1) 같은 높이·모음으로 저장한 내 기준 소리(실제 녹음)가 있으면 그것
   2) 없으면 내 목소리 지문(맞게 낸 음들의 공명 자리·떨림)을 입힌 합성음
   3) 지문이 없거나 끄면 지금까지의 합성음
   ========================================================= */
function mrModelOn(){return load('bc_mirror_model',true)&&!!load('bc_voice_print',null);}
(function(){if(typeof renderVoice!=='function')return;const orig=renderVoice;
  // 합성기가 쓰는 모음 공명표(VOW)를 이 한 번만 내 값으로 바꿔 끼우고, 떨림도 내 떨림(건강한 범위로 맞춤)으로
  renderVoice=function(o,sr){const pr=o.kind==='good'&&mrModelOn()?load('bc_voice_print',null):null;
    if(!pr||pr.voice!==o.voice)return orig(o,sr);
    const V=VOICES[o.voice],g=V.female?'f':'m',row=VOW[g][o.vowel],keep=row.slice(),fm=pr.formants&&pr.formants[o.vowel],fsc=V.fs||1;
    if(fm){row[0]=Math.max(200,Math.min(1000,fm.F1))/fsc;row[1]=Math.max(600,Math.min(2800,fm.F2))/fsc;}
    const pm={...(o.pmod||{})};if(pr.vibRate)pm.vibR=Math.max(5.2,Math.min(6.4,pr.vibRate));if(pr.vibExt)pm.vibE=Math.max(35,Math.min(70,pr.vibExt));
    try{return orig({...o,pmod:pm},sr);}finally{for(let i=0;i<keep.length;i++)row[i]=keep[i];}};})();
(function(){if(typeof play!=='function')return;const orig=play;
  play=function(kind,midi){if(kind==='good'&&load('bc_mirror_model',true)&&typeof NB!=='undefined'){const o=curOpt(),m=midi??o.midi;
      const ref=NB.refs.find(r=>r.kind==='take'&&r.voice===o.voice&&r.vowel===o.vowel&&r.midi===m&&r.blob);
      if(ref&&typeof nbPlay==='function'){nbPlay([refUrl(ref)]);if(!MR.toldRef){MR.toldRef=1;toast('저장해 둔 내 기준 소리(실제 녹음)로 들려 드려요','info',3000);}return;}}
    return orig(kind,midi);};})();
function mrModelUI(){const el=$('mrModel');if(!el)return;const pr=load('bc_voice_print',null),on=load('bc_mirror_model',true);
  const refs=typeof NB!=='undefined'?NB.refs.filter(r=>r.kind==='take'&&r.voice===$('voice').value).length:0;
  el.innerHTML=`<div class="card-h"><h3>모범 소리를 내 목소리로</h3><label class="mr-sw"><input type="checkbox" id="mrModelOn"${on?' checked':''}><span>${on?'켜짐':'꺼짐'}</span></label></div>
    <p class="muted" style="margin:0">앱 곳곳의 모범 소리(위쪽 모범 소리 단추, 레슨, 노래 예시, 좋은 소리 듣기)를 이 순서로 골라요.</p>
    <ol class="mr-order"><li class="${refs?'ok':''}">같은 음·모음으로 저장한 <b>내 기준 소리</b>(실제 녹음) ${refs?`· ${refs}개 있음`:'· 아직 없음'}</li>
      <li class="${pr?'ok':''}">그 밖에는 <b>내 목소리 지문</b>(내 목소리의 특징)을 입혀서 앱이 만든 소리 ${pr?`· 맞게 낸 음 ${pr.n}개로 만들었어요 (${new Date(pr.ts).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})})`:'· 노래를 한 번 부르면 생겨요'}</li>
      <li>둘 다 없거나 꺼 두면 앱의 기본 소리</li></ol>
    ${pr?`<div class="row" style="margin-top:8px"><button class="btn sm" id="mrHearBase">${ICON('vol')}앱의 기본 소리</button><button class="btn sm primary" id="mrHearMine">${ICON('vol')}내 목소리를 입힌 소리</button><span class="hint">위에서 고른 음·모음으로 들려 드려요</span></div>`:''}`;
  $('mrModelOn').onchange=e=>{store('bc_mirror_model',e.target.checked);if(typeof VCACHE!=='undefined')VCACHE.clear();mrModelUI();};
  const hear=mine=>{const was=load('bc_mirror_model',true);store('bc_mirror_model',mine);if(typeof VCACHE!=='undefined')VCACHE.clear();const c=ensureCtx(),o=curOpt();
    S.playing=buildTone(c,{midi:o.midi,vowel:o.vowel,voice:o.voice,kind:'good',dur:3},c.currentTime+0.05,S.master);store('bc_mirror_model',was);if(typeof VCACHE!=='undefined')VCACHE.clear();};
  if(pr){$('mrHearBase').onclick=()=>hear(false);$('mrHearMine').onclick=()=>hear(true);}}

/* ---------- 연결 ---------- */
$('mrStart').onclick=mrRun;$('mrStop').onclick=()=>{mrStopRun();mrStopPlay();};
$('mrDemo').onclick=mrDemo;
$('mrSong').onchange=()=>{MR.res=null;$('mrOut').innerHTML='';mrRefresh();};
$('voice').addEventListener('change',()=>{if(!MR.running){MR.res=null;if($('mrOut'))$('mrOut').innerHTML='';mrRefresh();mrModelUI();}});
$('mrListen').onclick=async()=>{await ctxReady();mrStopPlay();const P=mrBuildPlan();if(!P)return;const c=ensureCtx(),z=c.currentTime+0.15;
  P.notes.forEach(n=>pianoNote(c,n.m,z+n.x0,Math.max(0.15,(n.x1-n.x0)*0.92),0.28));$('mrStatus').textContent='피아노로 들려 드리는 중 · 가락을 익혀 두세요';};
