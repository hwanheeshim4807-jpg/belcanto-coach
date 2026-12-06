/* 벨칸토 코치 — 악보 넣기: 악보 사진·PDF를 곡에 붙여 보면서 연습, 원하면 Claude가 음표를 읽어 곡으로 만듦 */
"use strict";
const SC={file:null,url:null,viewUrl:null,zoom:1,has:new Set()};
function scTx(mode,fn){return nbDB().then(db=>new Promise((res,rej)=>{const tx=db.transaction('scores',mode),q=fn(tx.objectStore('scores'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);}));}
async function scList(){try{const keys=await scTx('readonly',st=>st.getAllKeys());SC.has=new Set(keys||[]);}catch(e){SC.has=new Set();}}
const scPut=(id,file)=>{const type=isPdf(file)?'application/pdf':(file.type||'image/jpeg');return scTx('readwrite',st=>st.put({id,blob:new Blob([file],{type}),type,name:file.name||'악보',ts:Date.now()})).then(()=>{SC.has.add(id);});};
const scGet=id=>scTx('readonly',st=>st.get(id));
const scDel=id=>scTx('readwrite',st=>st.delete(id)).then(()=>{SC.has.delete(id);});
const isPdf=f=>/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||'');
const SC_OK=/^image\/(jpeg|png|webp|gif)$/;

/* 사진은 긴 변 2000px JPEG로 줄여서 저장·전송 (휴대폰 사진은 너무 큼) */
async function scShrink(file){if(isPdf(file))return file;try{const bmp=await createImageBitmap(file),k=Math.min(1,2000/Math.max(bmp.width,bmp.height));
  if(k>=1&&file.size<3e6&&SC_OK.test(file.type))return file;const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.9));if(!b)return SC_OK.test(file.type)?file:null;return new File([b],(file.name||'score').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'});}catch(e){return SC_OK.test(file.type)?file:null;}}

/* ---------- 올리기 ---------- */
// 여러 장(유튜브 악보 영상 캡처 등)을 한 번에 넣을 수 있음: 첫 장은 곡에 붙이는 악보 그림, 전부 Claude가 이어서 읽음
$('scFile').onchange=async e=>{const fs=[...e.target.files].slice(0,20);e.target.value='';if(!fs.length)return;
  if(fs.some(f=>!/^image\//.test(f.type)&&!isPdf(f)))return toast('사진(JPG·PNG)이나 PDF를 넣어 주세요','warn');
  const gs=[];for(const f of fs){const g=await scShrink(f);if(!g)return toast('이 사진은 열지 못했어요. JPG나 PNG 사진으로 바꿔서 넣어 주세요','warn');gs.push(g);}
  SC.files=gs;SC.file=gs[0];if(SC.url)URL.revokeObjectURL(SC.url);SC.url=URL.createObjectURL(SC.file);
  $('scPrev').hidden=false;$('scThumb').innerHTML=(isPdf(SC.file)?`<div class="sc-pdf">PDF · ${escH(SC.file.name)}</div>`:`<img src="${SC.url}" alt="올린 악보">`)+(gs.length>1?`<div class="hint">그 밖에 ${gs.length-1}장 더 있어요. 모두 이어서 한 곡으로 읽어요</div>`:'');
  $('scInfo').textContent='';scLabel();};
function scLabel(){const b=$('scAttach');if(b)b.textContent=`"${SG.cur?SG.cur.title.slice(0,18):'지금 곡'}"에 악보로 붙이기`;}
$('scAttach').onclick=async()=>{if(!SC.file||!SG.cur)return;try{await scPut(SG.cur.id,SC.file);toast('지금 곡에 악보를 붙였어요. 부르면서 볼 수 있어요.','good');scRefresh(true);}catch(e){toast('이 브라우저에서는 악보를 저장하지 못했어요','bad');}};
$('scRead').onclick=async()=>{const f=SC.file;if(!f)return;if(SG.running)return toast('노래를 멈춘 다음에 해 주세요','warn');if(typeof window.bcReadScore!=='function')return toast('Claude 연결을 불러오지 못했어요. 인터넷을 확인해 주세요.','bad');
  const b=$('scRead');b.disabled=true;$('scInfo').textContent='Claude가 악보를 읽고 있어요… (1~2분 걸릴 수 있어요)';
  try{const V=VOICES[$('voice').value],fs=SC.files&&SC.files.length>1?SC.files:f,o=await window.bcReadScore(fs,V.name,p=>{$('scInfo').textContent=p;});
    const base={title:o.title||(f.name||'악보').replace(/\.\w+$/,''),bpm:o.bpm||80,meter:o.meter||4,key:o.key_fifths!=null?o.key_fifths:null,minor:!!o.minor};
    // 성가대 4성부로 읽혔으면 파트마다 곡 데이터로 (S·A·T·B 중 두 파트 이상)
    const parts={};if(o.parts&&typeof o.parts==='object')CH_PARTS.forEach(p=>{const ns=parseSongText(o.parts[p]||'');if(ns.length>=3)parts[p]=ns;});
    if(Object.keys(parts).length>=2){const b0=Object.values(parts).map(ns=>ns.bars&&ns.bars[0]).find(x=>x!=null);
      addMySong({...base,bar0:b0||0,parts});try{await scPut(SG.cur.id,f);}catch(e){}
      $('scInfo').textContent=`성가대 ${Object.keys(parts).map(p=>CH_NAME[p]).join('·')} 파트를 읽어서 새 곡을 만들었어요: "${SG.cur.title}". 틀린 음이 있으면 악보와 견줘 보고 "직접 적어 넣기"에서 [S] [A] [T] [B] 표시로 고칠 수 있어요.`;scRefresh(true);return;}
    const notes=parseSongText(o.notes||'');if(notes.length<3)throw new Error('음표를 거의 읽지 못했어요. 더 밝고 반듯한 사진으로 다시 해 보세요.');
    addMySong({...base,notes});
    try{await scPut(SG.cur.id,f);}catch(e){}
    $('scInfo').textContent=`음 ${notes.length}개를 읽어서 새 곡을 만들었어요: "${SG.cur.title}". 틀린 음이 있으면 악보와 견줘 보고 "직접 적어 넣기"에서 고칠 수 있어요.`;scRefresh(true);}
  catch(e){$('scInfo').textContent=e.message||'악보를 읽지 못했어요.';}
  finally{b.disabled=false;}};

/* ---------- 연습 화면에서 보기 ---------- */
async function scRefresh(open){const s=SG.cur,btn=$('sgScoreBtn'),box=$('sgScoreBox');if(!s||!btn)return;const has=SC.has.has(s.id);btn.hidden=!has;
  if(!has){box.hidden=true;return;}if(open)box.hidden=false;if(box.hidden)return;
  let r;try{r=await scGet(s.id);}catch(e){return;}if(!r||SG.cur!==s||box.hidden)return;if(SC.viewUrl)URL.revokeObjectURL(SC.viewUrl);SC.viewUrl=URL.createObjectURL(r.blob);
  $('sgScoreView').innerHTML=isPdf(r)?(SC_TOUCH?`<p class="hint" style="padding:12px">휴대폰에서는 PDF를 새 창에서 열어 보세요.</p><a class="btn sm" href="${SC.viewUrl}" target="_blank" rel="noopener">PDF 악보 열기</a>`:`<iframe src="${SC.viewUrl}" title="악보"></iframe><a class="btn sm" href="${SC.viewUrl}" target="_blank" rel="noopener">새 창에서 열기</a>`):`<img src="${SC.viewUrl}" alt="악보" style="width:${Math.round(SC.zoom*100)}%">`;}
$('sgScoreBtn').onclick=()=>{const box=$('sgScoreBox');box.hidden=!box.hidden;scRefresh(false);};
$('scZin').onclick=()=>{SC.zoom=Math.min(3,SC.zoom+0.25);const i=$('sgScoreView').querySelector('img');if(i)i.style.width=Math.round(SC.zoom*100)+'%';};
$('scZout').onclick=()=>{SC.zoom=Math.max(0.5,SC.zoom-0.25);const i=$('sgScoreView').querySelector('img');if(i)i.style.width=Math.round(SC.zoom*100)+'%';};
$('scRemove').onclick=async()=>{if(!SG.cur||!confirm('이 곡에 붙인 악보 그림을 뗄까요? (곡은 그대로)'))return;try{await scDel(SG.cur.id);}catch(e){return toast('악보를 떼지 못했어요','bad');}scRefresh(false);};
const SC_TOUCH=matchMedia('(pointer:coarse)').matches;
async function scInit(){await scList();SG._scId=SG.cur&&SG.cur.id;scRefresh(false);$('sgSel').addEventListener('change',scLabel);}
