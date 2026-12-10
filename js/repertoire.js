/* bc-final: repertoire.js — 레퍼토리 화면 (#repRoot, go('rep')) (D3)
   - 자료는 repdata.js(window.BC_REPDATA). 여기서는 고르기·내 음역 맞춤·자세히·찜·내 목록·제자에게 보내기만 한다.
   - 내 성부: 앱 설정 #voice(PartCfg.voice) + 세부 성부(PartCfg.sub, parts.js SUBTYPES)로 처음 거른다. 화면 안에서 바꿔도 앱 설정은 바꾸지 않는다.
   - 내 음역: 음역 재기(tools.js) 결과 localStorage 'bc_range' {low,high}(MIDI). 없으면 성부 기본 음역(PartCfg.range)으로 보고 그렇다고 적는다.
   - 초보자(bc_mode=easy): 입문 곡부터. 전문가: 전체를 내 음역에 맞는 순서로.
   - 저장: 'bc_rep_fav'(찜한 곡 id 목록).
   - 밖으로: window.BCRep = { list, open(filter) }  filter 예: {voice:'tenor', sub:'lyric', genre:'op', lang:'it', level:'입문', pd:true, q:'Mozart', id:'...', tab:'mine'} */
"use strict";
(function(){
const D=window.BC_REPDATA;if(!D)return;
const LIST=D.list;
const byId={};LIST.forEach(s=>byId[s.id]=s);
const app=document.getElementById('app');
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
let sayT=0,sayM='';const say=(m,t,ms)=>{const n=Date.now();if(m===sayM&&n-sayT<2500)return;sayT=n;sayM=m;try{if(typeof toast==='function')toast(m,t||'info',ms||2600);}catch(e){}};
const mode=()=>{let m=null;try{m=localStorage.getItem('bc_mode');}catch(e){}if(m)m=m.replace(/"/g,'');return m==='pro'?'pro':'easy';};
const fold=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

/* 앱 성부(6) → 자료 묶음(5) */
const VOICES=[['soprano','소프라노'],['mezzo','메조'],['alto','알토'],['tenor','테너'],['baritone','바리톤'],['bass','베이스']];
const GROUP={soprano:'soprano',mezzo:'mezzo',alto:'mezzo',tenor:'tenor',baritone:'baritone',bass:'bass'};
/* 앱 세부 성부(parts.js SUBTYPES의 k) → 자료 세부 성부 */
const SUBMAP={soprano:{coloratura:'coloratura',lyric:'lyric',spinto:'spinto'},mezzo:{mezzo:'mezzo',contralto:'contralto'},alto:{alto:'alto',contralto:'contralto'},
  tenor:{lyric:'lyric',spinto:'spinto'},baritone:{bassbar:'bassbar'},bass:{}};
const LV=['입문','중급','고급','전문'];
const FAVK='bc_rep_fav';
const R={built:false,voice:null,sub:'',genre:'',lang:'',lvl:'',pd:false,fitOnly:false,q:'',tab:'find',shown:30,detail:null,touched:false};

function appVoice(){try{return window.PartCfg?PartCfg.voice():(document.getElementById('voice')||{}).value||'tenor';}catch(e){return 'tenor';}}
function syncVoice(){const v=appVoice();R.voice=GROUP[v]?v:'tenor';let s='';try{const st=window.PartCfg&&PartCfg.sub(v);if(st)s=(SUBMAP[v]||{})[st.k]||'';}catch(e){}R.sub=s;}
function favs(){const a=ls.get(FAVK,[]);return Array.isArray(a)?a.filter(id=>byId[id]):[];}
function isFav(id){return favs().includes(id);}
function togFav(id){const a=favs(),i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);ls.set(FAVK,a);return i<0;}

/* ---------- 음 이름 ---------- */
function nn(m){if(m==null)return '';m=Math.round(m);try{if(mode()==='easy'&&typeof noteK==='function')return noteK(m)+'('+noteName(m)+')';if(typeof noteName==='function')return noteName(m);}catch(e){}
  return ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][m%12]+(Math.floor(m/12)-1);}
function rangeTxt(r){if(!r)return '';const[a,b]=r;return a!=null&&b!=null?`${nn(a)}–${nn(b)}`:b!=null?`가장 높은 음 ${nn(b)}`:`가장 낮은 음 ${nn(a)}`;}

/* ---------- 내 음역 ---------- */
function myRange(){const g=ls.get('bc_range',{})||{};
  if(g.low!=null&&g.high!=null&&g.high>g.low)return{lo:Math.round(g.low),hi:Math.round(g.high),measured:true};
  let r=null;try{const v=R.voice||appVoice();r=window.PartCfg?PartCfg.range(v):null;}catch(e){}
  if(!r)r={lo:48,hi:72};
  /* 재지 않았으면 한쪽만 잰 값이라도 쓴다 */
  return{lo:Math.round(g.low!=null?g.low:r.lo),hi:Math.round(g.high!=null?g.high:r.hi),measured:false,part:g.low!=null||g.high!=null};}
/* 곡 음역과 내 음역 비교: k = ok | down | up | far | none, n = 반음 수 */
function fit(s,M){M=M||myRange();if(!s.range)return{k:'none',t:''};const[lo,hi]=s.range;
  const d=hi!=null?Math.max(0,hi-M.hi):0,u=lo!=null?Math.max(0,M.lo-lo):0;
  if(!d&&!u)return{k:'ok',t:lo==null?'높은 음 맞음':hi==null?'낮은 음 맞음':'맞음',r:lo==null||hi==null?0.5:0};
  if(d&&!u){if(lo!=null&&lo-d<M.lo)return{k:'far',t:'음역이 넓어요',r:9};return d<=4?{k:'down',n:d,t:`반음 ${d}개 내리면 맞음`,r:1+d/10}:{k:'far',n:d,t:`반음 ${d}개 높아요`,r:5};}
  if(u&&!d){if(hi!=null&&hi+u>M.hi)return{k:'far',t:'음역이 넓어요',r:9};return u<=4?{k:'up',n:u,t:`반음 ${u}개 올리면 맞음`,r:1+u/10}:{k:'far',n:u,t:`반음 ${u}개 낮아요`,r:5};}
  return{k:'far',t:'음역이 넓어요',r:9};}

/* ---------- 거르기 ---------- */
function voiceOk(s){const g=GROUP[R.voice]||'tenor';
  return s.voice.some(x=>{if(x==='all')return true;const[a,b]=x.split(':');
    if(a===g)return !R.sub||b===R.sub||(R.sub==='alto'&&b==='contralto')||(R.sub==='contralto'&&b==='alto');
    if(g==='bass'&&a==='baritone'&&b==='bassbar')return !R.sub;
    return false;});}
function specific(s){const g=GROUP[R.voice];return s.voice.some(x=>x.split(':')[0]===g);}
function match(s,M){if(!voiceOk(s))return false;if(R.genre&&s.genre!==R.genre)return false;
  if(R.lang&&(R.lang==='it'?!(s.lang==='it'||s.lang==='nap'):s.lang!==R.lang))return false;
  if(R.lvl&&s.level!==R.lvl)return false;if(R.pd&&!s.pd)return false;
  if(R.fitOnly){const f=fit(s,M);if(f.k!=='ok'&&f.k!=='down'&&f.k!=='up')return false;}
  if(R.q){const q=fold(R.q).trim();if(q&&!q.split(/\s+/).every(w=>fold([s.title,s.work,s.composer,s.composerKo,s.note,D.genres[s.genre],D.langs[s.lang]].join(' ')).includes(w)))return false;}
  return true;}
function sorted(arr,M){const easy=mode()==='easy';
  return arr.map(s=>({s,f:fit(s,M)})).sort((a,b)=>{
    if(easy&&a.s.lv!==b.s.lv)return a.s.lv-b.s.lv;
    const fa=a.f.r==null?3:a.f.r,fb=b.f.r==null?3:b.f.r;if(fa!==fb)return fa-fb;
    const sa=specific(a.s)?0:1,sb=specific(b.s)?0:1;if(sa!==sb)return sa-sb;
    if(!easy&&a.s.lv!==b.s.lv)return a.s.lv-b.s.lv;
    return a.s.composer.localeCompare(b.s.composer);});}

/* ---------- 그리기 ---------- */
let root=null;
function shortWork(s){return (s.work||'').split(' — ')[0].replace(/\s*\([^)]*\)/g,'').trim();}
function workLine(s){const w=shortWork(s);return esc(s.composerKo)+(w?' · '+esc(w):'');}
function fitTag(f){return f.k==='none'?'':`<i class="rp-fit ${f.k}">${esc(f.t)}</i>`;}
function card(s,f){const fv=isFav(s.id);
  return `<li class="rp-item"><button type="button" class="rp-card" data-id="${esc(s.id)}"><b lang="${esc(s.lang||'')}">${esc(s.title)}</b><small>${workLine(s)}</small>
    <span class="rp-tags">${fitTag(f)}<i>${esc(s.level)}</i><i>${esc(D.langs[s.lang]||'모음·연습곡')}</i></span></button>
    <button type="button" class="rp-fav" data-fav="${esc(s.id)}" aria-pressed="${fv}" aria-label="${esc(s.title)} 찜하기">${fv?'찜함':'찜'}</button></li>`;}

function build(){root=document.getElementById('repRoot');if(!root)return false;if(R.built)return true;R.built=true;
  if(!R.voice)syncVoice();
  root.innerHTML=`<div class="rp" id="rpMain">
    <h2 class="f3-big sm rp-h">레퍼토리</h2>
    <div class="rp-side">
    <div class="rp-hero" id="rpHero" aria-live="polite"></div>
    <div class="bc-seg rp-tab" role="radiogroup" aria-label="보기"><button type="button" role="radio" data-tab="find">곡 찾기</button><button type="button" role="radio" data-tab="mine">내 목록</button></div>
    <div id="rpCtl" class="rp-ctl">
      <div class="rp-voices" role="radiogroup" aria-label="성부">${VOICES.map(([k,n])=>`<button type="button" role="radio" data-voice="${k}">${n}</button>`).join('')}</div>
      <label class="rp-search"><span class="rp-vh">곡·작곡가 찾기</span><input type="search" id="rpQ" placeholder="곡·작곡가 찾기" autocomplete="off"></label>
      <details class="rp-more" id="rpMore"><summary>거르기 <small id="rpMoreS">세부 성부·장르·언어·수준</small></summary>
        <p class="rp-lab">세부 성부</p>
        <div class="rp-subs" id="rpSubs" role="radiogroup" aria-label="세부 성부"></div>
        <div class="rp-sels">
          <label><span>장르</span><select id="rpGenre"><option value="">모든 장르</option>${Object.entries(D.genres).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>
          <label><span>언어</span><select id="rpLang"><option value="">모든 언어</option>${['ko','it','de','fr','en','la','ru','es','cs'].map(k=>`<option value="${k}">${D.langs[k]}</option>`).join('')}</select></label>
          <label><span>수준</span><select id="rpLvl"><option value="">모든 수준</option>${LV.map(k=>`<option value="${k}">${k}</option>`).join('')}</select></label>
        </div>
        <label class="rp-chk"><input type="checkbox" id="rpPd"> 저작권 끝난 곡만 <small>(무료 악보 찾기 쉬움)</small></label>
        <label class="rp-chk"><input type="checkbox" id="rpFitOnly"> 내 음역에 맞는 곡만 <small>(조옮김 포함)</small></label>
      </details>
    </div>
    </div>
    <div class="rp-body">
    <div id="rpFind">
      <p class="rp-count" id="rpCount" aria-live="polite"></p>
      <ul class="rp-list" id="rpList"></ul>
      <button type="button" class="rp-morebtn" id="rpMoreBtn" hidden>더 보기</button>
    </div>
    <div id="rpMine" hidden></div>
    </div>
  </div>
  <div class="rp-detail" id="rpDetail" hidden></div>
  <div class="rp-share" id="rpShare" hidden role="dialog" aria-modal="true" aria-labelledby="rpShareT"><div class="rp-share-in"><b id="rpShareT">제자에게 보낼 글</b><small>아래 글을 길게 눌러 복사한 뒤 카톡·문자에 붙여 넣으세요.</small><textarea id="rpShareTx" rows="9" readonly></textarea><button type="button" class="rp-tb" id="rpShareX">닫기</button></div></div>`;
  const $=id=>document.getElementById(id);
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{R.tab=b.dataset.tab;closeDetail(true);draw();});
  root.querySelectorAll('[data-voice]').forEach(b=>b.onclick=()=>{R.voice=b.dataset.voice;R.sub='';R.touched=true;R.shown=30;draw();});
  $('rpQ').oninput=e=>{R.q=e.target.value;R.shown=30;drawList();};
  $('rpGenre').onchange=e=>{R.genre=e.target.value;R.shown=30;drawList();};
  $('rpLang').onchange=e=>{R.lang=e.target.value;R.shown=30;drawList();};
  $('rpLvl').onchange=e=>{R.lvl=e.target.value;R.shown=30;drawList();};
  $('rpPd').onchange=e=>{R.pd=e.target.checked;R.shown=30;drawList();};
  $('rpFitOnly').onchange=e=>{R.fitOnly=e.target.checked;R.shown=30;drawList();};
  $('rpMoreBtn').onclick=()=>{R.shown+=30;drawList();};
  $('rpShareX').onclick=()=>{$('rpShare').hidden=true;};
  root.addEventListener('click',e=>{const f=e.target.closest('[data-fav]');if(f){const on=togFav(f.dataset.fav);say(on?'찜했어요. "내 목록"에 모여요':'찜을 풀었어요','good',2000);
      if(R.tab==='mine')drawMine();else{f.setAttribute('aria-pressed',String(on));f.textContent=on?'찜함':'찜';}drawHero();return;}
    const c=e.target.closest('[data-id]');if(c)openDetail(c.dataset.id);});
  return true;}

function drawHero(){const M=myRange(),h=document.getElementById('rpHero');if(!h)return;
  let ok=0,tr=0;LIST.forEach(s=>{if(!voiceOk(s))return;const k=fit(s,M).k;if(k==='ok')ok++;else if(k==='down'||k==='up')tr++;});
  h.innerHTML=`<p class="rp-hero-t">내 음역 <b>${esc(nn(M.lo))}–${esc(nn(M.hi))}</b> · 맞는 곡 <b>${ok}</b> · 조옮김하면 <b>${tr}</b></p>
    <p class="rp-hero-s">${M.measured?'음역 재기 결과로 골랐어요.':'아직 안 재서 성부 기본 음역으로 봤어요.'} <button type="button" class="rp-tl" id="rpMeasure">${M.measured?'다시 재기':'내 음역 재기'}</button></p>`;
  document.getElementById('rpMeasure').onclick=()=>{try{go('setup');}catch(e){}};}

function draw(){if(!build())return;const $=id=>document.getElementById(id);
  root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.tab===R.tab)));
  $('rpFind').hidden=R.tab!=='find';$('rpCtl').hidden=R.tab!=='find';$('rpMine').hidden=R.tab!=='mine';
  root.querySelectorAll('[data-voice]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.voice===R.voice)));
  {const vb=root.querySelector('[data-voice][aria-checked="true"]'),row=vb&&vb.parentElement;if(row&&row.clientWidth){const d=vb.getBoundingClientRect().left-row.getBoundingClientRect().left,w=vb.offsetWidth;if(d<0||d+w>row.clientWidth)row.scrollLeft+=d-(row.clientWidth-w)/2;}}
  const subs=D.subs[GROUP[R.voice]]||[];
  $('rpSubs').innerHTML=`<button type="button" role="radio" data-sub="" aria-checked="${!R.sub}">모두</button>`+subs.map(([k,n])=>`<button type="button" role="radio" data-sub="${k}" aria-checked="${R.sub===k}">${n}</button>`).join('');
  $('rpSubs').querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{R.sub=b.dataset.sub;R.touched=true;R.shown=30;draw();});
  $('rpQ').value=R.q;$('rpGenre').value=R.genre;$('rpLang').value=R.lang;$('rpLvl').value=R.lvl;$('rpPd').checked=R.pd;$('rpFitOnly').checked=R.fitOnly;
  drawHero();if(R.tab==='mine')drawMine();else drawList();}

function drawList(){const $=id=>document.getElementById(id),M=myRange();
  const arr=sorted(LIST.filter(s=>match(s,M)),M),n=arr.length,show=arr.slice(0,R.shown);
  const on=[R.genre&&D.genres[R.genre],R.lang&&D.langs[R.lang],R.lvl,R.pd&&'저작권 끝남',R.fitOnly&&'내 음역'].filter(Boolean);
  const sn=R.sub?((D.subs[GROUP[R.voice]]||[]).find(x=>x[0]===R.sub)||[0,''])[1]:'';if(sn)on.unshift(sn);$('rpMoreS').textContent=on.length?on.join(' · '):'세부 성부·장르·언어·수준';
  const vn=(VOICES.find(v=>v[0]===R.voice)||[0,''])[1]+(R.sub?' · '+((D.subs[GROUP[R.voice]]||[]).find(x=>x[0]===R.sub)||[0,''])[1]:'');
  $('rpCount').textContent=n?`${vn} ${n}곡 · ${mode()==='easy'?'입문 곡부터':'내 음역에 맞는 곡부터'}`:'';
  $('rpList').innerHTML=n?show.map(o=>card(o.s,o.f)).join(''):`<li class="rp-empty">맞는 곡이 없어요. 거르기를 줄여 보세요.</li>`;
  $('rpMoreBtn').hidden=n<=R.shown;$('rpMoreBtn').textContent=`더 보기 (${n-R.shown>0?n-R.shown:0}곡 더)`;}

function drawMine(){const box=document.getElementById('rpMine'),M=myRange(),F=favs().map(id=>byId[id]);
  box.innerHTML=F.length?`<p class="rp-count">찜한 곡 ${F.length}</p><ul class="rp-list">${F.map(s=>card(s,fit(s,M))).join('')}</ul>
    <button type="button" class="rp-tb rp-sendall" id="rpSendAll">제자에게 보내기 (목록 ${F.length}곡)</button>`
    :`<p class="rp-empty">아직 찜한 곡이 없어요. 곡 찾기에서 <b>찜</b>을 누르면 여기에 모여요.</p>`;
  const b=document.getElementById('rpSendAll');if(b)b.onclick=()=>share(F,'제자에게 보낼 곡 목록');}

/* ---------- 자세히 ---------- */
const DICT={it:'it',nap:'it',de:'de',fr:'fr',la:'la',ko:'ko',ru:'ru'};/* E4: 한국어·러시아어 딕션 */
function openDetail(id){const s=byId[id];if(!s||!build())return;R.detail=id;const M=myRange(),f=fit(s,M),fv=isFav(id);
  const box=document.getElementById('rpDetail');document.getElementById('rpMain').hidden=true;box.hidden=false;
  const subsN=s.voice.map(x=>{if(x==='all')return '모든 성부';const[g,b]=x.split(':');const G={soprano:'소프라노',mezzo:'메조·알토',tenor:'테너',baritone:'바리톤',bass:'베이스'}[g];const n=((D.subs[g]||[]).find(y=>y[0]===b)||[0,''])[1];return G+(n?' '+n:'');});
  const part=s.range&&(s.range[0]==null||s.range[1]==null);
  const head=f.k==='ok'?(part?(s.range[0]==null?'가장 높은 음이 내 음역 안이에요':'가장 낮은 음이 내 음역 안이에요'):'내 음역에 맞아요'):f.k==='down'?`반음 ${f.n}개 내려 부르면 맞아요`:f.k==='up'?`반음 ${f.n}개 올려 부르면 맞아요`:f.k==='far'?'내 음역과 차이가 커요':'음역 자료가 없는 곡이에요';
  const sub=f.k==='none'?'판(조)마다 음역이 달라요. 내 목소리에 맞는 판을 고르세요.':`곡 ${rangeTxt(s.range)} · 내 음역 ${nn(M.lo)}–${nn(M.hi)}`+(f.k==='down'||f.k==='up'?' (조옮김)':'')+(part?' · 한쪽 끝음만 알려진 곡':'');
  const dl=DICT[s.lang];
  box.innerHTML=`<button type="button" class="rp-tl rp-back" id="rpBack">← 목록으로</button>
    <h3 class="rp-dt" lang="${esc(s.lang||'')}">${esc(s.title)}</h3>
    <p class="rp-dw">${esc(s.composerKo)} (${esc(s.composer)})${s.work?' · '+esc(s.work):''}</p>
    <div class="rp-fitbox ${f.k}"><b>${esc(head)}</b><small>${esc(sub)}</small></div>
    <p class="rp-note">${esc(s.note)}</p>
    <p class="rp-tags">${s.lang?`<i>${esc(D.langs[s.lang]||s.lang)}</i>`:''}<i>${esc(s.level)}</i><i>${esc(D.genres[s.genre])}</i><i>${s.pd?'저작권 끝남':'저작권 남음'}</i></p>
    <button type="button" class="f3-btn solid rp-go" id="rpAcc">반주 연습실에서 연습</button>
    <div class="rp-acts">
      <a class="rp-tb" href="${esc(s.imslp)}" target="_blank" rel="noopener">IMSLP에서 악보 찾기</a>
      ${dl?`<button type="button" class="rp-tb" id="rpDic">딕션 보기</button>`:''}
      <button type="button" class="rp-tb" data-fav2="${esc(id)}" aria-pressed="${fv}">${fv?'찜함':'찜'}</button>
      <button type="button" class="rp-tb" id="rpSend">제자에게 보내기</button>
    </div>
    <details class="rp-fold"><summary>자세히</summary>
      <ul class="rp-facts">
        <li>성부: ${esc(subsN.join(', '))}</li>
        ${s.tess?`<li>음역 특징: ${esc(s.tess)}</li>`:''}
        ${s.range?`<li>곡 음역: ${esc(rangeTxt(s.range))} (적힌 악보 기준)</li>`:''}
        <li>${s.pdWhy?esc(s.pdWhy):s.pd?`작곡가가 ${s.died}년에 세상을 떠나 저작권이 끝났어요(70년 기준).`:s.died?`작곡가가 ${s.died}년에 세상을 떠나 아직 저작권이 남아 있어요. IMSLP에 없을 수 있어요.`:'작곡가가 살아 있어 저작권이 남아 있어요. IMSLP에 없을 수 있어요.'}</li>
        ${s.pdNote?`<li>${esc(s.pdNote)}</li>`:''}
      </ul></details>`;
  const $=x=>document.getElementById(x);
  $('rpBack').onclick=()=>closeDetail();
  $('rpAcc').onclick=()=>{const o={title:s.title,composer:s.composer,lang:DICT[s.lang]||s.lang,query:(s.composer.split(' ').pop()+' '+s.title.split('…').pop()).trim(),imslp:s.imslp};
    if(f.k==='down'||f.k==='up')o.shift=(f.k==='down'?-1:1)*f.n;/* 조옮김 기본값 */
    if(f.k==='down'||f.k==='up')say(`반주 연습실에서 반음 ${f.n}개 ${f.k==='down'?'내려':'올려'} 맞춰 보세요`,'info',3600);
    if(window.BCAccomp&&BCAccomp.open)BCAccomp.open(o);else{say('반주 연습실을 여는 중이에요','info');try{go('accomp');}catch(e){}}};
  if($('rpDic'))$('rpDic').onclick=()=>{if(window.BCDiction&&BCDiction.open)BCDiction.open(dl);else try{go('diction');}catch(e){}};
  box.querySelector('[data-fav2]').onclick=e=>{const on=togFav(id);e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'찜함':'찜';say(on?'찜했어요. "내 목록"에 모여요':'찜을 풀었어요','good',2000);};
  $('rpSend').onclick=()=>share([s],'제자에게 보낼 곡');
  const bk=document.getElementById('f3Back'),bl=document.getElementById('f3BackL');if(bk){bk.onclick=()=>closeDetail();if(bl)bl.textContent='레퍼토리';}
  const sc=document.querySelector('#app .views');if(sc)sc.scrollTop=0;}
function closeDetail(quiet){R.detail=null;const box=document.getElementById('rpDetail');if(!box)return;box.hidden=true;document.getElementById('rpMain').hidden=false;
  const bk=document.getElementById('f3Back'),bl=document.getElementById('f3BackL');if(bk){bk.onclick=()=>go('free');if(bl)bl.textContent='자유 연습';}
  if(!quiet)draw();}

/* ---------- 제자에게 보내기: 곡 목록을 글로 ---------- */
function shareText(arr,title){return `[벨칸토 코치 · ${title}]\n`+arr.map((s,i)=>`${i+1}. ${s.composer} — ${s.title}${s.work?` (${shortWork(s)||s.work})`:''}\n   ${s.level} · ${D.langs[s.lang]||'연습곡'} · ${s.note}${s.range?`\n   음역 ${rangeTxt(s.range)}`:''}\n   악보 찾기: ${s.imslp}`).join('\n')+'\n(곡 이름·악보 주소만 보내요. 녹음은 보내지 않아요.)';}
async function share(arr,title){if(!arr.length)return;const text=shareText(arr,title);
  if(navigator.share){try{await navigator.share({title:'벨칸토 코치 · '+title,text});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  let ok=false;try{if(navigator.clipboard&&window.isSecureContext){await Promise.race([navigator.clipboard.writeText(text),new Promise((_,j)=>setTimeout(()=>j(new Error('t')),900))]);ok=true;}}catch(e){}
  const sh=document.getElementById('rpShare'),tx=document.getElementById('rpShareTx');tx.value=text;sh.hidden=false;
  document.getElementById('rpShareT').textContent=ok?'복사했어요 — 카톡·문자에 붙여 넣으세요':'제자에게 보낼 글';
  try{tx.focus();tx.select();}catch(e){}
  if(ok)say('곡 목록을 복사했어요','good',2400);}

/* ---------- 화면 들어올 때 ---------- */
let lastV=null;
function enter(){if(!R.touched)syncVoice();draw();if(R.detail)openDetail(R.detail);}
new MutationObserver(()=>{const v=app.dataset.v;if(v===lastV)return;const was=lastV;lastV=v;if(v==='rep')enter();else if(was==='rep'){const s=document.getElementById('rpShare');if(s)s.hidden=true;}}).observe(app,{attributes:true,attributeFilter:['data-v']});
if(app.dataset.v==='rep')enter();
const re=()=>{if(!R.touched)syncVoice();if(app.dataset.v==='rep'&&!R.detail)draw();};
const vs=document.getElementById('voice');if(vs)vs.addEventListener('change',()=>setTimeout(re,0));
document.addEventListener('bc:part',()=>setTimeout(re,0));
document.addEventListener('bc:mode',()=>{if(app.dataset.v==='rep'&&!R.detail)draw();});

function open(filter){filter=filter||{};build();R.genre='';R.lang='';R.lvl='';R.pd=false;R.fitOnly=false;R.q='';
  if(filter.voice&&GROUP[filter.voice]){R.voice=filter.voice;R.sub='';R.touched=true;}
  if(filter.sub!=null){R.sub=filter.sub;R.touched=true;}
  ['genre','lang','q'].forEach(k=>{if(filter[k]!=null)R[k]=String(filter[k]);});
  if(filter.level!=null)R.lvl=filter.level;if(filter.pd!=null)R.pd=!!filter.pd;if(filter.fit!=null)R.fitOnly=!!filter.fit;
  R.tab=filter.tab==='mine'?'mine':'find';R.shown=30;R.detail=null;
  if(typeof go==='function')go('rep');closeDetail(true);draw();
  if(filter.id&&byId[filter.id])openDetail(filter.id);}
window.BCRep={get list(){return LIST;},open,fit:(id)=>byId[id]?fit(byId[id]):null};
})();
