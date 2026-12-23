/* fb10 12-12: '후두 안정 연습' 화면(#view-larynx) — 9번 피드백 원칙
   - 설명 글 대신 움직이는 해부 그림 하나(옆모습 목 + 후두). 예시: 음이 올라도 후두 제자리(초록). 틀린 예: 후두가 따라 올라가며 빨강, 끝에 억지로 누른 소리(아래로 빨강)
   - 부르는 동안 그림이 마이크를 따라 움직임: v3drills의 drawLar(F1·F2를 기준과 견준 값 r1·r2)를 그대로 받아 씀
   - 9개 음 이름 알약 → 높이가 다른 작은 막대(지금 음만 굵게)
   - 판정은 음마다 글로 말하지 않고, 끝나면 한 번: 큰 색 판 + 한 줄
   - 모션 줄이기면 움직임 대신 정지 그림
   v3drills.js와는 window.BCLar13(live·idle·ex·exStop·labels)으로만 이어짐. var/function만 씀. */
(function(){
var NS='http://www.w3.org/2000/svg',STEPS=[0,2,4,5,7,5,4,2,0];
var COL={good:'#16B364',warn:'#F5A400',bad:'#E5484D',none:'#8B95A1',idle:'#16B364'};
var RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
function reduced(){return !!(RM&&RM.matches);}
function E(id){return document.getElementById(id);}
function ctxT(){try{var c=window.ensureCtx?ensureCtx():null;return c?c.currentTime:null;}catch(e){return null;}}
function clamp(x,a,b){return x<a?a:(x>b?b:x);}
var NM=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
function ko(m){return NM[((m%12)+12)%12]+(Math.floor(m/12)-1);}

var view=E('view-larynx'),card=E('larCard');if(!view||!card)return;
view.classList.add('lx13');

/* ---------- 그림 ---------- */
var HOME=160;/* 후두 편안한 자리(그림 좌표) */
var fig=document.createElement('figure');fig.className='lx-fig';
fig.innerHTML='<svg class="lx-svg" viewBox="60 44 166 151" role="img" aria-label="목 옆모습: 음이 올라도 후두가 제자리에 있는지 보여 주는 그림">'+
 '<defs><pattern id="lxRing" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#A9C6D6" fill-opacity=".35"/><rect width="6" height="3" fill="#A9C6D6" fill-opacity=".9"/></pattern>'+
 '<clipPath id="lxNeck"><path d="M78 196 C78 170 74 150 66 130 C52 104 50 70 70 46 C92 20 140 16 164 36 C178 48 184 62 184 76 L196 96 C199 101 196 104 190 104 L188 104 C190 110 190 114 186 118 C189 122 188 128 182 130 C180 140 172 144 158 142 L150 141 C148 156 150 176 154 196 Z"/></clipPath></defs>'+
 /* 머리·목 */
 '<path class="lx-skin" d="M78 196 C78 170 74 150 66 130 C52 104 50 70 70 46 C92 20 140 16 164 36 C178 48 184 62 184 76 L196 96 C199 101 196 104 190 104 L188 104 C190 110 190 114 186 118 C189 122 188 128 182 130 C180 140 172 144 158 142 L150 141 C148 156 150 176 154 196"/>'+
 '<path class="lx-line" d="M100 86 C93 87 92 101 99 106"/><path class="lx-line" d="M160 66 L170 66"/>'+
 
 /* 편안한 자리 띠 */
 '<g clip-path="url(#lxNeck)"><rect class="lx-home" x="60" y="'+(HOME-9)+'" width="110" height="18"/>'+
 '<line class="lx-homeln" x1="60" x2="170" y1="'+HOME+'" y2="'+HOME+'"/>'+
 /* 숨길(늘어남) + 후두(움직임) */
 '<rect class="lx-trach" x="122" width="20" fill="url(#lxRing)"/>'+
 '<g class="lx-hy"><path class="lx-bone" d="M116 139 Q132 134 146 138 L146 142 Q132 139 116 143 Z"/></g>'+
 '<g class="lx-lar"><path class="lx-thy" d="M116 '+(HOME-11)+' L144 '+(HOME-14)+' L153 '+(HOME-4)+' L146 '+(HOME+10)+' L118 '+(HOME+12)+' Z"/>'+
 '<rect class="lx-cri" x="119" y="'+(HOME+13)+'" width="25" height="8" rx="3"/>'+
 '<circle class="lx-dot" cx="148" cy="'+(HOME-3)+'" r="7"/></g></g>'+
 /* 화살표(올라감·눌림) */
 '<path class="lx-up" d="M168 '+(HOME+2)+' L168 '+(HOME-24)+' M161 '+(HOME-17)+' L168 '+(HOME-25)+' L175 '+(HOME-17)+'"/>'+
 '<path class="lx-dn" d="M168 '+(HOME-6)+' L168 '+(HOME+18)+' M161 '+(HOME+11)+' L168 '+(HOME+19)+' L175 '+(HOME+11)+'"/>'+
 /* 소리 물결 */
 '<g class="lx-wave"><path d="M200 108 q6 7 0 14"/><path d="M208 103 q10 12 0 24"/><path d="M216 98 q14 17 0 34"/></g>'+
 '</svg><div class="lx-bars" aria-hidden="true"></div><p class="lx-round" aria-hidden="true"></p>';
var figs=view.querySelector('.dx6-figs');view.insertBefore(fig,figs||card);
/* 1차 리뷰 A16: 후두 그림에도 성대(BCFolds) 원을 왼쪽 위 빈자리에 */
var foldsWake=null;
(function(){try{if(!window.BCFolds)return;var h=document.createElement('div');h.className='lx-bf';h.setAttribute('aria-hidden','true');fig.appendChild(h);
  var bf=BCFolds.create(h,{w:20,amp:12,hz:1.6,mode:'good'});
  /* bc-67: 이 화면이 켜져 있을 때만 돎(켜질 때 lxWake가 부름) */
  var bfT=0;function bfLoop(){bfT=0;if(!view.classList.contains('on'))return;try{if(typeof current!=='undefined'&&current==='larynx'&&bf.draw)bf.draw(performance.now()/1000);}catch(e){}bfT=setTimeout(bfLoop,60);}
  foldsWake=function(){if(!bfT)bfLoop();};}catch(e){}})();
var svg=fig.querySelector('svg'),G={lar:svg.querySelector('.lx-lar'),hy:svg.querySelector('.lx-hy'),dot:svg.querySelector('.lx-dot'),thy:svg.querySelector('.lx-thy'),
  trach:svg.querySelector('.lx-trach'),up:svg.querySelector('.lx-up'),dn:svg.querySelector('.lx-dn'),wave:svg.querySelector('.lx-wave')};
/* ---------- 고침 12-13 anat: 뮤즈 새 해부도 그림(수채 옆얼굴 단면) ----------
   선 그림 대신 oral_side_hum(허밍) → oral_side_ma('마' 입 열림) → oral_side_larynx_stable(바름) / oral_side_larynx_wrong(틀림).
   그림끼리 같은 구도라 겹쳐 0.4초 교차 페이드. 후두 점·편안한 자리 띠·화살표·이름표는 그림 위 층(그림 좌표 = 원본 1440×960 픽셀).
   후두 실제 자리: 제자리 (528,600) · 올라감(wrong) (540,545). 옛 선 그림 svg는 그대로 움직이되 안 보이게(css) */
var PIC={k:'',dyK:2.3,LX:528,LY:600,DX:558};
var pic=document.createElementNS(NS,'svg');pic.setAttribute('class','lx-pic');pic.setAttribute('viewBox','320 330 470 430');
pic.setAttribute('role','img');pic.setAttribute('aria-label','목 옆 단면: 음이 올라도 후두가 제자리에 있는지 보여 주는 그림');
(function(){var P='img/anat/',h='<defs><filter id="lxpBlur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter></defs>'+
  '<rect x="0" y="0" width="1440" height="960" fill="#fff"/><image href="'+P+'oral_side_larynx_stable.webp" x="0" y="0" width="1440" height="960"/>';
  ['hum','ma','wrong'].forEach(function(k){h+='<g class="lxp-im" data-k="'+k+'"><rect x="0" y="0" width="1440" height="960" fill="#fff"/><image href="'+P+(k==='wrong'?'oral_side_larynx_wrong':'oral_side_'+k)+'.webp" x="0" y="0" width="1440" height="960"/></g>';});
  h+='<rect class="lxp-home" x="430" y="582" width="200" height="36" rx="18"/><line class="lxp-homeln" x1="430" x2="630" y1="600" y2="600"/>'+
    '<ellipse class="lxp-glow" cx="528" cy="600" rx="46" ry="56" filter="url(#lxpBlur)"/>'+
    '<circle class="lxp-dot" cx="558" cy="600" r="13"/>'+
    '<path class="lxp-up" d="M612 612 L612 548 M598 562 L612 546 L626 562"/><path class="lxp-dn" d="M612 584 L612 648 M598 634 L612 650 L626 634"/>'+
    '<g class="lxp-wave"><path d="M735 455 q12 14 0 28"/><path d="M752 445 q20 24 0 48"/><path d="M769 435 q28 34 0 68"/></g>';
  pic.innerHTML=h;})();
fig.insertBefore(pic,svg);
var chipL=document.createElement('div');chipL.className='lxp-chip';chipL.setAttribute('aria-hidden','true');
chipL.innerHTML='<i></i><b>후두</b><span></span>';fig.appendChild(chipL);
var chipLn=document.createElementNS(NS,'svg');chipLn.setAttribute('class','lxp-lead');chipLn.setAttribute('aria-hidden','true');chipLn.innerHTML='<line/>';fig.appendChild(chipLn);
var PG={dot:pic.querySelector('.lxp-dot'),glow:pic.querySelector('.lxp-glow'),up:pic.querySelector('.lxp-up'),dn:pic.querySelector('.lxp-dn'),
  ims:[].slice.call(pic.querySelectorAll('.lxp-im')),cb:chipL.querySelector('i'),cs:chipL.querySelector('span'),ln:chipLn.firstChild};
function setPic(k){if(PIC.k===k)return;PIC.k=k;PG.ims.forEach(function(g){g.classList.toggle('on',g.getAttribute('data-k')===k);});}
/* bc-67: 칩 위치를 다시 재야 하는 때 — 크기가 바뀜(그림·판·칩), 창 크기, 화면을 켠 뒤 1초(들어오는 움직임이 끝날 때까지) */
var CHIP={y:null,line:'',dirty:true,until:0,ro:null,w:-1/* 그림 폭. 0 = 지금은 숨겨져 있음(bc-ux.css) → 잴 것 없음 */};
(function(){function d(){CHIP.dirty=true;}try{if(window.ResizeObserver){CHIP.ro=new ResizeObserver(function(es){CHIP.dirty=true;es.forEach(function(e){if(e.target===pic)CHIP.w=e.contentRect.width;});});CHIP.ro.observe(fig);CHIP.ro.observe(pic);CHIP.ro.observe(chipL);}}catch(e){CHIP.ro=null;}window.addEventListener('resize',d);})();
function chipDirty(){return CHIP.dirty||!CHIP.ro||performance.now()<CHIP.until;}
function picPaint(dy,col,arrow,voice,pk,act){setPic(pk||'stable');
  var y=PIC.LY+dy*PIC.dyK;PG.dot.setAttribute('cy',y.toFixed(1));PG.dot.style.fill=col;
  PG.glow.setAttribute('cy',(y+2).toFixed(1));PG.glow.style.fill=col;PG.glow.classList.toggle('on',col===COL.bad||col===COL.warn);
  PG.up.style.opacity=arrow==='up'?1:0;PG.dn.style.opacity=arrow==='dn'?1:0;pic.classList.toggle('lxp-voice',!!voice);
  var line=(arrow==='dn'||arrow==='dnx')?'눌렀어요':(col===COL.bad?'올라갔어요':(col===COL.warn?'조금 올라갔어요':(col===COL.none?'':((voice||act)?'제자리예요':'이 자리에 둬요'))));
  if(PG.cs.textContent!==line)PG.cs.textContent=line;PG.cb.style.background=col===COL.none?'#8B95A1':col;
  /* 이름표 칩: 그림 오른쪽 빈 곳, 후두 점 높이(지시선은 점까지) */
  if(CHIP.w===0)return;
  if(CHIP.y===y&&CHIP.line===line&&!chipDirty())return;/* bc-67: 점 높이·글·그림 크기가 그대로면 다시 재지 않음 */
  CHIP.y=y;CHIP.line=line;CHIP.dirty=false;
  try{var c=pic.getScreenCTM(),F=fig.getBoundingClientRect();if(!c||!F.width)return;var p=pic.createSVGPoint();p.x=PIC.DX;p.y=y;p=p.matrixTransform(c);
    var px=p.x-F.left,py=p.y-F.top,cw=chipL.offsetWidth,ch=chipL.offsetHeight,P=pic.getBoundingClientRect(),cx=P.right-F.left-cw-8,cy=Math.max(P.top-F.top+8,Math.min(P.bottom-F.top-ch-8,py-ch/2+34));
    chipL.style.left=cx.toFixed(1)+'px';chipL.style.top=cy.toFixed(1)+'px';
    PG.ln.setAttribute('x1',(px+8).toFixed(1));PG.ln.setAttribute('y1',py.toFixed(1));PG.ln.setAttribute('x2',cx.toFixed(1));PG.ln.setAttribute('y2',(cy+ch/2).toFixed(1));}catch(e){}}
var bars=fig.querySelector('.lx-bars'),roundP=fig.querySelector('.lx-round'),BAR=[];
for(var i=0;i<STEPS.length;i++){var b=document.createElement('span');b.style.height=(8+STEPS[i]*2.6).toFixed(1)+'px';bars.appendChild(b);BAR.push(b);}

/* ---------- 끝난 뒤 한 번: 큰 색 판 + 한 줄 ---------- */
var res=document.createElement('div');res.className='lx-res';res.hidden=true;res.setAttribute('role','status');
res.innerHTML='<p class="lx-res-w"></p><p class="lx-res-l"></p>';
var oldRes=card.querySelector('.dx-result');card.insertBefore(res,oldRes||null);

/* ---------- 상태 ---------- */
var S={raised:{},wasRun:false,mode:'idle',dy:0,col:COL.idle,live:null,ex:null,still:null};
function setBars(now,doneAll,dim){for(var k=0;k<BAR.length;k++){var c=dim?'':((doneAll||(now!=null&&k<now))?'done':(k===now?'now':''));if(BAR[k].className!==c)BAR[k].className=c;}}
function paint(dy,col,arrow,voice){
  G.lar.setAttribute('transform','translate(0 '+dy.toFixed(2)+')');G.hy.setAttribute('transform','translate(0 '+(dy*0.7).toFixed(2)+')');
  var ty=HOME+21+dy;G.trach.setAttribute('y',ty.toFixed(1));G.trach.setAttribute('height',Math.max(0,200-ty).toFixed(1));
  G.dot.style.fill=col;G.thy.style.stroke=(col===COL.bad||col===COL.warn)?col:'';
  G.thy.classList.toggle('lx-hot',col===COL.bad);
  G.up.style.opacity=arrow==='up'?1:0;G.dn.style.opacity=arrow==='dn'?1:0;
  svg.classList.toggle('lx-voice',!!voice);}

/* 예시 시간표: v3drills exPlay가 넘김 {wrong, chord, hum:{t,d}, notes:[{t,d,i,up}], press:{t,d}|null, end} */
function exAt(tl,t){var o={dy:0,col:COL.good,arrow:'',voice:false,now:null,done:false};
  if(t==null)return o;
  if(tl.hum&&t>=tl.hum.t&&t<tl.hum.t+tl.hum.d){o.voice=true;o.pk='hum';return o;}
  var n=null;for(var k=0;k<tl.notes.length;k++){var x=tl.notes[k];if(t>=x.t&&t<x.t+x.d){n=x;break;}}
  if(n){o.voice=true;o.now=n.i;
    if(tl.wrong){o.dy=-24*n.up;o.col=n.up>=0.5?COL.bad:(n.up>=0.25?COL.warn:COL.good);o.arrow=n.up>=0.5?'up':'';o.pk=n.up>=0.5?'wrong':'ma';}
    else{o.dy=Math.sin(t*9)*0.8;o.pk=(n.i>=2&&n.i<=6)?'stable':'ma';}return o;}
  var last=tl.notes[tl.notes.length-1];
  if(t>=last.t+last.d){o.done=true;o.pk='stable';
    if(tl.press&&t>=tl.press.t&&t<tl.press.t+tl.press.d){o.voice=true;o.dy=13;o.col=COL.bad;o.arrow='dn';}
    else if(tl.press&&t>=tl.press.t){o.col=COL.bad;o.arrow='dnx';}}
  return o;}

function segAt(D,t){for(var k=D.segs.length-1;k>=0;k--){var s=D.segs[k];if(t>=s.t0&&t<s.t1)return s;if(s.t1<=t)break;}return null;}
function nRounds(){try{return BCDrills.plan('larynx').N;}catch(e){return 5;}}

var shownRes=false,noSnd=false;/* noSnd: 소리 없이 멈춤 → 한 줄만 */
function tick(){
  if(!view.classList.contains('on')){shownRes=false;noSnd=false;return;}
  var D=window.BCDrills&&BCDrills.DS?BCDrills.DS.larynx:null,t=ctxT(),rm=reduced();
  var tgt=0,col=COL.idle,arrow='',voice=false,now=null,doneAll=false,dim=true,rtxt='',pk='stable';/* pk: 고침 12-13 anat 그림 */
  if(D&&D.run){S.ex=null;dim=false;if(!S.wasRun){S.raised={};S.wasRun=true;}var seg=t!=null?segAt(D,t):null,N=nRounds();
    if(seg){rtxt=seg.r===0?'기준 잡기':(seg.r+' / '+N);
      if(seg.kind==='open'){now=seg.i;var L=S.live;pk=seg.i<=1?'ma':'stable';
        if(L&&t-L.t<0.35){tgt=L.dy;col=L.col;voice=true;
          /* 그림 자리와 점 색이 어긋나지 않게: 띠(±9)를 벗어나면 적어도 노랑, 많이 벗어나면 빨강 */
          if(L.q!=='none'){if(L.dy<=-19)col=COL.bad;else if(L.dy<=-11&&col===COL.good)col=COL.warn;}
          if(col===COL.bad){arrow='up';S.raised[seg.r+':'+seg.i]=1;pk='wrong';}}else col=COL.none;}
      else if(seg.kind==='rest'&&seg.r>0)doneAll=true;
      else if(seg.kind==='hum'||seg.kind==='base'){voice=!!(S.live&&t-S.live.t<0.35);col=seg.kind==='base'&&D.base?COL.good:COL.idle;pk='hum';}}}
  else S.wasRun=false;
  if(!(D&&D.run)&&S.ex){var tl=S.ex;dim=false;
    if(rm){/* 정지 그림: 예시=제자리 초록, 틀린 예=올라간 빨강 */tgt=tl.wrong?-24:0;col=tl.wrong?COL.bad:COL.good;arrow=tl.wrong?'up':'';doneAll=true;pk=tl.wrong?'wrong':'stable';}
    else{var o=exAt(tl,t);tgt=o.dy;col=o.col;arrow=o.arrow;voice=o.voice;now=o.now;doneAll=o.done;if(o.pk)pk=o.pk;}}
  S.dy=rm?tgt:S.dy+(tgt-S.dy)*0.22;if(Math.abs(S.dy-tgt)<0.05)S.dy=tgt;
  paint(S.dy,col,arrow,voice&&!rm);picPaint(S.dy,col,arrow,voice&&!rm,pk,!dim);setBars(now,doneAll,dim);
  if(roundP.textContent!==rtxt)roundP.textContent=rtxt;
  /* 결과: 원래 결과 카드가 보이는 동안만 내 판 */
  var on=!!((noSnd||(oldRes&&oldRes.style.display!=='none'))&&!(D&&D.run));
  var chg=on!==shownRes;if(on&&!shownRes)verdict(D);res.hidden=!on;shownRes=on;
  if(chg)setTimeout(function(){try{BCPracTut.place();}catch(e){}},0);/* 결과가 뜨면 '사용법' 단추가 1초를 기다리지 않고 바로 비켜남 */view.classList.toggle('lx-done',on);}

function verdict(D){if(!D)return;
  /* 2차: 잰 것이 하나도 없으면 턱 열기와 같은 한 줄 */
  if(noSnd||(!Object.keys(D.rr||{}).length&&!(D.events||[]).length)){res.setAttribute('data-q','none');res.querySelector('.lx-res-w').textContent='소리를 거의 못 쟀어요';res.querySelector('.lx-res-l').textContent='';S.col=COL.none;return;}
  var N=nRounds(),judged=0,good=0,anyWarn=false,i;
  for(i=1;i<=N;i++){var w=D.rr&&D.rr[i]&&D.rr[i].worst;if(w){judged++;if(w==='good')good++;if(w==='warn')anyWarn=true;}}
  var ev=D.events||[],lm=null,nT=0,nD=0,nW=0;
  ev.forEach(function(e){if(e.k==='lar'&&e.q==='bad'&&e.midi!=null&&(lm==null||e.midi<lm))lm=e.midi;if(e.k==='lar'&&e.q==='warn')nW++;if(e.k==='throat')nT++;if(e.k==='dark')nD++;});
  var q,w,l,stop=!D.done,nR=Object.keys(S.raised).length;
  if(D.msg==='nobase'){q='none';w='모름';l='기준을 못 잡아 후두 자리는 못 쟀어요';}
  else if(!judged){q='none';w='모름';l='후두 자리를 거의 못 쟀어요';}
  else if(lm!=null){q='bad';w='올라갔어요';l='높은 음('+ko(lm)+')에서 후두가 따라 올라갔어요';}
  else if(nT&&(nW||nR>=3)){q='bad';w='올라갔어요';l='높은 음에서 후두가 올라가고 목이 조였어요';}
  else if(nT){q='bad';w='조였어요';l='목을 조인 소리가 있었어요';}
  else if(anyWarn||nW||nR>=3){q='warn';w='조금 올라갔어요';l='높은 음에서 후두가 조금 올라갔어요';}
  else if(nD){q='warn';w='눌렀어요';l='후두를 눌러 소리가 무거웠어요';}
  else{q='good';w='편안했어요';l=judged>=Math.max(2,Math.ceil(N/2))?'끝까지 후두가 제자리에 있었어요':'잰 음에서는 후두가 제자리였어요';}
  if(stop)l+=' · 중간에 멈춤';
  res.setAttribute('data-q',q);res.querySelector('.lx-res-w').textContent=w;res.querySelector('.lx-res-l').textContent=l;
  S.col=COL[q];}

/* 처음 단추 글(v3drills가 먼저 그렸음) */
[].forEach.call(card.querySelectorAll('.dx-exbtn'),function(x,k){if(!x.classList.contains('dx-on'))x.textContent=k?'틀린 예':'예시';});
/* bc-67: 후두 화면이 켜져 있을 때만 돎. 켜짐은 #view-larynx의 on 표시(show()가 붙임)를 보고 앎 */
var lxRaf=0;
function loop(){lxRaf=0;try{tick();}catch(e){}if(view.classList.contains('on'))lxRaf=requestAnimationFrame(loop);}
function lxWake(){if(lxRaf||!view.classList.contains('on'))return;CHIP.until=performance.now()+1000;lxRaf=requestAnimationFrame(loop);if(foldsWake)foldsWake();}
if(window.MutationObserver)new MutationObserver(lxWake).observe(view,{attributes:true,attributeFilter:['class']});else setInterval(lxWake,200);
lxWake();

/* 2차: 소리 없이 '그만하기'를 누르면 말없이 처음 화면으로 돌아가던 것 */
if(typeof window.drillCta==='function'){var _dc=window.drillCta;window.drillCta=function(key){if(key!=='larynx')return _dc.apply(this,arguments);
  var D=window.BCDrills&&BCDrills.DS?BCDrills.DS.larynx:null,was=!!(D&&D.run&&D.micOk);noSnd=false;shownRes=false;var r=_dc.apply(this,arguments);
  if(was&&!D.run&&!(oldRes&&oldRes.style.display!=='none'))noSnd=true;return r;};}

/* ---------- v3drills.js가 부르는 곳 ---------- */
window.BCLar13={
  labels:['예시','틀린 예'],
  live:function(D,m,sh){var t=ctxT();if(t==null)return;
    if(!sh||!sh.r1||!sh.r2||sh.q==='none'||sh.q==='wait'){S.live={t:t,dy:0,col:COL.none,q:'none'};return;}
    var a=(Math.log(sh.r1)+Math.log(sh.r2))/2,dy=clamp(-a/Math.log(1.12)*16,-26,14);
    S.live={t:t,dy:dy,col:COL[sh.q]||COL.none,q:sh.q};},
  idle:function(){S.live=null;S.ex=null;},
  ex:function(tl){S.ex=tl;if(tl)noSnd=false;},
  exStop:function(){S.ex=null;}
};
})();
