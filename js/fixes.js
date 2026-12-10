/* bc-final: fixes.js — 새로 더한 코드 (W4: 첫 실행 차례 · 알림 자리 · 녹음 모두 백업 · 모드 나누기)
   기존 기능은 지우지 않는다. 남의 함수는 감싸기만 한다. */
"use strict";
(function(){
const app=document.getElementById('app');if(!app)return;
const $$=id=>document.getElementById(id);
const BC=window.BC||(window.BC={});
const mode=()=>{try{return JSON.parse(localStorage.getItem('bc_mode'))||null;}catch(e){return localStorage.getItem('bc_mode');}};
const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* =========================================================
   [흠 1] 첫 실행: 창은 한 번에 하나만.
   차례: 모드 고르기(#bcMode) → 시작 안내(#f3Start: 가로·홈 화면) → 목소리 종류 → 마이크 → 첫 소리
   시작 안내가 다른 창(모드 고르기·확인 판)과 겹쳐 뜨려 하면 접어 두었다가, 그 창이 닫히면 띄운다.
   ========================================================= */
(function(){const st=$$('f3Start');if(!st)return;
  const others=()=>['bcMode','f3Ask'].map($$).filter(e=>e&&!e.hidden);
  let pend=false;
  const check=()=>{if(!st.hidden&&others().length){st.hidden=true;pend=true;}
    else if(pend&&st.hidden&&!others().length){pend=false;st.hidden=false;setTimeout(()=>{const b=$$('f3StOk');if(b&&!st.hidden)b.focus();},50);}};
  const mo=new MutationObserver(check);
  [st,$$('bcMode'),$$('f3Ask')].filter(Boolean).forEach(e=>mo.observe(e,{attributes:true,attributeFilter:['hidden']}));
  check();
  BC.firstRunPending=()=>pend;})();

/* =========================================================
   [흠 2] 알림(토스트)이 분석 허브의 수치 칸을 가리지 않게
   - 분석 화면에서는 알림을 위쪽(몸 그림 자리)으로 옮긴다(CSS: final2.css W4 묶음).
   - 분석 화면에서는 2.2초 뒤 저절로 사라지고, 어느 화면이든 알림을 누르면 바로 닫힌다.
   ========================================================= */
(function(){const box=$$('toasts');if(!box)return;
  const kill=t=>{if(t._w4k)return;t._w4k=1;t.style.transition='opacity .2s';t.style.opacity='0';setTimeout(()=>t.remove(),220);};
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(t=>{if(!(t instanceof HTMLElement)||!t.classList.contains('toast'))return;
    t.title='누르면 닫혀요';t.addEventListener('click',()=>kill(t));
    if(app.dataset.v==='pro')setTimeout(()=>kill(t),2200);}))).observe(box,{childList:true});
  /* 분석 화면으로 들어오면 이미 떠 있던 알림도 곧 닫는다 */
  new MutationObserver(()=>{if(app.dataset.v==='pro')box.querySelectorAll('.toast').forEach(t=>setTimeout(()=>kill(t),1200));}).observe(app,{attributes:true,attributeFilter:['data-v']});})();

/* =========================================================
   [일부 10] 녹음 모두 백업 · 백업 불러오기
   한 파일(zip, 압축 없이 담기)에: manifest.json(녹음 목록·설정·12주 진도) + recs/<번호>.<확장자>
   불러오기: zip을 읽어 IndexedDB 'bc_rec'에 되살린다(같은 녹음은 건너뜀). 설정·진도는 고른 때만 덮어쓴다.
   ========================================================= */
const CRC=(()=>{const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0;}
  return u8=>{let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=T[(c^u8[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};})();
function dosTime(d){return [((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF];}
/* files: [{name, data:Uint8Array}] → Blob(zip, 저장 방식) */
function zipMake(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const [tm,dt]=dosTime(new Date());
  for(const f of files){const nm=enc.encode(f.name),crc=CRC(f.data),n=f.data.length;
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);
    h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,n,true);h.setUint32(22,n,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
    parts.push(h.buffer,nm,f.data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);
    c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);c.setUint32(20,n,true);c.setUint32(24,n,true);c.setUint16(28,nm.length,true);
    c.setUint16(30,0,true);c.setUint16(32,0,true);c.setUint16(34,0,true);c.setUint16(36,0,true);c.setUint32(38,0,true);c.setUint32(42,off,true);
    cd.push(c.buffer,nm);off+=30+nm.length+n;}
  const cdLen=cd.reduce((s,p)=>s+(p.byteLength),0);
  const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdLen,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cd,e.buffer],{type:'application/zip'});}
/* zip(저장 방식만) → {name: Uint8Array} */
async function zipRead(blob){const buf=new Uint8Array(await blob.arrayBuffer()),v=new DataView(buf.buffer),dec=new TextDecoder();
  let e=-1;for(let i=buf.length-22;i>=Math.max(0,buf.length-22-65535);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break;}
  if(e<0)throw new Error('zip 아님');
  const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out={};
  for(let k=0;k<n;k++){if(v.getUint32(p,true)!==0x02014b50)throw new Error('목록 깨짐');
    const meth=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true);
    const name=dec.decode(buf.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
    if(meth!==0)throw new Error('압축된 파일');
    const ds=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true);out[name]=buf.subarray(ds,ds+size);}
  return out;}
const extOf=t=>/mp4|aac|m4a/.test(t||'')?'m4a':/ogg/.test(t||'')?'ogg':/wav/.test(t||'')?'wav':'webm';
const LS_SKIP=/^(f3_start)$/; /* 이번 세션 표시용은 빼고 모두 */
function lsAll(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!LS_SKIP.test(k))o[k]=localStorage.getItem(k);}}catch(e){}return o;}
async function backupMake(){const DB=BC.DB;const L=DB?await DB.all():[];L.sort((a,b)=>a.ts-b.ts);const files=[],recs=[];
  for(let i=0;i<L.length;i++){const r=L[i];if(!r.blob)continue;const name=`recs/${String(i+1).padStart(3,'0')}.${extOf(r.type)}`;
    files.push({name,data:new Uint8Array(await r.blob.arrayBuffer())});
    const m={file:name};['ts','dur','type','where','voice','lo','hi','clip'].forEach(k=>{if(r[k]!==undefined)m[k]=r[k];});recs.push(m);}
  const man={app:'belcanto-coach',kind:'backup',v:1,made:Date.now(),recs,ls:lsAll()};
  files.unshift({name:'manifest.json',data:new TextEncoder().encode(JSON.stringify(man))});
  return {blob:zipMake(files),n:recs.length};}
async function backupPeek(file){const Z=await zipRead(file);if(!Z['manifest.json'])throw new Error('벨칸토 백업이 아니에요');
  const man=JSON.parse(new TextDecoder().decode(Z['manifest.json']));if(man.app!=='belcanto-coach')throw new Error('벨칸토 백업이 아니에요');return {Z,man};}
async function backupRestore(file,opt){opt=opt||{};const {Z,man}=await backupPeek(file);const DB=BC.DB;let have=[];try{have=await DB.all();}catch(e){}
  const same=m=>have.some(r=>r.ts===m.ts&&Math.abs((r.dur||0)-(m.dur||0))<0.05);let add=0,skip=0;
  for(const m of man.recs||[]){const d=Z[m.file];if(!d){skip++;continue;}if(same(m)){skip++;continue;}
    const o=Object.assign({},m);delete o.file;o.blob=new Blob([d],{type:m.type||'audio/webm'});await DB.put(o);add++;}
  let ls=0;if(opt.ls&&man.ls){for(const [k,v] of Object.entries(man.ls)){try{localStorage.setItem(k,v);ls++;}catch(e){}}}
  return {add,skip,ls,total:(man.recs||[]).length};}
BC.Backup={make:backupMake,restore:backupRestore,peek:backupPeek,zipMake,zipRead};

function dl(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
function bkMount(){const page=document.querySelector('#bc-recs .f3-page');if(!page)return;let box=$$('w4Bk');
  if(!box){box=mk('details','f3-fold w4-bk');box.id='w4Bk';
    box.innerHTML=`<summary><b>모두 백업 · 불러오기</b></summary><div class="f3-fold-b">
      <p class="bc-small">녹음 전체와 12주 진도·설정을 파일 하나(.zip)로 받아 둬요. 휴대폰을 바꿀 때 그 파일을 불러오면 되살아나요.</p>
      <div class="bc-recact"><button type="button" class="bc-tl" id="w4BkAll">모두 백업</button><button type="button" class="bc-tl" id="w4BkLoad">백업 불러오기</button></div>
      <input type="file" id="w4BkFile" accept=".zip,application/zip" hidden>
      <div id="w4BkAsk" hidden></div><p class="bc-small" id="w4BkMsg" role="status" aria-live="polite"></p></div>`;
    const list=$$('bcRecList');page.insertBefore(box,list||null);
    const msg=t=>{$$('w4BkMsg').textContent=t;};
    $$('w4BkAll').onclick=async()=>{const b=$$('w4BkAll');b.disabled=true;msg('파일을 만들고 있어요…');
      try{const {blob,n}=await backupMake();const d=new Date(),p=x=>String(x).padStart(2,'0');
        dl(blob,`벨칸토_백업_${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.zip`);
        msg(`녹음 ${n}개와 설정을 파일 하나로 받았어요 (${(blob.size/1048576).toFixed(1)}MB).`);BC.lastBackup=blob;}
      catch(e){msg('백업을 만들지 못했어요. 녹음이 너무 크면 하나씩 "파일로 받기"를 써 주세요.');}
      b.disabled=false;};
    $$('w4BkLoad').onclick=()=>$$('w4BkFile').click();
    $$('w4BkFile').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)bkAsk(f);};}
}
async function bkAsk(file){const ask=$$('w4BkAsk'),msg=t=>{$$('w4BkMsg').textContent=t;};
  let man;try{({man}=await backupPeek(file));}catch(e){msg(String(e.message||'이 파일은 읽을 수 없어요'));ask.hidden=true;return;}
  const n=(man.recs||[]).length,when=new Date(man.made).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'});
  ask.hidden=false;ask.className='w4-bk-ask';
  ask.innerHTML=`<p><b>${esc(when)} 백업 · 녹음 ${n}개</b></p>
    <label class="bc-chk"><input type="checkbox" id="w4BkLs"><span>12주 진도·설정도 되돌리기<small>지금 진도와 설정을 이 파일 것으로 바꿔요</small></span></label>
    <div class="bc-recact"><button type="button" class="bc-tl" id="w4BkGo">되살리기</button><button type="button" class="bc-tl" id="w4BkNo">그만두기</button></div>`;
  $$('w4BkNo').onclick=()=>{ask.hidden=true;ask.innerHTML='';};
  $$('w4BkGo').onclick=async()=>{const ls=$$('w4BkLs').checked;$$('w4BkGo').disabled=true;msg('되살리는 중…');
    try{const r=await backupRestore(file,{ls});ask.hidden=true;ask.innerHTML='';
      msg(`녹음 ${r.add}개를 되살렸어요${r.skip?` (이미 있던 ${r.skip}개는 건너뜀)`:''}${ls?' · 설정도 되돌렸어요. 다시 열면 모두 반영돼요':''}.`);
      go('recs');}catch(e){msg('되살리지 못했어요: '+(e.message||''));$$('w4BkGo').disabled=false;}};
  BC.bkFile=file;}
BC.bkAsk=bkAsk;

/* =========================================================
   [끝 기준 2] 초보자/전문가 나누기 마무리
   (가) 전문가: 연습 화면마다 위에 '수치 줄'(음·cent · H1−H2 · 울림 · HNR) + '분석 ›' 바로가기
   (나) 전문가: '한 음 자세히' 결과의 '잰 값 자세히'를 펼쳐 둔다. 초보자: 곡선 이름표를 쉬운 말로
   (다) 전문가 모드에서 12주·레슨·기록의 '오늘 레슨' 단추가 분석으로 새지 않게
   (라) 모드를 바꾸면 지금 화면에 바로 반영(나 화면 아래 단추 이름 등)
   ========================================================= */
const NUMV=['sing','stage','studio','song','mirror','routine'];
const numBar=mk('p','w4-num');numBar.id='w4Num';numBar.hidden=true;numBar.setAttribute('aria-live','off');
numBar.innerHTML='<span id="w4NumT">–</span><button type="button" id="w4NumGo" aria-label="분석 화면으로">분석 ›</button>';
(function(){const main=document.querySelector('.f3-main');if(!main)return;const clip=$$('bcClip');if(clip&&clip.parentElement===main)clip.after(numBar);else main.prepend(numBar);})();
$$('w4NumGo').onclick=()=>go('pro');
const med=a=>{const b=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y),n=b.length;return n?(n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2):null;};
const nk=m=>(typeof noteKo==='function'?noteKo(Math.round(m)):(typeof noteName==='function'?noteName(Math.round(m)):Math.round(m)));
function numTick(){const on=mode()==='pro'&&NUMV.includes(app.dataset.v)&&!!(typeof S!=='undefined'&&S.stream);
  if(numBar.hidden===on)numBar.hidden=!on;if(!on)return;
  const now=performance.now()/1000-(S.tOff||0),rec=(S.live||[]).filter(f=>now-f.t<0.5&&f.voiced&&f.f0);
  const T=$$('w4NumT');if(!rec.length){T.innerHTML='<i>소리를 내면 수치가 나와요</i>';return;}
  const f0=med(rec.map(f=>f.f0)),mid=typeof hzToMidi==='function'?hzToMidi(f0):null,c=mid!=null?Math.round((mid-Math.round(mid))*100):null;
  const h=med(rec.map(f=>f.h1h2)),r=med(rec.map(f=>f.ring)),hn=med(rec.map(f=>f.hnr));
  const p=(lab,v,u)=>`<i>${lab}</i> ${v}${u?`<i>${u}</i>`:''}`;
  T.innerHTML=[mid!=null?`<b>${esc(nk(mid))}</b> ${c>0?'+':''}${c}<i>¢</i>`:'',h!=null?p('H1−H2',h.toFixed(1),'dB'):'',r!=null?p('울림',r.toFixed(1),'dB'):'',hn!=null?p('HNR',hn.toFixed(0),'dB'):''].filter(Boolean).join(' · ');}
setInterval(numTick,250);

/* (나) 한 음 자세히 결과 */
if(typeof showFeedback==='function'){const fbW=showFeedback;showFeedback=window.showFeedback=function(){const r=fbW.apply(this,arguments);try{fbMode();}catch(e){}return r;};}
function fbMode(){const pro=mode()==='pro';const m=$$('metrics'),d=m&&m.closest('details');if(d&&pro&&m.innerHTML.trim())d.open=true;
  const x=$$('bcTake');if(!x)return;const h=x.querySelector('.bc-take-h'),lg=x.querySelector('.bc-leg');
  if(h)h.textContent=pro?'크기와 음정 — 메사 디 보체 곡선':'소리 크기와 음 높이 그림';
  if(lg)lg.innerHTML=pro?'<i class="db"></i>크기(dB) <i class="ct"></i>음정(목표에서 cent)':'<i class="db"></i>굵은 선: 소리 크기 — 산처럼 부드러우면 좋아요 <i class="ct"></i>가는 선: 음 높이 — 가운데 줄에 붙을수록 좋아요';}

/* (다) 전문가 모드: 12주·레슨·기록 화면에서 누르는 '오늘(레슨)'은 분석이 아니라 오늘 레슨으로 */
const FROM_TODAY=['weeks','lesson','hist'];

/* (라) 모드가 바뀌면 바로 반영 */
let lastMode=mode();
new MutationObserver(()=>{const m=mode();if(m===lastMode)return;lastMode=m;modeSync();}).observe(app,{attributes:true,attributeFilter:['data-mode']});
function modeSync(){const pro=mode()==='pro';numTick();
  if(app.dataset.v==='me'){const a=$$('dkA');if(a&&/분석 열기|오늘 연습 이어가기/.test(a.textContent))a.textContent=pro?'분석 열기':'오늘 연습 이어가기';}
  if(app.dataset.v==='studio'&&!$$('fbCard').hidden)fbMode();
  try{document.dispatchEvent(new CustomEvent('bc:mode',{detail:{mode:mode()}}));}catch(e){}}

/* =========================================================
   화면 이동 감싸기 (W4가 붙이는 것만)
   ========================================================= */
const goW=window.go;
window.go=go=function(v){if(v==='today'&&mode()==='pro'&&(FROM_TODAY.includes(app.dataset.v)||app.dataset.flow==='run'))BC.allowToday=true; /* 레슨 중 연습 화면의 '그만하기'도 오늘로 */
  goW.apply(this,arguments);try{afterW4(app.dataset.v);}catch(e){console.warn('W4 after',e);}};
function afterW4(v){if(v==='recs')bkMount();numTick();}
if(app.dataset.v==='recs')bkMount();
})();
