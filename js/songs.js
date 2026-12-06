/* 벨칸토 코치 — 곡 연습: 악보 레인, 음·구절 채점, 구절 반복, 악보 불러오기(MusicXML·MIDI), 오늘의 레슨 */
"use strict";
/* =========================================================
   곡 데이터 — 적는 법: 음이름옥타브:박:가사  ( , = 숨 쉬는 곳 · r:박 = 쉼표 · _ = 앞 음절을 이어 부름 )
   공개 저작물(베토벤·실러)과 이 앱이 직접 지은 연습곡만 넣었습니다.
   ========================================================= */
const SONG_SRC=[
  {id:'v-legato',title:'연습곡 1 · 계단 레가토',sub:'아 모음으로 한 줄처럼 잇기',bpm:72,meter:4,vowel:'a',
   txt:`C4:1:아 D4:1:_ E4:1:_ F4:1:_ | G4:2:_ F4:1:_ E4:1:_ | D4:1:_ E4:1:_ F4:1:_ G4:1:_ | E4:4:_ ,
        G4:1:아 A4:1:_ G4:1:_ F4:1:_ | E4:1:_ F4:1:_ E4:1:_ D4:1:_ | C4:1:_ D4:1:_ E4:1:_ D4:1:_ | C4:4:_ ,`},
  {id:'v-vowels',title:'연습곡 2 · 마 메 미 모 무',sub:'모음이 바뀌어도 같은 자리에서 울리기',bpm:76,meter:4,
   txt:`G4:2:Ma E4:2:me | C4:2:mi E4:2:mo | G4:4:mu ,
        A4:2:Ma F4:2:me | D4:2:mi F4:2:mo | G4:4:mu ,
        E4:1:Ma F4:1:me G4:1:mi A4:1:mo | G4:1:mu F4:1:mo E4:1:mi D4:1:me | C4:4:Ma ,`},
  {id:'v-arp',title:'연습곡 3 · 아르페지오 도약',sub:'높은 음으로 뛸 때 음을 위에서 잡기',bpm:84,meter:3,vowel:'a',
   txt:`C4:1:아 E4:1:_ G4:1:_ | C5:2:_ B4:1:_ | A4:1:_ G4:1:_ F4:1:_ | E4:3:_ ,
        D4:1:아 F4:1:_ A4:1:_ | C5:2:_ B4:1:_ | G4:1:_ A4:1:_ B4:1:_ | C5:3:_ ,`},
  {id:'v-messa',title:'연습곡 4 · 긴 선 (메사 디 보체)',sub:'한 음을 4박씩: 여리게 → 세게 → 여리게',bpm:60,meter:4,vowel:'a',
   txt:`C4:4:아 , E4:4:아 , G4:4:아 , E4:2:아 D4:2:_ | C4:4:_ ,`},
  {id:'v-tenor',title:'테너 연습곡 · 파사지오 위로',sub:'테너용 · 실제 음높이 그대로(C4–A4) · 꼭대기는 "오"로 덮어서',bpm:66,meter:4,tenorAbs:true,
   txt:`C4:1:아 E4:1:_ G4:2:_ | F4:1:_ E4:1:_ D4:2:_ | E4:1:_ F4:1:_ G4:1:_ A4:1:오 | G4:4:_ ,
        {덮기} D4:1:아 F4:1:_ A4:2:오 | G4:1:_ F4:1:_ E4:2:아 | F4:1:_ G4:1:_ A4:2:오 | G4:2:_ F4:2:아 ,
        E4:1:아 D4:1:_ C4:1:_ E4:1:_ | D4:2:_ B3:2:_ | C4:4:_ ,`},
  {id:'freude',title:'환희의 송가 (Freude, schöner Götterfunken)',sub:'베토벤 교향곡 9번 · 실러 시 · 공개 저작물',bpm:100,meter:4,
   txt:`E4:1:Freu- E4:1:de, F4:1:schö- G4:1:ner | G4:1:Göt- F4:1:ter- E4:1:fun- D4:1:ken, | C4:1:Toch- C4:1:ter D4:1:aus E4:1:E- | E4:1.5:ly- D4:.5:si- D4:2:um, ,
        E4:1:Wir E4:1:be- F4:1:tre- G4:1:ten | G4:1:feu- F4:1:er- E4:1:trun- D4:1:ken, | C4:1:Himm- C4:1:li- D4:1:sche, E4:1:dein | D4:1.5:Hei- C4:.5:lig- C4:2:tum! ,
        {p} {레가토} D4:1:Dei- D4:1:ne E4:1:Zau- C4:1:ber | D4:1:bin- E4:.5:den F4:.5:_ E4:1:wie- C4:1:der, | D4:1:was E4:.5:die F4:.5:_ E4:1:Mo- D4:1:de | C4:1:streng D4:1:ge- G3:2:teilt; ,
        {f} {vib+} E4:1:al- E4:1:le F4:1:Men- G4:1:schen | G4:1:wer- F4:1:den E4:1:Brü- D4:1:der, | C4:1:wo C4:1:dein D4:1:sanf- E4:1:ter | D4:1.5:Flü- C4:.5:gel C4:2:weilt. ,`}
];

/* ---------- 해석 지시: 구절에 붙이는 표현 (성가대 곡·독창곡) ---------- */
const MARKS={
  'vib+':{s:'비브라토↑',t:'비브라토 살리기',chk:'vibUp',c:'감정을 실어 비브라토를 풍부하게. 목으로 떨지 말고 숨을 더 흘려 저절로 흔들리게.'},
  'vib-':{s:'직선음',t:'직선음 (비브라토 줄이기)',chk:'vibDown',c:'성가대에서 화음을 맞출 때. 숨은 그대로 흘리면서 흔들림만 줄이기. 목을 고정하지는 말 것.'},
  'p':{s:'p',t:'여리게',chk:'soft',c:'작게 내도 지지는 그대로. 숨을 줄이는 게 아니라 아끼는 것. 음정은 위에.'},
  'f':{s:'f',t:'세게',chk:'loud',c:'목으로 밀지 말고 공간을 넓히고 숨을 더. 크기보다 울림으로.'},
  'cresc':{s:'cresc.',t:'점점 세게',chk:'cresc',c:'구절 끝으로 갈수록 숨을 더 써서 키우기. 처음부터 크게 시작하지 않기.'},
  'dim':{s:'dim.',t:'점점 여리게',chk:'dim',c:'줄여도 소리가 끝까지 살아 있게. 숨을 놓지 말고 음정은 위에.'},
  '세로':{s:'세로로',t:'음을 세로로',c:'입꼬리를 옆으로 당기지 말고 입 안을 위아래로 길게. 모음이 납작해지지 않게.'},
  '덮기':{s:'덮기',t:'덮어서',c:'높은 음에서 모음을 좁혀 둥글게 ("아"→"어·오" 사이). 크기를 키우지 않기.'},
  '레가토':{s:'레가토',t:'레가토로 잇기',chk:'legato',c:'음 사이를 끊지 말고 모음으로 한 줄로. 자음은 짧게.'},
  '딕션':{s:'딕션',t:'가사 또렷이',c:'자음을 빠르고 분명하게, 모음은 길게. 뜻이 들리게.'},
  '숨':{s:'숨 깊게',t:'여기서 숨 깊게',c:'다음 구절이 깁니다. 이 구절 끝에서 낮고 넓게 들이쉬기.'}};
const MK_ALIAS={'vib':'vib+','vibrato':'vib+','비브라토':'vib+','비브+':'vib+','vib-':'vib-','straight':'vib-','senza vibrato':'vib-','직선음':'vib-','비브-':'vib-',
  'pp':'p','mp':'p','piano':'p','dolce':'p','여리게':'p','ff':'f','mf':'f','forte':'f','세게':'f','<':'cresc','crescendo':'cresc','점점세게':'cresc',
  '>':'dim','decresc':'dim','diminuendo':'dim','점점여리게':'dim','vertical':'세로','세로로':'세로','cover':'덮기','legato':'레가토','diction':'딕션','breath':'숨'};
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
function normSong(o){const s={...o};if(o.notes)s.notes=o.notes;else{const ns=parseSongText(o.txt||'');s.notes=ns;if(s.bar0==null&&ns.bars.length)s.bar0=ns.bars[0];}
  s.meter=+s.meter>0?+s.meter:4;s.bar0=+s.bar0||0;
  // 숨표 없이 쉼표로 끝난 곳, 0.5박 넘게 비는 곳도 구절 끝으로
  s.notes.forEach((n,i)=>{const nx=s.notes[i+1];if(!nx||nx.t-(n.t+n.d)>=0.5)n.br=true;});
  s.phrases=[];let st=0;s.notes.forEach((n,i)=>{if(n.br){s.phrases.push([st,i]);st=i+1;}});
  s.lo=Math.min(...s.notes.map(n=>n.m));s.hi=Math.max(...s.notes.map(n=>n.m));
  s.phMk=s.phrases.map(([a,b])=>{const mk=[],memo=[];for(let i=a;i<=b;i++){(s.notes[i].mk||[]).forEach(k=>{if(!mk.includes(k))mk.push(k);});if(s.notes[i].memo)memo.push(s.notes[i].memo);}return{mk,memo:memo.join(' / ')};});return s;}
function loadSongs(){SG.songs=[...SONG_SRC.map(normSong),...load('bc_songs',[]).map(x=>normSong({...x,mine:true}))];}

/* ---------- 조옮김: 성부 음역 안에 편하게 들어가도록 ---------- */
function autoShift(song){if(song.tenorAbs&&$('voice').value==='tenor')return 0;const V=VOICES[$('voice').value];const mid=(song.lo+song.hi)/2;
  let sh=Math.round(V.def+5-mid);sh=Math.min(sh,V.hi-2-song.hi);sh=Math.max(sh,V.lo+1-song.lo);return sh;}
const KEYN=['C','D♭','D','E♭','E','F','F#','G','A♭','A','B♭','B'];
function keyName(fifths,n,minor){return KEYN[(((fifths*7)%12+12+n+(minor?-3:0))%12+24)%12]+(minor?'단조':'장조');}
// 악보 조 기준: 남성은 높은음자리표 악보를 한 옥타브 아래로 부름
function scoreOct(song){const V=VOICES[$('voice').value];if(song.tenorAbs)return 0;return !V.female&&median(song.notes.map(n=>n.m))>=60?-12:0;}
function curShift(){const v=$('sgKey').value,a=autoShift(SG.cur);if(v&&v[0]==='o')return scoreOct(SG.cur)+(+v.slice(1));return v==='auto'?a:a+(+v);}
function fillKeySel(s){const k=$('sgKey'),prev=k.value||'auto',kn=n=>s.key!=null?' = '+keyName(s.key,n,s.minor):'';
  const a=autoShift(s),ak=v=>s.key!=null?' = '+keyName(s.key,a+v,s.minor):'';
  k.innerHTML='<optgroup label="내 음역에 맞춘 조에서"><option value="auto">자동'+ak(0)+'</option>'+[-5,-4,-3,-2,-1,1,2,3,4,5].map(v=>`<option value="${v}">자동 ${v>0?'+':''}${v} 반음${ak(v)}</option>`).join('')+'</optgroup>'+
    '<optgroup label="원래 악보 조에서">'+[0,1,2,3,4,5,6,-1,-2,-3,-4,-5].map(v=>`<option value="o${v}">${v?`악보 ${v>0?'+':''}${v} 반음`:'악보 조 그대로'}${kn(v)}</option>`).join('')+'</optgroup>';
  k.value=[...k.options].some(o=>o.value===prev)?prev:'auto';}
function vowelOf(ly,def){if(!ly)return def;const s=ly.toLowerCase();
  for(let i=s.length-1;i>=0;i--){const c=s.charCodeAt(i);
    if(c>=0xAC00&&c<=0xD7A3){const j=Math.floor(((c-0xAC00)%588)/28);return [0,2,9].includes(j)?'a':[13,17,18].includes(j)?'u':[16,19,20].includes(j)?'i':[4,6,8,11,12,14].includes(j)?'o':'e';}
    const ch=s[i];if('aä'.includes(ch))return ch==='ä'?'e':'a';if('eé'.includes(ch))return 'e';if('iíy'.includes(ch))return 'i';if('oö'.includes(ch))return 'o';if('uüù'.includes(ch))return 'u';}
  return def;}

/* ---------- 화면 채우기 ---------- */
function fillSongSel(keep){const sel=$('sgSel'),prev=keep||sel.value||load('bc_song','v-legato');
  sel.innerHTML='<optgroup label="연습곡">'+SG.songs.filter(s=>s.id.startsWith('v-')).map(s=>`<option value="${s.id}">${escH(s.title)}</option>`).join('')+'</optgroup>'+
    '<optgroup label="곡">'+SG.songs.filter(s=>!s.id.startsWith('v-')&&!s.mine).map(s=>`<option value="${s.id}">${escH(s.title)}</option>`).join('')+'</optgroup>'+
    (SG.songs.some(s=>s.mine)?'<optgroup label="내가 불러온 악보">'+SG.songs.filter(s=>s.mine).map(s=>`<option value="${s.id}">${escH(s.title)}</option>`).join('')+'</optgroup>':'');
  sel.value=SG.songs.some(s=>s.id===prev)?prev:SG.songs[0].id;pickSong();}
function sgClearResult(){SG.last=null;const sr=$('sgScrubRow');if(sr)sr.hidden=true;const b=$('sgBody'),e=$('sgEmpty'),ph=$('sgPhrases'),co=$('sgCoach');if(b)b.hidden=true;if(e)e.hidden=false;if(ph)ph.innerHTML='';if(co)co.innerHTML='';}
function pickSong(){const was=SG.cur&&SG.cur.id;SG.cur=SG.songs.find(s=>s.id===$('sgSel').value)||SG.songs[0];store('bc_song',SG.cur.id);const s=SG.cur;
  // 곡이 바뀌면 지난 곡의 결과·구절 목록을 지움 (옛 곡 구절을 반복하지 않게)
  if(was!==s.id&&!SG.running)sgClearResult();
  $('sgPhrase').innerHTML='<option value="all">전체</option>'+s.phrases.map(([a,b],i)=>{const ly=s.notes.slice(a,b+1).map(n=>n.ly).filter(Boolean).join(' ').replace(/- /g,'').slice(0,26);return `<option value="${i}">구절 ${i+1}${ly?' · '+escH(ly):''}</option>`;}).join('');
  fillKeySel(s);
  $('sgTitle').textContent=s.title;renderMine();renderInterp();sgRefresh();
  if(SG._scId!==s.id){SG._scId=s.id;if(typeof scRefresh==='function'){const bx=$('sgScoreBox');if(bx)bx.hidden=true;scRefresh(false);}}}
function renderInterp(){const s=SG.cur,el=$('sgInterp');if(!s||!el)return;const UM=userMarks(s.id);
  el.innerHTML=`<p class="hint" style="margin:8px 0">악보에 적힌 지시는 금색 테두리, 내가 붙인 지시는 금색으로 칠해집니다. 다시 누르면 꺼집니다. 메모는 부를 때 레인 아래에 뜹니다.</p>`+s.phrases.map(([a,b],k)=>{const sm=s.phMk[k]||{mk:[]},um=UM[k]||{},ly=s.notes.slice(a,b+1).map(n=>n.ly).filter(Boolean).join(' ').replace(/- /g,'').slice(0,34);
    return `<div class="mk-row"><div class="mk-h"><b>구절 ${k+1}</b><span class="hint">${escH(ly||'(가사 없음)')}${sm.memo?' · 악보 메모: '+escH(sm.memo):''}</span></div>
      <div class="mk-chips">${Object.keys(MARKS).map(x=>{const fromS=sm.mk.includes(x)&&!(um.off||[]).includes(x),mine=(um.m||[]).includes(x);return `<button class="chip${mine?' on':''}${fromS?' src':''}" data-k="${k}" data-m="${x}" title="${escH(MARKS[x].c)}">${MARKS[x].s}</button>`;}).join('')}</div>
      <input type="text" data-memo="${k}" maxlength="120" placeholder="이 구절 메모 (예: 여기서 감정 최고조, 음을 세로로)" value="${escH(um.memo||'')}"></div>`;}).join('');
  const save=f=>{const A=load('bc_marks',{}),M=A[s.id]=A[s.id]||{};f(M);store('bc_marks',A);SG.last=null;sgRefresh();};
  el.querySelectorAll('[data-m]').forEach(bt=>bt.onclick=()=>{const k=+bt.dataset.k,x=bt.dataset.m,fromS=(s.phMk[k]||{mk:[]}).mk.includes(x);
    save(M=>{const u=M[k]=M[k]||{};u.m=u.m||[];u.off=u.off||[];
      if(fromS){const j=u.off.indexOf(x);if(j>=0)u.off.splice(j,1);else u.off.push(x);}else{const j=u.m.indexOf(x);if(j>=0)u.m.splice(j,1);else u.m.push(x);}});renderInterp();});
  el.querySelectorAll('[data-memo]').forEach(inp=>inp.onchange=()=>save(M=>{const u=M[+inp.dataset.memo]=M[+inp.dataset.memo]||{};u.memo=inp.value.trim().slice(0,120);}));}
function sgRefresh(){if(!SG.cur)return;const s=SG.cur,sh=curShift();
  const kv=$('sgKey').value,ko=kv&&kv[0]==='o';
  $('sgMeta').textContent=`${s.sub?s.sub+' · ':''}${ko?`악보 조${s.key!=null?' '+keyName(s.key,+kv.slice(1),s.minor):''} ${+kv.slice(1)?(+kv.slice(1)>0?'+':'')+kv.slice(1)+' 반음':'그대로'}${scoreOct(s)?' (한 옥타브 아래)':''}`:`${VOICES[$('voice').value].name}에 맞춰 ${sh>0?'+':''}${sh} 반음`} · 첫 음 ${noteName(s.notes[0].m+sh)} · 음역 ${noteName(s.lo+sh)}–${noteName(s.hi+sh)} · ${s.ts||s.meter+'박자'} ♩=${Math.round(s.bpm*+$('sgTempo').value)}`;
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
  return{key:[s.id,sh,spb,pv,JSON.stringify(phrases.map(p=>p.mk))].join('|'),notes,phrases,spb,meter:s.meter,bu:beatUnit(s),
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
  const lo=Math.min(...P.notes.map(n=>n.m))-3,hi=Math.max(...P.notes.map(n=>n.m))+3,top=58,bot=H-30,rowH=(bot-top)/(hi-lo);
  const y=m=>bot-(m-lo)*rowH,pps=Math.max(70,Math.min(150,W/7)),px=W*0.26,X=s=>px+(s-t)*pps;
  // 음 줄
  const used=new Set(P.notes.map(n=>n.m));g.font='600 11px Pretendard Variable, sans-serif';g.textBaseline='middle';
  for(let m=Math.ceil(lo);m<=hi;m++){const yy=y(m);g.strokeStyle=m%12===0?LC.line2:LC.line;g.lineWidth=1;g.beginPath();g.moveTo(46,yy);g.lineTo(W,yy);g.stroke();
    if(used.has(m)||m%12===0){g.fillStyle=used.has(m)?LC.text2:LC.text3;g.fillText(noteName(m),8,yy);}}
  // 마디 줄
  const bar=P.spb*P.meter,b0=P.bar0x||0;for(let k=Math.floor((t-px/pps-b0)/bar);b0+k*bar<t+(W-px)/pps;k++){const xx=X(b0+k*bar);if(xx<46)continue;g.strokeStyle=LC.line;g.beginPath();g.moveTo(xx,top-6);g.lineTo(xx,bot+6);g.stroke();}
  // 음표
  g.textBaseline='alphabetic';
  P.notes.forEach(n=>{const x0=X(n.x0),x1=X(n.x1);if(x1<46||x0>W)return;const yy=y(n.m),h=Math.max(8,rowH*0.72),cur=t>=n.x0&&t<n.x1;
    rr(g,Math.max(46,x0+1),yy-h/2,Math.max(4,x1-Math.max(46,x0+1)-2),h,5);
    if(n.sc!=null){g.fillStyle=scCol(n.sc);g.globalAlpha=0.85;}else if(cur){g.fillStyle=LC.gold;g.globalAlpha=1;}else{g.fillStyle=LC.gold;g.globalAlpha=t>n.x1?0.18:0.34;}
    g.fill();g.globalAlpha=1;if(cur){g.strokeStyle=LC.gold;g.lineWidth=2;g.stroke();}
    if(n.ly&&x0>=40){g.fillStyle=cur?LC.text:LC.text2;g.font=(cur?'750 ':'600 ')+'12.5px Pretendard Variable, sans-serif';g.fillText(n.ly,x0+3,yy+h/2+14);}
    if(n.br&&x1<W-10){g.strokeStyle=LC.text3;g.lineWidth=1.6;g.beginPath();g.moveTo(x1-1,top-18);g.lineTo(x1+3,top-10);g.lineTo(x1+7,top-18);g.stroke();}});
  // 해석 지시 (구절 첫 음 위)
  g.font='750 11.5px Pretendard Variable, sans-serif';P.phrases.forEach(ph=>{if(!ph.mk.length&&!ph.memo)return;const x=X(P.notes[ph.i0].x0);if(x>W||X(P.notes[ph.i1].x1)<46)return;
    g.fillStyle=LC.gold;g.fillText(ph.mk.map(k=>MARKS[k].s).join(' · ')+(ph.memo?' ✎':''),Math.max(48,x+2),22);});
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
const SFLAG={pressed:['bad','목 눌림'],breathy:['bad','바람 섞임'],short:['bad','끝 음 못 버팀'],flatEnd:['warn','끝에서 처짐'],leap:['warn','도약 음 모자람'],gap:['warn','음 사이 끊김'],late:['warn','늦게 들어감'],early:['warn','먼저 들어감'],ring:['warn','울림 약함'],sharp:['warn','음이 뜸'],flat:['warn','음이 처짐']};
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
  if(st.h1h2!=null&&st.h1h2<-2&&(rawC==null||rawC<5))flags.push('pressed');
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
      if(M.chk==='vibUp'||M.chk==='vibDown'){const v=noteVib(ns,fr,Z);if(!v)ev='1초 가까이 끄는 긴 음이 없어 재지 못했어요';else{ok=M.chk==='vibUp'?v.ext>=35:v.ext<25;ev=`흔들림 ±${v.ext.toFixed(0)} cent${v.rate?` · 초당 ${v.rate.toFixed(1)}회`:''} (목표 ${M.chk==='vibUp'?'±35 이상':'±25 미만'})`;}}
      else if(M.chk==='soft'||M.chk==='loud'){const me=dbs[i],oth=dbs.filter((d,j)=>j!==i&&d!=null);if(me==null||!oth.length)ev='다른 구절과 비교해야 해요. "전체"로 부르면 잽니다';else{const d=me-median(oth);ok=M.chk==='soft'?d<=-3:d>=3;ev=`다른 구절보다 ${d>=0?'+':''}${d.toFixed(1)} dB (목표 ${M.chk==='soft'?'−3 dB 이하':'+3 dB 이상'})`;}}
      else if(M.chk==='cresc'||M.chk==='dim'){const w=phDb(ns,fr,Z);if(w.length<15)ev='소리가 짧아 재지 못했어요';else{const q=Math.floor(w.length/3),d=mean(w.slice(-q).map(f=>f.db))-mean(w.slice(0,q).map(f=>f.db));ok=M.chk==='cresc'?d>=3:d<=-3;ev=`처음→끝 ${d>=0?'+':''}${d.toFixed(1)} dB (목표 ${M.chk==='cresc'?'+3 dB 이상':'−3 dB 이하'})`;}}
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
  const R={total,pitch,rhythm,legato,voice,ph,missed:P.notes.filter(n=>n.miss).length};checkMarks(P,R,fr,Z);return R;}

/* ---------- 선생님 말 ---------- */
const SFIX={
  pressed:'목을 눌러서 구절을 밀고 있습니다. 구절 첫 음을 "하" 하고 한숨 쉬듯 가볍게 시작하고, 크게 내기보다 길게 내는 데 숨을 쓰세요. 같은 구절을 립트릴이나 "응" 허밍으로 먼저 불러 본 뒤 모음으로 바꾸면 목이 풀립니다.',
  breathy:'소리에 바람이 섞입니다. 성대가 끝까지 붙어 있지 못하는 것입니다. 구절을 작은 소리로라도 또렷하게 "이"로 불러 본 뒤 가사로 돌아오세요. 숨을 많이 내보내는 것이 아니라 숨을 아끼는 느낌이 맞습니다.',
  short:'구절의 끝 음을 끝까지 버티지 못합니다. 숨이 모자란 것은 들숨이 얕거나 앞에서 숨을 많이 써 버렸다는 뜻입니다. 구절 앞에서 옆구리와 등이 넓어지게 들이쉬고, 첫 음을 너무 크게 쓰지 말고, 끝 음까지 갈비뼈를 열어 둔 채로 버티세요.',
  flatEnd:'구절 끝에서 음이 처집니다. 지지가 풀리는 순간입니다. 끝 음일수록 "아직 반 남았다"는 느낌으로 숨의 흐름을 유지하고, 음을 위에서 생각하세요.',
  leap:'높은 음으로 뛸 때 음이 모자랍니다. 뛰기 전 음에서 이미 다음 음의 높이를 머릿속에 그리고, 턱을 들지 말고 입 안(목젖 쪽)을 세로로 여세요. 아래에서 밀어 올리지 말고 위에서 내려 앉히는 느낌입니다.',
  gap:'음과 음 사이가 끊깁니다. 레가토는 모음을 끊지 않고 한 줄로 잇는 것입니다. 자음은 짧게, 모음은 길게. 같은 구절을 가사 없이 "아"나 "우"로만 이어 부른 다음 가사를 얹으세요.',
  late:'들어가는 박이 조금씩 늦습니다. 박 바로 앞에서 숨을 들이쉬고, 들숨이 끝나는 순간이 곧 소리의 시작이 되도록 연습하세요.',
  early:'박보다 먼저 들어갑니다. 서두르지 말고, 앞 박에서 숨을 다 들이쉰 뒤 박에 맞춰 시작하세요.',
  ring:'소리에 성악적 울림이 약합니다. 입을 옆으로 벌리지 말고 하품 직전처럼 입 안을 넓히고, "니" 같은 앞쪽 모음으로 먼저 울림을 찾은 뒤 가사로 옮기세요.',
  sharp:'구절 전체가 조금 높게 뜹니다. 힘을 빼고 소리를 앞으로 밀지 마세요. 피아노 음을 먼저 듣고 중심에 내려앉히세요.',
  flat:'구절 전체가 조금 낮게 처집니다. 숨의 흐름이 약할 때 생깁니다. 소리를 위에서 생각하고, 모음을 밝게 유지하세요.'};
const SPRIO=['pressed','short','breathy','leap','flatEnd','gap','flat','sharp','late','early','ring'];
function songCoach(R,P){const cnt={};R.ph.forEach(p=>p.flags.forEach(k=>(cnt[k]=cnt[k]||[]).push(p.k+1)));
  const top=SPRIO.find(k=>cnt[k]);const best=[...R.ph].sort((a,b)=>b.sc-a.sc)[0],worst=[...R.ph].sort((a,b)=>a.sc-b.sc)[0];
  let t='';
  if(R.missed>P.notes.length*0.4)t+=`<p><b>소리가 많이 잡히지 않았습니다.</b> 마이크 가까이에서 조금 더 크게 불러 주세요. 화면의 줄을 따라 가사를 부르면 됩니다.</p>`;
  if(top)t+=`<p><b>가장 먼저 고칠 것 — ${SFLAG[top][1]}</b> (구절 ${cnt[top].join('·')})<br>${SFIX[top]}</p>`;
  else if(R.total>=80)t+=`<p><b>잘 불렀습니다.</b> 음정·레가토·발성에서 뚜렷한 문제가 보이지 않습니다. 이제 빠르기를 원래대로 올리거나, 한 반음 올려서 불러 보세요.</p>`;
  else t+=`<p><b>음정을 더 정확히.</b> 색이 빨갛게 나온 음을 먼저 피아노로 듣고 그 구절만 반복해 보세요.</p>`;
  const miss=R.ph.flatMap(p=>(p.mc||[]).filter(m=>m.ok===false).map(m=>({...m,ph:p.k+1})));
  if(R.interp)t+=`<p><b>해석 ${R.interp.ok}/${R.interp.n} 지킴.</b>${miss.length?' '+miss.slice(0,2).map(m=>`구절 ${m.ph}의 "${MARKS[m.k].t}"가 덜 됐어요 (${m.ev}). ${MARKS[m.k].c}`).join(' '):' 붙여 둔 표현 지시를 소리로 지켰어요.'}</p>`;
  if(R.ph.length>1&&best&&worst&&best.k!==worst.k)t+=`<p class="hint" style="margin:6px 0 0">가장 좋은 구절은 ${best.k+1}(${best.sc}점), 가장 약한 구절은 ${worst.k+1}(${worst.sc}점)입니다. 아래에서 약한 구절만 반복할 수 있습니다.</p>`;
  return{html:t,top};}

/* ---------- 부르기 ---------- */
const SG_CTRL=['sgSel','sgPhrase','sgKey','sgTempo','sgGuide','sgLoop','sgDemoVoice','sgDemoPiano','sgFile','sgTxAdd','scRead','scAttach','scRemove'];
async function songRun(){if(SG.running||!runLock('곡 연습'))return;try{await songRunInner();}finally{runFree('곡 연습');SG.running=false;S.sink=null;SG_CTRL.forEach(id=>$(id).disabled=false);$('sgStart').disabled=false;$('sgStop').disabled=true;}}
async function songRunInner(){if(!await ensureMic())return;sgStopDemo();await ctxReady();const song=SG.cur;SG_CTRL.forEach(id=>$(id).disabled=true);
  const loops=+$('sgLoop').value;SG.running=true;$('sgStart').disabled=true;$('sgStop').disabled=false;$('sgScrubRow').hidden=true;
  for(let rep=0;rep<loops&&SG.running;rep++){
    const c=ensureCtx(),P=buildPlan(null),spb=P.spb,bar=P.meter*spb,u=(P.bu||1)*spb,b0=P.bar0x||0,t0=c.currentTime+0.3;
    // 마디 박 격자(곡의 진짜 첫 마디 기준)에 맞춰 클릭: 마디 첫 박만 강하게
    const clicks=(x0,x1,at)=>{for(let k=Math.floor((x0-b0)/bar);b0+k*bar<x1;k++)for(let i=0;i*u<bar-1e-6;i++){const x=b0+k*bar+i*u;if(x>=x0-1e-6&&x<x1-1e-6)clickSound(c,at+x,i===0);}};
    const xs=b0+Math.floor((-bar*0.7-b0)/bar)*bar;   // 준비 박: 첫 음 앞 0.7마디 이상 떨어진 마디 첫 박부터
    const z=t0-xs,gd=$('sgGuide').value;clicks(xs,0,z);
    if(gd!=='none')P.notes.forEach(n=>pianoNote(c,n.m,z+n.x0,Math.max(0.15,(n.x1-n.x0)*0.92),gd==='soft'?0.12:0.24));
    else clicks(0,P.total,z);
    const off=ctxOffset(c);P.zero=z+off;SG.plan=P;SG.view=P;
    const fr=[];SG.frames=fr;
    try{SG.chunks=[];SG.mr=new MediaRecorder(S.stream);SG.mr.ondataavailable=e=>SG.chunks.push(e.data);const mrP=P,mrC=SG.chunks;SG.mr.onstop=()=>{const u=URL.createObjectURL(new Blob(mrC,{type:SG.mr.mimeType}));mrP.takeUrl=u;SG.takeUrl=u;(SG.urls=SG.urls||[]).push(u);while(SG.urls.length>3)URL.revokeObjectURL(SG.urls.shift());};SG.mr.start();}catch(e){SG.mr=null;}
    $('sgStatus').textContent=loops>1?`${rep+1}번째 — 박을 세고 들어갑니다`:'박을 세고 들어갑니다';
    const tEnd=P.zero+P.total+0.5;
    S.abort=false;S.sink=(f,now)=>{const x=f.t-P.zero,n=P.notes.find(n=>x>=n.x0&&x<n.x1);fr.push(f);
      P.frames.push({x,voiced:f.voiced,mm:f.voiced?hzToMidi(f.f0):null,tg:n?n.m:null});};
    await new Promise(res=>{const step=()=>{const now=performance.now()/1000,t=now-P.zero;
        P.notes.forEach(n=>{if(n.sc==null&&t>n.x1+0.12)Object.assign(n,scoreNote(n,fr,P.zero));});
        drawLane(t);const n=P.notes.find(n=>t>=n.x0&&t<n.x1);
        if(n){const lf=fr.slice(-4).filter(f=>f.voiced);if(lf.length){const cc=median(lf.map(f=>frameCents(f,n.m)));$('sgNow').textContent=`${noteName(n.m)} · ${cc>=0?'+':''}${cc.toFixed(0)} cent ${Math.abs(cc)<=25?'좋아요':cc>0?'▼ 조금 내려요':'▲ 조금 올려요'}`;}else $('sgNow').textContent=`${noteName(n.m)} · 소리를 내세요`;}
        else if(t<0)$('sgNow').textContent='준비…';
        if(t>-0.05&&t<0.3)$('sgStatus').textContent='부르세요!';
        if(now>=tEnd||!SG.running||S.abort){S.sink=null;res();return;}SG.raf=requestAnimationFrame(step);};SG.raf=requestAnimationFrame(step);});
    if(SG.mr&&SG.mr.state!=='inactive')SG.mr.stop();
    if(!SG.running&&P.notes.filter(n=>n.sc!=null).length<2)break;
    const R=evalRun(P,fr,P.zero);showSongResult(R,P,!SG.running,song);await sleep(rep<loops-1?900:0);}
  SG.running=false;$('sgStart').disabled=false;$('sgStop').disabled=true;S.sink=null;
  if(SG.last&&matchMedia('(max-width:820px)').matches)$('sgResult').scrollIntoView({behavior:'smooth',block:'start'});
  if(SG.last){$('sgScrubRow').hidden=false;const sc=$('sgScrub');sc.min=-1;sc.max=(SG.last.plan.total+0.5).toFixed(2);sc.value=Math.min(+sc.max,SG.last.plan.total*0.5).toFixed(2);SG.view=SG.last.plan;drawLane(+sc.value);}}
$('sgGuide').addEventListener('change',()=>store('bc_sg_guide',$('sgGuide').value));
$('sgStart').onclick=songRun;$('sgStop').onclick=()=>{SG.running=false;S.abort=true;$('sgStatus').textContent='멈췄습니다.';};
$('sgScrub').oninput=e=>{if(SG.last&&!SG.running){SG.view=SG.last.plan;drawLane(+e.target.value);}};

function showSongResult(R,P,partial,song){const s=song||SG.cur,key=P.key,prev=SG.prev[key];SG.prev[key]=R.total;SG.last={R,plan:P};
  $('sgEmpty').hidden=true;$('sgBody').hidden=false;$('sgWhen').textContent=new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});
  const col=v=>v==null?'':v>=80?'var(--green)':v>=55?'var(--gold)':'var(--rose)';
  $('sgScore').textContent=R.total;$('sgScore').style.color=col(R.total);
  $('sgDelta').textContent=prev!=null?(R.total>=prev?`지난번보다 +${R.total-prev}점`:`지난번보다 ${R.total-prev}점`):'';
  [['sgPitch',R.pitch],['sgRhythm',R.rhythm],['sgLegato',R.legato],['sgVoice',R.voice]].forEach(([id,v])=>{$(id).textContent=v==null?'–':v;$(id).style.color=col(v);});
  const C=songCoach(R,P);$('sgCoach').innerHTML=C.html;
  $('sgPhrases').innerHTML=R.ph.map(p=>`<div class="ph"><div class="pn">구절 ${p.k+1}</div><div class="pb"><div class="pl">${escH(p.ly||'(가사 없음)')}</div>
    <div class="pf">${p.flags.length?p.flags.map(k=>`<span class="tag ${SFLAG[k][0]}">${SFLAG[k][1]}</span>`).join(''):'<span class="tag good">문제 없음</span>'}${(p.mc||[]).map(m=>`<span class="tag mk ${m.ok==null?'':m.ok?'good':'warn'}" title="${escH(m.ev)}">${MARKS[m.k].s} ${m.ok==null?'· 스스로':m.ok?'✓':'✗'}</span>`).join('')}</div></div>
    <div class="psc" style="color:${col(p.sc)}">${p.sc}</div><button class="btn sm icon" data-rep="${p.k}" title="이 구절만 반복" aria-label="구절 ${p.k+1} 반복"><svg class="i"><use href="#i-repeat"/></svg></button></div>`).join('');
  $('sgPhrases').querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{if(SG.cur.id!==s.id||!SG.cur.phrases[+b.dataset.rep]){sgClearResult();return toast('곡이 바뀌어 이 결과는 지웠어요. 다시 불러 주세요.','warn');}$('sgPhrase').value=b.dataset.rep;$('sgLoop').value='3';SG.last=null;sgRefresh();toast(`구절 ${+b.dataset.rep+1}을 3번 반복합니다. 부르기를 누르세요.`,'good');});
  $('sgStatus').textContent=`${R.total}점 — ${C.top?SFLAG[C.top][1]+'부터 고쳐 봐요':'잘했어요'}`;
  if($('sgRefBox'))$('sgRefBox').innerHTML='';
  if(partial){$('sgStatus').textContent=`${R.total}점 — 중간에 멈춰서 기록·코스 체크는 하지 않았어요`;return;}
  // 기록·선생님 맥락·오늘의 레슨
  const h=load('bc_hist',[]),gotC=P.notes.filter(n=>n.c!=null&&!n.miss);
  h.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:VOICES[$('voice').value].name,vw:'곡',n:s.title.slice(0,18),sc:R.total,dur:+P.total.toFixed(1),
    c:gotC.length?Math.round(median(gotC.map(n=>n.c))):null,vr:null,ring:null,h:null,top:C.top?SFLAG[C.top][1]:'—'});store('bc_hist',h.slice(0,200));
  S.lastSong={곡:s.title,구절:$('sgPhrase').value==='all'?'전체':'구절 '+(+$('sgPhrase').value+1),조옮김:curShift(),빠르기:+$('sgTempo').value,총점:R.total,음정:R.pitch,박자:R.rhythm,레가토:R.legato,발성호흡:R.voice,
    구절별:R.ph.map(p=>({구절:p.k+1,가사:p.ly,점수:p.sc,문제:p.flags.map(k=>SFLAG[k][1]),'H1-H2':p.st.h1h2!=null?+p.st.h1h2.toFixed(1):null,울림대:p.st.ring!=null?+p.st.ring.toFixed(1):null,CPP:p.st.cpp!=null?+p.st.cpp.toFixed(2):null})),
    음별:P.notes.map(n=>({음:noteName(n.m),가사:n.ly,cent:n.c!=null?Math.round(n.c):null,점수:n.sc}))};
  S.lastSong.해석=R.ph.filter(p=>p.mc&&p.mc.length).map(p=>({구절:p.k+1,메모:p.memo||null,지시:p.mc.map(m=>({지시:MARKS[m.k].t,지킴:m.ok,근거:m.ev}))}));
  if(typeof nbAfterSong==='function')nbAfterSong(R,P,s);
  markLesson('song',{song:s.id,score:R.total,phrase:$('sgPhrase').value});}
$('sgPlayMine').onclick=()=>{if(!SG.takeUrl)return toast('먼저 노래를 불러 주세요','warn');new Audio(SG.takeUrl).play();};
$('sgAsk').onclick=()=>{showTab('coach');$('chatIn').value='방금 곡 연습 결과를 보고, 어느 구절의 무엇을 먼저 고쳐야 하는지와 그 이유, 그리고 그 구절을 연습하는 순서를 알려 주세요.';$('chatIn').focus();};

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
  $('sgStatus').textContent=`모범 목소리 (${VOWEL_KO[vw]} 모음) — 앱이 합성한 소리입니다`;
  SG.demoStop=()=>{try{node&&node.stop&&node.stop();}catch(e){}};demoCursor(P,z,c);};
function demoCursor(P,z,c){SG.view=P;P.frames=[];cancelAnimationFrame(SG.draw);const step=()=>{const t=c.currentTime-z;drawLane(t);if(t<P.total+0.3&&!SG.running&&SG.demoStop)SG.draw=requestAnimationFrame(step);else if(!SG.running){SG.demoStop=null;sgRefresh();}};SG.draw=requestAnimationFrame(step);}

/* ---------- 악보 불러오기 ---------- */
function parseMidi(buf,fname){const d=new DataView(buf);let p=0;const str=n=>{let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(d.getUint8(p+i));p+=n;return s;};
  if(str(4)!=='MThd')throw new Error('MIDI 파일이 아닙니다');const hl=d.getUint32(p);p+=4;const nt=d.getUint16(p+2),div=d.getUint16(p+4);p+=hl;
  if(div&0x8000)throw new Error('이 MIDI의 시간 형식(SMPTE)은 읽을 수 없습니다');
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
  const cand=groups.filter(t=>t.notes.length>=4).map(t=>{const md=median(t.notes.map(n=>n.m)),sing=t.notes.filter(n=>n.m>=48&&n.m<=84).length;let ov=0;const ss=[...t.notes].sort((a,b)=>a.s-b.s);for(let i=1;i<ss.length;i++)if(ss[i].s<ss[i-1].e-div/8)ov++;
    const mono=1-ov/ss.length;return{t,score:sing*(0.5+0.5*mono)*(md>=55&&md<=84?1:0.35)*(1+Math.max(0,Math.min(1,(md-48)/36))*0.5)*(t.ly.length?1.6:1)*(/voice|vocal|sing|melod|sopran|tenor|alto|bass|voc|노래|성악/i.test(t.name)?1.5:1)};}).sort((a,b)=>b.score-a.score);
  if(!cand.length||!cand[0].score)throw new Error('노래 줄을 찾지 못했습니다');const T=cand[0].t;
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
function parseMusicXML(txt,fname){const x=new DOMParser().parseFromString(txt,'application/xml');if(x.querySelector('parsererror'))throw new Error('MusicXML을 읽지 못했습니다');
  const parts=[...x.querySelectorAll('part')];if(!parts.length)throw new Error('악보 파트가 없습니다');
  const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};let bpm=null,meter=null,ts=null;
  let pkey=null,pm1=null;const readPart=part=>{let div=1,beat=0,voice0=null,pend=[],pmemo='',tr=0,cn=null,cnOn=0,mi=0;pkey=null;pm1=null;const notes=[];
    const pitchOf=pt=>(+pt.querySelector('octave').textContent+1)*12+STEP[pt.querySelector('step').textContent.trim()]+(+(pt.querySelector('alter')||{textContent:0}).textContent)+tr;
    for(const meas of part.querySelectorAll(':scope > measure')){if(mi++===1)pm1=beat;for(const el of meas.children){const tg=el.tagName;
      if(tg==='attributes'){
        // <transpose>: 적힌 음 → 실제 음. 단 테너 높은음자리표의 한 옥타브(octave-change -1, chromatic -12)는 이 앱 방식대로 적힌 그대로 둠
        const tp=el.querySelector('transpose');if(tp){let ch=+((tp.querySelector('chromatic')||{}).textContent)||0,oc=+((tp.querySelector('octave-change')||{}).textContent)||0;if(oc===-1)oc=0;if(ch===-12&&!oc)ch=0;tr=ch+12*oc;}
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
        if(el.querySelector('chord')){const v=(el.querySelector('voice')||{textContent:'1'}).textContent,pt=el.querySelector('pitch');if(v===voice0&&pt&&cn&&Math.abs(cn.t-cnOn)<1e-3){const m=pitchOf(pt);if(m>cn.m)cn.m=m;}continue;}
        cn=null;const dur=(+(el.querySelector('duration')||{textContent:0}).textContent)/div;
        const v=(el.querySelector('voice')||{textContent:'1'}).textContent;if(voice0==null)voice0=v;if(v!==voice0){beat+=dur;continue;}
        if(el.querySelector('rest')){beat+=dur;continue;}const pt=el.querySelector('pitch');if(!pt){beat+=dur;continue;}
        const m=pitchOf(pt);
        const tieStop=[...el.querySelectorAll('tie')].some(t=>t.getAttribute('type')==='stop'),last=notes[notes.length-1];
        if(tieStop&&last&&last.m===m&&Math.abs(last.t+last.d-beat)<0.02)last.d+=dur;
        else{const lt=el.querySelector('lyric text'),sy=el.querySelector('lyric syllabic');let ly=lt?lt.textContent.trim():'';if(ly&&sy&&/begin|middle/.test(sy.textContent))ly+='-';const nn={m,t:beat,d:dur,ly};if(pend.length)nn.mk=pend;if(pmemo)nn.memo=pmemo;pend=[];pmemo='';notes.push(nn);}
        if(el.querySelector('breath-mark'))notes[notes.length-1].br=true;cn=notes[notes.length-1];cnOn=beat;beat+=dur;}}}
    return notes;};
  // 가사가 있는 파트(노래)를 먼저 고름
  const VRX={tenor:/ten|테너|^t\.?$/i,baritone:/bari|바리톤/i,bass:/bass|베이스|^b\.?$/i,soprano:/sop|소프라노|^s\.?$/i,mezzo:/mezzo|메조/i,alto:/alto|알토|^a\.?$/i}[$('voice').value];
  let best=null;for(const pt of parts){const ns=readPart(pt);if(ns.length<4)continue;const sp=x.querySelector(`score-part[id="${pt.getAttribute('id')}"] part-name`),nm=sp?sp.textContent.trim():'';
    const sc=ns.length*(ns.some(n=>n.ly)?3:1)*(median(ns.map(n=>n.m))>=55?1:0.5)*(VRX&&VRX.test(nm)?6:1);if(!best||sc>best.sc)best={ns,sc,nm,key:pkey,m1:pm1};}
  if(!best)throw new Error('노래 줄을 찾지 못했습니다');
  const tt=x.querySelector('work-title')||x.querySelector('movement-title');
  const ttl=(tt&&tt.textContent.trim())||fname.replace(/\.[^.]+$/,''),kf=x.querySelector('key fifths');
  return{title:parts.length>1&&best.nm?ttl+' ('+best.nm+')':ttl,bpm:Math.round(bpm||80),meter:meter||4,ts:ts||undefined,bar0:best.m1!=null?((best.m1%(meter||4))+(meter||4))%(meter||4):0,key:best.key?best.key.f:(kf?+kf.textContent:null),minor:best.key?best.key.minor:false,notes:best.ns.filter(n=>n.d>0.05)};}
function addMySong(o){if(!o.notes||o.notes.length<3)return toast('음이 너무 적습니다','warn');
  if(o.notes.length>900)o.notes=o.notes.slice(0,900);const mine=load('bc_songs',[]);const id='my-'+Date.now().toString(36);
  mine.unshift({id,key:o.key!=null?o.key:null,minor:!!o.minor,title:o.title.slice(0,60),sub:'내가 불러온 악보',bpm:Math.max(30,Math.min(220,o.bpm||80)),meter:+o.meter>0?+o.meter:4,ts:o.ts||undefined,bar0:o.bar0!=null?+o.bar0||0:(o.notes.bars&&o.notes.bars.length?o.notes.bars[0]:0),notes:o.notes.map(n=>({...n}))});store('bc_songs',mine.slice(0,30));
  loadSongs();fillSongSel(id);SG.last=null;toast(`"${o.title.slice(0,30)}" — ${o.notes.length}음, 구절 ${SG.cur.phrases.length}개를 불러왔습니다`,'good',4000);}
$('sgFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(/\.mxl$/i.test(f.name))throw new Error('압축된 .mxl은 MuseScore에서 "압축 안 된 MusicXML(.musicxml)"로 내보내 주세요');
    const o=/\.(mid|midi|kar)$/i.test(f.name)?parseMidi(await f.arrayBuffer(),f.name):parseMusicXML(await f.text(),f.name);addMySong(o);}
  catch(err){toast(err.message||'파일을 읽지 못했습니다','bad',5000);}};
$('sgTxAdd').onclick=()=>{const notes=parseSongText($('sgTx').value),bad=notes.bad||[];
  if(bad.length)toast(`알아보지 못한 기호 ${bad.length}개를 건너뛰었어요: ${bad.slice(0,5).join(' ')}${bad.length>5?' …':''}`,'warn',5000);
  if(notes.length<3)return toast('음을 3개 이상 적어 주세요. 예) C4:1:Ca D4:1:ro','warn');
  addMySong({title:$('sgTxTitle').value.trim()||'내 곡',bpm:+$('sgTxBpm').value||80,meter:4,notes});$('sgTx').value='';};
function renderMine(){const mine=SG.songs.filter(s=>s.mine);$('sgMine').innerHTML=mine.length?'<div class="hint" style="margin-top:14px">내 악보</div>'+mine.map(s=>`<div class="mine"><span>${escH(s.title)}</span><span class="hint">${s.notes.length}음</span><button class="btn sm ghost" data-del="${s.id}">지우기</button></div>`).join(''):'';
  $('sgMine').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('이 악보를 지울까요?'))return;store('bc_songs',load('bc_songs',[]).filter(x=>x.id!==b.dataset.del));if(typeof scDel==='function')scDel(b.dataset.del).catch(()=>{});loadSongs();fillSongSel();});}

/* =========================================================
   오늘의 레슨 — 매일 네 가지, 연속 일수
   ========================================================= */
const DAILY=[{k:'breath',t:'호흡 훈련 1번',v:'breath',need:1},{k:'routine',t:'발성 레슨 1번',v:'routine',need:1},{k:'take',t:'한 음 진단 3번',v:'studio',need:3},{k:'song',t:'곡 연습 1번',v:'song',need:1}];
const dayKey=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function markLesson(k,info){document.dispatchEvent(new CustomEvent('bc:done',{detail:{k,...(info||{})}}));const D=load('bc_daily',{}),t=dayKey();D[t]=D[t]||{};D[t][k]=(D[t][k]||0)+1;
  const ks=Object.keys(D).sort();if(ks.length>60)ks.slice(0,ks.length-60).forEach(x=>delete D[x]);store('bc_daily',D);
  const it=DAILY.find(x=>x.k===k);if(it&&D[t][k]===it.need)toast(`오늘의 레슨: "${it.t}" 완료`,'good');renderDaily();}
function renderDaily(){const D=load('bc_daily',{}),today=D[dayKey()]||{};let streak=0;const d=new Date();
  if(!Object.keys(today).length)d.setDate(d.getDate()-1);
  while(D[dayKey(d)]&&Object.keys(D[dayKey(d)]).length){streak++;d.setDate(d.getDate()-1);}
  const done=DAILY.filter(x=>(today[x.k]||0)>=x.need).length;
  const html=`<div class="daily-h"><b>오늘의 레슨 · ${done}/${DAILY.length}</b><span class="streak">${streak?`연속 ${streak}일째`:'오늘 시작해요'}</span></div>`+
    DAILY.map(x=>{const n=today[x.k]||0,ok=n>=x.need;return `<button class="daily-i${ok?' done':''}" data-go="${x.v}"><span class="ck">${ok?'<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>':''}</span><span>${x.t}</span><span class="dn">${x.need>1?Math.min(n,x.need)+'/'+x.need:ok?'완료':'시작'}</span></button>`;}).join('');
  ['dailyStudio','dailyHist','dailyHome'].forEach(id=>{const el=$(id);if(!el)return;el.innerHTML=html;el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));});}

/* ---------- 시작 ---------- */
function sgInit(){loadSongs();fillSongSel();renderDaily();$('sgGuide').value=load('bc_sg_guide','none');}
window.addEventListener('resize',()=>{if(!SG.running&&$('t-song').classList.contains('on'))sgRefresh();});
document.addEventListener('click',e=>{if(e.target.closest('#themeBtn,#themeBtn2'))setTimeout(()=>{laneColors();if(!SG.running)sgRefresh();},30);});
