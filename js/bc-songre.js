

(function(){
  'use strict';
  if(window.BCSongRe||!window.BCCap||!window.BCTake)return;
  var MAX=360, over=false,COL={good:'#16C45E',warn:'#FFC400',bad:'#FF3B30',none:'#B0B8C1'} ,LAB={good:'좋은 소리',warn:'애매한 소리',bad:'고칠 소리',none:'못 잰 곳'};
  var P=[],cur=null,total=0,gen=0,R=null,raf=0,PL=null;
  function $(i){return document.getElementById(i);}
  function X(){return window.BCKaraoke&&BCKaraoke._re;}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function mmss(x){x=Math.max(0,x);return Math.floor(x/60)+':'+('0'+Math.floor(x%60)).slice(-2);}

   
  function on(){var x=X(),K=x&&x.K,M=window.BCMic,c=M&&M.src&&M.src.context;if(!K||!c||K.demo||K.st!=='play')return;if(total>=MAX){over=true;return;}off();
    var g=gen,p={ch:[],n:0,sr:c.sampleRate,t0:Infinity,segs:K.segs,all:K.segs.slice(),lag:Math.max(0,c.currentTime-x.audT())+(K.inLat!=null?K.inLat:0.02),src:M.src,done:null};
    BCCap.ready(c).then(function(){if(g!==gen||p.dead||M.src!==p.src||K.segs!==p.segs||K.st!=='play')return;
      p.cap=BCCap.make(c,4096,function(d){if(g!==gen||K.st==='load'||(K.st==='play'&&K.segs!==p.segs)){return;}if(total>=MAX){over=true;return;}
        p.ch.push(d);p.n+=d.length;total+=d.length/p.sr;p.t0=Math.min(p.t0,c.currentTime-p.n/p.sr);
        if(K.segs===p.segs)K.segs.forEach(function(s){if(p.all.indexOf(s)<0)p.all.push(s);});});
      p.cap.on(p.src);cur=p;P.push(p);});
    on.p=p;}
  function off(){var p=cur;if(on.p)on.p.dead=true;on.p=null;cur=null;if(!p||!p.cap)return;var cp=p.cap;p.done=cp.flush().then(null,function(){}).then(function(){cp.stop();});}
  function reset(){gen++;off();stop();P=[];total=0;over=false;R=null;var b=$('krRe');if(b){b.hidden=true;b.innerHTML='';}}
  if(window.BCMic&&BCMic.listen)BCMic.listen(function(e){if(e.type==='restarted'&&(cur||on.p))on();});

   
  function build(){var sr=0,L=[],n=0;P.forEach(function(p){if(!p.n)return;if(!sr)sr=p.sr;if(p.sr!==sr)return; 
      var s0=Math.max(0,p.all[0].ctx+p.lag-0.3-p.t0),i0=Math.min(p.n,Math.round(s0*sr));if(p.n-i0<sr*0.3)return;L.push({p:p,i0:i0,a:n/sr,ctx:p.t0+i0/sr-p.lag});n+=p.n-i0;});
    if(!n)return null;var bf=null,d,o=0;try{bf=ensureCtx().createBuffer(1,n,sr);d=bf.getChannelData(0);}catch(e){bf=null;d=new Float32Array(n);} 
    L.forEach(function(q){var k=0;q.p.ch.forEach(function(c){var s=Math.max(0,q.i0-k);if(s<c.length){d.set(s?c.subarray(s):c,o);o+=c.length-s;}k+=c.length;});q.segs=q.p.all;q.p.ch=null;delete q.p;});
    P=[];return{data:d,buf:bf,sr:sr,dur:n/sr,map:L};}
  function beatOf(r,t){var q=r.map[0],i,s,g;for(i=1;i<r.map.length;i++)if(r.map[i].a<=t+1e-6)q=r.map[i];s=q.ctx+(t-q.a);g=q.segs[0];for(i=1;i<q.segs.length;i++)if(q.segs[i].ctx<=s)g=q.segs[i];return Math.max(0,g.b+(s-g.ctx)/g.spb);}

   
  function masked(r,K,x){if(r.ear)return r.data;var d=new Float32Array(r.data),sr=r.sr,w=Math.round(sr*0.02),N=K.mine.notes,v=1;
    for(var i=0;i<d.length;i+=w){var b=beatOf(r,i/sr),k=x.noteIdx(b),sp=x.spb(b),on=false,h=K.hits[x.siOf(b)];
      if(k>=0&&b<=N[k].b+N[k].d+0.25/sp)on=true;else if(N[k+1]&&N[k+1].b-b<0.15/sp)on=true;
      if(h&&(h.unk||0)>h.n)on=false;
      var t=on?1:0,e=Math.min(d.length,i+w);for(var j=i;j<e;j++){v+=(t-v)*0.004;d[j]*=v;}}
    return d;}

  function numRange(r,a,b){var x=X(),K=x.K,lo=1e9,hi=-1;for(var t=a;t<=b+0.01;t+=0.25){var s=x.siOf(Math.min(beatOf(r,Math.min(t,b-0.05)),K.M.total-0.01));lo=Math.min(lo,s);hi=Math.max(hi,s);}
    return{lo:lo,hi:hi,t:(function(p,q){return lo===hi?p+'마디':p+'–'+q+'마디'+(parseInt(q,10)<=parseInt(p,10)?' (되풀이)':'');})(x.numOf(lo),x.numOf(hi))};}

   
  function result(o){var box=$('krRe');if(!box||(R&&!P.length))return; box.hidden=true;box.innerHTML='';var x=X(),K=x.K,g=gen;if(!o.mic&&!P.length)return;
    Promise.all(P.map(function(p){return p.done;})).then(function(){if(g!==gen)return;var r=build();if(!r||r.dur<2.5)return;
      r.ear=o.ear;r.over=over;r.segs=[];R=r;r.take={id:'song',data:r.data,sr:r.sr,dur:r.dur};if(r.buf)r.take._ab={ctx:ensureCtx(),b:r.buf};
       
      if(o.heard)r.segs=byMeas(r,o,null);
      if(!o.heard||o.guide||o.mixed){r.note=!r.segs.length?'소리를 또렷하게 잡지 못해 색은 나누지 않았어요.':(o.mixed?'다른 소리가 섞여':'앱 목소리와 함께 불러')+' 음만 재서 색을 나눴어요. 실제보다 좋게 나올 수 있으니 이어폰을 끼고 불러요.';draw(false);return;}
      draw(true);
      var md=masked(r,K,x),tk={data:md,sr:r.sr,dur:r.dur},n=0,all=Math.max(1,Math.floor((r.dur-2)/0.5)+1),opt={voice:o.voice,stop:function(){return g!==gen;}};
      Object.defineProperty(opt,'midi',{get:function(){if(g!==gen)throw new Error('cancel'); n++;var e=$('krReCut');if(e&&g===gen)e.style.transform='scaleX('+Math.min(1,n/all).toFixed(3)+')';return null;}});
      window.bcStrictSegs(tk,opt).then(function(S){if(g!==gen)return;
        r.segs=byMeas(r,o,S);
        if(!r.segs.length)r.note='소리를 또렷하게 잡지 못해 색은 나누지 않았어요.';draw(false);
      },function(e){if(g!==gen)return;console.warn(e);r.note=r.segs.length?'음만 재서 색을 나눴어요.':'색을 나누지 못했어요. 녹음은 들을 수 있어요.';draw(false);});});}

   
  function byMeas(r,o,S){var x=X(),K=x.K,FX={},OK={},L=[],c=null,RK={good:1,warn:2,bad:3},t,ST=0.05;
    o.fixes.forEach(function(f){FX[f.si]=f;});(o.oks||[]).forEach(function(i){OK[i]=1;});
    for(t=0;t<r.dur;t+=ST){var si=x.siOf(Math.min(beatOf(r,t),K.M.total-0.01)),f=FX[si],v=null,i;
      if(S)for(i=0;i<S.length;i++)if(t>=S[i].a&&t<S[i].b){v=S[i];break;}
      if(S&&!v){c=null;continue;}
      var q=v?v.q:(f||OK[si])?'good':null,pit=f&&(!RK[q]||RK[f.q]>=RK[q]);if(pit)q=f.q;
      if(!q||q==='none'&&!v){c=null;continue;}
      var key=q+'|'+(pit?'p':'v'+(v?S.indexOf(v):''));
      if(!c||c.key!==key){c={key:key,a:t,b:t,q:q,v:v,p:pit};L.push(c);}c.b=Math.min(r.dur,t+ST);}
     
    for(var k=1;k<L.length;k++)if(L[k].b-L[k].a<(L[k].p?0.3:0.8) &&L[k].a-L[k-1].b<0.06){L[k-1].b=L[k].b;L.splice(k--,1);if(L[k+1]&&L[k+1].key===L[k].key&&L[k+1].a-L[k].b<0.06){L[k].b=L[k+1].b;L.splice(k+1,1);}}
    return L.map(function(s){var m=numRange(r,s.a,s.b),bad=o.fixes.filter(function(f){return f.si>=m.lo&&f.si<=m.hi;}),v=s.v;
      return{a:s.a,b:s.b,q:s.q,m:m,title:s.p?'음이 어긋났어요':s.q==='good'?(v&&v.title||(S?'좋은 소리':'음이 맞았어요')):(v&&v.title||'고칠 점'),tip:s.p||s.q==='good'||!v||v.fb===v.title?'':v.fb,pit:s.q==='good'?'':pits(bad)};});}
   
  function pits(L){var o=[],W={};L.forEach(function(f){if(!W[f.why])o.push(W[f.why]={w:f.why,n:[]});if(W[f.why].n.indexOf(f.num)<0)W[f.why].n.push(f.num);});return o.map(function(x){return x.n.join('·')+'마디 '+x.w;}).join(' · ');}
  function barBg(r){var o=[],at=0;function pc(v){return(Math.max(0,Math.min(1,v/r.dur))*100).toFixed(2)+'%';}
    r.segs.forEach(function(s){if(s.a>at+0.01)o.push('#D5DAE0 '+pc(at)+' '+pc(s.a));o.push(COL[s.q]+' '+pc(s.a)+' '+pc(s.b));at=s.b;});if(at<r.dur-0.01)o.push('#D5DAE0 '+pc(at)+' 100%');
    return 'linear-gradient(90deg,'+o.join(',')+')';}
  function row(s,i){return '<button type="button" class="kre-row q-'+s.q+'" data-i="'+i+'"><span class="kre-ic" aria-hidden="true"></span><span class="kre-tx"><b>'+esc(s.title)+'</b><span class="kre-at">'+esc(s.m.t)+' · '+mmss(s.a)+'–'+mmss(s.b)+'</span>'+(s.pit?'<span class="kre-d">'+esc(s.pit)+'</span>':'')+(s.tip&&s.q!=='good'?'<span class="kre-d">'+esc(s.tip)+'</span>':'')+'</span><span class="sr-only">'+LAB[s.q]+', 다시 듣기</span></button>';}
  function draw(busy){var box=$('krRe'),r=R;if(!box||!r)return;var good=r.segs.filter(function(s){return s.q==='good';}),fix=r.segs.filter(function(s){return s.q==='warn'||s.q==='bad';});
    var keep=PL?{t:now()}:null,fo=document.activeElement,fid=fo&&box.contains(fo)?fo.id:'';box.hidden=false;
    box.innerHTML='<h2 class="kr-h3">다시 듣기</h2><div class="kre-card"><div class="kre-score" id="krReScore" aria-hidden="true"></div>'+
      '<div class="kre-bar" id="krReBar" role="slider" tabindex="0" aria-label="녹음 자리" aria-valuemin="0" aria-valuemax="'+Math.round(r.dur)+'" aria-valuenow="0"><div class="kre-track" style="background:'+barBg(r)+'"></div>'+(busy?'<div class="kre-cut"><i id="krReCut"></i></div>':'')+'<i class="kre-head" id="krReHead"></i></div>'+
      '<div class="kre-ctl"><button type="button" class="kre-play" id="krRePlay" aria-label="처음부터 듣기"></button><span class="kre-time" id="krReTime">0:00 / '+mmss(r.dur)+'</span>'+
        (good.length&&fix.length?'<button type="button" class="kre-chip" id="krReGood"><i style="background:'+COL.good+'"></i>잘한 곳</button><button type="button" class="kre-chip" id="krReFix"><i style="background:'+COL.warn+'"></i>고칠 곳</button>':'')+'</div>'+
      (busy?'<p class="kre-note" role="status">잘한 곳과 고칠 곳을 찾고 있어요</p>':r.note?'<p class="kre-note">'+esc(r.note)+'</p>':'')+(r.over?'<p class="kre-note">앞 '+MAX/60+'분만 다시 들을 수 있어요.</p>':'')+'</div>'+
      (r.segs.length?'<div class="kre-rows'+(r.segs.length>5?' few':'')+'" id="krReRows">'+r.segs.map(row).join('')+'</div>'+(r.segs.length>5?'<button type="button" class="kre-more" id="krReMore">모두 보기 ('+r.segs.length+')</button>':''):'');
    score();
    $('krRePlay').onclick=function(){if(PL)stop();else{var t=r.at||0;play([{a:t>=r.dur-0.3?0:t,b:r.dur}],-1);}};
    if($('krReGood'))$('krReGood').onclick=function(){play(good,-1,'krReGood');};
    if($('krReFix'))$('krReFix').onclick=function(){play(fix,-1,'krReFix');};
    if($('krReMore'))$('krReMore').onclick=function(){$('krReRows').classList.remove('few');this.hidden=true;};
    [].forEach.call(box.querySelectorAll('.kre-row'),function(b){b.onclick=function(){var i=+b.getAttribute('data-i');if(PL&&PL.row===i){stop();return;}play([r.segs[i]],i);};});
    var bar=$('krReBar'),seek=function(t,go){r.at=Math.max(0,Math.min(r.dur,t));if(go)play([{a:Math.min(r.at,r.dur-0.1),b:r.dur}],-1);else paint(r.at);},pos=function(e){var q=bar.getBoundingClientRect();return(e.clientX-q.left)/q.width*r.dur;};
    bar.onpointerdown=function(e){e.preventDefault();stop();try{bar.setPointerCapture(e.pointerId);}catch(x){}bar._d=true;seek(pos(e));};bar.onpointermove=function(e){if(bar._d)seek(pos(e));};
    bar.onpointerup=function(e){if(!bar._d)return;bar._d=false;seek(pos(e),true);};bar.onpointercancel=function(){bar._d=false;};
    bar.onkeydown=function(e){var k={ArrowRight:3,ArrowLeft:-3}[e.key];if(k){e.preventDefault();var was=!!PL,t=was?now():(r.at||0);stop();seek(t+k,was);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();$('krRePlay').click();}};
    paint(keep?keep.t:(r.at||0));mark();if(fid&&$(fid))$(fid).focus({preventScroll:true});}

   
  function score(){var x=X(),h=$('krReScore');if(!h||!R)return;var W=Math.floor(h.getBoundingClientRect().width);if(W<200)return;var s=x.lines(W,R.segs.length?function(b0,b1){return mcol(b0,b1);}:null);R.lines=s.lines;R.H=s.H;R.W=W;h.style.height=s.H+'px';h.innerHTML='<div class="kre-in">'+s.html+'</div><i class="kre-cur" style="height:'+s.cur+'px;top:'+s.top+'px"></i>';R.li=-1;}
  function mcol(b0,b1){var T={},best=null,r=R;r.segs.forEach(function(s){for(var t=s.a;t<s.b;t+=0.2){var b=beatOf(r,t);if(b>=b0&&b<b1)T[s.q]=(T[s.q]||0)+1;}});['none','good','warn','bad'].forEach(function(q){if(T[q]&&(!best||T[q]>T[best]))best=q;});return best?COL[best]:null;}
  function paint(t){var r=R;if(!r)return;r.at=t;var hd=$('krReHead');if(!hd)return;hd.style.left=(Math.min(1,t/r.dur)*100).toFixed(2)+'%';var e=$('krReTime'),s=mmss(t)+' / '+mmss(r.dur);if(e.textContent!==s){e.textContent=s;$('krReBar').setAttribute('aria-valuenow',Math.round(t));$('krReBar').setAttribute('aria-valuetext',s);}
    if(!r.lines||!r.lines.length)return;var x=X(),b=Math.min(beatOf(r,t),x.K.M.total-0.01),li=r.lines.length-1;for(var i=0;i<r.lines.length;i++)if(b<r.lines[i].b1-1e-6){li=i;break;}
    var h=$('krReScore');if(li!==r.li){r.li=li;h.firstChild.style.transform='translateY('+(-li*r.H)+'px)';}h.lastChild.style.transform='translateX('+x.xOf(r.lines[li],b).toFixed(1)+'px)';}
  function mark(){var b=$('krRePlay');if(!b)return;b.classList.toggle('on',!!PL);b.setAttribute('aria-label',PL?'멈춤':'듣기');[].forEach.call(document.querySelectorAll('#krRe .kre-row'),function(e){var i=+e.getAttribute('data-i');e.classList.toggle('on',!!PL&&(PL.row===i||(PL.row<0&&PL.id&&PL.now===i)));});
    ['krReGood','krReFix'].forEach(function(i){if($(i))$(i).setAttribute('aria-pressed',PL&&PL.id===i?'true':'false');});}

   
  function play(L,rowI,id){var same=PL&&id&&PL.id===id;stop();if(same||!R||!L.length)return;var c=typeof ensureCtx==='function'?ensureCtx():null;if(!c)return;if(c.state!=='running')try{c.resume();}catch(e){}
    var at=c.currentTime+0.06,Q=[];L.forEach(function(s){var a=Math.max(0,s.a-(rowI>=0||id?0.15:0)),b=Math.min(R.dur,s.b+(rowI>=0||id?0.25:0)),pv=Q[Q.length-1];if(pv&&a<pv.b)a=Math.min(b-0.05,pv.b);BCTake._play(R.take,a,b,at);Q.push({a:a,b:b,at:at,i:R.segs.indexOf(s)});at+=b-a+(id?0.35:0);});
    PL={Q:Q,row:rowI,id:id||'',c:c,now:-1};mark();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);}
  function now(){if(!PL)return R?R.at||0:0;var t=PL.c.currentTime-(PL.c.outputLatency||PL.c.baseLatency||0),q=PL.Q[0];PL.Q.forEach(function(z){if(z.at<=t)q=z;});if(PL.now!==q.i){PL.now=q.i;mark();}return Math.max(q.a,Math.min(q.b,q.a+t-q.at));}
  function tick(){if(!PL)return;var l=PL.Q[PL.Q.length-1];if(PL.c.currentTime>l.at+l.b-l.a+0.05){var one=PL.row>=0||PL.id;stop();paint(one?l.b:0);return;}paint(now());raf=requestAnimationFrame(tick);}
  function stop(){if(!PL)return;if(R)R.at=now();PL=null;cancelAnimationFrame(raf);BCTake.stop();mark();}
  window.addEventListener('resize',function(){if(R&&$('krRe')&&!$('krRe').hidden&&X().K.mode==='result')setTimeout(function(){if(R){score();paint(R.at||0);}},120);});
  document.addEventListener('visibilitychange',function(){if(document.hidden)stop();});
  window.BCSongRe={on:on,off:off,reset:reset,stop:stop,result:result,beatOf:function(t){return R?beatOf(R,t):null;},get r(){return R;},get playing(){return PL;}};
})();
