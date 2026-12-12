/* labnotes.js — 13차 시험판 전용 '고친 곳' 주황 말풍선 (12-12)
   - 사용자 피드백이 반영된 자리에 '번호 · 한 줄' 말풍선을 띄움. 말풍선은 눌리지 않음(pointer-events:none)
   - 오른쪽 아래 '말풍선 끄기/켜기' 알약만 누를 수 있음(상태는 localStorage bc13_labnotes_off)
   - 처음 한 번만 위에 '주황 말풍선 = 이번 밤 고친 곳' 띠를 3초 보여 줌(bc13_labnotes_intro)
   - 목록은 아래 NOTES 표. 더 넣을 때는 BCLabNotes.add(번호,'선택자','한 줄')
   - 공개판에는 넣지 않음(시험판 v3.html에만 총괄이 붙임) */
(function(){
if(window.BCLabNotes)return;

var NOTES=[
 {n:1,title:'숨 쉬기 레슨',items:[
  {sel:'#view-lesson #brSndBtn',text:'남자 파트는 남자 선생님 목소리'}]},
 {n:2,title:'이론',items:[
  {sel:'#v13Les .v13-les-fig[data-tone], #v13Les .v13-les-fig',text:'바른 것 초록·틀린 것 빨강'},
  {sel:'#v13Les .v13-les-snd',text:'설명과 예시 소리'},
  {sel:'#v13Les .v13-les-hfw svg',text:'후두·모음 해부 단면'},
  {sel:'#v13Les .v13-les-bar',text:'근거 글 없앰'},
  {sel:'#v13Les.is-last .v13-les-endq, #v13Les .is-last .v13-les-endq',text:'끝에 \'실전에서 연습해 볼까요?\''}]},
 {n:3,title:'오늘',items:[
  {sel:'#v13t .v13t-prog',text:'진행 막대'},
  {sel:'#v13tCard',text:'다음 할 일 카드 하나'},
  {sel:'#v13t .v13t-week',text:'N일 연속 + 요일 점'},
  {sel:'#v13tMoreBtn',text:'연습 더 보기는 아래 시트로'},
  {sel:'#v13tMoreSheet .v13t-sh-t',text:'연습 더 보기, 시트 하나로'},
  {sel:'#v13tNeckSheet .neck, #v13tNeckSheet',text:'시작할 때 목 상태 한 번만'}]},
 {n:4,title:'노래방',items:[
  {sel:'#krScr[data-mode="sing"] .kr-mode',text:'듣기 방식, 악보 위로'},
  {sel:'#krScr[data-mode="sing"] #krStage',text:'점+바탕색, 빨라요/늦어요'},
  {sel:'#krScr[data-mode="sing"] #krMore',text:'⋯ 안에 예시·이어폰'},
  {sel:'#krScr[data-mode="sing"] #krSingBack',text:'← 바로 나가기'},
  {sel:'#krScr[data-mode="sing"] .kr-lyr',text:'가사 한 줄'}]},
 {n:5,title:'숨 쉬기',items:[
  {sel:'#view-lesson .br-ring',text:'링이 커졌다 작아져요'},
  {sel:'#view-lesson .phase',text:'단계마다 바탕색, \'스—\' 마이크로 판단'}]},
 {n:6,title:'부르면서 확인하기',items:[
  {sel:'#view-voice #voiceCard, #view-voice #voiceStatus',text:'바탕이 빨강↔초록'},
  {sel:'#view-voice .anat-wrap',text:'문제 부위를 빨갛게'}]},
 {n:7,title:'소리 내기',items:[
  {sel:'#view-sound #soundPatterns',text:'패턴 3개'},
  {sel:'#view-sound #pianoWrap',text:'큰 피아노, 내 음역 건반·초록 눌림'},
  {sel:'#view-sound .transpose-row',text:'반음 버튼 바로 소리'},
  {sel:'#view-sound #soundChain',text:'이어 부르기'}]},
 {n:8,title:'비브라토',items:[
  {sel:'#view-vibrato .vb8-fig',text:'물결은 입→오른쪽, 뒤 칸이 초록·노랑·빨강'},
  {sel:'#view-vibrato .vb8-ex',text:'예시'}]},
 {n:9,title:'높은 음에서 턱 열기(옛 세로로 내는 소리)',items:[
  {sel:'#view-resonance .v13r-fig',text:'큰 입 그림이 소리에 맞춰 열려요'},
  {sel:'#view-resonance .v13r-ex',text:'예시는 세로·초록, 틀린 예는 옆·빨강'},
  {sel:'#view-resonance .v13r-pbar',text:'음이름 대신 진행 막대, 결과는 끝에 한 번에'},
  {sel:'#view-practice .prow[data-go="resonance"]:not(.sess-row)',text:'이름을 \'높은 음에서 턱 열기\'로'}]},
 {n:10,title:'후두 안정',items:[
  {sel:'#view-larynx .lx-fig',text:'움직이는 목 그림'},
  {sel:'#view-larynx .dx-ex',text:'예시는 가만, 틀린 예는 빨갛게 올라가요'},
  {sel:'#view-larynx .lx-bars',text:'결과는 한 번에'}]},
 {n:11,title:'노래 전 풀기 + 연습 탭',items:[
  {sel:'#view-neck .v13w-tabs',text:'따라 하기 / 알아 두기'},
  {sel:'#view-neck #poseCard0 .pm-caption, #view-neck .pose-card .pm-caption',text:'천천히, 단계 사이 쉼'},
  {sel:'#view-neck #poseCard0 .pose-effect, #view-neck .pose-card .pose-effect',text:'좋은 점 한 줄'},
  {sel:'#view-practice .prow[data-go="larynx"]:not(.sess-row)',text:'\'모음 연습과 딕션\' 뺐어요'}]}
];

var ORANGE='#FF8A1F',KEY_OFF='bc13_labnotes_off',KEY_INTRO='bc13_labnotes_intro';
var layer=null,pill=null,pool=[],off=false,raf=0,timer=0;

function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}

function css(){
 if(document.getElementById('bcLabNotesCss'))return;
 var s=document.createElement('style');s.id='bcLabNotesCss';
 s.textContent=
 '#bcLabNotes{position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;pointer-events:none}'+
 '.bcln-b{position:fixed;left:0;top:0;max-width:240px;padding:7px 12px;border-radius:14px;background:'+ORANGE+';color:#fff;'+
  'font:700 15px/1.3 Pretendard,"Pretendard Variable",sans-serif;letter-spacing:-.01em;white-space:normal;word-break:keep-all;'+
  'box-shadow:0 4px 12px rgba(9,19,31,.22);pointer-events:none;display:none}'+
 '.bcln-b::after{content:"";position:absolute;left:var(--tx,20px);width:12px;height:12px;background:'+ORANGE+';transform:translateX(-50%) rotate(45deg);border-radius:2px}'+
 '.bcln-b.up::after{bottom:-5px}.bcln-b.dn::after{top:-5px}.bcln-b.nt::after{display:none}'+
 '#bcLabPill{position:fixed;right:12px;bottom:12px;z-index:2147483001;min-height:44px;padding:0 16px;border:0;border-radius:999px;'+
  'background:#fff;color:'+ORANGE+';box-shadow:0 0 0 2px '+ORANGE+' inset,0 4px 12px rgba(9,19,31,.18);'+
  'font:700 14px/1 Pretendard,"Pretendard Variable",sans-serif;cursor:pointer;pointer-events:auto}'+
 '#bcLabPill.off{background:'+ORANGE+';color:#fff}'+
 '#bcLabBanner{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483002;padding:10px 18px;border-radius:999px;'+
  'background:'+ORANGE+';color:#fff;font:700 15px/1.3 Pretendard,"Pretendard Variable",sans-serif;white-space:nowrap;'+
  'box-shadow:0 6px 16px rgba(9,19,31,.25);pointer-events:none;transition:opacity .4s}';
 document.head.appendChild(s);
}

function build(){
 css();
 layer=document.createElement('div');layer.id='bcLabNotes';layer.setAttribute('aria-hidden','true');
 document.body.appendChild(layer);
 pill=document.createElement('button');pill.type='button';pill.id='bcLabPill';
 pill.addEventListener('click',function(ev){ev.stopPropagation();setOff(!off);});
 document.body.appendChild(pill);
 off=lsGet(KEY_OFF)==='1';paintPill();
}

function paintPill(){if(!pill)return;pill.textContent=off?'말풍선 켜기':'말풍선 끄기';pill.classList.toggle('off',off);pill.setAttribute('aria-pressed',off?'true':'false');}
function setOff(v){off=!!v;lsSet(KEY_OFF,off?'1':'0');paintPill();if(off)hideAll();else kick();}
function hideAll(){for(var i=0;i<pool.length;i++)pool[i].style.display='none';}

function bubble(i){
 if(!pool[i]){var b=document.createElement('div');b.className='bcln-b';layer.appendChild(b);pool[i]=b;}
 return pool[i];
}

/* 보이는지: 화면 안 + 숨김 아님 + 가장 위 층(시트·노래방 화면에 가려지지 않음) */
function lca(a,b){var s=[],p=a;while(p){s.push(p);p=p.parentElement;}p=b;while(p){if(s.indexOf(p)>=0)return p;p=p.parentElement;}return null;}
function depth(anc,el){var d=0,p=el;while(p&&p!==anc){p=p.parentElement;d++;}return p?d:99;}
function shown(el){
 var r=el.getBoundingClientRect(),W=window.innerWidth,H=window.innerHeight;
 if(r.width<4||r.height<4)return null;
 if(r.bottom<8||r.top>H-8||r.right<8||r.left>W-8)return null;
 var cs=getComputedStyle(el);if(cs.visibility==='hidden'||+cs.opacity===0)return null;
 var x0=Math.max(r.left,2),x1=Math.min(r.right,W-2),y0=Math.max(r.top,2),y1=Math.min(r.bottom,H-2);
 var pts=[[(x0+x1)/2,(y0+y1)/2],[x0+6,y0+6],[x1-6,y0+6],[x0+6,y1-6],[x1-6,y1-6]];
 for(var i=0;i<pts.length;i++){
  var h=document.elementFromPoint(pts[i][0],pts[i][1]);if(!h)continue;
  if(h===pill||h.id==='bcLabBanner')continue;
  if(el===h||el.contains(h)||h.contains(el))return r;
  var c=lca(el,h);if(c&&depth(c,el)<=3&&c!==document.body&&c!==document.documentElement&&!(c.classList&&c.classList.contains('phone'))&&!c.querySelector('main.view, .view'))return r;
 }
 return null;
}
function first(sel){
 var L;try{L=document.querySelectorAll(sel);}catch(e){return null;}
 for(var i=0;i<L.length;i++){var r=shown(L[i]);if(r)return {el:L[i],r:r};}
 return null;
}

function place(){
 raf=0;if(!layer)return;
 if(off){hideAll();return;}
 var W=window.innerWidth,H=window.innerHeight,list=[],k=0,i,j;
 for(i=0;i<NOTES.length;i++){var N=NOTES[i];
  for(j=0;j<N.items.length;j++){var it=N.items[j];if(!it||!it.sel)continue;
   var f=first(it.sel);if(!f)continue;
   list.push({n:N.n,text:N.n+' · '+it.text,r:f.r});}}
 /* 대상 위쪽부터 차례로 놓음. 자리 후보: 위-왼쪽 → 위-오른쪽 → 아래-왼쪽 → 대상 안 위-오른쪽. 다 겹치면 빈 곳까지 아래로 비켜 감 */
 list.sort(function(a,b){return a.r.top-b.r.top||a.r.left-b.r.left;});
 placePill();
 var placed=[];
 if(pill){var pr0=pill.getBoundingClientRect();placed.push({x:pr0.left,y:pr0.top,w:pr0.width,h:pr0.height});}
 function clash(x,y,w,h){if(x<6||y<6||x+w>W-6||y+h>H-6)return true;
  for(var q=0;q<placed.length;q++){var p=placed[q];if(x<p.x+p.w+4&&x+w+4>p.x&&y<p.y+p.h+4&&y+h+4>p.y)return true;}return false;}
 for(i=0;i<list.length;i++){var o=list[i],b=bubble(k++),r=o.r;
  if(b.textContent!==o.text)b.textContent=o.text;
  b.style.display='block';b.className='bcln-b';
  var bw=b.offsetWidth,bh=b.offsetHeight;
  var lx=Math.min(Math.max(r.left+4,8),W-bw-8),rx=Math.min(Math.max(r.right-bw-4,8),W-bw-8);
  var cand=[[lx,r.top-bh-8,'up'],[rx,r.top-bh-8,'up'],[rx,Math.max(r.top,8)+6,'nt'],[lx,Math.max(r.top,8)+6,'nt'],[lx,r.bottom+8,'dn']];
  var x=cand[0][0],y=cand[0][1],dir='up',ok=false;
  for(var c2=0;c2<cand.length;c2++){if(!clash(cand[c2][0],cand[c2][1],bw,bh)){x=cand[c2][0];y=cand[c2][1];dir=cand[c2][2];ok=true;break;}}
  if(!ok){dir='nt';x=lx;y=Math.min(Math.max(r.top,8),H-bh-8);var g=0;while(clash(x,y,bw,bh)&&g++<30){y+=bh/2;if(y+bh>H-6){y=8;x=rx;}}}
  var ax=Math.min(Math.max(r.left+Math.min(r.width/2,40),x+14),x+bw-14);/* 꼬리 x */
  b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
  b.classList.add(dir);
  b.style.setProperty('--tx',Math.round(ax-x)+'px');
  placed.push({x:x,y:y,w:bw,h:bh});
 }
 for(i=k;i<pool.length;i++)pool[i].style.display='none';
}

/* 알약: 오른쪽 아래, 탭 막대·아래 버튼 위로 비켜 앉기 */
function placePill(){
 if(!pill)return;
 var H=window.innerHeight,W=window.innerWidth,bottom=12,tb=document.querySelector('.tabbar'),r;
 if(tb){r=tb.getBoundingClientRect();if(r.width&&r.height&&r.top>H/2&&r.width>W/2&&shown(tb))bottom=H-r.top+10;}
 pill.style.pointerEvents='none';pill.style.visibility='hidden';
 for(var g=0;g<5;g++){
  pill.style.bottom=bottom+'px';
  var pr=pill.getBoundingClientRect(),blocked=null;
  var pts=[[pr.left+6,pr.top+6],[pr.right-6,pr.top+6],[pr.left+6,pr.bottom-6],[pr.right-6,pr.bottom-6],[(pr.left+pr.right)/2,(pr.top+pr.bottom)/2]];
  for(var i=0;i<pts.length&&!blocked;i++){var h=document.elementFromPoint(pts[i][0],pts[i][1]);
   var a=h&&h.closest&&h.closest('button,a,[role=button],input,select,.pkey');if(a&&a!==pill)blocked=a;}
  if(!blocked)break;
  var br=blocked.getBoundingClientRect();bottom=Math.max(bottom,H-br.top+8);
 }
 pill.style.visibility='';pill.style.pointerEvents='auto';
}

function kick(){if(!raf)raf=requestAnimationFrame(place);}

function intro(){
 if(lsGet(KEY_INTRO))return;lsSet(KEY_INTRO,'1');
 var d=document.createElement('div');d.id='bcLabBanner';d.setAttribute('role','status');d.textContent='주황 말풍선 = 이번 밤 고친 곳';
 document.body.appendChild(d);
 setTimeout(function(){d.style.opacity='0';setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},450);},3000);
}

function start(){
 if(layer)return;
 build();intro();kick();
 window.addEventListener('scroll',kick,true);
 window.addEventListener('resize',kick);
 timer=setInterval(kick,500);
 if(window.MutationObserver){
  var mo=new MutationObserver(function(rs){for(var i=0;i<rs.length;i++){var t=rs[i].target;if(t!==layer&&t!==pill&&!(layer&&layer.contains(t))){kick();return;}}});
  mo.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','hidden','data-mode','style'],childList:true});
 }
}

window.BCLabNotes={
 NOTES:NOTES,
 add:function(n,sel,text){for(var i=0;i<NOTES.length;i++)if(NOTES[i].n===n){NOTES[i].items.push({sel:sel,text:text});kick();return true;}
  NOTES.push({n:n,title:'',items:[{sel:sel,text:text}]});kick();return true;},
 refresh:kick,
 on:function(){setOff(false);},off:function(){setOff(true);}
};

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
