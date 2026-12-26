/* bc-65(사용자 12-22): 부르면서 확인하기 녹음 결과
   1) 구간 묶기: 0.5초 판정(기준은 그대로)을 숨·쉼에서 나눈 프레이즈로 묶음. 잠깐 튄 색으로는 나누지 않고, 짧은 음 이탈·확실한 목 조임은 구간 안에 때를 적어 남김
   2) 짧은 글: 소제목 아래에 문제만. 이유·고치는 법은 '자세히'
   3) 이어 듣기: 잘한 부분 / 고칠 부분을 쉬지 않고 이어 들음
   var/function만. 예전 함수는 지우지 않고 새 함수로 바꿔 끼움 */
(function(){
  'use strict';
  var PAUSE=0.25,MIN=3,MIN_BAD=1.5,FLICK=1.5,JOIN=1.5,R={none:0,good:1,warn:2,bad:3};
  function mmss(x){x=Math.max(0,x);return Math.floor(x/60)+':'+('0'+Math.floor(x%60)).slice(-2);}
  function len(g){return g.b-g.a;}
  /* 소리가 PAUSE초 넘게 끊긴 곳의 가운데 */
  function pauses(fr){var v=fr.filter(function(f){return f.voiced&&f.f0>=70;}),o=[];for(var i=1;i<v.length;i++)if(v[i].t-v[i-1].t>=PAUSE)o.push((v[i].t+v[i-1].t)/2);return o;}
  function dur(W,q){return W.reduce(function(s,w){return s+(w.c.q===q?w.b-w.a:0);},0);}
  /* 섞인 구간의 색: 나쁨이 35% 넘으면 나쁨, 나쁨+애매가 50% 넘으면 애매 */
  function qOf(W){var t=W.reduce(function(s,w){return s+w.b-w.a;},0)||1,b=dur(W,'bad'),m=dur(W,'warn');return b/t>=0.35?'bad':(b+m)/t>=0.5?'warn':'good';}
  function join(x,y){return{a:x.a,b:y.b,ph:x.ph===y.ph?x.ph:-1,W:x.W.concat(y.W),q:null};}
  function runs(p,ph){var o=[];p.forEach(function(w){var L=o[o.length-1];if(L&&L.q===w.c.q){L.b=w.b;L.W.push(w);}else o.push({a:w.a,b:w.b,ph:ph,W:[w],q:w.c.q});});return o;}
  function sameQ(S,gap){for(var i=1;i<S.length;i++)if(!S[i].keep&&!S[i-1].keep&&S[i].q===S[i-1].q&&S[i].a-S[i-1].b<=gap){var q=S[i].q,g=join(S[i-1],S[i]);g.q=q;S.splice(i-1,2,g);i--;}return S;}
  /* 숨으로 떨어져 있고 색도 다르면, 둘 다 2초가 넘을 때는 붙이지 않음 */
  function near(x,y,gap){if(!x||!y||x.keep||y.keep)return false;var d=y.a-x.b;if(d>gap)return false;return d<=0.01||x.q===y.q||len(x)<2||len(y)<2;}
  /* 문턱보다 짧은 것 가운데 가장 짧은 것부터 옆에 붙임 */
  function absorb(S,lim,gap){for(;;){var k=-1;for(var i=0;i<S.length;i++){var s=S[i];if(len(s)>=lim(s)-0.01)continue;
      var pv=near(S[i-1],s,gap),nx=near(s,S[i+1],gap);if(!pv&&!nx)continue;if(k<0||len(s)<len(S[k]))k=i;}
    if(k<0)return S;var c=S[k],p=near(S[k-1],c,gap)?S[k-1]:null,n=near(c,S[k+1],gap)?S[k+1]:null,toP=!!p;
    if(p&&n){var sp=(p.q===c.q?4:0)+(p.ph===c.ph&&c.ph>=0?2:0),sn=(n.q===c.q?4:0)+(n.ph===c.ph&&c.ph>=0?2:0);toP=sp!==sn?sp>sn:len(p)>=len(n);}
    var g=toP?join(p,c):join(c,n);g.q=qOf(g.W);S.splice(toP?k-1:k,2,g);sameQ(S,0.01);}}
  /* bc-70: 프레이즈 끝에서 숨 받침이 무너진 자리 — 끝 창 하나(조용해지는 창이라 늘 '좋음')를 빼고 숨 받침이 두 창 넘게 이어져 끝까지 갔으면, 1.5초부터 앞에 묻지 않고 따로 남김.
     크기만 줄어든 것은 자연스러운 여린 끝맺음과 가릴 수 없어, 음정도 처진 창이 하나는 있을 때만(bc-71: 또는 앞뒤 음높이를 길게 견줘 처졌을 때, sag). 1.2반음 넘게 내려간 창이 섞였으면 선율이 내려간 것이라 하지 않음 */
  /* bc-71(12-26): 창 하나(2초) 안에서는 처짐이 작아 '크기만 줄어듦'으로 보이던 무너짐 — 무너지기 전 1.2초와 마지막 0.55초의 가운데 음높이를 견줘, 같은 음을 버티며 45센트 넘게 처졌으면 무너진 것.
     일부러 20센트 처지게 여리게 끝낸 합성 소리도 −34센트까지, 무너진 소리는 −36~−71센트. 기준은 여유를 두고 −45. 사이에 80센트 넘게 옮겨 간 곳이 있으면 선율이라 보지 않음 */
  function sag(p,j,e,fr){var a=p[j+1].a,F=(fr||[]).filter(function(f){return f.voiced&&f.f0>=70&&f.t>=Math.max(p[0].a+0.3,a-0.9)&&f.t<=p[p.length-1].b;});if(F.length<20)return 0;
    function md(x,y){var v=F.filter(function(f){return f.t>=x&&f.t<y;}).map(function(f){return 1200*Math.log(f.f0/440)/Math.LN2;}).sort(function(m,k){return m-k;});return v.length<8?null:v[v.length>>1];}
    var E=F[F.length-1].t-0.2,r=md(0,a+0.3),z=md(E-0.55,E),t,c;if(r==null||z==null||E-0.55<a+0.3)return 0;
    for(t=a-0.9;t<E;t+=0.4){c=md(t,t+0.4);if(c!=null&&Math.abs(c-r)>80)return 0;}return z-r;}
  function tail(p,fr){var L=p.length-1,j=L,e,W;if(j>0&&p[j].c.q==='good')j--;e=j;while(j>=0&&p[j].c.k==='support')j--;
    if(e-j<2||j<0||p[L].b-p[j+1].a<1.5)return null;
    var low=false,mv=false;p.slice(j+1,e+1).forEach(function(w){var y=w.c.why.join(),m=y.match(/처짐 \(-(\d+)/);if(m&&+m[1]>120)mv=true;else if(m||y.indexOf('음이 낮음')>=0)low=true;});if(mv||!low&&sag(p,j,e,fr)>-45)return null;
    W=p.splice(p[j].b-p[0].a<1.5?0:j+1);/* 앞머리가 1.5초보다 짧으면 조각으로 남기지 않고 함께 */return{a:W[0].a,b:W[W.length-1].b,ph:-1,W:W,q:dur(W,'bad')>dur(W,'warn')?'bad':'warn',keep:true};}
  var DEG={throat:['살짝','뚜렷'],breath:['조금','많이'],pitch:['조금','크게'],support:['조금 약함','약함'],ring:['부족','부족']};
  var NAME={crack:'음 이탈',throat:'목 조임',breath:'숨 섞임',pitch:'음 흔들림',support:'숨 받침',ring:'울림'};
  function issues(g){var M={},tot=len(g)||1;g.W.forEach(function(w){var k=w.c.k;if(k==='good')return;var m=M[k]||(M[k]={k:k,d:0,bad:0,at:w.a,why:[],q:'warn'});
      var bd=w.c.q==='bad';if(bd&&!m.bad)m.at=w.a;m.d+=w.b-w.a;if(bd){m.bad+=w.b-w.a;m.q='bad';}
      (w.c.why||[]).forEach(function(x){if(!m.why.some(function(y){return y.split('(')[0]===x.split('(')[0];}))m.why.push(x);});});
    var L=Object.keys(M).map(function(k){return M[k];}).filter(function(m){return m.k==='crack'||(m.k==='throat'&&m.bad)||(g.q!=='good'&&(m.bad||m.d/tot>=0.25));});
    if(!L.length&&g.q!=='good')L=Object.keys(M).map(function(k){return M[k];});
    L.sort(function(x,y){return R[y.q]-R[x.q]||y.d-x.d;});
    return L.slice(0,3).map(function(m){var part=m.d/tot<0.5;return{k:m.k,q:m.q,at:m.at,d:m.d,why:m.why.slice(0,3),name:NAME[m.k],deg:m.k==='crack'?mmss(m.at):DEG[m.k][m.bad?1:0]+(part?' · '+mmss(m.at):'')};});}
  /* T: [{a,b,c:{k,q,why}|null,f0}] → 구간 */
  function group(T,fr,FIX,KIND){var cuts=pauses(fr||[]),P=[],i;
    T.forEach(function(w){if(!w.c)return;var L=P[P.length-1],l=L&&L[L.length-1];
      if(l&&w.a<=l.b+0.01){var c0=(l.a+l.b)/2,c1=(w.a+w.b)/2;if(!cuts.some(function(x){return x>c0&&x<=c1;})){L.push(w);return;}}P.push([w]);});
    var S=[];P.forEach(function(p,j){var tl=tail(p,fr);absorb(runs(p,j),function(){return FLICK;},0.01).forEach(function(r){S.push(r);});if(tl)S.push(tl);});
    absorb(S,function(s){return s.q==='bad'?MIN_BAD:MIN;},JOIN);sameQ(S,JOIN);
    return S.map(function(g,j){var I=issues(g),top=I[0],f=g.W.filter(function(w){return w.f0;})[0],k=g.q==='good'||!top?'good':top.k;
      var o={i:j+1,a:Math.round(g.a*10)/10,b:Math.round(g.b*10)/10,q:g.q,k:k,kind:KIND?KIND[k][1]:k,word:k==='good'?'좋은 소리':NAME[k],n:g.W.length,f0:f?f.f0:null,why:top?top.why:[],
        marks:I.map(function(m){var x=FIX?FIX[m.k]:'';return{k:m.k,q:m.q,name:m.name,deg:m.deg,why:m.why,fix:typeof x==='function'?x(m.why):x};})};/* bc-68: 처방이 까닭에 따라 갈리는 종류(음 흔들림)는 함수 */
      o.title=o.word;o.fb=(g.q==='good'?(I.length?'대체로 좋아요 · ':'목 열림 · 고른 떨림'):'')+(I.length?I.map(function(m){return m.name+' '+m.deg;}).join(', '):'');
      o.label=o.a.toFixed(1)+'–'+o.b.toFixed(1)+'초';return o;});}
  /* ---------- 결과 화면: 소제목(좋은·애매한·나쁜 소리) 아래 짧은 카드 ---------- */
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
        h+='<div class="vr-group '+grp.q+'"><div class="vr-group-head"><span class="vr-group-dot" aria-hidden="true"></span><span class="vr-group-title">'+grp.title+'</span><span class="vr-group-count">'+ix.length+'곳</span></div><div class="vr-group-cards">';
        ix.forEach(function(i){var g=voiceSegments[i],M=g.marks||[],tm=mmss(g.from)+'–'+mmss(g.to),li='',more='';
          if(g.q==='good')li='<span class="bcs-li">'+(M.length?'대체로 좋아요':'<b>목 열림</b> · 고른 떨림')+'</span>';else if(!g.marks)li='<span class="bcs-li">'+esc(g.desc)+'</span>';
          M.forEach(function(m){li+='<span class="bcs-li '+m.q+'"><b>'+esc(m.name)+'</b> '+esc(m.deg)+'</span>';
            more+='<p><b>'+esc(m.name)+'</b> '+esc(m.why.join(' · '))+'</p>'+(m.fix?'<p class="bcs-fix">'+esc(m.fix)+'</p>':'');});
          h+='<div class="vr-moment '+g.q+'" data-moment="'+i+'"><button type="button" class="vr-seg-main" data-seg="'+i+'" aria-label="'+esc((i+1)+'번 구간, '+tm+', '+grp.title+', '+(g.desc||'')+'. 꾹 누르고 있으면 반복 재생되고 떼면 멈춰요')+'">'+
            '<span class="vr-play-ic" aria-hidden="true">'+VR_ICON_PLAY+'</span><span class="vr-seg-txt"><span class="vr-seg-top"><span class="vr-num">'+(i+1)+'번</span><span class="vr-time">'+tm+'</span></span>'+li+
            '<span class="vr-state">꾹 누르면 반복돼요</span></span><span class="vr-seg-prog" aria-hidden="true"><i></i></span></button>'+
            '<button type="button" class="vr-queue-btn" data-queue="'+i+'" aria-pressed="false" aria-label="'+(i+1)+'번 구간을 순서에 넣기">'+VR_ICON_PLUS+'</button>'+
            (more?'<details class="bcs-more"><summary>자세히</summary>'+more+'</details>':'')+'</div>';});
        h+='</div></div>';});
      $('voiceMoments').innerHTML=h;updateMomentStates();updateReviewButtons();};
  }
  window.BCSeg={group:group,mmss:mmss};
  if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('DOMContentLoaded',wire);
})();
