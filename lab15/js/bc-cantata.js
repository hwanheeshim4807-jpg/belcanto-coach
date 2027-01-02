

(function(){
'use strict';
var D=window.BC_CANTATA||[],$=function(id){return document.getElementById(id);};
var PN={S:'소프라노',A:'알토',T:'테너',B:'베이스'},PV={S:'soprano',A:'alto',T:'tenor',B:'bass'},PK=['S','A','T','B'];
var G='#16B364',Y='#F5A400',R='#FF4D4F',W='#C9D1DA',N0='#5B6B7C';
function get(k,d){try{var v=localStorage.getItem('bc_cz_'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function set(k,v){try{localStorage.setItem('bc_cz_'+k,JSON.stringify(v));}catch(e){}}
function med(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y;}),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2;}



var ANA=0.043,F0MIN=70; 
function midi(f0){return 69+12*Math.log2(f0/440);}
function tol(){return window.srTol?window.srTol():{good:15,big:40};}


function lagOf(N,F){if(F.length<30)return 0;var best=0,bs=-1,L,i,k;
  for(L=-0.2;L<=0.351;L+=0.05){var ok=0,n=0;k=0;for(i=0;i<F.length;i++){var f=F[i];if(!f.f0||f.u)continue;var t=f.t-L;while(k<N.length-1&&N[k].e<=t)k++;if(k&&t<N[k-1].e)k=0;while(k<N.length-1&&N[k].e<=t)k++;if(t<N[k].a||t>=N[k].e)continue;n++;if(Math.abs(midi(f.f0)-N[k].m)<0.6)ok++;}
    if(n<20)continue;var s=ok/n-Math.abs(L)*0.1;if(s>bs+1e-9){bs=s;best=Math.abs(L)<0.01?0:L;}}
  return best;}
function slice(F,a,e){var o=[];for(var i=0;i<F.length;i++)if(F[i].t>=a&&F[i].t<e)o.push(F[i]);return o;}


function noVib(n,F,L,rate,N){var k=N.indexOf(n),mid=(n.a+n.e)/2,V=[],G=[],i,j,c;[k-1,k,k+1].forEach(function(j){var q=N[j];if(!q||(j<k&&n.a-q.e>0.1)||(j>k&&q.a-n.e>0.1))return;var sk=Math.min(0.12*rate,(q.e-q.a)*0.3),X=slice(F,Math.max(q.a+sk,mid-0.45*rate)+L,Math.min(q.e-0.03*rate,mid+0.45*rate)+L).filter(function(f){return f.f0&&!f.u&&Math.abs(midi(f.f0)-q.m)<=1.5;});
    if(X.length<2)return;G.push(j);X.forEach(function(f){V.push({t:f.t/rate,c:(midi(f.f0)-q.m)*100,g:G.length-1});});});
  var me=G.indexOf(k),g=G.length,P=g+2,m=V.length;if(me<0||m<P+3)return null;
  var mu=G.map(function(x,y){var a=V.filter(function(v){return v.g===y;});return a.reduce(function(z,v){return z+v.c;},0)/a.length;}),e0=V.reduce(function(z,v){return z+(v.c-mu[v.g])*(v.c-mu[v.g]);},0),B=null;
  for(var hz=4;hz<=8;hz+=0.25){var w=2*Math.PI*hz,A=[],R=V.map(function(v){var r=[];for(i=0;i<g;i++)r.push(v.g===i?1:0);r.push(Math.sin(w*(v.t-V[0].t)),Math.cos(w*(v.t-V[0].t)),v.c);return r;});
    for(i=0;i<P;i++){A.push([]);for(j=0;j<=P;j++)A[i].push(R.reduce(function(z,r){return z+r[i]*r[j];},0));}
    for(j=0;j<P;j++){if(Math.abs(A[j][j])<1e-6)break;for(i=0;i<P;i++)if(i!==j){var q=A[i][j]/A[j][j];for(c=j;c<=P;c++)A[i][c]-=q*A[j][c];}}
    if(j<P)continue;var x=A.map(function(r,i){return r[P]/r[i];}),e=R.reduce(function(z,r){var d=r[P];for(i=0;i<P;i++)d-=x[i]*r[i];return z+d*d;},0);
    if(isFinite(e)&&(!B||e<B.e))B={e:e,c:x[me],a:Math.sqrt(x[g]*x[g]+x[g+1]*x[g+1])};}
  return B&&B.a>=12&&B.a<=120&&B.e<=0.25*e0?B.c:null;}
function noteJudge(n,F,Q,L,rate,N){var d=n.e-n.a,sk=Math.min(0.12*rate,d*0.3),X=slice(F,n.a+L+sk,n.e+L-0.03*rate),V=X.filter(function(f){return f.f0&&!f.u;}),U=X.filter(function(f){return f.u;}).length;
  var r={q:'n',why:'',c:null};
  if(!X.length)return r;
  if(V.length<Math.max(2,X.length*0.25)){r.q=U>=Math.max(2,X.length*0.25)?'u':'n';return r;}
  var f0=window.srCenter?window.srCenter(V.map(function(f){return{t:f.t/rate,f0:f.f0};})):med(V.map(function(f){return f.f0;})),m=midi(f0),c=(m-n.m)*100;
  if(n.alt&&Math.abs(m-n.alt)<Math.abs(m-n.m))c=(m-n.alt)*100;
  var T=tol();if(N&&d<0.45*rate&&Math.abs(c)>T.good&&Math.abs(c)<=100&&!n.alt){var c2=noVib(n,F,L,rate,N);if(c2!=null&&Math.abs(c2)<Math.abs(c))c=c2;}
  r.c=c;r.pq=r.q=Math.abs(c)<=T.good?'g':Math.abs(c)<=T.big?'w':'b';if(r.q!=='g')r.why=c<0?'low':'high';if(Math.abs(c)>300)r.why='other';
   
  var J=null,rk={good:0,warn:1,bad:2};Q.forEach(function(q){var t=q.t-0.7*rate-L,ds=t<n.a?n.a-t:t>n.e?t-n.e:0;if(ds>0.7*rate||q.noisy||q.hi)return;if(!J||ds<J.ds-1e-6||(ds===J.ds&&rk[q.q]>rk[J.q.q]))J={ds:ds,q:q};});
  if(J){r.s=J.q.q;r.kind=J.q.kind;r.weak=J.q.weak;if(r.q==='g'&&r.s!=='good'){r.q=r.s==='bad'?'b':'w';r.why='snd';}}
  return r;}
 
function timing(N,k,F,L,rate,spb){var n=N[k],pv=N[k-1],nx=N[k+1],rest=!pv||n.a-pv.e>=0.25*spb;if(!rest&&Math.abs(n.m-pv.m)<0.5)return null;
  var tA=n.a-Math.max(0.5*spb,0.35*rate),tB=n.a+Math.max(0.75*spb,0.6*rate);if(pv)tA=Math.max(tA,pv.a+(pv.e-pv.a)*(rest?0.6:0.5));if(nx)tB=Math.min(tB,nx.a+(nx.e-nx.a)*0.5);
  var X=slice(F,tA+L-0.12*rate,tB+L+0.12*rate),on=null,ok=function(f){if(!f.f0||f.u)return false;var m=midi(f.f0);return Math.abs(m-n.m)<=0.75&&Math.abs(m-n.m)<Math.abs(m-pv.m);};
  for(var i=1;i<X.length-1;i++){var f=X[i],v=function(q){return !!(q.f0&&!q.u);};if(f.t<tA+L||f.t>tB+L)continue;if(rest?(v(f)&&v(X[i+1])&&!v(X[i-1])):(ok(f)&&ok(X[i+1])&&!ok(X[i-1]))){on=f.t;break;}}
  if(on==null)return null;var ds=(on-L-n.a)/rate,tl=Math.max(0.25*spb/rate,0.15);return ds<-tl?'e':ds>tl?'l':'ok';}
 
function judgeAll(N,own,rate,spb){var seen=[],J=[],unk=0,tot=0;own.forEach(function(o){if(o&&seen.indexOf(o)<0){seen.push(o);o.L=lagOf(N,o.F);}});
  N.forEach(function(n,k){var o=own[k];if(!o){J.push(null);return;}var r=noteJudge(n,o.F,o.Q,o.L,rate,N),d=n.e-n.a;J.push(r);tot+=d;if(r.q==='u')unk+=d;else if(r.q!=='n')r.tm=timing(N,k,o.F,Math.max(0,o.L),rate,spb);});
  return{J:J,unk:tot?unk/tot:0};}
var SAY={throat:'목이 조여요',breath:'숨이 새요',ring:'울림이 약해요',pitch:'소리가 흔들려요'},WAS={throat:'목이 조였어요',breath:'숨이 샜어요',ring:'울림이 약했어요',pitch:'소리가 흔들렸어요'};
function sayOf(r){if(r.q==='n')return['소리가 안 들려요','n'];if(r.q==='u'||r.q==='g')return null;if(r.why==='snd')return['음은 맞아요 · '+(r.kind==='throat'&&r.weak?'목이 조금 조여요':SAY[r.kind]||'소리를 살펴요'),r.q];if(r.why==='other')return['다른 음이에요','b'];return[(r.q==='w'?'조금 ':'많이 ')+(r.why==='low'?'낮아요':'높아요'),r.q];}
 
function phraseWhy(N,J,p){var C={},tot=0,bad=0,red=0;N.forEach(function(n,k){var r=J[k],d=n.e-n.a;if(n.p!==p||!r||r.q==='u')return;tot+=d;if(r.q==='g'){if(r.tm&&r.tm!=='ok'){C['t'+r.tm]=(C['t'+r.tm]||0)+d*0.5;bad+=d*0.3;}return;}
    bad+=d*(r.q==='w'?0.6:1);if(r.q!=='w')red+=d;var k2=r.q==='n'?'n':r.why==='snd'?'s'+r.kind+(r.weak?'_':''):r.why;C[k2]=(C[k2]||0)+d*(r.q==='w'?0.6:1);});
  if(!tot||bad/tot<0.2)return null;var b=Object.keys(C).sort(function(x,y){return C[y]-C[x];})[0],T={n:'소리가 안 들렸어요',low:'음이 낮았어요',high:'음이 높았어요',other:'다른 음을 불렀어요',te:'조금 빨랐어요',tl:'조금 늦었어요'};
  return{p:p,bad:bad/tot,red:red/tot>=0.3,t:b.charAt(0)==='s'?'음은 맞지만 '+(b==='sthroat_'?'목이 조금 조였어요':WAS[b.slice(1)]||'소리를 살펴요'):T[b]};}

 
var K={part:get('part',null),mode:get('mode','A'),song:null,N:[],P:[],st:'off',ph:0,loop:false,slow:false,J:[],own:[],gap:[],fix:[],recs:[],cur:null};
 
function rate(){return K.slow?0.75:1;}

 
var YT={f:null,ok:false,state:-1,ct:0,at:0,rate:1,want:null,id:null};
function ytCmd(fn,a){if(YT.f&&YT.f.contentWindow)YT.f.contentWindow.postMessage(JSON.stringify({event:'command',func:fn,args:a||[],id:1,channel:'widget'}),'https://www.youtube-nocookie.com');}
function ytId(){return K.mode==='P'?K.song.pv[PK.indexOf(K.part)]:K.song.v;}
function ytOpen(at){ytClose();vmsg(null);if(navigator.onLine===false){noVid();return;}
  var f=document.createElement('iframe');YT.id=ytId();f.title='원곡 영상';f.allow='autoplay; encrypted-media; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';f.setAttribute('allowfullscreen','');
  f.src='https://www.youtube-nocookie.com/embed/'+YT.id+'?enablejsapi=1&playsinline=1&rel=0&start='+Math.max(0,Math.floor(at||0))+'&origin='+encodeURIComponent(location.origin);
  YT.f=f;YT.ct=at||0;var n=0;f.onload=function(){clearInterval(YT.hs);YT.hs=setInterval(function(){if(YT.ok||YT.f!==f){clearInterval(YT.hs);return;}if(++n>20){clearInterval(YT.hs);noVid();return;}try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'https://www.youtube-nocookie.com');}catch(e){}},400);};
  clearTimeout(YT.to);YT.to=setTimeout(function(){if(YT.f===f&&!YT.ok)noVid();},12000);$('vf').appendChild(f);}
function ytClose(){clearInterval(YT.hs);clearTimeout(YT.to);clearTimeout(YT.nudge);if(YT.f&&YT.f.parentNode)YT.f.parentNode.removeChild(YT.f);YT.f=null;YT.ok=false;YT.state=-1;YT.seek=null;}
function noVid(){YT.bad=true;ytClose();vmsg('영상이 안 나와요.\n피아노 소리로 연습할 수 있어요.','영상 다시 열기',function(){YT.bad=false;ytOpen(startOf(K.ph));});if(K.st==='sing'&&K.clk==='yt'){finish(true);toast('영상이 끊겼어요. 피아노 소리로 이어서 연습할 수 있어요.');}}
window.addEventListener('message',function(e){if(!YT.f||e.source!==YT.f.contentWindow||e.origin!=='https://www.youtube-nocookie.com')return;var d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data;}catch(x){return;}if(!d)return;
  if(!YT.ok){YT.ok=true;clearTimeout(YT.to);ytCmd('addEventListener',['onStateChange']);ytCmd('addEventListener',['onError']);if(YT.want){var w=YT.want;YT.want=null;w();}}
  if(d.event==='onError'){noVid();return;}
  var i=d.info;if(d.event==='onStateChange'&&typeof i==='number')i={playerState:i};if(!i||typeof i!=='object')return;var now=performance.now()/1000;
  if(typeof i.playbackRate==='number'&&i.playbackRate!==YT.rate){YT.ct=ytT();YT.at=now;YT.rate=i.playbackRate;}
  if(typeof i.currentTime==='number'){var est=ytT(),df=i.currentTime-est;
    if(YT.seek!=null){if(Math.abs(i.currentTime-YT.seek)<2){YT.seek=null;YT.ct=i.currentTime;YT.at=now;}} 
    else{YT.ct=Math.abs(df)>0.3?i.currentTime:est+df*(df>0?0.5:0.12);YT.at=now;if(Math.abs(df)>1.5)jumped(YT.ct);}} 
  if(typeof i.playerState==='number'&&i.playerState!==YT.state){YT.ct=ytT();YT.at=now;YT.state=i.playerState;ytState();}});
function ytT(){return YT.ct+(YT.state===1?(performance.now()/1000-YT.at)*YT.rate:0);}
function ytSeek(t){YT.seek=t;YT.ct=t;YT.at=performance.now()/1000;ytCmd('seekTo',[t,true]);setTimeout(function(){if(YT.seek===t)YT.seek=null;},2500);}
function ytState(){if(YT.state===1){clearTimeout(YT.nudge);if(K.st!=='sing')vmsg(null);tip('');if(K.st==='pn')stopPn();loopOn();}
  if(K.st==='sing'&&K.clk==='yt'){if(YT.state===3){clearTimeout(K.buf);K.buf=setTimeout(function(){if(YT.state===3&&K.st==='sing')tip('영상을 기다리는 중이에요');},900);}
    if(YT.state===2&&!YT.holding)tip('멈췄어요 · 영상의 ▶를 누르면 이어져요');if(YT.state===0){finish();return;}recHold(YT.state!==1);}}
 
var PC={t0:0,c0:0,on:false};
function now(){return K.clk==='pn'?(PC.on?PC.t0+(S.ctx.currentTime-PC.c0)*rate():PC.t0):ytT();}
function playing(){return K.clk==='pn'?PC.on:YT.state===1&&YT.seek==null;}
function pnSeek(t){PC.t0=t;PC.c0=S.ctx.currentTime;K.sched=-1;pnCut();}
function pnCut(){if(K.pg){try{K.pg.gain.setTargetAtTime(0,S.ctx.currentTime,0.03);}catch(e){}}K.pg=S.ctx.createGain();K.pg.connect(S.master);}
function pnNote(m,at,d){if(window.CS&&CS.ok&&CS.ctx===S.ctx){CS.note(S.ctx,K.pg,m,at,d,0.75);return;}var o=S.ctx.createOscillator(),g=S.ctx.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(0.25,at+0.02);g.gain.setTargetAtTime(0,at+d,0.08);o.connect(g);g.connect(K.pg);o.start(at);o.stop(at+d+0.6);}
 
function pnSched(){if(K.clk!=='pn'||!PC.on)return;var t=now(),r=rate();K.N.forEach(function(n,k){if(k<=K.sched)return;var cue=K.st==='sing',first=!k||K.N[k-1].p!==n.p,a=cue?n.a-1.5:n.a;if(cue&&!first)return;if(a<t-0.05||a>t+0.4*r)return;K.sched=k;pnNote(n.m,S.ctx.currentTime+Math.max(0,(a-t)/r),cue?0.7:(n.e-n.a)/r*0.95);});}

 
function show(v){['home','stage','res'].forEach(function(i){$(i).hidden=i!==v;});}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(t){var e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(K.tt);K.tt=setTimeout(function(){e.hidden=true;},4500);}
function vmsg(t,b,fn){var e=$('vmsg');e.innerHTML='';e.hidden=!t;if(!t)return;t.split('\n').forEach(function(x){var p=document.createElement('p');p.textContent=x;e.appendChild(p);});if(b){var q=document.createElement('button');q.type='button';q.textContent=b;q.addEventListener('click',fn);e.appendChild(q);}}
function tip(t,c){var e=$('bub');if(!t){e.hidden=true;return;}e.textContent=t;e.className=c||'n';e.hidden=false;}
function home(){stopAll();if(window.BCMic&&BCMic.release)BCMic.release();ytClose();K.st='off';K.song=null;show('home');
  $('parts').innerHTML=PK.map(function(p){return '<button type="button" data-p="'+p+'" aria-pressed="'+(K.part===p)+'">'+PN[p]+'</button>';}).join('');
  $('songs').innerHTML=D.map(function(s,i){var b=K.part?get('good_'+s.id+K.part,null):null;return '<button type="button" data-i="'+i+'"'+(s.n?'':' disabled')+'><i>'+s.no+'</i>'+esc(s.t)+'<b class="'+(b==null?'':b[0]>=b[1]*0.85?'g':'w')+'">'+(!s.n?'준비 중':b==null?'':b[1]+'구절 중 '+b[0])+'</b></button>';}).join('');}
function open(i){if(!K.part){toast('내 파트를 먼저 골라 주세요');return;}K.song=D[i];K.ph=0;K.loop=false;K.slow=false;YT.bad=false;
  var L=K.song.n[K.part];K.N=L.map(function(x){return{a:x[0],e:x[0]+x[1],m:x[2],w:x[3],p:x[4],alt:x[5]};});var pw=(K.song.pw||{})[K.part];K.P=[];K.song.ph.forEach(function(p,k){var q=K.N.filter(function(n){return n.p===k;});if(!q.length)return; K.P.push({w:pw?pw[k]:p.w,h:p.h,a:q[0].a,e:q[q.length-1].e,n:q,k:k});});K.P.forEach(function(p,i){p.n.forEach(function(n){n.p=i;});});
  if(!K.P.length){toast('이 곡은 '+PN[K.part]+' 파트가 쉬어요');K.song=null;return;}
  K.rl=null;K.z=null;K.lk=''; 
  var gp=[];K.N.forEach(function(n,k){var x=K.N[k+1];if(x&&n.w&&x.w&&x.a-n.a<2)gp.push(x.a-n.a);});gp.sort(function(a,b){return a-b;});K.pps=Math.max(70,Math.min(96,17.5/(gp[Math.floor(gp.length*0.1)]||0.25)));K.leak=null;K.gap=[];K.spb=K.song.spb||0.8;
  reset();$('tt').textContent=$('rt').textContent=K.song.t+' · '+PN[K.part];show('stage');mode('ready');ytOpen(startOf(0));push();}
function reset(){K.own=[];K.J=[];K.fix=[];K.res=null;K.recs=[];K.cur=null;K.prev=[];}
 
function pass(t,p){K.cur={F:[],Q:[],L:K.cur?K.cur.L:0,p:p,b:t};K.lastT=t;K.ps=t;if(K.mu!=null)K.mu=t;}
function got(k){return K.own[k]===K.cur&&K.J[k];}
 
function beat(){return K.song.bt||(K.spb<0.55?K.spb*2:K.spb);}
 
function lead(){return Math.max(2.4,3*beat());}
function startOf(p){return Math.max(0,K.P[p].a-4);}
function mode(s){K.st=s;var si=s==='sing';$('mode').hidden=si;var cp=s==='cmp';$('sc').hidden=!si;$('tl').hidden=si||cp;$('cl').hidden=!cp;$('ear').hidden=si;earTxt();$('go').textContent=si?'멈추기':cp?'이 구절 다시 부르기':'부르기';$('go').className='go'+(si?' s':'');$('pv').hidden=$('nx').hidden=si;$('stage').className='v dk s-'+s;$('skip').hidden=true;$('cnt').textContent='';if(!si)tip('');
  $('bP').setAttribute('aria-pressed',s==='pn');$('bP').textContent=s==='pn'?'그만 듣기':'내 음 듣기';$('bS').setAttribute('aria-pressed',K.slow);$('bL').setAttribute('aria-pressed',K.loop);$('mA').setAttribute('aria-pressed',K.mode!=='P');$('mP').setAttribute('aria-pressed',K.mode==='P');lyric();draw();loopOn();}


K.ear=false;
function earTxt(){var b=$('ear'),c=K.st==='cmp';b.disabled=c;b.textContent=c?'흰 줄이 내 노래예요':K.ear?'이어폰 끼고 불러요 · 바꾸기':'이어폰 없이 불러요 · 바꾸기';}
$('ear').addEventListener('click',function(){K.ear=!K.ear;K.leak=null;K.gap=[];earTxt();});
function lyric(){var p=K.P[K.ph];if(!p)return;var t=now(),done=0;if(K.st==='cmp')done=1e9;else if(K.st!=='ready'||playing())p.n.forEach(function(n){if(t>=n.a)done+=n.w.length;});
  var key=K.ph+'/'+done+'/'+K.st;if(key===K.lk)return;K.lk=key;var c=0,a='',b='';for(var i=0;i<p.w.length;i++){var ch=p.w.charAt(i);if(c<done)a+=ch;else b+=ch;if(ch!==' ')c++;}
  if(/^우$/.test(p.w)){a=done?p.w:'';b=done?'':p.w;}
  $('lt').innerHTML='<i>'+esc(a)+'</i>'+esc(b)+(K.st==='sing'?'<em class="nxt">'+(K.only==null&&!K.loop&&K.P[K.ph+1]?'다음 · '+esc(K.P[K.ph+1].w):'&nbsp;')+'</em>':'<em>'+(K.ph+1)+' / '+K.P.length+'</em>'); $('pv').disabled=K.ph===0;$('nx').disabled=K.ph===K.P.length-1;
  var h=$('hint');h.hidden=!p.h;h.textContent='이 구절: '+p.h;}


var cv=$('cv'),cx=cv.getContext('2d'),RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(){if(!K.N.length||$('stage').hidden)return;var b=cv.getBoundingClientRect(),w=b.width,h=b.height,dp=Math.min(3,window.devicePixelRatio||1);if(!w||!h)return;if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp);}
  cx.setTransform(dp,0,0,dp,0,0);cx.clearRect(0,0,w,h);var P=K.P[K.ph],cmp=K.st==='cmp',si=K.st==='sing',t=cmp?cmpT():now(),flow=cmp?!!K.cp:K.st!=='ready'||playing();
  if(cmp&&t==null)t=P.a-(K.cp&&K.cp.k!=='m'?1:0.3);
  var live=!!K.raf||K.inF,zt=flow?1:0;if(K.z==null||RM||!live)K.z=zt;else K.z+=(zt-K.z)*0.16;if(Math.abs(K.z-zt)<0.01)K.z=zt;
  var z=K.z,pps=Math.max(K.pps,Math.min(120,w/5.2)),x0=w*0.26,L=P.e-P.a,X=function(v){return (1-z)*(14+(w-28)*(v-P.a)/L)+z*(x0+(v-t)*pps);};
   
  var V=K.N.filter(function(n){return zt?n.e>t-1.2&&n.a<t+(w-x0)/pps+0.4:n.p===K.ph;}),ms=V.map(function(n){return n.m;}),lo,hi;
  if(ms.length){lo=Math.min.apply(0,ms)-1.5;hi=Math.max.apply(0,ms)+1.5;var add=Math.max(0,(h<150?7.5:12)-(hi-lo))/2; lo-=add;hi+=add;K.tl=lo;K.th=hi;}
  if(K.rl==null||RM||!live){K.rl=K.tl;K.rh=K.th;}else{K.rl+=(K.tl-K.rl)*0.1;K.rh+=(K.th-K.rh)*0.1;if(Math.abs(K.tl-K.rl)+Math.abs(K.th-K.rh)<0.03){K.rl=K.tl;K.rh=K.th;}}
  lo=K.rl;hi=K.rh;K.anim=K.z!==zt||K.rl!==K.tl||K.rh!==K.th;
  var base=h-27,st0=(base-8)/(hi-lo),H=Math.max(10,Math.min(20,st0*0.95)),y=function(m){return base-(base-8)*(Math.max(lo+0.5,Math.min(hi-0.5,m))-lo)/(hi-lo);};
  cx.strokeStyle='#1A2634';cx.lineWidth=1;for(var m=Math.ceil(lo),sp=st0<11?2:1;m<=hi;m++){if(m%sp)continue;cx.beginPath();cx.moveTo(0,y(m)+H/2);cx.lineTo(w,y(m)+H/2);cx.stroke();}
  function bar(a,e,m,hh,c,al){var x=X(a),ww=Math.max(hh*0.6,X(e)-x-2);if(x+ww<0||x>w||al<=0)return;cx.globalAlpha=al==null?1:al;cx.fillStyle=c;cx.beginPath();if(cx.roundRect)cx.roundRect(x,y(m)-hh/2,ww,hh,Math.min(hh,ww)/2);else cx.rect(x,y(m)-hh/2,ww,hh);cx.fill();cx.globalAlpha=1;}
  cx.textAlign='left';cx.textBaseline='top';cx.font='700 16px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif';var W2=[];
  K.N.forEach(function(n,k){if(X(n.e)<-60||X(n.a)>w+10)return;var mineP=n.p===K.ph,f=mineP?1:z;if(!f)return;
    var r=si?got(k):cmp&&mineP?K.J[k]:null,pit=r&&(r.q==='w'||r.q==='b')&&r.why!=='snd',c=!r?W:cmp?PC2[r.q]:pit?W:PC2[r.q];
    if(!flow||si&&r)bar(n.a,n.e,n.m,H,c,f*(si&&pit?0.45:0.95));
    else{bar(n.a,n.e,n.m,H,c,f*(n.e<=t?(r?0.95:0.5):0.55));if(t>n.a&&t<n.e)bar(n.a,t,n.m,H,r?c:'#fff',f);} 
    if(si&&pit)bar(n.a,n.e,n.m+Math.max(-3,Math.min(3,Math.abs(r.c)<60?(r.c<0?-0.6:0.6):r.c/100)),H*0.7,PC2[r.q]);
    if(n.w)W2.push({x:X(n.a)+1,w:cx.measureText(n.w).width,t:n.w,c:flow&&t>=n.a&&t<n.e?'#35D07F':flow&&n.e<=t?'#8996A5':'#fff',f:f});});
   
  var i,q;for(i=1;i<W2.length;i++)W2[i].x=Math.max(W2[i].x,W2[i-1].x+W2[i-1].w+2);if(z<0.5)for(i=W2.length-1,q=w-4;i>=0;i--){if(W2[i].x+W2[i].w>q)W2[i].x=q-W2[i].w;q=W2[i].x-2;}
  W2.forEach(function(o){cx.globalAlpha=o.f;cx.fillStyle=o.c;cx.fillText(o.t,o.x,h-20);});cx.globalAlpha=1;
   
  if(si){var T=tol(),F=K.cur.F,ball=null;for(i=F.length-1;i>=0;i--){var f=F[i];if(f.t<t-2)break;if(f.t>t||!f.f0)continue;var n=noteAt(f.t),c=f.u||!n?N0:null,mm=midi(sm(F,i));if(n){var dv=Math.abs(mm-n.m)*100;if(n.alt)dv=Math.min(dv,Math.abs(mm-n.alt)*100);c=c||(dv<=T.good?G:dv<=T.big?Y:R);if(dv<=T.big)mm=n.m;}
      if(!ball&&t-f.t<0.3*rate())ball=[mm,c];if(n&&got(K.N.indexOf(n)))continue;bar(f.t-0.05*rate(),f.t+0.02,mm,H*0.6,c);}}
   
  if(cmp){cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.lineJoin='round';cx.beginPath();var pr=null,C=own(K.ph),Lg=Math.max(0,C.L);C.F.forEach(function(f){var v=f.t-Lg;if(!f.f0||f.u||v<P.a-0.05||v>P.e+0.05){pr=null;return;}var x=X(v),yy=y(midi(f.f0));if(pr!=null&&v-pr<0.2)cx.lineTo(x,yy);else cx.moveTo(x,yy);pr=v;});cx.stroke();}
  if(z>0){cx.globalAlpha=z;cx.fillStyle='#fff';cx.fillRect(x0-1.5,0,3,h-24);if(ball){cx.fillStyle=ball[1];cx.beginPath();cx.arc(x0,y(ball[0]),9,0,7);cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#fff';cx.stroke();}cx.globalAlpha=1;}
  if(K.anim)loopOn();}
 
function sm(F,i){var a=[],n=noteAt(F[i].t);for(var j=Math.max(0,i-2);j<=Math.min(F.length-1,i+2);j++)if(F[j].f0&&noteAt(F[j].t)===n)a.push(F[j].f0);return med(a);}
function noteAt(t){for(var i=0;i<K.N.length;i++){if(t<K.N[i].a)return null;if(t<K.N[i].e)return K.N[i];}return null;}

 
function loopOn(){if(K.raf)return;var go=function(){K.raf=0;if(K.st==='off'||K.st==='res')return;K.inF=true;frame();K.inF=false;if(!K.raf&&((K.st!=='ready'&&K.st!=='cmp')||playing()||K.cp||K.anim))K.raf=requestAnimationFrame(go);};K.raf=requestAnimationFrame(go);}
 
function curPh(t){for(var i=0;i<K.P.length-1;i++){var p=K.P[i],z=p.n[p.n.length-1];if(t<Math.min(p.e+0.5,Math.max(K.P[i+1].a-0.25,z.a+Math.min(0.15,(z.e-z.a)/2))))return i;}return K.P.length-1;}
function frame(){if(K.st==='cmp'){cmpFrame();draw();return;}var t=now(),pl=playing(),si=K.st==='sing';
  if(pl){K.ps=t;pnSched();
     
    var LP=K.only!=null?K.only:K.loop?K.ph:null;
    if(LP!=null&&K.st!=='ready'){if(t>K.P[LP].e+0.7){if(si)settle(t);if(!K.loop){if(si)finish();else stopPn();return;}again(LP);return;}}
    else{var c=curPh(t);if(!si&&K.st==='ready'&&t>=startOf(K.ph)-0.6&&t<K.P[K.ph].a)c=K.ph;K.ph=c; 
      if(K.st==='pn'&&t>K.P[K.P.length-1].e+0.5){stopPn();return;}
      if(K.clk==='pn'&&t<K.P[c].a-lead()-0.2&&t>(c?K.P[c-1].e:0)+0.6)goTo(K.P[c].a-lead(),c);} 
    if(si){settle(t);if(t>K.N[K.N.length-1].e+0.9){finish();return;}
      var g=K.P[K.ph].a-t,pe=K.ph?K.P[K.ph-1].e:-99,cn=g>0&&g<=3*beat()&&(K.cur.p===K.ph||(t>=pe&&K.P[K.ph].a-pe>=1.5*beat()))?Math.ceil(g/beat()):0; if(K.cn!==cn){K.cn=cn;$('cnt').textContent=cn||'';}
      var sk=g>8;$('skip').hidden=!sk;if(sk)$('skip').firstChild.textContent='솔로 · 합창까지 '+Math.round(g/rate())+'초';}}
  lyric();draw();}
function again(p){goTo(K.clk==='pn'?K.P[p].a-lead():startOf(p),p);}
function goTo(t,p){if(K.clk==='pn')pnSeek(t);else ytSeek(t);if(K.st==='sing')pass(t,p);}
 
function jumped(t){if(K.st==='sing'){settle(K.ps||0);pass(t,curPh(t));}}
 
function settle(t){if(K.mu!=null)t=Math.min(t,K.mu-0.5); var r=rate(),C=K.cur,L=C.L,ch=false,LP=K.only!=null?K.only:K.loop?K.ph:null;K.N.forEach(function(n,k){if((LP!=null?n.p!==LP:n.p<C.p)||(got(k)&&K.fix[k]===C))return; if(n.a<K.lastT-0.05&&K.own[k]!==C)return;var late=t-n.e-L;if(late<(n.e-n.a<0.45*r?0.35:0.12)*r)return; 
    var was=got(k),j=noteJudge(n,C.F,C.Q,L,r,K.N);if(K.own[k]!==C)K.prev[k]=K.own[k];K.own[k]=C;K.J[k]=j;ch=true;if(late>1.9*r)K.fix[k]=C;
    if(!was||was.q!==j.q){var s=sayOf(j);if(s&&late<2*r&&(j.q!=='n'||n.e-n.a>0.5)){tip(s[0],s[1]);K.tipT=performance.now();}}});
  if(ch&&performance.now()-(K.scT||0)>700){K.scT=performance.now();C.L=lagOf(K.N,C.F);}
  if(K.tipT&&performance.now()-K.tipT>1900){K.tipT=0;tip('');}}

 


function p30(a){var s=a.slice().sort(function(x,y){return x-y;});return s[Math.floor(s.length*0.3)];}
function leak(t,db,C){if(!K.N.some(function(x){return t>x.a-0.5&&t<x.e+0.9;})){K.gap.push(db);if(K.gap.length>300)K.gap.shift();}
  else if(C.p!=null&&t<K.P[C.p].a-0.6&&(C.g=C.g||[]).length<26)C.g.push(db);
  if(K.gap.length>=16)K.leak=Math.min(-30,p30(K.gap));else if(C.g&&C.g.length>=12)K.leak=Math.min(-36,p30(C.g));} 
function onMic(f){if(K.st!=='sing'||!playing()||!f)return;var M=window.BCMic,late=Math.max(0,Math.min(1,performance.now()/1000-M.t0-f.t-0.03)),t=now()-(ANA+K.inLat+late)*rate();
  if(t<K.lastT)return;var C=K.cur;
  var n=noteAt(t);if(!K.ear&&K.clk==='yt'&&isFinite(f.db))leak(t,f.db,C);
  var v=!!(f.voiced&&f.f0>=F0MIN);var ro=K.rec&&K.recs[K.recs.length-1],u=v&&!K.ear&&K.clk==='yt'&&K.leak!=null&&f.db<K.leak+10;C.F.push({k:K.recs.length-1,r:ro&&ro.t0!=null?performance.now()/1000-late-ANA-ro.t0:null,t:t,f0:v?f.f0:0,db:f.db,u:u});
  if(n&&v&&!u)qual(t);}
function qual(t){var p=performance.now();if(K.qb||p-(K.ql||0)<1200||!window.BCV3)return;K.ql=p;K.qb=true;var tk=K.tk,C=K.cur;
  BCV3.judgeRecent(1.5,null,null,null,PV[K.part]).then(function(J){K.qb=false;if(tk!==K.tk||!J||J.q==='none')return;C.Q.push({t:t,q:J.q,kind:J.kind,weak:!!J.weak,noisy:!!J.noisy,hi:!!J.hi&&J.q==='good'});},function(){K.qb=false;});}
 
function recOn(){K.rec=null;try{var c=[],r=new MediaRecorder(BCMic.stream),o={t0:null,buf:null};o.p=new Promise(function(ok){r.onstop=function(){if(!c.length){ok(null);return;}new Blob(c,{type:r.mimeType}).arrayBuffer().then(function(b){var X=window.OfflineAudioContext||window.webkitOfflineAudioContext;return new Promise(function(y,n){var q=new X(1,1,24000).decodeAudioData(b,y,n);if(q&&q.catch)q.catch(n);});}).then(function(b){o.buf=b;ok(b);},function(){ok(null);});};});
  r.ondataavailable=function(e){if(e.data&&e.data.size)c.push(e.data);};r.onstart=function(){o.t0=performance.now()/1000;if(K.clk==='yt'&&YT.state!==1)recHold(true);};r.start();r._o=o;K.rec=r;K.recs.push(o);}catch(e){}}
function recHold(h){var r=K.rec,o=r&&r._o;if(!o||o.t0==null)return;try{if(h&&r.state==='recording'){r.pause();o.h=performance.now()/1000;}else if(!h&&r.state==='paused'){r.resume();o.t0+=performance.now()/1000-o.h;}}catch(e){}}
function recOff(){var r=K.rec;K.rec=null;try{if(r&&r.state!=='inactive')r.stop();}catch(e){}}

 
function piano(){ensureCtx();if(window.CS)CS.ready(S.ctx).catch(function(){});}
function sing(p,only){if(K.busy)return;K.busy=true;var song=K.song,was=K.st;if(K.st==='pn')stopPn();if(K.cp)cmpStop();ensureCtx();if(YT.bad)piano();
  $('go').textContent='마이크를 켜고 있어요';var fail=function(){if(K.song!==song)return;mode(was==='cmp'?'cmp':'ready');if(was==='cmp')cmpSay();toast(BCMic.err||'마이크를 켤 수 없어요. 마이크를 허용해 주세요.');};
  var ask=BCMic.userAsk;BCMic.userAsk=true; 
  var P=BCMic.start({echoCancellation:!K.ear&&!YT.bad});BCMic.userAsk=ask;P.then(function(ok){K.busy=false;if(K.song!==song||$('stage').hidden||K.st==='off'){BCMic.stop();return;}
    if(!ok){fail();return;}
     
    if(K.st==='pn')stopPn();if(K.cp)cmpStop();var vid=!YT.bad;K.only=only?p:null;K.ph=p;
    K.tk=(K.tk||0)+1;K.qb=false;if(!only)reset();K.cn=0;K.tipT=0;K.clk=vid?'yt':'pn';var st=vid?startOf(p):K.P[p].a-lead();pass(st,p);
    K.inLat=0.02;try{var s=BCMic.stream.getAudioTracks()[0].getSettings();if(s.latency>0&&s.latency<0.5)K.inLat=s.latency;}catch(e){}
    BCMic.cbs.push(onMic);recOn();mode('sing');
    if(vid){var go=function(){ytCmd('setPlaybackRate',[rate()]);ytCmd('unMute');ytCmd('setVolume',[K.ear?100:70]);ytSeek(st);ytCmd('playVideo');};if(YT.ok)go();else{YT.want=go;tip('영상을 여는 중이에요');}
      clearTimeout(YT.nudge);YT.nudge=setTimeout(function(){if(K.st==='sing'&&YT.state!==1)tip('영상의 ▶를 한 번 눌러 주세요');},3500);}
    else{PC.on=true;pnSeek(st);loopOn();}
  },function(){K.busy=false;fail();});}
 
function micEnd(){if(K.mu!=null)K.ps=K.mu;K.mu=null;if(K.st!=='sing')return;finish(true);toast('마이크가 끊겼어요. 부른 데까지만 보여 드려요.');}
BCMic.listen(function(e){if(e.type==='unmuted'||e.type==='resumed'||e.type==='restarted'){clearTimeout(K.muT);K.mu=null;return;}if(K.st!=='sing')return;
  if(e.type==='dead'||e.type==='lost')micEnd();
  else if((e.type==='stalled'||e.type==='muted')&&K.mu==null){K.mu=K.ps||0;clearTimeout(K.muT);K.muT=setTimeout(function(){if(K.mu==null)return;K.ps=K.mu;micEnd();},2000);}}); 
function ytPause(){if(YT.ok){YT.holding=true;ytCmd('pauseVideo');setTimeout(function(){YT.holding=false;},600);}}
function stopAll(){K.cp&&cmpStop();K.tk=(K.tk||0)+1;clearTimeout(K.muT);K.mu=null;clearTimeout(YT.nudge);clearTimeout(K.buf);YT.want=null;ytPause();if(PC.on){PC.t0=now();PC.on=false;pnCut();}recOff();if(window.BCMic&&BCMic.on)BCMic.stop();}
function listen(){if(K.st==='pn'){stopPn();return;}piano();if(YT.ok)ytCmd('pauseVideo');K.only=K.ph;K.clk='pn';var p=K.ph;PC.on=true;pnSeek(K.P[p].a-0.6);mode('pn');}
function stopPn(){if(PC.on){PC.on=false;pnCut();}K.clk='yt';K.only=null;mode('ready');}
function finish(cut){if(K.st!=='sing')return;settle(cut?(K.ps||0)-0.5:now());stopAll();undo();
  if(!K.own.some(Boolean)){mode('ready');return;}
  var s=judgeAll(K.N,K.own,rate(),K.spb);K.J=s.J;K.res=s;var all=K.N.every(function(n,k){return K.own[k];});if(all&&!K.slow&&s.unk<0.3)set('good_'+K.song.id+K.part,[phr().filter(function(x){return x.c==='g';}).length,K.P.length]);
  var o=K.only;result();if(o!=null&&K.J.some(function(r,k){return r&&K.N[k].p===o;}))compare(o);} 
 
function undo(){var C=K.cur;K.P.forEach(function(p,i){var I=[];K.N.forEach(function(n,k){if(n.p===i)I.push(k);});var m=I.filter(function(k){return K.own[k]===C;});if(!m.length||m.length>=I.length*0.8||(I.length>3&&m.length>=I.length-1))return; 
  if(m.every(function(k){return K.prev[k];})){m.forEach(function(k){K.own[k]=K.prev[k];});if(K.only===i)toast('끝까지 안 불러서 먼저 부른 것을 보여 드려요');}});}
 
function phr(){return K.P.map(function(p,i){var d=0,tot=0,u=0;K.N.forEach(function(n,k){if(n.p!==i)return;tot++;if(K.own[k])d++;if(K.J[k]&&K.J[k].q==='u')u++;});
  if(d<tot*0.5)return{p:i,c:'x',t:'안 불렀어요'};if(u>=d*0.5)return{p:i,c:'u',t:'목소리가 작아서 못 쟀어요'};var y=phraseWhy(K.N,K.J,i);return y?{p:i,c:y.red?'b':'w',t:y.t}:{p:i,c:'g',t:'좋아요'};});}
var PC2={g:G,w:Y,b:R,u:N0,n:N0};
function strip(i){var p=K.P[i],L=p.e-p.a;return '<s>'+K.N.map(function(n,k){if(n.p!==i)return '';var j=K.J[k];return '<i style="left:'+(100*(n.a-p.a)/L).toFixed(1)+'%;width:'+Math.max(1.5,100*(n.e-n.a)/L-0.8).toFixed(1)+'%;background:'+(j?PC2[j.q]:'#C9D1DA')+'"></i>';}).join('')+'</s>';}
function result(){K.st='res';show('res');var L=phr(),M=L.filter(function(x){return x.c!=='x';}),g=M.filter(function(x){return x.c==='g';}).length,u=M.filter(function(x){return x.c==='u';}).length;
  $('rs').textContent=!M.length?'조금 더 불러 주세요':u>=M.length*0.5?'휴대폰에 더 가까이서 불러 주세요':g===M.length?'모두 좋았어요':M.length+'구절 중 '+g+'구절이 좋았어요';
  $('rn').textContent=u>=M.length*0.5&&u?'목소리가 영상 소리보다 작게 들어왔어요':M.length?'누르면 원곡과 견줘 들어요':'';
  $('rl').innerHTML=M.map(function(x){return '<button type="button" data-p="'+x.p+'" class="'+x.c+'"><div><p>'+esc(K.P[x.p].w)+'</p><q>'+x.t+'</q>'+strip(x.p)+'</div><b aria-hidden="true">›</b></button>';}).join('');$('res').querySelector('.in').scrollTop=K.rtop||0;K.rtop=0;}



function compare(p){K.rtop=$('res').querySelector('.in').scrollTop;K.ph=p;K.loop=false;K.only=null;K.cp=null;show('stage');mode('cmp');cmpSay();if(YT.ok)ytSeek(startOf(p)+3);}
function cmpSay(){var x=phr()[K.ph];$('lt').querySelector('em').textContent=x.t;['cO','cM','cB'].forEach(function(id,i){var on=K.cp&&K.cp.k==='omb'.charAt(i);$(id).setAttribute('aria-pressed',!!on);$(id).textContent=on?'멈추기':['원곡','내 노래','같이 듣기'][i];});}
function cmpStop(){var c=K.cp;if(!c)return;K.cp=null;clearTimeout(YT.nudge);YT.want=null;if(c.src)try{c.src.stop();}catch(e){}if(c.k!=='m'){if(PC.on){PC.on=false;pnCut();}else ytPause();}K.clk='yt';if(K.st==='cmp'){tip('');cmpSay();draw();}}
 
function own(p){var b={F:[],L:0},m=0;K.N.forEach(function(n,k){if(n.p!==p||!K.own[k])return;var c=K.own.filter(function(o,j){return K.N[j].p===p&&o===K.own[k];}).length;if(c>m){m=c;b=K.own[k];}});return b;}
function mineAt(p){var P=K.P[p],C=own(p),L=Math.max(0,C.L),a=null;for(var i=0;i<C.F.length;i++){var f=C.F[i];if(f.r!=null&&f.t>=P.a+L-0.6&&f.t<P.e+L){a=f;break;}}return a&&K.recs[a.k]?{o:K.recs[a.k],r:function(t){return a.r+(t+L-a.t)/rate();}}:null;}
function mineStart(c,t){var m=c.m,b=c.buf,P=K.P[K.ph],r0=m.r(P.a),r1=m.r(P.e),d=b.getChannelData(0),pk=0.001;for(var i=Math.max(0,Math.floor(r0*b.sampleRate));i<Math.min(d.length,r1*b.sampleRate);i+=3)pk=Math.max(pk,Math.abs(d[i]));
  var s=S.ctx.createBufferSource(),g=S.ctx.createGain(),o=m.r(t),w=Math.max(0,-o);g.gain.value=Math.min(8,0.75/pk);s.buffer=b;s.connect(g);g.connect(S.ctx.destination);s.start(S.ctx.currentTime+0.02+w,Math.max(0,o),Math.max(0.1,m.r(P.e+0.5)-Math.max(0,o)));c.src=s;c.c0=S.ctx.currentTime+0.02;c.t0=t;}
function cmpPlay(k){if(K.cp){var same=K.cp.k===k;cmpStop();if(same)return;}piano();var P=K.P[K.ph],c=K.cp={k:k,src:null},st=Math.max(0,P.a-(k==='m'?0.3:1));
  var go=function(){if(K.cp!==c)return;if(k==='m'){mineStart(c,st);loopOn();return;}
    if(YT.bad){K.clk='pn';PC.on=true;pnSeek(st);loopOn();return;}
    K.clk='yt';var y=function(){ytCmd('setPlaybackRate',[rate()]);ytCmd('unMute');ytCmd('setVolume',[k==='b'?60:100]);ytSeek(st);ytCmd('playVideo');};if(YT.ok)y();else YT.want=y;
    YT.nudge=setTimeout(function(){if(K.cp===c&&YT.state!==1)tip('영상의 ▶를 한 번 눌러 주세요');},3500);loopOn();};
  cmpSay();if(k==='o'){go();return;}c.m=mineAt(K.ph);if(!c.m){cmpStop();toast('이 구절은 녹음이 없어요');return;}
  c.m.o.p.then(function(b){if(K.cp!==c)return;if(!b){cmpStop();toast('녹음을 틀 수 없어요');return;}c.buf=b;go();});}
function cmpT(){var c=K.cp;if(!c)return null;if(c.k==='m')return c.src?c.t0+(S.ctx.currentTime-c.c0)*rate():null;return playing()?now():null;}
function cmpFrame(){var c=K.cp,t=cmpT(),P=K.P[K.ph];if(!c||t==null)return;if(c.k!=='m')pnSched();if(c.k==='b'&&!c.src&&t>=P.a-0.9)mineStart(c,t);if(t>P.e+0.5)cmpStop();}
 
$('parts').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;K.part=b.getAttribute('data-p');set('part',K.part);home();});
$('songs').addEventListener('click',function(e){var b=e.target.closest('button');if(b&&!b.disabled)open(+b.getAttribute('data-i'));});
$('go').addEventListener('click',function(){if(K.st==='sing')finish();else sing(K.ph,K.st==='cmp');});
$('pv').addEventListener('click',function(){move(-1);});$('nx').addEventListener('click',function(){move(1);});
function move(d){var p=Math.max(0,Math.min(K.P.length-1,K.ph+d));if(K.st==='pn')stopPn();if(K.cp)cmpStop();K.ph=p;if(YT.ok)ytSeek(startOf(p));K.lk='';lyric();if(K.st==='cmp')cmpSay();draw();}
$('bP').addEventListener('click',listen);
$('bS').addEventListener('click',function(){if(PC.on){PC.t0=now();PC.c0=S.ctx.currentTime;}K.slow=!K.slow;if(PC.on)pnSeek(PC.t0);ytCmd('setPlaybackRate',[rate()]);$('bS').setAttribute('aria-pressed',K.slow);});
$('bL').addEventListener('click',function(){K.loop=!K.loop;$('bL').setAttribute('aria-pressed',K.loop);});
function setMode(m){if(K.mode===m)return;K.mode=m;set('mode',m);if(K.st==='pn')stopPn();if(K.cp)cmpStop();var cp=K.st==='cmp';mode(cp?'cmp':'ready');if(cp){K.lk='';lyric();cmpSay();}if(!YT.bad)ytOpen(startOf(K.ph));}
$('mA').addEventListener('click',function(){setMode('A');});$('mP').addEventListener('click',function(){setMode('P');});
$('skip').querySelector('button').addEventListener('click',function(){var t=startOf(K.ph);goTo(t,K.ph);$('skip').hidden=true;});
$('rl').addEventListener('click',function(e){var b=e.target.closest('button');if(b)compare(+b.getAttribute('data-p'));});
['o','m','b'].forEach(function(k,i){$(['cO','cM','cB'][i]).addEventListener('click',function(){cmpPlay(k);});});
$('bA').addEventListener('click',function(){show('stage');K.ph=0;K.loop=false;sing(0,false);});
$('x1').addEventListener('click',function(){if(K.st==='cmp'){cmpStop();result();}else back();});$('x2').addEventListener('click',back);
 
function push(){try{history.pushState({cz:1},'');}catch(e){}}
function back(){if(history.state&&history.state.cz)history.back();else home();}
window.addEventListener('popstate',function(){if(K.st==='cmp'){cmpStop();result();push();return;}if(K.st!=='off')home();});
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='hidden')return;if(K.st==='sing')finish();else if(K.st==='pn')stopPn();else if(K.cp)cmpStop();});
window.addEventListener('resize',function(){draw();});
window.BCCantata={cmpT:cmpT,mineAt:mineAt,phr:phr,K:K,YT:YT,judgeAll:judgeAll,noteJudge:noteJudge,phraseWhy:phraseWhy,lagOf:lagOf,now:now};
if(history.state&&history.state.cz)try{history.replaceState(null,'');}catch(e){}
home();
})();
