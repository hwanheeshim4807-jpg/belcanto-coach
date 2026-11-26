/* 벨칸토 코치 — 악보 넣기: 악보 사진·PDF를 곡에 붙여 보면서 연습, 원하면 Claude가 음표를 읽어 곡으로 만듦 */
"use strict";
const SC={file:null,url:null,viewUrl:null,zoom:1,has:new Set()};
function scTx(mode,fn){return nbDB().then(db=>new Promise((res,rej)=>{const tx=db.transaction('scores',mode),q=fn(tx.objectStore('scores'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);}));}
async function scList(){try{const keys=await scTx('readonly',st=>st.getAllKeys());SC.has=new Set(keys||[]);}catch(e){SC.has=new Set();}}
const scPut=(id,file)=>scTx('readwrite',st=>st.put({id,blob:file,type:file.type||'',name:file.name||'악보',ts:Date.now()})).then(()=>{SC.has.add(id);});
const scGet=id=>scTx('readonly',st=>st.get(id));
const scDel=id=>scTx('readwrite',st=>st.delete(id)).then(()=>{SC.has.delete(id);});
const isPdf=f=>/pdf/i.test(f.type)||/\.pdf$/i.test(f.name||'');

/* 사진은 긴 변 2000px JPEG로 줄여서 저장·전송 (휴대폰 사진은 너무 큼) */
async function scShrink(file){if(isPdf(file))return file;try{const bmp=await createImageBitmap(file),k=Math.min(1,2000/Math.max(bmp.width,bmp.height));
  if(k>=1&&file.size<3e6)return file;const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.9));return new File([b],(file.name||'score').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'});}catch(e){return file;}}

/* ---------- 올리기 ---------- */
$('scFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  if(!/^image\//.test(f.type)&&!isPdf(f))return toast('사진(JPG·PNG)이나 PDF를 넣어 주세요','warn');
  SC.file=await scShrink(f);if(SC.url)URL.revokeObjectURL(SC.url);SC.url=URL.createObjectURL(SC.file);
  $('scPrev').hidden=false;$('scThumb').innerHTML=isPdf(SC.file)?`<div class="sc-pdf">PDF · ${escH(SC.file.name)}</div>`:`<img src="${SC.url}" alt="올린 악보">`;
  $('scInfo').textContent='';$('scAttach').textContent=`"${SG.cur?SG.cur.title.slice(0,18):'지금 곡'}"에 악보로 붙이기`;};
$('scAttach').onclick=async()=>{if(!SC.file||!SG.cur)return;try{await scPut(SG.cur.id,SC.file);toast('지금 곡에 악보를 붙였어요. 부르면서 볼 수 있어요.','good');scRefresh(true);}catch(e){toast('이 브라우저에서는 악보를 저장하지 못했어요','bad');}};
$('scRead').onclick=async()=>{if(!SC.file)return;if(typeof window.bcReadScore!=='function')return toast('Claude 연결을 불러오지 못했어요. 인터넷을 확인해 주세요.','bad');
  const b=$('scRead');b.disabled=true;$('scInfo').textContent='Claude가 악보를 읽는 중… (1~2분 걸릴 수 있어요)';
  try{const V=VOICES[$('voice').value],o=await window.bcReadScore(SC.file,V.name,p=>{$('scInfo').textContent=p;});
    const notes=parseSongText(o.notes||'');if(notes.length<3)throw new Error('음표를 거의 읽지 못했어요. 더 밝고 반듯한 사진으로 다시 해 보세요.');
    addMySong({title:o.title||(SC.file.name||'악보').replace(/\.\w+$/,''),bpm:o.bpm||80,meter:o.meter||4,key:o.key_fifths!=null?o.key_fifths:null,minor:!!o.minor,notes});
    try{await scPut(SG.cur.id,SC.file);}catch(e){}
    $('scInfo').textContent=`${notes.length}음을 읽어 "${SG.cur.title}"으로 만들었어요. 틀린 음이 있으면 악보와 비교해 "직접 적어 넣기"로 고칠 수 있어요.`;scRefresh(true);}
  catch(e){$('scInfo').textContent=e.message||'악보를 읽지 못했어요.';}
  finally{b.disabled=false;}};

/* ---------- 연습 화면에서 보기 ---------- */
async function scRefresh(open){const s=SG.cur,btn=$('sgScoreBtn'),box=$('sgScore');if(!s||!btn)return;const has=SC.has.has(s.id);btn.hidden=!has;
  if(!has){box.hidden=true;return;}if(open)box.hidden=false;if(box.hidden)return;
  const r=await scGet(s.id);if(!r)return;if(SC.viewUrl)URL.revokeObjectURL(SC.viewUrl);SC.viewUrl=URL.createObjectURL(r.blob);
  $('sgScoreView').innerHTML=/pdf/i.test(r.type)?`<iframe src="${SC.viewUrl}" title="악보"></iframe><a class="btn sm" href="${SC.viewUrl}" target="_blank" rel="noopener">새 창에서 열기</a>`:`<img src="${SC.viewUrl}" alt="악보" style="width:${Math.round(SC.zoom*100)}%">`;}
$('sgScoreBtn').onclick=()=>{const box=$('sgScore');box.hidden=!box.hidden;scRefresh(false);};
$('scZin').onclick=()=>{SC.zoom=Math.min(3,SC.zoom+0.25);const i=$('sgScoreView').querySelector('img');if(i)i.style.width=Math.round(SC.zoom*100)+'%';};
$('scZout').onclick=()=>{SC.zoom=Math.max(0.5,SC.zoom-0.25);const i=$('sgScoreView').querySelector('img');if(i)i.style.width=Math.round(SC.zoom*100)+'%';};
$('scRemove').onclick=async()=>{if(!SG.cur||!confirm('이 곡에 붙인 악보 그림을 뗄까요? (곡은 그대로)'))return;await scDel(SG.cur.id);scRefresh(false);};
async function scInit(){await scList();scRefresh(false);$('sgSel').addEventListener('change',()=>{$('sgScore').hidden=true;scRefresh(false);});}
