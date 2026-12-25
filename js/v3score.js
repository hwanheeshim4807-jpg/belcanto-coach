/* 벨칸토 코치 v3 — 노래 연습 악보 넣기 (2026-12-11, v3score)
   - 들어 있는 곡: audio/scores/index.json(OpenScore Lieder CC0 72곡 + 합창곡 1) + 연습곡 3개(곡 수에 안 셈). 고르면 '확인' 창(처음 4마디 듣기 · 이 악보로 연습).
   - 내 파일: MusicXML(.musicxml · .xml · .mxl 압축) = 그대로 정확. PDF·사진(JPG·PNG) = Claude API로 읽어 MusicXML로 바꿈(확인 필요).
     API 키는 사용자가 넣은 것을 이 기기 localStorage(bc3_claude_key)에만 둔다. 화면·콘솔에 키 값을 찍지 않는다.
   - 바뀐 악보는 v3wire.js의 parseXML → loadScoreText 경로로 그대로 넣는다(v3wire 내부가 닫혀 있어, 같은 화면 흐름을 거쳐 넘김).
   - 반주 시작이 소리 없이 멈추지 않게: 피아노 음원 준비가 9초 넘게 걸리면 합성 피아노로 먼저 시작, 탭할 때 오디오 깨우기.
   규칙: var/function만, 내 파일만. */
(function(){
'use strict';
if(window.BCScoreX)return;
var $=function(id){return document.getElementById(id);};
var KEY_LS='bc3_claude_key',MODEL='claude-opus-5-5';
var X={loaded:false,bridge:false,fake:{},n:0,cur:null,list:null,prev:{on:false,tm:null},abort:null};
window.BCScoreX=X;

/* ---------- 모양(이 파일 안에서만) ---------- */
(function(){var st=document.createElement('style');st.id='bsx-style';st.textContent=[
'#sheet{max-height:100vh;max-height:100dvh;overflow-y:auto;overscroll-behavior:contain}',
'.bsx{width:100%;display:flex;flex-direction:column;gap:8px;min-width:0}',
'.bsx-note{font-size:13px;line-height:19px;color:var(--sub);margin:0}',
'.bsx-note b{color:#09131F;font-weight:700}',
'.bsx-search{width:100%;box-sizing:border-box;height:44px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff;color:inherit}',
'.bsx-search:focus,.bsx-key:focus{outline:2px solid #09131F;outline-offset:1px}',
'.bsx-list{max-height:min(38vh,calc(100dvh - 400px));min-height:96px;overflow-y:auto;border:1px solid var(--line);border-radius:14px;background:#fff;-webkit-overflow-scrolling:touch}',
'.bsx-row{display:flex;flex-direction:column;align-items:flex-start;width:100%;border:0;border-bottom:1px solid var(--line);background:none;padding:10px 12px;text-align:left;cursor:pointer;font:inherit;color:inherit;min-width:0}',
'.bsx-row:last-child{border-bottom:0}',
'.bsx-row:active,.bsx-row:hover{background:#F5F7F8}',
'.bsx-row .t{font-size:15px;font-weight:600;line-height:21px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.bsx-row .d{font-size:12px;color:var(--sub);line-height:17px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.bsx-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:48px;border-radius:9999px;border:1px solid #09131F;background:#fff;color:#09131F;font:inherit;font-size:15px;font-weight:700;cursor:pointer;padding:8px 12px;box-sizing:border-box;text-align:center}',
'.bsx-btn.fill{background:#09131F;color:#fff}',
'.bsx-btn[disabled]{opacity:.5;cursor:default}',
'.bsx-keybox>*+*{margin-top:6px}.bsx-keybox{display:block;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:#fff}',
'.bsx-sum{cursor:pointer;font-size:14px;font-weight:700;line-height:22px;list-style-position:inside;padding:2px 4px;margin:-2px -4px;border-radius:8px}.bsx-sum span{font-weight:500;color:var(--sub);margin-left:4px}',
'.bsx-keyrow{display:flex;gap:6px;min-width:0}',
'.bsx-key{flex:1;min-width:0;height:40px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:inherit;font-size:16px}',
'.bsx-mini{flex:none;height:40px;border:0;border-radius:10px;background:#09131F;color:#fff;font:inherit;font-size:14px;font-weight:700;padding:0 12px;cursor:pointer}',
'.bsx-mini.ghost{background:#F2F4F6;color:inherit}',
'.bsx-stat{font-size:13px;line-height:19px;margin:0;color:var(--sub)}',
'.bsx-stat.ok{color:var(--good-dark,#0B7A43)}.bsx-stat.bad{color:var(--bad-dark,#B4232A)}',
'.bsx-info{font-size:14px;line-height:21px;margin:0;color:inherit;word-break:keep-all}',
'.bsx-warn{background:var(--warn-soft,#FFF4DB);color:var(--warn-dark,#8F5E00);border-radius:12px;padding:10px 12px;font-size:14px;line-height:20px;word-break:keep-all}',
'.bsx-warn.red{background:var(--bad-soft,#FDECEC);color:var(--bad-dark,#B4232A)}',
'.bsx-warn.good{background:var(--good-soft,#E6F7EE);color:var(--good-dark,#0B7A43)}',
'.bsx-grid{display:flex;gap:8px}.bsx-grid>*{flex:1;min-width:0}',
'.bsx-chk{display:flex;gap:6px;align-items:flex-start}.bsx-chk input{margin-top:3px;accent-color:#09131F}',
'.bsx-orig{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.bsx-orig img{height:160px;width:auto;border:1px solid var(--line);border-radius:8px;background:#fff}.bsx-orig .bsx-btn{flex:none;width:auto;text-decoration:none}',
'.bsx-edbox{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:#fff}',
'.bsx-mchip{border:1px solid var(--line);background:#fff;border-radius:9999px;min-width:32px;height:44px;margin:2px 2px 0 0;font:inherit;font-size:13px;font-weight:700;color:inherit;cursor:pointer;padding:0 8px}.bsx-mchip.on{background:#09131F;border-color:#09131F;color:#fff}',
'.bsx-mnum{width:72px;height:44px;border:1px solid var(--line);border-radius:8px;font:inherit;font-size:16px;padding:0 6px}',
'.bsx-staff{border-radius:10px;background:#F7F9FA;padding:4px}',
'.bsx-prow{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding-bottom:2px;margin-top:-12px}',/* 메조가 더해져 6개 → 3칸 두 줄(375에서 가려지지 않게) */
'@media (min-width:700px){.bsx-prow{grid-template-columns:repeat(6,auto);justify-content:start}}',
'.bsx-pchip{flex:none;height:44px;border:1px solid var(--line);border-radius:22px;background:#fff;color:var(--sub);font:inherit;font-size:13px;font-weight:700;padding:0 8px;cursor:pointer;white-space:nowrap}',
'.bsx-pchip.on{background:#09131F;border-color:#09131F;color:#fff}',
'.bsx-pchip:focus-visible,.bsx-card:focus-visible,.bsx-add:focus-visible{outline:2px solid #09131F;outline-offset:2px}',
'.bsx .bsx-search{height:40px;border:0;border-radius:14px;background:#F2F4F6;font-size:16px;padding:0 14px}',
'.bsx .bsx-list{border:0;border-radius:0;background:transparent;display:flex;flex-direction:column;gap:8px;max-height:min(56vh,calc(100dvh - 330px));min-height:160px;padding:0 2px 2px}',
'.bsx-sec{display:flex;align-items:baseline;gap:8px;padding:8px 2px 0}.bsx-sec:first-child{padding-top:0}',
'.bsx-sh{font-size:16px;font-weight:700;line-height:22px;color:var(--ink,#191F28)}',
'.bsx-ss{font-size:13px;line-height:18px;color:var(--sub)}',
'.bsx-card{display:flex;align-items:center;gap:8px;width:100%;flex:none;min-height:69px;box-sizing:border-box;border:1px solid var(--line);border-radius:16px;background:#fff;padding:9px 14px;text-align:left;cursor:pointer;font:inherit;color:inherit;min-width:0}',
'.bsx-card:hover,.bsx-card:active{background:#F5F7F8}',
/* 속도(12-23): 화면 밖 카드는 다가올 때 그림. 높이 = 이름 22 + 줄 수 × 줄 높이(글자 크기 설정 포함)라 미는 막대 길이가 안 바뀜 */
'.bsx-card{content-visibility:auto;contain-intrinsic-block-size:calc(22px + var(--ln,3) * 1.4 * (14px + var(--ts-d,0px)))}',
/* 줄 높이는 브라우저가 1/64px 아래로 끊어 셈 — 같게 맞춤(안 맞추면 79곡에서 1~2px 달라짐) */
'@supports (width:round(down,1px,1px)){.bsx-card{contain-intrinsic-block-size:calc(22px + var(--ln,3) * round(down,1.4 * (14px + var(--ts-d,0px)),.015625px))}}',
'.bsx-cbody{flex:1;min-width:0;display:flex;flex-direction:column}',
'.bsx-ct{display:flex;align-items:center;gap:6px;min-width:0}',
'.bsx-ctn{font-size:16px;font-weight:700;line-height:22px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
'.bsx-cm{color:#4E5968!important}',
'.bsx-cc,.bsx-cm{font-size:13px;line-height:18px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.bsx-chev{flex:none;font-size:22px;line-height:1;color:#6B7280}',
'.bsx-xtag{flex:none;display:inline-block;padding:0 7px;border-radius:9999px;font-size:12px;font-weight:700;line-height:20px;background:#09131F;color:#fff}',
'.bsx-xtag.old{background:#F5F7F7;color:#4E5968}.bsx-xtag.app{background:#E5E7EB;color:#374151}',/* 12-11 예시곡 딱지: 녹음(청록) · 옛 녹음(회색 — 뮤즈 11차 D19: 노랑은 판정 색) · 앱 예시(회색) — 노래방 예시 카드와 같은 색 */
'.bsx-shl{color:#09131F!important;font-weight:700}.bsx-rk{color:var(--warn-dark,#8F5E00);font-weight:600}',/* 12-11 F6 '녹음은 원래 조예요' */
'.bsx-rtag{flex:none;display:inline-block;padding:0 7px;border-radius:9999px;background:#09131F;color:#fff;font-size:12px;font-weight:700;line-height:20px}',
'.bsx-add{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:52px;border-radius:9999px;border:1.5px solid #09131F;background:#fff;color:#09131F;font:inherit;font-size:16px;font-weight:700;cursor:pointer;margin-top:4px}',
'#sheet .bsx-addsub,#sheet .bsx-stat,#sheet .bsx-note,#sheet .bsx-info{margin:0}',
'.bsx-addsub{font-size:13px;line-height:18px;color:#4E5968}',
'.bsx-ed{display:flex;flex-direction:column;gap:3px;font-size:13px;font-weight:700;min-width:0}.bsx-ed input{width:100%;box-sizing:border-box;height:40px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font-family:inherit;font-size:16px;font-weight:500}',
'@media (max-height:520px){#sheet:has(#bsxList) #sheetBody{display:none}#sheet:has(#bsxList) h2{margin-bottom:16px}.bsx-prow{margin-top:0}}',
/* 뮤즈 11차 D17: 곡 고르기 시트는 스크롤 하나(시트) — 목록 높이 제한을 풀고, '닫기'·'＋ 내 악보 넣기'를 흰 바탕 한 줄로 시트 바닥에 고정 */
'.bsx .bsx-list{max-height:none;overflow:visible;min-height:0}',
'#sheet:has(#bsxList) #sheetBtn{display:none}#sheet:has(#bsxList) #sheetChips{margin-bottom:0}',
'.bsx-foot{position:sticky;bottom:calc(-24px - max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)));z-index:2;background:var(--bg,#fff);border-top:1px solid #E5E8EB;margin:4px -20px calc(-24px - max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)));padding:12px 20px calc(8px + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)))}',
'.bsx-frow{display:flex;gap:8px}.bsx-frow .bsx-add{flex:2;margin-top:0;height:48px}',
'.bsx-close{flex:1;min-width:0;height:48px;border:0;border-radius:9999px;background:#F2F4F6;color:#4E5968;font:inherit;font-size:16px;font-weight:700;cursor:pointer;transition:transform .08s ease}.bsx-close:active,.bsx-add:active{transform:scale(.97)}',
'.bsx-foot .bsx-addsub{margin:6px 0 0;text-align:center}',
/* 뮤즈 11차 D13: 한국어 곡 이름 줄 */
'.bsx-cko{font-size:13px;font-weight:600;line-height:18px;color:#4E5968;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
/* 뮤즈 11차 D4: 나 탭 '고급' 묶음(키 설정) */
'#bsxAdv .bsx-keybox{margin-top:8px}#bsxAdv .bsx-note,#bsxAdv .bsx-stat{margin:0}',
/* 재리뷰 F5: 곡 카드 작은 글(작곡가·음역·한국어 이름)도 글자 크기 설정을 따름(가로 휴대폰은 절반만) */
'.bsx-cc,.bsx-cm,.bsx-cko{font-size:calc(13px + var(--ts-d,0px));line-height:1.4}',
'.bsx-ss{font-size:calc(13px + var(--ts-d,0px))}',
/* 재리뷰 디자인 15: 휴대폰 가로(높이 500 이하) — 파트 칩과 찾기 칸을 한 줄로, 곡 카드는 두 칸, 아래 설명 글은 숨겨 카드가 더 보이게 */
'@media (orientation:landscape) and (max-height:500px){',
' #sheet:has(#bsxList) h2{margin-bottom:8px}',
' .bsx{flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px}',
' .bsx>*{flex:1 1 100%}',
' .bsx .bsx-prow{flex:1 1 0;display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;margin:0;padding-bottom:0;scrollbar-width:none}.bsx .bsx-prow::-webkit-scrollbar{display:none}',
' .bsx .bsx-pchip{flex:none}',
' .bsx .bsx-search{flex:0 0 210px;height:38px}',
' .bsx .bsx-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
' .bsx .bsx-card{content-visibility:visible}',/* 두 칸이면 옆 카드 높이에 맞춰 늘어난 값이 찾기 뒤에 남으므로 끔 */
' .bsx .bsx-list>.bsx-sec,.bsx .bsx-list>p{grid-column:1/-1}',
' .bsx-card{min-height:62px;padding:7px 12px}',
' .bsx-cc,.bsx-cm,.bsx-cko{font-size:calc(13px + var(--ts-d,0px) / 2)}',
' .bsx-foot .bsx-addsub{display:none}.bsx-frow .bsx-add,.bsx-frow .bsx-close{height:40px}',
'}'
].join('\n');document.head.appendChild(st);})();

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function getKey(){var k='';try{k=localStorage.getItem(KEY_LS)||'';if(!k){var o=localStorage.getItem('bc_key');if(o){try{k=JSON.parse(o);}catch(e){k=o;}}}}catch(e){}return typeof k==='string'?k.trim():'';}
function setKey(k){try{if(k)localStorage.setItem(KEY_LS,k);else localStorage.removeItem(KEY_LS);}catch(e){}}
function ctx(){return typeof window.ensureCtx==='function'?window.ensureCtx():null;}
function say(t){var d=$('scoreDesc');if(d)d.textContent=t;}

/* ---------- 소리가 안 나던 원인 막기 ----------
   1) 피아노 음원(약 5MB)이 느리거나 막히면 BCSound.piano.ready가 끝나지 않아 반주가 영영 시작되지 않음 → 9초 넘으면 합성 피아노로 시작
   2) 탭 순간 오디오 컨텍스트 깨우기(아이폰은 탭 안에서만 깨어남) */
(function(){if(!window.BCSound||!BCSound.piano||BCSound.piano._bsx)return;var P=BCSound.piano,_r=P.ready;
  P.ready=function(onP){var p=_r.call(P,onP);return Promise.race([p,new Promise(function(res,rej){setTimeout(function(){rej(new Error('피아노 음원이 늦어요'));},9000);})]);};P._bsx=true;})();
function unlock(){var c=ctx();if(!c)return;try{if(c.state!=='running')c.resume();var b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);}catch(e){}}

/* ---------- 디자인/ v3wire 악보 단추를 이 파일의 고르기 창으로 ---------- */
window.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#scoreBtn');if(!t||X.bridge)return;
  e.stopPropagation();e.preventDefault();unlock();if(typeof buzz==='function')buzz();openPicker();},true);

var _start=window.startSong;
window.startSong=function(){unlock();if(!X.loaded){openPicker();return;}stopPreview();return _start.apply(this,arguments);};
var _stopAll=window.stopAll;window.stopAll=function(){stopPreview();if(X.abort){try{X.abort.abort();}catch(e){}}return _stopAll.apply(this,arguments);};

/* ---------- 곡 목록 ---------- */
var EXTRA=[['arietta1_F.musicxml','아리에타 1 · Dolce sera','연습곡'],['arietta2_G.musicxml','아리에타 2 · Bella luna','연습곡'],['scala_C.musicxml','연습곡 · 음계 노래','연습곡']];
var KO={beethoven_ehre_gottes:'베토벤 · 자연에서 기리는 하느님의 영광',arne_blow_blow:'토머스 안 · Blow, blow, thou winter wind'};
function loadList(){if(X.list)return Promise.resolve(X.list);
  var base=EXTRA.map(function(e){return{file:e[0],t:e[1],d:e[2],ti:e[1],c:'',ex:true};});
  return fetch('audio/scores/index.json').then(function(r){if(!r.ok)throw new Error('목록 없음');return r.json();}).then(function(a){
    var L=base.slice();a.forEach(function(o){var f=String(o.file||'').replace(/^scores\//,'');if(!f)return;var id=f.replace(/\.[^.]+$/,'');
      L.push({file:f,t:KO[id]||((o.composer?(CKO[o.composer]||o.composer.split(' ').pop())+' · ':'')+(o.ko||o.title||id)),/* 재리뷰 디자인 9: 곡 창·노래방 머리글도 한국어 작곡가·곡 이름 */d:[o.composer,o.time,o.measures?o.measures+'마디':''].filter(Boolean).join(' · '),raw:o,ti:o.title||id,c:o.composer||''});});
    X.list=L;return L;},function(){return base.concat([{file:'beethoven_ehre_gottes.musicxml',t:KO.beethoven_ehre_gottes,d:'들어 있는 곡',ti:'Die Ehre Gottes aus der Natur',c:'Ludwig van Beethoven'},{file:'arne_blow_blow.musicxml',t:KO.arne_blow_blow,d:'들어 있는 곡',ti:'Blow, blow, thou winter wind',c:'Thomas Arne'}]);});}

/* ---------- 파트 맞춤 추천 (12-11) ----------
   index.json의 voice(맞는 성부)·range(원래 조 MIDI, 적힌 높이)·partRange(합창곡 파트별)·measures·tempo로 고름. 옮김이 필요한 곡은 고를 때 BCKaraoke.setShift로 넘김.
   남자 파트는 높은음자리표 곡(range 아래 끝 ≥ 55)을 한 옥타브 아래로, 여자 파트는 남자 독창곡(아래 끝 < 55)을 한 옥타브 위로 부름(노래방과 같게).
   편한 높이 = v3.html PART_RANGES(파트별 연습 음역), 부를 수 있는 끝 = engine.js VOICES lo·hi(±1반음 여유). */
var PK={'소프라노':'soprano','메조소프라노':'mezzo','알토':'alto','테너':'tenor','바리톤':'baritone','베이스':'bass'};
var COMF0={mezzo:[57,77],soprano:[60,79],alto:[55,74],tenor:[48,67],baritone:[45,64],bass:[41,60]};
var FULL0={mezzo:[57,79],soprano:[60,84],alto:[53,77],tenor:[48,72],baritone:[43,67],bass:[40,64]};
var NEAR={mezzo:['alto','soprano'],soprano:['mezzo'],alto:['mezzo'],tenor:[],baritone:[],bass:['baritone']};
var MALE={tenor:1,baritone:1,bass:1};
var NKO=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
var NKO_F=['도','레♭','레','미♭','미','파','솔♭','솔','라♭','라','시♭','시'];/* 뮤즈 11차 D18: 플랫 조(keyFifths<0)는 플랫 이름 */
function koN(m,f){m=Math.round(m);return (f<0?NKO_F:NKO)[((m%12)+12)%12]+(Math.floor(m/12)-1);}/* v3drills.js ko()와 같은 표기(레3) */
function keyAfter(f,n){f=+f||0;n=Math.round(+n||0);if(!n)return f;var g=((f+7*n)%12+12)%12;if(g>6)g-=12;return g;}/* 반음 n 옮긴 뒤 조표(v3karaoke newKey와 같음) */
function comfOf(k){var ko2={soprano:'소프라노',mezzo:'메조소프라노',alto:'알토',tenor:'테너',baritone:'바리톤',bass:'베이스'}[k];
  /* 고침 최종리뷰 12-13(베이스 교수 3·소프라노 교수 5): 곡의 편한 높이는 v3.html 음역 표의 파트 고음까지(partSongRange: 베이스 미2~미4, 소프라노 도4~라5 …). 예전엔 연습 사다리의 초보 꼭대기(PART_RANGES)를 써서 베이스·소프라노 곡을 대부분 낮춰 권했음 */
  try{if(typeof partSongRange==='function'){var sr0=partSongRange(k);if(sr0)return sr0;}}catch(e){}
  try{if(typeof PART_RANGES!=='undefined'&&PART_RANGES[ko2])return[PART_RANGES[ko2].lo,PART_RANGES[ko2].hi];}catch(e){}return COMF0[k];}
/* 고침 최종리뷰 12-13(소프라노 교수 5): 남성 화자의 곡(Der Atlas·Der Doppelgänger)은 음역이 맞아도 여성 파트의 '맞는 곡'에서 뒤로 */
var MALE_SONG=/schubert_(atlas|doppelgaenger)/;
function sexPen(o,k){try{if(!MALE[k]&&MALE_SONG.test(String(o.id||'')+' '+String(o.file||'')))return 8;}catch(e){}return 0;}
function fullOf(k){try{if(typeof VOICES!=='undefined'&&VOICES[k])return[VOICES[k].lo,VOICES[k].hi];}catch(e){}return FULL0[k];}
function curPart(){var b=document.querySelector('.part-row .part-btn.sel'),p=b&&b.getAttribute('data-part');
  if(!PK[p]){try{var pr=JSON.parse(localStorage.getItem('bc3_profile')||'null');p=pr&&pr.part;}catch(e){p=null;}}
  if(!PK[p]&&typeof partVal!=='undefined')p=partVal;
  return PK[p]?p:'';}
/* 합창곡: index.json partRange{soprano,alto,tenor,bass}가 있으면 그 파트 음역을 옥타브 옮김 없이 씀(바리톤=bass, 메조=alto) */
function prOf(o,k){var p=o&&o.partRange;if(!p)return null;var v=p[k==='baritone'?'bass':k==='mezzo'?'alto':k];if(k==='mezzo'&&!(v&&v.length>=2))v=p.soprano;/* 메조: 알토 줄, 없으면 소프라노 줄 */return(v&&v.length>=2&&isFinite(v[0])&&isFinite(v[1]))?[+v[0],+v[1]]:null;}
function singRange(o,k){var pr=prOf(o,k);if(pr)return pr;var l=o.range[0],h=o.range[1];if(MALE[k]&&l>=55){l-=12;h-=12;}else if(!MALE[k]&&l<55&&h<=67){l+=12;h+=12;}/* bc-70: 여자 파트가 남자 독창곡(투우사의 노래)을 고르면 노래방도 카드도 한 옥타브 위(v3karaoke pickPart와 같은 규칙) */return[l,h];}
/* bc-70: 여자 파트가 한 옥타브 위로 부르는 남자 독창곡이 옮기지 않아도 편한가 */
function lowOk(o,k){if(MALE[k]||prOf(o,k)||!(o.range[0]<55))return false;var f=bestFit(o,k,true);return !!(f&&!f.shift&&!f.over);}
function diffOf(o,span){var meas=+o.measures||60,tp=+o.tempo||80;return Math.max(0,meas-30)/25+Math.max(0,span-14)/3+(tp>=130?1:0)+(tp<40?0.5:0);}
function hardOf(o,span){return (+o.measures||0)>80||(+o.tempo||0)>=130||span>=19;}
/* 성별이 맞는 곡: voice에 이 파트가 있고 다른 성별 성부가 하나도 없음(예: 테너 → ['tenor','baritone']) */
function specOf(o,k){if(prOf(o,k))return true;/* 합창곡은 이 파트 줄이 따로 있음 */var other=MALE[k]?['soprano','mezzo','alto']:['tenor','baritone','bass'];return o.voice.indexOf(k)>=0&&!o.voice.some(function(v){return other.indexOf(v)>=0;});}
function tail(o,l,h){var span=h-l;return((+o.measures||99)<=30?' · 짧은 곡':'')+(hardOf(o,span)?' · 어려움':'');}
/* 12-11 F21·F12: 수준·언어·성가대 맞춤 점수(작을수록 위). 초보 = 한국어·영어·라틴어(조금 이탈리아어)·짧은 곡·'쉬움' 곡 먼저, 긴 독일어·프랑스어 곡은 뒤로.
   합창곡은 성가대·합창단을 고른 사람에게 맨 위, 아니면 독창곡과 비슷하게(파트 줄이 따로 있어 생기는 큰 가점을 덜어 냄) */
function userLevel(){try{if(typeof level!=='undefined'&&level)return level;}catch(e){}try{var p=JSON.parse(localStorage.getItem('bc3_profile')||'null');if(p&&p.level)return p.level;}catch(e){}return'beginner';}
function choirUser(){var pl=null;try{if(typeof profilePlaces!=='undefined')pl=profilePlaces;}catch(e){}
  if(!pl||!pl.length){try{var p=JSON.parse(localStorage.getItem('bc3_profile')||'null');pl=p&&p.places;}catch(e){pl=null;}}
  return !!(pl&&pl.indexOf('성가대·합창단')>=0);}
function adjOf(o){var a=0,meas=+o.measures||60,lg=o.lang||'';
  if(userLevel()!=='expert'){if(['ko','en','la'].indexOf(lg)>=0)a-=1.5;else if(lg==='it')a-=0.8;else if(meas>40)a+=2.5;
    if(meas<=30)a-=1;if(o.level==='쉬움')a-=1;}
  if(o.choir)a+=choirUser()?-3:7;
  return a;}
/* 재리뷰 기능 5·F12: 합창곡 파트 줄(partRange)은 맨 아래 1~3반음 낮은 음을 허용(성가대 낮은 음 한두 개 때문에 '다른 파트 곡'이 되지 않게) */
function lowAllow(o,k){return prOf(o,k)?3:0;}
/* 재리뷰 기능 5·F21: 초보는 '어려움'(80마디 넘음·빠름·음역 넓음) 곡을 뒤로 */
function lvPen(o,span){if(userLevel()==='expert')return 0;var p=0;if(hardOf(o,span)||o.level==='어려움')p+=5;if((+o.measures||0)>80)p+=2;return p;}
function rateSong(o,k){if(!o||!o.range||o.range.length<2||!o.voice)return null;
  var listed=o.voice.indexOf(k)>=0,near=!listed&&NEAR[k].some(function(v){return o.voice.indexOf(v)>=0;});if(!listed&&!near)return null;
  var r=singRange(o,k),l=r[0],h=r[1],C=comfOf(k),F=fullOf(k),lw=lowAllow(o,k);
  if(h>F[1]+1||l<F[0]-1-lw)return null;/* 원래 조로는 이 파트가 부르기 힘듦(합창곡 파트 줄은 맨 아래 3반음까지 봐줌) */
  var up=Math.max(0,h-C[1]),dn=Math.max(0,C[0]-lw-l),over=up+dn,span=h-l,spec=specOf(o,k);
  var score=(over?4:0)+over*1.2+diffOf(o,span)-(spec?9:0)+(listed?0:1)+adjOf(o)+lvPen(o,span)+sexPen(o,k);
  var why='음역 '+koN(l)+'~'+koN(h)+' · '+(!over?'편한 높이':(up>=dn?'맨 위 '+koN(h)+' 조금 높음':'맨 아래 '+koN(l)+' 조금 낮음'))+tail(o,l,h);
  return{score:score,over:over,spec:spec,shift:0,why:why,l:l,h:h};}
/* 옮겨서 편해지는 곡: 반음 -6~+6. index.json의 shift[파트]가 맞으면 그 값, 아니면 0에 가까운 값 */
function rateShift(o,k){if(!o||!o.range||o.range.length<2||!o.voice)return null;
  var r=singRange(o,k),C=comfOf(k),lw=lowAllow(o,k),fit=function(s){return r[0]+s>=C[0]-lw&&r[1]+s<=C[1];},s=null,pref=o.shift&&o.shift[k];
  if(typeof pref==='number'&&pref!==0&&Math.abs(pref)<=6&&fit(pref))s=pref;
  else if(fit(0))s=0;/* bc-70: 성부 목록에 없는 곡도 적힌(또는 옥타브 옮긴) 높이가 편하면 반음을 옮기지 않음 */
  else for(var d=1;d<=6&&s==null;d++){if(fit(-d))s=-d;else if(fit(d))s=d;}
  if(s==null)return null;var l=r[0]+s,h=r[1]+s,spec=specOf(o,k),listed=o.voice.indexOf(k)>=0;
  var score=Math.abs(s)*0.3+diffOf(o,h-l)-(spec?3:0)+(listed?0:0.5)+adjOf(o)+lvPen(o,h-l)+sexPen(o,k);
  return{score:score,over:0,spec:spec,shift:s,why:(s?shiftKo(s)+' · ':'')+koN(l)+'~'+koN(h)+tail(o,l,h),l:l,h:h};}
/* '반음 2 낮춰 불러요' */
function shiftKo(s){s=+s||0;return s?'반음 '+Math.abs(s)+(s<0?' 낮춰':' 높여')+' 불러요':'';}
/* 12-11 F6·F12: 이 파트로 부를 때 가장 알맞은 조 — ① 원래 조로 편함 ② 옮기면 편함(rateShift) ③ 옮겨도 편한 높이에 다 못 들면, 부를 수 있는 끝(VOICES) 안에서
   편한 높이를 2반음까지만 넘게 옮김(index.json shift[파트] 먼저). 그래도 안 되면 null(이 파트에 권하지 않음). anyVoice: 이 파트 녹음이 있는 곡은 성부 목록에 없어도 봄. 원래 조로 맨 위가 높은 곡을 그대로 권하지 않음 */
function bestFit(o,k,anyVoice){if(!o||!o.range||o.range.length<2||!o.voice||!k)return null;
  var r=rateSong(o,k);if(r&&(!r.over||(r.spec&&r.over<=1)))return r;
  var t=rateShift(o,k);if(t)return t;
  if(!r&&!anyVoice){var listed=o.voice.indexOf(k)>=0,near=!listed&&NEAR[k].some(function(v){return o.voice.indexOf(v)>=0;});if(!listed&&!near&&!prOf(o,k))return null;}
  var sr=singRange(o,k),C=comfOf(k),F=fullOf(k),lo=Math.max(F[0],C[0]-2),hi=Math.min(F[1],C[1]+2),ok=function(s){return sr[0]+s>=lo&&sr[1]+s<=hi;},s=null,pref=o.shift&&o.shift[k];
  if(typeof pref==='number'&&Math.abs(pref)<=6&&ok(pref))s=pref;else for(var d=0;d<=6&&s==null;d++){if(ok(-d))s=-d;else if(d&&ok(d))s=d;}
  if(s==null)return null;var l=sr[0]+s,h=sr[1]+s,up=Math.max(0,h-C[1]),dn=Math.max(0,C[0]-l),over=up+dn,spec=specOf(o,k);
  return{score:4+over*1.2+Math.abs(s)*0.3+diffOf(o,h-l)-(spec?3:0)+adjOf(o)+lvPen(o,h-l)+sexPen(o,k),over:over,spec:spec,shift:s,why:(s?shiftKo(s)+' · ':'')+koN(l)+'~'+koN(h)+tail(o,l,h),l:l,h:h};}
/* L: loadList 결과, part: '테너' 등 → [{i,why,shift,...}] 3~6곡
   ① 원래 조로 편한 곡(성별이 맞는 곡은 1반음 넘침까지 허용, 가점 큼) ② 3곡이 안 되면 옮겨서 편해지는 곡으로 6곡까지 ③ 그래도 모자라면 원래 조 '조금 높음' */
function recommend(L,part){var k=PK[part];if(!k)return[];var a=[],b=[];
  L.forEach(function(o,i){if(!o.raw)return;var r=rateSong(o.raw,k);if(r){r.i=i;a.push(r);}});
  a.sort(function(x,y){return x.score-y.score;});
  var good=a.filter(function(x){return!x.over||(x.spec&&x.over<=1);}).slice(0,6);
  if(good.length<3){var used={};good.forEach(function(x){used[x.i]=1;});
    L.forEach(function(o,i){if(!o.raw||used[i])return;var r=rateShift(o.raw,k);if(r){r.i=i;b.push(r);}});
    b.sort(function(x,y){return x.score-y.score;});good=good.concat(b.slice(0,6-good.length));}
  /* ③ 그래도 모자라면 원래 조로 조금 높은/낮은 곡을 옮겨서(bestFit) — 조옮김 없이 맨 위가 높은 곡을 권하지 않음(F12 알토 파#5) */
  if(good.length<3){var u2={};good.forEach(function(x){u2[x.i]=1;});var c=[];
    a.forEach(function(x){if(u2[x.i])return;var f=bestFit(L[x.i].raw,k);if(f){f.i=x.i;c.push(f);}});
    c.sort(function(x,y){return x.score-y.score;});good=good.concat(c.slice(0,3-good.length));}
  return good;}
/* 이 곡을 이 파트로 부를 때 추천 옮김(반음): 원래 조로 편하면 0, 옮겨야 편하면 그 값, 모르면 0 — v3karaoke가 파트를 바꿀 때 씀 */
function shiftFor(id,part){var k=PK[part];if(!k||!X.list)return 0;var o=null;
  X.list.forEach(function(e){if(e.raw&&String(e.file).replace(/^.*\//,'').replace(/\.[^.]+$/,'')===id)o=e.raw;});if(!o)return 0;
  var f=bestFit(o,k,true);return f?f.shift:0;}
X.recommend=recommend;X.rateSong=rateSong;X.curPart=curPart;X.shiftFor=shiftFor;X.bestFit=bestFit;

/* ---------- 곡 고르기 시트 (뮤즈 7차 '1) 곡 고르기 시트') ----------
   제목 '곡 고르기' · 부제 '내 파트: ○ · n곡' · (작은 파트 칩) · 찾기 · 추천 묶음 · 나머지 곡(이름 순) · 연습곡 묶음 · '＋ 내 악보 넣기' */
var CKO={'Ange Flégier':'플레지에','Arthur Sullivan':'설리번','Charles Gounod':'구노','Clara Schumann':'클라라 슈만','Claude Debussy':'드뷔시','Ernest Chausson':'쇼송','Fanny Hensel':'파니 헨젤','Felix Mendelssohn':'멘델스존','Francesco Paolo Tosti':'토스티','Franz Liszt':'리스트','Franz Schubert':'슈베르트','Gabriel Fauré':'포레','George Butterworth':'버터워스','Georges Bizet':'비제','Gioachino Rossini':'로시니','Giuseppe Verdi':'베르디','Gustav Mahler':'말러','Hector Berlioz':'베를리오즈','Henry Bishop':'비숍','Hugo Wolf':'볼프','Johannes Brahms':'브람스','Joseph Haydn':'하이든','Jules Massenet':'마스네','Ludwig van Beethoven':'베토벤','Pauline Viardot':'비아르도','Reynaldo Hahn':'레날도 안','Louis Bourgeois':'부르주아','Franz Xaver Gruber':'그루버','Richard Strauss':'R. 슈트라우스','Robert Schumann':'슈만','Roger Quilter':'퀼터','Ruggero Leoncavallo':'레온카발로','Stefano Donaudy':'도나우디','Thomas Arne':'토머스 안'};
X.CKO=CKO;
var LKO={de:'독일어',fr:'프랑스어',it:'이탈리아어',en:'영어',la:'라틴어',ko:'한국어'};
function levelKo(o,span){if(o&&o.level)return o.level;/* index.json에 적어 둔 난이도(새 찬송가 '쉬움') 먼저 */if(hardOf(o,span))return'어려움';return diffOf(o,span)<0.8?'쉬움':'보통';}
/* 3줄째: 음역 · 난이도 · 언어(옮긴 곡은 옮긴 음역 — '반음 n 낮춰 불러요'는 4줄째). 음역은 지금 파트가 부르는 높이(남자 파트는 높은음자리표 곡을 한 옥타브 아래로) */
function metaOf(o,k,rec){var R=o.raw;if(!R||!R.range)return o.ex?'연습곡 · 쉬움':'음역 모름';
  var f0=+R.keyFifths||0;if(f0>=0&&/내림/.test(String(R.key||'')))f0=-1;/* 재리뷰 D18: 조가 바뀌어 플랫 조가 있는 곡(메시아 오셨네)은 악보 확인과 같게 플랫 이름 */
  var l,h,head,f=keyAfter(f0,rec&&rec.shift);
  if(rec){l=rec.l;h=rec.h;head=koN(l,f)+'~'+koN(h,f)+(rec.over?(rec.h>comfOf(k)[1]?'(맨 위 조금 높음)':'(맨 아래 조금 낮음)'):'');}
  else{var r=k?singRange(R,k):R.range;l=r[0];h=r[1];head=koN(l,f)+'~'+koN(h,f);}
  return[head,levelKo(R,h-l),LKO[R.lang]||'모름'].join(' · ');}
/* rec: 추천·맞춤 조(bestFit) 결과(없으면 원래 조) · tag: 딱지 HTML(빈 글이면 딱지 없음, undefined면 rec일 때 '추천') · recKey: 녹음 예시가 있는 곡을 옮기면 '녹음은 원래 조예요' */
function rowHTML(o,i,rec,k,tag,recKey){var c=o.ex?'연습곡':(CKO[o.c]||o.c||'');var sh=rec&&rec.shift||0,rn=recKey?recNote(o,curPart(),sh):'';
  var t=tag!=null?tag:(rec?'<span class="bsx-rtag">추천</span>':'');
  var ln=(o.raw&&o.raw.ko?1:0)+(c?1:0)+1+((sh||rn)?1:0);/* 곡 이름 아래 줄 수 — 화면 밖 카드의 높이를 미리 앎(아래 css) */
  return '<button type="button" style="--ln:'+ln+'" class="bsx-card'+(rec?' rec':'')+'" role="listitem" data-i="'+i+'"'+(rec?' data-rec="1"':'')+(sh?' data-sh="'+sh+'"':'')+(sh&&recKey?' data-rk="1"':'')+'>'+
    '<span class="bsx-cbody"><span class="bsx-ct">'+t+'<span class="bsx-ctn">'+esc(o.ti||o.t)+'</span></span>'+(o.raw&&o.raw.ko?'<span class="bsx-cko">'+esc(o.raw.ko)+'</span>':'')+
    '<span class="bsx-cc">'+esc(c)+'</span><span class="bsx-cm">'+esc(metaOf(o,k,rec))+'</span>'+((sh||rn)?'<span class="bsx-cm bsx-shl">'+(sh?shiftKo(sh)+shiftWhy(sh):'')+(rn?'<span class="bsx-rk">'+(sh?' · ':'')+esc(rn)+'</span>':'')+'</span>':'')+'</span><span class="bsx-chev" aria-hidden="true">›</span></button>';}
/* 재리뷰 디자인 13: 옮기는 까닭 — 내리면 맨 위가 높아서, 올리면 맨 아래가 낮아서 */
function shiftWhy(s){return s<0?' · 맨 위가 높아서':s>0?' · 맨 아래가 낮아서':'';}
/* 재리뷰 디자인 2·D3·F6: 녹음 예시와 내 조의 반음 차이(v3singers 녹음 조 rk). 녹음이 없으면 '' · 모르면 '녹음 조는 모름'(옮길 때만) */
function semiD(d){d=Math.round(+d||0);return((d%12)+12+6)%12-6;}
function recGap(o,part,sh){if(!o||!o.raw)return null;var e=exKind(o,part);if(!e||e.kind==='app')return null;if(e.rk==null)return{unk:true};return{d:semiD(e.rk-(+sh||0))};}
function recNote(o,part,sh){var g=recGap(o,part,sh);if(!g)return '';if(g.unk)return '';/* 고침 12차 #4: 녹음 조를 모르면 아무것도 안 보임('모름' 숨김) */return g.d?'녹음과 반음 '+Math.abs(g.d)+' 차이':(sh?'녹음과 같은 조':'');}
/* ---------- 예시곡 (12-11) ----------
   내 파트 기준 늘 4곡: ① 이 파트 성악가 녹음이 있는 곡 ② 파트 모르는 녹음 중 이 파트에 맞는 곡 ③ 추천 곡(음역 잘 맞는 순) — 녹음이 없으면 '앱 예시'
   ④ 그래도 모자라면 맞는 곡·옮기면 맞는 곡 점수 순. 딱지는 노래방이 실제로 틀 것(BCKaraoke.exampleFor)과 같게: 녹음 / 옛 녹음 / 앱 예시 */
function idOf(o){return String(o.file||'').replace(/^.*\//,'').replace(/\.[^.]+$/,'');}
function exKind(o,part){try{if(window.BCKaraoke&&typeof BCKaraoke.exampleFor==='function')return BCKaraoke.exampleFor(idOf(o),part)||{kind:'app'};}catch(e){}return{kind:'app'};}
function exTag(e){var t=e.kind==='old'?['old','옛 녹음']:e.kind==='rec'?['','녹음']:['app','앱 예시'];return '<span class="bsx-xtag'+(t[0]?' '+t[0]:'')+'">'+t[1]+'</span>';}
/* 12-11 F6: 모든 후보를 bestFit으로 — 음역이 안 맞는 곡(null)은 빼고, 원래 조로 맞는 곡을 먼저, 옮겨야 맞는 곡은 그 옮김(shift)을 붙여 뒤에.
   같은 무리 안에서는 ① 이 파트 녹음 ② 파트 모르는 녹음 ③ 추천 순(앱 예시) */
function exampleSongs(L,part,R){var k=PK[part];if(!k)return[];var kk=k==='baritone'?'bass':k==='mezzo'?'alto':k,out=[],used={},C=[];
  var ks=L.map(function(o){return o.raw?exKind(o,part):null;});
  var beg=userLevel()!=='expert',cu=choirUser();
  function push(i,f,pri,ord){if(!f||used[i])return;used[i]=1;var R0=L[i].raw||{},hd=(beg&&(R0.level==='어려움'||hardOf(R0,f.h-f.l)||(+R0.measures||0)>80)?1:0)+(cu&&!R0.choir?0.5:0);/* 성가대·합창단을 고른 사람은 합창곡 예시를 먼저 */
    C.push({i:i,rec:f,e:ks[i]||{kind:'app'},pri:pri,ord:ord,sh:(f.shift||f.over)?1:0,hd:hd});}
  L.forEach(function(o,i){var e=ks[i];if(e&&e.kind!=='app'&&e.part===kk)push(i,bestFit(o.raw,k,true),0,i);/* 이 파트 성악가 녹음이 있으면 성부 목록에 없어도 옮겨서 */});
  L.forEach(function(o,i){var e=ks[i];if(e&&e.kind!=='app'&&!e.part)push(i,bestFit(o.raw,k),1,i);});
  (R||[]).forEach(function(r,n){push(r.i,r,2,n);});
  var more=[];L.forEach(function(o,i){if(!o.raw||used[i])return;var f=bestFit(o.raw,k);if(f)more.push({i:i,f:f});});
  more.sort(function(a,b){return a.f.score-b.f.score;});more.forEach(function(x,n){push(x.i,x.f,3,n);});
  C.forEach(function(x){x.pop=(L[x.i].raw&&L[x.i].raw.popular)?0:1;});C.sort(function(a,b){return a.pop-b.pop||a.hd-b.hd||a.sh-b.sh||a.pri-b.pri||a.ord-b.ord;});/* bc-64(사용자 12-15): 예시곡은 대중 명곡(오 솔레 미오·하바네라 등)을 먼저 *//* 재리뷰 F21: 초보는 '어려움' 곡을 뒤로 */
  C.slice(0,4).forEach(function(x){out.push({i:x.i,rec:x.rec,e:x.e});});
  return out;}
X.exampleSongs=exampleSongs;
function sortName(L,ids){return ids.sort(function(a,b){return String(L[a].ti||L[a].t).localeCompare(String(L[b].ti||L[b].t));});}
function renderList(L){var box=$('bsxList');if(!box)return;var part=curPart(),k=PK[part],R=recommend(L,part),used={},h='';
  R.forEach(function(r){used[r.i]=1;});
  var nAll=L.filter(function(o){return!o.ex;}).length,fitN=0;if(k)L.forEach(function(o){if(!o.ex&&o.raw&&rateSong(o.raw,k))fitN++;});
  var sb=$('sheetBody');if(sb&&$('bsxList'))sb.textContent=k?'전체 '+nAll+'곡 중 내 파트에 맞는 곡 '+fitN+'곡':'내 파트: 모름 · '+nAll+'곡';/* 10차 A08 *//* 뮤즈 8차: 연습곡 묶음은 곡 수에 안 셈 */
  /* 12-11 예시곡: 맨 위(들어 보고 고르기 쉽게) — 늘 4곡, 추천과 겹치는 곡은 추천에서 뺌 */
  var XS=exampleSongs(L,part,R),inX={};XS.forEach(function(x){used[x.i]=1;inX[x.i]=1;});
  var far=XS.some(function(x){var g=x.e.kind!=='app'?recGap(L[x.i],part,x.rec&&x.rec.shift):null;return g&&!g.unk&&Math.abs(g.d)>=3;});/* 재리뷰 F6: 녹음과 반음 3 넘게 다르면 '따라 불러요'가 맞지 않음 */
  if(XS.length)h+='<div class="bsx-sec" data-g="ex4"><span class="bsx-sh">예시곡</span><span class="bsx-ss">'+(far?'예시를 들어 봐요 · 녹음과 조가 다르면 반음 수를 적었어요':'예시를 듣고 따라 불러요')+'</span></div>'+XS.map(function(x){return rowHTML(L[x.i],x.i,x.rec,k,exTag(x.e),x.e.kind!=='app');}).join('');
  var R2=R.filter(function(r){return!inX[r.i];});
  if(R2.length||!XS.length)h+='<div class="bsx-sec" data-g="rec"><span class="bsx-sh">추천</span><span class="bsx-ss">'+(R2.length?'내 파트에 맞는 곡이에요':(part?'맞는 곡: 모름':'파트를 고르면 보여요'))+'</span></div>';
  h+=R2.map(function(r){return rowHTML(L[r.i],r.i,r,k,undefined,exKind(L[r.i],part).kind!=='app');}).join('');
  var rest=[],other=[],ex=[];L.forEach(function(o,i){if(used[i])return;if(o.ex){ex.push(i);return;}if(!k||(o.raw&&rateSong(o.raw,k)))rest.push(i);else other.push(i);});/* 10차 A08: 파트에 안 맞는 곡은 '다른 파트 곡' 묶음으로 */
  /* 12-11 F12: 모든 곡도 원래 조로 높거나 낮으면 맞춤 조로 옮겨서(딱지 없이) */
  h+='<div class="bsx-sec" data-g="all"><span class="bsx-sh">모든 곡</span><span class="bsx-ss">'+(k?'내 파트에 맞는 곡 · 이름 순':'이름 순')+'</span></div>'+sortName(L,rest).map(function(i){var f=k&&L[i].raw?bestFit(L[i].raw,k):null;if(f&&!f.shift)f=null;return rowHTML(L[i],i,f,k,'',f?exKind(L[i],part).kind!=='app':false);}).join('');
  if(other.length)h+='<div class="bsx-sec" data-g="other"><span class="bsx-sh">다른 파트 곡</span><span class="bsx-ss">파트에 안 맞는 음역이에요</span></div>'+sortName(L,other).map(function(i){return rowHTML(L[i],i,null,k);}).join('');
  if(ex.length)h+='<div class="bsx-sec" data-g="ex"><span class="bsx-sh">연습곡</span></div>'+ex.map(function(i){return rowHTML(L[i],i,null,k);}).join('');
  box.innerHTML=h;
  box.querySelectorAll('.bsx-card').forEach(function(b){b.onclick=function(){var o=L[+b.getAttribute('data-i')];unlock();pickBuiltin(o,+(b.getAttribute('data-sh')||0),b.getAttribute('data-rk')==='1');};});
  document.querySelectorAll('.bsx-pchip').forEach(function(c){var on=c.getAttribute('data-p')===part;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on?'true':'false');});
  filterList(L);}
/* 재리뷰 기능 4: 찾기 = 제목·한국어 이름·작곡가·곡집(work)·합창곡 별칭(찬송가·성가·합창·크리스마스) · 띄어쓰기 무시 */
var CHOIR_ALIAS='합창 합창곡 성가 성가대 찬송 찬송가 찬양 크리스마스 성탄 성탄절 캐럴 choir hymn';
function normQ(t){return String(t||'').toLowerCase().replace(/[\s·,.'’"()\-–—]+/g,'');}
function hayOf(o){if(o._hay)return o._hay;var r=o.raw||{};
  return o._hay=normQ([o.t,o.d,o.file,o.ti,CKO[o.c]||'',r.ko,r.work,r.title,r.composer,r.lyricist,r.tags,r.choir?CHOIR_ALIAS:'',LKO[r.lang]||''].join(' '));}
function filterList(L){var box=$('bsxList'),q=$('bsxQ');if(!box||!q)return;var v=normQ(q.value),n=0;
  box.querySelectorAll('.bsx-card').forEach(function(b){var o=L[+b.getAttribute('data-i')];
    var show=!v||hayOf(o).indexOf(v)>=0;/* 뮤즈 11차 D13: 한국어 곡 이름으로도 찾기 */b.style.display=show?'':'none';if(show)n++;});
  box.querySelectorAll('.bsx-sec').forEach(function(g){g.style.display=v?'none':'';});
  var e=$('bsxNone');if(e)e.style.display=v&&!n?'':'none';}
/* 시트가 열린 채 파트를 바꾸면(시트 안 칩 또는 화면의 파트 단추) 추천 다시 */
document.addEventListener('click',function(e){var c=e.target&&e.target.closest&&e.target.closest('.bsx-pchip');
  if(c){var p=c.getAttribute('data-p');if(typeof window.setPart==='function')window.setPart(p);if(typeof buzz==='function')buzz();if(X.list&&$('bsxList'))renderList(X.list);return;}
  var pb=e.target&&e.target.closest&&e.target.closest('.part-btn');if(pb&&X.list&&$('bsxList'))setTimeout(function(){if($('bsxList'))renderList(X.list);},0);});

function openPicker(){stopPreview();if(typeof window.stopSong==='function')window.stopSong();
  var key=!!getKey(),part=curPart();
  var html='<div class="bsx">'+
    '<div class="bsx-prow" role="group" aria-label="내 파트 바꾸기">'+['소프라노','메조소프라노','알토','테너','바리톤','베이스'].map(function(p){return '<button type="button" class="bsx-pchip'+(p===part?' on':'')+'" data-p="'+p+'" aria-pressed="'+(p===part?'true':'false')+'">'+p+'</button>';}).join('')+'</div>'+
    '<input class="bsx-search" id="bsxQ" type="search" placeholder="곡 이름·작곡가로 찾기" aria-label="곡 이름·작곡가로 찾기" autocomplete="off">'+
    '<div class="bsx-list" id="bsxList" role="list"><p class="bsx-stat" style="padding:12px">목록을 불러오는 중…</p></div>'+
    '<p class="bsx-stat" id="bsxNone" style="display:none">찾는 곡이 없어요. 내 악보를 넣어 보세요.</p>'+
    '<div class="bsx-foot"><div class="bsx-frow"><button type="button" class="bsx-close" id="bsxClose">닫기</button>'+
    '<button type="button" class="bsx-add" id="bsxFile"><span aria-hidden="true">＋</span> 내 악보 넣기</button></div>'+
    '<p class="bsx-addsub" id="bsxAddSub">'+addSub(key)+'</p></div></div>';/* 뮤즈 11차 D4: 키 설정은 나 탭 '고급'으로 옮김 · D17: 아래 단추 줄 고정 */
  openSheet('곡 고르기','내 파트: '+(part||'모름'),html,'닫기',function(){});
  $('bsxClose').onclick=function(){if(typeof buzz==='function')buzz();closeSheet();};
  $('bsxFile').onclick=pickFile;
  loadList().then(function(L){if(!$('bsxList'))return;renderList(L);
    var q=$('bsxQ');q.oninput=function(){filterList(L);};});}

/* 뮤즈 8차: 키가 없으면 MusicXML만 되므로 부제도 그렇게. 키를 저장·지우면 바로 바꿈 */
function addSub(has){return '악보 파일로 넣어요';}/* 뮤즈 11차 D4: 키가 있든 없든 한 말로 */
function setAddSub(){var e=$('bsxAddSub');if(e)e.textContent=addSub(!!getKey());}
function keyBox(has,open){return '<details class="bsx-keybox" id="bsxKeyBox"'+(open?' open':'')+'><summary class="bsx-sum">PDF·사진 읽기 <span>'+(has?'키 저장됨':'키 없음 · 악보 파일만')+'</span></summary>'+
  '<p class="bsx-stat" id="bsxKeyStat">'+(has?'키가 이 기기에 저장돼 있어요. PDF·사진도 읽을 수 있어요.':'PDF·사진을 읽으려면 Claude API 키가 필요해요. 키가 없으면 악보 파일만 돼요.')+'</p>'+
  '<div class="bsx-keyrow"><input class="bsx-key" id="bsxKey" type="password" autocomplete="off" spellcheck="false" placeholder="'+(has?'저장됨 — 바꾸려면 새 키':'키를 넣어 주세요')+'" aria-label="Claude API 키">'+
  '<button type="button" class="bsx-mini" id="bsxKeySave">저장</button>'+(has?'<button type="button" class="bsx-mini ghost" id="bsxKeyDel">지우기</button>':'')+'</div>'+
  '<label class="bsx-note bsx-chk"><input type="checkbox" id="bsxPrecise"'+(preciseOn()?' checked':'')+'> 정밀 읽기(더 정확해요. 더 느리고 요금이 더 나가요)</label>'+
  '<p class="bsx-note">읽을 때마다 내 키로 요금이 나가요. 키는 이 기기에만 저장돼요.</p></details>';}
/* 뮤즈 11차 D4: 키 설정은 곡 고르기 시트가 아니라 나 탭 설정 아래 '고급' 묶음에 */
function mountAdv(){var v=$('view-me');if(!v||$('bsxAdv'))return;var sc=document.createElement('section');sc.className='me-block';sc.id='bsxAdv';
  sc.innerHTML='<p class="label">고급</p>'+keyBox(!!getKey());v.appendChild(sc);wireKeyBox();}
function goAdv(){if(typeof window.show==='function')window.show('me');mountAdv();setTimeout(function(){var b=$('bsxKeyBox');if(b){b.open=true;try{b.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){b.scrollIntoView();}}},260);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountAdv);else setTimeout(mountAdv,0);
X.openKeySettings=goAdv;
function wireKeyBox(){var pc=$('bsxPrecise');if(pc)pc.onchange=function(){try{localStorage.setItem('bc3_omr_precise',pc.checked?'1':'0');}catch(e){}};var s=$('bsxKeySave');if(!s)return;
  s.onclick=function(){var i=$('bsxKey'),v=(i.value||'').trim();i.value='';if(!v){$('bsxKeyStat').textContent='키를 넣어 주세요.';return;}
    if(!/^sk-ant-/.test(v)){$('bsxKeyStat').className='bsx-stat bad';$('bsxKeyStat').textContent='키 모양이 달라요. 저장하지 않았어요.';return;}
    setKey(v);var box=$('bsxKeyBox');box.outerHTML=keyBox(true,true);wireKeyBox();$('bsxKeyStat').className='bsx-stat ok';$('bsxKeyStat').textContent='저장했어요. 이제 PDF·사진도 읽을 수 있어요.';setAddSub();};
  var d=$('bsxKeyDel');if(d)d.onclick=function(){setKey('');try{localStorage.removeItem('bc_key');}catch(e){}var box=$('bsxKeyBox');box.outerHTML=keyBox(false,true);wireKeyBox();$('bsxKeyStat').textContent='키를 지웠어요. 악보 파일만 넣을 수 있어요.';setAddSub();};}

function pickBuiltin(o,sh,recKey){sh=sh||0;closeSheet();say('악보를 읽는 중…');
  fetch('audio/scores/'+o.file).then(function(r){if(!r.ok)throw new Error('곡 파일을 찾지 못했어요('+r.status+'). 사이트에 악보 파일이 아직 없을 수 있어요.');return r.arrayBuffer();})
    .then(function(b){var txt=withTitle(decodeText(new Uint8Array(b)),builtinTitle(o));confirmScore({xml:txt,name:o.file,label:o.t,src:'builtin',shift:sh,recKey:!!recKey});})
    .catch(function(e){var m=netMsg(e);say(m);openSheet('악보를 못 불러왔어요',m,'','다시 고르기',openPicker);});}
/* 재리뷰 기능 9: 인터넷이 끊겨 받지 못하면(브라우저 영어 오류 'Failed to fetch' 등) 한국어로 */
function netMsg(e){var m=String(e&&e.message||e||'');if((typeof navigator!=='undefined'&&navigator.onLine===false)||(e&&e.name==='TypeError')||/failed to fetch|networkerror|load failed|network/i.test(m))return '인터넷이 끊겨 이 곡을 열 수 없어요. 한 번 연 곡은 돼요.';return m||'곡을 열지 못했어요.';}
/* ---------- 12-11 F4: 곡 제목 ----------
   OpenScore 파일의 work-title은 곡집·작품 번호(Op.52, Winterreise D.911 …)인 곡이 많음. 노래방(v3karaoke)·v3wire parseXML이 둘 다 work-title을 먼저 읽으므로,
   들어 있는 곡은 악보 글 자체의 work-title·movement-title을 index.json 곡 이름으로 바꿔 넘김 → 악보 확인·노래방 머리글·결과·연습 기록(bc3_log)이 모두 곡 이름.
   내가 넣은 악보는 movement-title(곡 이름)이 있으면 그것을, 없으면 work-title을 씀. */
function builtinTitle(o){return o&&o.raw&&o.raw.title?String(o.raw.title):(o&&o.ex?String(o.ti||o.t||''):'');}
function xmlTitle(txt){var m=/<movement-title>([\s\S]*?)<\/movement-title>/.exec(txt)||/<work-title>([\s\S]*?)<\/work-title>/.exec(txt);if(!m)return'';
  try{var d=new DOMParser().parseFromString('<a>'+m[1]+'</a>','application/xml');return((d.documentElement&&d.documentElement.textContent)||'').trim();}catch(e){return m[1].trim();}}
function withTitle(txt,t){t=String(t||'').trim();if(!t||typeof txt!=='string')return txt;var e=esc(t),W='<work-title>'+e+'</work-title>';
  var s=txt.replace(/<movement-title>[\s\S]*?<\/movement-title>/,'<movement-title>'+e+'</movement-title>');
  if(/<work-title>[\s\S]*?<\/work-title>/.test(s))s=s.replace(/<work-title>[\s\S]*?<\/work-title>/,W);
  else if(/<work>/.test(s))s=s.replace('<work>','<work>'+W);
  else if(/<work\s*\/>/.test(s))s=s.replace(/<work\s*\/>/,'<work>'+W+'</work>');
  else s=s.replace(/(<score-partwise\b[^>]*>)/,'$1<work>'+W+'</work>');
  return s;}
X.withTitle=withTitle;

/* ---------- 파일 넣기 ---------- */
function pickFile(){var inp=document.createElement('input');inp.type='file';inp.multiple=true;
  inp.accept='.musicxml,.xml,.mxl,.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png,application/vnd.recordare.musicxml+xml,application/vnd.recordare.musicxml';
  inp.onchange=function(){var fs=Array.prototype.slice.call(inp.files||[]);if(fs.length)handleFiles(fs);};inp.click();}
function kindOf(f){var n=(f.name||'').toLowerCase();if(/\.mxl$/.test(n))return'mxl';if(/\.(musicxml|xml)$/.test(n))return'xml';if(/\.pdf$/.test(n)||/pdf/.test(f.type))return'pdf';if(/\.(jpe?g|png)$/.test(n)||/^image\/(jpeg|png)$/.test(f.type))return'img';return'';}
function handleFiles(fs){var ks=fs.map(kindOf);
  if(ks.indexOf('')>=0){closeSheet();openSheet('이 파일은 못 읽어요','악보 파일(.musicxml · .xml · .mxl), PDF, 사진(JPG·PNG)만 넣을 수 있어요.','','다시 고르기',openPicker);return;}
  var xi=ks.indexOf('xml'),mi=ks.indexOf('mxl');
  if(xi>=0||mi>=0){var f=fs[xi>=0?xi:mi];closeSheet();say('악보를 읽는 중…');
    f.arrayBuffer().then(function(b){var u=new Uint8Array(b);return ks[fs.indexOf(f)]==='mxl'?unzipScore(u):decodeText(u);})
      .then(function(txt){confirmScore({xml:withTitle(txt,xmlTitle(txt)),name:f.name,label:null,src:'file'});})
      .catch(function(e){say(e.message);openSheet('악보를 못 읽었어요',e.message,'','다시 고르기',openPicker);});return;}
  /* PDF·사진 */
  var key=getKey();
  if(!key){closeSheet();openSheet('PDF·사진은 설정에서 키를 넣으면 읽어요','지금은 악보 파일만 넣을 수 있어요. 악보 프로그램에서 악보 파일로 내보내 넣는 게 가장 정확해요.','<button type="button" class="bsx-btn" id="bsxAgain">다시 고르기</button>','설정으로 가기',goAdv);
    var ag=$('bsxAgain');if(ag)ag.onclick=function(){closeSheet();openPicker();};return;}/* 뮤즈 11차 D4 */
  if(fs.length>20){closeSheet();openSheet('너무 많아요','사진은 한 번에 20장까지 넣을 수 있어요.','','다시 고르기',openPicker);return;}
  readWithClaude(fs,key);}

function decodeText(u){if(u[0]===0xFF&&u[1]===0xFE)return new TextDecoder('utf-16le').decode(u.subarray(2));if(u[0]===0xFE&&u[1]===0xFF)return new TextDecoder('utf-16be').decode(u.subarray(2));
  var t=new TextDecoder('utf-8').decode(u);return t.charCodeAt(0)===0xFEFF?t.slice(1):t;}

/* .mxl(zip) 풀기 — 외부 라이브러리 없이: 중앙 목록을 읽고, 저장(0)·deflate(8)만 */
function unzipScore(u){var dv=new DataView(u.buffer,u.byteOffset,u.byteLength),e=-1;
  for(var i=u.length-22;i>=Math.max(0,u.length-65557);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break;}}
  if(e<0)return Promise.reject(new Error('압축 악보(.mxl)를 풀지 못했어요'));
  var cnt=dv.getUint16(e+10,true),off=dv.getUint32(e+16,true),ents=[],td=new TextDecoder('utf-8');
  for(var k=0;k<cnt&&off+46<=u.length;k++){if(dv.getUint32(off,true)!==0x02014b50)break;
    var nl=dv.getUint16(off+28,true),xl=dv.getUint16(off+30,true),cl=dv.getUint16(off+32,true);
    ents.push({name:td.decode(u.subarray(off+46,off+46+nl)),method:dv.getUint16(off+10,true),csize:dv.getUint32(off+20,true),loc:dv.getUint32(off+42,true)});off+=46+nl+xl+cl;}
  function data(en){var l=en.loc;if(dv.getUint32(l,true)!==0x04034b50)return Promise.reject(new Error('압축 악보가 깨졌어요'));
    var s=l+30+dv.getUint16(l+26,true)+dv.getUint16(l+28,true),raw=u.subarray(s,s+en.csize);
    if(en.method===0)return Promise.resolve(raw);
    if(en.method!==8)return Promise.reject(new Error('이 압축 방식은 못 풀어요'));
    if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('이 브라우저는 .mxl을 풀지 못해요. .musicxml로 내보내 넣어 주세요.'));
    return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function(b){return new Uint8Array(b);});}
  var cont=ents.filter(function(x){return/^META-INF\/container\.xml$/i.test(x.name);})[0];
  var pick=function(path){var en=path&&ents.filter(function(x){return x.name===path;})[0];
    en=en||ents.filter(function(x){return!/^META-INF\//i.test(x.name)&&/\.(xml|musicxml)$/i.test(x.name);})[0];
    if(!en)throw new Error('압축 안에 악보가 없어요');return data(en).then(decodeText);};
  if(!cont)return Promise.resolve().then(function(){return pick(null);});
  return data(cont).then(function(b){var m=decodeText(b).match(/full-path\s*=\s*"([^"]+)"/);return pick(m?m[1]:null);});}

/* ---------- MusicXML 훑기(미리 듣기·점검용 — 반주 자체는 v3wire parseXML이 함) ---------- */
var STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function scan(txt){var x=new DOMParser().parseFromString(txt,'application/xml');
  if(x.querySelector('parsererror'))throw new Error('악보 파일(MusicXML)을 읽지 못했어요');
  if(x.querySelector('score-timewise')&&!x.querySelector('score-partwise'))throw new Error('이 MusicXML 형식(timewise)은 못 읽어요. partwise로 내보내 주세요.');
  if(!x.querySelector('part'))throw new Error('MusicXML 악보가 아니에요');
  var names={};x.querySelectorAll('score-part').forEach(function(sp){names[sp.getAttribute('id')]=((sp.querySelector('part-name')||{}).textContent||'').trim();});
  var bpm=null,beats=4,bt=4,notes=[],parts=[],odd=[],nMeas=0,title=((x.querySelector('movement-title')||x.querySelector('work-title')||{}).textContent||'').trim();/* F4: 곡 이름(movement-title) 먼저 */
  x.querySelectorAll('part').forEach(function(part,pi){var pid=part.getAttribute('id'),pn=names[pid]||('파트 '+(pi+1)),piano=/piano|pianoforte|klavier|organ|keyboard|harpsichord|cembalo|clavecin|하프시코드|피아노|반주/i.test(pn);
    var div=1,beat=0,tr=0,meas=0,cnt=0,lastB=0,ce=part.querySelector('clef'),cs=ce&&ce.querySelector('sign'),co=ce&&ce.querySelector('clef-octave-change'),low=!!ce&&(!(cs&&cs.textContent.trim()==='G')||(co&&+co.textContent===-1));/* bc-70: 낮은음자리표·8 낮은 높은음자리표는 이미 남자 높이(노래방과 같은 규칙) */
    part.querySelectorAll(':scope > measure').forEach(function(me){meas++;var ms=beat,mx=beat;
      Array.prototype.forEach.call(me.children,function(el){var tg=el.tagName;
        if(tg==='attributes'){var dv=el.querySelector('divisions');if(dv)div=+dv.textContent||1;var b1=el.querySelector('time > beats'),b2=el.querySelector('time > beat-type');if(b1)beats=parseInt(b1.textContent)||4;if(b2)bt=parseInt(b2.textContent)||4;var tp=el.querySelector('transpose chromatic');if(tp)tr=+tp.textContent||0;}
        else if(tg==='direction'){var s=el.querySelector('sound[tempo]');if(s&&!bpm)bpm=+s.getAttribute('tempo');}
        else if(tg==='sound'&&el.getAttribute('tempo')&&!bpm)bpm=+el.getAttribute('tempo');
        else if(tg==='backup'){var d0=el.querySelector('duration');beat-=d0?(+d0.textContent)/div:0;}
        else if(tg==='forward'){var d1=el.querySelector('duration');beat+=d1?(+d1.textContent)/div:0;mx=Math.max(mx,beat);}
        else if(tg==='note'){var du=el.querySelector('duration'),d=du?(+du.textContent)/div:0,ch=!!el.querySelector('chord');var st=ch?lastB:beat;
          var pt=el.querySelector('pitch');
          if(pt&&!el.querySelector('grace')){var m=(+pt.querySelector('octave').textContent+1)*12+STEP[pt.querySelector('step').textContent.trim()]+(+((pt.querySelector('alter')||{}).textContent||0))+tr;
            /* bc-65: 붙임줄로 이어진 음은 앞 음 길이에 더함 */var pvT=null;if(el.querySelector('tie[type="stop"]'))for(var qi=notes.length-1;qi>=0;qi--){var qn=notes[qi];if(qn.part!==pi)break;if(qn.m===m&&Math.abs(qn.b+qn.d-st)<0.02){pvT=qn;break;}}
            if(pvT)pvT.d+=d;else{notes.push({m:m,b:st,d:d,meas:meas,piano:piano,part:pi,oss:/ossia/i.test(pn),low:low});cnt++;}}
          if(!ch){lastB=beat;beat+=d;mx=Math.max(mx,beat);}}});
      var len=mx-ms,want=beats*4/bt;
      if(meas>1&&Math.abs(len-want)>0.02&&!(len<want&&me===part.querySelector(':scope > measure:last-of-type')))odd.push({part:pn,meas:meas,got:len,want:want});
      if(beat<ms)beat=ms;if(mx>beat)beat=mx;});
    nMeas=Math.max(nMeas,meas);parts.push({name:pn,piano:piano,n:cnt});});
  if(!notes.length)throw new Error('악보에 음표가 없어요');
  /* 마디 시작 박(첫 파트 기준) — 미리 듣기 4마디 범위용 */
  return{title:title,bpm:bpm||80,beats:beats,bt:bt,notes:notes,parts:parts.filter(function(p){return p.n;}),meas:nMeas,odd:odd,hasPiano:parts.some(function(p){return p.piano&&p.n;})};}

/* ---------- 확인 창: 처음 4마디 듣기 · (읽은 악보면) 원본 보기 · 마디 고치기 · 틀린 마디 다시 읽기 · 이 악보로 연습 ---------- */
function confirmScore(o){var sc;try{sc=scan(o.xml);}catch(e){say(e.message);openSheet('악보를 못 읽었어요',e.message,'','다시 고르기',openPicker);return;}
  o.scan=sc;X.cur=o;say('악보를 확인해 주세요');
  var vp=sc.parts.filter(function(p){return!p.piano;}).map(function(p){return partKo(p.name);}),pp=sc.parts.filter(function(p){return p.piano;}).length;
  var fitWarn='';try{var cp=curPart(),pk=PK[cp],ent=null;if(pk&&X.list)X.list.forEach(function(e){if(e.file===o.name)ent=e;});if(ent&&ent.raw&&(o.shift?!bestFit(ent.raw,pk,true):!rateSong(ent.raw,pk)&&!lowOk(ent.raw,pk)))fitWarn='<div class="bsx-warn">이 곡은 '+cp+' 파트에 안 맞는 음역이에요. 따라 부르기 어려울 수 있어요.</div>';}catch(e){}/* 10차 A08 */
  var ent0=null;if(X.list)X.list.forEach(function(e){if(e.file===o.name)ent0=e;});var rn0=ent0&&o.src==='builtin'?recNote(ent0,curPart(),o.shift):'';
  var info=((o.shift||rn0)?(o.shift?shiftKo(o.shift):'')+(rn0?(o.shift?' · ':'')+esc(rn0):'')+'<br>':'')+numsOf(o,sc).join(' · ')+'<br>'+(vp.length?'노래 파트: '+esc(vp.slice(0,5).join(', '))+(vp.length>5?' 외':''):'노래 파트 없음')+' · '+(pp?'피아노 반주 있음':'반주는 다른 파트 음으로');
  var warn=fitWarn,tools='';
  if(o.src==='ai'){var ck=o.check,bad=ck.bad,unc=ck.unc;
    warn+='<div class="bsx-warn">사진·PDF를 읽어 바꾼 악보예요. 음이 틀린 곳이 있을 수 있어요. 미리 듣고, 원본과 견줘 고쳐요.</div>';
    if(o.wantPrecise&&!o.precise)warn+='<div class="bsx-warn">정밀 읽기를 못 해서 보통 읽기로 읽었어요. 피아노 화음은 더 틀릴 수 있어요.</div>';
    if(ck.warn.length)warn+='<div class="bsx-warn">'+esc(ck.warn.join(' '))+'</div>';
    if(bad.length)warn+='<div class="bsx-warn red">박 수가 안 맞거나 빠져서 고쳐 둔 마디 '+bad.length+'곳: '+esc(groupBad(bad))+'</div>';
    if(unc.length)warn+='<div class="bsx-warn">읽기 어려웠던 마디: '+esc(unc.slice(0,20).join(', '))+'</div>';
    if(!bad.length&&!unc.length&&!ck.warn.length)warn+='<div class="bsx-warn good">모든 마디의 박 수가 박자표와 맞아요.</div>';
    tools='<label class="bsx-ed"><span>빠르기(♩/분) — 악보에 숫자가 없으면 짐작한 값이에요</span><input type="number" id="bsxBpm" min="20" max="240" value="'+Math.round(o.check.o.bpm)+'"></label>'+'<div class="bsx-grid">'+(o.files&&o.files.length?'<button type="button" class="bsx-btn" id="bsxOrig">원본 보기</button>':'')+'<button type="button" class="bsx-btn" id="bsxEdit">마디 고치기</button></div>'+
      ((bad.length||unc.length)&&o.units?'<button type="button" class="bsx-btn" id="bsxRe">틀린 마디만 다시 읽기 ('+Math.min(40,badList(ck).length)+'곳 · 요금 조금 더)</button>':'')+'<div id="bsxEd"></div>';}
  else if(sc.odd.length>2&&o.src==='file')warn+='<div class="bsx-warn">박 수가 박자표와 다른 마디가 '+sc.odd.length+'곳 있어요(못갖춘마디·박자 바뀜일 수 있어요).</div>';
  var og0=ent0&&ent0.raw&&ent0.raw.ko&&ent0.raw.title&&String(ent0.raw.title).trim()!==String(ent0.raw.ko).trim()?String(ent0.raw.title):'';/* 고침 12차 M1: 한국어 이름 아래 원어 제목 13px #4E5968(같으면 한 번만) */
  var html='<div class="bsx"><p class="bsx-info"><b>'+esc((o.label||sc.title||o.name).slice(0,60))+'</b><br>'+(og0?'<span style="display:block;font-size:13px;line-height:18px;color:#4E5968;font-weight:500;margin:0 0 2px">'+esc(og0.slice(0,80))+'</span>':'')+info+'</p>'+warn+
    '<div class="bsx-grid"><button type="button" class="bsx-btn" id="bsxPrev">처음 4마디 듣기</button><button type="button" class="bsx-btn" id="bsxBack">다른 악보</button></div>'+tools+'</div>';
  openSheet('이 악보로 연습할까요?','피아노 반주가 준비됐어요. 먼저 들어 볼 수 있어요.',html,'이 악보로 연습',function(){useScore(o);});
  $('bsxPrev').onclick=function(){if(X.prev.on){stopPreview();return;}unlock();preview(sc);};
  $('bsxBack').onclick=function(){stopPreview();openPicker();};
  if($('bsxOrig'))$('bsxOrig').onclick=function(){showOrig(o);};
  if($('bsxEdit'))$('bsxEdit').onclick=function(){openEditor(o);};
  if($('bsxBpm'))$('bsxBpm').onchange=function(){var v=Math.max(20,Math.min(240,parseInt(this.value)||80));o.raw.bpm=v;try{var ck=checkSong(o.raw);o.check=ck;o.xml=toXML(ck.o);confirmScore(o);}catch(e){}};
  if($('bsxRe'))$('bsxRe').onclick=function(){stopPreview();reRead(o);};}
/* 뮤즈 8차: 마디 수·빠르기는 노래방(BCKaraoke.facts)과 같은 값 — 도돌이표를 펼친 마디 수 · 숫자 빠르기. 노래방이 없으면 이 파일의 값 */
function numsOf(o,sc){var F=null;try{if(window.BCKaraoke&&BCKaraoke.facts)F=BCKaraoke.facts(o.xml);}catch(e){F=null;}
  var bp=Math.round(F?F.bpm:sc.bpm),tw=bp<60?'느리게':bp>100?'빠르게':'보통';/* 뮤즈 11차 D20: 정수 + 말 */
  if(F)return[F.meas+'마디','빠르기 '+bp+'('+tw+')',F.time+'박자'];return[sc.meas+'마디','빠르기 '+bp+'('+tw+')',sc.beats+'/'+sc.bt+'박자'];}
/* 뮤즈 11차 D20: MusicXML 파트 이름(영어)을 한국어로 — 모르는 이름은 원문 그대로 */
var PNK={soprano:'소프라노','mezzo-soprano':'메조소프라노',mezzosoprano:'메조소프라노',mezzo:'메조소프라노',alto:'알토',contralto:'알토',tenor:'테너',baritone:'바리톤',bass:'베이스',voice:'노래',singstimme:'노래',stimme:'노래',gesang:'노래',choir:'합창',solo:'독창'};
function partKo(n){var t=String(n||'').split(/\n/)[0].trim(),k=t.toLowerCase().replace(/[.\s]+$/,''),m;if(PNK[k])return PNK[k];
  m=/^(soprano|mezzo-soprano|mezzo|alto|contralto|tenor|baritone|bass|voice|choir|solo)\b\s*(.*)$/i.exec(t);if(m&&PNK[m[1].toLowerCase()])return PNK[m[1].toLowerCase()]+(m[2]?' '+m[2]:'');return t;}
function groupBad(bad){var by={};bad.forEach(function(b){(by[b.part]=by[b.part]||[]).push(b.meas);});
  return Object.keys(by).map(function(k){return k+' '+by[k].slice(0,12).join(', ')+(by[k].length>12?'…':'');}).join(' · ');}
function badList(ck){var s={};ck.bad.forEach(function(b){s[b.meas]=1;});ck.unc.forEach(function(n){s[n]=1;});return Object.keys(s).map(Number).sort(function(a,b){return a-b;});}

/* 원본(넣은 사진·PDF)을 새 탭에서 — 앱 안에 PDF 그리는 라이브러리를 넣지 않고 브라우저 기본 보기로 */
function showOrig(o){(X.origU||[]).forEach(function(x){try{URL.revokeObjectURL(x);}catch(e){}});var u=X.origU=o.files.map(function(f){return URL.createObjectURL(f);});
  var box=$('bsxEd');if(!box)return;
  box.innerHTML='<div class="bsx-orig">'+o.files.map(function(f,i){return /pdf/i.test(f.type)||/\.pdf$/i.test(f.name)?'<a class="bsx-btn" href="'+u[i]+'" target="_blank" rel="noopener">PDF '+(i+1)+' 새 탭에서 열기</a>':'<a href="'+u[i]+'" target="_blank" rel="noopener"><img src="'+u[i]+'" alt="원본 '+(i+1)+'쪽"></a>';}).join('')+'</div>';}

/* ---------- 마디 고치기: 마디 번호 → 파트별 한 줄 글(예: D5:1:Du  r:0.5  C4+E4+G4:2~) + 작은 오선 그림 ---------- */
function noteTxt(n){if(n.r)return'r:'+fmtD(n.d);var ps=(Array.isArray(n.p)?n.p:[n.p]).join('+');return ps+':'+fmtD(n.d)+(n.l?':'+String(n.l).replace(/\s+/g,'_'):'')+(n.t?'~':'');}
function fmtD(d){d=+d;return Math.abs(d-Math.round(d*1000)/1000)<1e-9?String(Math.round(d*1000)/1000):String(d);}
function txtNotes(s){var out=[],bad=[];String(s||'').trim().split(/\s+/).forEach(function(tok){if(!tok)return;var t=/~$/.test(tok);tok=tok.replace(/~$/,'');var a=tok.split(':');
  var d=parseFloat(a[1]);if(!(d>0)){bad.push(tok);return;}
  if(/^r$/i.test(a[0])){out.push({r:true,d:d});return;}
  var ps=a[0].split('+');if(!ps.every(function(p){return pitchOf(p);})){bad.push(tok);return;}
  var n={p:ps.length>1?ps:ps[0],d:d};if(a[2])n.l=a.slice(2).join(':').replace(/_/g,' ');if(t)n.t=true;out.push(n);});return{notes:out,bad:bad};}
function rawMeas(o,pi,n){var p=o.raw.parts[pi],ms=normMeasures(p.measures);for(var i=0;i<ms.length;i++)if(ms[i].n===n)return ms[i];return null;}
function openEditor(o,n0){var box=$('bsxEd');if(!box)return;var list=badList(o.check),N=o.check.o.N;
  var n=n0||list[0]||1;
  var chips=list.slice(0,30).map(function(k){return '<button type="button" class="bsx-mchip'+(k===n?' on':'')+'" data-m="'+k+'">'+k+'</button>';}).join('');
  var rows=o.raw.parts.map(function(p,pi){var m=rawMeas(o,pi,n),t=m?m.notes.map(noteTxt).join(' '):'';
    return '<label class="bsx-ed"><span>'+esc(String(p.name||('파트 '+(pi+1))).slice(0,20))+'</span><input type="text" data-pi="'+pi+'" value="'+esc(t)+'" spellcheck="false" autocapitalize="off" autocomplete="off"></label>';}).join('');
  box.innerHTML='<div class="bsx-edbox"><p class="bsx-stat">고칠 마디'+(list.length?'(빨강·노랑 표시)':'')+': '+chips+' <input class="bsx-mnum" id="bsxMnum" type="number" min="1" max="'+N+'" value="'+n+'" aria-label="마디 번호"> / '+N+'</p>'+
    '<div class="bsx-staff" id="bsxStaff">'+staffSVG(o,n)+'</div>'+rows+
    '<p class="bsx-note">음이름옥타브:박(4분=1):가사 · 쉼표 r:박 · 화음 C4+E4 · 다음 음과 붙임줄 ~</p><p class="bsx-stat" id="bsxEdMsg"></p>'+
    '<button type="button" class="bsx-btn fill" id="bsxEdOk">이 마디 고치기</button></div>';
  box.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){openEditor(o,+b.getAttribute('data-m'));};});
  $('bsxMnum').onchange=function(){var v=Math.max(1,Math.min(N,parseInt(this.value)||1));openEditor(o,v);};
  $('bsxEdOk').onclick=function(){var bad=[];box.querySelectorAll('input[data-pi]').forEach(function(inp){var pi=+inp.getAttribute('data-pi'),r=txtNotes(inp.value);bad=bad.concat(r.bad);
      if(!r.bad.length)setRawMeas(o,pi,n,r.notes);});
    if(bad.length){$('bsxEdMsg').className='bsx-stat bad';$('bsxEdMsg').textContent='못 읽은 글: '+bad.slice(0,4).join(' ');return;}
    rebuild(o,n);};}
function setRawMeas(o,pi,n,notes){var p=o.raw.parts[pi];p.measures=normMeasures(p.measures);/* bc-65: 번호가 겹친 마디는 모두 빼고 고친 것 하나만 */var tm0=null;p.measures.forEach(function(x){if(x.n===n&&x.time&&!tm0)tm0=x.time;});p.measures=p.measures.filter(function(x){return x.n!==n;});
  var nm0={n:n,notes:notes};if(tm0)nm0.time=tm0;p.measures.push(nm0);p.measures.sort(function(a,b){return a.n-b.n;});
  o.raw.unsure=(o.raw.unsure||[]).filter(function(k){return +k!==n;});}
function rebuild(o,n){try{var ck=checkSong(o.raw);o.check=ck;o.xml=toXML(ck.o);}catch(e){var m=$('bsxEdMsg');if(m){m.className='bsx-stat bad';m.textContent=e.message;}return;}
  confirmScore(o);openEditor(o,n);var m2=$('bsxEdMsg');if(m2){m2.className='bsx-stat ok';m2.textContent=n+'마디를 고쳤어요.';}}
/* 작은 오선: 그 마디 파트별로 한 줄씩, 음표 머리만(높은음/낮은음자리표는 평균 음높이로) */
function staffSVG(o,n){var parts=o.check.o.parts,W=300,rowH=46,h=parts.length*rowH+6,out=[];var want=o.check.o.wantAt(n);
  parts.forEach(function(p,pi){var me=p.measures[n-1]||[],y0=pi*rowH+12,avg=0,c=0;me.forEach(function(x){if(!x.r)x.ps.forEach(function(q){avg+=midiOf(q);c++;});});avg=c?avg/c:67;
    var treble=avg>=58,ref=treble?30:18;/* 다이아토닉 기준: 높은음자리표 맨 아래줄 E4, 낮은음자리표 G2 */
    for(var l=0;l<5;l++)out.push('<line x1="22" x2="'+(W-4)+'" y1="'+(y0+l*6)+'" y2="'+(y0+l*6)+'" stroke="#B9C2CC" stroke-width="1"/>');
    out.push('<text x="2" y="'+(y0+18)+'" font-size="11" fill="#8B95A1">'+(treble?'G':'F')+'</text>');
    var pos=0;me.forEach(function(x){var cx=30+(pos/Math.max(want,0.01))*(W-44);
      if(x.r)out.push('<rect x="'+(cx-3)+'" y="'+(y0+10)+'" width="6" height="4" fill="#8B95A1"/>');
      else x.ps.forEach(function(q){var dn=dia(q)-ref,cy=y0+24-dn*3;
        for(var k=dn;k<=-2;k++)if(k%2===0)out.push('<line x1="'+(cx-7)+'" x2="'+(cx+7)+'" y1="'+(y0+24-k*3)+'" y2="'+(y0+24-k*3)+'" stroke="#B9C2CC"/>');
        for(var k2=dn;k2>=10;k2--)if(k2%2===0)out.push('<line x1="'+(cx-7)+'" x2="'+(cx+7)+'" y1="'+(y0+24-k2*3)+'" y2="'+(y0+24-k2*3)+'" stroke="#B9C2CC"/>');
        out.push('<ellipse cx="'+cx+'" cy="'+cy+'" rx="4.2" ry="3.2" fill="'+(x.d>=2?'#fff':'#191F28')+'" stroke="#191F28" stroke-width="1.2"/>');
        if(q.alter)out.push('<text x="'+(cx-13)+'" y="'+(cy+4)+'" font-size="10" fill="#191F28">'+(q.alter>0?'♯':'♭')+'</text>');});
      pos+=x.d;});});
  return '<svg viewBox="0 0 '+W+' '+h+'" width="100%" role="img" aria-label="'+n+'마디 음 그림">'+out.join('')+'</svg>';}
function dia(q){return q.oct*7+'CDEFGAB'.indexOf(q.step);}
function midiOf(q){return(q.oct+1)*12+STEP[q.step]+q.alter;}

function preview(sc){var c=ctx();if(!c||!window.BCSound)return;if(typeof window.stopSong==='function')window.stopSong();var btn=$('bsxPrev');X.prev.on=true;var g=X.prev.g=(X.prev.g||0)+1;/* bc-70: 불러오는 중에 여러 번 눌러도 마지막 것만 */if(btn)btn.textContent='불러오는 중…';
  var sh=(X.cur&&X.cur.scan===sc&&+X.cur.shift)||0;var go=function(){if(!X.prev.on||g!==X.prev.g)return;var spb=60/sc.bpm,first=Math.min.apply(null,sc.notes.map(function(n){return n.meas;})),lim=first+3;
    var ns=sc.notes.filter(function(n){return n.meas<=lim;});if(!ns.length)return stopPreview();
    var b0=Math.min.apply(null,ns.map(function(n){return n.b;})),t0=c.currentTime+0.25,end=0;
    /* 12-11 F15: 내 파트는 목소리(합성 예시 목소리) + 큰 피아노, 나머지 파트·반주는 작게 */
    var my=myPartOf(sc),pk=PK[curPart()]||'',oct=0,nv=0;
    if(my!=null&&pk){var mm=ns.filter(function(n){return n.part===my;}),av=mm.length?mm.reduce(function(a,n){return a+n.m;},0)/mm.length:60,aw=sc.notes.filter(function(n){return n.part===my;}),avw=aw.length?aw.reduce(function(a,n){return a+n.m;},0)/aw.length:60;/* bc-70: 여자 파트 옥타브는 곡 전체 평균으로(노래방과 같게) */
      oct=MALE[pk]&&avw>=57&&!(aw.length&&aw[0].low)&&!sc.choirLike?-12:(!MALE[pk]&&avw<57&&!sc.choirLike?12:0);}
    ns.forEach(function(n){var at=t0+(n.b-b0)*spb,d=Math.max(0.15,n.d*spb*0.95),me=my!=null&&n.part===my;end=Math.max(end,at+d);
      BCSound.piano.note(n.m+sh+(me?oct:0),{at:at,dur:d,vel:me?0.7:(n.piano?0.2:0.24)});
      if(me&&pk&&BCSound.voice&&typeof BCSound.voice.example==='function'&&nv<32){nv++;try{BCSound.voice.example(pk,{midi:n.m+sh+oct,dur:Math.max(0.25,d),at:at,gain:0.42});}catch(e){}}});
    X.prev.n=ns.length;if(btn)btn.textContent='멈추기';clearTimeout(X.prev.tm);X.prev.tm=setTimeout(function(){X.prev.on=false;var b=$('bsxPrev');if(b)b.textContent='처음 4마디 듣기';},(end-c.currentTime+0.6)*1000);};
  BCSound.piano.ready().then(go,go);}
/* 내 파트 줄(scan의 part 번호): 노래방·v3wire와 같은 규칙 — 노래 파트를 평균 높이 순으로 4개 이상이면 소프라노·알토·테너·베이스(바리톤=베이스), 하나면 그 줄 */
function myPartOf(sc){var p=curPart();if(!PK[p])return null;var by={};
  sc.notes.forEach(function(n){if(n.piano||n.oss)return;/* bc-70: 대체 악보(Ossia) 줄은 내 파트 후보가 아님 */var b=by[n.part]||(by[n.part]={i:n.part,s:0,c:0});b.s+=n.m;b.c++;});
  var V=Object.keys(by).map(function(k){var b=by[k];b.avg=b.s/b.c;return b;}).sort(function(a,b){return b.avg-a.avg;});
  sc.choirLike=V.length>=2;if(!V.length)return null;if(V.length===1)return V[0].i;
  if(V.length>=4){var m4={'소프라노':0,'메조소프라노':1,'알토':1,'테너':2,'바리톤':3,'베이스':3},vi=m4[p];if(vi==null)return null;return V[Math.min(vi,V.length-1)].i;}/* 12-11 재리뷰 기능2: 메조=알토 줄 */
  var lab={};V.forEach(function(t){var l=t.avg>=64?(lab['소프라노']!=null?'알토':'소프라노'):t.avg>=57?(lab['알토']!=null?'테너':'알토'):t.avg>=50?(lab['테너']!=null?'바리톤':'테너'):'베이스';if(lab[l]==null)lab[l]=t.i;});
  if(lab[p]!=null)return lab[p];if(p==='메조소프라노'){if(lab['알토']!=null)return lab['알토'];if(lab['소프라노']!=null)return lab['소프라노'];}if(p==='바리톤'&&lab['베이스']!=null)return lab['베이스'];if(p==='베이스'&&lab['바리톤']!=null)return lab['바리톤'];return null;}
function stopPreview(){if(!X.prev.on)return;X.prev.on=false;clearTimeout(X.prev.tm);if(window.BCSound)BCSound.stop();var b=$('bsxPrev');if(b)b.textContent='처음 4마디 듣기';}

/* 고른 악보를 v3wire(parseXML → loadScoreText)에 넘긴 뒤 반주 시작 */
function useScore(o){stopPreview();unlock();say('악보를 읽는 중…');
  wireLoad(o.xml,o.name).then(function(ok){if(!ok)return;X.loaded=true;
    if(o.label&&$('scoreTitle'))$('scoreTitle').textContent=String(o.label).slice(0,40);
    X.shift=+o.shift||0;applyShift(X.shift);saveLast(o);
    if(window.BC_SONG_AUTOSTART)window.startSong();/* 1차 리뷰 A2: 곡을 고른 뒤 스스로 재생하지 않음 — 사용자가 '반주 시작하기'를 누름 */
    if(o.src==='ai'){var s=$('songSay');if(s)s.textContent='읽어서 바꾼 악보예요. 틀린 음이 들리면 멈추고 다시 확인해요.';}});}
/* ---------- 12-11 F16: 마지막에 고른 곡 기억(localStorage bc3_last_song) ----------
   들어 있는 곡은 파일 이름·제목·옮김·파트만, 내가 넣은 악보는 악보 글까지(30만 자 이하일 때만). 앱을 다시 열면 그 곡을 조용히 불러 두어,
   노래 연습에서 곡 고르기 없이 바로 시작돼요(반주는 사용자가 누를 때 시작). 파트가 바뀌었으면 옮김은 새 파트 맞춤 값. */
var LAST_LS='bc3_last_song';
function saveLast(o){try{var d={name:o.name,label:o.label?String(o.label).slice(0,80):'',shift:+o.shift||0,part:curPart(),src:o.src==='builtin'?'builtin':'file',t:Date.now()};
  if(d.src!=='builtin'){if(!o.xml||o.xml.length>300000){localStorage.removeItem(LAST_LS);return;}d.xml=o.xml;}
  localStorage.setItem(LAST_LS,JSON.stringify(d));}catch(e){}}
function restoreLast(){var d=null;try{d=JSON.parse(localStorage.getItem(LAST_LS)||'null');}catch(e){d=null;}
  if(!d||!d.name||X.loaded||X.restoring)return;X.restoring=true;
  var get=d.src==='builtin'?loadList().then(function(L){var o=null;L.forEach(function(e){if(e.file===d.name)o=e;});if(!o)throw new Error('없는 곡');
      return fetch('audio/scores/'+o.file).then(function(r){if(!r.ok)throw new Error('곡 파일 없음');return r.arrayBuffer();}).then(function(b){return withTitle(decodeText(new Uint8Array(b)),builtinTitle(o));});})
    :Promise.resolve(d.xml||'');
  get.then(function(xml){if(!xml||X.loaded||(X.cur&&X.cur!==null&&$('bsxPrev')))return;
      var p=curPart(),sh=d.part===p?(+d.shift||0):(d.src==='builtin'?shiftFor(String(d.name).replace(/\.[^.]+$/,''),p):0);
      var bz=window.buzz,quiet=typeof bz==='function';if(quiet)window.buzz=function(){};/* 앱을 열 때 진동하지 않게(탭 없이 vibrate 금지) */
      var pr;try{pr=wireLoad(xml,d.name);}finally{if(quiet)window.buzz=bz;}
      return pr.then(function(ok){if(!ok||X.loaded)return;X.loaded=true;X.shift=sh;
        if(d.label&&$('scoreTitle'))$('scoreTitle').textContent=String(d.label).slice(0,40);applyShift(sh);
        var s=$('songSay');if(s)s.textContent='지난번에 고른 곡이에요. 바로 이어 불러요.';});})
    .catch(function(){}).then(function(){X.restoring=false;});}
X.restoreLast=restoreLast;
(function(){var go=function(){setTimeout(restoreLast,300);};if(document.readyState==='complete')go();else window.addEventListener('load',go);})();
/* 옮김: 노래방 재생(BCKaraoke, 다른 도우미 파일)이 있으면 넘기고, 없으면 아무 일도 안 함. 추천이 아닌 곡은 0 */
function applyShift(n){try{if(window.BCKaraoke&&typeof window.BCKaraoke.setShift==='function')window.BCKaraoke.setShift(n||0);}catch(e){}}
function wireLoad(txt,name){
  if(typeof window.BCSongLoad==='function'){try{window.BCSongLoad(txt,name);return Promise.resolve(true);}catch(e){say(e.message);return Promise.resolve(false);}}
  /* v3wire의 악보 고르기 창을 열자마자(같은 순간) 그 칩 하나를 이 악보로 바꿔 눌러, 원래 경로(fetch → loadScoreText)로 읽게 함 */
  var id='__bsx'+(++X.n)+'.musicxml';X.fake['audio/scores/'+id]=txt;
  X.bridge=true;try{$('scoreBtn').click();}finally{X.bridge=false;}
  var chip=document.querySelector('#sheetChips [data-sc]');
  if(!chip){closeSheet();say('악보를 넘기지 못했어요');return Promise.resolve(false);}
  chip.setAttribute('data-sc',id);chip.click();closeSheet();
  return new Promise(function(res){var t0=Date.now();(function wait(){var d=($('scoreDesc')||{}).textContent||'';
    if(d!=='악보를 읽는 중…'){delete X.fake['audio/scores/'+id];res(/마디/.test(d));return;}
    if(Date.now()-t0>4000){res(false);return;}setTimeout(wait,30);})();});}
(function(){var _f=window.fetch;window.fetch=function(u){if(typeof u==='string'&&X.fake[u]!=null)return Promise.resolve(new Response(X.fake[u],{status:200,headers:{'content-type':'application/xml'}}));return _f.apply(this,arguments);};})();

/* ---------- PDF·사진 → Claude → 곡 JSON → 점검 → MusicXML ----------
   시험(검증/악보읽기/결과.md): MarkItDown은 글자(제목·가사)만, 스캔·사진은 빈 글 → 음은 0개. 공개 OMR(oemer)은 모델 파일을 GitHub에서 따로 받아야 해 앱(정적 사이트)엔 못 넣음.
   그래서 '모델이 그림을 직접 읽기'를 촘촘히: ① 틀(쪽·줄·마디 수·보표·음자리표·조표·박자) 먼저 ② 마디 번호를 붙여 마디마다 ③ 3쪽 넘으면 쪽마다 따로 요청(문서는 캐시)
   ④ 박 합·빠진 마디·마디 수 검사 ⑤ 틀린 마디만 다시 읽기 ⑥ 원본과 견줘 손으로 고치기. */
var PROMPT=['이 파일은 성악/합창 악보입니다(여러 쪽이면 순서대로 이어진 한 곡). 피아노 반주로 연습할 수 있게 악보 전체를 음 하나하나 데이터로 옮겨 주세요.',
'',
'1단계 — 먼저 악보 틀을 확인해 check에 적기:',
'- 쪽 수, 줄(시스템) 수, 전체 마디 수(마디 번호가 인쇄돼 있으면 그것을 기준으로).',
'- 보표 목록과 음자리표: 예 "Voice: 높은음자리표", "Piano RH: 높은음자리표(중간에 낮은음자리표로 바뀜)", "Piano LH: 낮은음자리표". 테너가 높은음자리표 밑에 8이면 표시.',
'- 조표(샵/플랫 수), 박자표, 빠르기(♩=숫자 또는 빠르기 말), 못갖춘마디 여부.',
'',
'2단계 — 마디마다, 보표마다 음을 옮기기:',
'- 모든 마디를 빠짐없이 순서대로. 각 마디에 번호 n(1부터, 못갖춘마디가 있으면 그것이 1). 쪽·줄이 바뀌어도 번호는 이어서. 도돌이표는 펼치지 말고 적힌 순서대로.',
'- 파트: 노래 파트(소프라노·알토·테너·베이스·독창)와 피아노 오른손("Piano RH")·왼손("Piano LH")을 따로. 피아노는 piano:true. 한 보표에 두 성부(S·A 등)가 있으면 기둥 위=윗성부, 아래=아랫성부로 나눠 각각 파트로.',
'- 음 p: 실제 울리는 음이름+옥타브(가온 다=C4). 그 마디의 음자리표(중간에 바뀌면 바뀐 뒤 것)로 읽고, 조표·임시표(같은 마디 안에서 이어짐)·제자리표를 반영해 #/b를 붙임(예 "F#4","Bb3"). 테너 높은음자리표+8은 한 옥타브 아래로.',
'- 화음은 p에 배열(["C4","E4","G4"]). 한 보표에 리듬이 다른 두 목소리(기둥 방향이 다른 음)가 있으면 아랫목소리를 따로 파트 "Piano RH 2"/"Piano LH 2"(piano:true, 노래면 "Alto" 등)로 — 그 파트도 마디마다 박 합을 채우고 빈 곳은 쉼표. 왼손이 치는 음이 위 보표에 적혀 있어도 왼손 파트에. 쉼표는 {"r":true,"d":박}.',
'- 박 d: 4분음표=1(2분=2, 8분=0.5, 16분=0.25, 점4분=1.5, 점2분=3, 온음표=4, 셋잇단 8분=0.3333). 꾸밈음(작은 음표)은 빼기.',
'- 한 마디의 d 합 = 박자표(4/4·C=4, ¢·2/2=4, 3/4=3, 6/8=3). 못갖춘마디·끝 마디만 짧아도 됨. 박자가 바뀌면 그 마디에 "time":[박수,박단위].',
'- 붙임줄로 다음 음과 이어지면 "t":true. 가사는 1절만, 음절 하나씩 "l". 이어 부르는 음(멜리스마)은 l 생략.',
'- 음높이는 오선 위치를 줄·칸 단위로 세어 정하기(덧줄 수 확인). 다 적은 뒤 마디마다 박 합을 스스로 세어 보고, 안 맞거나 잘 안 보인 마디 번호는 unsure에.',
'',
'JSON 하나만 답하세요(설명·코드블록 없이):',
'{"title":"제목 또는 null","bpm":숫자,"time":[박수,박단위],"fifths":정수,"pickup":true/false,',
' "check":{"pages":숫자,"systems":숫자,"measures":숫자,"staves":["Voice: 높은음자리표","..."]},',
' "unsure":[마디번호],',
' "parts":[{"name":"Voice","piano":false,"measures":[{"n":1,"notes":[{"p":"D5","d":1,"l":"Du"},{"r":true,"d":1}]}]}]}'].join('\n');

/* 정밀 읽기: 같은 파일을 코드 실행 칸에도 올려, 모델이 Python으로 오선·음표 머리 위치를 재게 함.
   시험: 같은 그림을 눈으로만 읽으면 피아노 화음이 많은 곡의 음 재현 57~64%, 확대·픽셀 측정을 쓰면 99.7~100%(검증/악보읽기/결과.md). */
var PRECISE='\n\n정밀 읽기: 같은 악보 파일이 코드 실행 작업 폴더에도 올라가 있어요(못 찾으면 find / -name "*.pdf" -o -name "*.png" -o -name "*.jpg" 2>/dev/null | head). '+
 'Python으로 열어(PDF면 쪽마다 300dpi 그림으로 바꿈: pdftoppm·fitz 등 있는 것) ① 가로 투영으로 오선 다섯 줄의 y 좌표와 줄 간격을 찾고 ② 세로 마디선으로 마디를 나누고 ③ 채워진/빈 음표 머리의 중심 y를 오선 기준 줄·칸 단계로 바꿔 음이름을 정하세요. '+
 '그림으로 본 판단과 측정이 다르면 측정을 다시 확인하세요. 측정 출력은 짧게(마디별 요약). 마지막 답은 위 JSON 하나만.';
function preciseOn(){try{return localStorage.getItem('bc3_omr_precise')!=='0';}catch(e){return true;}}
/* 파일 API에 올림(정밀 읽기용). 실패하면 null → 보통 읽기 */
function uploadFile(f,key,ac){var fd=new FormData();fd.append('file',f,f.name||'score');
  return fetch('https://api.anthropic.com/v1/files',{method:'POST',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:fd,signal:ac&&ac.signal?ac.signal:undefined})
    .then(function(r){return r.ok?r.json().then(function(j){return j&&j.id||null;}):null;},function(e){if(e&&e.name==='AbortError')throw e;return null;});}
function dropFiles(ids,key){(ids||[]).forEach(function(id){if(!id)return;fetch('https://api.anthropic.com/v1/files/'+encodeURIComponent(id),{method:'DELETE',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}}).catch(function(){});});}
function fileB64(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1]||'');};r.onerror=function(){rej(new Error('파일을 못 읽었어요'));};r.readAsDataURL(f);});}
/* 사진이 크면(약 3.7MB 넘음) 긴 변 2600px JPEG로 줄여 보냄(API 사진 한도 5MB) */
function imgB64(f){if(f.size<=3.7e6)return fileB64(f).then(function(d){return{d:d,t:/png/i.test(f.type)||/\.png$/i.test(f.name)?'image/png':'image/jpeg'};});
  return new Promise(function(res,rej){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var s=Math.min(1,2600/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);
    var g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);res({d:cv.toDataURL('image/jpeg',0.9).split(',')[1],t:'image/jpeg'});};
    im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('사진을 못 열었어요'));};im.src=u;});}
/* PDF 쪽 수(라이브러리 없이 대강): /Type /Page 개수. 압축돼 못 세면 0 → 한 번에 보냄 */
function pdfPages(b64){try{var s=atob(b64),m=s.match(/\/Type\s*\/Page(?![a-zA-Z])/g);return m?m.length:0;}catch(e){return 0;}}

/* 보낼 묶음(unit): 3쪽 이상 PDF·사진 3장 이상이면 쪽마다 따로(앞 쪽의 마지막 마디 번호를 이어 받음) */
function makeUnits(blocks,kinds){var units=[],i;
  var imgs=blocks.filter(function(b,k){return kinds[k]==='img';}),pdfs=blocks.filter(function(b,k){return kinds[k]==='pdf';});
  pdfs.forEach(function(b){var n=pdfPages(b.source.data);
    if(n>=3){b.cache_control={type:'ephemeral'};for(i=1;i<=n;i++)units.push({blocks:[b],page:i,total:n});}else units.push({blocks:[b]});});
  if(imgs.length>=3)imgs.forEach(function(b,k){units.push({blocks:[b],page:k+1,total:imgs.length,img:true});});
  else if(imgs.length)units.push({blocks:imgs});
  return units;}
function unitText(u,lastN,names){if(!u.page)return PROMPT;
  return PROMPT+'\n\n이번 요청: '+(u.img?'이 사진 한 장(전체 '+u.total+'장 중 '+u.page+'번째)':'PDF의 '+u.page+'쪽만(전체 '+u.total+'쪽)')+' 옮기세요. 이 쪽 첫 마디 번호 n은 '+(lastN+1)+'부터(앞 쪽에서 이어지는 마디를 다시 적지 말 것). check는 이 쪽 것만.'+
    (names.length?' 파트 이름은 앞 쪽과 같게: '+names.join(', ')+'.':'');}

function readWithClaude(fs,key){closeSheet();if(X.abort){try{X.abort.abort();}catch(e){}}
  var ac=typeof AbortController!=='undefined'?new AbortController():{signal:undefined,abort:function(){this.dead=true;}};X.abort=ac;
  var mine=function(){return X.abort===ac&&!(ac.signal&&ac.signal.aborted)&&!ac.dead;};
  openSheet('악보를 읽는 중','Claude가 악보를 마디마다 옮겨 적고 있어요. 쪽이 많으면 몇 분 걸려요.','<div class="bsx"><p class="bsx-stat" id="bsxProg">파일을 보내는 중…</p></div>','그만두기',function(){ac.abort();say('읽기를 그만뒀어요');});
  var prog=function(t){if(!mine())return;var p=$('bsxProg');if(p)p.textContent=t;say(t);};
  var kinds=fs.map(kindOf),got=[],dropped=false,drop=function(){if(!dropped){dropped=true;dropFiles(got,key);}};
  Promise.all(fs.map(function(f,k){return kinds[k]==='pdf'?fileB64(f).then(function(d){return{type:'document',source:{type:'base64',media_type:'application/pdf',data:d}};}):imgB64(f).then(function(o){return{type:'image',source:{type:'base64',media_type:o.t,data:o.d}};});}))
  .then(function(blocks){var tot=blocks.reduce(function(a,c){return a+c.source.data.length;},0);if(tot>30e6)throw new Error('파일이 너무 커요(32MB 한도). 쪽을 나눠 넣어 주세요.');
    X.plainFb=false;var up=preciseOn()?(prog('정밀 읽기 준비 중…'),Promise.all(fs.map(function(f){return uploadFile(f,key,ac).then(function(id){if(id)got.push(id);return id;});}))):Promise.resolve([]);
    return up.then(function(ids){X.fids=ids;ids.forEach(function(id,k){if(id)Object.defineProperty(blocks[k],'_fid',{value:id,enumerable:false});});
      var units=makeUnits(blocks,kinds);return runUnits(units,key,ac,prog,mine).then(function(raw){drop();return{raw:raw,units:units,precise:ids.some(Boolean)&&!X.plainFb};},function(e){drop();throw e;});});})
  .then(function(r){if(!mine())return;X.abort=null;var ck=checkSong(r.raw),xml=toXML(ck.o);
    closeSheet();confirmScore({xml:xml,name:(ck.o.title||'읽은 악보')+'.musicxml',label:ck.o.title||'읽은 악보',src:'ai',check:ck,raw:r.raw,units:r.units,files:fs,precise:r.precise,wantPrecise:preciseOn()});})
  .catch(function(e){drop();if(!mine()||(e&&e.name==='AbortError'))return;X.abort=null;closeSheet();var m=koNet(e);say('실패: '+m);openSheet('악보를 읽지 못했어요',m,'','다시 고르기',openPicker);});}
/* 묶음을 차례로 보내 하나로 합침 */
function runUnits(units,key,ac,prog,mine){var merged=null,i=0;
  function next(){if(i>=units.length)return Promise.resolve(merged);var u=units[i++],lastN=merged?maxN(merged):0,names=merged?merged.parts.map(function(p){return p.name;}):[];
    var head=units.length>1?(i+'/'+units.length+(u.img?'장':'쪽')+' '):'';prog(head+'Claude가 악보를 읽는 중…');
    return callClaude(u.blocks.concat([{type:'text',text:unitText(u,lastN,names)}]),key,ac,function(n){prog(head+'옮겨 적는 중… '+Math.round(n/1000)+'천 자');})
      .then(function(txt){if(!mine())throw{name:'AbortError'};var o=parseReply(txt);merged=merged?mergeSong(merged,o,lastN):o;return next();});}
  return next();}
function maxN(o){var m=0;o.parts.forEach(function(p){normMeasures(p.measures).forEach(function(x){m=Math.max(m,x.n);});});return m;}
function pkey(p){var s=String(p.name||'').toLowerCase().replace(/\s+/g,''),v=/2$/.test(s)?'2':'';if(/rh|right|오른|treble/.test(s)&&p.piano!==false)return'rh'+v;if(/lh|left|왼|bass/.test(s)&&(p.piano||/piano|피아노/.test(s)))return'lh'+v;return s;}
function mergeSong(a,b,lastN){var bt=a.check||{},bc=b.check||{};a.check={pages:(bt.pages||0)+(bc.pages||0),systems:(bt.systems||0)+(bc.systems||0),measures:(bt.measures||0)+(bc.measures||0),staves:bt.staves||bc.staves};
  var f=1e9;(b.parts||[]).forEach(function(p){normMeasures(p.measures).forEach(function(m){f=Math.min(f,m.n);});});var sh=f<=lastN?lastN+1-f:0;/* bc-70: 마디 번호를 민 만큼 '읽기 어려웠던 마디'도 밂 */
  a.unsure=(a.unsure||[]).concat((b.unsure||[]).map(function(n){return +n+sh;}));
  (b.parts||[]).forEach(function(p){var k=pkey(p),q=null;a.parts.forEach(function(x){if(!q&&pkey(x)===k)q=x;});
    var ms=normMeasures(p.measures),first=ms.length?ms[0].n:1,shift=first<=lastN?lastN+1-first:0;/* 번호를 처음부터 다시 셌으면 이어 붙임 */
    ms.forEach(function(m){m.n+=shift;});
    if(q){q.measures=normMeasures(q.measures).concat(ms);}else{a.parts.push({name:p.name,piano:p.piano,measures:ms});}});
  return a;}

/* 틀린 마디만 다시 읽기: 같은 파일 + 지금 읽은 그 마디들 → 그 마디들만 다시 */
function reRead(o){var list=badList(o.check).slice(0,40),key=o.key||getKey();if(!list.length||!key)return;
  if(X.abort){try{X.abort.abort();}catch(e){}}
  var ac=typeof AbortController!=='undefined'?new AbortController():{abort:function(){this.dead=true;}};X.abort=ac;X.reO=o;
  var mine=function(){return X.abort===ac&&!(ac.signal&&ac.signal.aborted)&&!ac.dead;};
  var cur=o.raw.parts.map(function(p,pi){return{name:p.name,piano:!!p.piano,measures:list.map(function(n){var m=rawMeas(o,pi,n);return{n:n,notes:m?m.notes:[]};})};});
  var blocks=[];o.units.forEach(function(u){u.blocks.forEach(function(b){if(blocks.indexOf(b)<0)blocks.push(b);});});blocks=blocks.map(function(b){var c=plainBlock(b);delete c.cache_control;return c;});/* 올린 파일은 이미 지움 → 보통 읽기 */
  var txt=PROMPT+'\n\n이번 요청은 다시 읽기예요. 앞서 읽은 결과에서 아래 마디가 박 합이 안 맞거나 빠졌거나 자신 없던 곳이에요: '+list.join(', ')+'.\n'+
    '원본에서 이 마디들만 다시 정확히 읽어(음자리표·조표·임시표·덧줄을 세어서) 같은 형식으로 답하세요. 파트 이름은 그대로: '+o.raw.parts.map(function(p){return p.name;}).join(', ')+'. 다른 마디는 적지 마세요.\n지금 읽은 내용: '+JSON.stringify({parts:cur});
  openSheet('틀린 마디 다시 읽는 중',list.length+'마디를 다시 읽어요.','<div class="bsx"><p class="bsx-stat" id="bsxProg">보내는 중…</p></div>','그만두기',function(){ac.abort();confirmScore(o);});
  callClaude(blocks.concat([{type:'text',text:txt}]),key,ac,function(n){if(mine()&&$('bsxProg'))$('bsxProg').textContent='옮겨 적는 중… '+Math.round(n/1000)+'천 자';})
    .then(function(t){if(!mine())return;X.abort=null;var r=parseReply(t),fixed=0;
      (r.parts||[]).forEach(function(p){var k=pkey(p),pi=-1;o.raw.parts.forEach(function(x,i){if(pi<0&&pkey(x)===k)pi=i;});if(pi<0)return;
        normMeasures(p.measures).forEach(function(m){if(list.indexOf(m.n)>=0){setRawMeas(o,pi,m.n,m.notes);fixed++;}});});
      o.raw.unsure=(r.unsure||[]).slice();var ck=checkSong(o.raw);o.check=ck;o.xml=toXML(ck.o);closeSheet();confirmScore(o);
      var e=$('bsxEd');if(e)e.innerHTML='<p class="bsx-stat ok">'+fixed+'곳을 다시 읽어 바꿨어요. 남은 표시: '+badList(ck).length+'곳</p>';})
    .catch(function(e){if(!mine()||(e&&e.name==='AbortError'))return;X.abort=null;closeSheet();confirmScore(o);var b=$('bsxEd');if(b)b.innerHTML='<p class="bsx-stat bad">다시 읽기 실패: '+esc(e.message)+'</p>';});}
/* 진행 창 바깥을 눌러 닫아도 요청을 멈춤(요금 두 번 방지) */
(function(){var d=$('sheetDim');if(d)d.addEventListener('click',function(){stopPreview();/* bc-70: 바깥을 눌러 닫아도 미리 듣기를 멈춤 */var t=($('sheetTitle')||{}).textContent||'';if(X.abort&&/읽는 중/.test(t)){try{X.abort.abort();}catch(e){}X.abort=null;say('읽기를 그만뒀어요');if(/^틀린/.test(t)&&X.reO){var ro=X.reO;setTimeout(function(){confirmScore(ro);},60);}}});})();

/* 스트리밍으로 받기(긴 악보도 시간 초과 없이). 거절되면 server-side fallback("default")으로 다른 모델이 이어받게 함 — 그 옵션을 못 받는 경우엔 빼고 한 번 더 */
function plainBlock(b){var c={};for(var k in b)c[k]=b[k];return c;}/* _fid(열거 안 됨) 없는 사본 */
/* 오류 글을 한국어로 */
function koErr(st,m){if(st===401)return'API 키가 맞지 않아요. 키를 다시 넣어 주세요.';if(st===403)return'이 API 키로는 이 기능을 쓸 수 없어요. 키 권한을 확인해 주세요.';
  if(st===429)return'요청이 많아요. 잠시 뒤 다시 해 주세요.';if(st===413)return'파일이 너무 커요. 쪽을 나눠 넣어 주세요.';
  if(st===400&&/credit|balance|billing/i.test(m))return'API 크레딧이 부족해요. Claude 콘솔에서 충전한 뒤 다시 해 주세요.';
  if(st===529||st===503)return'Claude가 지금 너무 바빠요. 몇 분 뒤 다시 해 주세요.';if(st>=500)return'Claude 서버에 문제가 생겼어요. 잠시 뒤 다시 해 주세요.';
  if(st===400)return'요청을 받지 못했어요. 다른 파일로 다시 해 주세요.';return'오류가 났어요('+st+'). 다시 해 주세요.';}
function koNet(e){var m=e&&e.message||'';if(/Failed to fetch|NetworkError|Load failed|network/i.test(m))return'인터넷 연결을 확인하고 다시 해 주세요.';return m||'알 수 없는 오류가 났어요.';}
function callClaude(content,key,ac,onProg,noFb){var fids=[],api=[],tries=0;
  content.forEach(function(b){api.push(b);if(b._fid&&fids.indexOf(b._fid)<0){fids.push(b._fid);api.push({type:'container_upload',file_id:b._fid});}});
  if(fids.length)api[api.length-1]={type:'text',text:api[api.length-1].text+PRECISE};
  var msgs=[{role:'user',content:api}],container=null,turns=0,allTxt='';
  function once(){var body={model:MODEL,max_tokens:64000,stream:true,thinking:{type:'adaptive'},output_config:{effort:'high'},messages:msgs};
    if(fids.length)body.tools=[{type:'code_execution_20260521',name:'code_execution'}];if(container)body.container=container;
    var h={'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'};
    if(!noFb){body.fallbacks='default';h['anthropic-beta']='server-side-fallback-2026-07-01';}
    return fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:h,body:JSON.stringify(body),signal:ac&&ac.signal?ac.signal:undefined}).then(function(r){
      if(!r.ok)return r.text().then(function(t){var j={};try{j=JSON.parse(t);}catch(e){}var m=(j.error&&j.error.message)||('오류 '+r.status);
        if(!noFb&&r.status===400&&/fallback|beta/i.test(m)){noFb=true;return once();}
        if(fids.length&&r.status===400&&/code|container|tool|file/i.test(m)){X.plainFb=true;return callClaude(content.map(plainBlock),key,ac,onProg,noFb);}/* 정밀 읽기를 못 받으면 보통 읽기로 */
        if((r.status===429||r.status>=500)&&tries++<2){var ra=+(r.headers.get('retry-after')||0),w=Math.min(60,ra>0?ra:(tries*8))*1000;onProg(allTxt.length);
          return new Promise(function(res){setTimeout(res,w);}).then(function(){if(ac&&((ac.signal&&ac.signal.aborted)||ac.dead))throw{name:'AbortError'};return once();});}
        throw new Error(koErr(r.status,m));});
      return readSSE(r,function(n){onProg(allTxt.length+n);}).then(function(o){if(o.container)container=o.container;
        /* 코드 실행이 길어지면 pause_turn: 받은 그대로 돌려보내 이어 받음(사용자 글 추가 없이) */
        if(o.stop==='pause_turn'){if(turns++>=8)throw new Error('읽기가 너무 길어요. 쪽을 나눠 넣어 주세요.');msgs.push({role:'assistant',content:o.blocks});allTxt+=o.text;return once();}
        if(o.stop==='refusal')throw new Error('Claude가 이 파일 읽기를 거절했어요. 악보만 담긴 파일로 다시 해 주세요.');
        if(o.stop==='max_tokens')throw new Error('악보가 너무 길어 끝까지 못 옮겼어요. 쪽을 나눠 넣어 주세요.');
        return o.last||o.text||allTxt;});});}
  return once();}
/* SSE 읽기: 글은 모으고, pause_turn에 돌려보낼 수 있게 받은 블록을 그대로 복원 */
function readSSE(r,onProg){var rd=r.body.getReader(),dec=new TextDecoder(),buf='',txt='',stop=null,err=null,blocks=[],js={},container=null;
  return new Promise(function(res,rej){(function pump(){rd.read().then(function(s){if(s.done){fin();return;}buf+=dec.decode(s.value,{stream:true});var parts=buf.split('\n\n');buf=parts.pop();
      parts.forEach(function(ev){ev.split('\n').forEach(function(line){if(line.indexOf('data:')!==0)return;var j;try{j=JSON.parse(line.slice(5).trim());}catch(e){return;}
        if(j.type==='message_start'&&j.message&&j.message.container)container=j.message.container.id||null;
        else if(j.type==='content_block_start'){blocks[j.index]=JSON.parse(JSON.stringify(j.content_block||{}));}
        else if(j.type==='content_block_delta'&&j.delta){var b=blocks[j.index]||(blocks[j.index]={type:'text',text:''}),d=j.delta;
          if(d.type==='text_delta'){b.text=(b.text||'')+d.text;txt+=d.text;onProg(txt.length);}
          else if(d.type==='input_json_delta'){js[j.index]=(js[j.index]||'')+(d.partial_json||'');}
          else if(d.type==='thinking_delta'){b.thinking=(b.thinking||'')+d.thinking;}
          else if(d.type==='signature_delta'){b.signature=d.signature;}
          else if(d.type==='citations_delta'){(b.citations=b.citations||[]).push(d.citation);}}
        else if(j.type==='content_block_stop'&&js[j.index]!=null){try{blocks[j.index].input=JSON.parse(js[j.index]||'{}');}catch(e){}delete js[j.index];}
        else if(j.type==='message_delta'){if(j.delta&&j.delta.stop_reason)stop=j.delta.stop_reason;if(j.delta&&j.delta.container)container=j.delta.container.id||container;}
        else if(j.type==='error')err=(j.error&&j.error.message)||'API 오류';});});pump();},rej);})();
    function fin(){if(err)return rej(new Error(err));blocks=blocks.filter(Boolean);
      /* 서버 쪽 fallback이 중간에 일어났으면, 그 앞의 생각·도구 호출 블록은 빼고 돌려보냄(문서 규칙) */
      var fb=-1;blocks.forEach(function(b,i){if(b.type==='fallback')fb=i;});
      if(fb>0){var keep=blocks.slice(0,fb).filter(function(b){return !/thinking$|tool_use$|tool_result$/.test(b.type||'');});blocks=keep.concat(blocks.slice(fb));}
      /* 마지막 답: 마지막 도구 결과 뒤의 글 */
      var li=-1;blocks.forEach(function(b,i){if(/tool_result$|tool_use$|^fallback$/.test(b.type||''))li=i;});
      var last=blocks.slice(li+1).filter(function(b){return b.type==='text';}).map(function(b){return b.text;}).join('');
      res({text:txt,last:last,stop:stop,blocks:blocks,container:container});}});}
function parseReply(txt){var s=String(txt||'').replace(/```(?:json)?/g,''),a=s.indexOf('{'),b=s.lastIndexOf('}');
  if(a<0||b<a)throw new Error('악보를 알아보지 못했어요. 더 선명한 파일로 다시 해 주세요.');
  var o;try{o=JSON.parse(s.slice(a,b+1));}catch(e){throw new Error('읽은 결과가 깨졌어요. 다시 해 주세요.');}
  if(!o||!Array.isArray(o.parts)||!o.parts.length)throw new Error('악보에서 파트를 찾지 못했어요.');return o;}

/* 점검: 음이름·박 값, 마디 번호(빠짐·겹침), 마디 박 합(박자표, 중간 박자 바뀜 포함), 파트 마디 수, 모델이 센 마디 수.
   짧은 마디는 쉼표로 채우고 긴 마디는 잘라 박이 밀리지 않게 하고, 고친 마디를 표시 */
var PRE=/^([A-Ga-g])(##|#|x|bb|b|♯|♭)?(-?\d)$/;
function pitchOf(p){var m=PRE.exec(String(p||'').trim());if(!m)return null;var a={'#':1,'♯':1,'##':2,x:2,b:-1,'♭':-1,bb:-2}[m[2]||'']||0;return{step:m[1].toUpperCase(),alter:a,oct:+m[3]};}
/* 마디 목록을 {n,notes,time}로 고르게(옛 형식: 마디 = 음 배열) */
function normMeasures(ms){var out=[],last=0;(Array.isArray(ms)?ms:[]).forEach(function(m){var o=Array.isArray(m)?{notes:m}:(m&&typeof m==='object'?m:{notes:[]});
  var n=parseInt(o.n);if(!(n>0))n=last+1;last=n;out.push({n:n,notes:Array.isArray(o.notes)?o.notes:[],time:o.time});});return out;}
function tsig(t,b0,t0){var b=Math.max(1,Math.min(16,parseInt(t&&t[0])||b0)),u=[1,2,4,8,16].indexOf(parseInt(t&&t[1]))>=0?parseInt(t[1]):t0;return[b,u];}
function checkSong(o){var g=tsig(Array.isArray(o.time)?o.time:null,4,4),bad=[],warn=[],seen={};
  var src=o.parts.map(function(p,pi){var name=String(p&&p.name||('파트 '+(pi+1))).slice(0,40),piano=!!(p&&p.piano)||/piano|klavier|피아노|반주|\bRH\b|\bLH\b/i.test(name);
    if(piano&&!/piano/i.test(name))name='Piano '+name;return{name:name,piano:piano,ms:normMeasures(p&&p.measures)};});
  var N=0,times={};src.forEach(function(p){p.ms.forEach(function(m){N=Math.max(N,m.n);if(m.time&&!times[m.n])times[m.n]=tsig(m.time,g[0],g[1]);});});
  if(N>2000)throw new Error('마디 번호가 이상해요. 다시 읽어 주세요.');
  var tAt=[],cur=g;for(var n=1;n<=N;n++){if(times[n])cur=times[n];tAt[n]=cur;}
  var wantAt=function(n){var t=tAt[n]||g;return t[0]*4/t[1];};
  var parts=[];
  src.forEach(function(p){var by={};p.ms.forEach(function(m){if(by[m.n]){if(!seen[p.name+m.n]){bad.push({part:p.name,meas:m.n,why:'겹침'});seen[p.name+m.n]=1;}return;}by[m.n]=m;});
    var out=[];
    for(var n=1;n<=N;n++){var want=wantAt(n),m=by[n];
      if(!m){out.push([{r:true,d:want}]);bad.push({part:p.name,meas:n,why:'빠짐'});continue;}
      var ok=[],sum=0,fixed=false;
      m.notes.forEach(function(x){if(!x||typeof x!=='object'){fixed=true;return;}var d=+x.d;if(!(d>0&&d<=16)){fixed=true;return;}
        if(x.r){ok.push({r:true,d:d});sum+=d;return;}
        var ps=(Array.isArray(x.p)?x.p:[x.p]).map(pitchOf).filter(Boolean);
        if(!ps.length){ok.push({r:true,d:d});sum+=d;fixed=true;return;}
        ok.push({ps:ps,d:d,l:x.l?String(x.l).slice(0,24):'',t:!!x.t});sum+=d;});
      if(sum>want+0.02){var acc=0,cut=[];ok.forEach(function(x){if(acc>=want-0.001)return;var d=Math.min(x.d,want-acc),c={};for(var k in x)c[k]=x[k];c.d=d;if(d<x.d)c.t=false;cut.push(c);acc+=d;});ok=cut;fixed=true;}
      else if(sum<want-0.02&&!(n===1&&(o.pickup||sum>0))&&n!==N){ok.push({r:true,d:want-sum});fixed=true;}
      if(fixed)bad.push({part:p.name,meas:n,why:'박'});out.push(ok);}
    parts.push({name:p.name,piano:p.piano,measures:out});});
  /* 첫 마디(못갖춘마디) 길이를 파트끼리 맞춤 */
  var p0=parts.map(function(p){return p.measures[0]?p.measures[0].reduce(function(a,x){return a+x.d;},0):0;}),pk=Math.max.apply(null,p0.concat([0]));
  parts.forEach(function(p,i){if(p.measures[0]&&p0[i]<pk-0.02)p.measures[0].unshift({r:true,d:pk-p0[i]});});
  parts=parts.filter(function(p){return p.measures.some(function(m){return m.some(function(x){return!x.r;});});});
  if(!parts.length)throw new Error('악보에서 음을 찾지 못했어요.');
  var ckm=o.check&&parseInt(o.check.measures);if(ckm>0&&Math.abs(ckm-N)>=1)warn.push('Claude가 센 마디 수('+ckm+')와 옮긴 마디 수('+N+')가 달라요. 빠진 줄이 있을 수 있어요.');
  var unc=(Array.isArray(o.unsure)?o.unsure:[]).map(function(v){return parseInt(v);}).filter(function(v){return v>0&&v<=N;});
  var bpm=+o.bpm;if(!(bpm>=20&&bpm<=240))bpm=80;
  var tch={};for(var k=2;k<=N;k++)if(tAt[k]&&tAt[k-1]&&(tAt[k][0]!==tAt[k-1][0]||tAt[k][1]!==tAt[k-1][1]))tch[k]=tAt[k];
  return{o:{title:o.title?String(o.title).slice(0,80):null,bpm:bpm,beats:(tAt[1]||g)[0],bt:(tAt[1]||g)[1],tch:tch,N:N,wantAt:wantAt,fifths:Math.max(-7,Math.min(7,parseInt(o.fifths)||0)),parts:parts},bad:bad,unc:unc,warn:warn};}

function toXML(s){var DIV=48,x=[];x.push('<?xml version="1.0" encoding="UTF-8"?>','<score-partwise version="3.1">','<work><work-title>'+esc(s.title||'읽은 악보')+'</work-title></work>','<part-list>');
  s.parts.forEach(function(p,i){x.push('<score-part id="P'+(i+1)+'"><part-name>'+esc(p.name)+'</part-name></score-part>');});x.push('</part-list>');
  s.parts.forEach(function(p,i){x.push('<part id="P'+(i+1)+'">');var tie=false;
    p.measures.forEach(function(me,mi){x.push('<measure number="'+(mi+1)+'">');
      if(mi===0){x.push('<attributes><divisions>'+DIV+'</divisions><key><fifths>'+s.fifths+'</fifths></key><time><beats>'+s.beats+'</beats><beat-type>'+s.bt+'</beat-type></time></attributes>');
        if(i===0)x.push('<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>'+Math.round(s.bpm)+'</per-minute></metronome></direction-type><sound tempo="'+Math.round(s.bpm)+'"/></direction>');}
      else if(s.tch&&s.tch[mi+1])x.push('<attributes><time><beats>'+s.tch[mi+1][0]+'</beats><beat-type>'+s.tch[mi+1][1]+'</beat-type></time></attributes>');
      me.forEach(function(n){var du=Math.max(1,Math.round(n.d*DIV));
        if(n.r){x.push('<note><rest/><duration>'+du+'</duration><voice>1</voice></note>');tie=false;return;}
        n.ps.forEach(function(pt,k){x.push('<note>'+(k?'<chord/>':'')+'<pitch><step>'+pt.step+'</step>'+(pt.alter?'<alter>'+pt.alter+'</alter>':'')+'<octave>'+pt.oct+'</octave></pitch><duration>'+du+'</duration>'+
          (tie?'<tie type="stop"/>':'')+(n.t?'<tie type="start"/>':'')+'<voice>1</voice>'+(k===0&&n.l?'<lyric number="1"><syllabic>single</syllabic><text>'+esc(n.l)+'</text></lyric>':'')+'</note>');});
        tie=n.t;});
      x.push('</measure>');});x.push('</part>');});
  x.push('</score-partwise>');return x.join('\n');}

/* 시험용 창구(가짜 응답으로 경로 시험) */
X.scan=scan;X.checkSong=checkSong;X.toXML=toXML;X.parseReply=parseReply;X.unzipScore=unzipScore;X.confirmScore=confirmScore;X.openPicker=openPicker;X.wireLoad=wireLoad;X.readSSE=readSSE;X.callClaude=callClaude;X.handleFiles=handleFiles;X.makeUnits=makeUnits;X.mergeSong=mergeSong;X.normMeasures=normMeasures;X.txtNotes=txtNotes;X.noteTxt=noteTxt;X.reRead=reRead;X.readWithClaude=readWithClaude;X.PROMPT=PROMPT;X.callClaude=callClaude;X.uploadFile=uploadFile;
})();
