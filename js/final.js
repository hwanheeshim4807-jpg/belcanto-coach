/* 최종본 3 「레슨실」 — 한 번에 하나, 선생님이 이끄는 듯.
   하는 일: ① 메뉴 세 개(오늘·자유 연습·나) ② 레슨 진행기(오늘 과정의 단계를 한 화면에 하나씩) ③ 처음 안내 ④ 국면마다 바탕색 바꾸기.
   발성 연습의 듣기·부르기·결과는 vocalise.js가 그대로 하고, 여기서는 그 화면(#vzNow·#vzRes·#vzKeys)이 바뀌는 것을 보고 색과 아래 단추만 맞춘다. */
"use strict";
(function(){
const app=$('app'),REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const q=(s,r)=>(r||document).querySelector(s);
  /* 주차 계획의 어려운 말을 화면에 쓰기 전에 쉬운 말로 (plan12.js 는 그대로 두고 메모리에서만) */
  /* 낱말만 갈아 끼우면 토씨가 틀어지므로, 구절을 통째로 바꾼다(조사까지 맞춘 글) */
  const EASY=[['한 줄(레가토)','한 줄'],['벨칸토의 첫째 덕목이 레가토예요.','벨칸토에서 가장 먼저 배우는 것이 끊기지 않는 한 줄이에요.'],['연습곡 1 · 계단 레가토','연습곡 1 · 계단 잇기'],['연습곡 3 · 아르페지오 도약','연습곡 3 · 도미솔로 뛰어 오르기'],
    ['소리가 바뀌는 음(파사지오)을','소리가 바뀌는 음을'],['5음 음계 "아" 파사지오까지','5음 음계 "아" 소리가 바뀌는 음까지'],['메사 디 보체는 옛 이탈리아 선생들이','한 음을 키웠다 줄이는 연습은 옛 이탈리아 선생들이'],['연습곡 4 · 긴 선','연습곡 4 · 긴 음 키웠다 줄이기'],
    ['"이" → "아"','"이" 다음에 "아"'],['이→아','이에서 아로'],[' → ',', '],['(아포지오)',''],['(아포죠)',''],['(비브라토)','']];
  const easy=t=>EASY.reduce((x,[a,b])=>x.split(a).join(b),t);
  /* 소리 견본 설명도 쉬운 말로 (voice.js 는 그대로, 메모리와 화면 글만) */
  try{const KE={good:['좋은 성악 소리','성대가 부드럽게 끝까지 닫혀요. 멀리 가는 울림이 있고, 1초에 대여섯 번 고르게 떨려요.'],pressed:['목을 누른 소리','성대를 세게 눌러 소리가 좁고 거칠어요. 시작이 딱딱하고 떨림이 거의 없어요.'],breathy:['바람 새는 소리','성대가 덜 닫혀 숨이 새는 흐린 소리예요. 바람이 먼저 나가고 소리가 뒤따라와요.'],collapse:['숨이 받쳐 주지 못하는 소리','처음엔 괜찮다가 뒤로 갈수록 작아지고 음이 처지며 숨소리가 늘어요.'],wobble:['느리고 넓게 흔들리는 소리','1초에 네 번도 안 되게, 넓게 출렁여요.'],bleat:['잘고 빠르게 떨리는 소리','1초에 여덟 번쯤 잘게 떨려요. 목과 턱에 힘이 들어간 소리예요.'],noring:['울림 없는 소리','소리는 무난하지만 멀리 가는 울림이 없어 멀고 먹먹해요.'],straight:['떨림 없이 곧은 소리','목을 붙잡아 떨림이 전혀 없는 소리예요.']};
    const ks=Object.keys(KINDS);ks.forEach(k=>{const e=KE[k]||null;if(e){KINDS[k].name=e[0];KINDS[k].desc=e[1];}else{KINDS[k].name=easy(KINDS[k].name);KINDS[k].desc=easy(KINDS[k].desc);}});
    document.querySelectorAll('#kinds .kind').forEach((el,i)=>{const v=KINDS[ks[i]];if(!v)return;el.querySelector('b').textContent=v.name;el.querySelector('p').textContent=v.desc;});}catch(e){}
  try{(function walk(o){if(!o||typeof o!=='object')return;Object.keys(o).forEach(k=>{if(k==='k'||k==='ex'||k==='song'||k==='id')return;const v=o[k];if(typeof v==='string')o[k]=easy(v);else walk(v);});})(Plan.weeks);}catch(e){}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---------- 분석기(engine.js)가 내놓는 글을 문장째 쉬운 말로 ----------
   분석기 파일은 그대로 두고, 결과가 나오는 길목(diagnose·coachSentence·summarize)에서 항목마다 준비한 문장으로 바꿔 끼운다.
   낱말 치환이 아니라 문장 전체를 바꾸므로 토씨가 틀어지지 않는다. */
try{
  Object.assign(EX,{
    breath:'누워서 배에 책을 올려요. 코로 4초 들이쉬면 책이 올라가요. "스—" 8초 내쉬는 동안 책이 천천히 내려가게 해요. 하루 5분.',
    sovt:'목 풀기: 가는 빨대를 물고 "우—" 소리로 낮은 데서 높은 데까지 오르내리기를 1분 해요. 이어서 입술 떨기 "부르르"로 다섯 음을 오르내려요. 입술 쪽이 간질간질하면 성대가 눌리지 않고 잘 떨리는 거예요. 바로 같은 느낌으로 "우, 오, 아"를 내 보세요.',
    onset:'첫소리 연습: "하"(바람 먼저), "아"(숨과 소리가 같이), "읍아"(막았다 터뜨리기) 세 가지를 번갈아 내 보고, 가운데 것의 느낌을 익혀요. 숨을 들이쉰 뒤 멈추지 말고 곧바로 소리로 이어 가요.',
    larynx:'목 낮추기: 하품이 막 나오려 할 때처럼 목 안을 열고, 한숨 쉬듯 "호—" 하며 높은 데서 낮은 데로 내려와요. 거울을 보며 높은 음에서 목울대와 턱이 올라가지 않는지 봐요. 혀끝은 아랫니 뒤에 둬요. 억지로 누르지 말고 열어 두기만 해요.',
    dark:'밝은 모음 되찾기: "이—에—아"를 말하듯 가볍게 내요. 혀끝은 아랫니 뒤에 두고, 살짝 웃는 얼굴로 소리를 입 앞쪽에 둬요.',
    ring:'울림 찾기: 입을 다물고 허밍 "음—"으로 코와 광대 앞쪽이 떨리는 것을 느껴요. 그 떨림을 그대로 둔 채 "음—아" 하고 입을 열어요. 작게 "냐냐냐" 한 다음 같은 자리에서 둥근 "아"를 내요. 크게 미는 것이 아니라 좁고 밝은 소리를 찾는 연습이에요.',
    vibrato:'자연스러운 떨림: 떨림은 일부러 만드는 것이 아니라 저절로 생기게 두는 거예요. 목과 턱 힘을 빼고 숨이 고르게 흐르면 1초에 대여섯 번 저절로 떨려요. 느낌 익히기: 반음 위아래를 천천히 오르내리다가, 힘을 빼고 한 음을 길게 내 보세요.',
    messa:'한 음을 키웠다 줄이기: 한 음을 여리게 시작해 점점 크게, 다시 점점 작게 8초에서 10초 동안 내요. 커질 때 목이 조이지 않는지, 작아질 때 음이 떨어지지 않는지 봐요. 숨 받침을 가장 잘 보여 주는 연습이에요.',
    pitch:'음정 맞추기: 목표음을 듣고 먼저 마음속으로 불러 봐요. 허밍 "음—"으로 맞춘 다음 입을 열어요. 음이 위로 뜨면 목 힘을 빼고, 아래로 처지면 숨을 더 낮게 들이쉬고 끝까지 받쳐 주세요.'});
  const DX={
    '음정이 정확합니다':['음정이 잘 맞아요','목표음의 한가운데를 잘 잡았어요.','목표음과 거의 같아요'],
    '음이 위로 떠 있습니다':['음이 위로 떠 있어요','음이 높게 뜨는 것은 흔히 목에 힘을 주어 밀어 올릴 때 생겨요.','목표음보다 높아요'],
    '음이 아래로 처져 있습니다':['음이 아래로 처져 있어요','음이 낮게 처지는 것은 흔히 숨 받침이 모자라거나 소리를 너무 어둡게 누를 때 생겨요.','목표음보다 낮아요'],
    '비브라토가 거의 없는 직선음입니다':['떨림이 거의 없는 곧은 소리예요','성악 소리는 1초에 대여섯 번 저절로 떨려요. 떨림이 없으면 목을 붙잡고 있거나 숨이 멈춰 있다는 신호일 수 있어요. 일부러 곧게 냈다면 괜찮아요.','떨림 폭이 아주 작아요'],
    '떨림이 너무 빠릅니다 (염소 떨림)':['떨림이 너무 빨라요','1초에 일곱 번 넘게 잘게 떨리는 소리는 목과 턱, 혀에 힘이 들어가 숨 대신 소리를 붙잡을 때 생겨요.','1초에 일곱 번 넘게 떨려요'],
    '비브라토가 느리고 넓게 흔들립니다 (워블)':['떨림이 느리고 넓게 흔들려요','느리고 넓은 흔들림은 숨 받침이 고르지 않거나, 숨을 너무 세게 밀어 성대가 버티지 못할 때 생겨요.','떨림이 느리고 폭이 넓어요'],
    '비브라토가 자연스럽습니다':['떨림이 자연스러워요','이름난 성악가들의 떨림과 같은 빠르기와 폭이에요.','1초에 대여섯 번, 알맞은 폭이에요'],
    '비브라토가 기준 범위의 가장자리입니다':['떨림이 조금 아쉬워요','크게 나쁘지 않아요. 빠르기와 폭이 조금만 더 고르면 훨씬 편안하게 들려요.','빠르기나 폭이 조금 벗어났어요'],
    '비브라토의 주기가 불규칙합니다':['떨림 간격이 고르지 않아요','떨림 간격이 들쭉날쭉한 것은 숨이 고르게 나가지 않는다는 신호예요.','떨림 간격이 들쭉날쭉해요'],
    '바람이 새는 소리입니다':['바람이 새는 소리예요','성대가 끝까지 닫히지 않아 숨이 새고 있어요. 숨을 많이 내보내야 한다고 잘못 알고 있거나, 숨 받침 없이 숨이 빠져나갈 때 생겨요.','소리에 숨소리가 많이 섞였어요'],
    '목을 눌러 내는 소리입니다':['목을 눌러 내는 소리예요','성대를 세게 눌러 붙여 소리가 좁고 거칠어졌어요. 목 둘레 힘으로 소리를 만들 때 나타나요.','소리가 눌려 거칠어요'],
    '성대 접촉이 균형 잡혀 있습니다':['누르지도 새지도 않는 소리예요','성대가 알맞게 닫혀 소리가 편하게 흘러요.','눌림과 바람이 알맞아요'],
    '소리에 잡음(숨소리·거칠음)이 많습니다':['소리에 숨소리와 거친 소리가 섞였어요','소리가 맑게 이어지지 않아요. 성대가 고르게 닫히지 않거나 목이 피곤할 때 나타나요. 방이 시끄러워도 이렇게 나올 수 있어요.','소리가 덜 맑아요'],
    '고음 소프라노 영역 — 울림대 판정 보류':['아주 높은 음이라 울림은 따로 재지 않았어요','이 높이에서는 입을 조금 더 위아래로 열어 소리 크기를 얻어요. 모음이 "아" 쪽으로 가는 것은 자연스러운 일이에요.','아주 높은 음이에요'],
    '성악적 울림(싱어즈 포먼트)이 살아 있습니다':['멀리 가는 울림이 살아 있어요','반주를 뚫고 나가는 밝은 울림이 넉넉해요.','밝은 울림이 넉넉해요'],
    '성악적 울림이 거의 없습니다':['멀리 가는 울림이 거의 없어요','소리의 밝은 알맹이가 모자라요. 목 안이 좁거나, 목이 올라갔거나, 소리를 입 안에 가두었을 때 생겨요. 노트북에 달린 작은 마이크면 낮게 나올 수 있어요.','밝은 울림이 많이 모자라요'],
    '울림이 조금 약합니다':['울림이 조금 약해요','소리의 밝은 알맹이가 조금 모자라요. 목 안이 좁거나, 목이 올라갔거나, 소리를 입 안에 가두었을 때 생겨요. 노트북에 달린 작은 마이크면 낮게 나올 수 있어요.','밝은 울림이 조금 모자라요'],
    '후두가 올라갔거나 입이 옆으로 퍼진 소리입니다':['목이 올라갔거나 입이 옆으로 퍼진 소리예요','목이 올라가거나 입꼬리를 옆으로 당기면 소리가 얇고 날카로워져요. 이 항목은 짐작한 값이니 참고만 하세요.','소리가 얇고 날카로워요'],
    '소리를 지나치게 어둡게 누르고 있습니다':['소리를 너무 어둡게 누르고 있어요','혀뿌리를 눌러 일부러 굵게 만든 소리일 수 있어요. 목이 빨리 지쳐요.','모음이 어둡게 눌렸어요'],
    '바람이 먼저 나가고 소리가 시작됩니다':['바람이 먼저 나가고 소리가 시작돼요','"하—아"처럼 숨이 먼저 빠져나가면 처음부터 숨을 헛되이 쓰고 성대가 늦게 닫혀요.','소리 앞에 숨소리가 들려요'],
    '성문을 터뜨리며 딱딱하게 시작합니다':['첫소리가 "탁" 하고 딱딱하게 시작돼요','숨을 막았다가 성대를 "탁" 열며 시작한 소리예요. 자꾸 하면 성대가 힘들고, 목으로 소리를 시작하는 버릇이 돼요.','첫소리가 너무 갑자기 커져요'],
    '시작음이 균형 잡혀 있습니다':['첫소리가 부드럽게 잘 시작돼요','숨과 소리가 같이 시작되는 좋은 첫소리예요.','숨과 소리가 같이 시작돼요'],
    '호흡 지지가 부족합니다 (복식 호흡·횡격막)':['숨 받침이 모자라요','이런 흔적이 한꺼번에 보이는 것은, 숨을 가슴으로 얕게 들이쉬었거나 내쉬는 동안 갈비뼈와 아랫배의 버팀이 일찍 풀려 숨이 한꺼번에 빠져나갈 때예요. 마이크는 몸 속을 직접 보지 못해서 소리로 짐작한 거예요.',null],
    '호흡 지지에 작은 흔들림이 보입니다':['숨 받침이 조금 흔들려요','한 가지 흔적만 보여서 아직 확실하지 않아요. 다음 녹음에서도 되풀이되는지 지켜보세요.',null],
    '호흡 지지가 안정적입니다':['숨 받침이 든든해요','음 끝까지 힘이 이어지는 것은 낮게 들이쉰 숨과 버팀이 잘되고 있다는 뜻이에요.','끝까지 크기와 음이 고르게 이어졌어요'],
    '목으로 소리를 밀고 있습니다':['목으로 소리를 밀고 있어요','숨과 울림 대신 목 둘레 힘으로 소리의 크기와 높이를 만들고 있어요. 오래 하면 목이 쉬고 높은 음이 막혀요. 크게 내기보다 편하게 내기를 먼저 해 보세요.',null],
    '목에 약간의 긴장 흔적이 있습니다':['목에 힘이 조금 들어갔어요','한 가지 흔적만 보여요. 거울 앞에서 턱과 목울대, 혀가 굳는지 같이 봐 주세요.',null],
    '목의 긴장 흔적이 없습니다':['목에 힘이 들어가지 않았어요','목이 편한 채로 소리를 내고 있어요.','눌림도, 딱딱한 첫소리도 없어요']};
  const CAT={'비브라토':'떨림','발성':'소리 내기','후두·모음':'목과 모음','시작음':'첫소리','호흡 지지':'숨 받침','목 긴장':'목 힘'};
  const IND=[[/^음이 끝으로 갈수록 작아짐/,'끝으로 갈수록 소리가 작아져요'],[/^목표 (\S+)초 중 (\S+)초만 유지/,'목표 $1초 가운데 $2초만 냈어요'],[/^바람 섞임/,'바람이 섞여요'],[/^비브라토가 느리게/,'떨림이 느리거나 고르지 않아요'],[/^전체적으로 음이 낮음/,'음이 전체로 낮아요'],
    [/^시작에서 숨이 먼저/,'첫소리에서 숨이 먼저 새요'],[/^눌린 발성/,'소리가 눌렸어요'],[/^딱딱한 시작음/,'첫소리가 딱딱해요'],[/^빠르고 잘게 떨림/,'빠르고 잘게 떨려요'],[/^비브라토 없음/,'떨림이 없어요'],[/^음정이 위로 뜸/,'음이 위로 떠요'],[/^포먼트 상승/,'목이 올라갔어요'],[/^고음역이 거칠게/,'높은 소리가 거칠고 울림이 없어요']];
  const indEasy=t=>String(t||'').split(' · ').map(x=>{for(const [re,to] of IND)if(re.test(x))return x.replace(re,to).replace(/\s*\(.*$/,'');return x.replace(/\s*\([^)]*(dB|Hz|cent)[^)]*\)/g,'');}).join(' · ');
  const dg0=diagnose;
  diagnose=window.diagnose=function(s,opt){const d=dg0(s,opt);try{(d.F||[]).forEach(f=>{const M=DX[f.title];f.cat=CAT[f.cat]||f.cat;if(M){f.title=M[0];f.why=M[1];f.ev=M[2]||indEasy(f.ev);}else f.ev=indEasy(f.ev);});}catch(e){}return d;};
  coachSentence=window.coachSentence=function(s,d,opt){const iss=(d.F||[]).filter(f=>f.level!=='good').sort((a,b)=>(a.level==='bad'?0:1)-(b.level==='bad'?0:1)),goods=[...new Set((d.F||[]).filter(f=>f.level==='good').map(f=>f.cat))];
    let t=goods.length?`잘된 것: ${goods.join(', ')}. `:'';
    if(!iss.length)return t+'이번 소리는 모든 항목이 좋아요. 다음에는 같은 음을 여리게 시작해 키웠다가 다시 줄여 보세요.';
    const tp=(typeof topFinding==='function'&&topFinding(d.F))||iss[0],rest=iss.filter(f=>f!==tp);t+=`먼저 고칠 것: ${tp.title}. `;if(rest.length)t+=`그다음: ${rest.slice(0,2).map(f=>f.title).join(', ')}. `;
    return t+'아래 연습을 5분쯤 하고 같은 음을 다시 녹음해 견줘 보세요.';};
  const sm0=summarize;
  summarize=window.summarize=function(){const r=sm0.apply(this,arguments);if(r&&r.ok===false&&r.reason)r.reason='소리가 너무 짧게 들렸어요. 조금 더 크게, 길게 내 주세요.';return r;};
}catch(e){console.error('f3 engine text',e);}
/* 알림: 레슨이나 처음 안내의 카드가 이미 마이크 이야기를 하고 있을 때는 같은 말을 또 띄우지 않는다 */
const toast0=toast;
let noteT=0;function note(msg,ms){let n=$('f3Note');if(!n){n=document.createElement('p');n.id='f3Note';n.setAttribute('role','status');const d=$('f3Dock');d.parentElement.insertBefore(n,d);}n.textContent=msg;n.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>{n.hidden=true;},ms);}
toast=window.toast=function(msg,type,ms){const inFlow=app.dataset.flow==='run'||app.dataset.flow==='hello';
  /* 레슨 흐름 안에서는 화면이 이미 '끝·다음'을 보여 주므로 초록 알림은 아예 만들지 않는다(뒤늦게 다른 화면에서 뜨지 않게) */
  if(type==='good'&&inFlow)return;
  /* 레슨 밖에서 오늘 할 일을 채웠다는 알림은 내용을 덮지 않게, 아래 단추 위 한 줄로 한 번만 */
  if(type==='good'&&/주차를 \d+일 했어요|끝 · 다음은/.test(String(msg))){note(String(msg),ms||4500);return;}
  if(/마이크/.test(String(msg))&&/허용|권한|자물쇠|켜지지|켠 뒤|찾지 못/.test(String(msg))&&(app.dataset.flow==='run'||app.dataset.flow==='hello'))return;return toast0(msg,type,ms);};
/* ---------- 화면 등록 ---------- */
Object.assign(VIEWS,{sing:['그냥 부르기',''],today:['오늘',''],lesson:['레슨',''],hello:['처음 안내',''],weeks:['12주 과정',''],free:['자유 연습',''],me:['나',''],fb:['의견 보내기','']});
Object.assign(VIEWS,{accomp:['반주 연습실',''],rep:['레퍼토리',''],diction:['딕션·IPA',''],report:['선생님께 보내기','']});
VIEWS.home=['고치고 싶은 것부터','목적에 맞춰 연습을 순서대로 이어 줘요.'];
GROUPS.f3={name:'레슨실',views:['today','lesson','hello','weeks','free','me','sing','fb'],hide:['today','lesson','hello','weeks','free','me','sing','fb'],labels:{}};
const HUB={trust:'me',report:'me',fb:'me',sing:'free',today:'today',lesson:'today',hello:'today',weeks:'today',free:'free',me:'me',hist:'me',notes:'me',setup:'me'};
const BACK={trust:['me','나'],report:['me','나'],fb:['me','나'],weeks:['today','오늘'],hist:['me','나'],notes:['me','나'],setup:['me','나']};
const BODY={trust:'desk',myrt:'desk',vchk:'full',report:'desk',fb:'desk',sing:'full',breath:'full',today:'full',lesson:'full',hello:'full',stage:'full',free:'desk',me:'desk',weeks:'desk',routine:'full',song:'full',mirror:'full',guide:'desk',learn:'desk',masters:'desk',hist:'desk',notes:'desk',setup:'desk',home:'desk',studio:'full'};
const KVIEW={breath:'breath',vz:'stage',routine:'routine',song:'song',take:'studio'};
const FREE=[['#','루틴 · 목 관리'],['myrt','내 워밍업 루틴','순서대로 묶어 한 단추로 이어 해요'],['vchk','아침 목 점검','짧게 불러 평소 내 목과 견줘요'],['#','소리 내기'],['sing','그냥 부르기','마이크만 켜고 불러요. 고칠 점이 바로 떠요'],['stage','발성 연습','피아노 예시를 듣고 따라 불러요'],['breath','호흡','"스—" 길고 고르게'],['routine','단계별 레슨','쉬운 것부터 차례로 올라가요'],
  ['song','노래','악보를 따라 부르면 음마다 봐 줘요'],['mirror','내 노래 고치기','30초 부르면 틀린 곳을 고쳐서 들려줘요'],['studio','한 음 자세히','한 음을 길게 내고 소리를 자세히 재요'],
  ['#','곡 연습'],['accomp','반주 연습실','내 MR·악보를 올려 반주 위에서 불러요'],['rep','레퍼토리','내 성부에 맞는 곡을 찾아요'],['diction','딕션·IPA','이탈리아어·독일어·프랑스어 발음'],
  ['#','듣고 배우기'],['guide','좋은 소리 듣기','좋은 소리와 고칠 소리를 귀로 가려요'],['learn','성악 이야기','역사와 용어, 한국어 가사 부르는 법'],['masters','거장의 소리','옛 거장들은 무엇이 달랐는지 들어요'],
  ['#','내게 맞춘 연습'],['home','고치고 싶은 것부터','목 힘 빼기, 높은 음, 울림처럼 목적에 맞춘 묶음 연습']];
const HOW={breath:'코로 들이쉬고, "스—" 가늘게 끝까지.',routine:'예시를 먼저 듣고 같은 음을 따라 불러요. 한 번 할 때마다 조금씩 올라가요.',
  song:'악보를 따라 끝까지 불러요. 모음은 길게, 받침은 맨 끝에 붙여요.',take:'한 음을 길게 내면 지금 내 소리를 자세히 재 줘요.'};

/* ---------- 아래 띠: 강조 단추는 늘 같은 자리 ---------- */
function dock(o){const d=$('f3Dock');if(!o){d.hidden=true;return;}d.hidden=false;const had=d.contains(document.activeElement);
  const set=(el,x,solid)=>{el.hidden=!x;if(!x)return;el.textContent=x[0];el.onclick=/멈추|멈춤/.test(x[0])?function(e){x[1].call(this,e);setTimeout(()=>SoundGuard.stopAll('f3-stop'),30);}:x[1]; /* 멈추기는 이미 예약된 피아노 소리까지 끊는다 */el.className='f3-btn '+(solid?'solid':'weak');el.disabled=!!x[2];};
  const sol=o.solid||'a';set($('dkA'),o.a,sol==='a');set($('dkB'),o.b,sol==='b');
  $('dkHint').hidden=!o.hint;$('dkHint').textContent=o.hint||'';d.dataset.n=(o.a?1:0)+(o.b?1:0);
  /* 자판으로 쓰는 사람: 누르던 단추가 사라지면 남은 단추로 초점을 옮긴다 */
  const sig=(o.a?o.a[0]:'')+'|'+(o.b?o.b[0]:''),chg=sig!==d.dataset.sig;d.dataset.sig=sig;
  if(had&&(chg||document.activeElement.hidden||!d.contains(document.activeElement))){const n=[$('dkA'),$('dkB')].filter(b=>!b.hidden&&!b.disabled).sort((x,y)=>y.classList.contains('solid')-x.classList.contains('solid'))[0];if(n)n.focus();}}
function strip(o){const s=$('f3Strip');s.hidden=!o;$('f3Nav').hidden=!!o;if(!o)return;
  $('f3Quit').hidden=!o.quit;if(o.quit){$('f3Quit').textContent=o.quit[0];$('f3Quit').onclick=o.quit[1];}
  $('f3Dots').innerHTML=Array.from({length:o.n},(_,j)=>`<i class="${j<o.i?'done':j===o.i?'on':''}"></i>`).join('');$('f3Cnt').textContent=o.cnt||'';}
const tone=t=>{if(app.dataset.tone!==t)app.dataset.tone=t;};

/* ---------- 화면 이동을 감싸기: 메뉴·뒤로·그림 자리·색을 맞춘다 ---------- */
const go0=go;
window.go=go=function(v){if(v==='lib')v='masters';if(!VIEWS[v])return;
  if(R.on&&v!=='lesson'&&v!==R.view)runPause();
  if(HL.on&&v!=='hello')helloOff();
  const prev=app.dataset.v;
  go0(v);if(prev!==v)fresh(v);sync(v);};
/* 화면에 새로 들어오면 지난 결과를 치우고 시작 상태로 (지난번 결과가 색면째 남아 있지 않게) */
function fresh(v){try{if(window.runsActive&&runsActive())return;
  if(v==='stage'){$('vzRes').hidden=true;}
  else if(v==='breath'){TR.stopped=false;TR.results=[];const r=$('trRes');if(r)r.innerHTML='';}
  else if(v==='routine'){$('lvSum').hidden=true;LZ.res=[];const f=$('lvFeed');if(f)f.innerHTML='';const n=$('lvNow');if(n)n.textContent='';}
  else if(v==='song'){$('sgBody').hidden=true;}
  else if(v==='mirror'){MR.res=null;$('mrOut').innerHTML='';}
  else if(v==='studio'){$('fbCard').hidden=true;}
  legSig='';}catch(e){}}
function sync(v){const hub=HUB[v]||'free';const sc=document.querySelector('#app .views');if(sc)sc.scrollTop=0;app.dataset.hub=hub;app.dataset.body=BODY[v]||'none';
  document.querySelectorAll('#f3Nav [data-n]').forEach(b=>{const on=b.dataset.n===hub;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  const bk=BACK[v]||['free','자유 연습'];$('f3BackL').textContent=bk[1];$('f3Back').onclick=()=>go(bk[0]);
  app.dataset.flow=R.on?'run':HL.on?'hello':'';
  if(v==='sing')singView();else if(v==='fb')fbView();else if(v==='today')renderToday();else if(v==='free'){tone('rest');dock(null);strip(null);}else if(v==='me')renderMe();else if(v==='weeks')renderWeeks();
  else if(v==='lesson'||v==='hello'){/* 카드가 스스로 그림 */}
  else if(R.on)runBar();else{strip(null);if(LEG[v]){legSig='';legPoll(true);}else{dock(null);tone(v==='stage'?vzTone():'rest');}}
  if(v==='hist')histEmpty();
  if(v==='home'){document.querySelectorAll('#t-home details.home-more').forEach((d,i)=>{if(!i)d.open=true;});}
  partCap();}
$('f3Nav').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>go(b.dataset.n));
/* 자판 순서를 보이는 순서와 맞춘다: 넓은 화면에서 메뉴는 맨 위에 보이므로 문서에서도 맨 앞에 둔다(좁은 화면은 css 의 order 로 아래에) */
(function(){const m=q('.f3-main'),n=$('f3Nav');if(m&&n)m.insertBefore(n,m.firstChild);})();
/* 건반 줄은 한 묶음: Tab 으로는 한 번에 지나가고, 화살표로 건반 사이를 옮긴다 */
/* 좁은 화면에서도 흰 건반 하나가 34px 넘게: 건반 줄을 옆으로 미는 칸에 넣고, 고른 건반이 보이게 맞춘다 */
(function(){const k=$('vzKeys'),w=document.createElement('div');w.className='f3-keyscroll';k.parentNode.insertBefore(w,k.parentNode.firstChild);w.appendChild(k);})();
function keysRove(){const ks=[...document.querySelectorAll('#vzKeys .vk')].sort((a,b)=>+a.dataset.m-+b.dataset.m);if(!ks.length)return;const cur=ks.find(k=>k.classList.contains('on'))||ks[0];ks.forEach(k=>k.tabIndex=k===cur?0:-1);
  const kb=$('vzKeys'),sc=kb.parentNode;kb.style.setProperty('--nw',kb.querySelectorAll('.vk.w').length);
  requestAnimationFrame(()=>{if(sc.scrollWidth>sc.clientWidth+2){const r=cur.offsetLeft+cur.offsetWidth/2-sc.clientWidth/2;sc.scrollLeft=Math.max(0,r);}});
  const el=$('vzKeys');el.setAttribute('role','group');el.setAttribute('aria-label','시작 음 고르기. 화살표로 옮기고 Enter 로 골라요');}
$('vzKeys').addEventListener('keydown',e=>{const d=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0;if(!d)return;
  const ks=[...document.querySelectorAll('#vzKeys .vk')].sort((a,b)=>+a.dataset.m-+b.dataset.m),i=ks.indexOf(document.activeElement);if(i<0)return;const n=ks[Math.max(0,Math.min(ks.length-1,i+d))];ks.forEach(k=>k.tabIndex=k===n?0:-1);n.focus();e.preventDefault();});

/* ---------- 몸 속 그림: 쉬는 동안 느리게 숨 쉬고, 이번 주에 쓰는 곳이 빛난다 ---------- */
const stage0=stageParams;
stageParams=function(now){const P=stage0(now);lastFx=P.fx||{};if(app.dataset.v==='breath'&&TR.ph!=='idle')return trainerParams(now);if(P.pitch||S.stream||REDUCE)return P;const [ph,u]=phaseAt((now-XR.t0)/1000);const Q=bodyParams(GOOD_ST,ph,u);Q.wave=0;Q.ring=0;return Q;};
/* 이름표: 그림 안의 작은 한자말 이름표는 가리고(css), 쉬운 말 이름표를 그 단계에서 쓰는 곳에만 크게 붙인다.
   글자 크기는 그림이 화면에 그려진 크기에 맞춰, 화면에서 늘 15px쯤으로 보이게 계산한다. */
const SPOT={'횡격막':[170,350,74,20],'갈비뼈':[138,286,44,58],'성대':[192,214,26,20],'후두':[192,212,28,30],'숨':[158,300,56,66],'입안':[214,132,34,20],'혀':[214,138,30,16],'턱':[220,150,30,16],'입술':[250,128,14,16],
  '코 뒤':[196,108,30,16],'목 안 공간':[182,166,16,36],'온몸':[176,236,96,196]};
const LAB={'코 뒤 울림':[196,108,5,142,'start'],'목 안 공간':[182,168,5,190,'start'],'혀':[218,140,335,176,'end'],'후두·성대':[196,214,335,226,'end'],'갈비뼈':[134,292,5,300,'start'],'횡격막':[186,352,335,384,'end'],'어깨':[150,234,5,244,'start']};
const P2L={'횡격막':['횡격막'],'갈비뼈':['갈비뼈'],'성대':['후두·성대'],'후두':['후두·성대'],'숨':['횡격막'],'입안':['혀'],'혀':['혀'],'턱':['혀'],'입술':['혀'],'코 뒤':['코 뒤 울림'],'목 안 공간':['목 안 공간'],'온몸':['코 뒤 울림','후두·성대','횡격막']};
let lastFx={},hlSig='',hlRest=false;
const bodyNames=W=>W.body.split('·').map(s=>s.trim());
function curParts(){const v=app.dataset.v;if(v==='breath')return ['횡격막','갈비뼈'];if(v==='hello')return ['온몸'];return bodyNames(Plan.week());}
let hlW=0;
function hlDraw(){const svg=q('#xrM svg');if(!svg)return;const w=svg.getBoundingClientRect().width;if(w<40)return;
  /* 그림 크기가 바뀌는 도중에는 그리지 않는다(글씨가 잠깐 커 보이지 않게). 크기가 멈춘 다음 번에 그린다 */
  if(Math.abs(w-hlW)>1.5){hlW=w;hlSig='';const g0=svg.querySelector('.f3-hl');if(g0)g0.style.visibility='hidden';return;}
  const vb=svg.viewBox&&svg.viewBox.baseVal&&svg.viewBox.baseVal.height?svg.viewBox.baseVal:{width:340,height:400};
  const fs=Math.max(15,Math.round(15.5/(w/(vb.width||340))));
  const parts=curParts(),names=[];parts.forEach(p=>(P2L[p]||[]).forEach(n=>{if(!names.includes(n))names.push(n);}));
  const bad={};if(S.stream){if(lastFx.dia>0.3)bad['횡격막']='숨이 출렁여요';if(lastFx.neck>0.3)bad['후두·성대']='목이 눌려요';else if(lastFx.breathy>0.3)bad['후두·성대']='숨이 섞여요';if(lastFx.sh>0.3)bad['어깨']='어깨가 올라가요';}
  Object.keys(bad).forEach(n=>{if(!names.includes(n))names.push(n);});
  const sig=[fs,hlRest,names.join(','),JSON.stringify(bad)].join('|');if(sig===hlSig&&svg.querySelector('.f3-hl'))return;hlSig=sig;
  let g=svg.querySelector('.f3-hl');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','f3-hl');g.setAttribute('pointer-events','none');svg.appendChild(g);}
  const wd=t=>[...t].reduce((a,c)=>a+(c===' '||c==='·'?0.36:0.93),0)*fs;
  let h=hlRest?parts.map(n=>SPOT[n]).filter(Boolean).map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join(''):'';
  h+=`<text class="f3-lb-q" x="4" y="${90+fs}" font-size="${fs}">위에서 본 성대</text>`;
  /* 이름표끼리 겹치지 않게: 같은 쪽 이름표는 위에서부터 글자 높이만큼 띄우고, 그림 아래로 넘치면 위로 올린다 */
  const pos={},H=(vb.height||400)-6,gapY=fs*1.25;
  ['start','end'].forEach(side=>{const L=names.filter(n=>LAB[n]&&LAB[n][4]===side).sort((a,b)=>LAB[a][3]-LAB[b][3]);let y=side==='start'?90+fs+gapY:fs+4;
    L.forEach(n=>{const ty=Math.max(LAB[n][3],y);pos[n]=ty;y=ty+gapY;});
    for(let i=L.length-1,lim=H;i>=0;i--){if(pos[L[i]]>lim)pos[L[i]]=lim;lim=pos[L[i]]-gapY;}});
  names.forEach(n=>{const L=LAB[n];if(!L)return;const [px,py,tx,,an]=L,ty=pos[n],t=bad[n]||n,x1=an==='start'?tx+wd(t)+5:tx-wd(t)-5,y1=ty-fs*0.34;
    h+=`<g class="f3-lb${bad[n]?' bad':''}"><line x1="${x1}" y1="${y1}" x2="${px}" y2="${py}"/><circle cx="${px}" cy="${py}" r="3.4"/><text x="${tx}" y="${ty}" text-anchor="${an}" font-size="${fs}">${t}</text></g>`;});
  g.innerHTML=h;g.style.visibility='';}
function partCap(){const v=app.dataset.v,W=Plan.week(),show=(['today','lesson','free','me','weeks'].includes(v)&&!S.stream)||['guide','learn','masters','hist','notes','home'].includes(v);
  const hi=v==='hello'&&!S.stream,br=v==='breath';
  app.dataset.cap=show||hi||br?'part':'live';const el=$('f3Part');el.hidden=!(show||hi||br);if(show)el.innerHTML=`<small>${Plan.state.week}주차에 쓰는 곳</small><b>${esc(W.body)}</b>`;
  else if(hi)el.innerHTML='<small>몸 속 그림</small><b>소리를 내면 같이 움직여요</b>';
  else if(br)el.innerHTML='<small>숨 쉴 때 쓰는 곳</small><b>횡격막 · 갈비뼈</b>';
  hlRest=!S.stream&&v!=='hello'&&v!=='breath';hlDraw();}
(function wait(){if(window.XR&&XR.M)partCap();else requestAnimationFrame(wait);})();
setInterval(hlDraw,250);addEventListener('resize',()=>{hlSig='';hlDraw();});
/* 그림 칸의 귀띔: 마이크가 켜져 있고 조용할 때, 지금 하는 일에 맞는 말을 한다(늘 "아—"라고 하지 않게) */
window.F3cue=function(k){const li=(b,s)=>`<li class="pb idle"><b>${b}</b><small>${s}</small></li>`,v=app.dataset.v;
  if(k!=='quiet')return li('마이크가 꺼져 있어요','마이크를 켜면 몸 속 그림이 같이 움직여요');
  const s=R.on&&R.card==='work'?stepOf(R.i):null,k2=s?s.k:v==='stage'?'vz':v==='breath'?'breath':v==='routine'?'routine':v==='song'||v==='mirror'?'song':v==='studio'?'take':v==='hello'?'hello':'';
  if(k2==='vz'){const e=(s&&VZ_EX.find(x=>x.id===s.ex))||vzEx();return li(e.name+' 차례예요',e.say);}
  if(k2==='breath')return li('"스—" 가늘게 내쉬어요','숨 따라 횡격막이 움직여요');
  if(k2==='routine')return li('듣고 따라 불러요','소리를 내면 바로 몸 속이 움직여요');
  if(k2==='song')return li('노래를 불러 보세요','소리를 내면 바로 몸 속이 움직여요');
  if(k2==='take'||k2==='hello')return li('"아—" 해 보세요','소리를 내면 바로 몸 속이 움직여요');
  return li('마이크가 켜져 있어요','시작하면 그림이 같이 움직여요');};
/* 연습 도중 마이크가 꺼지면 연습을 멈추고 알려 준다 */
let micPrev=false,actPrev=false,hidRun=false,hidV='';
/* 화면(탭)을 벗어나면 연습이 멈춘다. 돌아왔을 때 알림은 한 가지만, 덜 끝난 연습의 틀린 결과 화면은 치운다 */
window.F3hid=()=>hidRun;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidRun=!!(actPrev||(window.runsActive&&runsActive()));hidV=app.dataset.v;}
  else if(hidRun){setTimeout(()=>{hidRun=false;try{if(app.dataset.v!==hidV)return;if(R.on&&R.card==='work'){R.ran=false;legSig='';runIntro(R.i);}else{fresh(hidV);if(hidV==='stage'&&typeof vzQuiet==='function'){}legPoll(true);}}catch(e){}},350);}},true);
setInterval(()=>{try{const tr=S.stream&&S.stream.getAudioTracks&&S.stream.getAudioTracks()[0];
  if(tr&&!tr._f3){tr._f3=1;tr.addEventListener('ended',()=>{try{if(S.stream&&typeof stopMic==='function')stopMic();}catch(e){}});}
  const on=!!S.stream,act=!!(window.runsActive&&runsActive());
  if(micPrev&&!on&&(actPrev||act)&&!document.hidden&&!S.micPaused&&!hidRun){if(act)stopRuns();SoundGuard.stopAll('f3-mic');toast0('마이크가 꺼졌어요. 연습을 멈췄어요. 마이크를 켜고 다시 시작해 주세요','bad',5200);}
  micPrev=on;actPrev=act;}catch(e){}},200);

/* ---------- 오늘 ---------- */
function facts(el,list){el.innerHTML=list.map(([n,u,l])=>`<div><dt>${l}</dt><dd><b>${n}</b>${u}</dd></div>`).join('');}
function savedRun(){const r=load('f3_run'),T=Plan.today();return r&&r.d===dayKey()&&r.w===Plan.state.week&&T.steps[r.i]&&!T.steps[r.i].done?r:null;}
function renderToday(){const T=Plan.today(),W=T.week,n=Plan.days(),st=typeof streak==='function'?streak():0;
  $('tdW').textContent=W.w;$('tdPhase').textContent=Plan.phase().name;$('tdTitle').textContent=W.title;$('tdGoal').textContent=W.goal+'.';
  facts($('tdFacts'),[[W.min,'분','걸리는 시간'],[T.steps.length,'가지','오늘 할 일'],[`${Math.min(n,Plan.need)}<i>/${Plan.need}</i>`,'일','이번 주 레슨'],[st,'일째','이어서 연습한 날']]);
  $('tdSteps').innerHTML=T.steps.map(s=>`<li class="${s.done?'done':''}"><span>${esc(s.t)}</span><small>${s.done?'했어요':s.m+'분'}</small></li>`).join('');
  /* bc-redesign 가독성: 숫자 넷(큰 글씨)은 한 줄 보조글로, 단계 목록은 접기 */
  $('tdMeta').textContent=`${W.min}분 · 이번 주 ${Math.min(n,Plan.need)}/${Plan.need}일${st?` · ${st}일째 이어서`:''}`;
  $('tdStepsS').textContent=`오늘 할 일 ${T.steps.length}가지 보기`;
  $('tdSegs').innerHTML=Plan.weeks.map(w=>`<i class="${w.w<W.w?'done':w.w===W.w?'on':''}"></i>`).join('');
  $('tdLineT').innerHTML=`열두 주 가운데 <b>${W.w}</b>주째 <span>전체 보기</span>`;
  strip(null);
  const gap=gapWeek();
  if(gap){tone('good');$('tdTitle').textContent='12주차를 4일 했어요';$('tdGoal').textContent=`건너뛴 주가 있어요. ${gap.w}주차(${gap.title})에서 이틀만 채워 보세요.`;
    dock({a:[`${gap.w}주차로 가기`,()=>{Plan.setWeek(gap.w);toast(`${gap.w}주차로 옮겼어요`,'good');}],b:['12주차 더 하기',runStart]});}
  else if(Plan.finished()){tone('good');$('tdTitle').textContent='석 달을 다 마쳤어요';$('tdGoal').textContent='열두 주를 끝까지 해냈어요. 이제 좋아하는 노래로 옮겨 보세요. 12주차를 다시 해도 좋아요.';
    dock({a:['노래 부르러 가기',()=>go('song')],b:['한 번 더 하기',runStart]});}
  else if(Plan.canAdvance()){tone('good');const nx=Plan.weeks.find(w=>w.w===W.w+1);$('tdTitle').textContent='이번 주를 다 채웠어요';$('tdGoal').textContent=`${W.w}주차를 ${n}일 해냈어요. 다음은 ${W.w+1}주차(${nx?nx.title:''}) 차례예요.`;
    dock({a:['다음 주로 넘어가기',()=>{Plan.nextWeek();toast(`${Plan.state.week}주차를 시작해요`,'good');}],b:['이번 주 더 하기',runStart]});}
  else{tone('rest');dock({a:[T.all?'한 번 더 하기':(T.doneN||savedRun())?'이어서 하기':'레슨 시작',runStart],hint:T.all?'오늘 레슨을 마쳤어요. 내일 또 만나요':''});}}
$('tdLine').onclick=()=>go('weeks');
/* 12주차 4일은 채웠지만 앞에 이틀을 못 채운 주가 있으면 그 주를 돌려준다(없으면 null) */
function gapWeek(){if(Plan.state.week!==12||Plan.days(12)<Plan.need||Plan.finished())return null;return Plan.weeks.find(w=>w.w<12&&Plan.days(w.w)<2)||null;}

/* ---------- 12주 전체 ---------- */
function renderWeeks(){tone('rest');strip(null);const cur=Plan.state.week,N=Plan.weeks.length,C=Plan.weeks.find(w=>w.w===cur)||Plan.weeks[0],nx=Plan.weeks.find(w=>w.w===cur+1),dc=Math.min(Plan.need,Plan.days(cur));
  /* bc-final(W1) 가독성: 표본의 '12주 과정 카드' — 위: 12마디 줄(지금 주만 색) + 한 줄, 주인공: 'N주차 / 제목' 큰 제목 하나, 비유 한 줄,
     '자세히' 접기(연습 목록·까닭·다 되면), 채운 단추는 아래 띠의 하나뿐. 다른 주는 아래 목록(번호 · 제목 · 한 날)으로, 옮기기는 펼친 안의 글자 단추 */
  const seg=Plan.weeks.map(w=>`<i class="${w.w<cur?'done':w.w===cur?'on':''}"></i>`).join('');
  const steps=w=>`<ul class="bc-wk-list">${w.steps.map(s=>`<li>${esc(s.t)}<small>${s.m}분</small></li>`).join('')}</ul>`;
  const curHTML=`<section class="bc-wk-cur" aria-label="이번 주">
    <span class="f3-segs" aria-hidden="true">${seg}</span><p class="bc-aux">${N}주 중 ${cur}주차예요 · 이번 주 ${dc}/${Plan.need}일 했어요</p>
    <h3 class="bc-wk-h">${cur}주차<br>${esc(C.title)}</h3><p class="f3-say">${esc(C.feel||C.goal)}</p>
    <details class="f3-fold"><summary><b>자세히</b><span class="bc-aux">연습 ${C.steps.length}가지 · 하루 ${C.min}분</span></summary><div class="f3-fold-b"><p class="bc-wk-body">${esc(C.body)}에 집중</p><p class="bc-wk-one">${esc(C.goal)}</p>${steps(C)}<p class="bc-small">${esc(C.why)}</p><p class="bc-small">다 되면: ${esc(C.pass)}</p></div></details></section>`;
  const allHTML=`<h3 class="f3-folds-h bc-wk-allh">열두 주 전체</h3>`+Plan.phases.map(p=>`<section class="f3-ph"><h3><b>${p.weeks[0]}–${p.weeks[1]}주</b>${esc(p.name)}</h3><p>${esc(p.say)}</p><div class="bc-wk-all">`+
    Plan.weeks.filter(w=>w.phase===p.n).map(w=>{const d=Math.min(Plan.need,Plan.days(w.w));
      return `<details class="f3-wk${w.w===cur?' now':''}${d>=Plan.need?' done':''}"><summary><b class="f3-num">${w.w}</b><span><strong>${esc(w.title)}</strong><small class="bc-wk-part">${esc(w.body)}</small></span><small class="bc-wk-days">${w.w===cur?'지금':d?`${d}/${Plan.need}일`:''}</small></summary>
        <div class="f3-wk-b"><p class="bc-wk-body">${esc(w.body)}에 집중</p><p class="bc-wk-one">${esc(w.goal)}</p><p class="bc-wk-like">${esc(w.feel)}</p>
        <details class="f3-fold"><summary><b>자세히 · 하루 ${w.min}분</b></summary><div class="f3-fold-b">${steps(w)}<p class="bc-small">${esc(w.why)}</p><p class="bc-small">다 되면: ${esc(w.pass)}</p></div></details>
        ${w.w===cur?'<p class="bc-aux">지금 하는 주예요. 아래 단추로 시작해요.</p>':`<button class="bc-tl" data-w="${w.w}" type="button">${w.w}주차로 옮기기</button>`}</div></details>`;}).join('')+'</div></section>').join('');
  $('wkList').innerHTML=curHTML+allHTML;
  $('wkList').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{Plan.setWeek(+b.dataset.w);toast(`${b.dataset.w}주차로 옮겼어요`,'good');go('today');});
  dock({a:['이번 주 시작하기',runStart],hint:nx?`다음 주 · ${nx.w}주차 ${nx.title}`:''});}

/* ---------- 자유 연습 · 나 ---------- */
const listHTML=L=>L.map(([k,t,d])=>k==='#'?`<li class="f3-grp">${t}</li>`:`<li><button type="button" data-k="${k}"><b>${t}</b><small>${d}</small></button></li>`).join('');
$('frList').innerHTML=listHTML(FREE);$('frList').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>go(b.dataset.k));
function renderMe(){tone('rest');strip(null);
  /* bc-final(W1): '나' 화면의 채운 단추 하나 = 오늘 연습으로 돌아가기 */
  {let pro=false;try{pro=/^"?pro"?$/.test(localStorage.getItem('bc_mode')||'');}catch(e){}dock({a:[pro?'분석 열기':'오늘 연습 이어가기',()=>go('today')]});}const st=typeof streak==='function'?streak():0,n=Plan.days();
  /* bc-final(W1): 숫자 셋 표(이름표-값) 대신 주인공 문장 하나 + 보조 한 줄 */
  const wd=Math.min(n,Plan.need),pc=Math.round(Plan.progress()*100);
  $('meFacts').innerHTML=wd?`<h3 class="bc-me-h">이번 주 ${wd}일<br>연습하셨어요</h3><p class="bc-aux">${Plan.state.week}주차 레슨 ${wd}/${Plan.need}일${st?` · ${st}일째 이어서`:''} · 석 달 과정 ${pc}%</p>`
    :`<h3 class="bc-me-h">이번 주는<br>아직 쉬는 중이에요</h3><p class="bc-aux">${Plan.state.week}주차 레슨 0/${Plan.need}일 · 석 달 과정 ${pc}%</p>`;
  const dark=document.documentElement.dataset.theme!=='light';
  $('meList').innerHTML=listHTML([['hist','내 기록','연습이 쌓일수록 얼마나 늘었는지 보여 줘요'],['notes','소리 노트','지킬 규칙과 마음에 든 내 녹음을 모아 둬요'],['setup','음역 · 마이크','내 목소리 높이를 재고 마이크를 맞춰요'],['report','선생님께 보내기','연습 보고서 한 장을 만들어 보내요'],['trust','판정 믿음도 점검','앱 판정이 내 귀와 맞는지 재고 맞춰요'],
    ['@hello','처음 안내 다시 보기','목소리 종류 고르기부터 첫 소리까지'],['fb','의견 보내기','써 보신 느낌을 카톡으로 알려 주세요']]);
  $('meList').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='@theme'){f3Theme();renderMe();}else if(k==='@hello')hello(true);else go(k);});}
/* 테마는 이 최종본만의 키(f3_theme)에 둔다: 세 최종본이 저장소를 같이 써서 서로의 밝기를 바꾸지 않게 */
function f3Theme(){let prev=null;try{prev=localStorage.getItem('bc_theme');}catch(e){}toggleTheme();
  try{localStorage.setItem('f3_theme',document.documentElement.dataset.theme);if(prev==null)localStorage.removeItem('bc_theme');else localStorage.setItem('bc_theme',prev);}catch(e){}themeMeta();}
/* 이 최종본은 밝은 화면 하나로 다듬었다: 밝기 단추는 지우지 않고 숨겨 두며, 눌려도 바뀌지 않게 둔다 */
$('themeBtn').onclick=$('themeBtn2').onclick=()=>{};$('themeBtn2').hidden=true;
function themeMeta(){const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();}
(function(){const h=document.querySelector('#t-home details.health');if(h)$('meHealth').appendChild(h);const p=document.querySelector('#t-home .pick');if(p)p.hidden=true;themeMeta();})();

/* =========================================================
   레슨 진행기
   ========================================================= */
const R={on:false,i:0,view:'',card:'',ran:false};
const nxOf=(s,last)=>s&&s.done?[last?'마치기':'다음',runNext]:[last?'넘기고 마치기':'이 단계 넘기기',runNext];
const stepOf=i=>Plan.today().steps[i];
function page(el,o){el.innerHTML=`${o.kick?`<p class="f3-kick">${o.kick}</p>`:''}<h2 class="f3-big${o.small?' sm':''}">${o.big}</h2>${o.say?`<p class="f3-say">${o.say}</p>`:''}${o.more||''}`;el.parentElement.scrollTop=0;app.dataset.card=R.on?R.card:'';}
function runStart(){const T=Plan.today(),sv=savedRun();R.on=true;
  if(sv)return runIntro(sv.i);if(T.doneN&&!T.all)return runIntro(T.next);runCard();}
function runCard(){const T=Plan.today(),W=T.week;R.on=true;R.i=0;R.card='start';R.view='';go('lesson');tone('rest');
  page($('lsBody'),{kick:`<b class="f3-num">${W.w}</b><span class="f3-unit">주차</span><span class="f3-kick-s">${esc(W.title)}</span>`,big:esc(W.feel),small:true,say:esc(W.why),
    more:''});
  strip({quit:['그만하기',runQuit],n:T.steps.length,i:-1,cnt:''});dock({a:['시작',()=>runIntro(0)]});}
function runIntro(i){const T=Plan.today(),s=T.steps[i];if(!s)return runEnd();R.on=true;R.i=i;R.card='intro';R.view='';R.ran=false;store('f3_run',{d:dayKey(),w:Plan.state.week,i});
  go('lesson');tone('rest');const ex=s.k==='vz'&&VZ_EX.find(e=>e.id===s.ex);
  page($('lsBody'),{kick:`<b class="f3-num">${i+1}</b><span class="f3-unit">/ ${T.steps.length}</span><span class="f3-kick-s">약 ${s.m}분</span>`,big:esc(s.t),say:esc(ex?ex.how:HOW[s.k]||''),
    more:s.k==='vz'?'<p class="f3-note">피아노가 먼저 예시를 쳐 줘요. 듣고 나서 따라 부르면 돼요.</p>':''});
  strip({quit:['그만하기',runQuit],n:T.steps.length,i,cnt:`${i+1}/${T.steps.length}`});dock({a:[s.done?'한 번 더 하기':'시작',runWork],b:s.done?['다음',runNext]:null});}
const MIC_HELP='주소창 왼쪽의 자물쇠(또는 설정) 그림을 눌러 마이크를 "허용"으로 바꿔 주세요. 이어폰 마이크라면 잘 꽂혀 있는지도 봐 주세요.';
function micCard(){const T=Plan.today();page($('lsBody'),{big:'마이크가 켜지지 않았어요',small:true,say:MIC_HELP,more:'<p class="f3-note">소리를 들어야 맞았는지 알려 드릴 수 있어요. 녹음은 이 기기 밖으로 나가지 않아요.</p>'});
  tone('fix');dock({a:['다시 켜 보기',runWork],b:[R.i===T.steps.length-1?'넘기고 마치기':'이 단계 넘기기',runNext]});}
async function runWork(){const s=stepOf(R.i);if(!s)return;
  if(!S.stream){$('dkA').disabled=true;const ok=await startMic();$('dkA').disabled=false;if(!R.on||R.card!=='intro')return;if(!ok)return micCard();}
  R.card='work';R.view=KVIEW[s.k];Plan.go(R.i);
  if(s.k==='vz'){if(!VZ.busy)vzRun();return;}
  /* 카드에서 이미 "시작"을 눌렀으니, 옮겨 간 화면에서 또 누르게 하지 않는다(한 음 녹음만은 준비할 틈을 준다) */
  if(s.k!=='take')setTimeout(()=>{if(!R.on||R.card!=='work'||app.dataset.v!==R.view||legBusy(R.view))return;const D=LEG[R.view]&&LEG[R.view].dock();if(D&&D.a&&!D.a[2])D.a[1]();},450);}
/* 연습 화면 위·아래 띠 */
function runBar(){const T=Plan.today(),s=T.steps[R.i];if(!s)return;const last=R.i===T.steps.length-1,nx=nxOf(s,last);
  strip({quit:['그만하기',runQuit],n:T.steps.length,i:R.i,cnt:`${R.i+1}/${T.steps.length}`});$('viewTitle').textContent=s.t;$('viewSub').textContent='';
  if(s.k==='vz'){const p=vzPhase();tone(vzTone());
    if(p==='listen'||p==='sing'){R.ran=true;dock({b:['멈춤',()=>vzRun()],solid:'none',hint:p==='listen'?'듣는 중':'부르는 중'});}
    else if(p==='good'||p==='fix'){R.ran=false;dock({b:['한 번 더',()=>vzRun()],a:nx,solid:s.done?'a':'b'});}
    else if(R.ran){R.ran=false;return runIntro(R.i);} /* 도중에 멈췄으면 빈 화면 대신 그 단계의 설명 카드로 돌아간다 */
    else dock({a:['시작',()=>vzRun()],b:nx});}
  else legPoll(true);}
function runNext(){if(VZ.busy)vzStop();const T=Plan.today();if(R.i+1>=T.steps.length)return runEnd();runIntro(R.i+1);}
function runEnd(){const T=Plan.today(),W=T.week,n=Plan.days(),adv=Plan.canAdvance(),fin=Plan.finished();R.on=true;R.card='end';R.view='';store('f3_run',null);go('lesson');tone(T.doneN?'good':'rest');
  page($('lsBody'),{kick:`<b class="f3-num">${T.doneN}</b><span class="f3-unit">/ ${T.steps.length} 단계</span>`,big:fin?'석 달을 다 마쳤어요':adv&&T.all?'이번 주를 다 채웠어요':T.all?'오늘 레슨 끝':'오늘은 여기까지',
    say:fin?'열두 주를 끝까지 해냈어요. 이제 좋아하는 노래로 옮겨 보세요.':adv?`${W.w}주차를 ${n}일 채웠어요. 다음 주로 넘어가도 좋아요.`:T.all?'내일 다시 만나요. 같은 연습을 나흘 하면 몸이 기억해요.':'남은 단계는 다음에 이어서 해요.',
    more:`<ol class="f3-steps">${T.steps.map(s=>`<li class="${s.done?'done':''}"><span>${esc(s.t)}</span><small>${s.done?'했어요':'아직'}</small></li>`).join('')}</ol>
      <dl class="f3-facts"><div><dt>이번 주 레슨</dt><dd><b>${Math.min(n,Plan.need)}<i>/${Plan.need}</i></b>일</dd></div><div><dt>이어서 연습한 날</dt><dd><b>${typeof streak==='function'?streak():0}</b>일째</dd></div></dl>`});
  strip({quit:null,n:T.steps.length,i:T.steps.length,cnt:''});
  const gap=gapWeek();
  if(gap){$('lsBody').querySelector('.f3-big').textContent='12주차를 4일 했어요';$('lsBody').querySelector('.f3-say').textContent=`건너뛴 주가 있어요. ${gap.w}주차(${gap.title})에서 이틀만 채워 보세요.`;
    dock({a:[`${gap.w}주차로 가기`,()=>{R.on=false;Plan.setWeek(gap.w);go('today');toast(`${gap.w}주차로 옮겼어요`,'good');}],b:['오늘 화면',runQuit]});}
  else if(fin)dock({a:['마치기',runQuit],b:['노래 부르기',()=>{runPause();go('song');}]});
  else if(adv)dock({a:['다음 주로',()=>{R.on=false;Plan.nextWeek();go('today');toast(`${Plan.state.week}주차를 시작해요`,'good');}],b:['오늘 화면',runQuit]});
  else dock({a:['마치기',runQuit]});}
function runPause(){R.on=false;R.card='';R.view='';app.dataset.flow='';}
function runQuit(){if(VZ.busy)vzStop();R.on=false;R.card='';R.view='';go('today');}
document.addEventListener('bc:done',()=>setTimeout(()=>{if(R.on&&R.card==='work'&&app.dataset.v===R.view)runBar();},0));
document.addEventListener('plan:change',e=>{const v=app.dataset.v;if(v==='today')renderToday();else if(v==='weeks')renderWeeks();partCap();});

/* ---------- 발성 연습 화면: 듣기 → 부르기 → 결과에 맞춰 색과 계단 표시 ---------- */
function vzPhase(){const now=$('vzNow'),res=$('vzRes');if(!now.hidden)return now.classList.contains('sing')?'sing':'listen';if(!res.hidden)return res.classList.contains('good')?'good':'fix';return 'idle';}
function vzTone(){const p=vzPhase();return p==='idle'?'rest':p;}
const stair=document.createElement('div');stair.className='f3-stair';stair.id='f3Stair';stair.setAttribute('aria-hidden','true');$('vzNow').after(stair);
let stP=-1,stSeq=[];
function stairDraw(){const e=vzEx(),DEG={0:'도',2:'레',4:'미',5:'파',7:'솔'};stSeq=e.pat.map(p=>VZ.start+p);stP=-1;
  stair.innerHTML=e.pat.map((p,i)=>`<span style="--h:${p}"><i></i><b>${e.pat.length>1?DEG[p]:korNote(VZ.start)}</b></span>`).join('');stair.dataset.n=e.pat.length;}
function stairHit(m){let j=stSeq.findIndex((x,k)=>k>stP&&x===m);if(j<0)j=stSeq.indexOf(m);if(j<0)return;stP=j;[...stair.children].forEach((c,k)=>{c.classList.toggle('on',k===j);c.classList.toggle('done',k<j);});}
new MutationObserver(ms=>{let rebuilt=false;ms.forEach(m=>{if(m.type==='childList')rebuilt=true;else if(m.target.classList&&m.target.classList.contains('hit'))stairHit(+m.target.dataset.m);});
  if(rebuilt){stairDraw();const had=kbd&&document.activeElement===document.body;keysRove();if(had&&app.dataset.v==='stage'){const k=q('#vzKeys .vk[tabindex="0"]');if(k)k.focus();}}else if(!document.querySelector('#vzKeys .vk.hit')&&!VZ.busy){stP=-1;[...stair.children].forEach(c=>c.classList.remove('on','done'));}})
  .observe($('vzKeys'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
const vzWatch=new MutationObserver(()=>{if(app.dataset.v!=='stage')return;if(R.on&&R.card==='work')runBar();else tone(vzTone());});
vzWatch.observe($('vzNow'),{attributes:true,attributeFilter:['class','hidden']});vzWatch.observe($('vzRes'),{attributes:true,attributeFilter:['class','hidden']});
if($('vzKeys').children.length){stairDraw();keysRove();}

/* =========================================================
   처음 안내: 성부 → 마이크 → "아—" 한 번 → 첫 레슨
   ========================================================= */
const HL={on:false,i:0,timer:null,voiced:0,last:null,heard:[]};
function hello(force){if(!force&&load('f3_onb'))return false;if(R.on)runPause();HL.on=true;helloStep(0);return true;}
function helloOff(){HL.on=false;clearInterval(HL.timer);HL.timer=null;store('f3_onb',1);store('bc_onb',1);app.dataset.flow='';}
function helloSkip(){helloOff();go('today');toast('"나"에서 처음 안내를 다시 볼 수 있어요','info',4000);}
function helloStep(i){HL.on=true;HL.i=i;app.dataset.hl=i;clearInterval(HL.timer);HL.timer=null;if(app.dataset.v!=='hello')go('hello');app.dataset.flow='hello';
  const el=$('hlBody'),st=o=>strip({quit:['건너뛰기',helloSkip],n:4,i,cnt:`${i+1}/4`});st();
  if(i===0){tone('rest');page(el,{big:'어떤 목소리에 가까운가요',say:'잘 모르겠으면 남자는 테너, 여자는 소프라노를 고르세요. 나중에 "나"에서 바꿀 수 있어요.',
      more:`<div class="f3-voices" role="radiogroup" aria-label="목소리 종류">${Object.entries(VOICES).map(([k,V])=>`<button type="button" role="radio" aria-checked="${$('voice').value===k}" data-voice="${k}"><b>${V.name}</b><small>${({soprano:'여자 · 높은 소리',mezzo:'여자 · 가운데 소리',alto:'여자 · 낮은 소리',tenor:'남자 · 높은 소리',baritone:'남자 · 가운데 소리',bass:'남자 · 낮은 소리'})[k]||V.desc||(noteKo(V.lo)+'–'+noteKo(V.hi))}</small></button>`).join('')}</div>`});
    el.querySelectorAll('[data-voice]').forEach(b=>b.onclick=()=>{$('voice').value=b.dataset.voice;$('voice').dispatchEvent(new Event('change'));el.querySelectorAll('[data-voice]').forEach(x=>x.setAttribute('aria-checked',x===b));});
    dock({a:['다음',()=>helloStep(1)]});}
  else if(i===1){if(S.stream)return helloStep(2);tone('listen');page(el,{big:'마이크를 허락해 주세요',say:'소리를 들어야 몸 속 그림이 움직여요. 단추를 누르고, 브라우저가 물으면 "허용"을 눌러 주세요.',more:'<p class="f3-note">녹음은 이 기기 밖으로 나가지 않아요. 이어폰을 끼면 더 정확해요.</p>'});
    dock({a:['마이크 켜기',async()=>{$('dkA').disabled=true;const ok=await startMic();$('dkA').disabled=false;if(!HL.on||HL.i!==1)return;if(ok)return helloStep(2);
      tone('fix');page(el,{big:'마이크가 켜지지 않았어요',small:true,say:MIC_HELP,more:'<p class="f3-note">지금은 마이크 없이 둘러봐도 괜찮아요. 나중에 언제든 켤 수 있어요.</p>'});$('dkA').textContent='다시 켜 보기';}],b:['마이크 없이 보기',helloSkip]});}
  else if(i===2){tone('sing');HL.voiced=0;HL.last=null;HL.heard=[];page(el,{big:'편한 높이로 "아—"',say:'말하듯 편하게, 2초만 길게 내 보세요. 위의 몸 속 그림이 같이 움직여요.',
      more:'<div class="f3-hear"><b id="hlNote">…</b><span class="f3-bar"><i id="hlBar"></i></span><small id="hlSub">듣고 있어요</small></div>'});
    dock({b:['이 단계 넘기기',()=>helloStep(3)],solid:'none'});partCap();HL.timer=setInterval(helloListen,100);}
  else{tone('good');const m=HL.heard.length?Math.round(median(HL.heard)):null;
    page(el,{big:m!=null?`방금 낸 음은 ${korNote(m)}`:'준비가 끝났어요',say:m!=null?`${noteKo(m)} 높이였어요. 이제 첫 레슨을 해 볼까요. 하루 10분, 한 번에 하나씩 알려 드려요.`:'이제 첫 레슨을 해 볼까요. 하루 10분, 한 번에 하나씩 알려 드려요.'});
    dock({a:['첫 레슨 시작',()=>{helloOff();try{const D=load('bc_daily',{}),k=dayKey();D[k]=Object.assign(D[k]||{},{tutorial:1});store('bc_daily',D);}catch(e){}runStart();}]});}}
function helloListen(){if(!HL.on||HL.i!==2)return;const sub=$('hlSub'),bar=$('hlBar'),note=$('hlNote');if(!sub)return;
  if(!S.stream){sub.textContent='마이크가 꺼져 있어요';return;}
  const f=S.live[S.live.length-1];if(!f||f===HL.last)return;const dt=HL.last?Math.min(0.2,Math.max(0,f.t-HL.last.t)):0.05;HL.last=f;
  if(f.voiced&&f.f0){HL.voiced+=dt;const m=hzToMidi(f.f0);HL.heard.push(m);note.textContent=korNote(Math.round(m));sub.textContent='좋아요, 그대로';}
  else sub.textContent=HL.voiced>0?'조금만 더 길게':'듣고 있어요';
  bar.style.width=Math.min(100,HL.voiced/2*100)+'%';
  if(HL.voiced>=2){clearInterval(HL.timer);HL.timer=null;sub.textContent='들었어요';setTimeout(()=>{if(HL.on&&HL.i===2)helloStep(3);},700);}}

/* =========================================================
   옛 화면들도 같은 문법으로: 큰 한 문장 + 지금 할 일 하나 + 아래 같은 자리의 단추 하나.
   기능과 id는 그대로 두고, 자리만 옮기고 접는다. 진짜 단추(#trStart·#lvStart·#sgStart…)는 숨기고 아래 띠의 단추가 대신 눌러 준다.
   ========================================================= */
const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const press=id=>()=>{const b=$(id);if(b)b.click();};
function mkHead(view,big,say){const h=mk('header','f3-page f3-head',`<h2 class="f3-big sm">${big}</h2>${say?`<p class="f3-say">${say}</p>`:''}`);view.prepend(h);return h;}
function mkFold(title,nodes,open){const d=mk('details','f3-fold',`<summary><b>${title}</b></summary>`),b=mk('div','f3-fold-b');d.appendChild(b);(nodes||[]).filter(Boolean).forEach(n=>b.appendChild(n));if(open)d.open=true;return d;}
function adopt(d,title){if(!d)return null;d.classList.add('f3-fold');d.classList.remove('card');const s=d.querySelector(':scope>summary');if(s)s.innerHTML=`<b>${title}</b>`;
  const b=mk('div','f3-fold-b');[...d.childNodes].forEach(n=>{if(n!==s)b.appendChild(n);});d.appendChild(b);return d;}
function mkFolds(view,list,label){const w=mk('div','f3-folds',label===''?'':`<h3 class="f3-folds-h">${label||'더 보기'}</h3>`);list.filter(Boolean).forEach(x=>w.appendChild(Array.isArray(x)?mkFold(x[0],x[1],x[2]):x));view.appendChild(w);return w;}
const lab=id=>{const e=$(id);return e?e.closest('label')||e:null;};
const kids=(el,skip)=>el?[...el.children].filter(n=>!n.matches(skip||'.eyebrow,h2,.card-h')):[];
const cardTitle=c=>{const h=c.querySelector('h2,h3');return h?h.textContent.trim():'';};

const LEG={
  breath:{dock:()=>TR.running?(TR.wait?{a:[TR.wait,()=>{if(TR.go)TR.go();}],b:['멈추기',press('trStart')]}:{b:['멈추기',press('trStart')],solid:'none'}):{a:[(TR.results&&TR.results.length)||brCut()?'한 번 더 하기':'시작',press('trStart'),!TR.running&&TR.ph!=='idle']}},
  routine:{dock:()=>RT.running?{b:['멈추기',press('rtStop')],solid:'none',hint:/지금 부르세요/.test($('rtStatus').textContent)?'부르는 중':'듣는 중'}:LZ.running?{b:['멈추기',press('lvStop')],solid:'none',hint:/지금 부르세요/.test($('lvNow').textContent)?'부르는 중':'듣는 중'}:{a:[LZ.res&&LZ.res.length?'한 번 더 하기':'시작',press('lvStart')],b:!$('lvSum').hidden?['다른 연습 고르기',()=>{fresh('routine');legPoll(true);}]:null}},
  song:{dock:()=>SG.running?{b:['멈추기',press('sgStop')],solid:'none',hint:'부르는 중'}:{a:[$('sgBody').hidden?'부르기':'한 번 더 부르기',press('sgStart')],b:['먼저 듣기',press('sgDemoPiano')]}},
  mirror:{dock:()=>MR.running?{b:['멈추기',press('mrStop')],solid:'none',hint:($('mrStatus').textContent||'부르는 중').replace(/!$/,'')}:MR.res&&$('mrHearFix')?{a:['고친 내 소리 듣기',press('mrHearFix')],b:['한 번 더 부르기',press('mrStart')]}:{a:[MR.res?'한 번 더 부르기':'부르기',press('mrStart')],b:['먼저 듣기',press('mrListen')]}},
  studio:{dock:()=>!S.stream?{a:['마이크 켜기',()=>startMic()]}:S.recording?{a:['녹음 멈추기',press('recBtn')],hint:'녹음하고 있어요. 다 냈으면 멈추기를 눌러요'}:{a:[$('fbCard').hidden?'녹음 시작':'다시 녹음',press('recBtn')],b:$('fbCard').hidden?['모범 소리',press('playTarget')]:['내 소리 듣기',press('playMine')],hint:$('fbCard').hidden?'단추를 누르고 한 음을 3초쯤 길게 내요':''}},
  guide:{dock:()=>{const E=typeof NB!=='undefined'&&NB.ear;return {a:[!E?'들려주기':E.done?'다음 문제':'다시 듣기',press('earPlay')]};}},
  learn:{dock:()=>({a:['다음 이야기',()=>nextFold('t-learn')]})},
  masters:{dock:()=>{const p=$('mPlayer'),on=p&&!p.paused;return on?{a:['멈추기',()=>p.pause()]}:{a:['첫 곡 들어 보기',()=>{const b=q('#clips button[data-m]');if(b)b.click();}]};}},
  hist:{dock:()=>({a:['오늘 레슨 하러 가기',()=>go('today')]})},
  notes:{dock:()=>({a:['규칙 적기',()=>{const d=$('f3Rules');if(d)d.open=true;const t=$('nbRuleT');if(t){t.scrollIntoView({block:'center'});t.focus();}}]})},
  setup:{dock:()=>{const st=[['rgLow','가장 낮은 음 재기'],['rgHigh','가장 높은 음 재기'],['rgSiren','낮은 데서 높은 데까지 재기']].find(([id])=>!$(id+'Res').textContent.trim());
    /* 4차: 목소리 종류를 이미 맞췄으면 같은 단추가 남지 않고 마이크 맞추기 세 단계로 넘어간다 */
    const ap=$('rgApply'),apOn=ap&&ap.offsetParent!==null&&!ap.disabled&&typeof RG!=='undefined'&&RG.rec&&$('voice').value!==RG.rec;
    const cal=[['calNoise','방 소음 재기'],['calMic','마이크 버릇 재기'],['calVoice','내 기준 소리 재기']].find(([id])=>$(id)&&$(id+'Res')&&!$(id+'Res').textContent.trim());
    const see=id=>()=>{const b=$(id);if(b){b.scrollIntoView({block:'center'});b.click();}};
    if($('rgLow').disabled)return{a:['재고 있어요',()=>{},true],hint:'끝날 때까지 기다려 주세요'}; /* 재는 동안에는 다음 단추가 미리 눌리지 않게 */
    return st?{a:[st[1],press(st[0])]}:apOn?{a:['추천 목소리 종류로 바꾸기',press('rgApply')]}:cal?{a:[cal[1],see(cal[0])]}:{a:['처음부터 다시 재기',press('rgLow')]};}},
  home:{dock:()=>{const b=q('#homeHero button');return b?{a:[b.textContent.trim()||'시작',()=>b.click()]}:null;}}
};
function nextFold(id){const L=[...document.querySelectorAll('#'+id+' .f3-folds>.f3-fold')];if(!L.length)return;let i=L.findIndex(d=>d.open);L.forEach(d=>d.open=false);const d=L[(i+1)%L.length];d.open=true;
  requestAnimationFrame(()=>d.scrollIntoView({block:'start',behavior:REDUCE?'auto':'smooth'}));}
/* tools.js 의 '내가 골라서 연습하기' 상태(R). 이 파일 안의 R(레슨 흐름)과 이름이 같아 바깥 것을 따로 집어 온다 */
const RT=(0,eval)('typeof R!=="undefined"?R:null')||{running:false,results:[]};
const legBusy=v=>!!({breath:TR.running,routine:LZ.running||RT.running,song:SG.running,mirror:MR.running,studio:S.recording}[v]);
function legTone(v){if(v==='breath')return TR.ph==='inhale'||TR.ph==='hold'?'listen':TR.ph==='hiss'?'sing':'rest';
  if(v==='routine')return /지금 부르세요/.test(RT.running?$('rtStatus').textContent:$('lvNow').textContent)?'sing':'listen';return 'sing';}
const brCut=()=>!TR.running&&(!!TR.stopped||TR.ph!=='idle');
function breathRes(){const r=$('f3BrRes');if(!r)return;const L=TR.results||[],cut=brCut(),show=!TR.running&&(L.length>0||cut);r.hidden=!show;$('f3BrMore').hidden=!show||cut;if(!show)return;
  if(cut){r.querySelector('h2').textContent='중간에 멈췄어요';r.querySelector('p').textContent='끝까지 하지 않아서 기록도, 오늘 레슨 표시도 하지 않았어요.';return;}
  const w=L.find(x=>x.lv==='bad')||L.find(x=>x.lv==='warn');
  const sh=L.filter(x=>x.유지초<x.목표초*0.8).sort((a,b)=>a.유지초/a.목표초-b.유지초/b.목표초)[0];
  r.querySelector('h2').textContent=!w?'끝까지 고르게 내쉬었어요':sh?(sh.유지초<sh.목표초*0.5?`숨이 많이 일찍 끝났어요. ${sh.목표초}초 가운데 ${sh.유지초}초였어요`:'숨이 조금 일찍 끝났어요'):w.lv==='bad'?'한 번 더 해 봐요':'조금만 더 고르게';
  r.querySelector('p').textContent=!w?`${L.length}번 모두 흔들림 없이 해냈어요. 다음에는 조금 더 가늘고 길게 내쉬어 보세요.`:w.평가;}
/* 결과가 떠 있을 때: 잘했으면 풀빛, 고칠 것이 있으면 호박빛 */
function legRes(v){if(v==='mirror')return MR.res&&$('mrOut').firstElementChild?($('mrHearFix')||/잡히지 않았어요/.test($('mrOut').textContent)?'fix':'good'):'';if(v==='song')return $('sgBody').hidden?'':$('sgOne').classList.contains('good')?'good':'fix';
  if(v==='routine')return $('lvSum').hidden?'':$('lvSum').querySelector('.tag.good')?'good':'fix';
  if(v==='studio'){if($('fbCard').hidden)return '';const n=parseFloat($('score').textContent);return n>=80?'good':'fix';}
  if(v==='breath')return brCut()||!TR.results.length?'':TR.results.some(x=>x.lv!=='good')?'fix':'good';return '';}
let legSig='';
function legPoll(force){const v=app.dataset.v,L=LEG[v];if(!L){if(app.dataset.busy)app.dataset.busy='';if(app.dataset.res)app.dataset.res='';return;}
  if(v==='studio'){const n=$('liveNote');if(n)n.classList.toggle('nil',n.textContent.trim().length<2);}
  const run=R.on&&R.card==='work'&&v===R.view,s=run?stepOf(R.i):null,bz=legBusy(v),D=L.dock()||{},rs=legRes(v),t=bz?legTone(v):rs||'rest';
  if(run){if(bz)R.ran=true;else if(rs)R.ran=false;else if(R.ran){R.ran=false;legSig='';return runIntro(R.i);}} /* 도중에 멈췄고 결과가 없으면 설명 카드로 */
  const sig=[v,run,s&&s.done,bz,t,D.a&&D.a[0],D.b&&D.b[0],D.hint,D.a&&D.a[2],v==='breath'?TR.results.length+(brCut()?'s':''):0].join('|');if(!force&&sig===legSig)return;legSig=sig;
  const res0=app.dataset.res,bz0=app.dataset.busy;app.dataset.busy=bz?'1':'';app.dataset.res=bz?'':rs;
  /* 4차: 노래를 시작할 때 맨 아래 안내 줄(#sgStatus)이 아래 띠에 가리면 그만큼만 올려 준다 */
  if(bz&&bz0!=='1'&&v==='song')setTimeout(()=>{const e=$('sgStatus'),d=$('f3Dock'),sc=document.querySelector('.views');if(!e||!d||!sc||!e.offsetParent)return;const over=e.getBoundingClientRect().bottom+8-d.getBoundingClientRect().top;if(over>0)sc.scrollTop+=over;},350);
  /* 결과가 막 나왔을 때는 맨 위 한 줄이 보이게 화면을 위로 올린다(내 노래 고치기는 결과 뒤 화면이 맨 아래로 밀려 있었다) */
  if(!bz&&rs&&!res0){const sc=document.querySelector('#app .views');const up=()=>{if(sc&&app.dataset.v===v&&app.dataset.res)sc.scrollTop=0;};up();setTimeout(up,120);setTimeout(up,450);}if(v==='breath')breathRes();tone(t);
  if(run){const T=Plan.today(),last=R.i===T.steps.length-1,nx=nxOf(s,last);
    if(bz)dock(D.a&&D.b?{a:D.a,b:D.b,hint:D.hint||''}:{b:D.b||D.a,solid:'none',hint:D.hint||''}); /* 호흡: 기다리는 동안 "준비됐어요"와 "멈추기"를 같이 */
    else if(rs&&s.done)dock({a:nx,b:D.a?['한 번 더',D.a[1]]:null,hint:rs==='fix'?(last?'고칠 곳이 보여요. 한 번 더 하거나 마쳐요':'고칠 곳이 보여요. 한 번 더 하거나 넘어가요'):(last?'잘했어요. 오늘 레슨을 마쳐요':'잘했어요. 다음으로 넘어가요')});
    else if(rs)dock({a:D.a?['한 번 더',D.a[1]]:null,b:nx,hint:'한 번 더 해 보거나 넘어가요'});
    else dock({a:D.a?[s.done?'한 번 더 하기':'시작',D.a[1]]:null,b:nx,hint:D.hint||''});}
  else if(D.a||D.b)dock(D);else dock(null);}
setInterval(()=>legPoll(false),200);

function legBuild(){const B={};
  B.breath=()=>{const v=$('t-breath'),h=mkHead(v,'숨을 길게, 고르게','풍선처럼 들이쉬고, 바늘구멍으로 바람 빼듯 "스—" 내쉬어요. 8·12·16초 세 번. 말로 알려 주니 눈 감고 해도 돼요.');
    const r=mk('div','f3-page f3-res','<h2 class="f3-big sm"></h2><p class="f3-say"></p>');r.id='f3BrRes';r.hidden=true;h.after(r);
    const F=mkFolds(v,[['자세히 보기',[$('trRes').closest('.scroll')||$('trRes')]]],'');F.id='f3BrMore';F.hidden=true;};
  B.routine=()=>{const v=$('t-routine'),h=mkHead(v,'','피아노가 먼저 들려주면 같은 음을 따라 불러요. 한 번 부를 때마다 듣고 바로 말해 줘요.');
    const t=$('lvTitle');t.className='f3-big sm';h.querySelector('h2').replaceWith(t);
    const set=mk('div','f3-set');[lab('lvTempo'),lab('lvVoice'),$('lvTtsRow'),q('.prep[data-prep=routine]',v)].filter(Boolean).forEach(n=>set.appendChild(n));
    const F=mkFolds(v,[['다른 단계 고르기',kids(q('.lv-map',v))],['이 단계에서 배우는 것',[$('lvDesc')]],['빠르기 · 말로 알려 주기',[set]]]);
    F.appendChild(adopt(q('details.free-rt',v),'내가 골라서 연습하기'));q('.lv-map',v).hidden=true;};
  B.song=()=>{const v=$('t-song'),h=mkHead(v,'',''),main=q('.song-main',v);
    const t=$('sgTitle');t.className='f3-big sm';h.querySelector('h2').replaceWith(t);const m=$('sgMeta');m.className='f3-note';h.appendChild(m);
    main.prepend($('sgResult'));
    const set=mk('div','f3-set');[lab('sgTempo'),q('.sg-moreset',v),$('sgDemoVoice'),$('sgScoreBtn'),q('.prep[data-prep=song]',v)].filter(Boolean).forEach(n=>set.appendChild(n));
    const imp=$('sgFile').closest('.card');
    const F=mkFolds(v,[['빠르기 · 음 높이 · 되풀이',[set]],['악보 넣기 · 내가 넣은 곡',kids(imp)]]);
    F.insertBefore(adopt($('sgInterpBox'),'구절마다 부르는 법 적어 두기'),F.children[2]||null);q('.song-side',v).hidden=true;};
  B.mirror=()=>{const v=$('t-mirror');mkHead(v,'아는 노래를 한 번 불러 보세요','"하나, 둘, 셋, 넷" 세어 준 뒤 가사가 크게 나와요. 다 부르면 틀린 곳을 내 목소리로 고쳐서 들려 드려요.');
    const F=mkFolds(v,[]);F.appendChild(adopt(q('details.mr-opt',v),'따라 부를 때 소리 · 예시 보기'));F.appendChild(adopt(q('details.mr-modelbox',v),'모범 소리 고르기'));};
  B.studio=()=>{const v=$('v-studio'),h=mkHead(v,'한 음을 길게 내 보세요','모음과 음을 고르고, 아래 단추를 누른 뒤 3초쯤 길게 내요. 끝나면 소리를 자세히 봐 드려요.');
    const opts=mk('div','f3-opts');document.querySelectorAll('.f3-top .session .sel.st').forEach(n=>opts.appendChild(n));h.after(opts);
    const tuner=q('.card.tuner',v);opts.after(tuner);const fb=$('fbCard');tuner.after(fb);
    const more=mk('details','f3-fold f3-fb-more','<summary><b>자세히 보기</b></summary>'),mb=mk('div','f3-fold-b');more.appendChild(mb);
    /* 결과는 한 줄(점수와 한마디)만 먼저. 긴 설명과 듣기 단추들은 '자세히 보기' 안으로 */
    const pg=$('playGood');if(pg)pg.classList.remove('primary');const cp=$('copyRep');if(cp&&!cp.querySelector('span')){cp.classList.remove('icon');cp.appendChild(mk('span','','결과 글 복사'));}
    [$('coachText'),fb.querySelector('.fb-actions'),$('refBox'),$('topFix'),$('cats'),$('findings'),fb.querySelector(':scope>details')].filter(Boolean).forEach(n=>mb.appendChild(n));fb.appendChild(more);
    const card=id=>kids($(id)||q(id,v));
    mkFolds(v,[['소리 숫자로 보기',kids(q('#meters',v).closest('.card'),'.eyebrow,h2')],['소리 그림으로 보기',kids($('spec').closest('.card'),'.eyebrow,h2')],['자세 보기 (카메라)',kids($('camCard'),'.eyebrow,h2')],
      ['내 몸과 목표 몸 나란히 보기',kids($('xrCard'),'.eyebrow,h2')],['부르기 전에 읽을 내 규칙',[q('.prep[data-prep=studio]',v)]]]);
    q('.studio',v).hidden=true;};
  B.guide=()=>{const v=$('t-guide');mkHead(v,'어느 쪽이 좋은 소리일까요','같은 음을 두 번 들려줘요. 하나는 좋은 소리, 하나는 고칠 소리예요. 높이는 같으니 소리의 빛깔만 들어 보세요.');
    const cards=[...v.querySelectorAll('.page>.card')];
    mkFolds(v,[['어려움 고르기',[lab('earLv')]],['좋은 소리와 고칠 소리 모아 듣기',kids(cards[1])],['소리가 나는 원리',kids(cards[2])]]);cards[1].hidden=true;cards[2].hidden=true;};
  B.learn=()=>{const v=$('t-learn');mkHead(v,'성악 이야기','하나씩 펼쳐 읽어 보세요. 다 읽으면 아래 단추로 다음 이야기로 넘어가요.');
    const ids=['lnDir','lnKor','lnTerms','lnMyth','lnHist','lnTosi','lnMeas'];
    const F=mkFolds(v,ids.map((id,i)=>{const c=$(id);return c?[cardTitle(c),kids(c),i===0]:null;}),'');F.appendChild(adopt($('lnSrc'),'이 글의 출처'));q('.page',v).hidden=true;};
  B.masters=()=>{const v=$('t-masters');mkHead(v,'백 년 전 거장은 이렇게 불렀어요','옛 녹음을 재서 무엇이 달랐는지 찾았어요. 듣고 싶은 곳의 단추를 누르세요.');
    const lib=$('libName').closest('.card'),emo=$('emos').closest('.card');
    mkFolds(v,[['거장들의 여섯 가지 버릇',kids($('mHabits'))],['감정을 싣는 법',kids(emo)],['좋아하는 성악가의 소리 재 보기',kids(lib)]]);$('mHabits').hidden=true;emo.hidden=true;lib.hidden=true;};
  B.hist=()=>{const v=$('t-hist');mkHead(v,'지금까지 한 연습','연습할 때마다 여기에 쌓여요. 위로 올라가는 선이면 잘 가고 있는 거예요.');
    const emp=mk('p','f3-empty','아직 기록이 없어요. 오늘 레슨이나 자유 연습을 한 번 하면 여기에 첫 줄이 생겨요.');emp.id='f3HistEmpty';emp.hidden=true;q('.card',v).prepend(emp);
    mkFolds(v,[['보기 바꾸기 · 기록 지우기',[lab('histFilter'),$('histClear')]],['오늘 해 본 연습',[$('dailyHist')]]]);};
  B.notes=()=>{const v=$('t-notes');mkHead(v,'부르기 전에 읽는 내 규칙','선생님께 들은 말을 적어 두면, 부를 때마다 같은 자리에 띄워 드려요.');
    const cs=[...v.querySelectorAll('.page>.card:not(#myRec)')];
    const F=mkFolds(v,[['내 규칙',kids(cs[2]),true],['마음에 든 내 소리',kids(cs[1])],['좋은 소리를 가려내는 세 단계',kids(cs[0])]],'');F.children[0].id='f3Rules';cs.forEach(c=>c.hidden=true);};
  B.setup=()=>{const v=$('t-setup');mkHead(v,'내 목소리 높이를 재요','가장 낮은 음, 가장 높은 음, 그리고 낮은 데서 높은 데까지 한 번에. 세 번이면 끝나요.');
    const cs=[...v.querySelectorAll('.page>.card')];
    mkFolds(v,[['마이크 맞추기',kids(cs[2])],['음마다 내 소리 상태',kids(cs[1])],['녹음 파일 살펴보기',kids(cs[3])],['그 밖의 설정',kids(cs[4])]]);cs.slice(1).forEach(c=>c.hidden=true);};
  B.home=()=>{const v=$('t-home');mkHead(v,'무엇을 고치고 싶나요','목 힘 빼기, 높은 음, 울림처럼 목적을 고르면 연습을 순서대로 이어 드려요.');
    const ds=[...v.querySelectorAll('details.home-more')];if(ds[0]){ds[0].open=true;ds[0].classList.add('f3-open');}
    if(ds[1]){const F=mkFolds(v,[]);F.appendChild(adopt(ds[1],'요즘 결과 · 내 목소리'));}};
  Object.keys(B).forEach(k=>{try{B[k]();}catch(e){console.error('f3 legBuild '+k,e);}});}
legBuild();
function histEmpty(){const e=$('f3HistEmpty');if(!e)return;const none=!(load('bc_hist',[])||[]).length;e.hidden=!none;$('t-hist').dataset.empty=none?'1':'';}

new MutationObserver(partCap).observe($('micBtn'),{attributes:true,attributeFilter:['class']});
/* ---------- 자판: Esc 는 '멈추기 → 그만하기 → 뒤로' 순서로 한 걸음 물러난다 ---------- */
let kbd=false;
document.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Enter'||e.key===' ')kbd=true;if(e.key!=='Escape')return;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||'')))return;const od=document.querySelector('#app .views details[open]:focus-within');
  const stopB=[$('dkA'),$('dkB')].find(b=>!b.hidden&&/멈추|멈춤/.test(b.textContent));
  if(stopB){stopB.click();e.preventDefault();return;}
  if(od&&!od.classList.contains('f3-open')){od.open=false;const sm=od.querySelector('summary');if(sm)sm.focus();e.preventDefault();return;}
  if(!$('f3Strip').hidden){$('f3Quit').click();e.preventDefault();return;}
  const bk=$('f3Back');if(bk&&bk.offsetParent){bk.click();e.preventDefault();}});
document.addEventListener('pointerdown',()=>{kbd=false;},true);
/* 화면이 바뀌면 자판 쓰는 사람의 초점을 그 화면의 강조 단추로 */
new MutationObserver(()=>{if(!kbd)return;setTimeout(()=>{const a=$('dkA');if(a&&!a.hidden&&a.offsetParent&&!$('f3Dock').hidden)a.focus();else{const h=document.querySelector('#app .view.on button, #app .view.on [tabindex]');if(h)h.focus();}},60);}).observe(app,{attributes:true,attributeFilter:['data-v']});
/* ---------- 소리는 한 번에 하나: 단추를 누르면 나던 소리부터 멈춘다 ----------
   연습이 돌아가는 중(멈추기 단추만 보일 때)에는 끼어들지 않는다. 같은 단추를 또 눌러도 겹치지 않는다. */
function preStop(){if(app.dataset.busy==='1'||VZ.busy||RT.running||(window.runsActive&&runsActive())||LZ.running||SG.running||MR.running||TR.running||SoundGuard.count()===0)return false;SoundGuard.stopAll('f3-next');return true;}
document.addEventListener('click',e=>{if(!e.isTrusted)return;const b=e.target.closest('button,[role="button"],.vk,.pk,[data-play]');if(!b||b.closest('#f3Nav'))return;preStop();},true);
/* ---------- 확인 판: 브라우저 기본 확인 창(confirm) 대신 앱 모양 판 ----------
   다른 파일의 confirm(...) 은 바로 답을 받아야 해서, 첫 번째는 '아니오'로 돌려주고 판을 띄운 뒤
   "네"를 누르면 방금 눌렀던 단추를 한 번 더 눌러 주고 그때 '예'로 답한다. */
(function(){let last=null,pass=false,back=null;const native=window.confirm.bind(window);
  document.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('button,a,[role="button"],summary'):null;if(b&&!b.closest('#f3Ask'))last=b;},true);
  const box=document.createElement('div');box.id='f3Ask';box.hidden=true;box.setAttribute('role','alertdialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','f3AskT');
  box.innerHTML='<div class="f3-ask-card"><p id="f3AskT"></p><div class="f3-ask-row"><button type="button" class="btn" id="f3AskNo">아니요</button><button type="button" class="btn primary" id="f3AskYes">네</button></div></div>';
  document.body.appendChild(box);const no=box.querySelector('#f3AskNo'),yes=box.querySelector('#f3AskYes');
  const close=()=>{box.hidden=true;if(back&&back.isConnected)try{back.focus();}catch(e){}};
  no.onclick=()=>{close();};
  yes.onclick=()=>{const t=back;close();if(t&&t.isConnected){pass=true;try{t.click();}finally{pass=false;}}};
  box.addEventListener('click',e=>{if(e.target===box)close();});
  box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===no?yes:no).focus();}});
  window.confirm=function(msg){if(pass){pass=false;return true;}if(!last||!last.isConnected)return native(msg);
    back=last;box.querySelector('#f3AskT').textContent=String(msg==null?'':msg);box.hidden=false;no.focus();return false;};
})();
/* 내 노래 고치기: 부르는 동안 가사 칸 줄이 '멈추기' 밑으로 들어가지 않게 줄 안에서만 밀리고, 지금 부를 칸을 따라간다 */
(function(){const st=$('mrStrip');if(!st)return;new MutationObserver(()=>{if(!MR.running)return;const c=st.querySelector('.cur');if(!c)return;
  const top=c.getBoundingClientRect().top-st.getBoundingClientRect().top+st.scrollTop,want=top-(st.clientHeight-c.offsetHeight)/2;if(st.scrollHeight>st.clientHeight+2)st.scrollTop=Math.max(0,want);}).observe(st,{childList:true});})();
/* 접힌 칸을 폈는데 내용이 아래 단추 밑에 생기면 그 칸을 보이는 자리로 올린다 */
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.open||!d.closest||!d.closest('#app .views'))return;const sc=document.querySelector('#app .views');if(!sc)return;
  requestAnimationFrame(()=>{const b=sc.getBoundingClientRect(),r=d.getBoundingClientRect();if(r.bottom>b.bottom-8)sc.scrollTop+=Math.min(r.top-b.top-8,r.bottom-b.bottom+16);});},true);
/* 기록을 지운 바로 뒤에는 새 빈 화면으로 다시 그린다 */
(function(){const b=$('histClear');if(b)b.addEventListener('click',()=>setTimeout(()=>{try{if(typeof renderHist==='function')renderHist();histEmpty();}catch(e){}},0));})();
/* 소리 노트 규칙: 체크 칸뿐 아니라 규칙 글 줄을 눌러도 켜고 끌 수 있다 */
document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target.closest('.nb-rule .nb-rt'):null;if(!t)return;const c=t.parentElement.querySelector('input[type=checkbox][data-on]');if(c){c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}));t.parentElement.classList.toggle('off',!c.checked);}});
window.F3last=()=>{try{return !!(R.on&&R.i===Plan.today().steps.length-1);}catch(e){return false;}};
window.F3={hello,runStart,run:R,dock,tone,preStop};
/* ---------- 그냥 부르기: 마이크만 켜고 부르면 몸 속 그림과 고칠 점이 바로 뜬다 ---------- */
const SG2={t:0,mic:null};
function singDock(){const on=!!S.stream;SG2.mic=on;dock({a:[on?'마이크 끄기':'마이크 켜기',()=>{$('micBtn').click();}],hint:on?'듣고 있어요. 편하게 불러 보세요':''});}
function singView(){tone('rest');strip(null);singDock();singTick();}
function singTick(){if(app.dataset.v!=='sing')return;const on=!!S.stream;if(on!==SG2.mic)singDock();
  const src=$('stProb'),dst=$('f3SingProb');if(src&&dst&&dst.innerHTML!==src.innerHTML)dst.innerHTML=src.innerHTML;
  let lv=null;try{lv=on&&typeof liveCore==='function'&&liveCore();}catch(e){}tone(lv?'sing':'rest');
  /* 바탕색: 고칠 점이 적을수록 산호색 → 꿀색 → 풀색으로 천천히 옮겨 감 */
  if(lv){let t=1;try{probs(lv).forEach(([g])=>{t-=g==='bad'?0.55:g==='warn'?0.28:0;});}catch(e){}t=Math.max(0,Math.min(1,t));
    SG2.sc=SG2.sc==null?t:SG2.sc*0.65+t*0.35;app.style.setProperty('--sing-mix',singMix(SG2.sc));}else SG2.sc=null;
  setTimeout(singTick,300);}
/* bc-redesign: 색은 tokens.css의 --coral → --honey → --leaf 사이를 섞는다 */
function singMix(x){const C=['--coral','--honey','--leaf'],i=x<0.5?0:1,k=x<0.5?x/0.5:(x-0.5)/0.5;
  return `color-mix(in srgb, var(${C[i+1]}) ${Math.round(k*100)}%, var(${C[i]}))`;}
/* ---------- 의견 보내기: 서버 없이, 고른 답을 글로 묶어 카톡(공유 창)으로 보낸다 ---------- */
const FB={acc:['잘 맞았어요','반쯤 맞았어요','잘 안 맞았어요','아직 잘 모르겠어요'],
  like:['그냥 부르기','몸 속 그림','오늘 레슨(12주)','발성 연습','호흡','노래 · 성가대','내 노래 고치기','한 음 자세히'],
  pay:['안 낼래요','월 3,000원','월 5,000원','평생 3만 원','평생 5만 원']};
const fbA={acc:[],like:[],pay:[]};let fbDev='';
function fbInfo(){const ua=navigator.userAgent,ios=/iPhone|iPad/.test(ua),and=/Android/.test(ua);
  let dev=fbDev||(ios?'아이폰':and?((ua.match(/Android [\d.]+; ([^;)]+)/)||[])[1]||'안드로이드'):'컴퓨터');
  if(ios){const v=(ua.match(/OS (\d+)_/)||[])[1];if(v)dev+=' (iOS '+v+')';}
  const br=/SamsungBrowser/.test(ua)?'삼성 인터넷':/CriOS|Chrome/.test(ua)?'크롬':/Safari/.test(ua)?'사파리':'기타';
  const vo=$('voice')&&$('voice').selectedOptions[0]?$('voice').selectedOptions[0].text:'-';
  let st=0;try{st=typeof streak==='function'?streak():0;}catch(e){}
  return [['휴대폰',dev],['브라우저',br+(isApp2()?' · 앱으로 설치함':'')],['목소리',vo],['과정',Plan.state.week+'주차, 이번 주 '+Plan.days()+'일'],['이어서 연습',st+'일째']];}
function fbView(){tone('rest');strip(null);
  if(!fbDev&&navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues)navigator.userAgentData.getHighEntropyValues(['model']).then(h=>{if(h.model){fbDev=h.model;if(app.dataset.v==='fb')fbFill();}}).catch(()=>{});
  document.querySelectorAll('#f3-fb .fb-q').forEach(fs=>{const q=fs.dataset.q,multi=!!fs.dataset.multi,box=fs.querySelector('.fb-ch');
    box.innerHTML=FB[q].map(t=>`<button type="button" class="fb-c" aria-pressed="${fbA[q].includes(t)}">${t}</button>`).join('');
    box.querySelectorAll('.fb-c').forEach(b=>b.onclick=()=>{const t=b.textContent,on=fbA[q].includes(t);
      if(multi)fbA[q]=on?fbA[q].filter(x=>x!==t):fbA[q].concat(t);else fbA[q]=on?[]:[t];
      box.querySelectorAll('.fb-c').forEach(x=>x.setAttribute('aria-pressed',fbA[q].includes(x.textContent)));fbDock();});});
  fbFill();fbDock();}
function fbFill(){$('fbAuto').innerHTML=fbInfo().map(([k,v])=>`<li><span>${k}</span>${String(v).replace(/[<>&]/g,'')}</li>`).join('');}
function fbText(){const L=['[벨칸토 코치 의견]','1. 고칠 점이 맞았나: '+(fbA.acc[0]||'-'),'2. 좋았던 것: '+(fbA.like.join(', ')||'-'),'3. 낼 수 있는 돈: '+(fbA.pay[0]||'-')];
  const b=$('fbBug').value.trim(),w=$('fbWish').value.trim();L.push('4. 헤맨 곳: '+(b||'-'),'5. 하고 싶은 말: '+(w||'-'),'',...fbInfo().map(([k,v])=>'· '+k+': '+v));return L.join('\n');}
function fbDock(){const n=(fbA.acc.length?1:0)+(fbA.like.length?1:0)+(fbA.pay.length?1:0);
  dock({a:['카톡으로 보내기',fbSend],hint:n<3?'1~3번을 고르면 더 도움이 돼요 ('+n+'/3)':'고마워요! 단추를 누르고 카톡을 고르세요'});}
/* bc-final(W1, 피드백 2 '공유 단추가 잘 안 돼요'): 공유 창 → 실패·미지원이면 복사 → 그것도 안 되면 글 상자 + 파일로 받기.
   아이폰 카톡 안 브라우저처럼 share가 없거나 거절되는 곳, 클립보드가 막힌 곳에서도 끝까지 보낼 길을 남긴다 */
async function copyText(t){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(t);return true;}}catch(e){}
  const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.left='0';ta.style.opacity='0';document.body.appendChild(ta);
  let ok=false;try{ta.focus();ta.select();ta.setSelectionRange(0,t.length);ok=document.execCommand('copy');}catch(_){ok=false;}ta.remove();return ok;}
function fbManual(t){let box=$('fbManual');if(!box){box=document.createElement('div');box.id='fbManual';box.className='bc-manual';q('#f3-fb .f3-page').appendChild(box);}
  box.hidden=false;box.innerHTML='<p class="bc-aux">이 기기에선 바로 보내기가 안 돼요. 아래 글을 길게 눌러 모두 고른 뒤 복사해 카톡에 붙여 넣거나, 파일로 받아 보내 주세요.</p><textarea readonly rows="8" aria-label="보낼 글"></textarea><button type="button" class="bc-tl" id="fbFile">파일로 받기</button>';
  const ta=box.querySelector('textarea');ta.value=t;
  $('fbFile').onclick=()=>{const u=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='벨칸토_의견.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);};
  box.scrollIntoView({block:'center'});try{ta.focus();ta.select();}catch(e){}}
async function fbSend(){const t=fbText();
  if(navigator.share){try{await navigator.share({text:t});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  if(await copyText(t)){note('내용을 복사했어요. 카톡 대화창에 붙여 넣어 주세요.',5000);return;}
  fbManual(t);}
/* ---------- 시작 안내(글): 가로로 돌리기 · 홈 화면에 고정 ---------- */
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;if(!$('f3Start').hidden)startFill();});
const isApp2=()=>matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone===true;
const phonePortrait=()=>matchMedia('(orientation:portrait) and (pointer:coarse) and (max-width:820px)').matches;
const canLock=()=>!!(document.documentElement.requestFullscreen&&screen.orientation&&screen.orientation.lock);
function startFill(){const rot=phonePortrait(),inst=!isApp2();$('f3StRot').hidden=!rot;$('f3StApp').hidden=!inst;$('f3StLock').hidden=!(rot&&canLock());
  const sam=/SamsungBrowser/.test(navigator.userAgent);
  $('f3StAppHow').innerHTML=IS_IOS?'Safari 아래쪽 <b>공유 단추(□↑)</b> → <b>홈 화면에 추가</b> → <b>추가</b>를 누르세요. 카카오톡 안이라면 먼저 <b>Safari로 열기</b>를 눌러 주세요.'
    :bip?'아래 단추를 누르면 홈 화면에 아이콘이 생기고, 주소창 없이 화면 전체로 열려요.'
    :sam?'아래쪽 <b>≡</b> → <b>현재 페이지 추가</b> → <b>홈 화면</b>을 누르세요.':'오른쪽 위 <b>⋮</b> → <b>홈 화면에 추가</b>(또는 <b>앱 설치</b>)를 누르세요. 카카오톡 안이라면 먼저 <b>다른 브라우저로 열기</b>를 눌러 주세요.';
  $('f3StInst').hidden=!bip;return inst;}
function startShow(){try{if(sessionStorage.getItem('f3_start')==='1'||localStorage.getItem('f3_start_no')==='1')return;}catch(e){}
  if(!startFill())return;$('f3Start').hidden=false;setTimeout(()=>$('f3StOk').focus(),50);}
function startClose(no){$('f3Start').hidden=true;try{sessionStorage.setItem('f3_start','1');if(no)localStorage.setItem('f3_start_no','1');}catch(e){}}
$('f3StOk').onclick=()=>startClose(false);$('f3StNo').onclick=()=>startClose(true);
$('f3Start').addEventListener('keydown',e=>{if(e.key==='Escape')startClose(false);});
$('f3StLock').onclick=async()=>{try{await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape');startClose(false);}catch(e){toast('이 휴대폰은 자동 고정이 안 돼요. 직접 가로로 돌려 주세요','info',4000);}};
$('f3StInst').onclick=async()=>{if(!bip)return;bip.prompt();const r=await bip.userChoice;bip=null;if(r.outcome==='accepted'){toast('홈 화면에 추가했어요. 이제 아이콘으로 여세요','good',4000);}startFill();if(!phonePortrait())startClose(false);};
matchMedia('(orientation:portrait)').addEventListener('change',()=>{if($('f3Start').hidden)return;if(!startFill())startClose(false);});
setTimeout(startShow,700);
/* ---------- 시작 ---------- */
if(!hello(false))go('today');
})();
