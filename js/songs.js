/* 벨칸토 코치 — 곡 연습: 악보 레인, 음·구절 채점, 구절 반복, 악보 불러오기(MusicXML·MIDI), 오늘의 레슨 */
"use strict";
/* =========================================================
   곡 데이터 — 적는 법: 음이름옥타브:박:가사  ( , = 숨 쉬는 곳 · r:박 = 쉼표 · _ = 앞 음절을 이어 부름 )
   공개 저작물(베토벤·실러)과 이 앱이 직접 지은 연습곡만 넣었습니다.
   ========================================================= */
const SONG_SRC=[
  {id:'v-legato',title:'연습곡 1 · 계단 잇기',sub:'아 모음으로 한 줄처럼 잇기',bpm:72,meter:4,vowel:'a',
   txt:`C4:1:아 D4:1:_ E4:1:_ F4:1:_ | G4:2:_ F4:1:_ E4:1:_ | D4:1:_ E4:1:_ F4:1:_ G4:1:_ | E4:4:_ ,
        G4:1:아 A4:1:_ G4:1:_ F4:1:_ | E4:1:_ F4:1:_ E4:1:_ D4:1:_ | C4:1:_ D4:1:_ E4:1:_ D4:1:_ | C4:4:_ ,`},
  {id:'v-vowels',title:'연습곡 2 · 마 메 미 모 무',sub:'모음이 바뀌어도 같은 자리에서 울리기',bpm:76,meter:4,
   txt:`G4:2:Ma E4:2:me | C4:2:mi E4:2:mo | G4:4:mu ,
        A4:2:Ma F4:2:me | D4:2:mi F4:2:mo | G4:4:mu ,
        E4:1:Ma F4:1:me G4:1:mi A4:1:mo | G4:1:mu F4:1:mo E4:1:mi D4:1:me | C4:4:Ma ,`},
  {id:'v-arp',title:'연습곡 3 · 도미솔로 뛰어 오르기',sub:'높은 음으로 뛸 때 음을 위에서 잡기',bpm:84,meter:3,vowel:'a',
   txt:`C4:1:아 E4:1:_ G4:1:_ | C5:2:_ B4:1:_ | A4:1:_ G4:1:_ F4:1:_ | E4:3:_ ,
        D4:1:아 F4:1:_ A4:1:_ | C5:2:_ B4:1:_ | G4:1:_ A4:1:_ B4:1:_ | C5:3:_ ,`},
  {id:'v-messa',title:'연습곡 4 · 긴 음 키웠다 줄이기',sub:'한 음을 네 박씩: 여리게, 세게, 다시 여리게',bpm:60,meter:4,vowel:'a',
   txt:`C4:4:아 , E4:4:아 , G4:4:아 , E4:2:아 D4:2:_ | C4:4:_ ,`},
  {id:'v-tenor',title:'테너 연습곡 · 소리가 바뀌는 구간 위로',sub:'테너용 · 적힌 높이 그대로 · 가장 높은 음은 "오"로 둥글게',bpm:66,meter:4,tenorAbs:true,
   txt:`C4:1:아 E4:1:_ G4:2:_ | F4:1:_ E4:1:_ D4:2:_ | E4:1:_ F4:1:_ G4:1:_ A4:1:오 | G4:4:_ ,
        {덮기} D4:1:아 F4:1:_ A4:2:오 | G4:1:_ F4:1:_ E4:2:아 | F4:1:_ G4:1:_ A4:2:오 | G4:2:_ F4:2:아 ,
        E4:1:아 D4:1:_ C4:1:_ E4:1:_ | D4:2:_ B3:2:_ | C4:4:_ ,`},
  /* 12주차 곡: 우리말 가사가 기본. 원어(독일어)는 바로 아래 'freude-de'로 고를 수 있다. 우리말 가사는 이 앱이 붙였다 */
  {id:'freude',title:'환희의 송가 (우리말 가사)',sub:'베토벤 교향곡 9번의 가락 · 가사는 이 앱이 붙였어요',bpm:100,meter:4,
   txt:`E4:1:밝 E4:1:은 F4:1:해 G4:1:가 | G4:1:떠 F4:1:오 E4:1:르 D4:1:면 | C4:1:온 C4:1:세 D4:1:상 E4:1:이 | E4:1.5:노 D4:.5:래 D4:2:해 ,
        E4:1:높 E4:1:은 F4:1:산 G4:1:과 | G4:1:넓 F4:1:은 E4:1:바 D4:1:다 | C4:1:모 C4:1:두 D4:1:함 E4:1:께 | D4:1.5:노 C4:.5:래 C4:2:해 ,
        {f} E4:1:기 E4:1:쁜 F4:1:마 G4:1:음 | G4:1:하 F4:1:나 E4:1:되 D4:1:어 | C4:1:높 C4:1:이 D4:1:높 E4:1:이 | D4:1.5:날 C4:.5:아 C4:2:라 ,`},
  {id:'freude-de',title:'환희의 송가 (독일어 가사)',sub:'베토벤 교향곡 9번 · 실러의 시 · 저작권이 끝난 곡',bpm:100,meter:4,
   txt:`E4:1:Freu- E4:1:de, F4:1:schö- G4:1:ner | G4:1:Göt- F4:1:ter- E4:1:fun- D4:1:ken, | C4:1:Toch- C4:1:ter D4:1:aus E4:1:E- | E4:1.5:ly- D4:.5:si- D4:2:um, ,
        E4:1:Wir E4:1:be- F4:1:tre- G4:1:ten | G4:1:feu- F4:1:er- E4:1:trun- D4:1:ken, | C4:1:Himm- C4:1:li- D4:1:sche, E4:1:dein | D4:1.5:Hei- C4:.5:lig- C4:2:tum! ,
        {p} {음 잇기} D4:1:Dei- D4:1:ne E4:1:Zau- C4:1:ber | D4:1:bin- E4:.5:den F4:.5:_ E4:1:wie- C4:1:der, | D4:1:was E4:.5:die F4:.5:_ E4:1:Mo- D4:1:de | C4:1:streng D4:1:ge- G3:2:teilt; ,
        {f} {vib+} E4:1:al- E4:1:le F4:1:Men- G4:1:schen | G4:1:wer- F4:1:den E4:1:Brü- D4:1:der, | C4:1:wo C4:1:dein D4:1:sanf- E4:1:ter | D4:1.5:Flü- C4:.5:gel C4:2:weilt. ,`}
];
/* 성가대 4파트 예제: 송영 (Doxology) — 곡조 OLD HUNDREDTH(루이 부르주아 1551), 가사 토머스 켄(1674). 공개 저작물.
   4성부 화성은 이 앱이 붙인 것. 테너는 실제 소리 높이. */
SONG_SRC.push((()=>{const LY=['Praise God from whom all bless- ings flow','Praise Him all crea- tures here be- low',"Praise Him a- bove ye heav'n- ly host",'Praise Fa- ther Son and Ho- ly Ghost'].map(s=>s.split(' ')),RH=[2,1,1,1,1,1,1,4];
  const V={S:['G4 G4 F#4 E4 D4 G4 A4 B4','B4 B4 B4 A4 G4 C5 B4 A4','G4 A4 B4 A4 G4 E4 F#4 G4','D5 B4 G4 A4 C5 B4 A4 G4'],
    A:['D4 E4 D4 B3 B3 E4 F#4 G4','G4 G4 G4 F#4 D4 E4 G4 F#4','D4 D4 G4 F#4 E4 C4 D4 D4','G4 G4 E4 E4 E4 D4 C4 B3'],
    T:['B3 C4 A3 G3 G3 C4 A3 G3','D4 E4 D4 D4 B3 C4 D4 D4','B3 A3 D4 D4 B3 A3 A3 B3','B3 D4 C4 C4 G3 G3 F#3 G3'],
    B:['G3 C3 D3 E3 G2 C3 D3 G2','G3 E3 B2 D3 G3 C3 G2 D3','G3 F#3 G3 D3 E3 A2 D3 G2','G3 G3 C3 A2 C3 D3 D3 G2']};
  const txt=['S','A','T','B'].map(p=>'['+p+'] '+V[p].map((ln,k)=>ln.split(' ').map((n,i)=>`${n}:${RH[i]}:${LY[k][i]}${i===2||i===6?' |':''}`).join(' ')+' ,').join('\n    ')).join('\n');
  return{id:'choir-dox',title:'만복의 근원 (송영) · 성가대 4파트',sub:'저작권이 끝난 곡 · 네 파트 화음은 앱이 붙였어요',bpm:80,meter:4,txt};})());

/* ---------- 해석 지시: 구절에 붙이는 표현 (성가대 곡·독창곡) ---------- */
const MARKS={
  'vib+':{s:'떨림 넉넉히',t:'떨림 살리기',chk:'vibUp',c:'감정을 실어 소리가 넉넉히 떨리게 해요. 목으로 떨지 말고 숨을 더 흘려서 저절로 흔들리게 두세요.'},
  'vib-':{s:'곧은 소리',t:'곧은 소리 (떨림 줄이기)',chk:'vibDown',c:'성가대에서 화음을 맞출 때 써요. 숨은 그대로 흘리면서 흔들림만 줄여요. 목을 굳히지는 마세요.'},
  'p':{s:'여리게',t:'여리게',chk:'soft',c:'작게 내도 숨 받침은 그대로 두세요. 숨을 줄이는 게 아니라 아끼는 거예요. 음은 위에서 짚어요.'},
  'f':{s:'세게',t:'세게',chk:'loud',c:'목으로 밀지 말고 입 안을 넓히고 숨을 더 써요. 크기보다 울림으로 키워요.'},
  'cresc':{s:'점점 크게',t:'점점 크게',chk:'cresc',c:'구절 끝으로 갈수록 숨을 더 써서 키워요. 처음부터 크게 시작하지 마세요.'},
  'dim':{s:'점점 작게',t:'점점 작게',chk:'dim',c:'줄여도 소리가 끝까지 살아 있게 해요. 숨을 놓지 말고 음은 위에서 짚어요.'},
  '세로':{s:'세로로',t:'입 안을 세로로',c:'입꼬리를 옆으로 당기지 말고 입 안을 위아래로 길게 열어요. 모음이 납작해지지 않게 해요.'},
  '덮기':{s:'둥글게 덮기',t:'둥글게 덮어서',c:'높은 음에서 모음을 좁혀 둥글게 내요. "아"를 "어"나 "오" 쪽으로 조금 옮겨요. 크기는 키우지 마세요.'},
  '음 잇기':{s:'음 잇기',t:'끊지 않고 잇기',chk:'legato',c:'음 사이를 끊지 말고 모음으로 한 줄처럼 이어요. 자음은 짧게 내요.'},
  '또렷한 발음':{s:'또렷한 발음',t:'가사 또렷이',c:'자음은 빠르고 분명하게, 모음은 길게 내요. 가사의 뜻이 들리게 해요.'},
  '숨':{s:'숨 깊게',t:'여기서 숨 깊게',c:'다음 구절이 길어요. 이 구절 끝에서 낮고 넓게 숨을 들이쉬세요.'}};
const MK_ALIAS={'vib':'vib+','vibrato':'vib+','비브라토':'vib+','비브+':'vib+','vib-':'vib-','straight':'vib-','senza vibrato':'vib-','직선음':'vib-','비브-':'vib-',
  'pp':'p','mp':'p','piano':'p','dolce':'p','여리게':'p','ff':'f','mf':'f','forte':'f','세게':'f','<':'cresc','crescendo':'cresc','점점세게':'cresc',
  '>':'dim','decresc':'dim','diminuendo':'dim','점점여리게':'dim','vertical':'세로','세로로':'세로','cover':'덮기','legato':'음 잇기','diction':'또렷한 발음','breath':'숨'};
function mkKey(w){w=String(w||'').trim().toLowerCase().replace(/\.$/,'');if(MARKS[w])return w;if(MK_ALIAS[w])return MK_ALIAS[w];const n=w.replace(/\s+/g,'');return MK_ALIAS[n]||(MARKS[n]?n:null);}
function userMarks(id){return (load('bc_marks',{})[id])||{};}
const SG={songs:[],cur:null,running:false,frames:[],plan:null,last:null,prev:{},raf:0,demoStop:null,mr:null,takeUrl:null};

// 반환값은 배열 + .bars(마디줄 | 의 박 위치) + .bad(알아보지 못한 기호)
function parseSongText(txt){const notes=[],bars=[],bad=[];let t=0,pend=[],pmemo='';const re=/^([A-Ga-g])([#b]?)(-?\d)(?::([\d.]*))?(?::(.*))?$/;
  const dur=(v,tok)=>{if(v==null||v==='')return 1;const x=parseFloat(v);if(isFinite(x)&&x>0)return x;bad.push(tok);return 1;};
  txt=String(txt).replace(/\{[^}]*\}/g,m=>' '+m.replace(/\s/g,'\u0001')+' ');
  for(let tok of txt.split(/\s+/)){if(!tok)continue;
    if(tok[0]==='{'&&tok.endsWith('}')){const b=tok.slice(1,-1).replace(/\u0001/g,' ').trim();
      if(/^["“].*["”]$/.test(b))pmemo=(pmemo?pmemo+' / ':'')+b.slice(1,-1).trim();else b.split(/\s*,\s*/).forEach(part=>{const whole=mkKey(part),ks=whole?[whole]:part.split(/\s+/).map(mkKey);ks.forEach(k=>{if(k&&!pend.includes(k))pend.push(k);});});continue;}
    // 전각 문자(：，｜ 등)·♯♭ 기호를 보통 글자로
    tok=tok.replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/♯/g,'#').replace(/♭/g,'b').replace(/[“”]/g,'"');
    if(/^[:\[\]]*\|+[:\[\]]*$/.test(tok)){if(!bars.length||bars[bars.length-1]!==t)bars.push(t);continue;}
    if(tok===','||tok==='/'||tok==='V'||tok==='’'||tok==="'"){if(notes.length)notes[notes.length-1].br=true;continue;}
    const r=tok.match(/^[rR](?::([^:]*))?$/);if(r){t+=dur(r[1],tok);continue;}
    let m=null,br=false;if(/,$/.test(tok)){const m2=tok.slice(0,-1).match(re);if(m2&&m2[5]==null){m=m2;br=true;}}if(!m)m=tok.match(re);
    if(!m){bad.push(tok);continue;}
    const midi=(+m[3]+1)*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()]+(m[2]==='#'?1:m[2]==='b'?-1:0);
    const d=dur(m[4],tok),ly=m[5]==null||m[5]==='_'?'':m[5],nn={m:midi,t,d,ly};if(br)nn.br=true;if(pend.length)nn.mk=pend;if(pmemo)nn.memo=pmemo;pend=[];pmemo='';notes.push(nn);t+=d;}
  notes.bars=bars;notes.bad=bad;return notes;}
// 박자표 → 한 마디 박 수(4분음표 기준): 6/8 → 3, 3/4 → 3, 2/2 → 4
function meterOf(num,den){num=+num||4;den=+den||4;return Math.round(num*4/den*1000)/1000;}
// 클릭 단위: 6/8·9/8·12/8 같은 겹박자는 점4분음표(1.5박)마다
function beatUnit(s){return s&&s.ts&&/^(6|9|12)\/8$/.test(s.ts)?1.5:1;}
/* ---------- 성가대 4파트 (S·A·T·B) ----------
   직접 입력: 줄 앞에 [S] [A] [T] [B] 를 붙여 파트를 나눔. 맨 앞 [ ] 전의 글(예: {p})은 모든 파트에 붙임.
   곡 객체: choir:true, parts:{S:[음…],A:[…],T:[…],B:[…]}, part:'고른 파트' — s.notes는 고른 파트의 음(기존 채점 그대로 탐).
   파트 음은 실제 소리 높이(테너도 실제 높이)로 적음. */
const CH_PARTS=['S','A','T','B'],CH_NAME={S:'소프라노',A:'알토',T:'테너',B:'베이스'};
function splitChoirText(txt){txt=String(txt||'');if(!/\[\s*[SATBsatb]\s*\]/.test(txt))return null;
  const bl=txt.split(/\[\s*([SATBsatb])\s*\]/),head=bl[0].trim(),out={};
  for(let i=1;i<bl.length;i+=2){const p=bl[i].toUpperCase();out[p]=(out[p]?out[p]+' ':head?head+' ':'')+bl[i+1];}return out;}
// 내 성부(위쪽 성부 선택)에 맞는 기본 파트
function choirDefPart(){const v=($('voice')||{}).value;return {soprano:'S',mezzo:'A',alto:'A',tenor:'T',baritone:'B',bass:'B'}[v]||'S';}
function choirPartOf(s){const want=load('bc_choir_part',null)||choirDefPart();return s.parts[want]?want:CH_PARTS.find(p=>s.parts[p]);}
// 파트를 바꾸면 s.notes와 구절·음역을 그 파트 기준으로 다시 계산
function songUsePart(s,p){if(!s.choir||!s.parts[p])return s;s.part=p;s.notes=s.parts[p];return songDerive(s);}
function normSong(o){const s={...o};
  if(!s.parts&&!o.notes){const ct=splitChoirText(o.txt);if(ct){s.parts={};CH_PARTS.forEach(p=>{if(!ct[p])return;const ns=parseSongText(ct[p]);if(ns.length){s.parts[p]=ns;if(s.bar0==null&&ns.bars.length)s.bar0=ns.bars[0];}});}}
  if(s.parts){const ps={};CH_PARTS.forEach(p=>{if(s.parts[p]&&s.parts[p].length)ps[p]=s.parts[p];});
    if(Object.keys(ps).length>=2){s.parts=ps;s.choir=true;s.part=choirPartOf(s);s.notes=ps[s.part];}
    else{const one=Object.values(ps)[0];delete s.parts;if(one)s.notes=one;}}
  if(!s.notes){const ns=parseSongText(o.txt||'');s.notes=ns;if(s.bar0==null&&ns.bars.length)s.bar0=ns.bars[0];}
  return songDerive(s);}
function songDerive(s){
  s.meter=+s.meter>0?+s.meter:4;s.bar0=+s.bar0||0;
  // 숨표 없이 쉼표로 끝난 곳, 0.5박 넘게 비는 곳도 구절 끝으로
  s.notes.forEach((n,i)=>{const nx=s.notes[i+1];if(!nx||nx.t-(n.t+n.d)>=0.5)n.br=true;});
  s.phrases=[];let st=0;s.notes.forEach((n,i)=>{if(n.br){s.phrases.push([st,i]);st=i+1;}});
  s.lo=Math.min(...s.notes.map(n=>n.m));s.hi=Math.max(...s.notes.map(n=>n.m));
  s.phMk=s.phrases.map(([a,b])=>{const mk=[],memo=[];for(let i=a;i<=b;i++){(s.notes[i].mk||[]).forEach(k=>{if(!mk.includes(k))mk.push(k);});if(s.notes[i].memo)memo.push(s.notes[i].memo);}return{mk,memo:memo.join(' / ')};});return s;}
// ch_songs: 성가대 시험판(choir.html)·choir-score 스킬이 넣은 곡 {id,title,bpm,meter,txt:'[S]…[A]…'} — 형식 그대로 읽기만 함
function loadSongs(){const ch=load('ch_songs',[]).map(x=>{try{const s=normSong({...x,id:'ch-'+x.id,mine:true,fromCh:x.id,sub:x.sub||'성가대 곡 (캡처·직접 입력)'});return s.choir?s:null;}catch(e){return null;}}).filter(Boolean);
  SG.songs=[...SONG_SRC.map(normSong),...load('bc_songs',[]).map(x=>normSong({...x,mine:true})),...ch];}

/* ---------- 조옮김: 성부 음역 안에 편하게 들어가도록 ---------- */
// 성가대 곡은 4파트가 같이 울리므로 악보 조 그대로(자동 조옮김 없음)
function autoShift(song){if(song.choir)return 0;if(song.tenorAbs&&$('voice').value==='tenor')return 0;const V=VOICES[$('voice').value];const mid=(song.lo+song.hi)/2;
  let sh=Math.round(V.def+5-mid);sh=Math.min(sh,V.hi-2-song.hi);sh=Math.max(sh,V.lo+1-song.lo);return sh;}
const KEYN=['C','D♭','D','E♭','E','F','F#','G','A♭','A','B♭','B'];
const semiKo=v=>`반음 ${Math.abs(v)}개 ${v>0?'높게':'낮게'}`;
function keyName(fifths,n,minor){return KEYN[(((fifths*7)%12+12+n+(minor?-3:0))%12+24)%12]+(minor?'단조':'장조');}
// 악보 조 기준: 남성은 높은음자리표 악보를 한 옥타브 아래로 부름
function scoreOct(song){const V=VOICES[$('voice').value];if(song.tenorAbs||song.choir)return 0;return !V.female&&median(song.notes.map(n=>n.m))>=60?-12:0;}
function curShift(){const v=$('sgKey').value,a=autoShift(SG.cur);if(v&&v[0]==='o')return scoreOct(SG.cur)+(+v.slice(1));return v==='auto'?a:a+(+v);}
function fillKeySel(s){const k=$('sgKey'),prev=k.value||'auto',kn=n=>s.key!=null?' · '+keyName(s.key,n,s.minor):'';
  const a=autoShift(s),ak=v=>s.key!=null?' · '+keyName(s.key,a+v,s.minor):'';
  k.innerHTML='<optgroup label="내 목소리에 맞춘 높이에서"><option value="auto">내 목소리에 맞춤'+ak(0)+'</option>'+[-5,-4,-3,-2,-1,1,2,3,4,5].map(v=>`<option value="${v}">맞춘 높이에서 ${semiKo(v)}${ak(v)}</option>`).join('')+'</optgroup>'+
    '<optgroup label="악보에 적힌 높이에서">'+[0,1,2,3,4,5,6,-1,-2,-3,-4,-5].map(v=>`<option value="o${v}">${v?`악보에서 ${semiKo(v)}`:'악보 높이 그대로'}${kn(v)}</option>`).join('')+'</optgroup>';
  k.value=[...k.options].some(o=>o.value===prev)?prev:'auto';}
function vowelOf(ly,def){if(!ly)return def;const s=ly.toLowerCase();
  for(let i=s.length-1;i>=0;i--){const c=s.charCodeAt(i);
    if(c>=0xAC00&&c<=0xD7A3){const j=Math.floor(((c-0xAC00)%588)/28);return [0,2,9].includes(j)?'a':[13,17,18].includes(j)?'u':[16,19,20].includes(j)?'i':[4,6,8,11,12,14].includes(j)?'o':'e';}
    const ch=s[i];if('aä'.includes(ch))return ch==='ä'?'e':'a';if('eé'.includes(ch))return 'e';if('iíy'.includes(ch))return 'i';if('oö'.includes(ch))return 'o';if('uüù'.includes(ch))return 'u';}
  return def;}

/* ---------- 화면 채우기 ---------- */
function fillSongSel(keep){const sel=$('sgSel'),prev=keep||sel.value||load('bc_song','v-legato');
  sel.innerHTML='<optgroup label="연습곡">'+SG.songs.filter(s=>s.id.startsWith('v-')).map(s=>`<option value="${s.id}">${escH(s.title)}</option>`).join('')+'</optgroup>'+
    '<optgroup label="노래">'+SG.songs.filter(s=>!s.id.startsWith('v-')&&!s.mine).map(s=>`<option value="${s.id}">${escH(s.title)}</option>`).join('')+'</optgroup>'+
    (SG.songs.some(s=>s.mine)?'<optgroup label="내가 불러온 악보">'+SG.songs.filter(s=>s.mine).map(s=>`<option value="${s.id}">${escH(s.title)}</option>`).join('')+'</optgroup>':'');
  sel.value=SG.songs.some(s=>s.id===prev)?prev:SG.songs[0].id;pickSong();}
function sgClearResult(){SG.last=null;const sr=$('sgScrubRow');if(sr)sr.hidden=true;const b=$('sgBody'),e=$('sgEmpty'),ph=$('sgPhrases'),co=$('sgCoach');if(b)b.hidden=true;if(e)e.hidden=false;if(ph)ph.innerHTML='';if(co)co.innerHTML='';const cr=$('chRes');if(cr){cr.hidden=true;cr.innerHTML='';}}
function pickSong(){const was=SG.cur&&SG.cur.id;SG.cur=SG.songs.find(s=>s.id===$('sgSel').value)||SG.songs[0];store('bc_song',SG.cur.id);const s=SG.cur;
  // 곡이 바뀌면 지난 곡의 결과·구절 목록을 지움 (옛 곡 구절을 반복하지 않게)
  if(was!==s.id&&!SG.running)sgClearResult();
  $('sgPhrase').innerHTML='<option value="all">전체</option>'+s.phrases.map(([a,b],i)=>{const ly=s.notes.slice(a,b+1).map(n=>n.ly).filter(Boolean).join(' ').replace(/- /g,'').slice(0,26);return `<option value="${i}">구절 ${i+1}${ly?' · '+escH(ly):''}</option>`;}).join('');
  fillKeySel(s);
  $('sgTitle').textContent=s.title+(s.choir?' · '+CH_NAME[s.part]:'');renderMine();renderInterp();if(typeof chOnSong==='function')chOnSong(s);sgRefresh();
  if(SG._scId!==s.id){SG._scId=s.id;if(typeof scRefresh==='function'){const bx=$('sgScoreBox');if(bx)bx.hidden=true;scRefresh(false);}}}
function renderInterp(){const s=SG.cur,el=$('sgInterp');if(!s||!el)return;const UM=userMarks(s.id);
  el.innerHTML=`<p class="hint" style="margin:8px 0">악보에 적힌 표현은 금색 테두리로, 내가 붙인 표현은 금색으로 칠해져요. 다시 누르면 꺼져요. 메모는 부를 때 악보 줄 아래에 떠요.</p>`+s.phrases.map(([a,b],k)=>{const sm=s.phMk[k]||{mk:[]},um=UM[k]||{},ly=s.notes.slice(a,b+1).map(n=>n.ly).filter(Boolean).join(' ').replace(/- /g,'').slice(0,34);
    return `<div class="mk-row"><div class="mk-h"><b>구절 ${k+1}</b><span class="hint">${escH(ly||'(가사 없음)')}${sm.memo?' · 악보 메모: '+escH(sm.memo):''}</span></div>
      <div class="mk-chips">${Object.keys(MARKS).map(x=>{const fromS=sm.mk.includes(x)&&!(um.off||[]).includes(x),mine=(um.m||[]).includes(x);return `<button class="chip${mine?' on':''}${fromS?' src':''}" data-k="${k}" data-m="${x}" title="${escH(MARKS[x].c)}">${MARKS[x].s}</button>`;}).join('')}</div>
      <input type="text" data-memo="${k}" maxlength="120" placeholder="이 구절 메모 (예: 여기서 감정을 가장 크게)" value="${escH(um.memo||'')}"></div>`;}).join('');
  const save=f=>{const A=load('bc_marks',{}),M=A[s.id]=A[s.id]||{};f(M);store('bc_marks',A);SG.last=null;sgRefresh();};
  el.querySelectorAll('[data-m]').forEach(bt=>bt.onclick=()=>{const k=+bt.dataset.k,x=bt.dataset.m,fromS=(s.phMk[k]||{mk:[]}).mk.includes(x);
    save(M=>{const u=M[k]=M[k]||{};u.m=u.m||[];u.off=u.off||[];
      if(fromS){const j=u.off.indexOf(x);if(j>=0)u.off.splice(j,1);else u.off.push(x);}else{const j=u.m.indexOf(x);if(j>=0)u.m.splice(j,1);else u.m.push(x);}});renderInterp();});
  el.querySelectorAll('[data-memo]').forEach(inp=>inp.onchange=()=>save(M=>{const u=M[+inp.dataset.memo]=M[+inp.dataset.memo]||{};u.memo=inp.value.trim().slice(0,120);}));}
function sgRefresh(){if(!SG.cur)return;const s=SG.cur,sh=curShift();
  const kv=$('sgKey').value,ko=kv&&kv[0]==='o';
  $('sgMeta').textContent=`${s.sub?s.sub+' · ':''}${ko?`악보 높이${s.key!=null?' ('+keyName(s.key,+kv.slice(1),s.minor)+')':''}${+kv.slice(1)?'에서 '+semiKo(+kv.slice(1)):' 그대로'}${scoreOct(s)?' (한 옥타브 아래)':''}`:(s.choir&&kv==='auto'?`성가대 ${CH_NAME[s.part]} 파트 · 악보 높이 그대로`:`${VOICES[$('voice').value].name} 목소리에 맞춰 ${sh?semiKo(sh)+' 옮겼어요':'그대로 불러요'}`)} · 첫 음 ${noteKo(s.notes[0].m+sh)} · 가장 낮은 음 ${noteKo(s.lo+sh)}, 가장 높은 음 ${noteKo(s.hi+sh)} · ${s.ts||s.meter}박자 · 1분에 ${Math.round(s.bpm*+$('sgTempo').value)}박`;
  if(!SG.running){SG.plan=buildPlan(null);SG.view=SG.last&&SG.last.plan.key===SG.plan.key?SG.last.plan:SG.plan;drawLane(SG.view===SG.plan?-1.2:+$('sgScrub').value);}}
['sgSel'].forEach(id=>$(id).onchange=()=>{SG.last=null;$('sgScrubRow').hidden=true;pickSong();});
['sgKey','sgTempo','sgPhrase'].forEach(id=>$(id).onchange=()=>{SG.last=null;$('sgScrubRow').hidden=true;sgRefresh();});
$('voice').addEventListener('change',()=>{if(SG.cur){SG.last=null;sgRefresh();}});

/* ---------- 연주 계획: 고른 구절의 음들을 초 단위로 ---------- */
function buildPlan(zero){const s=SG.cur,sh=curShift(),spb=60/(s.bpm*+$('sgTempo').value),pv=$('sgPhrase').value;
  const [a,b]=pv==='all'?[0,s.notes.length-1]:s.phrases[+pv];const B0=s.notes[a].t,def=s.vowel||$('vowel').value;
  const notes=s.notes.slice(a,b+1).map((n,i)=>({i:a+i,m:n.m+sh,ly:n.ly,br:n.br,x0:(n.t-B0)*spb,x1:(n.t+n.d-B0)*spb,vw:vowelOf(n.ly,def)}));
  // 가사가 없는 음(_)은 앞 음절의 모음을 이어 받음
  for(let i=1;i<notes.length;i++)if(!notes[i].ly)notes[i].vw=vowelOf(notes[i-1].ly,notes[i-1].vw);
  const UM=userMarks(s.id),phrases=[];s.phrases.forEach(([p0,p1],k)=>{const i0=Math.max(p0,a)-a,i1=Math.min(p1,b)-a;if(i0<=i1&&p0<=b&&p1>=a){const sm=s.phMk[k]||{mk:[],memo:''},um=UM[k]||{};
    const mk=[...sm.mk];(um.m||[]).forEach(x=>{if(MARKS[x]&&!mk.includes(x))mk.push(x);});(um.off||[]).forEach(x=>{const j=mk.indexOf(x);if(j>=0)mk.splice(j,1);});
    phrases.push({k,i0,i1,mk,memo:[sm.memo,um.memo].filter(Boolean).join(' / ')});}});
  // 성가대 곡: 같은 구간의 다른 파트 음(반주·레인·"따라감" 분석용)
  let others=null;if(s.choir){const E=s.notes[b].t+s.notes[b].d;others={};CH_PARTS.forEach(p=>{if(p===s.part||!s.parts[p])return;
    others[p]=s.parts[p].filter(n=>n.t+n.d>B0+1e-6&&n.t<E-1e-6).map(n=>({m:n.m+sh,ly:n.ly,x0:Math.max(0,(n.t-B0)*spb),x1:(Math.min(E,n.t+n.d)-B0)*spb}));});}
  return{key:[s.id,s.part||'',sh,spb,pv,JSON.stringify(phrases.map(p=>p.mk))].join('|'),notes,phrases,spb,meter:s.meter,bu:beatUnit(s),part:s.part||null,others,
    // 마디줄 기준점: 고른 구간의 시작이 아니라 곡의 진짜 첫 마디(못갖춘마디·| 위치 반영)에서 셈
    bar0x:(((s.bar0||0)-B0)%s.meter)*spb,total:notes[notes.length-1].x1,zero,frames:[]};}

/* ---------- 악보 레인 그리기 ---------- */
let LC=null;
function laneColors(){const cs=getComputedStyle(document.documentElement),g=n=>cs.getPropertyValue(n).trim();
  LC={bg:g('--bg2'),line:g('--line'),line2:g('--line2'),text:g('--text'),text2:g('--text2'),text3:g('--text3'),gold:g('--gold'),green:g('--green'),amber:g('--amber'),rose:g('--rose'),surface:g('--surface3')};}
function rr(g,x,y,w,h,r){r=Math.min(r,h/2,w/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function scCol(sc){return sc>=80?LC.green:sc>=50?LC.amber:LC.rose;}
function drawLane(t){const P=SG.view;if(!P)return;if(!LC)laneColors();
  const cv=$('sgLane'),dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  // 성가대 곡이면 다른 파트도 흐리게 보이도록 음역을 조금 넓힘(내 파트에서 9반음까지)
  const myLo=Math.min(...P.notes.map(n=>n.m)),myHi=Math.max(...P.notes.map(n=>n.m)),OT=P.others?Object.values(P.others).flat():[],oLo=OT.length?Math.min(...OT.map(n=>n.m)):myLo,oHi=OT.length?Math.max(...OT.map(n=>n.m)):myHi;
  const lo=Math.min(myLo-3,Math.max(oLo-1,myLo-9)),hi=Math.max(myHi+3,Math.min(oHi+1,myHi+9)),top=58,bot=H-30,rowH=(bot-top)/(hi-lo);
  const y=m=>bot-(m-lo)*rowH,pps=Math.max(70,Math.min(150,W/7)),px=W*0.26,X=s=>px+(s-t)*pps;
  // 음 줄
  const used=new Set(P.notes.map(n=>n.m));g.font='600 11px Pretendard Variable, sans-serif';g.textBaseline='middle';
  for(let m=Math.ceil(lo);m<=hi;m++){const yy=y(m);g.strokeStyle=m%12===0?LC.line2:LC.line;g.lineWidth=1;g.beginPath();g.moveTo(46,yy);g.lineTo(W,yy);g.stroke();
    if(used.has(m)||m%12===0){g.fillStyle=used.has(m)?LC.text2:LC.text3;g.fillText(noteK(m),8,yy);}}
  // 마디 줄
  const bar=P.spb*P.meter,b0=P.bar0x||0;for(let k=Math.floor((t-px/pps-b0)/bar);b0+k*bar<t+(W-px)/pps;k++){const xx=X(b0+k*bar);if(xx<46)continue;g.strokeStyle=LC.line;g.beginPath();g.moveTo(xx,top-6);g.lineTo(xx,bot+6);g.stroke();}
  // 다른 파트 (흐린 선 — 지금 화음 속 내 자리)
  if(P.others){const oc=typeof chPartColor==='function'?chPartColor:null;Object.keys(P.others).forEach(p=>{g.fillStyle=oc?oc(p):LC.text3;g.globalAlpha=0.28;
    P.others[p].forEach(n=>{if(n.m<lo||n.m>hi)return;const x0=X(n.x0),x1=X(n.x1);if(x1<46||x0>W)return;const yy=y(n.m),h=Math.max(4,rowH*0.38);rr(g,Math.max(46,x0+1),yy-h/2,Math.max(3,x1-Math.max(46,x0+1)-2),h,3);g.fill();});});g.globalAlpha=1;}
  // 음표
  g.textBaseline='alphabetic';
  P.notes.forEach(n=>{const x0=X(n.x0),x1=X(n.x1);if(x1<46||x0>W)return;const yy=y(n.m),h=Math.max(8,rowH*0.72),cur=t>=n.x0&&t<n.x1;
    rr(g,Math.max(46,x0+1),yy-h/2,Math.max(4,x1-Math.max(46,x0+1)-2),h,5);
    if(n.sc!=null){g.fillStyle=scCol(n.sc);g.globalAlpha=0.85;}else if(cur){g.fillStyle=LC.gold;g.globalAlpha=1;}else{g.fillStyle=LC.gold;g.globalAlpha=t>n.x1?0.18:0.34;}
    g.fill();g.globalAlpha=1;if(cur){g.strokeStyle=LC.gold;g.lineWidth=2;g.stroke();}
    if(n.ly&&x0>=40){g.fillStyle=cur?LC.text:LC.text2;g.font=(cur?'750 ':'600 ')+'12.5px Pretendard Variable, sans-serif';g.fillText(n.ly,x0+3,yy+h/2+14);}
    // 성가대 분석 표시: 늦게 들어간 음은 오른쪽으로 밀린 선, 다른 파트를 따라간 음은 그 파트 글자
    if(n.chLate!=null&&x0>=46){const xl=X(n.x0+n.chLate);g.strokeStyle=LC.amber;g.lineWidth=2.5;g.beginPath();g.moveTo(x0+1,yy-h/2-4);g.lineTo(xl,yy-h/2-4);g.stroke();g.beginPath();g.arc(xl,yy-h/2-4,2.5,0,7);g.fillStyle=LC.amber;g.fill();}
    if(n.chFollow&&x0>=46){g.fillStyle=LC.rose;g.font='800 11px Pretendard Variable, sans-serif';g.fillText('→'+n.chFollow,x0+3,yy-h/2-8);}
    if(n.br&&x1<W-10){g.strokeStyle=LC.text3;g.lineWidth=1.6;g.beginPath();g.moveTo(x1-1,top-18);g.lineTo(x1+3,top-10);g.lineTo(x1+7,top-18);g.stroke();}});
  // 해석 지시 (구절 첫 음 위)
  g.font='750 11.5px Pretendard Variable, sans-serif';P.phrases.forEach(ph=>{if(!ph.mk.length&&!ph.memo)return;const x=X(P.notes[ph.i0].x0);if(x>W||X(P.notes[ph.i1].x1)<46)return;
    g.fillStyle=LC.gold;g.fillText(ph.mk.map(k=>MARKS[k].s).join(' · ')+(ph.memo?(ph.mk.length?' · ':'')+'메모':''),Math.max(48,x+2),22);});
  // 내 음정 자취
  const fr=P.frames;if(fr.length){g.lineWidth=3.2;g.lineCap='round';let prev=null;
    for(const f of fr){if(f.x>t+0.02){break;}if(!f.voiced){prev=null;continue;}const xx=X(f.x);if(xx<46){prev=null;continue;}
      let m=f.mm;const tg=f.tg;if(tg!=null){while(m-tg>6)m-=12;while(tg-m>6)m+=12;}
      const dev=tg!=null?Math.abs(m-tg)*100:null;g.strokeStyle=dev==null?LC.text3:dev<=25?LC.green:dev<=50?LC.amber:LC.rose;
      if(prev&&f.x-prev.x<0.07){g.beginPath();g.moveTo(X(prev.x),y(prev.m));g.lineTo(xx,y(m));g.stroke();}prev={x:f.x,m};}}
  // 재생선
  g.fillStyle=LC.bg;g.globalAlpha=0.35;g.fillRect(46,top-24,px-46,bot-top+40);g.globalAlpha=1;
  g.strokeStyle=LC.gold;g.lineWidth=2;g.beginPath();g.moveTo(px,top-24);g.lineTo(px,bot+16);g.stroke();
  // 박 세기 표시
  if(t<0&&SG.running){const k=Math.ceil(-t/P.spb);g.fillStyle=LC.gold;g.font='800 40px Pretendard Variable, sans-serif';g.textAlign='center';g.fillText(k,px+(W-px)/2,top+(bot-top)/2+14);g.textAlign='left';}
  // 지금 부를 가사
  const cur=P.notes.find(n=>t>=n.x0-0.15&&t<n.x1)||(t<0?P.notes[0]:null);
  if(cur){let ly=cur.ly;if(!ly){const j=P.notes.indexOf(cur);for(let k=j;k>=0;k--)if(P.notes[k].ly){ly=P.notes[k].ly+' ~';break;}}$('sgLyric').textContent=ly||VOWEL_KO[cur.vw]||'—';}
  else if(t>P.total)$('sgLyric').textContent=SG.running?'':'—';
  const cue=$('sgCue');if(cue){const ci=cur?P.notes.indexOf(cur):-1,ph=ci>=0?P.phrases.find(p=>ci>=p.i0&&ci<=p.i1):null;
    if(ph&&(ph.mk.length||ph.memo)){cue.hidden=false;cue.innerHTML=`<b>구절 ${ph.k+1}</b> ${ph.mk.map(k=>`<i>${MARKS[k].t}</i>`).join('')}${ph.memo?`<span>${escH(ph.memo)}</span>`:''}`;}else cue.hidden=true;}}

/* ---------- 채점 ---------- */
function frameCents(f,tg){let c=1200*Math.log2(f.f0/midiToHz(tg));while(c>600)c-=1200;while(c<-600)c+=1200;return c;}
function scoreNote(n,fr,Z){const ts=Z+n.x0,te=Z+n.x1,dur=te-ts,a=ts+Math.min(0.1,dur*0.25),b=te-Math.min(0.06,dur*0.15);
  const all=fr.filter(f=>f.t>=a&&f.t<=b),fs=all.filter(f=>f.voiced);const vf=all.length?fs.length/all.length:0;
  if(fs.length<2||vf<0.25)return{sc:0,miss:true,vf};
  const cs=fs.map(f=>frameCents(f,n.m)),med=median(cs),sm=cs.length>=9?movAvg(cs,9):cs;
  const inF=sm.filter(c=>Math.abs(c)<=50).length/sm.length,am=Math.abs(med);
  const cen=am<=20?1:am<=35?0.75:am<=50?0.45:am<=100?0.15:0;
  const sc=Math.round(100*(0.55*inF+0.45*cen)*Math.min(1,vf/0.7));
  let late=null;const on=fr.find(f=>f.voiced&&f.t>=ts-0.2&&f.t<=ts+0.5&&Math.abs(frameCents(f,n.m))<=60);if(on)late=on.t-ts;
  let drift=null;if(dur>=0.9&&cs.length>=15){const q=Math.floor(cs.length/3);drift=mean(cs.slice(2*q))-mean(cs.slice(0,q));}
  return{sc,c:med,vf,late,drift};}
const SFLAG={kor:['warn','받침 일찍 닫음'],pressed:['bad','목 눌림'],breathy:['bad','바람 섞임'],short:['bad','끝 음 못 버팀'],flatEnd:['warn','끝에서 처짐'],leap:['warn','도약 음 모자람'],gap:['warn','음 사이 끊김'],late:['warn','늦게 들어감'],early:['warn','먼저 들어감'],ring:['warn','울림 약함'],sharp:['warn','음이 뜸'],flat:['warn','음이 처짐']};
function evalPhrase(P,ph,fr,Z){const ns=P.notes.slice(ph.i0,ph.i1+1),flags=[];
  const psc=mean(ns.map(n=>n.sc||0));
  let trans=0,gaps=0;for(let j=0;j<ns.length-1;j++){const n=ns[j],nx=ns[j+1];if(nx.x0-n.x1>0.05||n.miss||nx.miss)continue;trans++;
    const w=fr.filter(f=>f.t>=Z+n.x1-0.06&&f.t<=Z+nx.x0+0.06);if(w.length&&w.every(f=>!f.voiced))gaps++;}
  const leg=trans?1-gaps/trans:1;if(gaps>=1&&gaps/Math.max(1,trans)>0.15)flags.push('gap');
  const last=ns[ns.length-1];if(last.vf!=null&&last.vf<0.55&&!last.miss)flags.push('short');if(last.drift!=null&&last.drift<-22)flags.push('flatEnd');
  const lp=ns.filter((n,j)=>j>0&&n.m-ns[j-1].m>=4&&n.c!=null&&!n.miss);if(lp.length&&median(lp.map(n=>n.c))<-28)flags.push('leap');
  const got=ns.filter(n=>n.c!=null&&!n.miss);if(got.length>=3){const mc=median(got.map(n=>n.c));if(mc>28)flags.push('sharp');else if(mc<-28)flags.push('flat');}
  const lt=ns.filter((n,j)=>n.late!=null&&(j===0||n.x0-ns[j-1].x1>0.05));if(lt.length){const ml=median(lt.map(n=>n.late));if(ml>0.16)flags.push('late');else if(ml<-0.14)flags.push('early');}
  // 발성 (모음별 보정)
  const vc=$('voice').value,win=fr.filter(f=>f.voiced&&f.t>=Z+ns[0].x0&&f.t<=Z+last.x1);
  const hc=[];win.forEach(f=>{if(f.h1h2==null)return;const n=ns.find(n=>f.t>=Z+n.x0&&f.t<Z+n.x1);hc.push(h1h2Corr(f.h1h2,f.f0,vc,n?n.vw:'a'));});
  const st={h1h2:hc.length?median(hc):null,ring:medOf(win,'ring'),hnr:medOf(win,'hnr'),cpp:medOf(win,'cpp')};calApply(st);
  const raw=medOf(win,'h1h2'),rawC=raw!=null&&CAL.mic?raw-CAL.mic.h1h2:raw;st.h1h2Raw=rawC;
  // 모음 추정이 틀려도 오판하지 않도록: 보정값과 원래 값이 함께 낮을 때만 '눌림'
  const alf=medOf(win,'alpha');/* 피드백 13: H1−H2 낮음 + 알파비 높음 = 조인 소리 */
  if(st.h1h2!=null&&((st.h1h2<-2&&(rawC==null||rawC<5))||(st.h1h2<1&&alf!=null&&alf>-6)))flags.push('pressed');
  else if(st.h1h2!=null&&((st.h1h2>10&&(st.hnr==null||st.hnr<25))||(st.cpp!=null&&st.cpp<0.6&&st.h1h2>6)))flags.push('breathy');
  const RL=ringLimits(vc,'a'),highF=VOICES[vc].female&&win.length&&median(win.map(f=>f.f0))>600;
  if(st.ring!=null&&!highF&&st.ring<RL.bad)flags.push('ring');
  const bad=flags.filter(k=>SFLAG[k][0]==='bad').length;
  const sc=Math.max(0,Math.round(0.72*psc+0.28*leg*100-6*bad));
  return{k:ph.k,sc,psc:Math.round(psc),leg,flags,st,ly:ns.map(n=>n.ly).filter(Boolean).join(' ').replace(/- /g,'')};}
function noteVib(ns,fr,Z){const ex=[],rt=[];ns.forEach(n=>{if(n.x1-n.x0<0.7)return;const w=fr.filter(f=>f.voiced&&f.t>=Z+n.x0+0.15&&f.t<=Z+n.x1-0.05);if(w.length<38)return;
    const base=median(w.map(f=>f.f0)),v=vibrato(w.map(f=>{let c=1200*Math.log2(f.f0/base);while(c>600)c-=1200;while(c<-600)c+=1200;return c;}),0.02);if(v){ex.push(v.ext);if(v.rate&&v.ext>=15)rt.push(v.rate);}});
  return ex.length?{ext:median(ex),rate:rt.length?median(rt):null}:null;}
function phDb(ns,fr,Z){return fr.filter(f=>f.voiced&&f.db!=null&&f.t>=Z+ns[0].x0&&f.t<=Z+ns[ns.length-1].x1);}
function checkMarks(P,R,fr,Z){const dbs=P.phrases.map(ph=>{const w=phDb(P.notes.slice(ph.i0,ph.i1+1),fr,Z);return w.length>=10?median(w.map(f=>f.db)):null;});
  P.phrases.forEach((ph,i)=>{const r=R.ph[i];r.mc=[];r.mk=ph.mk;r.memo=ph.memo;const ns=P.notes.slice(ph.i0,ph.i1+1);
    for(const k of ph.mk){const M=MARKS[k];let ok=null,ev='소리로는 재지 않아요. 녹음을 들으며 스스로 확인하세요';
      if(M.chk==='vibUp'||M.chk==='vibDown'){const v=noteVib(ns,fr,Z);if(!v)ev='1초 가까이 끄는 긴 음이 없어 재지 못했어요';else{ok=M.chk==='vibUp'?v.ext>=35:v.ext<25;ev=M.chk==='vibUp'?(ok?'소리가 넉넉히 떨렸어요':'떨림이 아직 작아요'):(ok?'떨림이 잘 줄었어요':'떨림이 아직 커요');}}
      else if(M.chk==='soft'||M.chk==='loud'){const me=dbs[i],oth=dbs.filter((d,j)=>j!==i&&d!=null);if(me==null||!oth.length)ev='다른 구절과 견주어야 해요. "전체"로 부르면 잴 수 있어요';else{const d=me-median(oth);ok=M.chk==='soft'?d<=-3:d>=3;ev=M.chk==='soft'?(ok?'다른 구절보다 여리게 불렀어요':'다른 구절보다 더 여리게 불러 보세요'):(ok?'다른 구절보다 크게 불렀어요':'다른 구절보다 더 크게 불러 보세요');}}
      else if(M.chk==='cresc'||M.chk==='dim'){const w=phDb(ns,fr,Z);if(w.length<15)ev='소리가 짧아 재지 못했어요';else{const q=Math.floor(w.length/3),d=mean(w.slice(-q).map(f=>f.db))-mean(w.slice(0,q).map(f=>f.db));ok=M.chk==='cresc'?d>=3:d<=-3;ev=ok?(M.chk==='cresc'?'끝으로 갈수록 잘 커졌어요':'끝으로 갈수록 잘 줄었어요'):(M.chk==='cresc'?'끝으로 갈수록 더 크게 키워 보세요':'끝으로 갈수록 더 작게 줄여 보세요');}}
      else if(M.chk==='legato'){ok=r.leg>=0.99;ev=ok?'음 사이가 끊기지 않았어요':`음 사이의 ${Math.round((1-r.leg)*100)}%가 끊겼어요`;}
      r.mc.push({k,ok,ev});}});
  const ch=R.ph.flatMap(p=>p.mc||[]).filter(m=>m.ok!=null);R.interp=ch.length?{ok:ch.filter(m=>m.ok).length,n:ch.length}:null;}
function evalRun(P,fr,Z){P.notes.forEach(n=>{if(n.sc==null)Object.assign(n,scoreNote(n,fr,Z));});
  const ph=P.phrases.map(p=>evalPhrase(P,p,fr,Z));
  const pitch=Math.round(mean(P.notes.map(n=>n.sc||0)));
  const lt=P.notes.filter((n,j)=>n.late!=null&&(j===0||n.x0-P.notes[j-1].x1>0.05)).map(n=>Math.abs(n.late));
  const rhythm=lt.length?Math.max(0,Math.min(100,Math.round(100-(median(lt)*1000-60)/3))):null;
  const legato=Math.round(100*mean(ph.map(p=>p.leg)));
  const fc=k=>ph.filter(p=>p.flags.includes(k)).length/Math.max(1,ph.length);
  const voice=Math.max(0,Math.round(100-35*fc('pressed')-30*fc('breathy')-25*fc('short')-15*fc('ring')-10*fc('flatEnd')));
  const total=Math.round(0.5*pitch+0.15*(rhythm??pitch)+0.15*legato+0.2*voice);
  const R={total,pitch,rhythm,legato,voice,ph,missed:P.notes.filter(n=>n.miss).length};checkMarks(P,R,fr,Z);
  // 한국어 가사: 받침 일찍 닫음(구절마다 한 번) → 구절 표시에도 붙임
  R.kor=songKor(P,fr,Z);R.kor.forEach(o=>{const p=R.ph.find(p=>p.k===o.k);if(p&&!p.flags.includes('kor'))p.flags.push('kor');});R.vtips=songVowelTips(P);return R;}

/* ---------- 선생님 말 ---------- */
const SFIX={
  pressed:'목을 눌러서 구절을 밀고 있어요. 구절 첫 음을 "하" 하고 한숨 쉬듯 가볍게 시작하세요. 숨은 크게 내는 데보다 길게 내는 데 쓰세요. 같은 구절을 입술 떨기("부르르")나 허밍("음—")으로 먼저 불러 본 뒤 모음으로 바꾸면 목이 풀려요.',
  breathy:'소리에 바람이 섞여요. 성대가 끝까지 붙어 있지 못해서 그래요. 작은 소리라도 또렷하게 "이"로 구절을 불러 본 뒤 가사로 돌아오세요. 숨을 많이 내보내는 게 아니라 아끼는 느낌이 맞아요.',
  short:'구절의 끝 음을 끝까지 버티지 못해요. 숨이 모자란 것은 들숨이 얕았거나 앞에서 숨을 많이 써 버렸다는 뜻이에요. 구절 앞에서 옆구리와 등이 넓어지게 들이쉬고, 첫 음을 너무 크게 내지 마세요. 끝 음까지 갈비뼈를 연 채로 버텨 보세요.',
  flatEnd:'구절 끝에서 음이 낮아져요. 숨 받침이 풀리는 순간이에요. 끝 음일수록 "아직 반 남았다"는 느낌으로 숨을 계속 흘리고, 음을 위에서 짚는다고 생각하세요.',
  leap:'높은 음으로 뛸 때 음이 모자라요. 뛰기 전 음에서 벌써 다음 음의 높이를 머릿속에 그리세요. 턱을 들지 말고 입 안 뒤쪽을 세로로 여세요. 아래에서 밀어 올리지 말고 위에서 내려앉히는 느낌이에요.',
  gap:'음과 음 사이가 끊겨요. 음 잇기는 모음을 끊지 않고 한 줄로 잇는 거예요. 자음은 짧게, 모음은 길게 내세요. 같은 구절을 가사 없이 "아"나 "우"로만 이어 부른 다음에 가사를 얹어 보세요.',
  late:'들어가는 박이 조금씩 늦어요. 박 바로 앞에서 숨을 들이쉬고, 들숨이 끝나는 순간에 바로 소리가 시작되도록 연습하세요.',
  early:'박보다 먼저 들어가요. 서두르지 말고, 앞 박에서 숨을 다 들이쉰 뒤 박에 맞춰 시작하세요.',
  ring:'소리에 울림이 약해요. 입을 옆으로 벌리지 말고 하품하기 직전처럼 입 안을 넓히세요. "니" 같은 소리로 먼저 울림을 찾은 뒤 가사로 옮기세요.',
  sharp:'구절 전체가 조금 높게 떠요. 힘을 빼고 소리를 앞으로 밀지 마세요. 피아노 음을 먼저 듣고 그 음 한가운데에 내려앉히세요.',
  flat:'구절 전체가 조금 낮아요. 숨의 흐름이 약할 때 생겨요. 소리를 위에서 짚는다고 생각하고, 모음을 밝게 유지하세요.'};
const SPRIO=['pressed','short','breathy','leap','flatEnd','gap','flat','sharp','late','early','ring'];
function songCoach(R,P){const cnt={};R.ph.forEach(p=>p.flags.forEach(k=>(cnt[k]=cnt[k]||[]).push(p.k+1)));
  const top=SPRIO.find(k=>cnt[k]);const best=[...R.ph].sort((a,b)=>b.sc-a.sc)[0],worst=[...R.ph].sort((a,b)=>a.sc-b.sc)[0];
  let t='';
  if(R.missed>P.notes.length*0.4)t+=`<p><b>소리가 많이 잡히지 않았어요.</b> 마이크 가까이에서 조금 더 크게 불러 주세요. 화면의 줄을 따라 가사를 부르면 돼요.</p>`;
  if(top)t+=`<p><b>가장 먼저 고칠 것: ${SFLAG[top][1]}</b> (구절 ${cnt[top].join(', ')})<br>${SFIX[top]}</p>`;
  else if(R.total>=80)t+=`<p><b>잘 불렀어요.</b> 음정, 음 잇기, 소리 내기에서 뚜렷한 문제가 보이지 않아요. 이제 빠르기를 원래대로 올리거나 반음 하나 올려서 불러 보세요.</p>`;
  else t+=`<p><b>음정을 더 정확하게 맞춰 보세요.</b> 빨갛게 나온 음을 먼저 피아노로 듣고 그 구절만 되풀이해 보세요.</p>`;
  const miss=R.ph.flatMap(p=>(p.mc||[]).filter(m=>m.ok===false).map(m=>({...m,ph:p.k+1})));
  if(R.interp)t+=`<p><b>붙여 둔 표현 ${R.interp.n}개 가운데 ${R.interp.ok}개를 지켰어요.</b>${miss.length?' '+miss.slice(0,2).map(m=>`구절 ${m.ph}에서 "${MARKS[m.k].t}" 표현이 덜 됐어요. ${m.ev}. ${MARKS[m.k].c}`).join(' '):' 표현을 소리로 잘 살렸어요.'}</p>`;
  if(R.ph.length>1&&best&&worst&&best.k!==worst.k)t+=`<p class="hint" style="margin:6px 0 0">가장 잘 부른 구절은 ${best.k+1}번(${best.sc}점), 가장 약한 구절은 ${worst.k+1}번(${worst.sc}점)이에요. 아래에서 약한 구절만 되풀이할 수 있어요.</p>`;
  return{html:t,top};}

/* ---------- 한 줄 요약 (발성 연습과 같은 방식: 가장 급한 것 하나 + 고치는 법 하나, 숫자·전문 용어 없이) ---------- */
const SPLAIN={pressed:['목에 힘이 들어갔어요','"하" 하고 한숨 쉬듯 가볍게 시작해 보세요'],breathy:['소리에 바람이 섞였어요','작게라도 또렷하게 "이"로 먼저 불러 본 뒤 가사로 돌아오세요'],
  short:['끝 음을 끝까지 못 버텼어요','구절 앞에서 옆구리가 넓어지게 숨을 들이쉬고, 첫 음을 너무 크게 쓰지 마세요'],flatEnd:['구절 끝에서 음이 낮아졌어요','끝 음일수록 "아직 반 남았다"고 생각하고 음을 위에서 짚으세요'],
  leap:['높은 음으로 뛸 때 음이 모자랐어요','뛰기 전에 다음 음을 머릿속으로 먼저 그려 보세요'],gap:['음 사이가 끊겼어요','가사 없이 "아"로 한 줄처럼 이어 부른 뒤 가사를 얹어 보세요'],
  late:['조금씩 늦게 들어갔어요','박 바로 앞에서 숨을 쉬고, 숨이 끝나는 순간 소리를 시작하세요'],early:['박보다 먼저 들어갔어요','반주를 듣고 박에 딱 맞춰 시작하세요'],
  ring:['소리 울림이 약했어요','하품하기 직전처럼 입 안을 넓혀 보세요'],sharp:['음이 조금 높게 떴어요','힘을 빼고 피아노 음에 내려앉히듯 불러 보세요'],flat:['음이 조금 낮게 처졌어요','소리를 위에서 생각하고 모음을 밝게 유지하세요']};
/* 한국어 가사: 마지막 한글 글자의 받침(종성)·모음(중성) */
const JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
function hangulLast(ly){const t=String(ly||'').replace(/[^가-힣]/g,'');if(!t)return null;const c=t.charCodeAt(t.length-1)-0xAC00;return{ch:t[t.length-1],jong:c%28,jung:Math.floor(c/28)%21,open:String.fromCharCode(0xAC00+c-c%28)};}
// 음의 가사(멜리스마로 이어 부르는 음이면 앞 음절)와, 이 음이 그 음절의 마지막 음인지
function sylOf(N,j){let sj=j;while(sj>=0&&!N[sj].ly)sj--;const nx=N[j+1];return{sj,last:!nx||!!nx.ly||!!N[j].br};}
/* 받침을 일찍 닫았나: 받침 있는 음절의 마지막 음(0.5초 이상)에서, 소리가 열려 있던(유성음이고 앞부분보다 크게 줄지 않은) 마지막 순간이
   음 길이의 60%보다 앞이고 끝까지 0.2초 넘게 남았으면 → 일찍 닫음. 기준은 가설이라 넉넉하게(설계 요청은 35%), 구절마다 한 번만. */
function songKor(P,fr,Z){const N=P.notes,out=[],seen=new Set();
  N.forEach((n,j)=>{const ph=P.phrases.find(p=>j>=p.i0&&j<=p.i1);if(!ph||seen.has(ph.k))return;
    const sy=sylOf(N,j);if(sy.sj<0||!sy.last)return;const H=hangulLast(N[sy.sj].ly);if(!H||!H.jong)return;
    const dur=n.x1-n.x0;if(dur<0.5)return;   // 일찍 닫아 '안 들림'으로 나온 음도 앞부분 소리가 있으면 봄
    const w=fr.filter(f=>f.t>=Z+n.x0&&f.t<Z+n.x1-0.02);   // 끝 바로 앞까지만(다음 음 시작을 섞지 않음)if(w.length<10)return;
    const head=w.filter(f=>f.voiced&&f.t<=Z+n.x0+dur*0.6);if(head.length<5)return;
    const dbs=head.map(f=>f.db).filter(x=>x!=null),ref=dbs.length>=5?median(dbs):null;
    let tc=null;for(const f of w)if(f.voiced&&(ref==null||f.db==null||f.db>=ref-10))tc=f.t;if(tc==null)return;
    const frac=(tc-(Z+n.x0))/dur;if(frac<0.6&&Z+n.x1-tc>=0.2){seen.add(ph.k);out.push({k:ph.k,j,ly:N[sy.sj].ly,H,frac});}});
  return out;}
const korFix=H=>`'${H.open}——${JONG[H.jong]}'처럼 모음으로 끝까지 가고 받침은 맨 끝에 붙이세요`;
// 긴 음(1초 이상)에 '으·어·애/에'가 오면 한 줄 팁 (모음 화면 '한국어 가사 부르는 법' 카드와 같은 말)
const KOR_VTIP={eu:{jung:[18],t:'"으"는 입 안을 넓게',c:'입술을 옆으로 당기면 목이 조여요. 입술은 편하게 두고 "우"에 가깝게, 입 안 뒤쪽을 넓혀요.'},
  eo:{jung:[4,6],t:'"어"는 턱을 내리고 둥글게',c:'납작하게 벌리면 소리가 퍼져요. "오"에 조금 가깝게 세로로 열어요.'},
  e:{jung:[1,3,5,7],t:'"애·에"는 옆이 아니라 세로로',c:'입꼬리를 당기면 소리가 얇아져요. "아" 입 모양에서 혀만 살짝 올려요.'}};
function songVowelTips(P){const N=P.notes,got={};N.forEach((n,j)=>{if(n.x1-n.x0<1)return;const sy=sylOf(N,j);if(sy.sj<0)return;const H=hangulLast(N[sy.sj].ly);if(!H)return;
    for(const k in KOR_VTIP)if(!got[k]&&KOR_VTIP[k].jung.includes(H.jung))got[k]={k,ch:H.ch,ly:N[sy.sj].ly};});return Object.values(got);}
const PH_ORD=['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째','열째'];
const phN=k=>`${PH_ORD[k]||k+1+'번째'} 구절`;
function songOne(R,P){const C=R.choir,N=P.notes;
  if(R.missed>N.length*0.4)return{lv:'warn',one:'소리가 잘 안 들렸어요',fix:'마이크 가까이에서 조금 더 또렷하게 불러 보세요'};
  if(C&&C.follow.length){const o=C.follow[0];return{lv:'bad',one:`${o.ph!=null?phN(o.ph)+'에서 ':''}${CH_NAME[o.follow.p]} 음을 따라갔어요`,fix:'"내 파트 크게"로 그 구절을 먼저 익힌 뒤 다시 불러 보세요'};}
  const bad=N.map((n,j)=>({n,j})).filter(o=>!o.n.miss&&o.n.sc!=null&&o.n.sc<50&&o.n.c!=null);
  if(bad.length>=Math.max(2,N.length*0.25)){const cnt={};bad.forEach(o=>{const p=P.phrases.find(p=>o.j>=p.i0&&o.j<=p.i1);if(p)cnt[p.k]=(cnt[p.k]||0)+1;});
    const k=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],low=bad.filter(o=>o.n.c<0).length>=bad.length/2;
    return{lv:'bad',one:`${phN(k)}에서 음이 ${low?'낮았어요':'높았어요'}`,fix:'[먼저 듣기]로 그 구절을 먼저 듣고 따라 불러 보세요'};}
  const flagPh=f=>R.ph.find(p=>p.flags.includes(f));
  for(const f of ['pressed','short','breathy']){const p=flagPh(f);if(p)return{lv:'bad',one:`${phN(p.k)}: ${SPLAIN[f][0]}`,fix:SPLAIN[f][1]};}
  if(C&&C.drag!=null&&C.drag>=0.15)return{lv:'warn',one:'뒤로 갈수록 박자가 늦어져요',fix:'박을 앞에서 잡고, 긴 음을 박 수만큼 채운 뒤 바로 다음 음으로 넘어가세요'};
  if(C&&C.restLate!=null&&C.restLate>0.15)return{lv:'warn',one:'쉼표 뒤에 늦게 들어가요',fix:'쉼표 끝 박에서 미리 숨을 쉬어 두세요'};
  if(R.kor&&R.kor.length){const o=R.kor[0];return{lv:'warn',one:`'${o.H.ch}' 받침을 일찍 닫았어요`,fix:korFix(o.H)};}
  // 점수가 높으면(90점 이상) 작은 것(음 살짝 뜸·처짐, 박 살짝 이르거나 늦음, 울림)은 '자세히 보기'에만
  for(const f of ['leap','flatEnd','gap',...(R.total<90?['flat','sharp','late','early','ring']:[])]){const p=flagPh(f);if(p)return{lv:'warn',one:`${phN(p.k)}: ${SPLAIN[f][0]}`,fix:SPLAIN[f][1]};}
  if(R.total>=80)return{lv:'good',one:'잘 불렀어요!',fix:'빠르기를 원래대로 올리거나, 반음 올려서 불러 보세요'};
  return{lv:'warn',one:'음이 조금씩 흔들렸어요',fix:'빨갛게 나온 음을 피아노로 먼저 듣고, 그 구절만 반복해 보세요'};}

/* ---------- 부르기 ---------- */
const SG_CTRL=['sgSel','sgPhrase','sgKey','sgTempo','sgGuide','sgLoop','sgDemoVoice','sgDemoPiano','sgFile','sgTxAdd','scRead','scAttach','scRemove'];
async function songRun(){if(SG.running||!runLock('노래'))return;try{await songRunInner();}finally{runFree('노래');SG.running=false;S.sink=null;SG_CTRL.forEach(id=>$(id).disabled=false);$('sgStart').disabled=false;$('sgStop').disabled=true;}}
async function songRunInner(){if(!await ensureMic())return;sgStopDemo();const c0=await ctxReady();const song=SG.cur;if(song.choir&&typeof chPreload==='function')await chPreload(c0);SG_CTRL.forEach(id=>$(id).disabled=true);
  const loops=+$('sgLoop').value;SG.running=true;$('sgStart').disabled=true;$('sgStop').disabled=false;$('sgScrubRow').hidden=true;
  for(let rep=0;rep<loops&&SG.running;rep++){
    const c=ensureCtx(),P=buildPlan(null),spb=P.spb,bar=P.meter*spb,u=(P.bu||1)*spb,b0=P.bar0x||0,t0=c.currentTime+0.3;
    // 마디 박 격자(곡의 진짜 첫 마디 기준)에 맞춰 클릭: 마디 첫 박만 강하게
    const clicks=(x0,x1,at)=>{for(let k=Math.floor((x0-b0)/bar);b0+k*bar<x1;k++)for(let i=0;i*u<bar-1e-6;i++){const x=b0+k*bar+i*u;if(x>=x0-1e-6&&x<x1-1e-6)clickSound(c,at+x,i===0);}};
    const xs=b0+Math.floor((-bar*0.7-b0)/bar)*bar;   // 준비 박: 첫 음 앞 0.7마디 이상 떨어진 마디 첫 박부터
    const z=t0-xs,gd=$('sgGuide').value;clicks(xs,0,z);
    // 성가대 곡: 4파트 반주(내 파트 크게 / 작게 / 빼기)를 choir.js가 만듦
    if(song.choir&&P.others&&typeof chAccomp==='function')SG.accStop=chAccomp(c,P,z);
    else if(gd!=='none')P.notes.forEach(n=>pianoNote(c,n.m,z+n.x0,Math.max(0.15,(n.x1-n.x0)*0.92),gd==='soft'?0.12:0.24));
    else clicks(0,P.total,z);
    const off=ctxOffset(c);P.zero=z+off;SG.plan=P;SG.view=P;
    const fr=[];SG.frames=fr;
    try{SG.chunks=[];SG.mr=new MediaRecorder(S.stream);SG.mr.ondataavailable=e=>SG.chunks.push(e.data);const mrP=P,mrC=SG.chunks;SG.mr.onstop=()=>{const u=URL.createObjectURL(new Blob(mrC,{type:SG.mr.mimeType}));mrP.takeUrl=u;SG.takeUrl=u;(SG.urls=SG.urls||[]).push(u);while(SG.urls.length>3)URL.revokeObjectURL(SG.urls.shift());};SG.mr.start();}catch(e){SG.mr=null;}
    $('sgStatus').textContent=loops>1?`${rep+1}번째 · 박을 세고 들어가요`:'박을 세고 들어가요';
    const tEnd=P.zero+P.total+0.5;
    S.abort=false;S.sink=(f,now)=>{const x=f.t-P.zero,n=P.notes.find(n=>x>=n.x0&&x<n.x1);fr.push(f);
      P.frames.push({x,voiced:f.voiced,mm:f.voiced?hzToMidi(f.f0):null,tg:n?n.m:null});};
    await new Promise(res=>{const step=()=>{const now=performance.now()/1000,t=now-P.zero;
        P.notes.forEach(n=>{if(n.sc==null&&t>n.x1+0.12)Object.assign(n,scoreNote(n,fr,P.zero));});
        drawLane(t);const n=P.notes.find(n=>t>=n.x0&&t<n.x1);
        if(n){const lf=fr.slice(-4).filter(f=>f.voiced);if(lf.length){const cc=median(lf.map(f=>frameCents(f,n.m)));$('sgNow').textContent=`${noteKo(n.m)} · ${Math.abs(cc)<=25?'좋아요':cc>0?'조금 내려요':'조금 올려요'}`;}else $('sgNow').textContent=`${noteKo(n.m)} · 소리를 내 보세요`;}
        else if(t<0)$('sgNow').textContent='준비…';
        if(t>-0.05&&t<0.3)$('sgStatus').textContent='부르세요!';
        if(now>=tEnd||!SG.running||S.abort){S.sink=null;res();return;}SG.raf=requestAnimationFrame(step);};SG.raf=requestAnimationFrame(step);});
    if(SG.mr&&SG.mr.state!=='inactive')SG.mr.stop();
    if(SG.accStop){SG.accStop();SG.accStop=null;}
    if(!SG.running&&P.notes.filter(n=>n.sc!=null).length<2)break;
    const R=evalRun(P,fr,P.zero);if(song.choir&&typeof chAnalyze==='function')R.choir=chAnalyze(P,fr,P.zero,song);showSongResult(R,P,!SG.running,song);await sleep(rep<loops-1?900:0);}
  SG.running=false;$('sgStart').disabled=false;$('sgStop').disabled=true;S.sink=null;
  if(SG.last&&matchMedia('(max-width:820px)').matches)$('sgResult').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  if(SG.last){$('sgScrubRow').hidden=false;const sc=$('sgScrub');sc.min=-1;sc.max=(SG.last.plan.total+0.5).toFixed(2);sc.value=Math.min(+sc.max,SG.last.plan.total*0.5).toFixed(2);SG.view=SG.last.plan;drawLane(+sc.value);}}
$('sgGuide').addEventListener('change',()=>store('bc_sg_guide',$('sgGuide').value));
$('sgStart').onclick=songRun;$('sgStop').onclick=()=>{SG.running=false;S.abort=true;$('sgStatus').textContent='멈췄어요.';};
$('sgScrub').oninput=e=>{if(SG.last&&!SG.running){SG.view=SG.last.plan;drawLane(+e.target.value);}};

function showSongResult(R,P,partial,song){const s=song||SG.cur,key=P.key,prev=SG.prev[key];if(!partial)SG.prev[key]=R.total;SG.last={R,plan:P};
  $('sgEmpty').hidden=true;$('sgBody').hidden=false;$('sgWhen').textContent=new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});
  const col=v=>v==null?'':v>=80?'var(--green)':v>=55?'var(--gold)':'var(--rose)';
  $('sgScore').textContent=R.total;$('sgScore').style.color=col(R.total);
  $('sgDelta').textContent=partial?'':prev!=null?(R.total>prev?`지난번보다 ${R.total-prev}점 올랐어요`:R.total<prev?`지난번보다 ${prev-R.total}점 내렸어요`:'지난번과 같아요'):'';
  [['sgPitch',R.pitch],['sgRhythm',R.rhythm],['sgLegato',R.legato],['sgVoice',R.voice]].forEach(([id,v])=>{$(id).textContent=v==null?'–':v;$(id).style.color=col(v);});
  const C=songCoach(R,P);$('sgCoach').innerHTML=C.html;
  // 맨 위 한 줄 요약
  const O=songOne(R,P);$('sgOne').className='vz-res '+O.lv;$('sgOneT').textContent=O.one;$('sgOneFix').textContent=O.fix;$('sgMore').open=false;
  const ob=$('sgRetryBad');if(ob)ob.remove();
  if(R.choir&&R.choir.badPh&&R.choir.badPh.length){const b=document.createElement('button');b.className='btn primary';b.id='sgRetryBad';b.textContent='틀린 곳만 다시';b.onclick=()=>{const x=$('chRetry');if(x)x.click();};$('sgOneAct').prepend(b);}
  // 자세히 보기 안: 받침·모음 팁
  $('sgTips').innerHTML=(R.kor||[]).map(o=>`<li><b>${phN(o.k)} '${escH(o.ly.replace(/-$/,''))}'</b> 받침을 일찍 닫았어요. ${korFix(o.H)}.</li>`).join('')+
    (R.vtips||[]).map(v=>`<li><b>${KOR_VTIP[v.k].t}</b> ('${escH(v.ly.replace(/-$/,''))}') ${KOR_VTIP[v.k].c}</li>`).join('');
  $('sgPhrases').innerHTML=R.ph.map(p=>`<div class="ph"><div class="pn">구절 ${p.k+1}</div><div class="pb"><div class="pl">${escH(p.ly||'(가사 없음)')}</div>
    <div class="pf">${p.flags.length?p.flags.map(k=>`<span class="tag ${SFLAG[k][0]}">${SFLAG[k][1]}</span>`).join(''):'<span class="tag good">문제 없음</span>'}${(p.mc||[]).map(m=>`<span class="tag mk ${m.ok==null?'':m.ok?'good':'warn'}" title="${escH(m.ev)}">${MARKS[m.k].s} ${m.ok==null?'· 스스로 확인':m.ok?'· 지킴':'· 덜 됨'}</span>`).join('')}</div></div>
    <div class="psc" style="color:${col(p.sc)}">${p.sc}</div><button class="btn sm icon" data-rep="${p.k}" title="이 구절만 반복" aria-label="구절 ${p.k+1} 반복"><svg class="i"><use href="#i-repeat"/></svg></button></div>`).join('');
  $('sgPhrases').querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{if(SG.cur.id!==s.id||!SG.cur.phrases[+b.dataset.rep]){sgClearResult();return toast('곡이 바뀌어 이 결과는 지웠어요. 다시 불러 주세요.','warn');}$('sgPhrase').value=b.dataset.rep;$('sgLoop').value='3';SG.last=null;sgRefresh();toast(`구절 ${+b.dataset.rep+1}만 3번 되풀이해요. 부르기를 누르세요.`,'good');});
  $('sgStatus').textContent=O.one;
  if(typeof chShowResult==='function')chShowResult(R,P,s);
  if($('sgRefBox'))$('sgRefBox').innerHTML='';
  if(partial){$('sgStatus').textContent=`${O.one} (중간에 멈춰서 기록은 하지 않았어요)`;return;}
  // 기록·선생님 맥락·오늘의 레슨
  const h=load('bc_hist',[]),gotC=P.notes.filter(n=>n.c!=null&&!n.miss);
  h.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:VOICES[$('voice').value].name,vw:'곡',n:s.choir?s.title.slice(0,14)+' '+CH_NAME[P.part||s.part]:s.title.slice(0,18),part:s.choir?P.part||s.part:undefined,sc:R.total,dur:+P.total.toFixed(1),
    c:gotC.length?Math.round(median(gotC.map(n=>n.c))):null,vr:null,ring:null,h:null,top:C.top?SFLAG[C.top][1]:'—'});store('bc_hist',h.slice(0,200));
  S.lastSong={곡:s.title,파트:s.choir?CH_NAME[P.part||s.part]:undefined,구절:$('sgPhrase').value==='all'?'전체':'구절 '+(+$('sgPhrase').value+1),조옮김:curShift(),빠르기:+$('sgTempo').value,총점:R.total,음정:R.pitch,박자:R.rhythm,레가토:R.legato,발성호흡:R.voice,
    구절별:R.ph.map(p=>({구절:p.k+1,가사:p.ly,점수:p.sc,문제:p.flags.map(k=>SFLAG[k][1]),'H1-H2':p.st.h1h2!=null?+p.st.h1h2.toFixed(1):null,울림대:p.st.ring!=null?+p.st.ring.toFixed(1):null,CPP:p.st.cpp!=null?+p.st.cpp.toFixed(2):null})),
    받침일찍닫음:(R.kor||[]).map(o=>({구절:o.k+1,가사:o.ly})),
    음별:P.notes.map(n=>({음:noteName(n.m),가사:n.ly,cent:n.c!=null?Math.round(n.c):null,점수:n.sc}))};
  S.lastSong.해석=R.ph.filter(p=>p.mc&&p.mc.length).map(p=>({구절:p.k+1,메모:p.memo||null,지시:p.mc.map(m=>({지시:MARKS[m.k].t,지킴:m.ok,근거:m.ev}))}));
  if(typeof nbAfterSong==='function')nbAfterSong(R,P,s);
  if(R.choir)S.lastSong.성가대=R.choir.summary;
  markLesson('song',{song:s.id,score:R.total,phrase:$('sgPhrase').value,part:s.choir?P.part||s.part:undefined});}
$('sgPlayMine').onclick=()=>{if(!SG.takeUrl)return toast('먼저 노래를 불러 주세요','warn');new Audio(SG.takeUrl).play();};
$('sgAsk').onclick=()=>{showTab('coach');$('chatIn').value='방금 부른 노래 결과를 보고, 어느 구절에서 무엇을 먼저 고쳐야 하는지, 왜 그런지, 그 구절을 어떤 순서로 연습하면 좋은지 알려 주세요.';$('chatIn').focus();};

/* ---------- 시범: 합성 목소리 / 피아노 ---------- */
function sgStopDemo(){if(SG.demoStop){SG.demoStop();SG.demoStop=null;}}
$('sgDemoPiano').onclick=()=>{sgStopDemo();const c=ensureCtx(),P=buildPlan(null),z=c.currentTime+0.15;
  const g=c.createGain();g.connect(S.master);const keep=S.master;S.master=g;P.notes.forEach(n=>pianoNote(c,n.m,z+n.x0,Math.max(0.15,(n.x1-n.x0)*0.95),0.3));S.master=keep;
  SG.demoStop=()=>{g.gain.setTargetAtTime(0,c.currentTime,0.03);setTimeout(()=>g.disconnect(),300);};demoCursor(P,z,c);};
$('sgDemoVoice').onclick=async()=>{sgStopDemo();const c=ensureCtx(),P=buildPlan(null),o=curOpt();
  $('sgStatus').textContent='모범 목소리를 만드는 중…';await sleep(30);
  const N=P.notes,root=Math.round(mean(N.map(n=>n.m)));let k=0;
  const fn=ts=>{while(k<N.length-1&&ts>=N[k].x1)k++;while(k>0&&ts<N[k].x0)k--;const n=N[k],u=Math.max(0,ts-n.x0),dur=n.x1-n.x0,nx=N[k+1];let midi=n.m,gain=1;
    const leg=nx&&nx.x0-n.x1<0.05&&!n.br;
    if(leg&&ts>n.x1-0.07){const x=Math.min(1,(ts-(n.x1-0.07))/0.07);midi=n.m+(nx.m-n.m)*(0.5-0.5*Math.cos(Math.PI*x));}
    if(ts<n.x0||ts>n.x1&&!leg)gain=0;
    if(!leg&&dur>0.2)gain*=Math.max(0,Math.min(1,(n.x1-ts)/(n.br?0.16:0.06)));
    if(k===0||N[k-1].x1<n.x0-0.05||N[k-1].br)gain*=Math.min(1,u/0.06);
    if(dur>1.2)gain*=0.8+0.25*Math.sin(Math.PI*Math.min(1,u/dur));
    gain*=Math.pow(10,(n.m-root)*0.5/20);
    return{midi,gain,vib:dur<0.35?0.25:(u<0.08?0:Math.min(1,(u-0.08)/0.25))};};
  const vw=SG.cur.vowel||o.vowel,z=c.currentTime+0.1;
  const buf=voiceBuffer(c,{kind:'good',midi:root,vowel:vw,voice:o.voice,dur:P.total+0.1,contour:fn,pk:'song-'+P.key+'-'+vw});
  const node=c.createBufferSource();node.buffer=buf;const vg=c.createGain();vg.gain.value=0.55;node.connect(vg);vg.connect(S.voiceBus||S.master);node.start(z);
  $('sgStatus').textContent=`모범 목소리 (${VOWEL_KO[vw]} 모음) · 앱이 만든 소리예요`;
  SG.demoStop=()=>{try{node&&node.stop&&node.stop();}catch(e){}};demoCursor(P,z,c);};
function demoCursor(P,z,c){SG.view=P;P.frames=[];cancelAnimationFrame(SG.draw);const step=()=>{const t=c.currentTime-z;drawLane(t);if(t<P.total+0.3&&!SG.running&&SG.demoStop)SG.draw=requestAnimationFrame(step);else if(!SG.running){SG.demoStop=null;sgRefresh();}};SG.draw=requestAnimationFrame(step);}

/* ---------- 악보 불러오기 ---------- */
function parseMidi(buf,fname){const d=new DataView(buf);let p=0;const str=n=>{let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(d.getUint8(p+i));p+=n;return s;};
  if(str(4)!=='MThd')throw new Error('미디 파일이 아니에요');const hl=d.getUint32(p);p+=4;const nt=d.getUint16(p+2),div=d.getUint16(p+4);p+=hl;
  if(div&0x8000)throw new Error('이 미디 파일은 시간을 적는 방식이 달라서 읽을 수 없어요');
  const dec=new TextDecoder('utf-8');let tempo=null,title='';const tracks=[],sigs=[];
  for(let k=0;k<nt&&p+8<=d.byteLength;k++){const id=str(4),len=d.getUint32(p);p+=4;const end=Math.min(d.byteLength,p+len);if(id!=='MTrk'){p=end;continue;}
    let tick=0,rs=0,name='';const on={},notes=[],ly5=[],ly1=[];
    const vlq=()=>{let v=0,b;do{b=d.getUint8(p++);v=(v<<7)|(b&0x7f);}while(b&0x80&&p<end);return v;};
    while(p<end){tick+=vlq();let st=d.getUint8(p);if(st<0x80)st=rs;else p++;
      if(st===0xFF){const ty=d.getUint8(p++),l=vlq(),s0=p;const txt=()=>dec.decode(new Uint8Array(buf,s0,l));
        if(ty===0x51&&tempo==null)tempo=60000000/((d.getUint8(s0)<<16)|(d.getUint8(s0+1)<<8)|d.getUint8(s0+2));
        else if(ty===0x58&&l>=2)sigs.push({tick,num:d.getUint8(s0),den:2**d.getUint8(s0+1)});
        else if(ty===0x05)ly5.push({tick,t:txt()});else if(ty===0x01){const t=txt();if(!t.startsWith('@'))ly1.push({tick,t});}
        else if(ty===0x03)name=txt();p=s0+l;continue;}
      if(st===0xF0||st===0xF7){p+=vlq();continue;}
      rs=st;const hi=st&0xF0,ch=st&0x0F;if(hi===0xC0||hi===0xD0){p+=1;continue;}
      const a=d.getUint8(p),b=d.getUint8(p+1),key=ch*128+a;p+=2;
      if(hi===0x90&&b>0)(on[key]=on[key]||[]).push(tick);
      else if(hi===0x80||(hi===0x90&&b===0)){const s=on[key]&&on[key].shift();if(s!=null&&ch!==9)notes.push({m:a,s,e:tick,ch});}}   // 10번 채널(드럼)은 버림
    p=end;if(!title&&name&&!notes.length)title=name;tracks.push({name,notes,ly:ly5.length?ly5:ly1});}
  // 박자표: 맨 앞이 못갖춘마디용 짧은 박자표면 그다음 박자표를 씀
  sigs.sort((a,b)=>a.tick-b.tick);let sig=sigs[0]||{tick:0,num:4,den:4},bar0=0;
  if(sigs[1]&&sig.tick===0&&sigs[1].tick===Math.round(meterOf(sig.num,sig.den)*div)&&(sigs[1].num!==sig.num||sigs[1].den!==sig.den)){bar0=sigs[1].tick/div;sig=sigs[1];}
  // 트랙 × 채널로 나눠 노래 줄 후보를 고름 (한 트랙에 여러 채널이 섞인 형식 0 파일 대비)
  const groups=[];tracks.forEach(t=>{const by={};t.notes.forEach(n=>(by[n.ch]=by[n.ch]||[]).push(n));Object.keys(by).forEach(ch=>groups.push({name:t.name,notes:by[ch],ly:t.ly}));});
  // 성가대: 노래 트랙이 4개(또는 이름이 S·A·T·B)면 트랙마다 한 파트
  const mono=ns=>{const ss=[...ns].sort((a,b)=>a.s-b.s||b.m-a.m),out=[];for(const n of ss){const l=out[out.length-1];if(l&&Math.abs(n.s-l.s)<div/16)continue;if(l&&l.e>n.s)l.e=n.s;out.push({...n});}
    return out.filter(n=>n.e-n.s>=div/10).map(n=>({m:n.m,t:n.s/div,d:(n.e-n.s)/div,ly:'',s:n.s}));};
  const PRX={S:/sop|소프라노/i,A:/alt|알토/i,T:/ten|테너/i,B:/bass|베이스/i},vocG=groups.filter(t=>t.notes.length>=4&&!/piano|organ|반주|피아노|오르간|drum/i.test(t.name));
  const byName={};vocG.forEach(t=>{const p=CH_PARTS.find(k=>PRX[k].test(t.name));if(p&&!byName[p])byName[p]=t;});
  const pick4=Object.keys(byName).length>=3?byName:vocG.length===4?Object.fromEntries([...vocG].sort((a,b)=>median(b.notes.map(n=>n.m))-median(a.notes.map(n=>n.m))).map((t,i)=>[CH_PARTS[i],t])):null;
  if(pick4){const parts={};const lyr0=(tracks.find(t=>t.ly.length)||{ly:[]}).ly;
    Object.entries(pick4).forEach(([p,t])=>{const ns=mono(t.notes),L=t.ly.length?t.ly:lyr0;L.forEach(x=>{const raw=x.t.replace(/[\/\r\n]/g,'').trim(),n=ns.find(n=>Math.abs(n.s-x.tick)<=div/6);if(n&&raw)n.ly=raw;});parts[p]=ns.map(({s,...n})=>n);});
    return{title:title||fname.replace(/\.[^.]+$/,''),bpm:Math.round(tempo||90),meter:meterOf(sig.num,sig.den),ts:sig.num+'/'+sig.den,bar0,parts,notes:parts[choirDefPart()]||Object.values(parts)[0]};}
  const cand=groups.filter(t=>t.notes.length>=4).map(t=>{const md=median(t.notes.map(n=>n.m)),sing=t.notes.filter(n=>n.m>=48&&n.m<=84).length;let ov=0;const ss=[...t.notes].sort((a,b)=>a.s-b.s);for(let i=1;i<ss.length;i++)if(ss[i].s<ss[i-1].e-div/8)ov++;
    const mono=1-ov/ss.length;return{t,score:sing*(0.5+0.5*mono)*(md>=55&&md<=84?1:0.35)*(1+Math.max(0,Math.min(1,(md-48)/36))*0.5)*(t.ly.length?1.6:1)*(/voice|vocal|sing|melod|sopran|tenor|alto|bass|voc|노래|성악/i.test(t.name)?1.5:1)};}).sort((a,b)=>b.score-a.score);
  if(!cand.length||!cand[0].score)throw new Error('노래 가락을 찾지 못했어요');const T=cand[0].t;
  // 겹치는 음(화음)은 가장 높은 음만 (멜로디)
  const ss=[...T.notes].sort((a,b)=>a.s-b.s||b.m-a.m),mel=[];for(const n of ss){const l=mel[mel.length-1];if(l&&Math.abs(n.s-l.s)<div/16){if(n.m>l.m){l.m=n.m;l.e=Math.max(l.e,n.e);}continue;}
    if(l&&l.e>n.s){if(n.m<l.m&&n.e<=l.e)continue;l.e=n.s;}mel.push({...n});}
  const lyr=T.ly.length?T.ly:(tracks.find(t=>t.ly.length)||{ly:[]}).ly;
  const notes=mel.filter(n=>n.e-n.s>=div/10).map(n=>({m:n.m,t:n.s/div,d:(n.e-n.s)/div,ly:'',s:n.s}));
  // 줄바꿈(\r \n)이 붙은 가사 = 그 음 뒤에서 숨. 앞에 붙은 \ / 는 앞 음 뒤에서 숨
  lyr.forEach(L=>{let raw=L.t;const lead=/^[\\/\r\n]/.test(raw),trail=/[\r\n]\s*$/.test(raw)||(!lead&&/[\r\n]/.test(raw));raw=raw.replace(/[\\/\r\n]/g,'').trim();
    let n=notes.find(n=>Math.abs(n.s-L.tick)<=div/6);if(n&&raw)n.ly=raw;
    const j=n?notes.indexOf(n):notes.findIndex(x=>x.s>L.tick);
    if(lead){const pj=(j<0?notes.length:j)-1;if(pj>=0)notes[pj].br=true;}
    if(trail){if(!n){const pj=(j<0?notes.length:j)-1;n=notes[pj];}if(n)n.br=true;}});
  return{title:title||(T.name&&!/track|트랙/i.test(T.name)?T.name:'')||fname.replace(/\.[^.]+$/,''),bpm:Math.round(tempo||90),meter:meterOf(sig.num,sig.den),ts:sig.num+'/'+sig.den,bar0,notes:notes.map(({s,...n})=>n)};}
function parseMusicXML(txt,fname){const x=new DOMParser().parseFromString(txt,'application/xml');if(x.querySelector('parsererror'))throw new Error('악보 파일(MusicXML)을 읽지 못했어요');
  const parts=[...x.querySelectorAll('part')];if(!parts.length)throw new Error('악보에 파트가 없어요');
  const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};let bpm=null,meter=null,ts=null;
  // opt.voice: 이 성부(voice)만 · opt.pick:'low'면 화음의 가장 낮은 음 · opt.real: <transpose>를 그대로 반영(성가대 파트는 실제 높이)
  let pkey=null,pm1=null;const readPart=(part,opt={})=>{let div=1,beat=0,voice0=opt.voice!=null?String(opt.voice):null,pend=[],pmemo='',tr=0,cn=null,cnOn=0,mi=0;pkey=null;pm1=null;const notes=[];
    const pitchOf=pt=>(+pt.querySelector('octave').textContent+1)*12+STEP[pt.querySelector('step').textContent.trim()]+(+(pt.querySelector('alter')||{textContent:0}).textContent)+tr;
    for(const meas of part.querySelectorAll(':scope > measure')){if(mi++===1)pm1=beat;for(const el of meas.children){const tg=el.tagName;
      if(tg==='attributes'){
        // <transpose>: 적힌 음 → 실제 음. 단 테너 높은음자리표의 한 옥타브(octave-change -1, chromatic -12)는 이 앱 방식대로 적힌 그대로 둠
        const tp=el.querySelector('transpose');if(tp){let ch=+((tp.querySelector('chromatic')||{}).textContent)||0,oc=+((tp.querySelector('octave-change')||{}).textContent)||0;if(!opt.real){if(oc===-1)oc=0;if(ch===-12&&!oc)ch=0;}tr=ch+12*oc;}
        const kf0=el.querySelector('key fifths');if(kf0&&pkey==null){const md=el.querySelector('key mode');pkey={f:(((+kf0.textContent+7*tr)%12)+18)%12-6,minor:!!(md&&/minor/i.test(md.textContent))};}const dv=el.querySelector('divisions');if(dv)div=+dv.textContent||1;
        const bt=el.querySelector('time > beats'),bty=el.querySelector('time > beat-type');if(bt&&!meter){const nb=String(bt.textContent).split('+').reduce((a,b)=>a+(parseInt(b)||0),0)||4,dn=bty?parseInt(bty.textContent)||4:4;meter=meterOf(nb,dn);ts=bt.textContent.trim()+'/'+dn;}}
      else if(tg==='direction'||tg==='sound'){const snd=tg==='sound'?el:el.querySelector('sound[tempo]');if(snd&&snd.getAttribute('tempo')&&!bpm)bpm=+snd.getAttribute('tempo');
        if(tg==='direction'){const add=k=>{if(k&&!pend.includes(k))pend.push(k);};el.querySelectorAll('dynamics > *').forEach(d=>add(mkKey(d.tagName)));
          el.querySelectorAll('wedge').forEach(w=>{const ty=w.getAttribute('type');add(ty==='crescendo'?'cresc':ty==='diminuendo'?'dim':null);});
          el.querySelectorAll('words').forEach(w=>{const tx=w.textContent.trim();if(!tx)return;const k=mkKey(tx)||mkKey(tx.split(/\s+/)[0]);if(k)add(k);else if(tx.length<=60)pmemo=(pmemo?pmemo+' / ':'')+tx;});}}
      else if(tg==='backup'){cn=null;beat-=(+el.querySelector('duration').textContent)/div;}
      else if(tg==='forward'){cn=null;beat+=(+el.querySelector('duration').textContent)/div;}
      else if(tg==='note'){if(el.querySelector('grace'))continue;
        // 화음(<chord/>)은 가장 높은 음을 멜로디로
        if(el.querySelector('chord')){const v=(el.querySelector('voice')||{textContent:'1'}).textContent,pt=el.querySelector('pitch');if(v===voice0&&pt&&cn&&Math.abs(cn.t-cnOn)<1e-3){const m=pitchOf(pt);if(opt.pick==='low'?m<cn.m:m>cn.m)cn.m=m;}continue;}
        cn=null;const dur=(+(el.querySelector('duration')||{textContent:0}).textContent)/div;
        const v=(el.querySelector('voice')||{textContent:'1'}).textContent;if(voice0==null)voice0=v;if(v!==voice0){beat+=dur;continue;}
        if(el.querySelector('rest')){beat+=dur;continue;}const pt=el.querySelector('pitch');if(!pt){beat+=dur;continue;}
        const m=pitchOf(pt);
        const tieStop=[...el.querySelectorAll('tie')].some(t=>t.getAttribute('type')==='stop'),last=notes[notes.length-1];
        if(tieStop&&last&&last.m===m&&Math.abs(last.t+last.d-beat)<0.02)last.d+=dur;
        else{const lt=el.querySelector('lyric text'),sy=el.querySelector('lyric syllabic');let ly=lt?lt.textContent.trim():'';if(ly&&sy&&/begin|middle/.test(sy.textContent))ly+='-';const nn={m,t:beat,d:dur,ly};if(pend.length)nn.mk=pend;if(pmemo)nn.memo=pmemo;pend=[];pmemo='';notes.push(nn);}
        if(el.querySelector('breath-mark'))notes[notes.length-1].br=true;cn=notes[notes.length-1];cnOn=beat;beat+=dur;}}}
    return notes;};
  // 성가대 4파트(S·A·T·B)로 읽히면 그것을 씀
  const ch=choirFromXML(x,parts,readPart,()=>({key:pkey,m1:pm1}));
  if(ch){const tt=x.querySelector('work-title')||x.querySelector('movement-title'),M=meter||4;
    return{title:(tt&&tt.textContent.trim())||fname.replace(/\.[^.]+$/,''),bpm:Math.round(bpm||80),meter:M,ts:ts||undefined,bar0:ch.m1!=null?((ch.m1%M)+M)%M:0,key:ch.key?ch.key.f:null,minor:ch.key?ch.key.minor:false,parts:ch.parts,notes:ch.parts[choirDefPart()]||ch.parts.S};}
  // 가사가 있는 파트(노래)를 먼저 고름
  const VRX={tenor:/ten|테너|^t\.?$/i,baritone:/bari|바리톤/i,bass:/bass|베이스|^b\.?$/i,soprano:/sop|소프라노|^s\.?$/i,mezzo:/mezzo|메조/i,alto:/alto|알토|^a\.?$/i}[$('voice').value];
  let best=null;for(const pt of parts){const ns=readPart(pt);if(ns.length<4)continue;const sp=x.querySelector(`score-part[id="${pt.getAttribute('id')}"] part-name`),nm=sp?sp.textContent.trim():'';
    const sc=ns.length*(ns.some(n=>n.ly)?3:1)*(median(ns.map(n=>n.m))>=55?1:0.5)*(VRX&&VRX.test(nm)?6:1);if(!best||sc>best.sc)best={ns,sc,nm,key:pkey,m1:pm1};}
  if(!best)throw new Error('노래 가락을 찾지 못했어요');
  const tt=x.querySelector('work-title')||x.querySelector('movement-title');
  const ttl=(tt&&tt.textContent.trim())||fname.replace(/\.[^.]+$/,''),kf=x.querySelector('key fifths');
  return{title:parts.length>1&&best.nm?ttl+' ('+best.nm+')':ttl,bpm:Math.round(bpm||80),meter:meter||4,ts:ts||undefined,bar0:best.m1!=null?((best.m1%(meter||4))+(meter||4))%(meter||4):0,key:best.key?best.key.f:(kf?+kf.textContent:null),minor:best.key?best.key.minor:false,notes:best.ns.filter(n=>n.d>0.05)};}
/* MusicXML → 성가대 4파트. 되는 경우:
   ① 파트 이름이 소프라노·알토·테너·베이스(S/A/T/B)  ② 한 보표에 두 파트(위 S·A, 아래 T·B)를 voice 1·2로 나눈 찬송가형
   ③ voice가 하나뿐인 화음 보표 2개 → 위 음 S/T, 아래 음 A/B.  네 줄을 못 만들면 null(단선율로 읽음). */
function choirFromXML(x,parts,readPart,meta){
  const pname=pt=>{const sp=x.querySelector(`score-part[id="${pt.getAttribute('id')}"] part-name`);return sp?sp.textContent.trim():'';};
  const KEYB=/piano|organ|pf\.?$|keyboard|반주|피아노|오르간|harp|guitar/i;
  const RX={S:/sop|소프라노|^s\.?$|^s[\s.,&\/+]/i,A:/alt|알토|^a\.?$|[\s.,&\/+]a\.?$/i,T:/ten|테너|^t\.?$|^t[\s.,&\/+]/i,B:/bass|베이스|^b\.?$|[\s.,&\/+]b\.?$/i};
  const streams=[];let m1=null,key=null;
  for(const pt of parts){const nm=pname(pt);
    const vs=[...new Set([...pt.querySelectorAll('note')].filter(n=>n.querySelector('pitch')&&!n.querySelector('grace')).map(n=>(n.querySelector('voice')||{textContent:'1'}).textContent.trim()))];
    for(const v of vs){const hi=readPart(pt,{voice:v,real:true}).filter(n=>n.d>0.05);const mt=meta();if(m1==null)m1=mt.m1;if(!key)key=mt.key;if(hi.length<4)continue;
      const nCh=[...pt.querySelectorAll('note')].filter(n=>n.querySelector('chord')&&(n.querySelector('voice')||{textContent:'1'}).textContent.trim()===v).length;
      const st={nm,keyb:KEYB.test(nm),ns:hi,med:median(hi.map(n=>n.m)),pt:pt.getAttribute('id'),v,chordy:nCh>=hi.length*0.3};streams.push(st);
      if(st.chordy){const lo=readPart(pt,{voice:v,pick:'low',real:true}).filter(n=>n.d>0.05);streams.push({...st,ns:lo,med:median(lo.map(n=>n.m)),low:true});}}}
  let cand=streams.filter(s=>!s.keyb);if(cand.length<2)cand=streams;
  const out={};
  // ① 이름으로 (한 파트에 두 이름이면 높은 줄=앞 이름)
  const named=cand.filter(s=>Object.values(RX).some(r=>r.test(s.nm)));
  if(named.length>=3){const byPt={};named.forEach(s=>(byPt[s.pt]=byPt[s.pt]||[]).push(s));
    Object.values(byPt).forEach(ss=>{const ps=CH_PARTS.filter(p=>RX[p].test(ss[0].nm));ss.sort((a,b)=>b.med-a.med);
      if(ps.length===1){if(!out[ps[0]])out[ps[0]]=ss[0].ns;}else ps.forEach((p,i)=>{if(ss[i]&&!out[p])out[p]=ss[i].ns;});});}
  // ②③ 이름이 없으면 음높이 순서로 네 줄
  if(Object.keys(out).length<4){let c4=cand;if(c4.length>4)c4=[...c4].sort((a,b)=>b.ns.length-a.ns.length).slice(0,4);
    if(c4.length===4){[...c4].sort((a,b)=>b.med-a.med).forEach((s,i)=>{out[CH_PARTS[i]]=s.ns;});}
    else if(Object.keys(out).length<3)return null;}
  // 테너가 높은음자리표 그대로(한 옥타브 위)로 읽혔으면 실제 높이로
  if(out.T&&out.A&&median(out.T.map(n=>n.m))>=median(out.A.map(n=>n.m)))out.T=out.T.map(n=>({...n,m:n.m-12}));
  // 가사가 소프라노에만 있으면 같은 박에 시작하는 다른 파트 음에도 붙임
  const lyS=CH_PARTS.map(p=>out[p]).find(ns=>ns&&ns.some(n=>n.ly));
  if(lyS)CH_PARTS.forEach(p=>{const ns=out[p];if(!ns||ns===lyS||ns.some(n=>n.ly))return;out[p]=ns.map(n=>{const s=lyS.find(q=>Math.abs(q.t-n.t)<0.01);return s&&s.ly?{...n,ly:s.ly}:{...n};});});
  return{parts:out,m1,key};}
function addMySong(o){if(o.parts){const ps={};CH_PARTS.forEach(p=>{if(o.parts[p]&&o.parts[p].length>=3)ps[p]=o.parts[p].slice(0,900);});
    if(Object.keys(ps).length>=2){o.parts=ps;o.notes=ps[choirDefPart()]||ps[Object.keys(ps)[0]];}else{o.notes=Object.values(ps)[0]||o.notes;delete o.parts;}}
  if(!o.notes||o.notes.length<3)return toast('음이 너무 적어요','warn');
  if(o.notes.length>900)o.notes=o.notes.slice(0,900);const mine=load('bc_songs',[]);const id='my-'+Date.now().toString(36);
  mine.unshift({id,key:o.key!=null?o.key:null,minor:!!o.minor,title:o.title.slice(0,60),sub:'내가 불러온 악보',bpm:Math.max(30,Math.min(220,o.bpm||80)),meter:+o.meter>0?+o.meter:4,ts:o.ts||undefined,bar0:o.bar0!=null?+o.bar0||0:(o.notes.bars&&o.notes.bars.length?o.notes.bars[0]:0),...(o.parts?{parts:Object.fromEntries(Object.entries(o.parts).map(([p,ns])=>[p,ns.map(n=>({...n}))])),sub:'내가 불러온 성가대 악보 · '+Object.keys(o.parts).map(p=>CH_NAME[p]).join('·')}:{notes:o.notes.map(n=>({...n}))})});store('bc_songs',mine.slice(0,30));
  loadSongs();fillSongSel(id);SG.last=null;toast(o.parts?`"${o.title.slice(0,30)}" · 성가대 ${Object.keys(o.parts).length}파트를 불러왔어요. 내 파트: ${CH_NAME[SG.cur.part]}`:`"${o.title.slice(0,30)}" · 음 ${o.notes.length}개, 구절 ${SG.cur.phrases.length}개를 불러왔어요`,'good',4000);}
$('sgFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(/\.mxl$/i.test(f.name))throw new Error('압축된 악보(.mxl)는 읽지 못해요. 악보 프로그램에서 "압축 안 된 MusicXML(.musicxml)"로 내보내 주세요');
    const o=/\.(mid|midi|kar)$/i.test(f.name)?parseMidi(await f.arrayBuffer(),f.name):parseMusicXML(await f.text(),f.name);addMySong(o);}
  catch(err){toast(err.message||'파일을 읽지 못했어요','bad',5000);}};
$('sgTxAdd').onclick=()=>{const ct=splitChoirText($('sgTx').value);
  if(ct){const parts={},bad=[];let bar0=null;CH_PARTS.forEach(p=>{if(!ct[p])return;const ns=parseSongText(ct[p]);bad.push(...(ns.bad||[]));if(ns.length)parts[p]=ns;if(bar0==null&&ns.bars.length)bar0=ns.bars[0];});
    if(bad.length)toast(`알아보지 못한 기호 ${bad.length}개를 건너뛰었어요: ${bad.slice(0,5).join(' ')}${bad.length>5?' …':''}`,'warn',5000);
    if(Object.values(parts).filter(ns=>ns.length>=3).length<2)return toast('성가대 곡은 [S] [A] [T] [B] 중 두 파트 이상에 음을 3개 이상씩 적어 주세요','warn');
    addMySong({title:$('sgTxTitle').value.trim()||'내 성가곡',bpm:+$('sgTxBpm').value||80,meter:4,bar0:bar0||0,parts});$('sgTx').value='';return;}
  const notes=parseSongText($('sgTx').value),bad=notes.bad||[];
  if(bad.length)toast(`알아보지 못한 기호 ${bad.length}개를 건너뛰었어요: ${bad.slice(0,5).join(' ')}${bad.length>5?' …':''}`,'warn',5000);
  if(notes.length<3)return toast('음을 3개 이상 적어 주세요. 예) C4:1:Ca D4:1:ro','warn');
  addMySong({title:$('sgTxTitle').value.trim()||'내 노래',bpm:+$('sgTxBpm').value||80,meter:4,notes});$('sgTx').value='';};
function renderMine(){const mine=SG.songs.filter(s=>s.mine);$('sgMine').innerHTML=mine.length?'<div class="hint" style="margin-top:14px">내 악보</div>'+mine.map(s=>`<div class="mine"><span>${escH(s.title)}</span><span class="hint">${s.notes.length}음</span><button class="btn sm ghost" data-del="${s.id}">지우기</button></div>`).join(''):'';
  $('sgMine').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('이 악보를 지울까요?'))return;store('bc_songs',load('bc_songs',[]).filter(x=>x.id!==b.dataset.del));store('ch_songs',load('ch_songs',[]).filter(x=>'ch-'+x.id!==b.dataset.del));if(typeof scDel==='function')scDel(b.dataset.del).catch(()=>{});loadSongs();fillSongSel();});}

/* =========================================================
   오늘 해 본 연습 — 오늘 실제로 한 횟수, 이어서 한 날 수
   ========================================================= */
const DAILY=[{k:'vz',t:'발성 연습',v:'stage'},{k:'breath',t:'호흡',v:'breath'},{k:'routine',t:'단계별 레슨',v:'routine'},{k:'song',t:'노래',v:'song'},{k:'take',t:'한 음 자세히',v:'studio'},{k:'mirror',t:'내 노래 고치기',v:'mirror'}];
const dayKey=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function markLesson(k,info){document.dispatchEvent(new CustomEvent('bc:done',{detail:{k,...(info||{})}}));const D=load('bc_daily',{}),t=dayKey();D[t]=D[t]||{};D[t][k]=(D[t][k]||0)+1;
  const ks=Object.keys(D).sort();if(ks.length>60)ks.slice(0,ks.length-60).forEach(x=>delete D[x]);store('bc_daily',D);
  renderDaily();}
function renderDaily(){const D=load('bc_daily',{}),today=D[dayKey()]||{};let streak=0;const d=new Date();
  if(!Object.keys(today).length)d.setDate(d.getDate()-1);
  while(D[dayKey(d)]&&Object.keys(D[dayKey(d)]).length){streak++;d.setDate(d.getDate()-1);}
  // 목표를 세지 않고, 오늘 칸에 쌓인 횟수(실제로 한 것)만 보여 준다
  const did=DAILY.filter(x=>(today[x.k]||0)>0);
  const html=`<div class="daily-h"><b>오늘 해 본 연습</b><span class="streak">${streak?`이어서 ${streak}일째`:'오늘 시작해요'}</span></div>`+
    `<p class="daily-sum">${did.length?did.map(x=>`${x.t} ${today[x.k]}번`).join(' · '):'오늘은 아직 연습하지 않았어요'}</p>`;
  ['dailyStudio','dailyHist','dailyHome'].forEach(id=>{const el=$(id);if(!el)return;el.innerHTML=html;el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));});}

/* ---------- 시작 ---------- */
function sgInit(){loadSongs();fillSongSel();renderDaily();$('sgGuide').value=load('bc_sg_guide','none');}
window.addEventListener('resize',()=>{if(!SG.running&&$('t-song').classList.contains('on'))sgRefresh();});
document.addEventListener('click',e=>{if(e.target.closest('#themeBtn,#themeBtn2'))setTimeout(()=>{laneColors();if(!SG.running)sgRefresh();},30);});
