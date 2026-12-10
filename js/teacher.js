/* bc-final: teacher.js — D4 (선생님 공유·측정 손질, 12-09 2회차)
   1) 선생님께 보내기(#rptRoot, go('report')): 기간을 고르면 한 장짜리 연습 보고서 → HTML 한 파일(녹음 넣기 선택) 또는 PNG로 공유·내려받기·복사
      선생님 보기: 받은 보고서 파일을 열어 제자별로 저장하고 추이를 본다 (P67·P13·P16)
   2) 측정 손질: 남성 F1·F2 배음 짐작 + 파사지오 위 모음 닫기(커버) 실측 (P55) · 곧은 소리(논 비브라토) 연습 · 장식음(트릴·그루페토) 재기 (P46)
      베이스 E2 아래 저음 참고 판정(보정된 울림·성구 + 신뢰도) (P80) · 입력 장치(외부 마이크) 고르기 (P62)
   비정상 프레임 거르기(P57)는 engine.js _frame 끝(odd/weak)과 xray.js probs·redesign.js 타일에 작게 넣었다.
   기존 기록(localStorage bc_hist·bc_daily·bc_plan·bc_range·bc_mypass_*, IndexedDB bc_rec)을 읽고,
   새로 필요한 것만 여기서 쌓는다: bc_t_time(날마다 마이크 켠 시간), bc_t_ev(기록 시각·호흡 최고 버팀), bc_t_hic(고음 시도 시각). */
"use strict";
(function(){
const app=document.getElementById('app');if(!app||typeof S==='undefined')return;
const $=id=>document.getElementById(id);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const nk=m=>(typeof noteKo==='function'?noteKo(Math.round(m)):noteName(Math.round(m)));
const isPro=()=>ls.get('bc_mode',null)==='pro';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const med=a=>{const b=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y),n=b.length;return n?(n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2):null;};
const voice=()=>(window.PartCfg?PartCfg.voice():($('voice')||{}).value||'tenor');
const isFem=()=>!!((typeof VOICES!=='undefined'&&VOICES[voice()])||{}).female;
const dk=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const toast2=(m,t,ms)=>{try{toast(m,t||'info',ms||3000);}catch(e){}};
const cs=()=>getComputedStyle(app);
const cv=k=>cs().getPropertyValue(k).trim();
const liveWin=sec=>{const now=performance.now()/1000-(S.tOff||0);return(S.live||[]).filter(f=>now-f.t<sec);};

/* =========================================================
   A. 새로 쌓는 기록 (흐름은 건드리지 않고 지켜보기만)
   ========================================================= */
const LOG={hsig:null,hic:null};
function histSig(r){return r?[r.t,r.n,r.sc,r.vw,r.dur].join('|'):'';}
function watch(){
  /* 연습 시간: 마이크가 켜져 있고 화면이 보이는 동안 5초씩 */
  if(S.stream&&document.visibilityState!=='hidden'){const T=ls.get('bc_t_time',{}),k=dk();T[k]=(T[k]||0)+5;const ks=Object.keys(T).sort();if(ks.length>120)ks.slice(0,ks.length-120).forEach(x=>delete T[x]);ls.set('bc_t_time',T);}}
function watchHist(){let h;try{h=JSON.parse(localStorage.getItem('bc_hist')||'[]');}catch(e){return;}if(!Array.isArray(h))return;
  const sig=histSig(h[0]);if(LOG.hsig==null){LOG.hsig=sig;return;}if(sig===LOG.hsig)return;
  const ev=ls.get('bc_t_ev',[]);let i=0;const old=LOG.hsig;
  /* 한꺼번에 여러 줄이 생기면(백업 되살리기 등) 시각을 모르는 것이라 오늘 생긴 줄만 남긴다 */
  while(i<h.length&&i<10&&histSig(h[i])!==old){const r=h[i];if(i>=3||histDay(r,null)!==dk()){i++;continue;}const o=({ts:Date.now(),sig:histSig(r),k:typeof histKind==='function'?histKind(r):'take',sc:r.sc});
    if(o.k==='breath'&&typeof TR!=='undefined'&&TR.results&&TR.results.length&&i===0)o.br=Math.max(...TR.results.map(x=>+x['유지초']||0));
    ev.push(o);i++;}
  LOG.hsig=sig;ls.set('bc_t_ev',ev.slice(-400));}
function watchHiC(){const L=ls.get('bc_hiC',[]);if(!Array.isArray(L)||!L.length)return;const log=ls.get('bc_t_hic',[]),last=log.length?log[log.length-1]:0;
  const add=L.filter(t=>t>last);if(add.length){ls.set('bc_t_hic',log.concat(add).slice(-600));}}
setInterval(watch,5000);setInterval(()=>{try{watchHist();watchHiC();}catch(e){}},2000);watchHist();

/* =========================================================
   B. 보고서 자료 모으기
   ========================================================= */
/* 기록의 '때'(예: "12. 9. 오후 03:20")에서 날짜를 꺼낸다. 시각 기록(bc_t_ev)이 있으면 그것을 쓴다 */
function histDay(r,evMap){const e=evMap&&evMap[histSig(r)];
  const m=/(\d{1,2})\.\s*(\d{1,2})\./.exec(String(r.t||''));if(!m)return e?dk(new Date(e.ts)):null;const now=new Date();let y=now.getFullYear();const d=new Date(y,+m[1]-1,+m[2]);if(d-now>864e5)d.setFullYear(y-1);return dk(d);}
function periodOf(kind,a,b){const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(kind==='today')return{from:dk(t0),to:dk(t0),label:'오늘'};
  if(kind==='week'){const w=(t0.getDay()+6)%7,s=new Date(t0);s.setDate(t0.getDate()-w);return{from:dk(s),to:dk(t0),label:'이번 주'};}
  const f=a||dk(t0),t=b||dk(t0);return f<=t?{from:f,to:t,label:'직접 고른 기간'}:{from:t,to:f,label:'직접 고른 기간'};}
const KN={take:'한 음 자세히',lesson:'단계별 레슨',song:'노래',breath:'호흡',vz:'발성 연습',mirror:'내 노래 고치기'};
function gather(P){const inP=d=>d&&d>=P.from&&d<=P.to;
  const hist=ls.get('bc_hist',[])||[],ev=ls.get('bc_t_ev',[])||[],evMap={};ev.forEach(e=>{if(e.sig)evMap[e.sig]=e;});
  const H=hist.map(r=>({r,d:histDay(r,evMap),k:typeof histKind==='function'?histKind(r):'take',e:evMap[histSig(r)]})).filter(x=>x.d);
  const inH=H.filter(x=>inP(x.d));
  /* 연습한 날·시간 */
  const D=ls.get('bc_daily',{})||{},T=ls.get('bc_t_time',{})||{},days={};
  Object.keys(D).filter(inP).forEach(k=>{const n=Object.values(D[k]||{}).reduce((a,b)=>a+(+b||0),0);if(n)days[k]={d:k,n,min:0};});
  Object.keys(T).filter(inP).forEach(k=>{(days[k]||(days[k]={d:k,n:0,min:0})).min=Math.round(T[k]/60);});
  inH.forEach(x=>{(days[x.d]||(days[x.d]={d:x.d,n:0,min:0})).n+=0;});
  const dayL=Object.values(days).sort((a,b)=>a.d<b.d?-1:1);
  const kinds={};inH.forEach(x=>kinds[x.k]=(kinds[x.k]||0)+1);
  /* 12주 진도 */
  let plan=null;try{if(window.Plan)plan={week:Plan.state.week,done:Math.min(Plan.days(),Plan.need),need:Plan.need,pc:Math.round(Plan.progress()*100)};}catch(e){}
  /* 호흡 버틴 시간 추이 (기간 안 + 앞선 기록 몇 개로 흐름) */
  const br=H.filter(x=>x.k==='breath').map(x=>({d:x.d,s:x.e&&x.e.br!=null?x.e.br:+(x.r.dur/3).toFixed(1),inP:inP(x.d)})).reverse().slice(-12);
  /* 음역·전환 음 */
  const RG=ls.get('bc_range',{})||{},R=window.PartCfg?PartCfg.range():{lo:48,hi:72};
  const range=RG.low!=null||RG.high!=null?{lo:RG.low!=null?RG.low:R.lo,hi:RG.high!=null?RG.high:R.hi,src:'잰 값'}:{lo:R.lo,hi:R.hi,src:'성부 기본'};
  const M=window.PartCfg?PartCfg.mine(voice()):null,ptx=L=>L.map(p=>p.lo===p.hi?nk(p.lo):`${nk(p.lo)}–${nk(p.hi)}`).join(' · ');
  const pass=M?{txt:ptx(M.pass),src:M.src==='사이렌'?'사이렌으로 찾음':'발성 연습에서 찾음',conf:M.conf,mine:true}:{txt:window.PartCfg?ptx(PartCfg.fixedPass(voice())):'–',src:'기본표(아직 못 찾음)',mine:false};
  /* 고음 시도 */
  const from=new Date(P.from+'T00:00:00').getTime(),to=new Date(P.to+'T23:59:59').getTime();
  const hic=new Set([...(ls.get('bc_t_hic',[])||[]),...(ls.get('bc_hiC',[])||[])]);const hiC=[...hic].filter(t=>t>=from&&t<=to).length;
  /* 자주 나온 지적 3가지 */
  const cnt={};inH.forEach(x=>{const t=String(x.r.top||'').trim();if(!t||t==='—'||/잘했|좋아요|좋습니다|균형 잡혀/.test(t))return;cnt[t]=(cnt[t]||0)+1;});
  const tops=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,3);
  /* 한 음 자세히 점수 추이 */
  const takes=H.filter(x=>x.k==='take').map(x=>({d:x.d,sc:x.r.sc,n:x.r.n,inP:inP(x.d)})).reverse().slice(-12);
  const vl=(window.PartCfg?PartCfg.label():'')||'';
  return{kind:'bc-report',v:1,made:Date.now(),period:P,voice:vl,days:dayL,dayCount:dayL.length,minutes:dayL.reduce((a,b)=>a+b.min,0),
    sessions:inH.length,kinds,plan,breath:br,range,pass,hiC,tops,takes,recs:[]};}

/* =========================================================
   C. 보고서 한 장 그리기 (앱 미리보기·보내는 HTML·선생님 보기 같은 모양)
   ========================================================= */
function svgLine(pts,o){o=o||{};const W=320,H=92,L=26,B=16;if(!pts.length)return`<p class="d4-none">${esc(o.empty||'아직 기록이 없어요')}</p>`;
  const vs=pts.map(p=>p.v),lo=o.lo!=null?o.lo:Math.min(...vs),hi=Math.max(o.hi!=null?o.hi:-1e9,...vs),span=Math.max(1e-6,hi-lo);
  const X=i=>pts.length<2?(L+W)/2:L+i*(W-L-8)/(pts.length-1),Y=v=>H-B-(v-lo)/span*(H-B-10);
  const path=pts.map((p,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(' ');
  const dots=pts.map((p,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="3.5" class="${p.on===false?'d4-off':''}"/>`).join('');
  const lab=pts.map((p,i)=>i===0||i===pts.length-1?`<text x="${X(i).toFixed(1)}" y="${H-2}" text-anchor="${i?'end':'start'}">${esc(p.l||'')}</text>`:'').join('');
  return`<svg class="d4-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'추이 그래프')}"><text x="0" y="12">${esc(Math.round(hi)+(o.u||''))}</text><text x="0" y="${H-B}">${esc(Math.round(lo)+(o.u||''))}</text><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5"/>${dots}${lab}</svg>`;}
function svgDays(d){const P=d.period,s=new Date(P.from+'T00:00:00'),e=new Date(P.to+'T00:00:00'),n=Math.round((e-s)/864e5)+1;if(n>62)return'';
  const by={};d.days.forEach(x=>by[x.d]=x);const W=320,H=56,bw=Math.max(4,Math.min(36,(W-4)/n-3)),mx=Math.max(10,...d.days.map(x=>x.min));let g='';
  for(let i=0;i<n;i++){const t=new Date(s);t.setDate(s.getDate()+i);const k=dk(t),x=by[k],h=x?Math.max(6,(x.min||3)/mx*(H-18)):2,xx=2+i*(W-4)/n;
    g+=`<rect x="${xx.toFixed(1)}" y="${(H-14-h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" class="${x?'':'d4-off'}"/>`;
    if(n<=8)g+=`<text x="${(xx+bw/2).toFixed(1)}" y="${H-2}" text-anchor="middle">${'일월화수목금토'[t.getDay()]}</text>`;}
  return`<svg class="d4-svg d4-bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="날마다 연습한 시간 막대">${g}</svg>`;}
const md=k=>{const p=k.split('-');return`${+p[1]}/${+p[2]}`;};
function sheetHTML(d,opt){opt=opt||{};const P=d.period,pro=opt.pro!=null?opt.pro:true;
  const per=P.from===P.to?md(P.from):`${md(P.from)}~${md(P.to)}`;
  const kinds=Object.entries(d.kinds||{}).map(([k,n])=>`${esc(KN[k]||k)} ${n}`).join(' · ')||'–';
  const row=(k,v,sub)=>`<div class="d4-r"><dt>${k}</dt><dd>${v}${sub?`<small>${sub}</small>`:''}</dd></div>`;
  const brP=d.breath.map(b=>({v:b.s,l:md(b.d),on:b.inP})),tkP=d.takes.map(b=>({v:b.sc,l:md(b.d),on:b.inP}));
  const brIn=d.breath.filter(b=>b.inP),brBest=brIn.length?Math.max(...brIn.map(b=>b.s)):null;
  const recs=(d.recs||[]).map(r=>`<li><b>${esc(r.when)}</b> · ${esc(r.dur)}초${r.where?` · ${esc(r.where)}`:''}${r.lo!=null?` · ${esc(nk(r.lo))}–${esc(nk(r.hi))}`:''}${r.audio?`<audio controls preload="none" src="${r.audio}"></audio>`:'<small> (소리는 넣지 않음)</small>'}</li>`).join('');
  return`<article class="d4-sheet">
  <header class="d4-hd"><p class="d4-eb">벨칸토 코치 · 연습 보고서</p><h3>${esc(d.name||'제자')} <small>${esc(d.voice||'')}</small></h3><p class="d4-per">${esc(P.label)} · ${esc(per)}</p></header>
  ${d.msg?`<p class="d4-msg">“${esc(d.msg)}”</p>`:''}
  <dl class="d4-dl">
   ${row('연습한 날',`<b>${d.dayCount}일</b> · ${d.minutes?`마이크 ${d.minutes}분`:'시간 기록 없음'}`,`연습 ${d.sessions}번 — ${kinds}`)}
   ${d.plan?row('12주 과정',`<b>${d.plan.week}주차</b> · 레슨 ${d.plan.done}/${d.plan.need}일`,`석 달 과정 ${d.plan.pc}%`):''}
   ${row('음역',`<b>${esc(nk(d.range.lo))} – ${esc(nk(d.range.hi))}</b>`,esc(d.range.src))}
   ${row('내 전환 음',`<b>${esc(d.pass.txt||'–')}</b>`,esc(d.pass.src)+(d.pass.conf?` · 확실도 ${esc(d.pass.conf)}`:''))}
   ${row('고음 시도',`<b>${d.hiC}번</b>`,'고음 시도 연습을 부른 횟수')}
   ${row('자주 나온 지적',d.tops.length?`<ol class="d4-ol">${d.tops.map(([t,n])=>`<li>${esc(t)} <small>${n}번</small></li>`).join('')}</ol>`:'<b>없음</b>','')}
  </dl>
  ${svgDays(d)?`<h4>날마다 연습</h4>${svgDays(d)}`:''}
  <h4>호흡 — 한 번에 버틴 시간${brBest!=null?` <small>기간 최고 ${brBest}초</small>`:''}</h4>${svgLine(brP,{u:'초',empty:'호흡 연습 기록이 없어요',aria:'호흡 버틴 시간 추이',lo:0})}
  <h4>한 음 자세히 — 점수${tkP.length?` <small>최근 ${tkP[tkP.length-1].v}점</small>`:''}</h4>${svgLine(tkP,{lo:0,hi:100,empty:'한 음 자세히 기록이 없어요',aria:'한 음 자세히 점수 추이'})}
  ${recs?`<h4>고른 녹음</h4><ul class="d4-recs">${recs}</ul>`:''}
  <p class="d4-foot">${pro?'성구·F1·전환 음은 휴대폰 마이크로 짐작한 값이에요(추정). ':''}${new Date(d.made).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 만듦</p>
</article>`;}

/* 보내는 HTML 한 파일: 앱 밖에서도 열리게 스타일을 안에 넣고, 자료(JSON)도 함께 넣어 선생님 앱이 다시 읽는다 */
function exportHTML(d){const c={ink:cv('--f-ink')||cv('--text'),ink2:cv('--f-ink2')||cv('--text2'),bg:cv('--paper')||cv('--bg'),acc:cv('--accent-data'),line:cv('--line')};
  const data=JSON.stringify({...d,recs:(d.recs||[]).map(r=>({...r,audio:undefined}))}).replace(/</g,'\\u003c');
  return`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>연습 보고서 — ${esc(d.name||'제자')}</title>
<style>body{margin:0;background:${c.bg};color:${c.ink};font-family:"Noto Sans KR",Pretendard,-apple-system,sans-serif;line-height:1.5}
.d4-sheet{max-width:640px;margin:0 auto;padding:24px 20px}.d4-eb{margin:0;font-size:14px;color:${c.ink2}}h3{margin:4px 0;font-size:26px}h3 small,h4 small,dd small{font-size:14px;color:${c.ink2};font-weight:400}
.d4-per{margin:0;color:${c.ink2}}.d4-msg{border-left:3px solid ${c.acc};padding-left:12px}.d4-dl{margin:16px 0}.d4-r{display:flex;gap:12px;border-top:1px solid ${c.line};padding:8px 0}
dt{flex:0 0 7em;color:${c.ink2}}dd{margin:0}dd small{display:block}.d4-ol{margin:0;padding-left:1.2em}h4{margin:20px 0 4px;font-size:17px}
.d4-svg{width:100%;height:auto;color:${c.acc}}.d4-svg text{font-size:10px;fill:${c.ink2}}.d4-svg circle{fill:${c.acc}}.d4-svg .d4-off{opacity:.35}.d4-bars rect{fill:${c.acc}}
.d4-recs{padding:0;list-style:none}.d4-recs li{border-top:1px solid ${c.line};padding:8px 0}audio{display:block;width:100%;margin-top:6px}.d4-foot{font-size:13px;color:${c.ink2};margin-top:24px}.d4-none{color:${c.ink2}}</style>
</head><body>${sheetHTML(d)}<script type="application/json" id="bc-report-data">${data}</script></body></html>`;}

/* PNG 한 장: 캔버스에 같은 내용을 글과 작은 그래프로 */
function exportPNG(d){const W=1080,pad=64,ink=cv('--f-ink')||cv('--text'),ink2=cv('--f-ink2')||cv('--text2'),bg=cv('--paper')||cv('--bg'),acc=cv('--accent-data'),line=cv('--line');
  const font=(cv('--font-body')||'sans-serif');const c=document.createElement('canvas');c.width=W;c.height=2000;const g=c.getContext('2d');
  let y=pad;const txt=(t,size,col,wt,x)=>{g.font=`${wt||400} ${size}px ${font}`;g.fillStyle=col||ink;g.fillText(t,x!=null?x:pad,y);};
  const P=d.period,per=P.from===P.to?md(P.from):`${md(P.from)}~${md(P.to)}`;
  const draw=()=>{g.fillStyle=bg;g.fillRect(0,0,W,c.height);y=pad+20;
    txt('벨칸토 코치 · 연습 보고서',28,ink2);y+=58;txt(`${d.name||'제자'}  ${d.voice||''}`,52,ink,800);y+=46;txt(`${P.label} · ${per}`,30,ink2);y+=30;
    if(d.msg){y+=34;txt(`“${d.msg.slice(0,40)}”`,30,ink);}
    const rows=[['연습한 날',`${d.dayCount}일 · ${d.minutes?`마이크 ${d.minutes}분`:'시간 기록 없음'} · 연습 ${d.sessions}번`],
      d.plan?['12주 과정',`${d.plan.week}주차 · 레슨 ${d.plan.done}/${d.plan.need}일 · ${d.plan.pc}%`]:null,
      ['음역',`${nk(d.range.lo)} – ${nk(d.range.hi)} (${d.range.src})`],['내 전환 음',`${d.pass.txt||'–'} (${d.pass.src})`],['고음 시도',`${d.hiC}번`],
      ['자주 나온 지적',d.tops.length?d.tops.map(([t,n])=>`${t} ${n}번`).join(' / '):'없음']].filter(Boolean);
    y+=30;rows.forEach(([k,v])=>{y+=22;g.fillStyle=line;g.fillRect(pad,y,W-2*pad,2);y+=46;txt(k,28,ink2);g.font=`700 30px ${font}`;
      const words=String(v);let lineT='',lx=pad+250;for(const ch of words){if(g.measureText(lineT+ch).width>W-pad-lx){g.fillStyle=ink;g.fillText(lineT,lx,y);y+=40;lineT='';}lineT+=ch;}g.fillStyle=ink;g.fillText(lineT,lx,y);});
    const chart=(title,pts,lo,hi,u)=>{y+=70;txt(title,32,ink,800);y+=20;const H=180,X0=pad+60,X1=W-pad;
      if(!pts.length){y+=40;txt('아직 기록이 없어요',26,ink2);return;}const vs=pts.map(p=>p.v),a=lo!=null?lo:Math.min(...vs),b=Math.max(hi!=null?hi:-1e9,...vs),sp=Math.max(1e-6,b-a);
      const X=i=>pts.length<2?(X0+X1)/2:X0+i*(X1-X0)/(pts.length-1),Y=v=>y+H-(v-a)/sp*(H-20);
      g.font=`400 22px ${font}`;g.fillStyle=ink2;g.fillText(Math.round(b)+(u||''),pad,y+24);g.fillText(Math.round(a)+(u||''),pad,y+H);
      g.strokeStyle=acc;g.lineWidth=5;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(i),Y(p.v)):g.moveTo(X(i),Y(p.v)));g.stroke();
      pts.forEach((p,i)=>{g.globalAlpha=p.on===false?0.35:1;g.fillStyle=acc;g.beginPath();g.arc(X(i),Y(p.v),9,0,7);g.fill();g.globalAlpha=1;});
      g.fillStyle=ink2;g.fillText(pts[0].l,X0,y+H+34);g.textAlign='right';g.fillText(pts[pts.length-1].l,X1,y+H+34);g.textAlign='left';y+=H+40;};
    chart('호흡 — 한 번에 버틴 시간',d.breath.map(b=>({v:b.s,l:md(b.d),on:b.inP})),0,null,'초');
    chart('한 음 자세히 — 점수',d.takes.map(b=>({v:b.sc,l:md(b.d),on:b.inP})),0,100,'');
    if(d.recs&&d.recs.length){y+=70;txt('고른 녹음 (소리는 HTML 보고서에)',30,ink,800);d.recs.forEach(r=>{y+=44;txt(`· ${r.when} · ${r.dur}초${r.where?' · '+r.where:''}`,26,ink2);});}
    y+=70;txt(`${new Date(d.made).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 만듦 · 수치는 휴대폰 마이크 추정`,22,ink2);y+=pad;};
  draw();const h=Math.ceil(y);const c2=document.createElement('canvas');c2.width=W;c2.height=h;c2.getContext('2d').drawImage(c,0,0);
  return new Promise(res=>c2.toBlob(b=>res(b),'image/png'));}
function textOf(d){const P=d.period,per=P.from===P.to?md(P.from):`${md(P.from)}~${md(P.to)}`;
  return[`[벨칸토 코치 연습 보고서] ${d.name||'제자'} (${d.voice}) · ${P.label} ${per}`,`연습한 날 ${d.dayCount}일${d.minutes?` · 마이크 ${d.minutes}분`:''} · 연습 ${d.sessions}번`,
    d.plan?`12주 과정 ${d.plan.week}주차 · 레슨 ${d.plan.done}/${d.plan.need}일`:'',`음역 ${nk(d.range.lo)}–${nk(d.range.hi)} · 내 전환 음 ${d.pass.txt} (${d.pass.src})`,
    `고음 시도 ${d.hiC}번`,d.tops.length?`자주 나온 지적: ${d.tops.map(([t,n])=>`${t}(${n})`).join(', ')}`:'',
    d.breath.length?`호흡 버틴 시간: ${d.breath.map(b=>b.s+'초').join(' → ')}`:'',d.takes.length?`한 음 자세히 점수: ${d.takes.map(b=>b.sc).join(' → ')}`:'',d.msg?`한마디: ${d.msg}`:''].filter(Boolean).join('\n');}

/* =========================================================
   D. 보내기
   ========================================================= */
function dlFile(file){const u=URL.createObjectURL(file),a=document.createElement('a');a.href=u;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}
async function shareOrSave(file,text){RP.lastFile={name:file.name,size:file.size,type:file.type};
  try{if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'연습 보고서',text});RP.lastHow='공유';return'공유했어요';}}
  catch(e){if(e&&e.name==='AbortError')return'보내기를 그만뒀어요';}
  dlFile(file);RP.lastHow='파일';return`파일로 받았어요 (${file.name}) — 카톡·문자에 붙여 보내요`;}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){}
  try{const ta=el('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;}catch(e){return false;}}
const blobURL=b=>new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>res(null);r.readAsDataURL(b);});
const fname=(d,ext)=>`연습보고서_${(d.name||'제자').replace(/[\\/:*?"<>|\s]+/g,'')}_${d.period.to}.${ext}`;

/* =========================================================
   E. 화면 (#rptRoot): 보내기 / 선생님 보기
   ========================================================= */
const RP={tab:'send',per:'week',a:'',b:'',recs:[],pick:new Set(),withAudio:false,cur:null,stu:null,open:null,lastFile:null,lastHow:''};
async function loadRecs(){try{const L=(window.BC&&BC.DB)?await BC.DB.all():[];RP.recs=L.sort((a,b)=>b.ts-a.ts).slice(0,8);}catch(e){RP.recs=[];}}
function current(){const P=periodOf(RP.per,RP.a,RP.b),d=gather(P);d.name=ls.get('bc_t_name','')||'';d.msg=(RP.msg||'').trim();
  d.recs=RP.recs.filter(r=>RP.pick.has(r.id)).map(r=>({id:r.id,when:new Date(r.ts).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),dur:r.dur,where:r.where||'',lo:r.lo,hi:r.hi}));RP.cur=d;return d;}
async function withAudio(d){if(!RP.withAudio)return d;const out={...d,recs:[]};for(const r of d.recs){const o=RP.recs.find(x=>x.id===r.id);out.recs.push({...r,audio:o&&o.blob?await blobURL(o.blob):null});}return out;}
function seg(id,opts,val){return`<div class="bc-seg d4-seg" role="radiogroup" id="${id}">${opts.map(([k,t])=>`<button type="button" role="radio" data-k="${esc(k)}" aria-checked="${k===val}">${t}</button>`).join('')}</div>`;}
function render(){const root=$('rptRoot');if(!root)return;
  root.innerHTML=`<div class="d4-rpt">${seg('d4Tab',[['send','선생님께 보내기'],['teach','선생님 보기']],RP.tab)}<div id="d4Body"></div></div>`;
  $('d4Tab').querySelectorAll('button').forEach(b=>b.onclick=()=>{RP.tab=b.dataset.k;render();});
  RP.tab==='send'?renderSend():renderTeach();}
function renderSend(){const B=$('d4Body'),d=current(),today=dk();
  B.innerHTML=`<p class="d4-lead">연습을 한 장으로<br>모아 보내요</p>
   <div class="d4-f"><p class="d4-l">기간</p>${seg('d4Per',[['today','오늘'],['week','이번 주'],['custom','직접']],RP.per)}
   ${RP.per==='custom'?`<div class="d4-dates"><label>처음<input type="date" id="d4A" value="${esc(RP.a||today)}" max="${today}"></label><label>끝<input type="date" id="d4B" value="${esc(RP.b||today)}" max="${today}"></label></div>`:''}</div>
   <div class="d4-f"><label class="d4-l" for="d4Name">내 이름 <small>(보고서 위에 나와요)</small></label><input id="d4Name" class="d4-in" maxlength="20" value="${esc(ls.get('bc_t_name',''))}" placeholder="예: 김민수"></div>
   <div class="d4-f"><label class="d4-l" for="d4Msg">선생님께 한마디 <small>(안 써도 돼요)</small></label><textarea id="d4Msg" class="d4-in" rows="2" maxlength="120" placeholder="예: 고음에서 목이 조여요">${esc(RP.msg||'')}</textarea></div>
   <div class="d4-f"><p class="d4-l">녹음 고르기 <small>(1~3개)</small></p><div id="d4Recs">${RP.recs.length?RP.recs.map(r=>`<label class="bc-chk"><input type="checkbox" data-id="${r.id}"${RP.pick.has(r.id)?' checked':''}><span>${esc(new Date(r.ts).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}))} · ${esc(r.dur)}초<small>${esc(r.where||'녹음')}${r.lo!=null?' · '+esc(nk(r.lo))+'–'+esc(nk(r.hi)):''}</small></span></label>`).join(''):'<p class="bc-small">저장한 녹음이 없어요 — 분석·그냥 부르기에서 녹음하면 여기서 고를 수 있어요</p>'}</div>
   ${RP.recs.length?`<label class="bc-chk d4-aud"><input type="checkbox" id="d4Aud"${RP.withAudio?' checked':''}><span>녹음 소리도 보고서에 넣기<small>HTML 파일이 커져요(1분에 약 0.5 MB)</small></span></label>`:''}</div>
   <p class="d4-l">미리보기</p><div class="d4-prev" id="d4Prev">${sheetHTML(d,{pro:isPro()})}</div>
   <div class="d4-acts"><button type="button" class="f3-btn solid" id="d4Send">보고서 보내기 <small>HTML</small></button><button type="button" class="f3-btn weak" id="d4Png">이미지로</button><button type="button" class="f3-btn weak" id="d4Copy">글로 복사</button></div>
   <p class="bc-small" id="d4Say" aria-live="polite">${RP.say?esc(RP.say):'공유가 안 되는 기기에서는 파일로 받아요. 받은 파일을 카톡·문자에 붙여 보내면 돼요.'}</p>`;
  const upd=()=>{const d=current();$('d4Prev').innerHTML=sheetHTML(d,{pro:isPro()});};
  $('d4Per').querySelectorAll('button').forEach(b=>b.onclick=()=>{RP.per=b.dataset.k;renderSend();});
  if($('d4A')){$('d4A').onchange=e=>{RP.a=e.target.value;upd();};$('d4B').onchange=e=>{RP.b=e.target.value;upd();};}
  $('d4Name').oninput=e=>{ls.set('bc_t_name',e.target.value.trim());upd();};$('d4Msg').oninput=e=>{RP.msg=e.target.value;upd();};
  $('d4Recs').querySelectorAll('input[data-id]').forEach(c=>c.onchange=()=>{const id=+c.dataset.id;if(c.checked){if(RP.pick.size>=3){c.checked=false;toast2('녹음은 세 개까지 고를 수 있어요');return;}RP.pick.add(id);}else RP.pick.delete(id);upd();});
  if($('d4Aud'))$('d4Aud').onchange=e=>{RP.withAudio=e.target.checked;};
  const say=t=>{RP.say=t;const s=$('d4Say');if(s)s.textContent=t;};
  $('d4Send').onclick=async()=>{const d=await withAudio(current());const html=exportHTML(d);RP.lastHTML=html;
    const f=new File([html],fname(d,'html'),{type:'text/html'});say(await shareOrSave(f,textOf(d)));};
  $('d4Png').onclick=async()=>{const d=current();const b=await exportPNG(d);if(!b){say('이미지를 만들지 못했어요');return;}RP.lastPNG=b;say(await shareOrSave(new File([b],fname(d,'png'),{type:'image/png'}),textOf(d)));};
  $('d4Copy').onclick=async()=>{const ok=await copyText(textOf(current()));say(ok?'글로 복사했어요 — 카톡에 붙여 넣어요':'복사하지 못했어요');};}

/* ----- 선생님 보기: 받은 보고서를 제자별로 저장 ----- */
const STU='bc_t_students';
function parseReport(text){let o=null;const s=String(text||'').trim();
  if(s[0]==='{'){try{o=JSON.parse(s);}catch(e){}}
  else{try{const doc=new DOMParser().parseFromString(s,'text/html'),j=doc.getElementById('bc-report-data');if(j)o=JSON.parse(j.textContent);}catch(e){}}
  if(!o||o.kind!=='bc-report'||!o.period||!Array.isArray(o.days))return null;
  /* 저장할 것만(소리 빼고) — 남이 만든 파일이므로 글자는 화면에 넣을 때 늘 esc로 */
  const num=v=>+v||0;return{kind:'bc-report',v:1,made:num(o.made),name:String(o.name||'이름 없는 제자').slice(0,20),msg:String(o.msg||'').slice(0,120),voice:String(o.voice||'').slice(0,30),
    period:{from:String(o.period.from).slice(0,10),to:String(o.period.to).slice(0,10),label:String(o.period.label||'').slice(0,12)},
    days:o.days.slice(0,62).map(x=>({d:String(x.d).slice(0,10),n:num(x.n),min:num(x.min)})),dayCount:num(o.dayCount),minutes:num(o.minutes),sessions:num(o.sessions),
    kinds:Object.fromEntries(Object.entries(o.kinds||{}).slice(0,8).map(([k,v])=>[String(k).slice(0,10),num(v)])),
    plan:o.plan?{week:num(o.plan.week),done:num(o.plan.done),need:num(o.plan.need),pc:num(o.plan.pc)}:null,
    breath:(o.breath||[]).slice(0,12).map(b=>({d:String(b.d).slice(0,10),s:num(b.s),inP:!!b.inP})),range:{lo:num(o.range&&o.range.lo),hi:num(o.range&&o.range.hi),src:String(o.range&&o.range.src||'').slice(0,10)},
    pass:{txt:String(o.pass&&o.pass.txt||'–').slice(0,40),src:String(o.pass&&o.pass.src||'').slice(0,20),conf:o.pass&&o.pass.conf?String(o.pass.conf).slice(0,4):''},hiC:num(o.hiC),
    tops:(o.tops||[]).slice(0,3).map(t=>[String(t[0]).slice(0,40),num(t[1])]),takes:(o.takes||[]).slice(0,12).map(b=>({d:String(b.d).slice(0,10),sc:num(b.sc),inP:!!b.inP})),
    recs:(o.recs||[]).slice(0,3).map(r=>({when:String(r.when||'').slice(0,24),dur:num(r.dur),where:String(r.where||'').slice(0,20),lo:r.lo!=null?num(r.lo):null,hi:r.hi!=null?num(r.hi):null}))};}
function importReport(text,file){const r=parseReport(text);if(!r){toast2('벨칸토 코치 보고서가 아니에요','warn',3500);return null;}
  const all=ls.get(STU,{}),L=all[r.name]||[];if(!L.some(x=>x.made===r.made))L.push({...r,recv:Date.now(),file:file||''});L.sort((a,b)=>a.period.to<b.period.to?-1:1);all[r.name]=L.slice(-30);ls.set(STU,all);
  RP.stu=r.name;RP.open=r.made;toast2(`${r.name} 님 보고서를 저장했어요`,'good',2600);return r;}
function renderTeach(){const B=$('d4Body'),all=ls.get(STU,{}),names=Object.keys(all);if(!RP.stu||!all[RP.stu])RP.stu=names[0]||null;
  const L=RP.stu?all[RP.stu]:[];const open=L.find(x=>x.made===RP.open)||L[L.length-1];
  const trend=k=>L.map(x=>({v:k(x),l:md(x.period.to)}));
  B.innerHTML=`<p class="d4-lead">받은 보고서를<br>모아 봐요</p>
   <div class="d4-f"><label class="f3-btn solid d4-file">받은 보고서 열기<input type="file" id="d4File" accept=".html,.htm,.json,text/html,application/json"></label>
   <p class="bc-small">카톡·메일로 받은 '연습보고서_….html' 파일을 골라요. 제자 이름별로 이 기기에 저장돼요.</p></div>
   ${names.length?`<div class="d4-f"><p class="d4-l">제자</p>${seg('d4Stu',names.map(n=>[n,`${esc(n)} <small>${all[n].length}장</small>`]),RP.stu)}</div>
   <h4 class="d4-h">${esc(RP.stu)} 님 추이 <small>보고서 ${L.length}장</small></h4>
   <div class="d4-tr"><div><p class="d4-l">연습한 날</p>${svgLine(trend(x=>x.dayCount),{lo:0,u:'일',aria:'연습한 날 추이'})}</div>
    <div><p class="d4-l">호흡 최고(초)</p>${svgLine(L.filter(x=>x.breath.some(b=>b.inP)).map(x=>({v:Math.max(...x.breath.filter(b=>b.inP).map(b=>b.s)),l:md(x.period.to)})),{lo:0,u:'초',empty:'호흡 기록 없음',aria:'호흡 최고 추이'})}</div>
    <div><p class="d4-l">한 음 자세히 평균 점수</p>${svgLine(L.filter(x=>x.takes.some(b=>b.inP)).map(x=>{const t=x.takes.filter(b=>b.inP);return{v:Math.round(t.reduce((a,b)=>a+b.sc,0)/t.length),l:md(x.period.to)};}),{lo:0,hi:100,empty:'점수 기록 없음',aria:'점수 추이'})}</div>
    <div><p class="d4-l">고음 시도</p>${svgLine(trend(x=>x.hiC),{lo:0,u:'번',aria:'고음 시도 추이'})}</div></div>
   <div class="d4-f"><p class="d4-l">받은 보고서</p><ul class="d4-got">${L.slice().reverse().map(x=>`<li><button type="button" class="bc-tl" data-m="${x.made}" aria-pressed="${open&&x.made===open.made}">${esc(x.period.label)} ${esc(x.period.from===x.period.to?md(x.period.from):md(x.period.from)+'~'+md(x.period.to))} · ${x.dayCount}일</button></li>`).join('')}</ul></div>
   ${open?`<div class="d4-prev">${sheetHTML(open,{pro:true})}</div>`:''}
   <button type="button" class="bc-tl d4-del" id="d4Del">${esc(RP.stu)} 님 보고서 지우기</button>`
   :`<p class="d4-none">아직 받은 보고서가 없어요.</p>`}`;
  $('d4File').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>60e6){toast2('파일이 너무 커요','warn');return;}const t=await f.text();if(importReport(t,f.name))renderTeach();};
  if($('d4Stu'))$('d4Stu').querySelectorAll('button').forEach(b=>b.onclick=()=>{RP.stu=b.dataset.k;RP.open=null;renderTeach();});
  B.querySelectorAll('.d4-got [data-m]').forEach(b=>b.onclick=()=>{RP.open=+b.dataset.m;renderTeach();});
  if($('d4Del'))$('d4Del').onclick=()=>{if(!confirm(`${RP.stu} 님 보고서를 이 기기에서 지울까요? 되돌릴 수 없어요.`))return;const a=ls.get(STU,{});delete a[RP.stu];ls.set(STU,a);RP.stu=null;renderTeach();};}
async function openView(){await loadRecs();render();}
/* 화면에 들어오면 그린다(go는 final.js가 감싸므로 data-v 바뀜을 지켜본다) */
new MutationObserver(()=>{if(app.dataset.v==='report'){if(!RP.shown){RP.shown=1;openView();}}else RP.shown=0;}).observe(app,{attributes:true,attributeFilter:['data-v']});
window.BCReport={open(tab){if(tab)RP.tab=tab;if(typeof go==='function')go('report');},gather,sheetHTML,exportHTML,exportPNG,parseReport,importReport,textOf,
  build:async(opt)=>{opt=opt||{};if(opt.per)RP.per=opt.per;if(opt.pick)opt.pick.forEach(i=>RP.pick.add(i));if(opt.audio!=null)RP.withAudio=!!opt.audio;await loadRecs();const d=await withAudio(current());return exportHTML(d);},
  state:RP,render:()=>openView()};

/* =========================================================
   F. 측정 손질
   ========================================================= */
/* F-1. 남성 F1·F2: LPC(380 Hz 아래)가 비면 배음 세기로 짐작 — 성원 기울기(−6 dB/옥타브)를 되돌린 배음 중 가장 센 것 + 이웃 둘로 꼭짓점 보간 */
function fmH(f){if(!f||!f.hx||!f.f0||f.hx.length<2||f.h1h2==null)return null;const f0=f.f0,hx=f.hx,v=hx.map((a,i)=>a+6*Math.log2(i+1));
  let pb=0;const pick=(lo,hi)=>{let b=-1,bv=-1e9;for(let h=1;h<=v.length;h++){const fh=h*f0;if(fh<lo)continue;if(fh>hi)break;if(v[h-1]>bv){bv=v[h-1];b=h;}}if(b<0)return null;pb=b;
    /* bc-final E6 (P41·P55): 기본음(1배음)이 가장 세면 옛 식은 d=0 → F1=f0(테너 A4 'F1 440 Hz')에 붙었다. 이때 F1은 2f0 아래 어딘가라 값 하나로 못 정한다 →
       둘째 배음이 얼마나 따라오는지로 f0~1.5f0 사이를 짐작하고 lo 표시(화면은 'F1 2f0 아래' 범위로 보인다) */
    const a=v[b-2],c=v[b];let d=0;if(a!=null&&c!=null&&(b-1)*f0>=lo*0.8){const den=a-2*bv+c;d=den?clamp(0.5*(a-c)/den,-0.5,0.5):0;}else if(c!=null&&a==null){d=b===1?clamp(0.5+(c-bv)/24,0,0.5):clamp((c-bv)/12,0,0.5);}return f0*(b+d);};
  const F1=pick(200,1150);if(!F1)return null;const lo=pb===1&&F1<1.5*f0+1;const F2=pick(Math.max(F1*1.4,F1+250),2800);return{F1,F2,lo};}
function fmOf(rec){const fem=isFem(),lp=rec.filter(f=>f.F1!=null);
  if(fem||lp.length>=Math.max(1,rec.length*0.5))return{F1:med(lp.map(f=>f.F1)),F2:med(lp.map(f=>f.F2)),est:false};
  const H=rec.map(fmH).filter(Boolean);if(H.length<2)return{F1:null,F2:null,est:false};return{F1:med(H.map(x=>x.F1)),F2:med(H.map(x=>x.F2)),est:true,lo:H.filter(x=>x.lo).length>H.length/2,f0:med(rec.filter(f=>f.f0).map(f=>f.f0))};}
/* F-2. 파사지오 위 모음 닫기(아지우스타멘토·커버): 남성, 첫 전환부터 */
function coverOf(win){if(isFem()||!window.PartCfg)return null;const v=win.filter(f=>f.voiced&&f.f0&&f.hx);if(v.length<5)return null;
  const f0=med(v.map(f=>f.f0)),m=hzToMidi(f0),P=PartCfg.pass();if(!P.length||m<P[0].lo-0.5)return null;
  const H=v.map(fmH).filter(Boolean);if(H.length<4)return{m,f0,st:null,why:'배음이 잘 안 잡혀요'};
  const F1=med(H.map(x=>x.F1)),vw=($('vowel')&&$('vowel').value)||'a',nat=((typeof VOW!=='undefined'&&VOW.m[vw])||[650])[0];
  const h12=med(v.map(f=>f.hx[0]-f.hx[1])),tgt=Math.min(nat*0.9,2*f0*0.88),top=m>=P[P.length-1].lo-0.5;
  const lo=H.filter(x=>x.lo).length>H.length/2; /* bc-final E6: F1이 '2f0 아래' 범위뿐이면 모음 F1보다 위인지 모르므로 '열림'으로 단정하지 않음 */
  let st;if(F1>=2*f0*0.92||(h12<-4&&F1>f0*1.6)||(top&&F1>=nat&&!lo))st='open';else if(F1<=tgt*1.08)st='closed';else st='near';
  return{m,f0,F1,tgt,h12,nat,vw,st,top,lo};}
const COV={closed:['모음 닫기 · 맞음 (덮인 소리)','F1이 둘째 배음 아래로 내려왔어요. 이대로'],near:['모음 닫기 · 거의 됐어요','"아"를 "오" 쪽으로 조금 더 둥글게'],
  open:['모음 닫기 · 아직 열림','턱은 내리고 입술을 살짝 모아 "오" 쪽으로']};
function coverLine(r){if(!r)return'';if(!r.st)return`<b>모음 닫기 판정 쉼</b><small>${esc(r.why)}</small>`;const T=COV[r.st];
  return`<b>${T[0]}</b><small>${isPro()?`${r.lo?`F1 2f0 아래(≈${Math.round(r.f0)}–${Math.round(1.5*r.f0)} Hz)`:`F1 약 ${Math.round(r.F1)} Hz`} · 목표 ${Math.round(r.tgt)} Hz 아래 · 2f0 ${Math.round(2*r.f0)} Hz · ${r.top?'둘째 전환 위':'첫 전환 위'} (추정)`:T[1]}</small>`;}
/* F-3. 곧은 소리(논 비브라토) 연습 */
const STR={run0:null,best:0,last:0,ext:null};
const strOn=()=>ls.get('bc_straight',false)===true;
function strTick(){const v=liveWin(0.45).filter(f=>f.voiced&&f.f0),now=performance.now()/1000-(S.tOff||0);
  if(v.length<10){if(STR.run0!=null&&now-STR.last>0.25)STR.run0=null;STR.ext=null;return;}
  const b=med(v.map(f=>f.f0)),c=v.map(f=>1200*Math.log2(f.f0/b)),t=v.map(f=>f.t),tm=t.reduce((a,x)=>a+x,0)/t.length,cm=c.reduce((a,x)=>a+x,0)/c.length;
  let sxy=0,sxx=0;t.forEach((x,i)=>{sxy+=(x-tm)*(c[i]-cm);sxx+=(x-tm)*(x-tm);});const k=sxx?sxy/sxx:0,r=c.map((y,i)=>y-cm-k*(t[i]-tm));
  const ext=Math.sqrt(2)*Math.sqrt(r.reduce((a,x)=>a+x*x,0)/r.length);STR.ext=ext;STR.last=now;
  if(ext<15){if(STR.run0==null)STR.run0=v[0].t;STR.best=Math.max(STR.best,now-STR.run0);}else STR.run0=null;}
function strLine(){const now=performance.now()/1000-(S.tOff||0);if(STR.ext==null)return`<b>곧은 소리 연습 중</b><small>소리를 내면 곧게 버틴 시간을 재요${STR.best?` · 최고 ${STR.best.toFixed(1)}초`:''}</small>`;
  const run=STR.run0!=null?now-STR.run0:0;
  return STR.run0!=null?`<b>곧게 유지 ${run.toFixed(1)}초</b><small>${isPro()?`흔들림 ±${STR.ext.toFixed(0)} cent · `:''}최고 ${STR.best.toFixed(1)}초 · 줄 하나를 곧게 긋듯</small>`
    :`<b>떨림이 섞였어요</b><small>${isPro()?`흔들림 ±${STR.ext.toFixed(0)} cent (곧음 ±15 아래) · `:''}숨을 고르게, 소리를 붙잡지 말고</small>`;}
/* 판정 손질: 켜 두면 비브라토 없음을 결함으로 읽지 않는다 */
if(typeof window.voiceAdjust==='function'||typeof voiceAdjust==='function'){const va0=window.voiceAdjust;
  window.voiceAdjust=function(F,s,opt){let G=typeof va0==='function'?va0.apply(this,arguments):F;if(!strOn())return G;
    const sec=s&&s.dur?+(s.dur*(s.straightRatio!=null?s.straightRatio:1)).toFixed(1):null;
    return G.map(f=>{if(f.key==='straight')return{...f,level:'good',title:`곧게 유지${sec?` ${sec}초`:''} — 곧은 소리 연습`,why:'곧은 소리(논 비브라토) 연습을 켜 두어 떨림이 없는 것을 잘한 것으로 봐요. 고음악·합창에서 쓰는 소리예요.',fix:undefined,demo:undefined};
      if(f.key==='vib'&&s.vibExt!=null&&s.vibExt>=15)return{...f,level:'warn',title:'떨림이 섞였어요 (곧은 소리 연습 중)',why:'곧은 소리 연습에서는 흔들림 ±15 cent 아래를 목표로 해요. 숨을 고르게 흘려 보내요.'};
      if(f.key==='throat'&&f.level==='warn'&&/^비브라토 없음/.test(String(f.ev||'')))return{...f,level:'good',title:'목의 긴장 흔적이 없습니다',ev:'곧은 소리 연습 — 떨림 없음은 빼고 봤어요'};
      return f;});};}
/* F-4. 장식음(트릴·그루페토) 재기: 8초 동안 음높이 꺾이는 점(지그재그)으로 음 간격·속도·고르기 */
const ORN={on:false,t0:0,fr:[],lastT:0,iv:0,res:null,SEC:8};
function ornAnalyze(fr){const v=fr.filter(f=>f.voiced&&f.f0);if(v.length<25)return{err:'소리가 짧아요 — 8초 안에 장식음을 몇 번 불러요'};
  const m=v.map(f=>hzToMidi(f.f0)),sm=m.map((x,i)=>med(m.slice(Math.max(0,i-1),i+2))),t=v.map(f=>f.t);
  const TH=0.4,tp=[];let dir=0,ex=sm[0],et=t[0],q0={m:sm[0],t:t[0]},q1={m:sm[0],t:t[0]};
  for(let i=1;i<sm.length;i++){const x=sm[i];if(t[i]-t[i-1]>0.15){dir=0;q0={m:x,t:t[i]};q1={m:x,t:t[i]};continue;}
    if(dir===0){if(x<q0.m)q0={m:x,t:t[i]};if(x>q1.m)q1={m:x,t:t[i]};
      if(x-q0.m>=TH){tp.push({t:q0.t,m:q0.m,up:0});dir=1;ex=x;et=t[i];}else if(q1.m-x>=TH){tp.push({t:q1.t,m:q1.m,up:1});dir=-1;ex=x;et=t[i];}}
    else if(dir>0){if(x>ex){ex=x;et=t[i];}else if(ex-x>=TH){tp.push({t:et,m:ex,up:1});dir=-1;ex=x;et=t[i];}}
    else{if(x<ex){ex=x;et=t[i];}else if(x-ex>=TH){tp.push({t:et,m:ex,up:0});dir=1;ex=x;et=t[i];}}}
  if(tp.length<4)return{err:'음이 오르내린 곳을 못 찾았어요 — 두 음을 빠르게 번갈아 불러요',n:tp.length};
  /* 가장 긴 연속 덩어리(간격 0.35초 안) */
  let best=[],cur=[tp[0]];for(let i=1;i<tp.length;i++){if(tp[i].t-tp[i-1].t<0.35)cur.push(tp[i]);else{if(cur.length>best.length)best=cur;cur=[tp[i]];}}if(cur.length>best.length)best=cur;
  if(best.length<4)return{err:'빠른 장식음이 이어지지 않았어요',n:best.length};
  const ups=best.filter(p=>p.up).map(p=>p.m),dns=best.filter(p=>!p.up).map(p=>p.m),hi=med(ups),lo=med(dns),iv=hi-lo,dur=best[best.length-1].t-best[0].t;
  const rate=(best.length-1)/Math.max(0.05,dur),gaps=best.slice(1).map((p,i)=>p.t-best[i].t),gm=gaps.reduce((a,b)=>a+b,0)/gaps.length;
  const cv=Math.sqrt(gaps.reduce((a,b)=>a+(b-gm)*(b-gm),0)/gaps.length)/gm,spread=Math.max(std(ups.length>1?ups:[hi,hi]),std(dns.length>1?dns:[lo,lo]))*100;
  const kind=spread<35&&best.length>=6?'트릴':'장식음(그루페토·꾸밈)';const tgt=iv<1.5?1:2,ce=(iv-tgt)*100;
  return{kind,n:best.length,rate,iv,tgt,ce,cv,spread,hi,lo,dur};}
function ornHTML(){const r=ORN.res;
  const btn=`<button type="button" class="bc-tl" id="d4Orn">${ORN.on?`그만 (${Math.max(0,Math.ceil(ORN.SEC-(performance.now()/1000-ORN.t0)))}초)`:`장식음 재기 (${ORN.SEC}초)`}</button>`;
  let out='';if(r&&r.err)out=`<p class="a2-say">${esc(r.err)}</p>`;
  else if(r){const pro=isPro(),evenT=r.cv<=0.2?'고르게':r.cv<=0.35?'조금 들쭉날쭉':'들쭉날쭉',ivT=r.tgt===1?'반음':'온음';
    out=`<p class="a2-one"><b>${esc(r.kind)} · ${nk(r.lo)}↔${nk(r.hi)}</b></p>
     <dl class="d4-dl d4-orn">${[['음 간격',`${r.iv.toFixed(2)}반음 <small>${ivT} 목표 ${r.ce>0?'+':''}${r.ce.toFixed(0)} cent${Math.abs(r.ce)<=25?' · 잘 맞음':r.ce<0?' · 좁아요':' · 넓어요'}</small>`],
       ['속도',`초당 ${r.rate.toFixed(1)}음 <small>${r.n}음 · ${r.dur.toFixed(1)}초</small>`],['고르기',`${evenT}${pro?` <small>간격 흔들림 ${(r.cv*100).toFixed(0)}% · 음높이 흔들림 ±${r.spread.toFixed(0)} cent</small>`:''}`]]
       .map(([k,v])=>`<div class="d4-r"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
     <p class="bc-small">${r.iv<0.6?'간격이 좁아 트릴보다 비브라토에 가까워요 — 두 음을 또렷하게':r.cv>0.35?'메트로놈처럼 고르게: 천천히 고르게 → 조금씩 빠르게':'좋아요. 같은 고르기로 조금 더 빠르게 해 봐요'} (추정)</p>`;}
  return`<h3 class="a2-ch">장식음 재기 <small>(트릴·그루페토)</small></h3>${ORN.on?'<p class="a2-say"><b>두 음을 빠르게 번갈아(트릴) 또는 도는 꾸밈(그루페토)을 불러요</b></p>':''}${out}<div class="a2-row">${btn}</div>`;}
function ornStart(){if(ORN.on){ornEnd();return;}if(!S.stream){const b=$('bcMic')||$('micBtn');if(b)b.click();toast2('마이크를 켠 뒤 다시 눌러 주세요','info',3000);return;}
  Object.assign(ORN,{on:true,t0:performance.now()/1000,fr:[],lastT:S.live.length?S.live[S.live.length-1].t:0,res:null});
  ORN.iv=setInterval(()=>{for(const f of S.live){if(f.t<=ORN.lastT)continue;ORN.lastT=f.t;ORN.fr.push(f);}if(performance.now()/1000-ORN.t0>=ORN.SEC||!S.stream)ornEnd();else ornUI();},200);ornUI();}
function ornEnd(){clearInterval(ORN.iv);for(const f of S.live){if(f.t>ORN.lastT)ORN.fr.push(f);}ORN.on=false;ORN.res=ornAnalyze(ORN.fr);ornUI();}
function ornUI(){const b=$('d4OrnC');if(!b)return;b.innerHTML=ornHTML();$('d4Orn').onclick=ornStart;}
/* F-5. 베이스 저음(G2 아래) 참고 판정: 앱 기본 분석기 스펙트럼에서 저음 이득 보정한 배음·울림 → 성구·울림 '참고' + 신뢰도 */
const LOW={vals:[]};
function lowRef(){if(isFem()||!window.A2||!A2.lbSummary||!S.A||!S.A.mag)return null;const L=A2.lbSummary();if(!L||!(L.f0<midiToHz(nm2m('G2'))+1))return(LOW.vals=[],null);
  const last=S.live[S.live.length-1];if(!last||last.db<(S.A.floorNow?S.A.floorNow():-58)+3)return LOW.res||null;
  const mag=S.A.mag,bh=S.A.binHz,H=mag.length,amp=f=>{const b=Math.round(f/bh),w=Math.max(1,Math.round(f*0.03/bh));let v=-300;for(let k=Math.max(1,b-w);k<=Math.min(H-1,b+w);k++)if(mag[k]>v)v=mag[k];return v;};
  const hx=[];for(let h=1;h<=14;h++){const fh=h*L.f0;if(fh>4500)break;hx.push(amp(fh));}
  const rf=A2.regFrame({voiced:true,f0:L.f0,hx,hnr:last.hnr});
  let p02=-300,p24=-300;for(let k=Math.ceil(50/bh);k<H;k++){const fr=k*bh;if(fr>=4000)break;if(fr<2000){const v=mag[k]+A2.lowCorr(fr);if(v>p02)p02=v;}else if(mag[k]>p24)p24=mag[k];}
  const ring=p24-p02;LOW.vals.push({sc:rf?rf.sc:null,ring:ring>=-60&&ring<=10?ring:null,t:performance.now()});LOW.vals=LOW.vals.filter(x=>performance.now()-x.t<2500);
  const sc=med(LOW.vals.map(x=>x.sc)),rg=med(LOW.vals.map(x=>x.ring)),corr=A2.lowCorr(L.f0),o=typeof curOpt==='function'?curOpt():{voice:voice(),vowel:'a'},RL=typeof ringLimits==='function'?ringLimits(o.voice,o.vowel):{good:-15,bad:-25};
  let lv=L.cls==='high'?2:L.cls==='mid'?1:0;if(corr>8)lv=Math.min(lv,1);if(LOW.vals.length<4)lv=0;
  LOW.res={L,sc,rg,corr,lv,RL,reg:sc==null?null:sc<-0.35?'가슴 소리':sc>0.55?'가성 쪽':'믹스 쪽',ringT:rg==null?null:rg>=RL.good?'살아 있어요':rg>=RL.bad?'조금 약해요':'약해요'};return LOW.res;}
function lowRefLine(r){if(!r)return'';const pro=isPro(),lvT=['낮음','보통','높음'][r.lv];
  return`<p class="a2-h">저음 참고 판정 <small>(보정값 · 판정은 참고만)</small></p>
   <p class="a2-say">성구: <b>${esc(r.reg||'–')}</b> · 울림: <b>${esc(r.ringT||'–')}</b>${pro&&r.rg!=null?` <small>(${r.rg.toFixed(1)} dB · 목표 ${r.RL.good} dB↑)</small>`:''}</p>
   <p class="bc-rel ${['low','mid','high'][r.lv]}">신뢰도 ${lvT} · 기본음을 +${r.corr.toFixed(0)} dB 보정해 셈했어요${r.lv===0?' — 소리를 2초 넘게 이어요':''}</p>`;}
window.BCMeas={fm:rec=>fmOf(rec),fmH,coverOf,ornAnalyze,lowRef,straight:()=>({on:strOn(),best:STR.best,ext:STR.ext})};

/* 분석 허브·발성 연습에 붙이기 */
function setH(id,html,show){const e=$(id);if(!e)return;if(show===false){if(!e.hidden)e.hidden=true;return;}if(e.hidden)e.hidden=false;if(e.__h!==html){e.__h=html;e.innerHTML=html;}}
function strCard(){return`<h3 class="a2-ch">곧은 소리 연습 <small>(논 비브라토)</small></h3><label class="bc-chk"><input type="checkbox" class="d4-strChk"${strOn()?' checked':''}><span>곧은 소리 연습 켜기<small>켜면 떨림 없음을 고칠 점으로 보지 않고 "곧게 유지 n초"를 재요 — 고음악·합창</small></span></label>`;}
function bindStr(root){root.querySelectorAll('.d4-strChk').forEach(c=>{c.checked=strOn();c.onchange=()=>{ls.set('bc_straight',c.checked);STR.best=0;document.querySelectorAll('.d4-strChk').forEach(x=>x.checked=c.checked);toast2(c.checked?'곧은 소리 연습을 켰어요':'곧은 소리 연습을 껐어요');};});}
function mount(){
  const a2F1=$('a2F1');if(a2F1&&!$('d4Cov')){const p=el('p','a2-line d4-cov');p.id='d4Cov';p.hidden=true;a2F1.after(p);const q=el('p','a2-line d4-str');q.id='d4Str';q.hidden=true;p.after(q);}
  const a2Low=$('a2Low');if(a2Low&&!$('d4Low')){const d=el('div','a2-card d4-low');d.id='d4Low';d.hidden=true;a2Low.after(d);}
  const more=$('a2More');if(more&&!$('d4OrnC')){const s=el('div','a2-card d4-strc');s.id='d4StrC';s.innerHTML=strCard();more.appendChild(s);bindStr(s);const o=el('div','a2-card d4-ornc');o.id='d4OrnC';more.appendChild(o);ornUI();}
  const vz=$('a2Vz');if(vz&&!$('d4VzCov')){const p=el('p','a2-line d4-cov');p.id='d4VzCov';p.hidden=true;vz.after(p);const q=el('p','a2-line d4-str');q.id='d4VzStr';q.hidden=true;p.after(q);}
  micMount();}
mount();
setInterval(()=>{mount();const v=app.dataset.v,on=!!S.stream;
  try{if(on&&strOn())strTick();
    if(v==='pro'){const win=liveWin(0.7);setH('d4Cov',coverLine(coverOf(win)),on&&!!coverOf(win));setH('d4Str',strLine(),on&&strOn());const r=on?lowRef():null;setH('d4Low',lowRefLine(r),!!r&&!!$('a2Low')&&!$('a2Low').hidden);}
    else if(v==='stage'){const win=liveWin(0.7),c0=on?coverOf(win):null,tn=performance.now();if(c0&&c0.st){LOG.vc=c0;LOG.vct=tn;}const c=c0&&c0.st?c0:(on&&LOG.vc&&tn-LOG.vct<1500?LOG.vc:null);setH('d4VzCov',coverLine(c),!!c&&!!c.st);setH('d4VzStr',strLine(),on&&strOn());}}catch(e){console.warn('d4',e);}},250);

/* =========================================================
   G. 입력 장치(외부 마이크) 고르기 — 나 › 음역·마이크
   ========================================================= */
const MIC={list:[]};
const micDev=()=>ls.get('bc_mic_dev','')||'';
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&!navigator.mediaDevices.__d4){const md=navigator.mediaDevices,g0=md.getUserMedia.bind(md);
  md.getUserMedia=async function(c){const id=micDev();if(!id||!c||!c.audio||c.video)return g0(c);
    const a=typeof c.audio==='object'?{...c.audio,deviceId:{exact:id}}:{deviceId:{exact:id}};
    try{return await g0({...c,audio:a});}catch(e){if(e&&/Overconstrained|NotFound|NotReadable/.test(e.name||'')){ls.set('bc_mic_dev','');toast2('고른 마이크를 찾지 못해 기본 마이크로 켰어요','warn',4000);setTimeout(micUI,50);return g0(c);}throw e;}};
  md.__d4=1;}
async function micList(){try{const L=await navigator.mediaDevices.enumerateDevices();MIC.list=L.filter(d=>d.kind==='audioinput');}catch(e){MIC.list=[];}return MIC.list;}
function micMount(){const cal=$('calMic');if(!cal||$('d4Mic'))return;const st=cal.closest('.steps')||cal.parentElement;if(!st)return;
  const d=el('div','d4-mic');d.id='d4Mic';st.before(d);micUI();
  cal.addEventListener('click',()=>{ls.set('bc_mic_caldev',micDev()||'default');},true);
  try{navigator.mediaDevices.addEventListener('devicechange',()=>micUI());}catch(e){}}
async function micUI(){const d=$('d4Mic');if(!d)return;const L=await micList(),cur=micDev(),cal=ls.get('bc_mic_caldev',null);
  const opts=[['','기본 마이크 (휴대폰·노트북 내장)']].concat(L.filter(x=>x.deviceId&&x.deviceId!=='default'&&x.deviceId!=='communications').map((x,i)=>[x.deviceId,x.label||`마이크 ${i+1}`]));
  const ext=!!cur,calOk=ext&&cal===cur,noLab=L.length&&L.every(x=>!x.label);
  d.innerHTML=`<label class="d4-l" for="d4MicSel">입력 장치 <small>(외부 마이크·오디오 인터페이스)</small></label>
   <select id="d4MicSel" class="d4-in">${opts.map(([v,t])=>`<option value="${esc(v)}"${v===cur?' selected':''}>${esc(t)}</option>`).join('')}</select>
   ${noLab?'<p class="bc-small">마이크를 한 번 켜면 장치 이름이 보여요</p>':''}
   ${ext?`<p class="d4-ext ${calOk?'ok':''}" role="status"><b>${calOk?'외부 마이크 사용 중 · 이 마이크로 보정했어요':'외부 마이크 사용 중 — 보정 다시 하기'}</b>${calOk?'':'<button type="button" class="bc-tl" id="d4ReCal">보정하러 가기</button>'}<small>외부 마이크는 내장 마이크보다 저음·울림을 덜 깎아요. 아래 '마이크 버릇'을 이 마이크로 다시 맞추면 성구·F1·전환 음이 더 믿을 만해져요.</small></p>`:''}`;
  $('d4MicSel').onchange=async e=>{ls.set('bc_mic_dev',e.target.value);micUI();
    if(S.stream&&typeof stopMic==='function'&&typeof startMic==='function'){try{stopMic();await new Promise(r=>setTimeout(r,250));await startMic();toast2('마이크를 바꿔 다시 켰어요','good',2500);}catch(err){}}
    else toast2(e.target.value?'다음에 마이크를 켤 때 이 장치를 써요':'기본 마이크로 돌아갔어요','info',2600);};
  const rc=$('d4ReCal');if(rc)rc.onclick=()=>{const b=$('calMic');if(b){b.scrollIntoView({block:'center',behavior:'smooth'});b.focus();b.classList.add('d4-flash');setTimeout(()=>b.classList.remove('d4-flash'),1800);}};}
/* 곧은 소리 켜기는 '나 › 음역·마이크'(설정)에도 */
function strSetMount(){const t=$('t-setup');if(!t||$('d4StrSet')||!$('calMic'))return;const st=$('calMic').closest('.steps')||$('calMic').parentElement,card=$('calMic').closest('details')||$('calMic').closest('.card')||st;if(!card)return;
  const c=el('div','d4-strset');c.id='d4StrSet';c.innerHTML=`<div class="eyebrow">연습 방식</div>${strCard().replace('a2-ch','d4-h')}`;card.after(c);bindStr(c);}
strSetMount();setTimeout(strSetMount,1500);
})();
