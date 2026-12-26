/* 벨칸토 코치 v3 — 기능 구현 목록(2026-12-11) 중 v3wire.js에 아직 없던 것. 화면(디자인)과 떨어진 기능 창구만 둔다.
   새 뮤즈 디자인이 오면 단추·카드를 이 창구에 잇기만 하면 된다. 필요: engine.js · soundkit.js · v3wire.js(BCMic)
   - BCPrefs  첫 실행 설정(파트·수준·부르는 곳·고민) 저장/다시 하기
   - BCMicGate 마이크 허락 확인 + 거부·없음·안전하지 않은 주소 안내 글
   - BCTake   전체 녹음 → 구간 코드화(초록/노랑/빨강, 이어지면 합침, 이유·피드백 한 줄) → 저장(IndexedDB) → 구간·꾹 반복·여러 구간 2초 텀·그룹·처음부터 재생
   - BCDrill  소리 내기 패턴 3개(롱톤·5도 스케일·아르페지오) · 반음 조옮김 · 시작음 · 롱톤 누르는 동안 유지 · 가이드 톤 · 음역대 이어 부르기 · 센트 판정
   악보 사진·PDF 읽기는 앱 안에서 정확히 할 방법이 아직 없어 넣지 않음(모름). 지금은 MusicXML, 사진 악보는 choir-score 절차(사람+클로드)로 MusicXML을 만든 뒤 넣는다. */
(function(){
'use strict';
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function ctx(){return window.ensureCtx?ensureCtx():(S.ctx||(S.ctx=new AudioContext()));}
var PART_V={'소프라노':'soprano','메조소프라노':'mezzo','알토':'alto','테너':'tenor','바리톤':'baritone','베이스':'bass'};/* 더함(디자인 11차 D8) */
var NK=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'],NE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
function hz(m){return 440*Math.pow(2,(m-69)/12);}
function nname(m){var k=((m%12)+12)%12;return NK[k]+' '+NE[k]+(Math.floor(m/12)-1);}

/* ---------- 첫 실행 설정 ---------- */
var BCPrefs={
  get:function(){return LS.get('bc3_prefs',null);},
  done:function(){var p=this.get();return !!(p&&p.part&&p.level);},
  set:function(o){var p=Object.assign({},this.get()||{},o,{t:Date.now()});LS.set('bc3_prefs',p);if(p.part)LS.set('bc3_part',p.part);if(p.level)LS.set('bc3_level',p.level);this.emit(p);return p;},
  reset:function(){localStorage.removeItem('bc3_prefs');this.emit(null);},
  voice:function(){var p=this.get();return PART_V[(p&&p.part)||LS.get('bc3_part',typeof PART_DEFAULT!=='undefined'?PART_DEFAULT:'소프라노')]||'tenor';},
  _l:[],on:function(f){this._l.push(f);},emit:function(p){this._l.forEach(function(f){try{f(p);}catch(e){}});}
};

/* ---------- 마이크 허락 ---------- */
/* 더함(디자인 11차 D30): 기기 가리기 — 아이폰(iPhone·iPad·iPod)·안드로이드·그 밖(컴퓨터) */
var MG_UA=navigator.userAgent||'',MG_DEV=/iPhone|iPad|iPod/i.test(MG_UA)?'ios':/Android/i.test(MG_UA)?'android':'other';
/* 고침 재리뷰 D30: 맥 사파리(아이패드 데스크톱 모드는 터치로 가림) */var MG_MACSAF=MG_DEV==='other'&&/Macintosh/.test(MG_UA)&&/Safari/.test(MG_UA)&&!/Chrome|Chromium|Edg|Firefox/.test(MG_UA);if(MG_MACSAF&&navigator.maxTouchPoints>1){MG_DEV='ios';MG_MACSAF=false;}
var BCMicGate={
  state:async function(){if(!window.isSecureContext)return 'insecure';if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return 'nodevice';
    /* 12-13 마이크 고정: 한 번 허용했으면(브라우저 권한 또는 앱이 저장한 표시·쓰던 스트림) 다시 묻는 단계를 건너뜀 */
    var rem=!!(window.BCMic&&((BCMic.on)||(BCMic.remembered&&BCMic.remembered())));
    try{var q=await navigator.permissions.query({name:'microphone'});return q.state==='prompt'&&rem?'granted':q.state;}catch(e){return rem?'granted':'prompt';}},
  ask:async function(){if(window.BCMic&&BCMic.granted){try{if(BCMic.on||(BCMic.warm&&BCMic.warm.stream&&BCMic.warm.stream.active))return{ok:true};}catch(e){}}
    try{var s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(function(t){t.stop();});try{localStorage.setItem('bc3_mic_ok','true');}catch(e2){}return{ok:true};}
    catch(e){return{ok:false,why:e&&e.name==='NotAllowedError'?'denied':e&&e.name==='NotFoundError'?'nodevice':'error'};}},
  MSG:{denied:{t:'마이크가 꺼져 있어요',d:MG_DEV==='ios'?'주소창 왼쪽 "ㅁ" 모양 → 웹사이트 설정 → 마이크를 "허용"으로 바꿔 주세요. 소리는 휴대폰 안에서만 분석하고 밖으로 보내지 않아요.':MG_DEV==='android'?'주소창 옆 자물쇠 → 사이트 설정 → 마이크에서 "허용"을 눌러 주세요. 소리는 휴대폰 안에서만 분석하고 밖으로 보내지 않아요.':(MG_MACSAF?'Safari 메뉴 → 이 웹사이트 설정 → 마이크를 "허용"으로 바꿔 주세요.':'주소창 왼쪽 자물쇠(조절) 모양 → 사이트 설정 → 마이크를 "허용"으로 바꿔 주세요.')+' 소리는 이 기기 안에서만 분석하고 밖으로 보내지 않아요.'},/* 고침 재리뷰 D30: 컴퓨터는 컴퓨터 설명만 *//* 더함(디자인 11차 D30): 기기에 맞는 설명 하나만 */
    nodevice:{t:'마이크를 찾지 못했어요',d:'이어폰 마이크나 휴대폰 마이크가 연결돼 있는지 확인해 주세요.'},
    insecure:{t:'안전한 주소에서만 마이크를 쓸 수 있어요',d:'https:// 로 시작하는 주소로 열어 주세요.'},
    error:{t:'마이크를 켜지 못했어요',d:'다른 앱이 마이크를 쓰고 있지 않은지 확인하고 다시 시도해 주세요.'}},
  /* 더함(디자인 11차 D30): 거부 안내 시트 — 기기에 맞는 숫자 순서 3줄 + '허락했어요, 다시 켜기'(큰 단추) + 둘째 단추(기본 '닫기')
     onOk: 다시 켜기가 허락되면 부를 일. alt: {label, action} 둘째 단추를 바꿀 때(노래방 '마이크 없이 부르기' 등) */
  STEPS:{ios:['주소창 왼쪽 ㅁ 모양을 눌러요.','‘웹사이트 설정’을 눌러요.','‘마이크’를 ‘허용’으로 바꿔요.'],
    android:['주소창 옆 자물쇠를 눌러요.','‘사이트 설정’을 눌러요.','‘마이크’에서 ‘허용’을 눌러요.'],
    pc:['주소창 왼쪽 자물쇠(조절) 모양을 눌러요.','‘사이트 설정’을 눌러요.','‘마이크’를 ‘허용’으로 바꿔요.'],
    macsafari:['맨 위 ‘Safari’ 메뉴를 눌러요.','‘이 웹사이트 설정’을 눌러요.','‘마이크’를 ‘허용’으로 바꿔요.']},/* 고침 재리뷰 D30 */
  dev:MG_DEV,
  sheetHTML:function(){return '';/* bc-59(사용자): 기기별 '허용' 안내 줄은 없앰 — 한 줄 제목 + 다시 켜기만 */var L=this.STEPS[MG_DEV==='ios'?'ios':MG_DEV==='android'?'android':(MG_MACSAF?'macsafari':'pc')],h;/* 고침 재리뷰 D30: 기기에 맞는 것 하나만 */
    h='<ol class="mg-steps">'+L.map(function(t,i){return '<li><span class="mg-n">'+(i+1)+'</span><span>'+t+'</span></li>';}).join('')+'</ol>';
    return '<div class="mg-box">'+h+'<p class="mg-safe">소리는 '+(MG_DEV==='other'?'이 기기':'휴대폰')+' 안에서만 분석하고 밖으로 보내지 않아요.</p></div>';},
  sheet:function(onOk,alt){var self=this;if(typeof openSheet!=='function')return false;mgCss();
    openSheet('마이크가 꺼져 있어요','',this.sheetHTML(),'다시 켜기',function(){
      self.ask().then(function(r){if(r&&r.ok){if(onOk)onOk();}else self.sheet(onOk,alt);});},alt||{label:'닫기',action:function(){}});
    return true;}
};
function mgCss(){if(document.getElementById('mgCss'))return;var st=document.createElement('style');st.id='mgCss';
  st.textContent='#sheetChips .mg-box{width:100%;display:block}.mg-steps{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:12px}'+
  '.mg-steps li{display:flex;align-items:center;gap:12px;font-size:15px;line-height:22px;color:#191F28;font-weight:500}'+
  '.mg-n{flex:0 0 24px;width:24px;height:24px;border-radius:50%;background:#F5F7F7;color:#09131F;font-size:14px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}'+
  '.mg-one{margin:4px 0 0;font-size:15px;line-height:22px;color:#191F28}.mg-safe{margin:14px 0 0;font-size:14px;line-height:20px;color:#4E5968}';
  document.head.appendChild(st);}
/* 더함(디자인 11차 D30): 마이크를 켜려다 거부되면(v3wire MIC.denied) 안내 시트를 띄우고, 다시 켜기가 되면 방금 누른 시작 단추를 한 번 더 누름.
   노래방(노래 연습 화면)은 노래방이 따로 안내하므로 띄우지 않음 */
var MG_LAST={b:null,t:0};
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('button');if(!b||b.closest('#sheet'))return;MG_LAST={b:b,t:Date.now()};},true);
BCMicGate.autoSheet=function(){if(typeof current!=='undefined'&&current==='song')return;var b=MG_LAST.b,fresh=b&&Date.now()-MG_LAST.t<30000;
  BCMicGate.sheet(function(){if(fresh&&document.contains(b)&&b.offsetParent!==null)b.click();});};

/* ---------- 녹음 → 구간 코드화 → 다시 듣기 ---------- */
var FB={good:['목에 힘 없이 소리가 열렸어요. 이 느낌을 기억해요.','숨이 고르게 이어졌어요. 이대로 가요.'],
  breath:['숨이 새어 소리가 흐려졌어요. "응" 하듯 성대를 살짝 붙이고 다시 내 봐요.','숨소리가 섞였어요. 소리를 반만 크게, 대신 또렷하게 내 봐요.'],
  pitch:['음이 흔들렸어요. 한 음을 짧게 끊어 내 봐요.','중심음이 출렁였어요. 숨을 고르게, 천천히 내보내요.'],
  throat:['목이 조였어요. 어깨를 내리고 하품 시작처럼 목 안을 열어요.','소리를 눌러 냈어요. 크기를 줄이고 "하" 하듯 가볍게 시작해요.']};
var WHY={good:'바른 소리',breath:'숨 섞임',pitch:'음 흔들림',throat:'목 조임'};
var Q={good:'good',breath:'warn',pitch:'warn',throat:'bad'};
var REC={on:false};
var VOICED_MIN=0.45;/* 고침 12-11 마이크: 구간 판정 유성 비율 문턱(예전 0.8) */
function sumFrames(fr,voice,mid){var opt={mode:'take',targetMidi:mid,voice:voice,vowel:'a',hold:fr.length*0.02,hop:0.02,frames:fr,free:mid==null};var s=summarize(fr,opt);if(!s||!s.ok)return null;
  var d=diagnose(s,opt),V=VOICES[voice],bad=d.F.filter(function(f){return f.level!=='good'&&!f.hold;}).map(function(f){return f.key;}),hard=d.F.filter(function(f){return f.level==='bad'&&!f.hold;}).map(function(f){return f.key;}),has=function(K){return bad.some(function(k){return K.indexOf(k)>=0;});};
  var pj=typeof phonJudge==='function'?phonJudge(s,V.female):null,vj=typeof vibJudge==='function'?vibJudge(s.vibRate,s.vibExt,s.vibCV,V.female,'take'):null;
  /* 판정 순서는 v3wire judgeRecent와 같음(합성 72개 중 70개 맞음) */
  var pr=window.bcPressed?bcPressed(d.F,!!V.female,s.midi,mid==null,s.f0,voice,s.alpha):hard.indexOf('throat')>=0,pg=d.F.some(function(f){return (f.key==='pressed'||f.key==='pressGuard')&&f.level!=='good'&&!f.hold;});
  var k=(pj==='pressed'||(pr&&pg))?'throat':(pj==='breathy'||has(['breathy','noisy','onsetB']))?'breath':pr?'throat':(vj==='wobble'||vj==='bleat'||has(['wobble','bleat']))?'pitch':'good';
  return{kind:k,s:s};}
/* 12-27 지난 녹음: 고칠 구간에 적힌 문제 이름마다 몇 곳인지 */
function issOf(segs){var o={};(segs||[]).forEach(function(g){if(g.q==='good')return;(g.marks||[]).forEach(function(m){o[m.name]=(o[m.name]||0)+1;});});return o;}
function takesChanged(){try{window.dispatchEvent(new Event('bc-takes'));}catch(e){}}
var BCTake={
  /* 녹음 시작: v3wire 마이크가 켜져 있으면 그 소리를 같이 받고, 아니면 직접 켬 */
  start:async function(){if(REC.on)return true;var c=ctx(),src;
    if(window.BCMic&&BCMic.on&&BCMic.src)src=BCMic.src;else{try{REC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});}catch(e){return false;}src=c.createMediaStreamSource(REC.stream);REC.own=src;}
    await BCCap.ready(c);if(REC.on)return true;/* bc-67: 모으기는 v3wire BCCap(AudioWorklet, 못 쓰면 옛 ScriptProcessor) */
    if(!REC.own&&BCMic.src!==src){if(!BCMic.on||!BCMic.src)return false;src=BCMic.src;c=src.context;}if(!REC.own&&!BCMic.on)return false;/* 기다리는 사이 마이크가 바뀌었으면 새 것에 */
    var ch=REC.chunks=[];REC.sr=c.sampleRate;REC.sp=BCCap.make(c,4096,function(d){ch.push(d);});
    REC.sp.on(src);REC.src=src;REC.on=true;REC.t0=Date.now();return true;},
  /* 녹음 끝(재생 멈춤 stop과 이름이 겹쳐 덮이던 것을 finish로 나눔) */
  finish:function(){if(!REC.on)return null;REC.on=false;REC.sp.stop();
    if(REC.stream)REC.stream.getTracks().forEach(function(t){t.stop();});REC.stream=null;REC.own=null;/* bc-68: 남아 있으면 다음 녹음이 다시 켠 마이크에 안 이어짐 */
    var n=REC.chunks.reduce(function(a,b){return a+b.length;},0),d=new Float32Array(n),o=0;REC.chunks.forEach(function(b){d.set(b,o);o+=b.length;});REC.chunks=null;
    return{id:'t'+REC.t0,t:REC.t0,sr:REC.sr,data:d,dur:n/REC.sr};},
  /* bc-67: 아직 오는 중인 소리까지 모두 받은 뒤 끝냄(끝부분이 잘리지 않게). 기다리는 사이 finish가 먼저 불렸으면 null.
     같은 녹음인지는 녹음 번호(REC.t0)로 봄 — 앱을 나갔다 오면 기다리는 사이에도 소리 연결(REC.sp)은 새것으로 바뀔 수 있음. 바뀌었으면 새 연결의 남은 소리도 받음 */
  finishAll:function(){if(!REC.on)return Promise.resolve(null);var id=REC.t0,n=0,go=function(){if(!REC.on||REC.t0!==id)return null;var sp=REC.sp;
      return sp.flush().then(null,function(){}).then(function(){if(!REC.on||REC.t0!==id)return null;return REC.sp!==sp&&n++<2?go():BCTake.finish();});};return Promise.resolve(go());},
  recording:function(){return REC.on;},
  /* 구간 코드화: 전체를 한 번 0.02초 간격으로 분석 → 2초 창을 1초씩 밀며(합성 시험: 테너 5구간 모두 맞음, 소프라노는 소리 끝에서 짧은 목 조임 오판 2곳) 판정 → 같은 색이 이어지면 합침 */
  analyze:async function(take,o){o=o||{};var voice=o.voice||BCPrefs.voice(),W=o.win||2,H=o.hop||1;
    var pk=0,dd=take.data;for(var i=0;i<dd.length;i+=8)pk=Math.max(pk,Math.abs(dd[i]));var y=new Float32Array(dd.length);if(pk>0)for(i=0;i<dd.length;i++)y[i]=dd[i]*0.5/pk;
    var fr=await analyzeBuffer(y,take.sr),win=[];
    /* 고침 12-11 마이크: 예전엔 2초 창의 유성 비율 0.8 이상만 판정해 가사·자음·숨이 섞인 실제 노래(Ave Maria 0/19창)는 구간이 0개였음.
       이제 70 Hz 아래(웅웅 잡음)는 무성으로 치고, 유성 비율 0.45 이상 + 유성 시간 0.8초 이상이면 유성 프레임만 모아 판정 */
    var VF=VOICED_MIN;
    for(var a=0;a+W<=take.dur+0.01;a+=H){var sl=fr.filter(function(f){return f.t>a&&f.t<=a+W;}),sv=sl.filter(function(f){return f.voiced&&f.f0&&f.f0>=70;});var vf=sl.length?sv.length/sl.length:0;
      var r=(vf>=VF&&sv.length*0.02>=0.8)?sumFrames(sv,voice,o.midi):null;win.push({a:a,b:Math.min(take.dur,a+W),kind:r?r.kind:null,s:r&&r.s,vf:vf});
      if(win.length%20===0)await new Promise(function(z){setTimeout(z,0);});}
    var seg=[];win.forEach(function(w){if(!w.kind)return;var L=seg[seg.length-1];
      if(L&&L.kind===w.kind&&w.a<=L.b+0.01){L.b=w.b;L.n++;}else seg.push({a:w.a,b:w.b,kind:w.kind,n:1,f0:w.s&&w.s.f0});});
    /* 한 창짜리 섬(앞뒤가 같은 색인데 가운데만 다른 1.5초)은 앞뒤 색으로 흡수 */
    for(var z=1;z<seg.length-1;z++)if(seg[z].n===1&&seg[z-1].kind===seg[z+1].kind&&seg[z].a<=seg[z-1].b+0.01&&seg[z+1].a<=seg[z].b+0.01){seg[z-1].b=seg[z+1].b;seg[z-1].n+=1+seg[z+1].n;seg.splice(z,2);z--;}
    /* 겹친 창 때문에 앞 구간 끝과 뒤 구간 시작이 겹치면 가운데서 자름 */
    for(i=1;i<seg.length;i++)if(seg[i].a<seg[i-1].b){var m=(seg[i].a+seg[i-1].b)/2;seg[i-1].b=m;seg[i].a=m;}
    seg.forEach(function(g,j){g.i=j+1;g.q=Q[g.kind];g.why=WHY[g.kind];g.fb=FB[g.kind][j%2];g.a=Math.round(g.a*10)/10;g.b=Math.round(g.b*10)/10;g.label=g.a.toFixed(1)+'–'+g.b.toFixed(1)+'초';});
    take.segs=seg;return seg;},
  groups:function(seg){var G={good:[],warn:[],bad:[]};(seg||[]).forEach(function(g){if(G[g.q])G[g.q].push(g);});return{good:G.good,warn:G.warn,bad:G.bad,count:{good:G.good.length,warn:G.warn.length,bad:G.bad.length}};},
  /* 저장(휴대폰 안 IndexedDB, 24 kHz 16비트로 줄여 1분에 약 2.9 MB) — 최근 20개만 */
  db:function(){return new Promise(function(ok,no){var r=indexedDB.open('bc3',1);r.onupgradeneeded=function(){r.result.createObjectStore('takes',{keyPath:'id'});};r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};});},
  save:async function(take){var sr=24000,k=take.sr/sr,n=Math.floor(take.data.length/k),pcm=new Int16Array(n);for(var i=0;i<n;i++){var v=take.data[Math.floor(i*k)];pcm[i]=Math.max(-32767,Math.min(32767,v*32767));}
    var db=await this.db(),rec={id:take.id,t:take.t,dur:take.dur,sr:sr,pcm:pcm.buffer,segs:take.segs||null,title:take.title||null};
    await new Promise(function(ok,no){var tx=db.transaction('takes','readwrite');tx.objectStore('takes').put(rec);tx.oncomplete=ok;tx.onerror=function(){no(tx.error);};});
    await this.prune();return rec.id;},
  /* 12-27 지난 녹음: 남기는 규칙은 여기 한 곳(잠가 넣는 v3guard save도 이것을 부름) — 최근 20개 + '보관'한 것 + 목소리가 잡힌 맨 처음 것(처음과 지금을 견줘 듣게) */
  prune:async function(){var L=await this.list(),v=L.filter(function(x){return x.bars.length;}),first=v.length?v[v.length-1].id:null,n=0;
    for(var j=0;j<L.length;j++){if(L[j].keep||L[j].id===first)continue;if(++n>20)await this.remove(L[j].id);}takesChanged();},
  /* 이름·보관 표시만 고침(소리는 그대로). 읽고 쓰기를 한 거래 안에서 */
  mark:async function(id,p){var db=await this.db();return new Promise(function(ok,no){var tx=db.transaction('takes','readwrite'),st=tx.objectStore('takes'),q=st.get(id),hit=false;q.onsuccess=function(){var v=q.result;if(!v)return;hit=true;if('title' in p)v.title=p.title||null;if('keep' in p)v.keep=!!p.keep;st.put(v);};tx.oncomplete=function(){takesChanged();ok(hit);};tx.onerror=tx.onabort=function(){no(tx.error);};});},
  list:async function(){var db=await this.db();return new Promise(function(ok){var out=[],tx=db.transaction('takes'),c=tx.objectStore('takes').openCursor();c.onsuccess=function(){var r=c.result;if(r){var v=r.value;out.push({id:v.id,t:v.t,dur:v.dur,title:v.title,keep:!!v.keep,count:v.segs?BCTake.groups(v.segs).count:null,
    bars:(v.segs||[]).map(function(g){return[g.a,g.b,g.q];}),iss:issOf(v.segs)});r.continue();}else ok(out.sort(function(a,b){return b.t-a.t;}));};});},
  load:async function(id){var db=await this.db();var v=await new Promise(function(ok){var r=db.transaction('takes').objectStore('takes').get(id);r.onsuccess=function(){ok(r.result);};});if(!v)return null;
    var p=new Int16Array(v.pcm),d=new Float32Array(p.length);for(var i=0;i<p.length;i++)d[i]=p[i]/32767;return{id:v.id,t:v.t,sr:v.sr,data:d,dur:v.dur,segs:v.segs,title:v.title};},
  remove:async function(id){var db=await this.db();return new Promise(function(ok){var tx=db.transaction('takes','readwrite');tx.objectStore('takes').delete(id);tx.oncomplete=ok;});},
  /* 재생 */
  _buf:function(take){if(take._ab&&take._ab.ctx===ctx())return take._ab.b;var c=ctx(),b=c.createBuffer(1,take.data.length,take.sr);b.copyToChannel(take.data,0);take._ab={ctx:c,b:b};return b;},
  _src:[],
  stop:function(){this._src.forEach(function(s){try{s.stop();}catch(e){}});this._src=[];clearTimeout(this._tm);if(this.onend)this.onend(null);},
  _play:function(take,a,b,at,loop){var c=ctx(),s=c.createBufferSource();s.buffer=this._buf(take);var g=c.createGain();g.gain.value=1;s.connect(g);g.connect(S.master||c.destination);
    if(loop){s.loop=true;s.loopStart=a;s.loopEnd=b;s.start(at,a);}else s.start(at,a,Math.max(0.05,b-a));this._src.push(s);return s;},
  /* 구간 하나 */
  playSeg:function(take,seg){this.stop();var c=ctx();this._play(take,seg.a,seg.b,c.currentTime+0.05);this._end((seg.b-seg.a)+0.1,[seg]);},
  /* 꾹 누르는 동안 반복: 누를 때 hold(), 뗄 때 돌려받은 함수를 부름 */
  hold:function(take,seg){this.stop();var self=this,c=ctx();this._play(take,seg.a,seg.b,c.currentTime+0.03,true);if(this.onplay)this.onplay(seg);return function(){self.stop();};},
  /* 여러 구간을 순서대로, 사이에 gap초(기본 2초) */
  playSeq:function(take,segs,gap){this.stop();gap=gap==null?2:gap;var c=ctx(),t=c.currentTime+0.05,self=this,list=segs.slice().sort(function(x,y){return x.a-y.a;}),marks=[];
    list.forEach(function(g){self._play(take,g.a,g.b,t);marks.push({seg:g,at:t});t+=(g.b-g.a)+gap;});
    marks.forEach(function(m){setTimeout(function(){if(self.onplay)self.onplay(m.seg);},Math.max(0,(m.at-c.currentTime)*1000));});
    this._end(t-c.currentTime-gap,list);},
  playGroup:function(take,q,gap){var g=this.groups(take.segs)[q]||[];if(g.length)this.playSeq(take,g,gap);},
  playAll:function(take){this.stop();var c=ctx();this._play(take,0,take.dur,c.currentTime+0.05);this._end(take.dur+0.1,null);},
  _end:function(sec,list){var self=this;clearTimeout(this._tm);this._tm=setTimeout(function(){self._src=[];if(self.onend)self.onend(list);},sec*1000);}
};

/* ---------- 소리 내기 연습 ---------- */
/* 음역대 이어 부르기 구간: 앱 VOICES(교재 표준 음역)에서 위아래 끝을 덜어 낸 '연습용 편한 구간'. 패턴 맨 위 음이 이 구간 꼭대기를 넘지 않게 시작음을 올린다.
   소프라노 도4–파5 · 알토 솔3–도5 · 테너 도3–솔4 · 바리톤 라2–미4 · 베이스 파2–도4 (교수법 일반값, 사람마다 다름) */
var RANGE={soprano:[60,77],mezzo:[57,74],alto:[55,72],tenor:[48,67],baritone:[45,64],bass:[41,60]};
/* 고침 최종리뷰 12-13: 음역 값은 v3.html PART_FULL 한 곳 — 있으면 그 값(초보 연습 음역)으로 맞춤. 위 숫자는 표가 없을 때만 */
(function(){try{if(typeof PART_FULL==='undefined')return;for(var k in PART_FULL){var F=PART_FULL[k];if(RANGE[F.id])RANGE[F.id]=[F.lo,F.hi];}}catch(e){}})();
var PAT={long:{name:'롱톤',steps:[0],beat:4},fifth:{name:'5도 스케일',steps:[0,2,4,5,7,5,4,2,0],beat:0.55},arp:{name:'아르페지오',steps:[0,4,7,4,0],beat:0.7}};
var DR={pat:'fifth',shift:0,start:null};
var BCDrill={
  PAT:PAT,RANGE:RANGE,
  base:function(voice){voice=voice||BCPrefs.voice();return RANGE[voice][0];},
  start:function(){return DR.start!=null?DR.start:this.base();},
  setStart:function(m){DR.start=m;return this.info();},
  up:function(){DR.start=this.start()+1;return this.info();},
  down:function(){DR.start=this.start()-1;return this.info();},
  reset:function(){DR.start=null;return this.info();},
  pattern:function(p){if(p)DR.pat=p;return DR.pat;},
  notes:function(p,start){var P=PAT[p||DR.pat],s=start!=null?start:this.start();return P.steps.map(function(x){return s+x;});},
  info:function(){var s=this.start();return{start:s,name:nname(s),hz:Math.round(hz(s)*10)/10,isBase:s===this.base(),notes:this.notes().map(nname)};},
  /* 가이드 톤: 불러야 할 음을 피아노로 차례로 — 돌려주는 값은 [{m,at,dur}] */
  guide:function(p,start,o){o=o||{};var P=PAT[p||DR.pat],ns=this.notes(p,start),c=ctx(),t=(o.at!=null?o.at:c.currentTime+0.15),beat=P.beat*(o.slow||1),out=[];
    ns.forEach(function(m,i){var d=i===ns.length-1&&p!=='long'?beat*1.8:beat;if(window.BCSound)BCSound.piano.note(m,{at:t,dur:d*0.95,vel:0.5});out.push({m:m,at:t,dur:d});t+=d;});return out;},
  /* 롱톤: 건반을 누르는 동안 유지 — press()는 놓을 때 부를 함수를 돌려줌 */
  press:function(m){var c=ctx(),g=c.createGain();g.gain.value=1;g.connect(S.master||c.destination);if(window.BCSound)BCSound.piano.note(m,{dur:12,vel:0.55,dest:g});
    return function(){var t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+0.25);setTimeout(function(){try{g.disconnect();}catch(e){}},400);};},
  /* 음역대 이어 부르기: 가이드 → (부를 시간) → 2초 쉼 → 반음 위 … 꼭대기까지. onStep({i,start,name,notes,phase:'guide'|'sing'|'rest'}) */
  ladder:function(p,o){o=o||{};var self=this,voice=o.voice||BCPrefs.voice(),R=RANGE[voice],P=PAT[p||DR.pat],top=R[1]-Math.max.apply(null,P.steps),
      s=o.from!=null?o.from:R[0],stop=false,tm=[];
    function step(){if(stop||s>top){if(o.onDone&&!stop)o.onDone();return;}var g=self.guide(p,s),len=g.reduce(function(a,x){return a+x.dur;},0),info={start:s,name:nname(s),notes:self.notes(p,s)};
      if(o.onStep)o.onStep(Object.assign({phase:'guide'},info));
      tm.push(setTimeout(function(){if(o.onStep)o.onStep(Object.assign({phase:'sing'},info));},len*1000+150));
      tm.push(setTimeout(function(){if(o.onStep)o.onStep(Object.assign({phase:'rest'},info));},len*2000+300));
      tm.push(setTimeout(function(){s++;step();},len*2000+300+2000));}
    step();return{stop:function(){stop=true;tm.forEach(clearTimeout);if(window.BCSound)BCSound.stop();},top:top,from:s};},
  /* 음 판정: 옥타브 차이는 같은 음으로 봄. ±15¢ 맞음, ±50¢까지 조금, 그 밖은 많이 */
  judge:function(f0,m){if(!f0)return null;var c=1200*Math.log2(f0/hz(m));c=((c+600)%1200+1200)%1200-600;c=Math.round(c);
    var a=Math.abs(c),lv=a<=15?'ok':a<=50?'near':'far';
    return{cents:c,text:lv==='ok'?'딱 맞아요':(lv==='near'?'조금 ':'많이 ')+(c<0?'낮아요':'높아요'),/* 더함(디자인 11차 D2): ¢ 대신 쉬운 말 */level:lv,q:lv==='ok'?'good':'warn',
      tip:lv==='ok'?'맞아요. 다음 음으로 가요.':c<0?'조금 낮아요. 숨을 채우고 소리를 위에서 내려 받듯 생각해요.':'조금 높아요. 힘을 빼고 숨을 천천히 내보내요.'};},
  hz:hz,name:nname
};

/* 고침 12-11 마이크: '다시 켜기'로 마이크가 새로 열리면 녹음도 새 마이크에 다시 이음 */
if(window.BCMic&&BCMic.listen)BCMic.listen(function(e){if(e.type!=='restarted'||!REC.on||REC.own||!BCMic.src||REC.src===BCMic.src)return;
  REC.sp.cut(REC.src);
  /* 고침 12-22: 오디오를 새로 만들었으면 녹음 연결도 새 오디오에서 다시 만듦(표본 수가 다르면 처음 것에 맞춤) */
  if(REC.sp.ctx!==BCMic.src.context)try{var c=BCMic.src.context,k=c.sampleRate/REC.sr,ch=REC.chunks,was=REC.sp;was.flush().then(was.stop,was.stop);/* 나가기 전에 모은 조각이 아직 오는 중이면 마저 받고 끔(새 소리보다 먼저 옴) */
    REC.sp=BCCap.make(c,4096,function(d){if(k===1){ch.push(d);return;}
      var n=Math.floor(d.length/k),o=new Float32Array(n);for(var i=0;i<n;i++)o[i]=d[Math.floor(i*k)];ch.push(o);});}catch(x){console.warn(x);}
  try{REC.sp.on(BCMic.src);REC.src=BCMic.src;}catch(x){console.warn(x);}});
window.BCPrefs=BCPrefs;window.BCMicGate=BCMicGate;window.BCTake=BCTake;window.BCDrill=BCDrill;
})();
