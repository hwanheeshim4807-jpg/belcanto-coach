/* bc-final R5: videorx.js — 성악 코치 영상 조사(Muse, 2026-12-10)를 앱에 붙인 코드
   자료: data/video_labels.json (영상 160개 중 이름표 붙은 227구간, 직접 프레임 확인 19구간 — 링크·구간·이름표만, 소리 없음)
   1) 판정 카드마다 "선생님들은 이렇게 고쳐요": 같은 잘못을 코치들이 영상에서 고친 방법 + 그 영상 링크 + 받쳐 주는 논문(doi).
      논문 근거가 약한 방법은 '영상 시범만'이라고 밝힌다.
   2) 판정에 반영: 눌림 쪽 판정 + 카메라 몸 신호(턱 들림 · 입이 옆으로 당겨짐 · 노래 중 어깨 굳음)를 합쳐 조임 판정을 올리거나 낮추고,
      음이 뜨거나 처질 때 조임·숨 섞임과 이어 설명한다(아래 judgeWithBody).
      턱을 크게 여는 것은 조임 신호로 쓰지 않는다 — 소프라노 고음 MRI 영상에서 바른 소리도 턱을 크게 내렸다.
   3) 판정 믿음도 점검 화면에 '코치 영상 이름표' 현황(아직 판정 기준 맞춤에는 쓰지 않음)을 정직하게 보인다.
   기존 함수는 감싸기만 하고 지우지 않는다. */
"use strict";
(function(){
/* 보류(2026-12-10 사용자 결정): 실제 카메라로 검증 전인 기능은 공개판에서 끈다. 켜려면 localStorage bc_exp="1" */
const EXP=(()=>{try{return localStorage.getItem('bc_exp')==='1';}catch(e){return false;}})();
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isPro=()=>{try{return JSON.parse(localStorage.getItem('bc_mode'))==='pro';}catch(e){return false;}};
const DOI=d=>`<a href="https://doi.org/${d}" target="_blank" rel="noopener">doi ${d}</a>`;
const VID=(name,u)=>`<a href="${u}" target="_blank" rel="noopener">${esc(name)} 영상</a>`;

/* ---------- 1) 잘못 → 코치 영상의 고치는 법 ---------- */
const RX={
  press:{name:'목 조임',steps:[
    {t:'같은 음을 소리 크기 절반으로 다시 내 보세요. 높은 음은 큰 소리가 아니에요. 60% 힘으로 가볍게.',
     v:[['Cheryl Porter 레슨','https://www.instagram.com/reel/DKceYh3ReMj/'],['Harry Kersley','https://www.instagram.com/reel/DYHxRnhoF4A/']],
     d:'10.1016/s0892-1997(05)80108-0',e:'성문하압(숨 미는 힘)을 올릴수록 눌린 발성 쪽으로 간다'},
    {t:'손바닥을 입 앞에 대고 "음—" 허밍. 손에 진동이 느껴지면 그 느낌 그대로 "아"로 여세요.',
     v:[['Jordan Davidson 레슨','https://www.instagram.com/reel/DHD97SuMOWI/']],
     d:'10.1016/j.jvoice.2014.05.009',e:'입을 반쯤 막는 발성(허밍·빨대)은 성대를 덜 누르고 진동하게 한다'},
    {t:'하품이 막 시작될 때처럼 숨을 들이쉬어 목울대가 내려간 채로 첫 음을 시작하세요.',
     v:[['Harry Kersley','https://www.instagram.com/reel/DY18_Zqo-gq/'],['Victoria','https://www.instagram.com/reel/DKxqUXSJkVk/']],
     d:'10.1016/s0385-8146(12)80252-5',e:'하품 호흡 훈련으로 발성이 나아진 임상 시험'},
    {t:'고음에 닿은 뒤 숨과 근육을 붙잡지 말고 "놓아" 주세요. 붙잡으면 소리가 가늘게 떨려요.',
     v:[['Chen Reiss 마스터클래스','https://www.instagram.com/reel/DdRltKcIF19/'],['Giancarlo Monsalve','https://www.instagram.com/reel/DOa2hwjDEAv/']]}]},
  breathy:{name:'숨 섞임',steps:[
    {t:'"헤이"를 일부러 바람 섞어 낸 뒤, 같은 말을 가볍고 깨끗한 시작으로 다시. 두 소리의 차이를 귀로 익히세요.',
     v:[['vocalhealthskb','https://www.instagram.com/reel/DPXIkQnEdU6/']],
     d:'10.1016/j.jvoice.2014.08.009',e:'훈련된 가수는 소리 크기와 성대 붙임 정도를 따로 조절한다'},
    {t:'남성 고음이 바람 새듯 약해지면 입술을 모은 "후·구"로 같은 음을 내며 맑은 두성을 찾으세요.',
     v:[['Kaden Dayton','https://www.instagram.com/reel/DTfwDC5kRjU/']],
     d:'10.1016/j.jvoice.2013.02.007',e:'입을 좁힌 발성(관·빨대) 뒤 성대 닫힘이 좋아졌다'},
    {t:'아주 작은 "으…" 긁는 소리(보컬 프라이)에서 바로 음으로 넘어가 성대를 맞물려 보세요.',
     v:[['Lexi Pinnata','https://www.instagram.com/reel/DRCnR9ojA0m/']],weak:true}]},
  vib:{name:'비브라토',steps:[
    {t:'비브라토는 목으로 떠는 것이 아니라 숨이 고르게 흐를 때 생겨요. 목·턱 힘을 빼고 메사 디 보체로 연습하세요.',
     v:[['예리니즈','https://www.instagram.com/reel/DaK93jxoz1w/']],
     d:'10.1080/14015430410001033',e:'목을 여는 정도를 줄이면 비브라토 폭과 시작 시간이 바람직한 범위를 벗어났다'},
    {t:'알맞은 빠르기는 1초에 5~6번이에요. 7번이 넘으면 목 긴장, 4.5번 아래면 지지가 흔들리는 신호예요.',
     v:[['Magnify MNL','https://www.instagram.com/reel/DP_j7mqkl59/']],
     d:'10.1016/j.jvoice.2015.09.006',e:'음악 전공 78명 다기관 측정'}]},
  straight:{name:'곧은 소리',steps:[
    {t:'선생님 시범의 흔들림을 따라 해 보세요. 곧게 고정된 소리에서 힘을 빼면 떨림이 저절로 들어와요.',
     v:[['Cheryl Porter 레슨','https://www.instagram.com/reel/DXHO2t4ilE4/']],
     d:'10.1080/14015430410001033',e:'목을 연 상태가 비브라토가 생기는 데 영향을 준다'}]},
  breath:{name:'호흡',steps:[
    {t:'두 손을 맨 아래 갈비뼈 옆에 대고 들이쉬세요. 손이 옆·뒤로 밀려나면 맞아요. 어깨와 쇄골은 그대로.',
     v:[['Deanna Breiwick','https://www.instagram.com/reel/DL5LmHxxPHd/'],['Harry Kersley','https://www.instagram.com/reel/DcwKFP_Tq-X/']],
     d:'10.1016/j.jvoice.2021.03.015',e:'목소리 문제가 있는 가수일수록 가슴 위쪽 호흡과 목·어깨 보조 움직임이 많았다'},
    {t:'숨이 가슴 위에 갇히면 소리가 굳어요. 내쉴 때도 갈비뼈가 넓어진 채로 버텨 주세요.',
     v:[['Jennifer Rowley 레슨','https://www.instagram.com/reel/Dejk9RbOdf7/'],['Montserrat Caballé 마스터클래스','https://www.youtube.com/watch?v=Y96vqyPEF0I']],
     d:'10.1152/jappl.1975.39.4.608',e:'서 있을 때는 가슴 쪽 호흡도 정상이다. 배를 일부러 내밀거나 당길 필요는 없다'}]},
  larynx:{name:'후두 높이',steps:[
    {t:'목울대를 올리고 공간을 닫은 "아"와, 하품식 들숨 뒤의 편한 "아"를 번갈아 내며 차이를 느끼세요.',
     v:[['Harry Kersley','https://www.instagram.com/reel/DY18_Zqo-gq/'],['Emily Kristen Morris','https://www.instagram.com/reel/DH3yCb3OboZ/']],
     d:'10.1016/s0385-8146(12)80252-5',e:'하품 호흡 훈련'},
    {t:'"어(uh)"나 "구(goo)"처럼 어리숙한 모음으로 낮은 음을 내며, 목울대가 편한 자리에 머무는 느낌을 찾으세요.',
     v:[['Power To Sing','https://www.youtube.com/watch?v=FZV9Yb73N2w']],weak:true}]},
  tongue:{name:'혀 당김',steps:[
    {t:'중음이 먹먹하면 혀뿌리를 뒤로 당기고 있는지 보세요. 혀끝은 아랫니 뒤, 혀는 앞으로 편하게.',
     v:[['Jennifer Rowley 레슨(베이스)','https://www.instagram.com/reel/DfZxdhWukou/'],['Giancarlo Mari','https://www.instagram.com/reel/DV6oUtajWy8/']],weak:true}]}
};
const GROUP={pressed:'press',throat:'press',hiPress:'press',pressGuard:'press',camChin:'press',
  breathy:'breathy',cpp:'breathy',hnr:'breathy',onsetH:'breathy',
  bleat:'vib',wobble:'vib',vibirr:'vib',straight:'straight',
  support:'breath',camShoulder:'breath',camShoulderSing:'breath',camChest:'breath',
  larynx:'larynx',dark:'tongue'};
function groupOf(f){if(!f||f.level==='good')return null;
  if(f.key==='phon')return /숨|새/.test(f.title||'')?'breathy':/누르|눌|조이/.test(f.title||'')?'press':null;
  if(GROUP[f.key])return GROUP[f.key];if(/^camShoulder/.test(f.key||''))return 'breath';return null;}
function rxHTML(g){const R=RX[g];if(!R)return'';const pro=isPro();
  const li=R.steps.map(s=>`<li>${esc(s.t)}<div class="vrx-src">${s.v.map(x=>VID(x[0],x[1])).join(' · ')}${
    s.d?` · 논문: ${pro?esc(s.e)+' — ':''}${DOI(s.d)}`:s.weak?' · <i>영상 시범만(논문 근거 약함)</i>':''}</div></li>`).join('');
  return `<details class="vrx"><summary>선생님들은 이렇게 고쳐요 (${R.name} · 코치 영상)</summary><ol>${li}</ol>
    <p class="vrx-note">코치들이 공개 영상에서 같은 잘못을 고친 방법이에요. 링크는 원래 영상으로 가요.</p></details>`;}
window.BCVideoRx={RX,groupOf,rxHTML};

/* 판정 카드 감싸기: 원래 HTML 뒤에 카드마다 한 번씩 붙인다 */
if(typeof window.findingsHTML==='function'){const orig=window.findingsHTML;
  window.findingsHTML=function(F){const html=orig.apply(this,arguments);try{
    const box=document.createElement('div');box.innerHTML=html;const cards=box.querySelectorAll('.find');
    (F||[]).forEach((f,i)=>{const g=groupOf(f);if(g&&cards[i])cards[i].insertAdjacentHTML('beforeend',rxHTML(g));});
    return box.innerHTML;}catch(e){return html;}};}

/* ---------- 2) 소리+몸 함께 보기 ---------- */
const PRESS_KEYS=['pressed','throat','hiPress','pressGuard'];
function bodySigns(cam){const S=[];if(!cam||!cam.ok)return null;
  if(cam.chinUp!=null&&cam.chinUp>=6)S.push(`턱이 ${cam.chinUp.toFixed(0)}% 들림`);
  if(cam.spread!=null&&cam.spread>0.35&&cam.spread>(cam.round||0)+0.15)S.push('입이 옆으로 당겨짐');
  if(cam.singRise!=null&&cam.singRise>=1.5)S.push(`노래 중 어깨 ${cam.singRise.toFixed(1)}cm 올라감`);
  const seen=['chinUp','spread','singRise'].filter(k=>cam[k]!=null).length;return{S,seen};}
/* 판정에 반영: 소리 판정 + 몸 신호(코치 영상에서 조인 소리와 함께 보이던 모습)를 합친다
   - 소리가 '조임 의심(주의)'이고 몸 신호가 2개 이상 → '고칠 것'으로 올린다(둘이 같은 쪽을 가리킴)
   - 소리가 약한 근거(phrase_v1)로만 조임이라 했는데 몸이 편함 → '참고'로 낮춘다(헛지적 줄이기)
   - 음이 뜨는데 조임도 있으면 → 음정 카드에 "조임을 먼저 풀면 음도 내려와요"(코치 영상: 밀어 올린 소리는 뜬다)
   - 음이 처지는데 숨 섞임도 있으면 → "숨이 새면 끝까지 받치지 못해 처져요"
   점수는 원래 공식(나쁨 −14, 주의 −5)으로 다시 계산한다. */
const scoreOf=F=>Math.max(5,Math.min(100,100-F.filter(f=>f.level==='bad').length*14-F.filter(f=>f.level==='warn').length*5));
const isPress=f=>f.level!=='good'&&(PRESS_KEYS.includes(f.key)||(f.key==='phon'&&groupOf(f)==='press'));
function judgeWithBody(r,s){const F=((r&&r.F)||[]).map(f=>({...f}));let changed=false;
  const B=EXP?bodySigns(s&&s.cam):null;const P=F.filter(isPress);
  if(P.length&&B&&B.seen>=2){
    if(B.S.length>=2){P.forEach(f=>{if(f.level==='warn'){f.level='bad';f.ev=(f.ev?f.ev+' · ':'')+'몸 신호 '+B.S.length+'개가 함께 보여 올림';changed=true;}});}
    else if(B.S.length===0){P.forEach(f=>{if(f.src==='phrase_v1'&&f.level==='bad'){f.level='warn';f.ev=(f.ev?f.ev+' · ':'')+'몸은 편해 보여 참고로 낮춤';changed=true;}});}
    F.push(B.S.length?{key:'bodyPress',cat:'소리+몸',level:'warn',title:'조인 소리와 몸 신호가 같이 보여요',ev:B.S.join(' · '),
        why:'코치 영상 속 조인 소리에서는 턱이 들리거나, 입이 옆으로 당겨지거나, 어깨가 굳는 모습이 함께 보였어요. 소리와 몸이 같은 쪽을 가리키면 조임일 가능성이 더 높아요.'}
      :{key:'bodyCalm',cat:'소리+몸',level:'good',title:'몸은 편해 보여요',ev:'턱 들림·입 당김·어깨 굳음 없음',
        why:'카메라로 본 몸에는 조임 신호가 없어요. 소리 쪽(숨 미는 힘, 첫 음 시작)을 먼저 살펴보세요.'});changed=true;}
  const pit=F.find(f=>f.key==='pitch'&&f.level!=='good');
  if(pit){const up=/위로|떠/.test(pit.title||''),down=/아래|처져/.test(pit.title||'');
    if(up&&P.length){pit.why+=' 지금은 목 조임과 같이 나타났어요. 조임을 먼저 풀면 음도 같이 내려와요(코치 영상: 밀어 올린 소리는 음이 뜬다).';pit.fix=pit.fix||'';changed=true;}
    else if(down&&F.some(f=>f.level!=='good'&&groupOf(f)==='breathy')){pit.why+=' 지금은 숨 섞임과 같이 나타났어요. 숨이 새면 음 끝까지 받치지 못해 처져요.';changed=true;}}
  if(!changed)return r;const extra=F.filter(f=>f.key==='bodyPress'||f.key==='bodyCalm');
  return{...r,F,score:scoreOf(F.filter(f=>!extra.includes(f)))};}
window.BCVideoRx.judgeWithBody=judgeWithBody;
if(typeof window.mergeCam==='function'){const orig=window.mergeCam;
  window.mergeCam=function(d,s,opt){const r=orig.apply(this,arguments);try{return judgeWithBody(r,s);}catch(e){return r;}};}

/* ---------- 3) 믿음도 화면: 코치 영상 이름표 현황 ---------- */
let VL=null;
fetch('data/video_labels.json').then(r=>r.ok?r.json():null).then(j=>{VL=j;paint();}).catch(()=>{});
const LN={press:'조임',good:'바른 소리',breathy:'숨 섞임',inGood:'바른 들숨',inBad:'잘못된 들숨',larHi:'높은 후두',larLo:'낮은 후두',vibGood:'고른 비브라토',wobble:'흔들림',straight:'곧은 소리'};
function paint(){if(!EXP)return;const root=document.getElementById('trustRoot');if(!root||!VL||root.querySelector('.vrx-trust'))return;
  const c={};VL.items.forEach(o=>{c[o.l]=(c[o.l]||0)+1;});const v=VL.items.filter(o=>o.v).length;
  const pairs=new Set(VL.items.filter(o=>o.pair).map(o=>o.pair)).size;
  root.insertAdjacentHTML('beforeend',`<div class="vrx-trust"><h4>코치 영상 이름표 (모으는 중)</h4>
    <p>공개 레슨·마스터클래스 영상에서 코치가 직접 "조였다", "그거다"라고 짚은 구간 <b>${VL.n}개</b>를 모았어요. 지적 전·후 짝은 ${pairs}쌍이에요.
    그중 사람이 영상을 직접 재생해 시간까지 확인한 것은 <b>${v}개</b>뿐이에요.</p>
    <p class="vrx-tags">${Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<span>${LN[k]||k} ${n}</span>`).join('')}</p>
    <p class="vrx-note">아직 소리를 재서 판정 기준을 맞추는 데는 쓰지 않았어요. 지금은 '선생님들은 이렇게 고쳐요' 연습 안내와 몸 신호 견주기에만 써요.</p></div>`);}
const mo=new MutationObserver(()=>paint());
document.addEventListener('DOMContentLoaded',()=>{const a=document.getElementById('app');if(a)mo.observe(a,{childList:true,subtree:true});paint();});
if(document.readyState!=='loading'){const a=document.getElementById('app');if(a)mo.observe(a,{childList:true,subtree:true});}
})();
