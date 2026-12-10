/* bc-final D1: accomp.js — 반주 연습실 (#accRoot, go('accomp'))
   80명 중 70명: "반주(MR) 위에서 아리아·가곡을 부르며, 내 악보·MR을 올리고 조옮김·템포를 바꾸고, 그 위에서 분석을 받기".
   1) 내 MR(mp3·m4a·wav): 재생·위치·템포(0.5~1.25배, 음높이 유지 = preservesPitch)·조옮김(반음 −6~+6, 템포 유지 = AudioWorklet 그레인 음높이 바꾸기)
      ·A-B 구간 반복·카운트인. 올린 파일은 IndexedDB 'bc_acc'에 남는다(지우기 가능).
   2) 내 악보(MusicXML .musicxml/.xml, 압축 .mxl = DecompressionStream('deflate-raw')로 zip 풀기): 성부(가사 있는 파트)·피아노 파트를 뽑아
      피아노롤 + 원어 가사(+IPA, D2 BCDiction이 있으면). 반주는 Salamander 피아노(choir-sound.js CS.note), 피아노 파트가 없으면 성부 선율+기본 화음.
   3) 부르며 분석: 마이크(app.js startMic, S.live)로 악보 음과 내 음높이를 겹쳐 그림. 음마다 cent·맞음/높음/낮음·늦음/일찍,
      끝나면 마디·음별 결과와 '이 마디 반복'. 실시간 분석(xray liveCore/probs, analysis2 A2.regOf·f1Of, PartCfg 파사지오)을 같이 보여 줌.
      반주가 마이크로 섞이는 문제: 이어폰 안내 + (고르면) 에코 제거 마이크를 따로 열어 판정 + 지금 울리는 반주 음과 같은 소리는 판정에서 뺌.
   4) 녹음: 목소리(+반주 섞기)를 redesign.js의 IndexedDB 'bc_rec'(BC.DB)에 저장 → '내 녹음'에 보인다.
   5) 예시 악보: audio/scores/*.musicxml (앱 제작진 창작). 레퍼토리(D3)에서 넘어오면 BCAccomp.open({title,lang,query}) — IMSLP 안내.
   기존 기능은 건드리지 않는다. 화면이 'accomp'일 때만 돈다.
   ---- E1 (3회차) ----
   6) MusicXML 반복 펼치기 unfoldOrder: 도돌이표(forward/backward, times), 1·2번 괄호(ending), D.C./D.S. al Fine/al Coda, Fine, 세뇨·코다.
      펼친 순서대로 채점하고 마디 번호는 원래 번호(+ 몇 번째)로 보인다. 절 가사(lyric number)는 몇 번째 도는지에 맞춰 붙인다.
      박자·빠르기 바뀜, 미분음(alter 소수), 못갖춘마디.
   7) MIDI(.mid): parseMidi → 트랙(채널별) 고르기(성부 하나·반주 여럿), 가사 이벤트 붙임 → 악보처럼 채점·조옮김·구간 반복.
   8) PDF·사진 악보 보며 연습(음별 채점 없음 — 악보 인식 안 함): 쪽 넘기기, 내 MR, 마디 표시 → 표시 사이 A-B 반복·자동 쪽 넘김,
      아래에 내 음높이 선·소리 상태. PDF 안 스캔 그림(JPEG·Flate)을 뽑아 보이고, 못 뽑으면 브라우저 PDF 보기(iframe).
   9) 앱에 든 곡: audio/scores/index.json(E2)을 작곡가·성부·언어로 거름. 없으면 예시 3곡만.
   10) 기준음·조율: window.BCTuning(E3)이 있으면 채점 cent·피아노 음높이에 쓴다. */
"use strict";
/* 곡 연습 화면 넷(accomp·rep·diction·report)이 어느 묶음(GROUPS)에도 없으면 app.js go()가 G.views에서 멈춘다 → 숨은 묶음 하나로 등록(다른 곳에서 이미 했으면 건너뜀) */
try{if(typeof GROUPS!=='undefined'){const NV=['accomp','rep','diction','report'].filter(v=>!Object.values(GROUPS).some(G=>G.views.includes(v)));
  if(NV.length)GROUPS.songs={name:'곡 연습',views:NV,hide:NV.slice(),labels:{}};}}catch(e){}
(function(){
const app=document.getElementById('app'),root=document.getElementById('accRoot');if(!app||!root)return;
const $i=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const isPro=()=>{const m=app.dataset.mode;if(m)return m==='pro';try{return /pro/.test(localStorage.getItem('bc_mode')||'');}catch(e){return false;}};
const nk=m=>(typeof noteKo==='function'?noteKo(Math.round(m)):noteName(m));
const say=(m,t,ms)=>{if(typeof toast==='function')toast(m,t||'info',ms||3200);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const voiceKey=()=>(window.PartCfg?PartCfg.voice():'tenor');
const female=()=>!!((typeof VOICES!=='undefined'&&VOICES[voiceKey()])||{}).female;
const med=a=>a.length?median(a):null;
const cssv=(n,d)=>{const v=getComputedStyle(app).getPropertyValue(n).trim();return v||d||'';};
const fsPx=n=>parseFloat(cssv(n,'14px'))||14;
const fmtT=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60);return m+':'+String(Math.floor(s%60)).padStart(2,'0');};
/* E1: 기준음·조율 — E3 BCTuning이 있으면 그것, 없으면 A=440 평균율(옛 계산) */
const TU=()=>{const t=window.BCTuning;return t&&typeof t.hz==='function'?t:null;};
function tHz(m){const t=TU();if(t){try{const h=+t.hz(m);if(h>0&&isFinite(h))return h;}catch(e){}}return 440*Math.pow(2,(m-69)/12);}
function tMidi(hz){const t=TU();if(t&&typeof t.midi==='function'){try{const v=+t.midi(hz);if(isFinite(v))return v;}catch(e){}}return 69+12*Math.log2(hz/tHz(69));}
const centsTo=(hz,m)=>1200*Math.log2(hz/tHz(m));
const tName=()=>{const t=TU();if(!t)return '';try{return String((typeof t.short==='function'?t.short():t.name&&t.name())||'');}catch(e){return '';}};
/* 지금 기준음·조율을 화면 위에 작게(E3이 없으면 숨김) */
function tuneUI(){const e=document.getElementById('acTune');if(!e)return;const n=tName();e.hidden=!n;if(n)e.textContent='기준 '+n+' — 채점·피아노가 이 높이를 따라요';}
/* 미분음은 cent를 붙여 보인다(예: 레4 +50c) */
const nkx=m=>{const r=Math.round(m-1e-6),f=m-r;return nk(r)+(Math.abs(f)>0.04?` ${f>0?'+':'−'}${Math.round(Math.abs(f)*100)}c`:'');};
const LANGK={it:'이탈리아어',de:'독일어',fr:'프랑스어',la:'라틴어',en:'영어',ko:'한국어',ru:'러시아어',es:'스페인어',cs:'체코어',pt:'포르투갈어'};
const VOICEK={soprano:'소프라노',mezzo:'메조',mezzosoprano:'메조','mezzo-soprano':'메조',alto:'알토',contralto:'알토',countertenor:'카운터테너',tenor:'테너',baritone:'바리톤','bass-baritone':'베이스바리톤',bass:'베이스',high:'높은 성부',medium:'가운데 성부',low:'낮은 성부',all:'모든 성부'};
const vk=v=>VOICEK[String(v).toLowerCase()]||String(v);

/* =========================================================
   저장소: IndexedDB 'bc_acc' — mr(올린 음원), xml(올린 악보)
   ========================================================= */
const DBA={db:null,open(){if(this.db)return Promise.resolve(this.db);return new Promise((res,rej)=>{const q=indexedDB.open('bc_acc',2);
    q.onupgradeneeded=()=>{const d=q.result;['mr','xml','pdf'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:'id',autoIncrement:true});});};
    q.onsuccess=()=>{this.db=q.result;res(this.db);};q.onerror=()=>rej(q.error);});},
  async put(st,o){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction(st,'readwrite');const r=t.objectStore(st).add(o);r.onsuccess=()=>res(r.result);t.onerror=()=>rej(t.error);});},
  async upd(st,o){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction(st,'readwrite');const r=t.objectStore(st).put(o);r.onsuccess=()=>res(r.result);t.onerror=()=>rej(t.error);});},
  async all(st){const d=await this.open();return new Promise((res,rej)=>{const r=d.transaction(st).objectStore(st).getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error);});},
  async get(st,id){const d=await this.open();return new Promise((res,rej)=>{const r=d.transaction(st).objectStore(st).get(id);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});},
  async del(st,id){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction(st,'readwrite');t.objectStore(st).delete(id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);});}};

/* =========================================================
   .mxl (zip) 풀기 — 중앙 목록을 읽고, 저장(0)·deflate(8)만 푼다
   ========================================================= */
async function inflateRaw(u8){if(typeof DecompressionStream==='undefined')throw new Error('이 브라우저는 .mxl을 못 풀어요. .musicxml로 저장해 올려 주세요');
  const s=new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer());}
async function unzipText(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let eo=-1;
  for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--){if(dv.getUint32(i,true)===0x06054b50){eo=i;break;}}
  if(eo<0)throw new Error('압축 악보(.mxl)를 읽지 못했어요');
  const n=dv.getUint16(eo+10,true);let p=dv.getUint32(eo+16,true);const E=[];const td=new TextDecoder();
  for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
    E.push({name:td.decode(u.subarray(p+46,p+46+nl)),method,csize,off});p+=46+nl+el+cl;}
  const read=async e=>{const ln=dv.getUint16(e.off+26,true),le=dv.getUint16(e.off+28,true),st=e.off+30+ln+le,data=u.subarray(st,st+e.csize);
    const raw=e.method===0?data:e.method===8?await inflateRaw(data):null;if(!raw)throw new Error('이 압축 방식은 못 풀어요');return td.decode(raw);};
  let target=null;const c=E.find(e=>e.name==='META-INF/container.xml');
  if(c){const x=await read(c),m=/full-path="([^"]+)"/.exec(x);if(m)target=E.find(e=>e.name===m[1]);}
  if(!target)target=E.find(e=>!/^META-INF\//.test(e.name)&&/\.(xml|musicxml)$/i.test(e.name));
  if(!target)throw new Error('압축 안에 악보 파일이 없어요');return read(target);}

/* =========================================================
   MusicXML 읽기 → {title, lang, measures[{n,b,len,beats,den}], tempo[{b,bpm}], vocal[{b,d,m,lyr,syl,meas}], acc[{b,d,m}], parts, fifths, mode}
   b·d 단위는 4분음표 박
   ========================================================= */
const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const VOCAL_RE=/voice|voce|vox|sopran|mezzo|alto|contralto|tenor|tenore|bass|basso|bariton|canto|singstimme|stimme|gesang|chant|solo|vocal/i;
function parseScore(text,opts){opts=opts||{};const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw new Error('악보 파일을 읽지 못했어요(MusicXML이 아니에요)');
  const sp=doc.querySelector('score-partwise');if(!sp){if(doc.querySelector('score-timewise'))throw new Error('이 악보 형식(timewise)은 아직 못 읽어요. 악보 프로그램에서 MusicXML로 다시 저장해 주세요');throw new Error('MusicXML 악보가 아니에요');}
  const kid=(e,n)=>{for(const c of e.children)if(c.tagName===n)return c;return null;};
  const txt=(e,n)=>{const c=e&&kid(e,n);return c?c.textContent.trim():null;};
  const title=(doc.querySelector('work > work-title')||doc.querySelector('movement-title')||{}).textContent||'';
  const composer=(doc.querySelector('identification > creator[type="composer"]')||{}).textContent||'';
  const names={};doc.querySelectorAll('part-list > score-part').forEach(s=>{names[s.id]=(txt(s,'part-name')||txt(s,'part-abbreviation')||s.id);});
  const measures=[],tempo=[],parts=[],R=[];let fifths=0,mode='major',lang=null;
  const rm=i=>R[i]||(R[i]={});
  /* 반복 글자: D.C.·D.S.·Fine·To Coda·Coda */
  const words=(w,r)=>{const s=String(w||'').replace(/\s+/g,' ').trim();if(!s)return;
    if(/(^|[\s(])D\.\s?C\.?|(^|\s)DC(\s|$)|da\s*capo/i.test(s))r.dc=true;
    else if(/(^|[\s(])D\.\s?S\.?|(^|\s)DS(\s|$)|dal\s*segno/i.test(s))r.ds=true;
    else if(/^fine\.?$/i.test(s))r.fine=true;
    else if(/^(to|al|a la|à la)\s*coda/i.test(s))r.tocoda=true;
    else if(/^coda\.?$/i.test(s))r.codaSign=1;};
  const beatsOf=v=>{const x=String(v||'').split('+').reduce((a,b)=>a+(+b||0),0);return x>0?x:null;};
  [...sp.children].filter(e=>e.tagName==='part').forEach((part,pi)=>{let div=1,cur=0,mStart=0,mi=0,last=0;const notes=[];let lyrN=0;let staves=1;
    for(const m of part.children){if(m.tagName!=='measure')continue;
      if(measures[mi])mStart=measures[mi].b;cur=mStart;let maxc=mStart;const first=pi===0;let beats=measures[mi-1]?measures[mi-1].beats:4,den=measures[mi-1]?measures[mi-1].den:4;
      const r=rm(mi);
      for(const e of m.children){const tg=e.tagName;
        if(tg==='attributes'){const d=txt(e,'divisions');if(d)div=+d||1;const tm=kid(e,'time');if(tm&&first){beats=beatsOf(txt(tm,'beats'))||beats;den=+txt(tm,'beat-type')||den;}
          const k=kid(e,'key');if(k&&first&&pi===0&&mi===0){fifths=+txt(k,'fifths')||0;mode=txt(k,'mode')||'major';}const st=txt(e,'staves');if(st)staves=+st;}
        else if(tg==='direction'||tg==='sound'){const s=tg==='sound'?e:kid(e,'sound');const bpm=s&&+s.getAttribute('tempo');
          if(bpm>0)tempo.push({b:cur,bpm});else if(tg==='direction'){const mt=e.querySelector('metronome per-minute'),bu=e.querySelector('metronome beat-unit');if(mt&&+mt.textContent>0){const U={half:2,quarter:1,eighth:0.5,whole:4,'16th':0.25};let q=+mt.textContent*(U[(bu||{}).textContent]||1);if(e.querySelector('metronome beat-unit-dot'))q*=1.5;tempo.push({b:cur,bpm:q});}}
          if(s){if(/^yes$/i.test(s.getAttribute('dacapo')||''))r.dc=true;if(s.getAttribute('dalsegno'))r.ds=true;if(s.getAttribute('fine')!=null)r.fine=true;if(s.getAttribute('tocoda'))r.tocoda=true;if(s.getAttribute('coda'))r.coda=true;if(s.getAttribute('segno'))r.segno=true;}
          if(tg==='direction'){if(e.querySelector('direction-type > segno'))r.segno=true;if(e.querySelector('direction-type > coda'))r.codaSign=1;e.querySelectorAll('direction-type > words').forEach(w=>words(w.textContent,r));}}
        else if(tg==='barline'){const rp=kid(e,'repeat'),en=kid(e,'ending');
          if(rp){if(rp.getAttribute('direction')==='forward')r.fwd=true;else{r.bwd=true;const tm=+rp.getAttribute('times');if(tm>1)r.times=Math.max(r.times||0,tm);}}
          if(en){const ty=en.getAttribute('type'),nums=(en.getAttribute('number')||'1').split(/[^0-9]+/).map(Number).filter(x=>x>0);if(ty==='start')r.endNums=nums.length?nums:[1];else r.endStop=true;}
          if(kid(e,'segno'))r.segno=true;if(kid(e,'coda'))r.codaSign=1;}
        else if(tg==='backup'){cur-=(+txt(e,'duration')||0)/div;}
        else if(tg==='forward'){cur+=(+txt(e,'duration')||0)/div;maxc=Math.max(maxc,cur);}
        else if(tg==='note'){if(kid(e,'grace'))continue;const d=(+txt(e,'duration')||0)/div,chord=!!kid(e,'chord');const on=chord?last:cur;if(!chord){last=cur;cur+=d;}maxc=Math.max(maxc,cur);
          /* 작은 음(cue)은 시간만 나아가고 음으로 넣지 않는다 */
          const p=kid(e,'pitch');if(!p||kid(e,'rest')||kid(e,'cue'))continue;const midi=(+txt(p,'octave')+1)*12+STEP[txt(p,'step')]+(parseFloat(txt(p,'alter'))||0);
          const ties=[...e.children].filter(c=>c.tagName==='tie').map(c=>c.getAttribute('type'));
          /* 가사: 절(number)마다 따로 — 도돌이표를 펼칠 때 몇 번째 도는지에 맞춰 고른다 */
          let lyrs=null;[...e.children].filter(c=>c.tagName==='lyric').forEach(l=>{const t=[...l.children].filter(c=>c.tagName==='text').map(c=>c.textContent).join('');if(!t)return;
            const no=l.getAttribute('number')||'1';if(!lyrs)lyrs={};if(!lyrs[no])lyrs[no]={t,s:txt(l,'syllabic')||'single'};
            const lg=l.getAttribute('xml:lang')||(l.querySelector('text')||{getAttribute:()=>null}).getAttribute('xml:lang');if(lg&&!lang)lang=lg.slice(0,2).toLowerCase();});
          const l1=lyrs?(lyrs['1']||lyrs[Object.keys(lyrs)[0]]):null;if(l1)lyrN++;
          if(lyrs){const vn=Math.max(Object.keys(lyrs).length,...Object.keys(lyrs).map(k=>parseInt(k,10)||0));if(vn>(r.vmax||0))r.vmax=vn;}
          notes.push({b:on,d,m:midi,lyr:l1?l1.t:null,syl:l1?l1.s:null,lyrs,meas:mi,voice:txt(e,'voice')||'1',staff:+txt(e,'staff')||1,chord,tS:ties.includes('start'),tE:ties.includes('stop')});}}
      const full=beats*4/den,len=Math.max(maxc-mStart,0)||full;
      if(!measures[mi])measures[mi]={n:m.getAttribute('number')||String(mi+1),b:mStart,len,beats,den,implicit:m.getAttribute('implicit')==='yes'||len<full-0.01};
      mi++;if(!measures[mi])mStart=measures[mi-1].b+measures[mi-1].len;}
    /* 붙임줄 잇기 */
    notes.sort((a,b)=>a.b-b.b||b.m-a.m);const out=[];for(const n of notes){if(n.tE){/* 같은 보표·같은 voice 먼저(디비지·오시아에서 다른 voice 음과 붙지 않게), 없으면 voice 무관 */
      const cand=x=>Math.abs(x.m-n.m)<0.01&&x.tS&&Math.abs(x.b+x.d-n.b)<0.02&&x.staff===n.staff;const rv=[...out].reverse();const p=rv.find(x=>cand(x)&&x.voice===n.voice)||rv.find(cand);if(p){p.d+=n.d;p.tS=n.tS;continue;}}out.push(n);}
    parts.push({id:part.id,name:names[part.id]||part.id,notes:out,lyrN,staves});});
  if(!parts.length||!measures.length)throw new Error('악보에 음이 없어요');
  tempo.sort((a,b)=>a.b-b.b);if(!tempo.length||tempo[0].b>0.01)tempo.unshift({b:0,bpm:tempo.length?tempo[0].bpm:84});
  /* 도돌이표·괄호·D.C./D.S. 펼치기 → 연주 순서대로 마디를 다시 깐다(마디 번호는 원래 것) */
  const ord=unfoldOrder(measures,R,opts.verses);let unf=null;
  if(ord){const NM=[];let b=0;const occ={};
    ord.forEach((o,k)=>{const m=measures[o.i];occ[o.i]=(occ[o.i]||0)+1;NM.push({n:m.n,b,len:m.len,beats:m.beats,den:m.den,implicit:m.implicit,src:o.i,occ:occ[o.i],pass:o.pass,jump:k>0&&ord[k-1].i!==o.i-1});b+=m.len;});
    const byI={};ord.forEach((o,k)=>(byI[o.i]=byI[o.i]||[]).push(k));
    const verse=(L,p)=>{if(!L)return null;const ks=Object.keys(L);return L[String(p)]||L[ks[p-1]]||L['1']||L[ks[0]];};
    parts.forEach(pt=>{const out=[];pt.notes.forEach(n=>{(byI[n.meas]||[]).forEach(k=>{const M0=measures[n.meas],nm=NM[k],v=verse(n.lyrs,nm.pass);out.push({...n,b:nm.b+(n.b-M0.b),meas:k,lyr:v?v.t:n.lyr,syl:v?v.s:n.syl});});});
      out.sort((a,b)=>a.b-b.b||b.m-a.m);pt.notes=out;});
    const tAt=x=>{let q=tempo[0].bpm;for(const t of tempo){if(t.b<=x+1e-6)q=t.bpm;else break;}return q;};
    const NT=[];NM.forEach(nm=>{const M0=measures[nm.src];NT.push({b:nm.b,bpm:tAt(M0.b)});tempo.forEach(t=>{if(t.b>M0.b+1e-6&&t.b<M0.b+M0.len-1e-6)NT.push({b:nm.b+t.b-M0.b,bpm:t.bpm});});});
    unf={from:measures.length,order:ord.map(o=>o.i)};measures.length=0;measures.push(...NM);tempo.length=0;tempo.push(...NT);}
  /* 성부: 가사가 가장 많은 파트 → 이름이 성악 같은 파트 → (파트가 하나면) 그 파트 */
  let vi=-1,best=0;parts.forEach((p,i)=>{if(p.lyrN>best){best=p.lyrN;vi=i;}});
  if(vi<0)vi=parts.findIndex(p=>VOCAL_RE.test(p.name)&&!/piano|klavier|pianoforte|organ|cembalo|harpsichord/i.test(p.name));
  if(vi<0&&parts.length===1)vi=0;if(vi<0)vi=0;
  /* 성부: 첫 voice를 기본으로, 그 voice가 쉬는 동안(디비지·다른 voice로 적힌 대목)은 같은 보표의 다른 voice 음도 넣는다 */
  const vp=parts[vi];const n0=vp.notes[0]||{};const st0=vp.notes.filter(n=>n.staff===n0.staff),pv=st0.filter(n=>n.voice===n0.voice);
  const busy=n=>pv.some(x=>x.b<n.b+n.d-0.01&&x.b+x.d>n.b+0.01);
  const v1=[...pv,...st0.filter(n=>n.voice!==n0.voice&&!busy(n))].sort((a,b)=>a.b-b.b||b.m-a.m);
  const vocal=[];v1.forEach(n=>{const p=vocal[vocal.length-1];if(p&&Math.abs(p.b-n.b)<0.01){if(n.m>p.m)Object.assign(p,{m:n.m});return;}const q=vocal[vocal.length-1];if(q&&q.b+q.d>n.b+0.01)q.d=Math.max(0.05,n.b-q.b);vocal.push({b:n.b,d:n.d,m:n.m,lyr:n.lyr,syl:n.syl,meas:n.meas});});
  const acc=[];parts.forEach((p,i)=>{if(i===vi)return;p.notes.forEach(n=>acc.push({b:n.b,d:n.d,m:n.m}));});
  const T={title:title.trim(),composer:composer.trim(),lang,measures,tempo:tempo.filter((t,i,a)=>!i||Math.abs(t.b-a[i-1].b)>0.01||(a[i-1].bpm=t.bpm,false)),vocal,acc,parts:parts.map(p=>p.name),vocalName:vp.name,fifths,mode,genAcc:false,unf,src:'xml'};
  T.tempo=T.tempo.filter((t,i,a)=>!i||Math.abs(t.bpm-a[i-1].bpm)>0.01);
  if(!acc.length&&vocal.length){T.acc=autoChords(T);T.genAcc=true;}
  if(!T.lang)T.lang=guessLang(vocal.map(n=>(n.lyr||'')+(n.syl==='begin'||n.syl==='middle'?'':' ')).join(''));
  T.end=measures[measures.length-1].b+measures[measures.length-1].len;return T;}
/* 연주 순서(마디 번호 i와 몇 번째 도는지 pass). 반복 기호가 없으면 null.
   - 되돌이(backward)는 앞의 forward(없으면 처음, 또는 앞 반복이 끝난 다음 마디)로. times가 있으면 그만큼.
   - 괄호(ending): 지금 pass가 그 번호에 들면 연주, 아니면 건너뜀. 괄호 안 되돌이는 괄호 번호 수만큼 돈다.
   - D.C./D.S.는 한 번만. 그 뒤로는 되돌이를 다시 하지 않고(관례), 마지막 괄호를 연주하고, Fine에서 끝나거나 To Coda에서 코다로 뛴다. */
function unfoldOrder(M,R0,verses){const N=M.length;const R=Array.from({length:N},(_,i)=>R0[i]||{});
  if(!R.some(r=>r.bwd||r.dc||r.ds||r.endNums))return null;
  const cs=R.map((r,i)=>r.codaSign?i:-1).filter(i=>i>=0);
  if(!R.some(r=>r.coda)&&cs.length){const toc=R.findIndex(r=>r.tocoda);const tgt=cs.filter(i=>toc<0||i>toc);if(tgt.length)R[tgt[tgt.length-1]].coda=true;if(toc<0&&cs.length>1)R[cs[0]].tocoda=true;}
  const E=new Array(N).fill(null),inE=new Array(N).fill(null);
  for(let i=0;i<N;i++){if(!R[i].endNums)continue;let j=i;while(j<N-1&&!R[j].endStop&&!R[j+1].endNums)j++;E[i]={nums:R[i].endNums,last:j};for(let k=i;k<=j;k++)inE[k]=E[i];}
  const lastEnd=new Set();for(let i=0;i<N;i++){if(!E[i])continue;const nx=E[i].last+1;E[i].isLast=!(nx<N&&E[nx]);if(E[i].isLast)lastEnd.add(E[i].last);}
  const segno=Math.max(0,R.findIndex(r=>r.segno));let coda=-1;
  const out=[];let i=0,pass=1,rs=0,after=false,jumped=false,back=false,g=0;const cnt={};
  while(i<N&&g++<4000){const r=R[i];
    if(r.fwd&&!back){rs=i;pass=1;}back=false;
    if(E[i]){const e=E[i],take=after?e.isLast:e.nums.includes(pass);if(!take){i=e.last+1;continue;}}
    out.push({i,pass:after?1:pass});
    if(after&&r.fine)break;
    if(after&&r.tocoda){coda=R.findIndex((x,k)=>k>i&&x.coda);if(coda>i){i=coda;continue;}}
    if(r.bwd&&!after){const k=cnt[i]||1,ne=inE[i];let tm=Math.max(r.times||2,ne?Math.max(...ne.nums)+1:2);
      /* 유절 가곡: times가 없고 괄호도 없으면, 그 반복 구간에 적힌 가사 절 수(또는 index.json verses)만큼 돈다 */
      if(!r.times&&!ne){let vm=0;for(let q=rs;q<=i;q++)vm=Math.max(vm,R[q].vmax||0);if(verses>vm&&vm>=2)vm=verses;tm=Math.max(tm,Math.min(vm,8));}if(k<tm){cnt[i]=k+1;pass++;i=rs;back=true;continue;}delete cnt[i];pass=1;rs=i+1;}
    if((r.dc||r.ds)&&!jumped){jumped=true;after=true;pass=1;i=r.dc?0:segno;continue;}
    if(lastEnd.has(i)&&!after){pass=1;rs=i+1;}
    i++;}
  return out.length?out:null;}
/* 펼친 순서를 짧게: '1–4 → 1–3 → 5–8' */
function ordText(T){if(!T||!T.unf)return '';const runs=[];let s=null;const num=x=>/^\d+$/.test(x)?+x:null;
  T.measures.forEach(m=>{const a=s&&num(s.e.n),b=num(m.n);if(s&&!m.jump&&!(a!=null&&b!=null&&b<=a))s.e=m;else{s={s:m,e:m};runs.push(s);}});
  return runs.map(r=>r.s===r.e?r.s.n:`${r.s.n}–${r.e.n}`).join(' → ');}
const mLab=(m,short)=>m?`${m.n}마디${m.occ>1?(short?`(${m.occ})`:` (${m.occ}번째)`):''}`:'';
function guessLang(s){s=' '+s.toLowerCase().replace(/[.,;:!?"“”«»()]/g,' ').replace(/\s+/g,' ')+' ';const n=re=>(s.match(re)||[]).length;
  const de=n(/[äöüß]|sch| und | die | der | das | ich | nicht | mein /g),fr=n(/[éèêàçœ]| et | les | le | je | tu | mon | des | qui | est /g),la=n(/ que | et | in | est | dominus | deus | sanctus |um |us /g),it=n(/ il | e | di | che | mio | mia | cor | amor | non | per | io | dolce | ciel /g);
  const best=[['de',de],['fr',fr],['la',la*0.8],['it',it+0.5]].sort((a,b)=>b[1]-a[1])[0];return best[0];}
/* 피아노 파트가 없을 때: 마디마다 성부 음에 가장 잘 맞는 기본 3화음(I·IV·V·vi·ii)을 반 마디씩 */
function autoChords(T){const tonic=((T.fifths*7)%12+12+(T.mode==='minor'?9:0))%12,minor=T.mode==='minor';
  const C=minor?[[0,3,7],[5,8,0],[7,11,2],[8,0,3],[3,7,10]]:[[0,4,7],[5,9,0],[7,11,2],[9,0,4],[2,5,9]];const out=[];
  T.measures.forEach(M=>{const halves=M.len>=3?[[M.b,M.len/2],[M.b+M.len/2,M.len/2]]:[[M.b,M.len]];
    halves.forEach(([b,d])=>{const w=new Array(12).fill(0);T.vocal.forEach(n=>{const o=Math.min(n.b+n.d,b+d)-Math.max(n.b,b);if(o>0)w[((Math.round(n.m)%12)+12)%12]+=o*(Math.abs(n.b-b)<0.01?1.5:1);});
      let bi=0,bs=-1;C.forEach((ch,i)=>{const s=ch.reduce((a,pc)=>a+w[(pc+tonic)%12],0)+(i===0?0.01:0);if(s>bs){bs=s;bi=i;}});
      const ch=C[bi].map(pc=>(pc+tonic)%12),root=ch[0];const bass=36+((root-36)%12+12)%12;out.push({b,d,m:bass<40?bass+12:bass});
      ch.forEach(pc=>{let m=48+((pc-48)%12+12)%12;if(m<52)m+=12;out.push({b,d,m});});});});return out;}

/* =========================================================
   소리: 출력 버스, 음높이 바꾸기(AudioWorklet), 피아노 음
   ========================================================= */
const WORKLET=`class BcShift extends AudioWorkletProcessor{
static get parameterDescriptors(){return[{name:'ratio',defaultValue:1,minValue:0.25,maxValue:4,automationRate:'k-rate'}];}
constructor(){super();this.L=Math.round(sampleRate*0.07);this.N=16384;this.M=this.N-1;this.b=[new Float32Array(this.N),new Float32Array(this.N)];this.w=0;this.ph=0;}
rd(buf,p){p=p<0?p+this.N:p;const i=Math.floor(p),f=p-i;return buf[i&this.M]*(1-f)+buf[(i+1)&this.M]*f;}
process(ins,outs,P){const inp=ins[0],out=outs[0],r=P.ratio[0];if(!out||!out.length)return true;const n=out[0].length,L=this.L,C=Math.min(out.length,2);
 for(let i=0;i<n;i++){for(let c=0;c<C;c++){const x=inp&&inp.length?(inp[Math.min(c,inp.length-1)]||[])[i]||0:0;this.b[c][this.w]=x;}
  if(Math.abs(r-1)<1e-4){for(let c=0;c<C;c++)out[c][i]=this.b[c][this.w];}
  else{this.ph+=(1-r)/L;this.ph-=Math.floor(this.ph);const pa=this.ph,pb=(pa+0.5)%1,ga=0.5-0.5*Math.cos(2*Math.PI*pa),gb=0.5-0.5*Math.cos(2*Math.PI*pb);
   for(let c=0;c<C;c++){const B=this.b[c];out[c][i]=ga*this.rd(B,this.w-2-pa*L)+gb*this.rd(B,this.w-2-pb*L);}}
  this.w=(this.w+1)&this.M;}
 for(let c=C;c<out.length;c++)out[c].set(out[0]);return true;}}
registerProcessor('bc-shift',BcShift);`;
const AU={ctx:null,bus:null,mel:null,acc:null,shift:null,el:null,elSrc:null,wl:null,tap:null};
function audio(){const c=ensureCtx();if(AU.ctx===c)return AU;AU.ctx=c;
  AU.bus=c.createGain();AU.bus.gain.value=1;AU.bus.connect(S.master||c.destination);
  AU.acc=c.createGain();AU.acc.gain.value=ls.get('bc_acc_vol',0.9);AU.acc.connect(AU.bus);
  AU.mel=c.createGain();AU.mel.gain.value=1;AU.mel.connect(AU.bus);
  AU.tap=c.createAnalyser();AU.tap.fftSize=4096;AU.bus.connect(AU.tap);
  AU.wl=c.audioWorklet?c.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET],{type:'text/javascript'}))).then(()=>true).catch(e=>{console.warn('음높이 바꾸기 준비 실패',e);return false;}):Promise.resolve(false);
  return AU;}
/* 녹음 피아노가 없으면 짧은 합성음 */
function synthNote(c,out,m,t,dur,vel){const o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();o.type='triangle';o.frequency.value=tHz(m);lp.type='lowpass';lp.frequency.value=1800;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.22*(vel||0.5),t+0.01);g.gain.setTargetAtTime(0.0001,t+0.02,Math.max(0.15,dur*0.5));o.connect(lp);lp.connect(g);g.connect(out);o.start(t);o.stop(t+dur+0.6);}
/* 기준음·조율(E3)은 CS.note(choir-sound.js)가 스스로 따른다 — 여기서 따로 옮기지 않는다(두 번 옮겨짐 방지). 합성음은 tHz(=BCTuning.hz) 한 번 */
function pnote(c,out,m,t,dur,vel){if(!(window.CS&&CS.note&&CS.note(c,out,m,t,dur,vel)))synthNote(c,out,m,t,dur,vel);}
function click(c,t,hi){const o=c.createOscillator(),g=c.createGain();o.frequency.value=hi?1760:1175;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.5,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+0.07);o.connect(g);g.connect(AU.bus);o.start(t);o.stop(t+0.09);}

/* =========================================================
   상태
   ========================================================= */
const P={kind:null,id:null,title:'',score:null,mr:null,mrUrl:null,dur:0,peaks:null,
  playing:false,t0:0,b0:0,ei:0,E:[],tf:1,tr:0,loop:null,loopOn:false,count:ls.get('bc_acc_count',true),mel:ls.get('bc_acc_mel',true),ipa:false,mrBpm:ls.get('bc_acc_bpm',90),
  pos:0,timer:0,raf:0,pass:0,sing:false,rec:ls.get('bc_acc_rec',false),recMix:ls.get('bc_acc_recmix',true),aec:ls.get('bc_acc_aec',false),
  judge:[],accOn:[],trace:[],fr:[],lastT:0,res:null,hand:null,lang:'it',lastEnd:0,startAt:0,
  sheet:null,midi:null,meta:null,flt:{c:'',v:'',l:'',all:false},recMsg:null,clk0:0,pos0:0};
const tempoNow=b=>{const T=P.score.tempo;let q=T[0].bpm;for(const t of T){if(t.b<=b+1e-6)q=t.bpm;else break;}return q;};
/* 박 → 원래 빠르기 초 (빠르기 바뀜 포함) */
function secAt(b){const T=P.score.tempo;let s=0;for(let i=0;i<T.length;i++){const a=T[i].b,z=i+1<T.length?T[i+1].b:Infinity;if(b<=a)break;s+=(Math.min(b,z)-a)*60/T[i].bpm;}return s;}
function beatAtSec(s){const T=P.score.tempo;let acc=0;for(let i=0;i<T.length;i++){const a=T[i].b,z=i+1<T.length?T[i+1].b:Infinity,seg=(z-a)*60/T[i].bpm;if(s<=acc+seg||i===T.length-1)return a+(s-acc)*T[i].bpm/60;acc+=seg;}return 0;}
const ctxOfBeat=b=>P.t0+(secAt(b)-secAt(P.b0))/P.tf;
const beatOfCtx=t=>{const pm=P.wrapAt&&t<P.wrapAt&&P.prevMap?P.prevMap:P;return beatAtSec(secAt(pm.b0)+(t-pm.t0)*P.tf);};
const offs=()=>{try{return ctxOffset(AU.ctx);}catch(e){return performance.now()/1000-AU.ctx.currentTime;}};
const octShift=()=>female()?0:-12;  /* 남성 성부는 적힌 음보다 한 옥타브 아래로 부른다 */
const measOf=b=>{const M=P.score.measures;let k=0;for(let i=0;i<M.length;i++){if(M[i].b<=b+1e-6)k=i;else break;}return k;};

/* =========================================================
   화면
   ========================================================= */
function shell(){root.innerHTML=`
<h2 class="f3-big">반주 연습실</h2>
<p class="ac-tune" id="acTune" hidden></p>
<p class="f3-say" id="acSay">반주를 틀고 그 위에서 불러요.<br>이어폰을 끼면 내 소리만 잘 잡혀요.</p>
<div class="ac-hand" id="acHand" hidden></div>
<section class="ac-player" id="acPlayer" hidden aria-label="반주 재생과 부르기">
  <div class="ac-head"><b id="acTitle"></b><small id="acSub"></small></div>
  <p class="ac-ord" id="acOrd" hidden></p>
  <div class="ac-trk" id="acTrk" hidden></div>
  <div class="ac-sheet" id="acSheet" hidden></div>
  <div class="ac-dock">
  <div class="ac-view"><canvas id="acRoll" role="img" aria-label="악보 음(막대)과 내 음높이(선). 막대 아래는 가사"></canvas></div>
  <div class="ac-pos"><input type="range" id="acPos" min="0" max="1000" value="0" aria-label="재생 위치"><span id="acTime" class="ac-t">0:00</span></div>
  <p class="ac-now" id="acNow" aria-live="polite"></p>
  </div>
  <div class="ac-live" id="acLive" aria-live="polite"></div>
  <button type="button" class="f3-btn solid ac-go" id="acGo">반주 틀고 부르기</button>
  <div class="ac-row">
    <button type="button" class="ac-b" id="acListen">반주만 듣기</button>
    <button type="button" class="ac-b" id="acHome" aria-label="처음으로">처음으로</button>
  </div>
  <div class="ac-ctl">
    <div class="ac-step"><span class="ac-lab">조옮김<small id="acTrS">원래 조</small></span><button type="button" class="ac-pm" id="acTrM" aria-label="반음 내리기">−</button><output id="acTr" aria-live="polite">0</output><button type="button" class="ac-pm" id="acTrP" aria-label="반음 올리기">+</button></div>
    <div class="ac-step"><span class="ac-lab">빠르기<small id="acTfS">원래 빠르기</small></span><button type="button" class="ac-pm" id="acTfM" aria-label="느리게">−</button><output id="acTf" aria-live="polite">1.00</output><button type="button" class="ac-pm" id="acTfP" aria-label="빠르게">+</button></div>
  </div>
  <details class="f3-fold ac-more" id="acMore"><summary><b>더 맞추기</b></summary><div class="f3-fold-b" id="acMoreB"></div></details>
  <div class="ac-res" id="acRes" hidden></div>
</section>
<section class="ac-lib" id="acLib" aria-label="곡 고르기"></section>`;
  $i('acGo').onclick=()=>{if(P.sing)stopAll(true);else{if(P.playing)stopAll(false,true);startSing();}};
  $i('acListen').onclick=()=>{if(P.playing&&!P.sing){stopAll(false);}else{stopAll(false);play(false);}};
  $i('acHome').onclick=()=>{const was=P.playing;stopAll(false);P.pos=P.loopOn&&P.loop?P.loop.a:0;posUI();if(was&&!P.sing)play(false);};
  $i('acTrM').onclick=()=>setTr(P.tr-1);$i('acTrP').onclick=()=>setTr(P.tr+1);
  $i('acTfM').onclick=()=>setTf(Math.round((P.tf-0.05)*100)/100);$i('acTfP').onclick=()=>setTf(Math.round((P.tf+0.05)*100)/100);
  const pos=$i('acPos');pos.oninput=()=>{const f=pos.value/1000;if(P.kind==='sheet')return;if(P.kind==='mr'){P.pos=f*P.dur;if(AU.el)AU.el.currentTime=P.pos;}else{P.pos=f*P.score.end;if(P.playing){const s=P.sing;stopAll(false,true);play(s);}}posUI(true);draw();};
  window.addEventListener('resize',()=>{if(app.dataset.v==='accomp')draw();});
  window.addEventListener('bc-design',()=>{if(app.dataset.v==='accomp')draw();});
  document.addEventListener('bc:mode',()=>{if(app.dataset.v==='accomp')modeUI();});
  lib();}

function modeUI(){const pro=isPro();root.dataset.pro=pro?'1':'';const m=$i('acMore');if(m&&pro&&!m.dataset.touched)m.open=true;if(m)m.ontoggle=()=>{m.dataset.touched='1';};
  const s=$i('acSay');if(s)s.innerHTML=pro?'반주 위에서 부르며 음마다 cent·박자를 재요.<br>이어폰을 끼면 판정이 정확해요.':'반주를 틀고 그 위에서 불러요.<br>이어폰을 끼면 내 소리만 잘 잡혀요.';
  liveUI(true);}

/* ---------- 곡 고르기 ---------- */
const EX=[{f:'arietta1_F.musicxml',t:'아리에타 1 · Dolce sera',s:'바장조 3/4 · 8마디 · 미4–레5'},{f:'arietta2_G.musicxml',t:'아리에타 2 · Bella luna',s:'사장조 4/4 · 8마디 · 레4–미5'},{f:'scala_C.musicxml',t:'연습곡 1 · 음계 노래',s:'다장조 4/4 · 5마디 · 도4–도5'}];
/* E2가 만드는 앱에 든 곡 목록(audio/scores/index.json). 없거나 깨져도 예시 3곡만 보이고 멈추지 않는다 */
let IDX=null,IDXp=null;
function loadIdx(){if(IDX)return Promise.resolve(IDX);if(IDXp)return IDXp;
  IDXp=fetch('audio/scores/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(j=>{const a=Array.isArray(j)?j:(j&&(j.items||j.scores||j.songs))||[];
    IDX=a.filter(x=>x&&typeof x==='object'&&x.file&&x.title).map((x,k)=>({...x,k,voice:Array.isArray(x.voice)?x.voice:x.voice?[x.voice]:[],lang:String(x.lang||'').toLowerCase().slice(0,2)}));return IDX;})
    .catch(()=>{IDX=[];return IDX;});return IDXp;}
/* index.json shift: 성부별 권장 조옮김(반음). 성부 거르기를 했으면 그 성부, 아니면 내 성부 */
const shVoice=()=>P.flt&&P.flt.v?P.flt.v:String(voiceKey()).toLowerCase();
const idxShift=x=>{const o=x&&x.shift;if(!o||typeof o!=='object')return 0;const v=+o[shVoice()];return Number.isFinite(v)?clamp(Math.round(v),-6,6):0;};
const shTxt=n=>n?`${vk(shVoice())}: 반음 ${Math.abs(n)}개 ${n<0?'내려':'올려'} 열어요`:'';
const idxUrl=f=>/^(https?:|\/)/.test(f)?f:/^audio\//.test(f)?f:/^scores\//.test(f)?'audio/'+f:'audio/scores/'+f;
/* 예시 3곡도 같은 목록에 */
const songsAll=()=>[...EX.map(e=>({kind:'ex',f:e.f,title:e.t,composer:'앱 제작진',work:'예시 · '+e.s,lang:'it',voice:[],license:'앱 제작진 창작'})),...(IDX||[]).map(x=>({...x,kind:'idx'}))];
function songsUI(){const box=$i('acSongs');if(!box)return;const A=songsAll(),F=P.flt;
  const opts=(arr,cur,lab)=>arr.map(v=>`<option value="${esc(v)}"${v===cur?' selected':''}>${esc(lab?lab(v):v)}</option>`).join('');
  const comps=[...new Set(A.map(x=>x.composer).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')),voices=[...new Set(A.flatMap(x=>x.voice.map(v=>String(v).toLowerCase())))],langs=[...new Set(A.map(x=>x.lang).filter(Boolean))];
  const L=A.filter(x=>(!F.c||x.composer===F.c)&&(!F.v||!x.voice.length||x.voice.some(v=>String(v).toLowerCase()===F.v)||!!idxShift(x))&&(!F.l||x.lang===F.l));
  const rk=x=>x.kind==='ex'?2:(F.v&&x.voice.length&&!x.voice.some(v=>String(v).toLowerCase()===F.v)?1:0);  /* 그 성부 곡 → 조옮김하면 맞는 곡 → 예시 */
  if(F.c||F.v||F.l)L.sort((a,b)=>rk(a)-rk(b));  /* 거를 때는 앱에 든 곡이 먼저, 예시는 뒤로 */
  const nI=(IDX||[]).length,max=F.all?L.length:10;
  box.innerHTML=`<h3 class="ac-h">앱에 든 곡 <small>${nI?`저작권 끝난 곡 ${nI} · `:''}예시 ${EX.length}</small></h3>
    ${nI?`<div class="ac-flt"><label>작곡가<select id="acFc"><option value="">모두</option>${opts(comps,F.c)}</select></label><label>성부<select id="acFv"><option value="">모두</option>${opts(voices,F.v,vk)}</select></label><label>언어<select id="acFl"><option value="">모두</option>${opts(langs,F.l,v=>LANGK[v]||v)}</select></label></div>`:''}
    <ul class="ac-list">${L.slice(0,max).map(x=>`<li><button type="button" class="ac-pick" data-k="${x.kind}" data-id="${esc(x.kind==='ex'?x.f:x.k)}"><b>${esc(x.title)}</b><small>${esc([x.composer,x.kind==='ex'?x.work:x.work,LANGK[x.lang]||x.lang,x.voice.length?x.voice.map(vk).join('·'):''].filter(Boolean).join(' · '))}</small>${x.kind==='idx'&&idxShift(x)?`<small class="ac-shift">${esc(shTxt(idxShift(x)))}</small>`:''}${x.kind==='idx'&&x.license?`<small class="ac-lic">${esc(x.license)}</small>`:''}</button></li>`).join('')||'<li><p class="bc-small">고른 조건에 맞는 곡이 없어요</p></li>'}</ul>
    ${L.length>max?`<button type="button" class="ac-b" id="acFall">${L.length-max}곡 더 보기</button>`:''}`;
  const on=(id,k)=>{const e=$i(id);if(e)e.onchange=()=>{P.flt[k]=e.value;P.flt.all=false;songsUI();};};on('acFc','c');on('acFv','v');on('acFl','l');
  const fa=$i('acFall');if(fa)fa.onclick=()=>{P.flt.all=true;songsUI();};
  box.querySelectorAll('.ac-pick').forEach(b=>b.onclick=()=>{if(b.dataset.k==='ex')loadEx(b.dataset.id);else openIdx((IDX||[])[+b.dataset.id]);});}
async function openIdx(x){if(!x)return;try{const url=idxUrl(x.file);const r=await fetch(url);if(!r.ok)throw new Error('악보 파일을 못 찾았어요');
    const text=/\.mxl$/i.test(url)?await unzipText(await r.arrayBuffer()):await r.text();const T=parseScore(text,{verses:+x.verses||0});
    const sh=idxShift(x);
    setScore(T,x.title||T.title,null,false,{src:'idx',composer:x.composer||T.composer,license:x.license||'',source:x.source||'',shift:sh});}
  catch(e){say(e.message||'곡을 못 불러왔어요','bad',4000);}}
async function lib(){const box=$i('acLib');if(!box)return;let X=[],M=[],S=[];try{[X,M,S]=await Promise.all([DBA.all('xml'),DBA.all('mr'),DBA.all('pdf')]);}catch(e){}
  await loadIdx();
  X.sort((a,b)=>b.ts-a.ts);M.sort((a,b)=>b.ts-a.ts);S.sort((a,b)=>b.ts-a.ts);const has=!!P.kind;
  const row=(k,id,t,s,del)=>`<li><button type="button" class="ac-pick" data-k="${k}" data-id="${esc(id)}"><b>${esc(t)}</b><small>${esc(s)}</small></button>${del?`<button type="button" class="bc-tl warn" data-del="${k}" data-id="${id}" aria-label="${esc(t)} 지우기">지우기</button>`:''}</li>`;
  const day=ts=>new Date(ts).toLocaleDateString('ko-KR');
  const body=`
  ${has?'':`<button type="button" class="f3-btn solid ac-try" id="acTry">예시 곡으로 해 보기</button><p class="bc-small">예시는 앱 제작진이 새로 쓴 짧은 연습곡이에요.</p>`}
  <div class="ac-up">
    <label class="ac-file"><input type="file" id="acXml" accept=".musicxml,.xml,.mxl,.mid,.midi,.kar,audio/midi,audio/x-midi,application/vnd.recordare.musicxml+xml,application/vnd.recordare.musicxml,text/xml,application/xml"><span>내 악보 올리기<small>MusicXML · .mxl · MIDI</small></span></label>
    <label class="ac-file"><input type="file" id="acMr" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg"><span>내 MR 올리기<small>mp3 · m4a · wav</small></span></label>
    <label class="ac-file"><input type="file" id="acPdf" accept=".pdf,application/pdf,image/*" multiple><span>PDF·사진 악보<small>보며 연습 (채점 없음)</small></span></label>
  </div>
  <section class="ac-songs" id="acSongs" aria-label="앱에 든 곡"></section>
  ${X.length?`<h3 class="ac-h">내 악보</h3><ul class="ac-list">${X.map(x=>row('xml',x.id,x.title||x.name,`${x.mid?'MIDI':'MusicXML'} · ${x.name} · ${day(x.ts)}`,1)).join('')}</ul>`:''}
  ${S.length?`<h3 class="ac-h">PDF·사진 악보 <small>(보며 연습)</small></h3><ul class="ac-list">${S.map(x=>row('pdf',x.id,x.name,`${x.kind==='pdf'?'PDF':`사진 ${(x.blobs||[]).length}장`} · 마디 표시 ${(x.marks||[]).length} · ${day(x.ts)}`,1)).join('')}</ul>`:''}
  ${M.length?`<h3 class="ac-h">내 MR</h3><ul class="ac-list">${M.map(x=>row('mr',x.id,x.name,`${(x.size/1048576).toFixed(1)} MB · ${day(x.ts)}`,1)).join('')}</ul>`:''}
  <details class="ac-help"><summary>악보·MR은 어디서 구하나요?</summary><p class="bc-small">옛 작곡가의 곡은 IMSLP(국제 악보 도서관)에서 MusicXML을 받을 수 있어요. 악보 프로그램(MuseScore 등)에서 '내보내기 → MusicXML'이나 MIDI로도 만들어요. MR은 내 휴대폰의 음원 파일을 고르면 돼요. 파일은 이 기기 안에만 남아요.</p></details>
  ${pdfHelp()}`;
  box.innerHTML=has?`<details class="f3-fold ac-libf"><summary><b>다른 곡 · 올리기</b></summary><div class="f3-fold-b">${body}</div></details>`:body;
  songsUI();
  const tr=$i('acTry');if(tr)tr.onclick=()=>loadEx(EX[0].f);
  box.querySelectorAll('.ac-list>li>.ac-pick').forEach(b=>{if(b.closest('#acSongs'))return;b.onclick=()=>{const k=b.dataset.k,id=b.dataset.id;if(k==='xml')loadXmlId(+id);else if(k==='pdf')loadSheetId(+id);else loadMrId(+id);};});
  box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('이 파일을 이 기기에서 지울까요? 되돌릴 수 없어요.'))return;const st=b.dataset.del,id=+b.dataset.id;await DBA.del(st,id);
    if(st==='pdf'?(P.sheet&&P.sheet.id===id):(P.kind===(st==='xml'?'score':'mr')&&P.id===id))unload();lib();});
  $i('acXml').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)upXml(f);};
  $i('acMr').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)upMr(f);};
  $i('acPdf').onchange=e=>{const f=e.target.files?[...e.target.files]:[];e.target.value='';if(f.length)upSheet(f);};}
/* PDF에서 MusicXML 얻는 길 (짧게) */
const pdfHelp=open=>`<details class="ac-help ac-pdfhelp"${open?' open':''}><summary>PDF 악보를 MusicXML로 바꾸려면</summary><ol class="ac-steps">
  <li><b>먼저 찾아보기</b><small>IMSLP 곡 쪽의 'MusicXML'·'MXL' 파일, MuseScore.com, OpenScore(저작권 끝난 가곡·오페라를 사람이 옮겨 친 모음, CC0)에서 같은 곡을 찾아요.</small></li>
  <li><b>악보 인식 앱으로 바꾸기</b><small>Audiveris(무료·컴퓨터), MuseScore의 'PDF 가져오기', PlayScore 2, SmartScore 같은 앱이 PDF·사진을 MusicXML로 바꿔요. 틀린 음이 꼭 생기니 한 번 훑어 고쳐요.</small></li>
  <li><b>여기 올리기</b><small>저장한 .musicxml·.mxl을 '내 악보 올리기'로 올리면 음마다 채점돼요.</small></li></ol></details>`;

async function upXml(f){if(/\.(mid|midi|kar)$/i.test(f.name)||/midi/.test(f.type)){await upMidi(f);return;}
  try{let text;if(/\.mxl$/i.test(f.name)||/zip|mxl/.test(f.type))text=await unzipText(await f.arrayBuffer());else text=await f.text();
    const T=parseScore(text);const name=f.name;const title=T.title||name.replace(/\.(musicxml|xml|mxl)$/i,'');let id=null;
    try{id=await DBA.put('xml',{name,title,ts:Date.now(),xml:text});}catch(e){say('이 기기에 저장은 못 했지만 지금 연습할 수 있어요','warn');}
    setScore(T,title,id);say(T.unf?`악보를 열었어요 — 도돌이표를 펼쳤어요 (${T.unf.from}→${T.measures.length}마디)`:`악보를 열었어요: ${title}`,'good',3200);lib();}
  catch(e){say(e.message||'악보를 열지 못했어요','bad',5000);}}
async function upMidi(f){if(f.size>8*1048576){say('MIDI 파일이 너무 커요','warn');return;}const buf=await f.arrayBuffer();let Mi;
  try{Mi=parseMidi(buf);}catch(e){say(e.message||'MIDI를 읽지 못했어요','bad',5000);return;}
  const sel=midiDefault(Mi);const title=Mi.title||f.name.replace(/\.(mid|midi|kar)$/i,'');let id=null;
  try{id=await DBA.put('xml',{name:f.name,title,ts:Date.now(),mid:buf,sel});}catch(e){say('이 기기에 저장은 못 했지만 지금 연습할 수 있어요','warn');}
  openMidi(Mi,f.name,id,sel,true);lib();}
async function upMr(f){if(f.size>80*1048576){say('파일이 너무 커요(80MB까지)','warn',4000);return;}
  let id=null;try{id=await DBA.put('mr',{name:f.name,ts:Date.now(),size:f.size,type:f.type,blob:f});}catch(e){say('이 기기에 저장은 못 했지만 지금 연습할 수 있어요','warn');}
  await setMr(f,f.name,id);lib();}
async function loadEx(file){try{const r=await fetch('audio/scores/'+file);if(!r.ok)throw new Error();const T=parseScore(await r.text());setScore(T,T.title||file,null,true);}catch(e){say('예시 악보를 못 불러왔어요','bad');}}
async function loadXmlId(id){const x=await DBA.get('xml',id);if(!x)return;
  if(x.mid){let Mi;try{Mi=parseMidi(x.mid);}catch(e){say(e.message,'bad',4000);return;}openMidi(Mi,x.name,id,x.sel,false);return;}
  try{setScore(parseScore(x.xml),x.title||x.name,id);}catch(e){say(e.message,'bad',4000);}}
async function loadMrId(id){const x=await DBA.get('mr',id);if(!x)return;await setMr(x.blob,x.name,id);}
/* 레퍼토리(D3)가 넘긴 조옮김 기본값(반음, 음수=내림) */
const handShift=()=>P.hand&&Number.isFinite(+P.hand.shift)?clamp(Math.round(+P.hand.shift),-6,6):0;
function unload(){stopAll(false);sheetFree();Object.assign(P,{kind:null,id:null,score:null,mr:null,sheet:null,midi:null,meta:null});$i('acPlayer').hidden=true;root.dataset.sheet='';lib();}

/* meta: {src:'idx'|'midi', composer, license, source, midi} · keep: 조옮김·빠르기 그대로(MIDI 트랙만 바꿀 때) */
function setScore(T,title,id,ex,meta,keep){stopAll(false);audio();sheetFree();const tr0=P.tr,tf0=P.tf;
  Object.assign(P,{kind:'score',id,score:T,title,pos:0,tr:ex?0:handShift(),tf:1,loop:null,loopOn:false,res:null,trace:[],judge:[],judged:{},lang:T.lang||'it',ex:!!ex,sheet:null,meta:meta||null,midi:meta&&meta.midi||null});
  if(keep){P.tr=tr0;P.tf=tf0;}else if(!ex&&!handShift()&&meta&&meta.shift)P.tr=clamp(Math.round(meta.shift),-6,6);
  P.E=[...T.acc.map(n=>({...n,v:false})),...T.vocal.map((n,i)=>({...n,v:true,i}))].sort((a,b)=>a.b-b.b);
  $i('acTitle').textContent=title;subUI();
  playerOn();if(window.CS&&CS.ready&&!(CS.ok&&CS.ctx===AU.ctx)){$i('acNow').textContent='피아노 소리 불러오는 중…';CS.ready(AU.ctx,(d,t)=>{if(!P.playing)$i('acNow').textContent=`피아노 소리 불러오는 중… ${d}/${t}`;}).then(()=>{if(!P.playing)nowIdle();}).catch(()=>{$i('acNow').textContent='피아노 소리를 못 불러와서 합성음으로 연주해요';});}
  else nowIdle();}
/* 악보 한 줄 설명: 마디(펼친 수)·박자(바뀜)·빠르기(바뀜)·음역·못갖춘마디·미분음·기준음 */
function subUI(){const T=P.score,e=$i('acSub');if(!T||!e)return;const V=T.vocal.map(n=>n.m),lo=Math.min(...V),hi=Math.max(...V),M=T.measures;
  const ts=[];M.forEach(m=>{const k=m.beats+'/'+m.den;if(ts[ts.length-1]!==k)ts.push(k);});const tp=[];T.tempo.forEach(t=>{const k=Math.round(t.bpm);if(tp[tp.length-1]!==k)tp.push(k);});
  const tsU=[...new Set(ts)],tpU=[...new Set(tp)],micro=V.some(m=>Math.abs(m-Math.round(m))>0.04);
  const bits=[T.unf?`${T.unf.from}마디 → 펼쳐 ${M.length}마디`:`${M.length}마디`,
    tsU.length>1?`박자 ${tsU.slice(0,4).join('·')}${tsU.length>4?'…':''}`:tsU[0],
    tpU.length>1?`빠르기 ${tpU[0]}→${tpU.length>2?'…→':''}${tpU[tpU.length-1]}`:`4분음표=${tpU[0]}`,
    V.length?nk(lo)+'–'+nk(hi):'성부 없음'];
  if(M[0]&&M[0].implicit)bits.push('못갖춘마디');if(micro)bits.push('미분음');if(T.genAcc)bits.push('반주: 기본 화음');
  if(T.src==='midi')bits.push('MIDI');if(P.ex)bits.push('앱 제작진 창작');
  if(P.meta&&P.meta.src==='idx'){if(P.meta.composer)bits.push(P.meta.composer);if(P.meta.shift&&P.tr===P.meta.shift)bits.push(`${vk(shVoice())}에 맞게 반음 ${Math.abs(P.meta.shift)}개 ${P.meta.shift<0?'내림':'올림'}`);if(P.meta.license)bits.push(P.meta.license);}
  e.textContent=bits.filter(Boolean).join(' · ');
  const o=$i('acOrd');if(o){o.hidden=!T.unf;if(T.unf)o.innerHTML=`<b>도돌이표를 펼쳤어요</b><small>연주 순서(원래 마디 번호): ${esc(ordText(T))}</small>`;}}
async function setMr(blob,name,id,keepSheet){stopAll(false);const A=audio();if(P.mrUrl)URL.revokeObjectURL(P.mrUrl);if(!keepSheet)sheetFree();
  Object.assign(P,{kind:'mr',id,score:null,tr:handShift(),tf:1,lang:P.hand&&P.hand.lang||'it',mr:blob,title:name,pos:0,loop:null,loopOn:false,res:null,trace:[],peaks:null,dur:0,mrUrl:URL.createObjectURL(blob),midi:null,meta:null});
  if(!keepSheet)P.sheet=null;
  if(!AU.el){AU.el=new Audio();AU.el.preload='auto';AU.el.crossOrigin='anonymous';try{AU.elSrc=A.ctx.createMediaElementSource(AU.el);}catch(e){AU.elSrc=null;}
    AU.el.addEventListener('ended',()=>{if(P.kind==='mr'&&P.playing)finish();});}
  AU.el.src=P.mrUrl;AU.el.preservesPitch=true;AU.el.mozPreservesPitch=true;AU.el.webkitPreservesPitch=true;
  await new Promise(r=>{const ok=()=>{AU.el.removeEventListener('loadedmetadata',ok);r();};AU.el.addEventListener('loadedmetadata',ok);setTimeout(r,4000);});
  P.dur=isFinite(AU.el.duration)?AU.el.duration:0;
  const ok=await A.wl;if(AU.elSrc&&!AU.shift){if(ok){AU.shift=new AudioWorkletNode(A.ctx,'bc-shift',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});AU.elSrc.connect(AU.shift);AU.shift.connect(AU.acc);}else AU.elSrc.connect(AU.acc);}
  if(P.sheet){$i('acTitle').textContent=P.sheet.name;$i('acSub').textContent=`${P.sheet.kind==='pdf'?'PDF':'사진'} 악보 ${P.sheet.pages.length}쪽 · 반주: ${name} · ${fmtT(P.dur)}`;}
  else{$i('acTitle').textContent=name;$i('acSub').textContent=`내 MR · ${fmtT(P.dur)}`;}
  playerOn();nowIdle();
  /* 파형(전체 모양) */
  try{const buf=await A.ctx.decodeAudioData(await blob.arrayBuffer());const ch=buf.getChannelData(0),W=600,step=Math.max(1,Math.floor(ch.length/W)),pk=new Float32Array(W);
    for(let i=0;i<W;i++){let m=0;for(let j=i*step;j<Math.min(ch.length,(i+1)*step);j+=4)m=Math.max(m,Math.abs(ch[j]));pk[i]=m;}P.peaks=pk;if(!P.dur)P.dur=buf.duration;draw();}catch(e){}}
function playerOn(){$i('acPlayer').hidden=false;$i('acHand').hidden=!P.hand;const sh=P.kind==='sheet';root.dataset.sheet=P.sheet?'1':'';
  if(P.kind!=='score'){const o=$i('acOrd');if(o)o.hidden=true;}
  $i('acListen').hidden=sh;document.querySelector('#accRoot .ac-ctl').hidden=sh;$i('acPos').hidden=sh;
  more();trUI();tfUI();posUI();goUI();$i('acRes').hidden=true;liveUI(true);trkUI();sheetUI();lib();modeUI();draw();
  requestAnimationFrame(()=>scrollTo2($i('acPlayer'),4));}
/* 화면 칸(.views) 안에서 요소가 위에 오게 */
function scrollTo2(el,gap){const sc=document.querySelector('#app .views');if(!sc||!el)return;const d=el.getBoundingClientRect().top-sc.getBoundingClientRect().top-(gap||0);sc.scrollTop=Math.max(0,sc.scrollTop+d);}
function nowIdle(){const n=$i('acNow');if(!n)return;n.className='ac-now';
  n.textContent=P.kind==='score'?(isPro()?'막대 = 악보 음, 선 = 내 음높이. 남성은 한 옥타브 아래로 봐요':'막대가 악보 음, 선이 내 목소리예요'):P.kind==='sheet'?'반주 없이 악보만 보며 불러요. 아래에 내 음높이가 그려져요':(isPro()?'MR 위 내 음높이와 소리 상태를 재요':'반주를 틀고 편하게 불러요');}

/* ---------- 더 맞추기 (구간 반복·카운트인·선율·IPA·반주 크기·녹음·에코 제거) ---------- */
function more(){const b=$i('acMoreB');if(!b)return;const sc=P.kind==='score',M=sc?P.score.measures:[];
  const mopt=sel=>M.map((m,i)=>`<option value="${i}"${i===sel?' selected':''}>${esc(mLab(m))}</option>`).join('');const shOnly=P.kind==='sheet';
  const L=P.loop||{};const ai=sc&&P.loop?measOf(L.a):0,bi=sc&&P.loop?measOf(L.b-0.001):Math.max(0,M.length-1);
  b.innerHTML=`
  ${shOnly?`<p class="bc-small">반주(MR)를 고르면 마디 표시 사이를 되풀이할 수 있어요.</p>`:`<div class="ac-grp"><b class="ac-gh">구간 반복</b>
    ${sc?`<div class="ac-ab"><label>처음<select id="acLa">${mopt(ai)}</select></label><label>끝<select id="acLb">${mopt(bi)}</select></label></div>`
        :`<div class="ac-ab"><button type="button" class="ac-b" id="acSa">A ${L.a!=null?fmtT(L.a):'지금'}</button><button type="button" class="ac-b" id="acSb">B ${L.b!=null?fmtT(L.b):'지금'}</button></div>`}
    <label class="bc-chk"><input type="checkbox" id="acLoop"${P.loopOn?' checked':''}><span>이 구간만 되풀이<small>${sc?'마디를 고르면 그 사이만 돌아요':P.sheet?'A·B를 누르거나, 악보의 마디 표시 두 개를 골라요':'A·B를 재생 중에 눌러 정해요'}</small></span></label></div>`}
  <label class="bc-chk"><input type="checkbox" id="acCnt"${P.count?' checked':''}><span>카운트인<small>시작 전에 한 마디 박을 쳐 줘요</small></span></label>
  ${sc?'':`<label class="ac-num">카운트인 빠르기 <input type="number" id="acBpm" min="40" max="200" step="1" value="${P.mrBpm}" inputmode="numeric"> <small>박/분 (곡의 원래 빠르기)</small></label>`}
  ${sc?`<label class="bc-chk"><input type="checkbox" id="acMel"${P.mel?' checked':''}><span>성부 선율도 피아노로<small>끄면 반주만 나와요</small></span></label>`:''}
  ${sc&&window.BCDiction&&BCDiction.ipa?`<label class="bc-chk"><input type="checkbox" id="acIpa"${P.ipa?' checked':''}><span>가사 아래 발음(IPA)<small>${esc(({it:'이탈리아어',de:'독일어',fr:'프랑스어',la:'라틴어'})[P.lang]||P.lang)}</small></span></label>`:''}
  <label class="ac-num">반주 크기 <input type="range" id="acVol" min="0" max="1.5" step="0.05" value="${AU.acc?AU.acc.gain.value:0.9}" aria-label="반주 크기"></label>
  <label class="bc-chk"><input type="checkbox" id="acRec"${P.rec?' checked':''}><span>부를 때 녹음하기<small>나 › 내 녹음에 저장돼요</small></span></label>
  <label class="bc-chk"><input type="checkbox" id="acRecMix"${P.recMix?' checked':''}><span>녹음에 반주도 섞기</span></label>
  <label class="bc-chk"><input type="checkbox" id="acAec"${P.aec?' checked':''}><span>반주 소리 걸러 듣기<small>스피커로 틀 때. 판정용 마이크에 에코 제거를 켜요</small></span></label>`;
  const on=(id,f)=>{const e=$i(id);if(e)e.onchange=f;};
  on('acLoop',e=>{P.loopOn=e.target.checked;if(P.loopOn&&!P.loop&&sc)setLoopM(0,M.length-1);if(P.loopOn&&!sc&&(!P.loop||P.loop.a==null||P.loop.b==null)){say('A와 B를 먼저 정해 주세요','info');P.loopOn=false;e.target.checked=false;}draw();});
  const lm=()=>{let a=+$i('acLa').value,z=+$i('acLb').value;if(z<a)[a,z]=[z,a];setLoopM(a,z);P.loopOn=true;$i('acLoop').checked=true;draw();};
  on('acLa',lm);on('acLb',lm);
  const sa=$i('acSa');if(sa){sa.onclick=()=>{const t=mrNow();P.loop=Object.assign(P.loop||{},{a:t});if(P.loop.b!=null&&P.loop.b<=t+0.3)P.loop.b=null;more();draw();};
    $i('acSb').onclick=()=>{const t=mrNow();if(!P.loop||P.loop.a==null||t<=P.loop.a+0.3){say('A보다 뒤에서 B를 눌러 주세요','info');return;}P.loop.b=t;P.loopOn=true;more();draw();};}
  on('acCnt',e=>{P.count=e.target.checked;ls.set('bc_acc_count',P.count);});
  on('acBpm',e=>{P.mrBpm=clamp(+e.target.value||90,40,200);ls.set('bc_acc_bpm',P.mrBpm);});
  on('acMel',e=>{P.mel=e.target.checked;ls.set('bc_acc_mel',P.mel);if(AU.mel)AU.mel.gain.setTargetAtTime(P.mel?1:0,AU.ctx.currentTime,0.02);});
  on('acIpa',e=>{P.ipa=e.target.checked;draw();});
  const v=$i('acVol');if(v)v.oninput=()=>{audio();AU.acc.gain.value=+v.value;ls.set('bc_acc_vol',+v.value);};
  on('acRec',e=>{P.rec=e.target.checked;ls.set('bc_acc_rec',P.rec);});
  on('acRecMix',e=>{P.recMix=e.target.checked;ls.set('bc_acc_recmix',P.recMix);});
  on('acAec',e=>{P.aec=e.target.checked;ls.set('bc_acc_aec',P.aec);});}
function setLoopM(a,z){const M=P.score.measures;P.loop={a:M[a].b,b:M[z].b+M[z].len,ma:a,mb:z};const la=$i('acLa'),lb=$i('acLb');if(la)la.value=a;if(lb)lb.value=z;}

function setTr(v){v=clamp(v,-6,6);P.tr=v;trUI();if(P.kind==='mr'&&AU.shift)AU.shift.parameters.get('ratio').setValueAtTime(Math.pow(2,v/12),AU.ctx.currentTime);
  if(P.kind==='mr'&&!AU.shift&&v)say('이 브라우저에서는 MR 조옮김이 안 돼요','warn');
  if(P.kind==='score'&&P.playing){const s=P.sing;P.pos=curBeat();stopAll(false,true);play(s,true);}draw();}
function setTf(v){v=clamp(v,0.5,1.25);P.tf=v;tfUI();if(P.kind==='mr'&&AU.el)AU.el.playbackRate=v;
  if(P.kind==='score'&&P.playing){const s=P.sing;P.pos=curBeat();stopAll(false,true);play(s,true);}}
function trUI(){const o=$i('acTr');if(!o)return;o.textContent=(P.tr>0?'+':'')+P.tr;const n=['','반음','온음','단3도','장3도','완전4도','증4도'][Math.abs(P.tr)];
  $i('acTrS').textContent=P.tr?`${n} ${P.tr>0?'올림':'내림'}`:'원래 조';$i('acTrM').disabled=P.tr<=-6;$i('acTrP').disabled=P.tr>=6;}
function tfUI(){const o=$i('acTf');if(!o)return;o.textContent=P.tf.toFixed(2)+'배';
  $i('acTfS').textContent=P.tf===1?'원래 빠르기':P.kind==='score'?`4분음표=${Math.round(tempoNow(curBeat())*P.tf)}`:(P.tf<1?'느리게':'빠르게');$i('acTfM').disabled=P.tf<=0.5;$i('acTfP').disabled=P.tf>=1.25;}
/* MR(또는 반주 없는 PDF 연습)의 지금 시간(초) */
const mrNow=()=>P.kind==='mr'?(AU.el?(P.playing?AU.el.currentTime:P.pos):0):P.kind==='sheet'?(P.playing?Math.max(0,P.pos0+performance.now()/1000-P.clk0):P.pos):0;
const curBeat=()=>P.kind==='score'&&P.playing&&AU.ctx.currentTime>=P.t0?Math.min(beatOfCtx(AU.ctx.currentTime),P.score.end):P.pos;
function posUI(fromUser){const e=$i('acPos');if(!e)return;let f=0,t=0,tot=0;
  if(P.kind==='sheet'){t=mrNow();$i('acTime').textContent=fmtT(t);return;}
  if(P.kind==='mr'){t=AU.el&&P.playing?AU.el.currentTime:P.pos;tot=P.dur;f=tot?t/tot:0;}
  else if(P.kind==='score'){const b=curBeat();t=secAt(b)/P.tf;tot=secAt(P.score.end)/P.tf;f=b/P.score.end;}
  if(!fromUser)e.value=Math.round(f*1000);e.setAttribute('aria-valuetext',`${fmtT(t)} / ${fmtT(tot)}`);
  const m=P.kind==='score'?` · ${esc(mLab(P.score.measures[measOf(curBeat())],1))}`:'';$i('acTime').innerHTML=`${fmtT(t)} / ${fmtT(tot)}${m}`;}

/* =========================================================
   재생 (악보: 일정표에 미리 넣기 / MR: audio 요소)
   ========================================================= */
async function play(sing,noCount){const A=audio();await ctxReady();const c=A.ctx;P.playing=true;P.sing=!!sing;P.pass=0;P.trace=[];P.endAt=0;
  if(A.mel)A.mel.gain.value=P.mel?1:0;
  if(P.kind==='score'){const T=P.score;let b0=P.pos;if(P.loopOn&&P.loop&&(b0<P.loop.a-1e-6||b0>=P.loop.b-1e-6))b0=P.loop.a;if(b0>=T.end-1e-6)b0=0;
    /* 마디 처음으로 맞춤 */
    const mi=measOf(b0);if(Math.abs(T.measures[mi].b-b0)<0.26)b0=T.measures[mi].b;
    let start=c.currentTime+0.12;
    if(P.count&&!noCount){const M=T.measures[mi],iv=60/(tempoNow(b0)*P.tf)*4/M.den;for(let k=0;k<M.beats;k++)click(c,start+k*iv,k===0);start+=M.beats*iv;}
    P.t0=start;P.b0=b0;P.ei=P.E.findIndex(e=>e.b>=b0-1e-6);if(P.ei<0)P.ei=P.E.length;P.startAt=start;
    clearInterval(P.timer);P.timer=setInterval(sched,40);sched();}
  else if(P.kind==='mr'){const el=AU.el;el.playbackRate=P.tf;let t=P.pos;if(P.loopOn&&P.loop&&P.loop.b!=null&&(t<P.loop.a||t>=P.loop.b))t=P.loop.a;if(t>=P.dur-0.2)t=0;el.currentTime=t;
    if(AU.shift)AU.shift.parameters.get('ratio').setValueAtTime(Math.pow(2,P.tr/12),c.currentTime);
    let wait=0;if(P.count&&!noCount){const iv=60/(P.mrBpm*P.tf);for(let k=0;k<4;k++)click(c,c.currentTime+0.12+k*iv,k===0);wait=0.12+4*iv;}
    P.startAt=c.currentTime+wait;clearTimeout(P.mrT);P.mrT=setTimeout(()=>{if(!P.playing)return;el.play().catch(e=>{say('MR을 재생하지 못했어요','bad');stopAll(false);});},wait*1000);
    clearInterval(P.timer);P.timer=setInterval(mrTick,30);}
  else if(P.kind==='sheet'){/* 반주 없이: 부른 시간만 센다 */let wait=0;if(P.count&&!noCount){const iv=60/(P.mrBpm*P.tf);for(let k=0;k<4;k++)click(c,c.currentTime+0.12+k*iv,k===0);wait=0.12+4*iv;}
    P.pos0=0;P.clk0=performance.now()/1000+wait;P.startAt=c.currentTime+wait;clearInterval(P.timer);}
  goUI();loop();}
function sched(){if(!P.playing||P.kind!=='score')return;const c=AU.ctx,T=P.score,now=c.currentTime,hz=now+0.35,off=offs(),oc=octShift();
  for(;;){const endB=P.loopOn&&P.loop?P.loop.b:T.end;
    while(P.ei<P.E.length&&P.E[P.ei].b<endB-1e-6){const e=P.E[P.ei],t=ctxOfBeat(e.b);if(t>hz)break;
      const d=Math.max(0.08,(secAt(Math.min(e.b+e.d,endB))-secAt(e.b))/P.tf),m=e.m+P.tr;
      if(t>=now-0.02){if(e.v){pnote(c,AU.mel,m,t,d*0.96,0.62);P.judge.push({i:e.i,t0:t+off,t1:t+d+off,m:m+oc,pass:P.pass,done:false});}
        else{pnote(c,AU.acc,m,t,d*0.98,0.42);P.accOn.push({t0:t+off,t1:t+d+0.25+off,m:m+oc});}}
      P.ei++;}
    const tEnd=ctxOfBeat(endB);
    if(P.ei<P.E.length&&P.E[P.ei].b<endB-1e-6)break;
    if(tEnd>hz)break;
    if(P.loopOn&&P.loop){P.prevMap={t0:P.t0,b0:P.b0};P.t0=tEnd;P.b0=P.loop.a;P.ei=P.E.findIndex(e=>e.b>=P.loop.a-1e-6);if(P.ei<0)P.ei=P.E.length;P.pass++;P.wrapAt=tEnd;continue;}
    if(!P.endAt)P.endAt=tEnd;break;}
  if(P.wrapAt&&now>=P.wrapAt){P.wrapAt=0;P.trace=[];}
  if(P.endAt&&now>P.endAt+0.35)finish();
  const cut=performance.now()/1000-12;while(P.accOn.length&&P.accOn[0].t1<cut)P.accOn.shift();}
function mrTick(){if(!P.playing||P.kind!=='mr')return;const el=AU.el;
  if(P.loopOn&&P.loop&&P.loop.b!=null&&el.currentTime>=P.loop.b){el.currentTime=P.loop.a;P.pass++;P.trace=[];}}
/* 멈추기: keepPos면 지금 자리를 기억 */
function stopAll(showRes,keepPos){const was=P.playing;if(P.kind==='score'&&was)P.pos=keepPos?curBeat():P.pos;
  if(P.kind==='mr'&&AU.el){if(keepPos||was)P.pos=AU.el.currentTime;try{AU.el.pause();}catch(e){}}
  if(P.kind==='sheet')P.pos=0;
  clearInterval(P.timer);clearTimeout(P.mrT);P.playing=false;
  if(was&&AU.ctx){/* 예약된 피아노 음 끊기: 버스를 잠깐 껐다 새로 */const c=AU.ctx;[AU.acc,AU.mel].forEach(g=>{try{g.disconnect();}catch(e){}});
    const acc=c.createGain();acc.gain.value=AU.acc.gain.value;acc.connect(AU.bus);const mel=c.createGain();mel.gain.value=P.mel?1:0;mel.connect(AU.bus);
    if(AU.shift){try{AU.shift.disconnect();}catch(e){}AU.shift.connect(acc);}else if(AU.elSrc){try{AU.elSrc.disconnect();}catch(e){}AU.elSrc.connect(acc);}
    AU.acc=acc;AU.mel=mel;}
  const sang=P.sing;if(P.sing)singEnd(showRes);P.sing=false;goUI();if(!keepPos)posUI();draw();return sang;}
function finish(){if(P.kind==='score'){P.pos=P.loopOn&&P.loop?P.loop.a:0;}else P.pos=P.loopOn&&P.loop?P.loop.a:0;const s=P.sing;
  if(P.kind==='mr'&&AU.el){try{AU.el.pause();}catch(e){}}clearInterval(P.timer);P.playing=false;if(s)singEnd(true);P.sing=false;goUI();posUI();draw();}
function goUI(){const g=$i('acGo'),l=$i('acListen');if(!g)return;g.textContent=P.sing?'멈추고 결과 보기':P.kind==='sheet'?'악보 보며 부르기':'반주 틀고 부르기';if(!P.sing)liveUI(true);
  g.classList.toggle('on',P.sing);l.textContent=P.playing&&!P.sing?'반주 멈추기':'반주만 듣기';l.hidden=P.sing||P.kind==='sheet';}

/* =========================================================
   부르기: 마이크 · 판정 · 녹음
   ========================================================= */
const SE={iv:0,aec:null,aecFr:[],aecT:0,mr:null,chunks:[],recDest:null,micSrc:null,t0:0,lo:null,hi:null,tally:{},n:0,pz:0,regs:{},fr:[],lastT:0,excl:0,tot:0,mids:[]};
async function startSing(){if(!P.kind)return;const ok=await startMic();if(!ok)return;audio();
  Object.assign(SE,{fr:[],lastT:performance.now()/1000,lo:null,hi:null,tally:{},n:0,pz:0,regs:{},excl:0,tot:0,mids:[],t0:performance.now()/1000});
  P.judge=[];P.accOn=[];P.res=null;P.judged={};$i('acRes').hidden=true;
  if(P.aec)await aecOn();
  if(P.rec)recStart();
  clearInterval(SE.iv);SE.iv=setInterval(singTick,100);
  if(!ls.get('bc_acc_ear',0)){ls.set('bc_acc_ear',1);say('이어폰을 끼면 반주 소리가 마이크에 덜 섞여요','info',4200);}
  await play(true);}
async function aecOn(){try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false,channelCount:1}});
    const c=AU.ctx,src=c.createMediaStreamSource(st),A=new Analyzer(c.sampleRate);A.adaptive=true;const an=c.createAnalyser();an.fftSize=A.N;an.smoothingTimeConstant=0;src.connect(an);const buf=new Float32Array(A.N);
    const tOff=(A.N/4)/c.sampleRate+0.01;SE.aecFr=[];SE.aec={st,iv:setInterval(()=>{an.getFloatTimeDomainData(buf);const f=A.frame(buf),now=performance.now()/1000;f.t=now-tOff;SE.aecFr.push(f);while(SE.aecFr.length&&now-SE.aecFr[0].t>8)SE.aecFr.shift();},20)};}
  catch(e){SE.aec=null;say('에코 제거 마이크를 못 열어서 보통 마이크로 재요','warn');}}
function aecOff(){if(SE.aec){clearInterval(SE.aec.iv);try{SE.aec.st.getTracks().forEach(t=>t.stop());}catch(e){}SE.aec=null;}}
function recStart(){if(typeof MediaRecorder==='undefined'||!S.stream)return;const c=AU.ctx;try{SE.recDest=c.createMediaStreamDestination();SE.micSrc=c.createMediaStreamSource(S.stream);SE.micSrc.connect(SE.recDest);
    if(P.recMix){SE.mixG=c.createGain();SE.mixG.gain.value=0.6;AU.bus.connect(SE.mixG);SE.mixG.connect(SE.recDest);}
    SE.chunks=[];SE.mr=new MediaRecorder(SE.recDest.stream);SE.mr.ondataavailable=e=>{if(e.data&&e.data.size)SE.chunks.push(e.data);};SE.mr.start(500);SE.recT0=performance.now();}
  catch(e){SE.mr=null;say('이 브라우저는 녹음을 못 해요','warn');}}
function recStop(quiet){const mr=SE.mr;if(!mr)return Promise.resolve(null);SE.mr=null;return new Promise(res=>{mr.onstop=async()=>{
    try{SE.micSrc.disconnect();}catch(e){}try{if(SE.mixG){AU.bus.disconnect(SE.mixG);SE.mixG.disconnect();SE.mixG=null;}}catch(e){}
    const blob=new Blob(SE.chunks,{type:mr.mimeType||'audio/webm'}),dur=(performance.now()-SE.recT0)/1000;
    const o={ts:Date.now(),dur:+dur.toFixed(1),type:blob.type,blob,where:'반주 연습실 · '+P.title+(P.tr?` (${P.tr>0?'+':''}${P.tr})`:'')+(P.recMix?' · 반주 섞음':''),voice:window.PartCfg?PartCfg.label():'',lo:SE.lo,hi:SE.hi,clip:false};
    let saved=false;try{if(window.BC&&BC.DB){await BC.DB.put(o);saved=true;}}catch(e){}
    /* 결과를 보일 때는 알림(아래쪽 토스트)이 고칠 음 목록을 가리므로, 결과 칸 안에 한 줄로 적는다 */
    const msg=saved?`녹음을 저장했어요 (${dur.toFixed(0)}초) — 나 › 내 녹음`:'녹음을 저장하지 못했어요';
    if(quiet){P.recMsg={ok:saved,t:msg};const e=$i('acRecMsg');if(e){e.hidden=false;e.className='ac-recmsg'+(saved?'':' warn');e.textContent=msg;}}else say(msg,saved?'good':'warn',3800);res(saved);};try{mr.stop();}catch(e){res(null);}});}
/* 최근 마이크 프레임(에코 제거를 고르면 그 마이크) */
const srcFr=()=>SE.aec?SE.aecFr:S.live;
function singTick(){if(!P.sing)return;const now=performance.now()/1000;
  for(const f of srcFr()){if(f.t<=SE.lastT)continue;SE.lastT=f.t;SE.fr.push(f);
    if(f.voiced&&f.f0){const mm=tMidi(f.f0);const st=stateAt(f.t,f.f0);SE.tot++;if(st.excl){SE.excl++;continue;}
      SE.mids.push(mm);SE.lo=SE.lo==null?mm:Math.min(SE.lo,mm);SE.hi=SE.hi==null?mm:Math.max(SE.hi,mm);if(window.PartCfg&&PartCfg.inPass(mm))SE.pz++;
      const b=P.kind==='score'?beatOfCtx(f.t-offs()):mrNow();P.trace.push({x:b,m:mm,c:st.c});}}
  while(SE.fr.length&&now-SE.fr[0].t>40)SE.fr.shift();if(P.trace.length>4000)P.trace.splice(0,1000);
  /* 끝난 음 판정 */
  if(P.kind==='score')for(const j of P.judge){if(j.done||now<j.t1+0.2)continue;j.done=true;judgeNote(j);}
  /* 실시간 분석 상태(성구·문제) 모으기 */
  let r=null;try{r=typeof liveCore==='function'?liveCore():null;}catch(e){}
  if(r){SE.n++;try{probs(r).forEach(([lv,t,fx])=>{if(lv!=='good')SE.tally[t]=[(SE.tally[t]||[0])[0]+1,fx,lv];});}catch(e){}}
  liveUI();}
/* 이 순간 판정할 음과 비교: 반주 음과 같은 소리면 뺀다 */
function curTarget(t){for(let k=P.judge.length-1;k>=0;k--){const j=P.judge[k];if(t>=j.t0-0.05&&t<=j.t1+0.05)return j;if(j.t1<t-2)break;}return null;}
/* hz: 내 소리(Hz). cent는 기준음·조율(BCTuning)에 맞춘 그 음의 Hz와 비교 */
function stateAt(t,hz){const j=P.kind==='score'?curTarget(t):null;let c=null;if(j)c=centsTo(hz,j.m);const mm=tMidi(hz);
  if(P.kind==='score'&&(!j||Math.abs(c)>60)){const a=P.accOn.find(a=>t>=a.t0&&t<=a.t1&&(Math.abs(mm-a.m)<0.4||Math.abs(mm-(a.m-octShift()))<0.4));if(a)return{excl:true};}
  return{c,j};}
function judgeNote(j){const fr=SE.fr.filter(f=>f.voiced&&f.f0&&f.t>=j.t0-0.3&&f.t<=j.t1);const dur=j.t1-j.t0;
  const core=fr.filter(f=>f.t>=j.t0+Math.min(0.12,dur*0.25)&&f.t<=j.t1-Math.min(0.05,dur*0.1)).map(f=>({t:f.t,c:centsTo(f.f0,j.m),hz:f.f0})).filter(x=>Math.abs(x.c)<300&&!stateAt(x.t,x.hz).excl);
  const R={i:j.i,m:j.m,pass:j.pass,c:null,st:'miss',on:null,tm:null};
  if(core.length>=Math.max(2,Math.min(6,dur*12))){R.c=med(core.map(x=>x.c));R.st=Math.abs(R.c)<=25?'ok':R.c>0?'hi':'lo';
    /* 들어온 때: 목표 음 ±60 cent 소리가 두 프레임 이어진 첫 때 */
    const n=P.score.vocal[j.i],prev=P.score.vocal[j.i-1],same=prev&&Math.abs(prev.m-n.m)<0.01&&Math.abs(prev.b+prev.d-n.b)<0.02;
    if(!same){const ok=fr.filter(f=>{const c=Math.abs(centsTo(f.f0,j.m));return f.t<j.t0?c<35:c<60;});/* 시작 전 소리는 더 좁게(앞 음의 흔들림을 '일찍'으로 오인하지 않게) */for(let k=0;k+1<ok.length;k++){if(ok[k+1].t-ok[k].t<0.06){R.on=ok[k].t-j.t0;break;}}
      if(R.on!=null)R.tm=R.on>0.18?'late':R.on<-0.14?'early':'ok';}}
  (P.judged=P.judged||{})[j.i]=R;}

/* 실시간 분석 줄: 초보자 한 줄 / 전문가 수치 */
let liveT=0;
function liveUI(force){const box=$i('acLive'),now=$i('acNow');if(!box)return;const t=performance.now();if(!force&&t-liveT<180)return;liveT=t;
  if(!P.sing){box.innerHTML=P.kind?`<p class="bc-small">${isPro()?'부르는 동안 성구 추정·F1·울림·눌림·전환 구간을 여기 보여 줘요':'부르는 동안 고칠 점을 한 줄로 알려 줘요'}</p>`:'';if(force)nowIdle();return;}
  const fr=srcFr(),nowS=t/1000,rec=fr.filter(f=>nowS-f.t<0.6);const v=rec.filter(f=>f.voiced&&f.f0);
  let r=null;try{r=typeof liveCore==='function'?liveCore():null;}catch(e){}
  const pro=isPro(),last=v[v.length-1];
  /* 지금 음: 악보 음과 비교 */
  if(last){const mm=tMidi(last.f0),st=stateAt(last.t,last.f0);
    if(st.excl){now.className='ac-now';now.textContent='반주 소리로 보여 판정에서 뺐어요';}
    else if(st.j){const c=st.c,cls=Math.abs(c)<=25?'ok':Math.abs(c)<=50?'warn':'bad',w=Math.abs(c)<=25?'맞음':c>0?'높음':'낮음';
      now.className='ac-now '+cls;now.innerHTML=pro?`<b>${esc(nkx(st.j.m))}</b> 목표 · 내 소리 ${esc(nk(mm))} <b>${c>0?'+':''}${Math.round(c)} cent</b> · ${w}`:`<b>${w}</b> ${Math.abs(c)<=25?'— 그대로 가요':c>0?'— 조금 내려요':'— 조금 올려요'}`;}
    else{now.className='ac-now';now.innerHTML=`지금 ${esc(nk(mm))}${pro?` · ${last.f0.toFixed(1)} Hz`:''}`;}}
  else if(P.playing&&AU.ctx&&AU.ctx.currentTime<P.startAt){now.className='ac-now';now.textContent='박에 맞춰 준비…';}
  else{now.className='ac-now';now.textContent='부르면 여기에 음이 떠요';}
  /* 분석 */
  const reg=window.A2&&A2.regOf&&v.length>=5?A2.regOf(rec,{min:5,noRel:true}):null,f1=window.A2&&A2.f1Of?A2.f1Of(rec):null;
  const P0=r&&typeof probs==='function'?probs(r):[],mm=last?tMidi(last.f0):null,inP=mm!=null&&window.PartCfg&&PartCfg.inPass(mm);
  if(!pro){const top=P0.find(x=>x[0]!=='good'&&!/음이 조금/.test(x[1]));let line;
    if(!last)line='';else if(top)line=`<b>${esc(top[1])}</b> — ${esc(top[2])}`;else if(f1&&f1.st==='below')line='<b>높은 음이에요</b> — 입을 세로로 더 열어요';
    else if(inP)line='<b>소리가 바뀌는 구간</b> — 가볍게, 모음은 둥글게';else line='<b>좋아요</b> — 이 느낌 그대로';
    box.innerHTML=line?`<p class="ac-one">${line}</p>`:'';return;}
  const REGN={chest:'가슴',mix:'믹스',fals:'가성'};
  const tiles=[];
  tiles.push(['성구',reg?(reg.k?`${REGN[reg.k]} 추정`:'판정 쉼'):'—',reg&&reg.k?`H1−H2 ${reg.h12.toFixed(1)} dB · 기울기 ${reg.tilt.toFixed(0)}`:reg&&reg.why?reg.why:'']);
  if(f1)tiles.push(['F1',`약 ${Math.round(f1.F1)} Hz`,{tuned:'음에 맞음',near:'거의 맞음',below:'음보다 낮음 → 입 열기',above:'음보다 위'}[f1.st]]);
  if(r)tiles.push(['울림',r.ringOff?'판정 쉼':`${r.rg.toFixed(1)} dB`,r.ringOff?'높은 음':r.rg<=-22?'약함':'좋음']);
  if(r)tiles.push(['성대',r.st.folds==='pressed'?'눌림':r.st.folds==='breathy'?'숨 섞임':'균형',`H1−H2 ${r.h.toFixed(1)} dB`]);
  tiles.push(['전환 구간',inP?'안':'밖',window.PartCfg?PartCfg.pass().map(p=>noteName(p.lo)+'–'+noteName(p.hi)).join(' · '):'']);
  if(SE.tot>20&&SE.excl/SE.tot>0.05)tiles.push(['반주 섞임',`${Math.round(SE.excl/SE.tot*100)}%`,'판정에서 뺌 · 이어폰 권장']);
  box.innerHTML=`<div class="ac-tiles">${tiles.map(([k,v,s])=>`<div class="ac-tile"><small>${esc(k)}</small><b>${esc(v)}</b><small>${esc(s||'')}</small></div>`).join('')}</div>`;}

async function singEnd(show){clearInterval(SE.iv);singTick0();aecOff();P.recMsg=null;const willRec=!!SE.mr;
  if(show){results();if(willRec)recMsgUI('녹음 저장하는 중…');}
  await recStopSafe(!!show);}
function recMsgUI(t){const e=$i('acRecMsg');if(e){e.hidden=false;e.className='ac-recmsg';e.textContent=t;}}
function singTick0(){/* 남은 판정 마저 */if(P.kind==='score')for(const j of P.judge){if(j.done)continue;j.done=true;if(performance.now()/1000>j.t0+0.15)judgeNote(j);}}
function recStopSafe(q){return recStop(q).catch(()=>null);}

/* =========================================================
   결과: 마디·음별, 틀린 음 목록, 이 마디 반복
   ========================================================= */
const RM=()=>`<p class="ac-recmsg${P.recMsg&&!P.recMsg.ok?' warn':''}" id="acRecMsg"${P.recMsg?'':' hidden'}>${P.recMsg?esc(P.recMsg.t):''}</p>`;
function results(){const box=$i('acRes');if(!box)return;const pro=isPro();
  if(P.kind==='score'){const J=P.judged||{},T=P.score,L=Object.values(J);
    if(L.length<2){box.hidden=false;box.innerHTML=`<h3>부른 결과</h3>${RM()}<p class="bc-small">소리가 거의 안 잡혔어요. 마이크 가까이에서 다시 불러 보세요.</p>`;return;}
    const ok=L.filter(r=>r.st==='ok').length,late=L.filter(r=>r.tm==='late').length,early=L.filter(r=>r.tm==='early').length,miss=L.filter(r=>r.st==='miss').length;
    const byM={};L.forEach(r=>{const n=T.vocal[r.i],k=n.meas;(byM[k]=byM[k]||[]).push(r);});
    const mk=Object.keys(byM).map(Number).sort((a,b)=>a-b);
    const bad=L.filter(r=>r.st==='hi'||r.st==='lo'||r.tm==='late'||r.tm==='early'||r.st==='miss').sort((a,b)=>a.i-b.i);
    const lyr=i=>{const n=T.vocal[i];return n.lyr?`'${n.lyr}'`:'';};
    const pct=Math.round(ok/L.length*100);P.res={pct,n:L.length};
    box.hidden=false;box.className='ac-res '+(pct>=80?'good':'fix');
    box.innerHTML=`<h3>부른 결과</h3>${RM()}
      <p class="ac-big"><b>${pct}%</b> <span>음 ${L.length}개 중 ${ok}개 맞음</span></p>
      <p class="bc-small">${late?`늦게 들어옴 ${late} · `:''}${early?`일찍 들어옴 ${early} · `:''}${miss?`소리 없음 ${miss} · `:''}${P.tr?`조옮김 ${P.tr>0?'+':''}${P.tr} · `:''}${P.tf!==1?`빠르기 ${P.tf.toFixed(2)}배 · `:''}${SE.lo!=null?`${nk(SE.lo)}–${nk(SE.hi)}`:''}</p>
      <div class="ac-meas" role="list" aria-label="마디별 결과. 누르면 그 마디를 되풀이해요">${mk.map(k=>{const R=byM[k],g=R.filter(r=>r.st==='ok'&&r.tm!=='late'&&r.tm!=='early').length,cls=g===R.length?'ok':g>=R.length/2?'warn':'bad';
        return`<button type="button" role="listitem" class="ac-m ${cls}" data-m="${k}" aria-label="${esc(mLab(T.measures[k]))} ${g}/${R.length} 맞음, 되풀이하기"><b>${esc(T.measures[k].n)}</b><small>${T.measures[k].occ>1?T.measures[k].occ+'번째 ':''}${g}/${R.length}</small></button>`;}).join('')}</div>
      ${bad.length?`<h4 class="ac-h">고칠 음 ${bad.length}개</h4><ul class="ac-bad">${bad.slice(0,pro?20:6).map(r=>{const n=T.vocal[r.i],what=r.st==='miss'?'소리가 안 잡혔어요':r.st==='ok'?'음은 맞음':`${pro?`${r.c>0?'+':''}${Math.round(r.c)} cent `:''}${r.st==='hi'?'높아요':'낮아요'}`;
          const tm=r.tm==='late'?` · 늦게${pro&&r.on!=null?` ${r.on.toFixed(2)}초`:''}`:r.tm==='early'?` · 일찍${pro&&r.on!=null?` ${(-r.on).toFixed(2)}초`:''}`:'';
          return`<li><span><b>${esc(mLab(T.measures[n.meas]))} ${esc(lyr(r.i))}</b> ${esc(nkx(r.m))}<small>${esc(what+tm)}</small></span><button type="button" class="bc-tl" data-m="${n.meas}">이 마디 반복</button></li>`;}).join('')}</ul>`:'<p class="ac-one"><b>틀린 음이 없어요</b> — 빠르기를 올려 보세요</p>'}
      ${pro?resExtra():''}`;
    box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=+b.dataset.m;stopAll(false);setLoopM(k,k);P.loopOn=true;more();P.pos=P.loop.a;draw();startSing();});}
  else{if(SE.n<4&&!SE.mids.length){box.hidden=false;box.innerHTML=`<h3>부른 결과</h3>${RM()}<p class="bc-small">소리가 거의 안 잡혔어요.</p>`;return;}
    const top=Object.entries(SE.tally).filter(([k,v])=>v[0]/Math.max(1,SE.n)>=0.15).sort((a,b)=>b[1][0]-a[1][0]);
    box.hidden=false;box.className='ac-res '+(top.length?'fix':'good');
    box.innerHTML=`<h3>부른 결과</h3>${RM()}<p class="ac-one"><b>${esc(top.length?top[0][0]:'고칠 점이 거의 없었어요')}</b><small>${esc(top.length?top[0][1][1]:'이 느낌을 기억하세요')}</small></p>
      ${P.sheet?'<p class="bc-small">PDF·사진 악보는 음마다 채점하지 않아요. 소리 상태와 음역만 봐요.</p>':''}
      <p class="bc-small">${SE.lo!=null?`${nk(SE.lo)}–${nk(SE.hi)} · `:''}${SE.mids.length?`소리가 바뀌는 구간 ${Math.round(SE.pz/SE.mids.length*100)}%`:''}${P.tr?` · 조옮김 ${P.tr>0?'+':''}${P.tr}`:''}</p>
      ${top.length>1?`<ul class="ac-bad">${top.slice(1,4).map(([k,v])=>`<li><span><b>${esc(k)}</b><small>${esc(v[1])}</small></span></li>`).join('')}</ul>`:''}
      ${P.loop&&P.loop.b!=null?`<button type="button" class="bc-tl" id="acAgain">A–B 구간 다시 부르기</button>`:''}${pro?resExtra():''}`;
    const a=$i('acAgain');if(a)a.onclick=()=>{P.loopOn=true;more();P.pos=P.loop.a;startSing();};}
  requestAnimationFrame(()=>scrollTo2(box,8));}
function resExtra(){const top=Object.entries(SE.tally).sort((a,b)=>b[1][0]-a[1][0]).slice(0,3);
  return`<details class="ac-det"><summary>소리 상태 (실시간 분석 모음)</summary><ul class="bc-sumlist">${top.length?top.map(([k,v])=>`<li><b>${esc(k)}</b> ${Math.round(v[0]/Math.max(1,SE.n)*100)}% — ${esc(v[1])}</li>`).join(''):'<li>눌림·숨 섞임·울림 문제가 거의 없었어요</li>'}
    <li>전환 구간 안에서 부른 비율 ${SE.mids.length?Math.round(SE.pz/SE.mids.length*100):0}%</li>${SE.tot?`<li>반주 소리로 보여 판정에서 뺀 소리 ${Math.round(SE.excl/SE.tot*100)}%</li>`:''}</ul></details>`;}

/* =========================================================
   그리기: 피아노롤(악보) / 파형(MR) + 내 음높이
   ========================================================= */
function loop(){cancelAnimationFrame(P.raf);const step=()=>{if(app.dataset.v!=='accomp'){P.raf=0;return;}draw();posUI();if(P.playing&&P.kind==='mr')P.pos=AU.el.currentTime;if(P.sheet)sheetTick();
    if(P.playing||P.sing)P.raf=requestAnimationFrame(step);else P.raf=0;};P.raf=requestAnimationFrame(step);}
function draw(){const cv=$i('acRoll');if(!cv||!P.kind||cv.offsetParent===null)return;const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
  const ink=cssv('--text','#222'),ink3=cssv('--text3','#666'),line=cssv('--line','#bbb'),acc=cssv('--accent-data',ink),good=cssv('--good','green'),bad=cssv('--bad','red'),warn=cssv('--warn','orange'),band=cssv('--band','rgba(0,0,0,.1)'),bg=cssv('--surface','#fff');
  const fs=fsPx('--fs-small'),fb=fsPx('--fs-body'),font=cssv('--font-body','sans-serif');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  if(P.kind==='score')drawRoll(g,w,h,{ink,ink3,line,acc,good,bad,warn,band,fs,fb,font});else drawWave(g,w,h,{ink,ink3,line,acc,good,bad,warn,band,fs,fb,font});}
const IPAC=new Map();
const colC=(c,K)=>c==null?K.acc:Math.abs(c)<=25?K.good:Math.abs(c)<=50?K.warn:K.bad;
function drawRoll(g,w,h,K){const T=P.score,oc=octShift(),V=T.vocal.map(n=>({...n,mm:n.m+P.tr+oc}));if(!V.length){g.fillStyle=K.ink3;g.font=`${K.fb}px ${K.font}`;g.fillText('성부 음을 찾지 못했어요',12,h/2);return;}
  let lo=Math.min(...V.map(n=>n.mm))-2,hi=Math.max(...V.map(n=>n.mm))+2;if(hi-lo<12){const c=(hi+lo)/2;lo=c-6;hi=c+6;}
  const lyrH=K.fs*1.5*(P.ipa?2:1)+6,topH=K.fs+8,ph=h-lyrH-topH,Y=m=>topH+(hi-m)/(hi-lo)*ph,rowH=ph/(hi-lo);
  const cur=curBeat(),M=T.measures,mi=measOf(cur),mlen=M[mi].len||4,ppb=clamp(w/(mlen*2.4),18,140),px0=w*0.22,X=b=>px0+(b-cur)*ppb;
  /* 전환 구간 띠 */
  if(window.PartCfg){g.fillStyle=K.band;PartCfg.pass().forEach(p=>{const y1=Y(p.hi+0.5),y2=Y(p.lo-0.5);if(y2>topH&&y1<topH+ph)g.fillRect(0,Math.max(topH,y1),w,Math.min(topH+ph,y2)-Math.max(topH,y1));});
    if(window.A2&&A2.bands){try{g.save();g.beginPath();g.rect(0,topH,w,ph);g.clip();A2.bands(g,m=>Y(m),w);g.restore();}catch(e){}}}
  /* 도(C) 줄과 음 이름 */
  g.strokeStyle=K.line;g.lineWidth=1;g.font=`${K.fs}px ${K.font}`;g.fillStyle=K.ink3;
  for(let m=Math.ceil(lo);m<=hi;m++){if(((m%12)+12)%12===0){const y=Y(m);g.globalAlpha=0.7;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();g.globalAlpha=1;g.fillText(noteName(m),4,y-3);}}
  /* 구간 반복 */
  if(P.loopOn&&P.loop){g.fillStyle=K.acc;g.globalAlpha=0.08;g.fillRect(X(P.loop.a),topH,X(P.loop.b)-X(P.loop.a),ph);g.globalAlpha=1;}
  /* 마디 줄과 번호 */
  /* 도돌이표로 되돌아간 자리는 굵은 겹줄, 두 번째 도는 마디는 번호 옆에 (2) */
  M.forEach(m=>{const x=X(m.b);if(x<-2||x>w+2)return;if(m.jump){g.strokeStyle=K.acc;g.lineWidth=2;g.beginPath();g.moveTo(x-2,topH);g.lineTo(x-2,topH+ph);g.moveTo(x+1.5,topH);g.lineTo(x+1.5,topH+ph);g.stroke();g.lineWidth=1;}
    else{g.strokeStyle=K.ink3;g.globalAlpha=0.5;g.beginPath();g.moveTo(x,topH);g.lineTo(x,topH+ph);g.stroke();g.globalAlpha=1;}
    g.fillStyle=m.jump?K.acc:K.ink3;g.font=`${m.jump?'bold ':''}${K.fs}px ${K.font}`;g.fillText(m.n+(m.occ>1?`(${m.occ})`:''),x+4,K.fs);g.font=`${K.fs}px ${K.font}`;});
  /* 음 막대 + 판정 표시 + 가사 */
  const J=P.judged||{};let lyrEnd=-1e9;const ipaOn=P.ipa&&window.BCDiction&&BCDiction.ipa;let word=null;
  V.forEach((n,i)=>{const x1=X(n.b),x2=X(n.b+n.d);if(n.syl==='begin'||n.syl==='single'||!n.syl)word={i,x:x1,t:''};if(word&&n.lyr)word.t+=n.lyr;
    if(ipaOn&&word&&(n.syl==='end'||n.syl==='single'||!n.syl)&&word.t){const wx=word.x;if(wx>-80&&wx<w){const ik=P.lang+'|'+word.t;let ip=IPAC.get(ik);if(ip==null){ip='';try{ip=BCDiction.ipa(word.t,P.lang)||'';}catch(e){}IPAC.set(ik,ip);}g.fillStyle=K.ink3;g.font=`${K.fs}px ${K.font}`;g.fillText(ip?'['+ip+']':'',Math.max(2,wx),h-4);}word=null;}
    if(x2<0||x1>w)return;const y=Y(n.mm),r=J[i];
    g.fillStyle=r?(r.st==='ok'?K.good:r.st==='miss'?K.ink3:K.bad):K.ink;g.globalAlpha=r?0.85:(n.b+n.d<cur?0.35:0.8);
    g.fillRect(x1+1,y-rowH*0.42,Math.max(3,x2-x1-2),Math.max(4,rowH*0.84));g.globalAlpha=1;
    if(r&&r.st!=='ok'&&r.st!=='miss'){g.fillStyle=K.bad;g.font=`bold ${K.fs}px ${K.font}`;g.fillText(r.st==='hi'?'↑':'↓',x1+3,y-rowH*0.5-2);}
    if(n.lyr){g.fillStyle=K.ink;g.font=`${K.fs}px ${K.font}`;const tx=n.lyr+(n.syl==='begin'||n.syl==='middle'?'-':''),lx=Math.max(x1+1,lyrEnd+K.fs*0.4);g.fillText(tx,lx,h-lyrH+K.fs+2);lyrEnd=lx+g.measureText(tx).width;}
    else{g.fillStyle=K.ink3;g.font=`${K.fs}px ${K.font}`;g.fillText('–',x1+1,h-lyrH+K.fs+2);}});
  /* 내 음높이 선 */
  g.lineWidth=3;g.lineCap='round';let pv=null;for(const p of P.trace){const x=X(p.x),y=Y(p.m);if(x<0||x>w||p.m<lo-1||p.m>hi+1){pv=null;continue;}
    if(pv&&Math.abs(pv.x-x)<ppb*0.3&&Math.abs(pv.y-y)<rowH*3){g.strokeStyle=colC(p.c,K);g.beginPath();g.moveTo(pv.x,pv.y);g.lineTo(x,y);g.stroke();}pv={x,y};}
  /* 지금 자리 */
  g.strokeStyle=K.acc;g.lineWidth=2;g.beginPath();g.moveTo(px0,topH-2);g.lineTo(px0,topH+ph+2);g.stroke();}
/* MR 파형(위) + 내 음높이(아래). PDF·사진 악보와 함께일 때는 음높이 칸을 크게, 반주 없는 PDF 연습은 음높이만 */
function drawWave(g,w,h,K){const dur=P.dur||1,t=mrNow(),X=s=>s/dur*w,only=P.kind==='sheet',wf=only?0:P.sheet?0.3:0.62,mid=h*wf/2,amp=h*wf*0.42;
  if(!only){
  if(P.loop&&P.loop.a!=null){g.fillStyle=K.acc;g.globalAlpha=P.loopOn?0.14:0.06;const b=P.loop.b!=null?P.loop.b:t;g.fillRect(X(P.loop.a),0,Math.max(2,X(b)-X(P.loop.a)),h*wf);g.globalAlpha=1;
    g.fillStyle=K.acc;g.font=`bold ${K.fs}px ${K.font}`;g.fillText('A',X(P.loop.a)+2,K.fs);if(P.loop.b!=null)g.fillText('B',X(P.loop.b)-K.fs,K.fs);}
  if(P.sheet&&P.sheet.marks.length){g.fillStyle=K.ink;g.font=`bold ${K.fs}px ${K.font}`;P.sheet.marks.forEach((m,i)=>{if(m.t==null)return;const x=X(m.t);g.globalAlpha=0.6;g.fillRect(x,0,1.5,h*wf);g.globalAlpha=1;g.fillText(String(i+1),x+2,h*wf-3);});}
  if(P.peaks){g.fillStyle=K.ink3;const n=P.peaks.length;for(let i=0;i<n;i++){const x=i/n*w,a=P.peaks[i]*amp;g.globalAlpha=i/n*dur<t?0.9:0.4;g.fillRect(x,mid-a,Math.max(1,w/n-0.5),a*2+1);}g.globalAlpha=1;}
  else{g.fillStyle=K.ink3;g.font=`${K.fs}px ${K.font}`;g.fillText('파형을 그리지 못했어요 (재생은 돼요)',8,mid);}
  g.strokeStyle=K.acc;g.lineWidth=2;g.beginPath();g.moveTo(X(t),0);g.lineTo(X(t),h*wf);g.stroke();}
  /* 아래: 최근 10초 내 음높이 */
  const top=only?2:h*(wf+0.04),ph=h-top-4,pts=P.trace.filter(p=>p.x>t-10&&p.x<=t+0.1);if(!only){g.strokeStyle=K.line;g.beginPath();g.moveTo(0,top);g.lineTo(w,top);g.stroke();}
  g.fillStyle=K.ink3;g.font=`${K.fs}px ${K.font}`;g.fillText(isPro()?'내 음높이 (최근 10초)':'내 목소리',4,top+K.fs);
  if(pts.length){const ms=pts.map(p=>p.m),lo=Math.min(...ms)-2,hi=Math.max(...ms)+2,Y=m=>top+4+(hi-m)/Math.max(6,hi-lo)*(ph-6),Xt=x=>(x-(t-10))/10*w;
    if(window.PartCfg){g.fillStyle=K.band;PartCfg.pass().forEach(p=>{const y1=Y(p.hi+0.5),y2=Y(p.lo-0.5);g.fillRect(0,clamp(y1,top,h),w,clamp(y2,top,h)-clamp(y1,top,h));});}
    /* 도(C) 줄로 높이 감 잡기 */
    g.strokeStyle=K.line;g.lineWidth=1;for(let m=Math.ceil(lo);m<=hi;m++){if(((m%12)+12)%12)continue;const y=Y(m);if(y<top+K.fs+2||y>h-2)continue;g.globalAlpha=0.7;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();g.globalAlpha=1;g.fillStyle=K.ink3;g.fillText(noteName(m),w-K.fs*2.6,y-2);}
    g.strokeStyle=K.acc;g.lineWidth=2.5;g.beginPath();let pv=null;pts.forEach(p=>{const x=Xt(p.x),y=Y(p.m);if(pv&&Math.abs(x-pv)<w*0.05)g.lineTo(x,y);else g.moveTo(x,y);pv=x;});g.stroke();
    const lp=pts[pts.length-1];if(t-lp.x<0.5){g.fillStyle=K.ink;g.font=`bold ${K.fb}px ${K.font}`;g.fillText(nk(lp.m),Math.min(w-K.fb*5,Xt(lp.x)+6),clamp(Y(lp.m)-6,top+K.fb,h-4));}}}

/* =========================================================
   E1: MIDI(.mid) 읽기 → 트랙(채널) 고르기 → 악보처럼
   ========================================================= */
function midiText(d){for(const enc of ['utf-8','euc-kr']){try{return new TextDecoder(enc,{fatal:true}).decode(d);}catch(e){}}try{return new TextDecoder('windows-1252').decode(d);}catch(e){return String.fromCharCode(...d);}}
function parseMidi(buf){const u=new Uint8Array(buf),dv=new DataView(u.buffer,u.byteOffset,u.byteLength);const str=(o,n)=>String.fromCharCode(...u.subarray(o,o+n));
  let p=0;if(str(0,4)!=='MThd'){p=-1;for(let i=0;i<Math.min(u.length-4,4096);i++)if(str(i,4)==='MThd'){p=i;break;}if(p<0)throw new Error('MIDI 파일이 아니에요');}
  const hl=dv.getUint32(p+4),nt=dv.getUint16(p+10),dvs=dv.getInt16(p+12);if(dvs<0)throw new Error('이 MIDI(SMPTE 시간)는 아직 못 읽어요');const tpq=dvs||480;p+=8+hl;
  const raw=[],tempo=[],ts=[];let key=null,g=0;
  while(raw.length<nt&&p+8<=u.length&&g++<512){const id=str(p,4),L=dv.getUint32(p+4);if(id!=='MTrk'){p+=8+L;continue;}
    let q=p+8;const end=Math.min(u.length,q+L);p=end;let tick=0,rs=0;const on={},T={name:'',notes:[],lyr:[],txt:[]};
    const vlq=()=>{let v=0,b;do{b=u[q++];v=v*128+(b&0x7f);}while(b&0x80&&q<end);return v;};
    while(q<end){tick+=vlq();let st=u[q];if(st&0x80){q++;if(st<0xf0)rs=st;}else st=rs;if(!st)break;const ty=st&0xf0,ch=st&15;
      if(st===0xff){const mt=u[q++],ln=vlq(),d=u.subarray(q,q+ln);q+=ln;
        if(mt===0x51&&ln>=3)tempo.push({tk:tick,bpm:60e6/((d[0]<<16)|(d[1]<<8)|d[2])});
        else if(mt===0x58&&ln>=2)ts.push({tk:tick,beats:d[0],den:Math.pow(2,d[1])});
        else if(mt===0x59&&ln>=2&&!key)key={sf:(d[0]<<24)>>24,mi:d[1]};
        else if(mt===0x03&&!T.name)T.name=midiText(d).trim();
        else if(mt===0x05)T.lyr.push({tk:tick,t:midiText(d)});
        else if(mt===0x01)T.txt.push({tk:tick,t:midiText(d)});
        else if(mt===0x2f)break;}
      else if(st===0xf0||st===0xf7){q+=vlq();}
      else if(ty===0x90||ty===0x80){const n=u[q++],v=u[q++],kk=ch*128+n;
        if(ty===0x90&&v>0)(on[kk]=on[kk]||[]).push(tick);else{const a=on[kk]&&on[kk].shift();if(a!=null&&tick>a)T.notes.push({tk:a,dt:tick-a,m:n,ch});}}
      else if(ty===0xa0||ty===0xb0||ty===0xe0)q+=2;else if(ty===0xc0||ty===0xd0)q+=1;else break;}
    raw.push(T);}
  /* 채널이 여럿인 트랙(형식 0 등)은 채널마다 나눈다 */
  const tr=[];raw.forEach((T,k)=>{const chs=[...new Set(T.notes.map(n=>n.ch))].sort((a,b)=>a-b);
    chs.forEach((ch,ci)=>{const ns=T.notes.filter(n=>n.ch===ch).map(n=>({b:n.tk/tpq,d:n.dt/tpq,m:n.m})).sort((a,b)=>a.b-b.b);
      const big=chs.length<2||ns.length===Math.max(...chs.map(c=>T.notes.filter(n=>n.ch===c).length));
      let ov=0;for(let i=1;i<ns.length;i++)if(ns[i].b<ns[i-1].b+ns[i-1].d-0.05)ov++;
      const ms=ns.map(n=>n.m);tr.push({name:(T.name||`트랙 ${k+1}`)+(chs.length>1?` · 채널 ${ch+1}`:''),ch,drum:ch===9,notes:ns,lyr:big?T.lyr.map(l=>({b:l.tk/tpq,t:l.t})):[],txt:big?T.txt.map(l=>({b:l.tk/tpq,t:l.t})):[],
        n:ns.length,lo:Math.min(...ms),hi:Math.max(...ms),avg:ms.reduce((a,b)=>a+b,0)/ms.length,poly:ns.length?ov/ns.length:0});});});
  const title=(raw[0]&&!raw[0].notes.length&&raw[0].name&&!/^(track|트랙|untitled|tempo|conductor)/i.test(raw[0].name))?raw[0].name:'';
  return {tpq,tr,tempo:tempo.map(t=>({b:t.tk/tpq,bpm:t.bpm})).sort((a,b)=>a.b-b.b),ts:ts.map(t=>({b:t.tk/tpq,beats:t.beats,den:t.den})).sort((a,b)=>a.b-b.b),key,title};}
/* 기본 고르기: 가사 있는 트랙 → 이름이 성악 → 한 음씩 가는(겹침 적은) 가운데 음역 트랙. 반주 = 나머지(타악기 빼고) */
function midiDefault(Mi){const C=Mi.tr.map((t,i)=>({t,i})).filter(x=>!x.t.drum&&x.t.n>=4);if(!C.length)return{v:-1,acc:[]};
  let v=C.filter(x=>x.t.lyr.length).sort((a,b)=>b.t.lyr.length-a.t.lyr.length)[0];
  if(!v)v=C.find(x=>VOCAL_RE.test(x.t.name)&&!/piano|klavier|organ|strings|guitar|bass guitar|drum/i.test(x.t.name));
  if(!v)v=[...C].sort((a,b)=>(a.t.poly-b.t.poly)+(Math.abs(a.t.avg-67)-Math.abs(b.t.avg-67))/40)[0];
  return{v:v.i,acc:C.filter(x=>x.i!==v.i).map(x=>x.i)};}
function buildMidi(Mi,sel,name){const vt=Mi.tr[sel.v];const vocal=[];
  if(vt){const ns=[...vt.notes].sort((a,b)=>a.b-b.b||b.m-a.m);for(const n of ns){const p=vocal[vocal.length-1];if(p&&Math.abs(p.b-n.b)<0.02)continue;if(p&&p.b+p.d>n.b)p.d=Math.max(0.05,n.b-p.b);vocal.push({b:n.b,d:n.d,m:n.m,lyr:null,syl:null});}
    /* 가사: 성부 트랙 → 가사가 가장 많은 트랙 → 노래방식 글(text) 이벤트 */
    let LY=vt.lyr;if(!LY.length){const o=[...Mi.tr].sort((a,b)=>b.lyr.length-a.lyr.length)[0];if(o&&o.lyr.length>=vocal.length*0.3)LY=o.lyr;}
    if(!LY.length){const o=[...Mi.tr].map(t=>t.txt.filter(x=>!/^@/.test(x.t))).sort((a,b)=>b.length-a.length)[0];if(o&&o.length>=vocal.length*0.3)LY=o;}
    let cont=false;LY.forEach(l=>{let t=String(l.t).replace(/[\/\\\r\n]/g,'');const lead=/^\s/.test(t);t=t.trim();if(!t)return;
      let k=-1,bd=0.16;vocal.forEach((n,i)=>{const d=Math.abs(n.b-l.b);if(d<bd&&!n.lyr){bd=d;k=i;}});if(k<0)return;
      const more=/-$/.test(t);t=t.replace(/-+$/,'');if(lead)cont=false;vocal[k].lyr=t;vocal[k].syl=cont?(more?'middle':'end'):(more?'begin':'single');cont=more;});}
  const acc=[];(sel.acc||[]).forEach(i=>{const t=Mi.tr[i];if(t&&!t.drum&&i!==sel.v)t.notes.forEach(n=>acc.push({b:n.b,d:n.d,m:n.m}));});
  const end=Math.max(1,...vocal.map(n=>n.b+n.d),...acc.map(n=>n.b+n.d));
  const TS=Mi.ts.length?Mi.ts.slice():[];if(!TS.length||TS[0].b>0.01)TS.unshift({b:0,beats:4,den:4});
  const measures=[];let b=0,k=0;while(b<end-1e-6&&measures.length<3000){while(k+1<TS.length&&TS[k+1].b<=b+1e-6)k++;const t=TS[k];let len=t.beats*4/t.den;const nx=k+1<TS.length?TS[k+1].b:Infinity;if(b+len>nx+1e-6)len=nx-b;
    measures.push({n:String(measures.length+1),b,len,beats:t.beats,den:t.den});b+=len;}
  const mOf=x=>{let lo=0,hi=measures.length-1;while(lo<hi){const mid=(lo+hi+1)>>1;if(measures[mid].b<=x+1e-6)lo=mid;else hi=mid-1;}return lo;};
  vocal.forEach(n=>n.meas=mOf(n.b));
  let tempo=Mi.tempo.length?Mi.tempo.slice():[{b:0,bpm:120}];if(tempo[0].b>0.01)tempo.unshift({b:0,bpm:tempo[0].bpm});
  tempo=tempo.filter((t,i,a)=>!i||Math.abs(t.bpm-a[i-1].bpm)>0.01);
  const T={title:Mi.title||name.replace(/\.(mid|midi|kar)$/i,''),composer:'',lang:null,measures,tempo,vocal,acc,parts:Mi.tr.map(t=>t.name),vocalName:vt?vt.name:'',
    fifths:Mi.key?Mi.key.sf:0,mode:Mi.key&&Mi.key.mi?'minor':'major',genAcc:false,unf:null,src:'midi'};
  if(!acc.length&&vocal.length){T.acc=autoChords(T);T.genAcc=true;}
  T.lang=guessLang(vocal.map(n=>(n.lyr||'')+(n.syl==='begin'||n.syl==='middle'?'':' ')).join(''));
  T.end=measures.length?measures[measures.length-1].b+measures[measures.length-1].len:end;return T;}
function openMidi(Mi,name,id,sel,fresh){if(!Mi.tr.length){say('MIDI에 음이 없어요','bad');return;}
  const s=sel&&Mi.tr[sel.v]?sel:midiDefault(Mi);const midi={Mi,name,id,sel:s,open:!!fresh};
  const T=buildMidi(Mi,s,name);setScore(T,T.title,id,false,{src:'midi',midi});
  say(`MIDI를 열었어요 — 트랙 ${Mi.tr.length}개 중 성부 1·반주 ${s.acc.length}`,'good',2800);}
/* 트랙 고르기: 성부 하나(라디오) + 반주(체크) */
function trkUI(){const box=$i('acTrk');if(!box)return;const D=P.midi;if(!D||P.kind!=='score'){box.hidden=true;box.innerHTML='';return;}box.hidden=false;
  const s=D.sel;box.innerHTML=`<details class="f3-fold ac-trkf"${D.open?' open':''}><summary><b>MIDI 트랙 고르기</b> <small>성부: ${esc((D.Mi.tr[s.v]||{}).name||'없음')} · 반주 ${s.acc.length}</small></summary><div class="f3-fold-b">
    <p class="bc-small">내가 부를 선율(성부) 하나와 반주 트랙을 골라요. 반주는 모두 피아노 소리로 나와요.</p>
    <ul class="ac-tl">${D.Mi.tr.map((t,i)=>`<li><span><b>${esc(t.name)}</b><small>${t.drum?'타악기 · 반주에서 뺌':`음 ${t.n} · ${nk(t.lo)}–${nk(t.hi)}${t.lyr.length?` · 가사 ${t.lyr.length}`:''}${t.poly>0.2?' · 화음':''}`}</small></span>
      ${t.drum?'':`<label class="ac-rb"><input type="radio" name="acTv" value="${i}"${i===s.v?' checked':''}><span>성부</span></label><label class="ac-rb"><input type="checkbox" data-acc="${i}"${s.acc.includes(i)?' checked':''}${i===s.v?' disabled':''}><span>반주</span></label>`}</li>`).join('')}</ul></div></details>`;
  const f=box.querySelector('details');f.ontoggle=()=>{D.open=f.open;};
  const apply=async()=>{const v=+(box.querySelector('input[name=acTv]:checked')||{value:-1}).value,acc=[...box.querySelectorAll('[data-acc]:checked')].map(x=>+x.dataset.acc).filter(i=>i!==v);
    D.sel={v,acc};D.open=true;const T=buildMidi(D.Mi,D.sel,D.name);setScore(T,T.title,D.id,false,{src:'midi',midi:D},true);
    if(D.id!=null){try{const r=await DBA.get('xml',D.id);if(r){r.sel=D.sel;await DBA.upd('xml',r);}}catch(e){}}};
  box.querySelectorAll('input').forEach(x=>x.onchange=apply);}

/* =========================================================
   E1: PDF·사진 악보 보며 연습 — 악보 인식(OMR)은 하지 않는다. 음별 채점 없음.
   쪽 넘기기 · 내 MR · 마디 표시(누른 자리 + 그때 MR 시간) → 표시 두 개 사이 A-B 반복, 재생 중 자동 쪽 넘김
   ========================================================= */
async function upSheet(files){const pdf=files.find(f=>/\.pdf$/i.test(f.name)||f.type==='application/pdf');let rec;
  if(pdf){if(pdf.size>60*1048576){say('파일이 너무 커요(60MB까지)','warn');return;}rec={name:pdf.name,ts:Date.now(),kind:'pdf',blob:pdf,marks:[],mrId:null};}
  else{const imgs=files.filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name));if(!imgs.length){say('PDF나 사진 파일을 골라 주세요','warn');return;}
    imgs.sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true}));rec={name:imgs.length>1?`${imgs[0].name} 외 ${imgs.length-1}장`:imgs[0].name,ts:Date.now(),kind:'img',blobs:imgs,marks:[],mrId:null};}
  try{rec.id=await DBA.put('pdf',rec);}catch(e){say('이 기기에 저장은 못 했지만 지금 볼 수 있어요','warn');}
  await openSheet(rec);lib();}
async function loadSheetId(id){const r=await DBA.get('pdf',id);if(r)await openSheet(r);}
function sheetFree(){const S=P.sheet;if(!S)return;(S.pages||[]).forEach(p=>{if(p.url)URL.revokeObjectURL(p.url);});if(S.pdfUrl)URL.revokeObjectURL(S.pdfUrl);}
async function openSheet(rec){stopAll(false);audio();sheetFree();P.sheet=null;
  const S={id:rec.id,name:rec.name,kind:rec.kind,page:0,pages:[],marks:(rec.marks||[]).slice(),sel:[],mode:false,zoom:false,rec,pdfUrl:null,iframe:false,man:0,act:-1,np:1,raw:false};
  if(rec.kind==='img')S.pages=(rec.blobs||[]).map(b=>({url:URL.createObjectURL(b)}));
  else{S.pdfUrl=URL.createObjectURL(rec.blob);let r={imgs:[],pages:1};try{r=await pdfScan(await rec.blob.arrayBuffer());}catch(e){}S.np=Math.max(1,r.pages||1);
    if(r.imgs.length)S.pages=r.imgs.map(b=>({url:URL.createObjectURL(b)}));else{S.iframe=true;S.pages=Array.from({length:S.np},()=>({}));}}
  P.sheet=S;let mr=null;if(rec.mrId!=null){try{mr=await DBA.get('mr',rec.mrId);}catch(e){}}
  if(mr)await setMr(mr.blob,mr.name,mr.id,true);
  else{Object.assign(P,{kind:'sheet',id:null,score:null,mr:null,tr:0,tf:1,pos:0,loop:null,loopOn:false,res:null,trace:[],peaks:null,dur:0,title:rec.name,midi:null,meta:null});
    $i('acTitle').textContent=rec.name;$i('acSub').textContent=`${S.kind==='pdf'?'PDF':'사진'} 악보 ${S.pages.length}쪽 · 반주 없음`;playerOn();nowIdle();}}
const saveSheet=async()=>{const S=P.sheet;if(!S||S.id==null)return;try{S.rec.marks=S.marks;await DBA.upd('pdf',S.rec);}catch(e){}};
function sheetUI(){const box=$i('acSheet');if(!box)return;const S=P.sheet;if(!S){box.hidden=true;box.innerHTML='';return;}box.hidden=false;
  box.innerHTML=`<p class="ac-honest"><b>음마다 채점은 안 돼요</b><small>PDF·사진은 악보 인식을 하지 않아요. 아래에 내 음높이 선과 소리 상태만 보여요. 채점을 받으려면 MusicXML로 바꿔 올려요(아래 안내).</small></p>
  <div class="ac-sh-bar"><button type="button" class="ac-pm" id="acPgP" aria-label="앞 쪽">‹</button><span id="acPgN" aria-live="polite"></span><button type="button" class="ac-pm" id="acPgX" aria-label="다음 쪽">›</button><button type="button" class="ac-b ac-sh-z" id="acZoom" aria-pressed="${S.zoom}">${S.zoom?'쪽 맞춤':'크게 보기'}</button></div>
  <div class="ac-sh-pg${S.zoom?' z':''}" id="acPg"><div class="ac-sh-in" id="acPgIn"></div></div>
  <div class="ac-row"><button type="button" class="ac-b ac-markb${S.mode?' on':''}" id="acMarkB" aria-pressed="${S.mode}">${S.mode?'표시 끝내기':'마디 표시하기'}</button>
    <label class="ac-shmr">반주(MR)<select id="acShMr"><option value="">반주 없이</option></select></label>
    <label class="ac-file ac-file-s"><input type="file" id="acShUp" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg"><span>MR 올리기</span></label></div>
  <p class="bc-small" id="acMarkHelp"></p>
  <div class="ac-chips" id="acChips" role="list" aria-label="마디 표시. 두 개를 고르면 그 사이를 되풀이해요"></div>
  ${S.pdfUrl?`<p class="ac-link"><a href="${S.pdfUrl}" target="_blank" rel="noopener">원본 PDF 새 창에서 열기</a>${S.iframe?'':` · <button type="button" class="bc-tl" id="acPdfRaw">${S.raw?'뽑은 쪽 그림으로':'원본 PDF로 보기'}</button>`}</p>`:''}
  ${pdfHelp(false)}`;
  $i('acPgP').onclick=()=>{if(S.page>0){S.page--;S.man=performance.now();pageUI();}};
  $i('acPgX').onclick=()=>{if(S.page<npg()-1){S.page++;S.man=performance.now();pageUI();}};
  $i('acZoom').onclick=()=>{S.zoom=!S.zoom;sheetUI();};
  $i('acMarkB').onclick=()=>{S.mode=!S.mode;sheetUI();if(S.mode&&!P.playing&&P.kind==='mr')say('반주를 틀고, 지금 부르는 마디를 눌러요','info',3000);};
  const raw=$i('acPdfRaw');if(raw)raw.onclick=()=>{S.raw=!S.raw;S.page=0;sheetUI();};
  const up=$i('acShUp');if(up)up.onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;let id=null;try{id=await DBA.put('mr',{name:f.name,ts:Date.now(),size:f.size,type:f.type,blob:f});}catch(x){}
    if(S.rec&&id!=null){S.rec.mrId=id;saveSheet();}await setMr(f,f.name,id,true);};
  const sel=$i('acShMr');DBA.all('mr').then(M=>{M.sort((a,b)=>b.ts-a.ts);sel.innerHTML=`<option value="">반주 없이</option>`+M.map(m=>`<option value="${m.id}"${P.kind==='mr'&&P.id===m.id?' selected':''}>${esc(m.name)}</option>`).join('');}).catch(()=>{});
  sel.onchange=async()=>{const v=sel.value;S.rec.mrId=v?+v:null;saveSheet();if(v){const m=await DBA.get('mr',+v);if(m)await setMr(m.blob,m.name,m.id,true);}else await openSheet(S.rec);};
  pageUI();chipsUI();}
const npg=()=>{const S=P.sheet;return S?(S.raw?S.np:S.pages.length):1;};
function pageUI(){const S=P.sheet,box=$i('acPgIn');if(!S||!box)return;const n=npg();S.page=clamp(S.page,0,n-1);
  $i('acPgN').textContent=`${S.page+1} / ${n}쪽`;$i('acPgP').disabled=S.page<=0;$i('acPgX').disabled=S.page>=n-1;
  const ifr=S.iframe||S.raw;
  const marks=S.marks.map((m,i)=>m.p!==S.page?'':`<button type="button" class="ac-mk${S.sel.includes(i)?' sel':''}${S.act===i?' now':''}" data-i="${i}" style="left:${(m.x*100).toFixed(2)}%;top:${(m.y*100).toFixed(2)}%" aria-label="표시 ${i+1}${m.t!=null?' · '+fmtT(m.t):''}">${i+1}</button>`).join('');
  box.innerHTML=(ifr?`<iframe class="ac-sh-if" src="${S.pdfUrl}#page=${S.page+1}&amp;view=FitH" title="PDF 악보 ${S.page+1}쪽"></iframe>`:`<img src="${S.pages[S.page].url}" alt="악보 ${S.page+1}쪽" draggable="false">`)+
    `<div class="ac-sh-ov${S.mode?' on':''}" id="acOv"></div>${marks}`;
  $i('acMarkHelp').textContent=S.mode?(P.kind==='mr'?'반주를 들으며 부르는 마디를 눌러요. 누른 때의 반주 시간이 같이 남아요':'누른 자리에 번호가 남아요. 반주(MR)를 고르면 시간도 같이 남아요')
    :S.marks.length?(P.kind==='mr'?'아래 번호 두 개를 고르면 그 사이를 되풀이해요. 악보의 번호를 누르면 그 자리로 가요':'번호는 책갈피예요. 반주(MR)를 고르면 구간 반복이 돼요'):'‘마디 표시하기’를 누르고 악보 위를 눌러 표시해요';
  const ov=$i('acOv');ov.onclick=e=>{if(!S.mode)return;const r=ov.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width,0,1),y=clamp((e.clientY-r.top)/r.height,0,1);
    const t=P.kind==='mr'?mrNow():null;S.marks.push({p:S.page,x,y,t});sortMarks();saveSheet();pageUI();chipsUI();draw();};
  box.querySelectorAll('.ac-mk').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=+b.dataset.i,m=S.marks[i];if(S.mode){pickMark(i);return;}
    if(m.t!=null&&P.kind==='mr'){if(AU.el)AU.el.currentTime=m.t;P.pos=m.t;posUI();draw();}else pickMark(i);});}
function sortMarks(){const S=P.sheet;const keep=S.sel.map(i=>S.marks[i]);S.marks.sort((a,b)=>(a.t==null)-(b.t==null)||(a.t!=null&&b.t!=null?a.t-b.t:a.p-b.p||a.y-b.y||a.x-b.x));S.sel=keep.map(m=>S.marks.indexOf(m)).filter(i=>i>=0);}
/* 표시 고르기: 두 개를 고르면 그 사이를 A-B 반복 */
function pickMark(i){const S=P.sheet;if(S.sel.includes(i))S.sel=S.sel.filter(k=>k!==i);else S.sel=S.sel.length>=2?[i]:[...S.sel,i];
  const T=S.sel.map(k=>S.marks[k].t).filter(t=>t!=null).sort((a,b)=>a-b);
  if(S.sel.length===2&&T.length===2&&T[1]-T[0]>0.3){P.loop={a:T[0],b:T[1]};P.loopOn=true;say(`표시 ${S.sel.map(k=>k+1).sort((a,b)=>a-b).join('–')} 사이를 되풀이해요`,'good',2400);}
  else if(S.sel.length===2&&T.length<2)say('반주(MR)를 고르고 표시해야 시간이 남아요','info');
  else{if(P.loopOn&&S.sel.length<2)P.loopOn=false;}
  more();pageUI();chipsUI();draw();}
function chipsUI(){const S=P.sheet,box=$i('acChips');if(!S||!box)return;
  box.innerHTML=S.marks.length?S.marks.map((m,i)=>`<button type="button" role="listitem" class="ac-chip${S.sel.includes(i)?' sel':''}${S.act===i?' now':''}" data-i="${i}" aria-pressed="${S.sel.includes(i)}"><b>${i+1}</b><small>${m.p+1}쪽${m.t!=null?' · '+fmtT(m.t):''}</small></button>`).join('')+
    `<button type="button" class="bc-tl warn" id="acMkClr">표시 모두 지우기</button>`:'';
  box.querySelectorAll('.ac-chip').forEach(b=>b.onclick=()=>pickMark(+b.dataset.i));
  const c=$i('acMkClr');if(c)c.onclick=()=>{if(!confirm('마디 표시를 모두 지울까요?'))return;S.marks=[];S.sel=[];P.loopOn=false;saveSheet();more();pageUI();chipsUI();draw();};}
/* 재생 중: 지금 시간까지 지난 마지막 표시를 밝히고, 그 쪽으로 넘긴다(손으로 넘긴 뒤 4초는 그대로) */
function sheetTick(){const S=P.sheet;if(!S||P.kind!=='mr'||!P.playing)return;const t=mrNow();let cur=-1;S.marks.forEach((m,i)=>{if(m.t!=null&&m.t<=t+0.05)cur=i;});
  if(cur===S.act)return;S.act=cur;if(cur>=0){const m=S.marks[cur];if(m.p!==S.page&&performance.now()-S.man>4000&&!S.raw)S.page=m.p;}pageUI();chipsUI();}
/* PDF 안 스캔 그림 뽑기: JPEG(DCTDecode)는 그대로, Flate(회색·RGB, 8·1비트, PNG 예측)는 풀어서. 못 뽑으면 [] → 브라우저 PDF 보기 */
async function pdfScan(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));
  if(s.slice(0,1024).indexOf('%PDF')<0)throw new Error('PDF가 아니에요');
  const pages=(s.match(/\/Type\s*\/Page(?![a-zA-Z])/g)||[]).length;
  const objAt={};const ro=/(\d+)\s+0\s+obj\b/g;let m;while((m=ro.exec(s)))objAt[m[1]]=m.index+m[0].length;
  const intObj=n=>{const p=objAt[n];if(p==null)return null;const mm=/^\s*(\d+)\s/.exec(s.slice(p,p+40));return mm?+mm[1]:null;};
  const imgs=[];const ri=/\/Subtype\s*\/Image\b/g;let k;
  while((k=ri.exec(s))&&imgs.length<200){const os=s.lastIndexOf(' obj',k.index),si=s.indexOf('stream',k.index);if(os<0||si<0)continue;
    if(s.slice(k.index,si).indexOf('endobj')>=0)continue;const dict=s.slice(os,si);
    const num=nm=>{const r=new RegExp('/'+nm+'\\s+(\\d+)(\\s+\\d+\\s+R)?').exec(dict);if(!r)return null;return r[2]?intObj(+r[1]):+r[1];};
    const W=num('Width'),H=num('Height');if(!(W>=400&&H>=400))continue;
    let ds=si+6;if(s.charCodeAt(ds)===13)ds++;if(s.charCodeAt(ds)===10)ds++;let len=num('Length');if(!(len>0)||ds+len>u.length)len=s.indexOf('endstream',ds)-ds;if(!(len>0))continue;
    const fm=/\/Filter\s*(\[)?\s*\/(\w+)\s*(\/\w+)?/.exec(dict);if(fm&&fm[1]&&fm[3])continue;const flt=fm?fm[2]:'';const data=u.subarray(ds,ds+len);
    if(flt==='DCTDecode')imgs.push(new Blob([data],{type:'image/jpeg'}));
    else if(flt==='FlateDecode'){try{imgs.push(await flateImg(data,dict,W,H,num));}catch(e){}}
    ri.lastIndex=si+6+len;}
  return {imgs,pages};}
async function flateImg(data,dict,W,H,num){const raw=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const bpc=num('BitsPerComponent')||(/\/ImageMask\s+true/.test(dict)?1:8);if(bpc!==8&&bpc!==1)throw 0;if(/\/Indexed/.test(dict))throw 0;
  let nc=/\/DeviceRGB|\/CalRGB/.test(dict)?3:/\/DeviceGray|\/CalGray|\/ImageMask/.test(dict)?1:0;const pred=num('Predictor')||1;
  if(!nc){nc=raw.length>=W*H*3*bpc/8?3:1;}if(bpc===1)nc=1;
  const rowB=Math.ceil(W*nc*bpc/8);let px=raw;
  if(pred>=10){px=new Uint8Array(rowB*H);const bpp=Math.max(1,Math.ceil(nc*bpc/8));let prev=new Uint8Array(rowB);
    for(let y=0;y<H;y++){const o=y*(rowB+1);if(o+rowB>=raw.length)break;const ft=raw[o],row=px.subarray(y*rowB,(y+1)*rowB);
      for(let i=0;i<rowB;i++){const x=raw[o+1+i],a=i>=bpp?row[i-bpp]:0,b=prev[i],c=i>=bpp?prev[i-bpp]:0;let v=x;
        if(ft===1)v=x+a;else if(ft===2)v=x+b;else if(ft===3)v=x+((a+b)>>1);else if(ft===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);v=x+(pa<=pb&&pa<=pc?a:pb<=pc?b:c);}row[i]=v&255;}prev=row;}}
  if(px.length<rowB*H)throw 0;const inv=/\/Decode\s*\[\s*1(\.0)?\s+0/.test(dict);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),d=im.data;
  for(let y=0;y<H;y++){const o=y*rowB;for(let x=0;x<W;x++){const q=(y*W+x)*4;let r,gg,b;
    if(bpc===1){let v=(px[o+(x>>3)]>>(7-(x&7)))&1?255:0;if(inv)v=255-v;r=gg=b=v;}else if(nc===3){r=px[o+x*3];gg=px[o+x*3+1];b=px[o+x*3+2];}else{r=gg=b=inv?255-px[o+x]:px[o+x];}
    d[q]=r;d[q+1]=gg;d[q+2]=b;d[q+3]=255;}}
  g.putImageData(im,0,0);return await new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(),'image/png'));}

/* =========================================================
   레퍼토리에서 넘어올 때: 곡 이름 + IMSLP 안내
   ========================================================= */
function handUI(){const b=$i('acHand');if(!b)return;const H=P.hand;if(!H){b.hidden=true;return;}b.hidden=false;const hit=idxHit(H);
  const q=H.query||[H.composer,H.title].filter(Boolean).join(' ');const url=H.imslp||('https://imslp.org/index.php?search='+encodeURIComponent(q));
  b.innerHTML=`<p class="ac-one"><b>${esc(H.title||'고른 곡')}</b><small>이 곡의 MusicXML(또는 MR)을 받아 아래 '내 악보 올리기'로 올리세요.${handShift()?`<br>올리면 내 성부에 맞게 반음 ${Math.abs(handShift())}개 ${handShift()<0?'내려':'올려'} 둘게요.`:''}</small></p>
    <p class="ac-link"><a href="${esc(url)}" target="_blank" rel="noopener">IMSLP에서 '${esc(q)}' 찾기</a></p>
    ${hit?`<button type="button" class="f3-btn solid ac-try" id="acHandOpen">앱에 든 악보로 바로 열기</button><p class="bc-small">${esc([hit.composer,hit.license].filter(Boolean).join(' · '))}</p>`:''}
    <p class="bc-small">옛 작곡가 곡은 무료 악보가 많아요.<br>받은 파일은 이 기기에만 남아요.</p>
    <button type="button" class="bc-tl" id="acHandX">닫기</button>`;
  $i('acHandX').onclick=()=>{P.hand=null;b.hidden=true;};const ho=$i('acHandOpen');if(ho)ho.onclick=()=>openIdx(hit);}
/* 레퍼토리에서 넘어온 곡이 앱에 든 곡(index.json)에 있으면 찾는다 */
const normT=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9가-힣]+/g,' ').trim();
function idxHit(H){if(!IDX||!IDX.length||!H||!H.title)return null;const a=normT(H.title);if(a.length<4)return null;
  return IDX.find(x=>{const b=normT(x.title);return b.length>=4&&(b.includes(a)||a.includes(b));})||null;}

/* =========================================================
   화면 들어오고 나가기
   ========================================================= */
let built=false,lastV=app.dataset.v;
let tuneHooked=false;
function enter(){if(!built){shell();built=true;}handUI();modeUI();tuneUI();if(P.kind){more();draw();posUI();}
  loadIdx().then(()=>{if(P.hand)handUI();});
  /* 기준음·조율이 바뀌면 설명 줄과 그림을 다시(채점·피아노는 다음 음부터 따른다) */
  if(!tuneHooked&&TU()&&typeof BCTuning.onChange==='function'){tuneHooked=true;BCTuning.onChange(()=>{tuneUI();if(P.kind==='score')subUI();if(app.dataset.v==='accomp')draw();});}}
function leave(){if(P.playing||P.sing)stopAll(false);}
new MutationObserver(()=>{const v=app.dataset.v;if(v===lastV)return;const was=lastV;lastV=v;if(v==='accomp')enter();else if(was==='accomp')leave();}).observe(app,{attributes:true,attributeFilter:['data-v']});
if(app.dataset.v==='accomp')enter();
if(window.SoundGuard)SoundGuard.register(why=>{if(why==='hidden'||why==='other'||why==='leave'){if(P.playing||P.sing)stopAll(false);}});

window.BCAccomp={
  open(opts){opts=opts||{};if(opts.title||opts.query||opts.imslp){P.hand={title:opts.title||'',composer:opts.composer||'',query:opts.query||'',imslp:opts.imslp||'',lang:opts.lang||'',shift:opts.shift};if(opts.lang)P.lang=opts.lang;}
    if(opts.shift!=null&&P.kind){if(!P.hand)P.hand={shift:opts.shift};else P.hand.shift=opts.shift;setTr(handShift());}
    if(typeof go==='function')go('accomp');if(!built){shell();built=true;}handUI();modeUI();},
  /* 시험·진단용 */
  _state:()=>({kind:P.kind,title:P.title,playing:P.playing,sing:P.sing,tr:P.tr,tf:P.tf,loop:P.loop,loopOn:P.loopOn,pos:P.pos,vocal:P.score?P.score.vocal.length:0,acc:P.score?P.score.acc.length:0,parts:P.score?P.score.parts:[],lang:P.lang,res:P.res,shift:!!AU.shift,dur:P.dur}),
  _mrTime:()=>AU.el?AU.el.currentTime:0,_seek:x=>{if(AU.el)AU.el.currentTime=x;P.pos=x;},
  _judge:()=>P.judge.map(j=>({i:j.i,t0:j.t0,t1:j.t1,m:j.m,pass:j.pass})),
  _parse:parseScore,_unzip:unzipText,_order:t=>{const T=parseScore(t);return T.measures.map(m=>m.n);},_ordText:ordText,
  _midi:parseMidi,_buildMidi:buildMidi,_pdfScan:pdfScan,_idx:()=>loadIdx(),
  _sheet:()=>P.sheet?{page:P.sheet.page,pages:npg(),marks:P.sheet.marks.map(m=>({p:m.p,t:m.t})),sel:P.sheet.sel,iframe:P.sheet.iframe,act:P.sheet.act}:null,
  _score:()=>P.score?{measures:P.score.measures.map(m=>({n:m.n,occ:m.occ||1,b:m.b,len:m.len,beats:m.beats,den:m.den})),tempo:P.score.tempo,vocal:P.score.vocal.map(v=>({m:v.m,lyr:v.lyr,meas:v.meas,b:v.b})),unf:P.score.unf,src:P.score.src}:null,
  _cents:(hz,m)=>centsTo(hz,m),_pianoHz:m=>tHz(m),
  /* 반주 출력의 음높이(중앙값 Hz)를 ms 동안 잰다 */
  async _measure(ms){const A=audio(),an=AU.tap,An=new Analyzer(A.ctx.sampleRate);if(an.fftSize!==An.N)an.fftSize=An.N;const buf=new Float32Array(An.N),F=[];const t0=performance.now();
    while(performance.now()-t0<(ms||1500)){an.getFloatTimeDomainData(buf);const f=An._frame(buf);if(f.voiced&&f.f0)F.push(f.f0);await new Promise(r=>setTimeout(r,40));}return{hz:F.length?median(F):null,n:F.length};}
};
})();
