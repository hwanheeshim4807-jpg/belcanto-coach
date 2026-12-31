

(function(){
  'use strict';
  var PAUSE=0.25,MIN=3,MIN_BAD=1.5,FLICK=1.5,JOIN=1.5,R={none:0,good:1,warn:2,bad:3};
  function mmss(x){x=Math.max(0,x);return Math.floor(x/60)+':'+('0'+Math.floor(x%60)).slice(-2);}
  function len(g){return g.b-g.a;}
   
  function pauses(fr){var v=fr.filter(function(f){return f.voiced&&f.f0>=70;}),o=[];for(var i=1;i<v.length;i++)if(v[i].t-v[i-1].t>=PAUSE)o.push((v[i].t+v[i-1].t)/2);return o;}
  function dur(W,q){return W.reduce(function(s,w){return s+(w.c.q===q?w.b-w.a:0);},0);}
   
  function qOf(W){var t=W.reduce(function(s,w){return s+w.b-w.a;},0)||1,b=dur(W,'bad'),m=dur(W,'warn');var z=dur(W,'none');return b/t>=0.35?'bad':(b+m)/t>=0.5?'warn':(b+m+z)/t>=0.5?(b+m>z?'warn':'none'):'good';}
  function join(x,y){return{a:x.a,b:y.b,ph:x.ph===y.ph?x.ph:-1,W:x.W.concat(y.W),q:null};}
  function runs(p,ph){var o=[];p.forEach(function(w){var L=o[o.length-1];if(L&&L.q===w.c.q){L.b=w.b;L.W.push(w);}else o.push({a:w.a,b:w.b,ph:ph,W:[w],q:w.c.q});});return o;}
  function sameQ(S,gap){for(var i=1;i<S.length;i++)if(!S[i].keep&&!S[i-1].keep&&S[i].q===S[i-1].q&&S[i].a-S[i-1].b<=gap){var q=S[i].q,g=join(S[i-1],S[i]);g.q=q;S.splice(i-1,2,g);i--;}return S;}
   
  function near(x,y,gap){if(!x||!y||x.keep||y.keep)return false;var d=y.a-x.b;if(d>gap)return false;return d<=0.01||x.q===y.q||len(x)<2||len(y)<2;}
   
  function absorb(S,lim,gap){for(;;){var k=-1;for(var i=0;i<S.length;i++){var s=S[i];if(len(s)>=lim(s)-0.01)continue;
      var pv=near(S[i-1],s,gap),nx=near(s,S[i+1],gap);if(!pv&&!nx)continue;if(k<0||len(s)<len(S[k]))k=i;}
    if(k<0)return S;var c=S[k],p=near(S[k-1],c,gap)?S[k-1]:null,n=near(c,S[k+1],gap)?S[k+1]:null,toP=!!p;
    if(p&&n){var sp=(p.q===c.q?4:0)+(p.ph===c.ph&&c.ph>=0?2:0),sn=(n.q===c.q?4:0)+(n.ph===c.ph&&c.ph>=0?2:0);toP=sp!==sn?sp>sn:len(p)>=len(n);}
    var g=toP?join(p,c):join(c,n);g.q=qOf(g.W);S.splice(toP?k-1:k,2,g);sameQ(S,0.01);}}
  

  

  function sag(p,j,e,fr,bk){bk=bk||0.9;var a=p[j+1].a,F=(fr||[]).filter(function(f){return f.voiced&&f.f0>=70&&f.t>=Math.max(p[0].a+0.3,a-bk)&&f.t<=p[p.length-1].b;});if(F.length<20)return 0;
    function md(x,y){var v=F.filter(function(f){return f.t>=x&&f.t<y;}).map(function(f){return 1200*Math.log(f.f0/440)/Math.LN2;}).sort(function(m,k){return m-k;});return v.length<8?null:v[v.length>>1];}
    var E=F[F.length-1].t-0.2,r=md(0,a+0.3),z=md(E-0.55,E),t,c;if(r==null||z==null||E-0.55<a+0.3)return 0;
    for(t=a-bk;t<E;t+=0.4){c=md(t,t+0.4);if(c!=null&&Math.abs(c-r)>80)return 0;}return z-r;}
  function tail(p,fr){var L=p.length-1,j=L,e,W,one=false;if(j>0&&p[j].c.q==='good')j--;e=j;while(j>=0&&p[j].c.k==='support')j--;
    one=e-j===1&&/처짐 \(-(4\d|[5-9]\d|\d{3,})/.test(p[e].c.why.join()); if(e-j<2&&!one||j<0||p[L].b-p[j+1].a<1.5)return null;
    var low=false,mv=false;p.slice(j+1,e+1).forEach(function(w){var y=w.c.why.join(),m=y.match(/처짐 \(-(\d+)/);if(m&&+m[1]>120&&!window.heldNote)mv=true; else if(m||y.indexOf('음이 낮음')>=0)low=true;});if(mv||!low&&Math.min(sag(p,j,e,fr),sag(p,j,e,fr,2.5))>-35)return null; 
    W=p.splice(p[j].b-p[0].a<1.5?0:j+1); return{a:W[0].a,b:W[W.length-1].b,ph:-1,W:W,q:dur(W,'bad')>dur(W,'warn')?'bad':'warn',keep:true};}
  var DEG={throat:['살짝','뚜렷'],breath:['조금','많이'],pitch:['조금','크게'],support:['조금 약함','약함'],ring:['부족','부족']};
  var NAME={crack:'음 이탈',throat:'목 조임',breath:'숨 섞임',pitch:'음 흔들림',support:'숨 받침',ring:'울림'};
  function issues(g){if(g.q==='none')return[{k:'noise',q:'none',at:g.a,d:len(g),why:[],name:'주변 소리가 커요',deg:''}];var M={},tot=len(g)||1;g.W.forEach(function(w,wi){var k=w.c.k;if(k==='good'||k==='noise')return;var m=M[k]||(M[k]={k:k,d:0,bad:0,at:w.a,why:[],q:'warn'});
      var bd=w.c.q==='bad';if(bd&&!m.bad)m.at=w.a;m.d+=w.b-w.a;if(m.end!=null&&w.a-m.end<=0.01)m.cur+=w.b-w.a;else{m.cur=w.b-w.a;m.cat=w.a;}m.end=w.b;if(m.cur>(m.run||0)){m.run=m.cur;m.rat=m.cat;m.ri=wi;}if(bd){m.bad+=w.b-w.a;m.q='bad';}
      (w.c.why||[]).forEach(function(x){if(!m.why.some(function(y){return y.split('(')[0]===x.split('(')[0];}))m.why.push(x);});});
    var L=Object.keys(M).map(function(k){return M[k];}).filter(function(m){return m.k==='crack'||(m.k==='throat'&&m.bad)||(g.q!=='good'&&(m.bad||m.d/tot>=0.25))||(g.q==='good'&&m.run>1.51&&!(m.k==='support'&&m.ri>=g.W.length-2)&&(m.brief=true));}); 
    if(!L.length&&g.q!=='good')L=Object.keys(M).map(function(k){return M[k];});
    L.sort(function(x,y){return R[y.q]-R[x.q]||y.d-x.d;});
    var nz=g.q==='good'?g.W.filter(function(w){return w.c.k==='noise';})[0]:null; 
    return (nz?[{k:'noise',q:'none',at:nz.a,d:nz.b-nz.a,why:[],name:'주변 소리가 커요',deg:mmss(nz.a),brief:true}]:[]).concat(L.slice(0,3).map(function(m){var part=m.d/tot<0.5;if(m.brief)return{k:m.k,q:m.q,at:m.rat,d:m.d,why:[],name:NAME[m.k],deg:DEG[m.k][m.bad?1:0]+' · '+mmss(m.rat),brief:true};return{k:m.k,q:m.q,at:m.at,d:m.d,why:m.why.slice(0,3),name:NAME[m.k],deg:m.k==='crack'?mmss(m.at):DEG[m.k][m.bad?1:0]+(part?' · '+mmss(m.at):'')};}));}
   
  var HI='이 높이는 목 상태를 못 재요';
   
  function goodTx(hi,bold,st){if(st)return (bold?'<b>곧은 소리</b>':'곧은 소리')+' · '+(hi?HI:'떨림이 거의 없어요');return hi?'고른 떨림 · '+HI:(bold?'<b>목 열림</b>':'목 열림')+' · 고른 떨림';}
   
  function group(T,fr,FIX,KIND){var cuts=pauses(fr||[]),P=[],i;
    T.forEach(function(w){if(!w.c)return;var L=P[P.length-1],l=L&&L[L.length-1];
      if(l&&w.a<=l.b+0.01){var c0=(l.a+l.b)/2,c1=(w.a+w.b)/2;if(!cuts.some(function(x){return x>c0&&x<=c1;})){L.push(w);return;}}P.push([w]);});
    var S=[];P.forEach(function(p,j){var tl=tail(p,fr);absorb(runs(p,j),function(){return FLICK;},0.01).forEach(function(r){S.push(r);});if(tl)S.push(tl);});
    absorb(S,function(s){return s.q==='bad'?MIN_BAD:MIN;},JOIN);sameQ(S,JOIN);
    return S.map(function(g,j){var I=issues(g),top=I[0],f=g.W.filter(function(w){return w.f0;})[0],k=g.q==='good'||!top?'good':top.k;
      var hi=g.q==='good'&&g.W.reduce(function(s,w){return s+(w.c.hi?w.b-w.a:0);},0)>=Math.min(1,len(g)/2);var st=g.q==='good'&&g.W.reduce(function(s,w){return s+(w.c.st?w.b-w.a:0);},0)>=len(g)/2;var o={i:j+1,hi:hi,st:st,a:Math.round(g.a*10)/10,b:Math.round(g.b*10)/10,q:g.q,k:k,kind:KIND?KIND[k][1]:k,word:k==='good'?(st?'곧은 소리':'좋은 소리'):k==='noise'?'주변 소리가 커요':NAME[k],n:g.W.length,f0:f?f.f0:null,why:top?top.why:[],
        marks:I.map(function(m){var x=FIX?FIX[m.k]:'';return{k:m.k,q:m.q,name:m.name,deg:m.deg,why:m.why,brief:m.brief,fix:m.brief?'':typeof x==='function'?x(m.why):x};})}; 
      o.title=o.word;o.fb=(g.q==='good'?(I.length?'대체로 좋아요 · ':goodTx(hi,false,st)):'')+(I.length?I.map(function(m){return m.deg?m.name+' '+m.deg:m.name;}).join(', '):'');
      o.label=o.a.toFixed(1)+'–'+o.b.toFixed(1)+'초';return o;});}
   
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function wire(){
    if(typeof window.renderMoments!=='function'||typeof VR_GROUPS==='undefined')return;
    var _gi=window.groupIndices,_rm=window.renderMoments;
    window.groupIndices=function(q){return q==='fix'?_gi('warn').concat(_gi('bad')).sort(function(a,b){return a-b;}):_gi(q);};
    window.renderMoments=function(){
      if(!voiceSegments.some(function(g){return g.marks;}))return _rm.apply(this,arguments);
      var nG=groupIndices('good').length,nF=groupIndices('fix').length,h='';
      h+='<div class="bcs-row">'+(nG?'<button type="button" class="bcs-play good press press-dark" data-group-play="good" data-label="잘한 부분 이어 듣기">'+VR_ICON_PLAY+'<span>잘한 부분 이어 듣기</span></button>':'')+
        (nF?'<button type="button" class="bcs-play fix press press-dark" data-group-play="fix" data-label="고칠 부분 이어 듣기">'+VR_ICON_PLAY+'<span>고칠 부분 이어 듣기</span></button>':'')+'</div>';
      VR_GROUPS.forEach(function(grp){var ix=groupIndices(grp.q);if(!ix.length)return;
        h+='<div class="vr-group '+grp.q+'"><div class="vr-group-head"><span class="vr-group-dot" aria-hidden="true"></span><span class="vr-group-title">'+(grp.q==='none'&&ix.every(function(i){return (voiceSegments[i].marks||[]).length;})?'못 잰 곳':grp.title)+'</span><span class="vr-group-count">'+ix.length+'곳</span></div><div class="vr-group-cards">';
        ix.forEach(function(i){var g=voiceSegments[i],M=g.marks||[],tm=mmss(g.from)+'–'+mmss(g.to),li='',more='';
          if(g.q==='good')li='<span class="bcs-li">'+(M.length?'대체로 좋아요'+(g.hi?' · '+HI:''):goodTx(g.hi,true,g.st))+'</span>';else if(!g.marks)li='<span class="bcs-li">'+esc(g.desc)+'</span>';
          M.forEach(function(m){li+='<span class="bcs-li '+m.q+'"><b>'+esc(m.name)+'</b> '+esc(m.deg)+'</span>';
            if(m.k!=='noise'&&!m.brief)more+='<p><b>'+esc(m.name)+'</b> '+esc(m.why.join(' · '))+'</p>'+(m.fix?'<p class="bcs-fix">'+esc(m.fix)+'</p>':'');});
          h+='<div class="vr-moment '+g.q+'" data-moment="'+i+'"><button type="button" class="vr-seg-main" data-seg="'+i+'" aria-label="'+esc((i+1)+'번 구간, '+tm+', '+grp.title+', '+(g.desc||'')+'. 꾹 누르고 있으면 반복 재생되고 떼면 멈춰요')+'">'+
            '<span class="vr-play-ic" aria-hidden="true">'+VR_ICON_PLAY+'</span><span class="vr-seg-txt"><span class="vr-seg-top"><span class="vr-num">'+(i+1)+'번</span><span class="vr-time">'+tm+'</span></span>'+li+
            '<span class="vr-state">꾹 누르면 반복돼요</span></span><span class="vr-seg-prog" aria-hidden="true"><i></i></span></button>'+
            '<button type="button" class="vr-queue-btn" data-queue="'+i+'" aria-pressed="false" aria-label="'+(i+1)+'번 구간을 순서에 넣기">'+VR_ICON_PLUS+'</button>'+
            (more?'<details class="bcs-more"><summary>자세히</summary>'+more+'</details>':'')+'</div>';});
        h+='</div></div>';});
      h+='<p class="vr-group-desc">소리로 짐작한 거예요</p>'; 
      $('voiceMoments').innerHTML=h;updateMomentStates();updateReviewButtons();};
  }
  window.BCSeg={group:group,mmss:mmss};
  if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('DOMContentLoaded',wire);
})();
