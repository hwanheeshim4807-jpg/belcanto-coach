/* bc-final D2: diction.js — 딕션·IPA (이탈리아어·독일어·프랑스어·교회 라틴어)
   1) 규칙 기반 가사 → 성악용 IPA 변환기: window.BCDiction.ipa(text, lang) ('it'|'de'|'fr'|'la')
      - 사전 없이 맞힐 수 없는 곳(이탈리아어 강세 e·o의 열림/닫힘, 라틴어 3음절 이상 강세 등)은 '확인' 표시를 남긴다.
      - 흔한 가사 단어는 작은 사전으로 고친다. 사용자가 IPA 줄을 직접 고치면 그 줄은 고친 대로 기억한다.
   2) 화면 #dicRoot: 언어 고르기 → 가사 바꾸기 / 규칙 카드 / 모음 연습(F1·F2 모음 사각도) / 모음 유지 점검
      F1·F2는 앱 엔진(engine.js Analyzer → lpcFormants)이 마이크 프레임마다 넣어 둔 S.live[].F1/F2 를 그대로 읽는다.
   3) window.BCDiction.open(lang) — 다른 화면(레퍼토리·반주)에서 딕션 화면으로 바로 들어오기. */
(function(){
'use strict';

/* =====================================================================
   공통: 음 조각(토큰) — {p:'tʃ', v:모음?, s:강세?, amb:확인?, gem:이중자음?, lk:모음 연결?}
   ===================================================================== */
const MULTI=['tʃ','dʒ','ts','dz','pf','ɑ̃','ɛ̃','ɔ̃','œ̃','aɛ','ao','ɔø','au','ɛu'];
const VOWEL_CH='aeiouyæøœɑɔəɛɪʊʏɐɨ';
const isV=p=>VOWEL_CH.includes(p[0]);
/* 사전 IPA 문자열('ˈka.ro') → 토큰(음절 경계 고정) */
function parseIPA(str){const out=[];let s=0,brk=false;
  for(let i=0;i<str.length;){const c=str[i];
    if(c==='ˈ'){s=1;if(out.length)brk=true;i++;continue;}if(c==='.'){brk=true;i++;continue;}
    if(c==='ː'){if(out.length)out[out.length-1].p+='ː';i++;continue;}
    if(c==='̃'){if(out.length)out[out.length-1].p+=c;i++;continue;}
    let m=MULTI.find(x=>str.startsWith(x,i));const p=m||c;i+=p.length;
    const t={p,v:isV(p)};if(brk){t.b=true;brk=false;}if(s&&t.v){t.s=true;s=0;}else if(s===1){t.sOn=true;s=2;}
    out.push(t);}
  /* 강세표가 자음 앞에 있으면 다음 모음에 붙인다 */
  let on=false;for(const t of out){if(t.sOn){on=true;delete t.sOn;}if(on&&t.v){t.s=true;on=false;}}
  out.fixed=true;return out;}
const T=(p,o)=>Object.assign({p,v:isV(p)},o||{});

/* 음절 나누기: 모음 사이 자음 묶음에서 '첫소리로 올 수 있는' 가장 긴 꼬리를 다음 음절로 보낸다 */
const OBS='pbtdkgfvʃʒszθðxç';
function okOnset(seq,lang){if(!seq.length)return true;let s=seq.map(t=>t.p.replace('ː',''));
  while(s.length>1&&/^[jwɥ]$/.test(s[s.length-1]))s=s.slice(0,-1); /* 끝의 반모음은 붙여도 된다(pj, kw) */
  if(s.length===1)return !(seq.length>1&&seq[0].gem&&seq[1]&&seq[1].gem&&false);
  const k=s.join(' ');
  if(s.length===2&&OBS.includes(s[0][0])&&/^[rlɾ]$/.test(s[1])&&!(s[0]==='t'&&s[1]==='l')&&!(s[0]==='d'&&s[1]==='l'))return true;
  if(lang==='it'&&/^[sz]$/.test(s[0])){const r=s.slice(1);if(r.length===1&&/^[ptkfbdgmnlrvɾ]$/.test(r[0]))return true;if(r.length===2&&/^[ptkbdg]$/.test(r[0])&&/^[rlɾ]$/.test(r[1]))return true;}
  if(lang==='de'){if(/^(ʃ [ptlmnvr]|ʃ [pt] r|k n|g n|k v|ts v|pf [lr]|ʃ p l)$/.test(k))return true;}
  if(lang==='fr'&&s.length===2&&OBS.includes(s[0][0])&&/^[rl]$/.test(s[1]))return true;
  if(lang==='la'&&/^(s [ptk]|s [ptk] r)$/.test(k))return false;
  if(lang==='ru')return !(/^(r|ɫ|l|m|n|j)ʲ?$/.test(s[0])&&s.length>1);  /* 러시아어 노래: 자음은 뒤 음절로, 흐르는 소리+막힌 소리만 나눔 */
  return false;}
function syllabify(tok,lang){
  if(tok.fixed){const sy=[[]];tok.forEach((t,i)=>{if(t.b&&sy[sy.length-1].length)sy.push([]);sy[sy.length-1].push(t);});
    /* 사전 항목에 점이 없으면 한 음절 */return sy;}
  const vi=[];tok.forEach((t,i)=>{if(t.v)vi.push(i);});if(vi.length<2)return [tok.slice()];
  const cuts=[];
  for(let k=0;k<vi.length-1;k++){const a=vi[k],b=vi[k+1],C=tok.slice(a+1,b);
    if(!C.length){cuts.push(b);continue;}
    /* 붙는 i(코다 반모음, 'mai')는 앞 음절에 남긴다 */
    let st=0;while(st<C.length&&C[st].coda)st++;
    let cut=b;for(let j=st;j<=C.length;j++){if(okOnset(C.slice(j),lang)){cut=a+1+j;break;}}
    /* 이중자음은 늘 가운데서 끊는다 */
    for(let j=0;j<C.length-1;j++){if(C[j].gem&&C[j+1].gem&&C[j+1].gem2){cut=a+1+j+1;break;}}
    if(cut>b)cut=b;cuts.push(cut);}
  const sy=[];let s=0;cuts.forEach(c=>{sy.push(tok.slice(s,c));s=c;});sy.push(tok.slice(s));return sy.filter(x=>x.length);}

/* 단어 하나 그리기: 음절 점·강세표 */
function wordIPA(w,lang,opt){const sy=syllabify(w.tok,lang);const many=sy.length>1&&lang!=='fr';
  return sy.map(s=>{const st=many&&s.some(t=>t.s)?'ˈ':'';return st+s.map(t=>t.p).join('');}).join(opt&&opt.dots?'.':'').replace(/\.ˈ/g,'ˈ');}

/* =====================================================================
   이탈리아어
   ===================================================================== */
const IT_V='aeiouàèéìíòóùú';
const itBase=c=>({'à':'a','è':'e','é':'e','ì':'i','í':'i','ò':'o','ó':'o','ù':'u','ú':'u'}[c]||c);
const itVow=c=>c!=null&&IT_V.includes(c);
/* 사전: 'ɛ'·'ɔ'·'e'·'o' = 강세 모음의 열림/닫힘(강세는 보통 자리), 숫자 = 강세 모음 순서(0부터), '/…/' = 통째 IPA */
const IT_D={bene:'ɛ',ben:'ɛ',bella:'ɛ',bello:'ɛ',belle:'ɛ',belli:'ɛ',vieni:'ɛ',core:'ɔ',cor:'ɔ',amore:'o',amor:'o',dolce:'o',dolore:'o',morte:'ɔ',notte:'ɔ',sole:'o',dove:'o',
  voce:'o',sempre:'ɛ',tempo:'ɛ',terra:'ɛ',vero:'e',vera:'e',fede:'e',sento:'ɛ',petto:'ɛ',pena:'e',pene:'e',speme:'ɛ',ombra:'o',sorte:'ɔ',gloria:'ɔ',nostro:'ɔ',vostro:'ɔ',occhi:'ɔ',
  occhio:'ɔ',poi:'ɔ',mondo:'o',fronte:'o',onda:'o',ora:'o',sono:'o',son:'o',come:'o',nome:'o',giorno:'o',rosa:'ɔ',oro:'ɔ',foco:'ɔ',novo:'ɔ',prego:'ɛ',credo:'e',almen:'e',almeno:'e',
  senza:'ɛ',mente:'e',crudele:'ɛ',crudel:'ɛ',fedele:'e',fedel:'e',stelle:'e',stella:'e',sera:'e',nero:'e',mesto:'ɛ',presto:'ɛ',questo:'e',questa:'e',quello:'e',quella:'e',stesso:'e',
  lei:'ɛ',che:'e',me:'e',te:'e',se:'e',re:'e',tre:'e',sei:'ɛ',del:'e',nel:'e',per:'e',voglio:'ɔ',meglio:'ɛ',gioia:'ɔ',noia:'ɔ',fiore:'o',fior:'o',ardore:'o',ardor:'o',core:'ɔ',
  bocca:'o',vittoria:'ɔ',gnocchi:'ɔ',sogno:'o',sogni:'o',dorme:'ɔ',dormi:'o',morir:'i',morire:'i',sospiro:'i',ancor:'o',ancora:'o',ognor:'o',cielo:'ɛ',lieto:'ɛ',piede:'ɛ',tenebre:'0ɛ',
  anima:'0',lagrime:'0',lacrime:'0',credimi:'0e',piangere:'0',perdere:'0ɛ',tenero:'0ɛ',povero:'0ɔ',nobile:'0ɔ',amabile:'1',subito:'0',
  pieno:'/ˈpje.no/',io:'/ˈi.o/',mio:'/ˈmi.o/',mia:'/ˈmi.a/',mie:'/ˈmi.e/',miei:'/ˈmjɛi/',tuo:'/ˈtu.o/',tua:'/ˈtu.a/',tuoi:'/ˈtwɔi/',suo:'/ˈsu.o/',sua:'/ˈsu.a/',
  dio:'/ˈdi.o/',zio:'/ˈdzi.o/',via:'/ˈvi.a/',sia:'/ˈsi.a/',desio:'/deˈzi.o/',maria:'/maˈri.a/',follia:'/folˈli.a/',gelosia:'/dʒeloˈzi.a/',poesia:'/po.eˈzi.a/',
  melodia:'/meloˈdi.a/',armonia:'/armoˈni.a/',fantasia:'/fantaˈzi.a/',gli:'/ʎi/',mai:'/mai/',casa:'/ˈka.sa/',cosa:'/ˈkɔ.sa/',così:'/koˈsi/',mezzo:'/ˈmɛd.dzo/',
  grazie:'/ˈgrat.tsje/',azzurro:'/adˈdzur.ro/',e:'/e/',è:'/ɛ/',o:'/o/',a:'/a/',il:'/il/',la:'/la/',lo:'/lo/',di:'/di/',da:'/da/',in:'/in/',un:'/un/',non:'/non/',con:'/kon/',
  pianga:'/ˈpjaŋ.ga/',piango:'/ˈpjaŋ.go/',lascia:'/ˈlaʃ.ʃa/',cruda:'/ˈkru.da/',caro:'/ˈka.ɾo/',cara:'/ˈka.ɾa/',sospir:'/sosˈpir/',libertà:'/li.berˈta/'};
function itWord(w,next){
  const d=IT_D[w];if(d&&d[0]==='/')return {tok:parseIPA(d.slice(1,-1))};
  const L=[...w],tok=[];const n=L.length;let i=0;
  const voiced='bdglmnrv';
  const push=(p,o)=>{tok.push(T(p,o));};
  const gem=(p)=>{const first={'tʃ':'t','dʒ':'d','ts':'t','dz':'d'}[p]||p;push(first,{gem:true});push(p,{gem:true,gem2:true});};
  while(i<n){const c=L[i],nx=L[i+1],nx2=L[i+2],pv=L[i-1];
    if(itVow(c)){
      const b=itBase(c),acc=b!==c;
      const pvV=tok.length&&tok[tok.length-1].v;
      if(b==='i'&&!acc){
        if(itVow(nx)&&(i===0||itVow(pv))){push('j');i++;continue;}           /* iato 앞·모음 사이 i → j */
        if(itVow(nx)){push('j');i++;continue;}                              /* pia·cie 등은 아래 자음 규칙이 이미 처리 */
        if(pvV&&!itVow(nx)){push('i',{coda:true,glide:true,v:false});i++;continue;} /* mai·poi: 붙는 i */
      }
      if(b==='u'&&!acc&&itVow(nx)&&i>0&&!itVow(pv)){push('w');i++;continue;}  /* buono·cuore → w */
      const t=T(b);if(acc){t.s=true;t.acc=c;}t.li=i;tok.push(t);i++;continue;}
    if(c==='h'){i++;continue;}
    const dbl=nx===c&&c!=='h';
    if(c==='c'){
      if(nx==='q'){push('k',{gem:true});i++;continue;}
      const look=dbl?nx2:nx,look2=dbl?L[i+3]:nx2;
      if(look==='h'){dbl?gem('k'):push('k');i+=dbl?3:2;continue;}
      if(look==='e'||look==='i'||look==='è'||look==='é'||look==='ì'){dbl?gem('tʃ'):push('tʃ');i+=dbl?2:1;
        if(L[i]==='i'&&itVow(L[i+1]))i++; /* cia·cio: i는 소리 없음 */continue;}
      dbl?gem('k'):push('k');i+=dbl?2:1;continue;}
    if(c==='g'){
      const look=dbl?nx2:nx;
      if(!dbl&&nx==='n'){push('ɲ',{gem:i>0});push('ɲ',{gem:i>0,gem2:true});if(i===0)tok.splice(tok.length-2,1);i+=2;continue;}
      if(!dbl&&nx==='l'&&nx2==='i'){const after=L[i+3];push('ʎ',{gem:i>0});if(i>0)push('ʎ',{gem:true,gem2:true});i+=2;if(itVow(after))i++;continue;}
      if(look==='h'){dbl?gem('g'):push('g');i+=dbl?3:2;continue;}
      if(look==='e'||look==='i'||look==='è'||look==='é'||look==='ì'){dbl?gem('dʒ'):push('dʒ');i+=dbl?2:1;if(L[i]==='i'&&itVow(L[i+1]))i++;continue;}
      dbl?gem('g'):push('g');i+=dbl?2:1;continue;}
    if(c==='s'){
      if(nx==='c'&&(nx2==='e'||nx2==='i'||nx2==='è'||nx2==='é'||nx2==='ì')){const iv=i>0&&itVow(pv);if(iv)gem('ʃ');else push('ʃ');i+=2;if(L[i]==='i'&&itVow(L[i+1]))i++;continue;}
      if(dbl){gem('s');i+=2;continue;}
      if(nx&&voiced.includes(nx)){push('z');i++;continue;}
      if(i>0&&itVow(pv)&&itVow(nx)){push('z',{amb2:true});i++;continue;}
      push('s');i++;continue;}
    if(c==='z'){
      if(dbl){gem('ts');i+=2;continue;}
      if(i===0){push('dz');i++;continue;}
      if(itVow(pv)){gem('ts');i++;continue;}
      push('ts');i++;continue;}
    if(c==='q'){push('k');if(nx==='u'){push('w');i+=2;}else i++;continue;}
    if(c==='r'){if(dbl){push('r',{gem:true});push('r',{gem:true,gem2:true});i+=2;continue;}
      push(i>0&&itVow(pv)&&itVow(nx)?'ɾ':'r');i++;continue;}
    if(c==='n'){const look=nx;if(dbl){gem('n');i+=2;continue;}push(look==='c'||look==='g'||look==='q'||look==='k'?(look==='c'&&/[eiéèì]/.test(nx2||'')?'n':look==='g'&&/[eiéèì]/.test(nx2||'')?'n':'ŋ'):'n');i++;continue;}
    const map={x:'ks',j:'j',k:'k',w:'v',y:'i'};
    const p=map[c]||c;
    if(dbl){gem(p);i+=2;continue;}
    if(p==='ks'){push('k');push('s');i++;continue;}
    push(p);i++;}
  /* 강세 자리 */
  const vs=tok.filter(t=>t.v);let si=vs.findIndex(t=>t.s);
  let qual='';
  if(d){const m=/^(\d)?(.*)$/.exec(d);if(m[1]!=null)si=+m[1];qual=m[2]||'';}
  if(si<0&&vs.length){const last=tok[tok.length-1];si=!last.v&&!last.glide?vs.length-1:Math.max(0,vs.length-2);}
  vs.forEach((t,k)=>{t.s=k===si;});
  /* e·o 열림/닫힘 */
  const isMente=/mente$/.test(w);
  vs.forEach((t,k)=>{if(t.p!=='e'&&t.p!=='o')return;
    if(t.acc){t.p={'è':'ɛ','é':'e','ò':'ɔ','ó':'o'}[t.acc]||t.p;return;}
    if(!t.s)return;
    if(qual&&/[ɛeɔo]/.test(qual)){if((t.p==='e'&&/[ɛe]/.test(qual))||(t.p==='o'&&/[ɔo]/.test(qual))){t.p=qual.replace(/[^ɛeɔo]/g,'');return;}}
    const j=tok.indexOf(t),pv=tok[j-1];
    if(t.p==='o'&&pv&&pv.p==='w'){t.p='ɔ';return;}
    if(t.p==='e'&&pv&&pv.p==='j'){t.p='ɛ';return;}
    if(t.p==='e'&&!isMente&&/(ell[oaie]|ent[oaie]|enz[ae])$/.test(w)){t.p='ɛ';return;}
    if(t.p==='e'&&/(ett[oaie]|ezz[ae]|esc[oaie]|mente)$/.test(w))return;
    if(t.p==='o'&&/(os[oaie]|or[ei]|on[ei]|zion[ei])$/.test(w))return;
    t.amb=true;}); /* 사전에 없는 강세 e·o: [e]/[o]로 두고 '확인' 표시 */
  if(vs.length===1)vs[0].s=false;
  return {tok};}

/* =====================================================================
   교회 라틴어 (이탈리아식, Liber Usualis 관습)
   ===================================================================== */
const LA_D={dominus:0,domine:0,deus:0,dei:0,gloria:0,excelsis:1,agnus:0,tollis:0,peccata:1,mundi:0,miserere:'/mi.zɛˈrɛ.rɛ/',nobis:0,dona:0,pacem:0,kyrie:'/ˈki.ri.ɛ/',
  eleison:'/ɛˈlɛ.i.zɔn/',christe:0,sanctus:0,benedictus:2,hosanna:1,ave:0,maria:1,gratia:0,plena:0,tecum:0,benedicta:2,mulieribus:2,fructus:0,ventris:0,iesus:'/ˈjɛ.zus/',
  iesu:'/ˈjɛ.zu/',requiem:'/ˈrɛ.kwi.ɛm/',aeternam:1,perpetua:1,luceat:0,eis:0,terra:0,hominibus:1,bonae:0,voluntatis:2,laudamus:1,adoramus:2,glorificamus:3,pater:0,
  noster:0,caeli:0,coeli:0,caelis:0,sanctificetur:3,nomen:0,tuum:0,regnum:0,fiat:0,voluntas:1,sicut:0,panem:0,nostrum:0,hodie:0,sancta:0,mater:0,dolorosa:2,stabat:0,
  crucem:0,lacrimosa:2,dies:0,irae:0,illa:0,filius:0,spiritus:0,spiritui:1,amen:0,alleluia:'/al.leˈlu.ja/',mihi:'/ˈmi.ki/',nihil:'/ˈni.kil/',domini:0,patris:0,
  filii:0,sancti:0,gaudeamus:2,omnes:0,salve:0,regina:1,misericordiae:4,vita:0,dulcedo:1,spes:0,pie:0,dulcis:0,virgo:0,ecce:0,panis:0,angelorum:2,verum:0,corpus:0,natum:0,
  virgine:0,vere:0,passum:0,immolatum:2,cruce:0,homine:0,esto:0,exaudi:'/ɛgˈzau.di/',libera:0,laudate:1,jubilate:2,iubilate:2,venite:1,adoremus:2,fideles:1,laeti:0,
  triumphantes:2,magnificat:2,anima:0,mea:0,meus:0,salutari:2,qui:'/kwi/',quae:'/kwɛ/',cum:'/kum/',et:'/ɛt/',in:'/in/',est:'/ɛst/',de:'/dɛ/',ad:'/ad/',sed:'/sɛd/',
  te:'/tɛ/',me:'/mɛ/',lux:'/luks/',pax:'/paks/',rex:'/rɛks/',tu:'/tu/'};
function laWord(w){
  const d=LA_D[w];if(typeof d==='string')return {tok:parseIPA(d.slice(1,-1))};
  const L=[...w.replace(/[áàâ]/g,a=>{return 'a';})],tok=[];let accentAt=-1;
  /* 강세 부호(á é í ó ú)를 기억 */
  const raw=[...w];raw.forEach((c,k)=>{if('áéíóú'.includes(c))accentAt=k;});
  const s=raw.map(c=>({'á':'a','é':'e','í':'i','ó':'o','ú':'u','ǽ':'ae','æ':'ae','œ':'oe','j':'j'}[c]||c)).join('');
  const A=[...s];const n=A.length;const V='aeiouy';const vw=c=>c!=null&&V.includes(c);
  const push=(p,o)=>tok.push(T(p,o));
  const gem=(p)=>{const first={'tʃ':'t','dʒ':'d','ts':'t','dz':'d'}[p]||p;push(first,{gem:true});push(p,{gem:true,gem2:true});};
  const front=k=>{const c=A[k],c2=A[k+1];return c==='e'||c==='i'||c==='y'||(c==='a'&&c2==='e')||(c==='o'&&c2==='e');};
  let i=0;
  while(i<n){const c=A[i],nx=A[i+1],pv=A[i-1];
    if(vw(c)){
      if((c==='a'||c==='o')&&nx==='e'){push('ɛ',{li:i});i+=2;continue;}
      if(c==='a'&&nx==='u'){push('au',{li:i});i+=2;continue;}
      if(c==='i'&&(i===0||vw(pv))&&vw(nx)){push('j');i++;continue;}
      if(c==='u'&&(pv==='q'||(pv==='g'&&A[i-2]==='n'))&&vw(nx)){push('w');i++;continue;}
      push({a:'a',e:'ɛ',i:'i',o:'ɔ',u:'u',y:'i'}[c],{li:i});i++;continue;}
    const dbl=nx===c;
    if(c==='h'){i++;continue;}
    if(c==='j'){push('j');i++;continue;}
    if(c==='c'){
      if(nx==='h'){push('k');i+=2;continue;}
      if(dbl&&front(i+2)){gem('tʃ');i+=2;continue;}
      if(dbl){gem('k');i+=2;continue;}
      if(front(i+1)){push('tʃ');i++;continue;}
      push('k');i++;continue;}
    if(c==='s'&&nx==='c'&&front(i+2)){push('ʃ');i+=2;continue;}
    if(c==='x'){
      if(nx==='c'&&front(i+2)){push('k');push('ʃ');i+=2;continue;}
      if(i===1&&A[0]==='e'&&vw(nx)){push('g');push('z');i++;continue;}
      push('k');push('s');i++;continue;}
    if(c==='g'){
      if(nx==='n'){push('ɲ',{gem:i>0});if(i>0)push('ɲ',{gem:true,gem2:true});i+=2;continue;}
      if(dbl){gem('g');i+=2;continue;}
      if(front(i+1)){push('dʒ');i++;continue;}
      push('g');i++;continue;}
    if(c==='t'){
      if(nx==='h'){push('t');i+=2;continue;}
      if(nx==='i'&&vw(A[i+2])&&i>0&&!'stx'.includes(pv)){push('ts');i++;continue;}
      if(dbl){gem('t');i+=2;continue;}
      push('t');i++;continue;}
    if(c==='p'&&nx==='h'){push('f');i+=2;continue;}
    if(c==='q'){push('k');if(nx==='u'){push('w');i+=2;}else i++;continue;}
    if(c==='z'){push('dz');i++;continue;}
    if(c==='n'&&(nx==='c'||nx==='g'||nx==='q'||nx==='x')&&!(nx==='c'&&front(i+2))&&!(nx==='g'&&front(i+2))){push('ŋ');i++;continue;}
    if(dbl){gem(c);i+=2;continue;}
    push(c);i++;}
  const vs=tok.filter(t=>t.v);let si=-1;
  if(typeof d==='number')si=d;
  else if(accentAt>=0){si=vs.findIndex(t=>t.li!=null&&t.li>=accentAt-0);if(si<0)si=0;}
  else if(vs.length===2)si=0;
  else if(vs.length>2){si=vs.length-2;vs[si].amb=true;} /* 3음절 이상, 사전에 없음: 끝에서 둘째로 두고 '확인' */
  vs.forEach((t,k)=>{t.s=k===si;});if(vs.length===1)vs[0].s=false;
  return {tok};}

/* =====================================================================
   독일어
   ===================================================================== */
const DE_D={ich:'ɪç',mich:'mɪç',dich:'dɪç',sich:'zɪç',nicht:'nɪçt',und:'ʊnt',ist:'ɪst',die:'diː',der:'deːr',das:'das',dem:'deːm',den:'deːn',des:'dɛs',ein:'aɛn',eine:'ˈaɛ.nə',
  einen:'ˈaɛ.nən',einem:'ˈaɛ.nəm',einer:'ˈaɛ.nər',ach:'ax',auch:'aox',nach:'naːx',hoch:'hoːx',doch:'dɔx',noch:'nɔx',buch:'buːx',mit:'mɪt',im:'ɪm',in:'ɪn',an:'an',am:'am',
  es:'ɛs',was:'vas',hat:'hat',von:'fɔn',vom:'fɔm',um:'ʊm',ob:'ɔp',bis:'bɪs',zum:'tsʊm',ab:'ap',er:'eːr',wer:'veːr',mir:'miːr',dir:'diːr',wir:'viːr',ihr:'iːr',vor:'foːr',
  für:'fyːr',nur:'nuːr',schon:'ʃoːn',du:'duː',so:'zoː',wie:'viː',sie:'ziː',wo:'voː',zu:'tsuː',weg:'vɛk',dass:'das',daß:'das',muss:'mʊs',muß:'mʊs',wenn:'vɛn',denn:'dɛn',
  dann:'dan',bin:'bɪn',gut:'guːt',erde:'ˈeːr.də',erlkönig:'ˈɛrl.køː.nɪç',röslein:'ˈrøːs.laɛn',herz:'hɛrts',herzen:'ˈhɛr.tsən',mond:'moːnt',trost:'troːst',obst:'oːpst',
  kloster:'ˈkloːs.tər',ostern:'ˈoːs.tərn',jagd:'jaːkt',magd:'maːkt',vater:'ˈfaː.tər',chor:'koːr',christ:'krɪst',christus:'ˈkrɪs.tʊs',engel:'ˈɛŋ.əl',ruh:'ruː',ruhe:'ˈruː.ə',
  sehen:'ˈzeː.ən',gehen:'ˈgeː.ən',stehen:'ˈʃteː.ən',stehn:'ʃteːn',gehn:'geːn',sehn:'zeːn',geben:'ˈgeː.bən',leben:'ˈleː.bən',lebe:'ˈleː.bə',ewig:'ˈeː.vɪç',
  wieder:'ˈviː.dər',heiden:'ˈhaɛ.dən',heiß:'haɛs',fuß:'fuːs',groß:'groːs',süß:'zyːs',grüß:'gryːs',sprach:'ʃpraːx',gebet:'gəˈbeːt',gestern:'ˈgɛs.tərn',
  liebe:'ˈliː.bə',lieben:'ˈliː.bən',nacht:'naxt',licht:'lɪçt',welt:'vɛlt',seele:'ˈzeː.lə',himmel:'ˈhɪ.məl',sonne:'ˈzɔ.nə',kind:'kɪnt',lied:'liːt',lieder:'ˈliː.dər',mädchen:'ˈmɛːt.çən'};
const DE_SHORT={hat:1};
function deWord(w){
  const d=DE_D[w];if(d)return {tok:parseIPA(d)};
  /* 떨어지는 앞붙이(ein·an·auf·aus …)+ge-: 앞붙이에 강세, 뒤는 따로 */
  const sp=/^(ein|an|auf|aus|ab|mit|vor|zu|nach|weg|her|hin|durch|fort|zurück)(ge.{3,})$/.exec(w);
  if(sp){const a=deWord(sp[1]).tok,b=deWord(sp[2]).tok;const av=a.filter(t=>t.v),bv=b.filter(t=>t.v);bv.forEach(t=>t.s=false);if(av[0])av[0].s=true;
    const all=a.map(t=>Object.assign({},t)).concat(b.map(t=>Object.assign({},t)));if(a.fixed||b.fixed){all.forEach(t=>t.b=false);all[a.length].b=true;all.fixed=true;
      /* 붙인 뒤에도 음절 점은 각자 규칙으로 */ all.fixed=false;}
    return {tok:all};}
  let s=w,pre='';const tok=[];
  /* 강세 없는 앞붙이: be- ge- er- ver- zer- ent- emp- her-(드물게) */
  const m=/^(ver|zer|ent|emp|be|ge|er)(.+)$/.exec(s);
  if(m&&s.length>=6&&!/^(ei|eu|ie|au|n$)/.test(m[2])&&!(m[1]==='er'&&/^[aeiouäöü]/.test(m[2]))&&!(m[1]==='ge'&&/^[nr]/.test(m[2])&&s.length<7)){pre=m[1];s=m[2];}
  const out=[];
  if(pre){const P={be:'bə',ge:'gə',er:'ɛr',ver:'fɛr',zer:'tsɛr',ent:'ɛnt',emp:'ɛmp'}[pre];parseIPA(P).forEach(t=>{t.b=false;t.pre=true;out.push(t);});
    /* 앞붙이와 뒤 줄기 사이는 음절 경계 — 아래 표시용 */ }
  const st=deStem(s,!!pre);
  const all=out.concat(st);
  /* 강세: 앞붙이가 있으면 줄기 첫 모음, -ieren 은 ie */
  const vs=all.filter(t=>t.v);vs.forEach(t=>t.s=false);
  let si=pre?out.filter(t=>t.v).length:0;
  if(/ier(en|t|te|st)$/.test(w)){const k=vs.findIndex(t=>t.p==='iː'&&t.ie);if(k>=0)si=k;}
  if(vs[si])vs[si].s=true;
  /* 강세 없는 e → ə (앞붙이 er-/ver-/zer- 는 성악 관습대로 [ɛ]) */
  vs.forEach((t,k)=>{if(!t.s&&t.p==='ɛ'&&t.plainE&&k>=(pre?out.filter(x=>x.v).length:0))t.p='ə';});
  if(vs.length===1)vs[0].s=false;
  const res=all;res.preLen=out.length;return {tok:res};}
function deStem(s,afterPre){
  const A=[...s],n=A.length,tok=[];const V='aeiouäöüy';const vw=c=>c!=null&&V.includes(c);
  const push=(p,o)=>{const t=T(p,o);tok.push(t);return t;};
  /* 모음 뒤 자음 수(장단 판정용) */
  const consAfter=k=>{let j=k,c=0;while(j<n&&!vw(A[j])){
      if(A.slice(j,j+4).join('')==='tsch'){c+=2;j+=4;continue;}
      if(A.slice(j,j+3).join('')==='sch'){c+=2;j+=3;continue;}
      const two=A.slice(j,j+2).join('');
      if(two==='ch'){c+=2;j+=2;continue;}
      if(two==='ck'||two==='ng'||two==='tz'||two==='pf'||two==='ss'){c+=2;j+=2;continue;}
      if(two==='ph'||two==='th'){c+=1;j+=2;continue;}
      if(A[j]==='h'){j++;continue;}
      if(A[j]==='ß'){c+=1;j++;continue;}
      if(A[j]==='x'||A[j]==='z'){c+=2;j++;continue;}
      c++;j++;}
    return {c,end:j>=n,j};};
  const LONG={a:'aː',e:'eː',i:'iː',o:'oː',u:'uː','ä':'ɛː','ö':'øː','ü':'yː',y:'yː'},SHORT={a:'a',e:'ɛ',i:'ɪ',o:'ɔ',u:'ʊ','ä':'ɛ','ö':'œ','ü':'ʏ',y:'ʏ'};
  let i=0;const start=k=>k===0;
  while(i<n){const c=A[i],nx=A[i+1],nx2=A[i+2],pv=A[i-1];const two=c+(nx||'');
    if(vw(c)){
      if(two==='ei'||two==='ai'||two==='ey'||two==='ay'){push('aɛ');i+=2;continue;}
      if(two==='eu'||two==='äu'){push('ɔø');i+=2;continue;}
      if(two==='au'){push('ao');i+=2;continue;}
      if(two==='ie'){push('iː',{ie:true});i+=2;if(A[i]==='h')i++;continue;}
      if(nx===c&&'aeo'.includes(c)){push(LONG[c]);i+=2;continue;}
      if(nx==='h'&&!vw(nx2)||(nx==='h'&&vw(nx2))){push(LONG[c]);i+=2;continue;}
      const ca=consAfter(i+1);let long;
      if(ca.c===0)long=true;                         /* 끝 모음·모음 앞 */
      else if(ca.c===1)long=!(ca.end&&DE_SHORT[s]);   /* 자음 하나 뒤 모음 → 길게 */
      else{long=false;
        /* 줄기 b·g + 굴림 t/st (lebt, sagt, liegt) → 길게 */
        const rest=A.slice(i+1).join('');if(/^[bg](s?t|st|te|ten|tes)$/.test(rest))long=true;
        /* ß 앞은 길게(groß), -ig 끝은 짧게 */}
      if(A.slice(i+1).join('')==='ß')long=true;
      if(c==='i'&&/^g(s|t|st)?$/.test(A.slice(i+1).join('')))long=false;
      const t=push(long?LONG[c]:SHORT[c]);if(c==='e'&&!long)t.plainE=true;if(c==='e'&&long&&i>0)t.longE=true;
      /* 끝의 -e, -en, -er, -el, -em, -es, -et, -est, -end 의 e 는 길어도 약하게 */
      if(c==='e'&&i>0&&tok.slice(0,-1).some(x=>x.v)&&/^(|n|r|l|m|s|t|st|nd|ns|rn|ls|rs|ln|nt)$/.test(A.slice(i+1).join(''))){t.p='ɛ';t.plainE=true;}
      i++;continue;}
    /* 자음 */
    if(A.slice(i,i+4).join('')==='tsch'){push('tʃ');i+=4;continue;}
    if(A.slice(i,i+3).join('')==='sch'){push('ʃ');i+=3;continue;}
    if(two==='ch'){
      if(nx2==='s'){push('k');push('s');i+=3;continue;}
      if(i===0){push('k');i+=2;continue;}
      const back=tok.length&&/^(a|aː|ɔ|oː|ʊ|uː|ao)$/.test(tok[tok.length-1].p);push(back?'x':'ç');i+=2;continue;}
    if(two==='ck'){push('k');i+=2;continue;}
    if(two==='ng'){push('ŋ');i+=2;continue;}
    if(two==='nk'){push('ŋ');i++;continue;}
    if(two==='pf'){push('pf');i+=2;continue;}
    if(two==='ph'){push('f');i+=2;continue;}
    if(two==='th'){push('t');i+=2;continue;}
    if(two==='tz'){push('ts');i+=2;continue;}
    if(two==='qu'){push('k');push('v');i+=2;continue;}
    if(two==='dt'){push('t');i+=2;continue;}
    if(c==='h'){if(i===0||!vw(pv))push('h');i++;continue;}
    if(c==='ß'){push('s');i++;continue;}
    if(c==='s'){
      if(nx==='s'){push('s');i+=2;continue;}
      if((i===0||afterPre&&i===0)&&(nx==='p'||nx==='t')){push('ʃ');i++;continue;}
      if(vw(nx)&&(i===0||vw(pv)||'lnrm'.includes(pv)))push('z');else push('s');i++;continue;}
    if(c==='z'){push('ts');i++;continue;}
    if(c==='v'){push('f');i++;continue;}
    if(c==='w'){push('v');i++;continue;}
    if(c==='x'){push('k');push('s');i++;continue;}
    if(c==='j'){push('j');i++;continue;}
    if(c==='y'){push('ʏ');i++;continue;}
    if('bdg'.includes(c)){
      const rest=A.slice(i+1).join('');
      /* -ig 끝 → ɪç */
      if(c==='g'&&pv==='i'&&(rest===''||/^(s|t|st)$/.test(rest))){push('ç');i++;continue;}
      const nextIsV=vw(nx),coda=!nextIsV&&!(nx&&'lrnj'.includes(nx)&&vw(nx2))&&!(nx===c&&vw(nx2));
      if(nx===c){i++;continue;} /* 겹자음은 하나 */
      push(coda?{b:'p',d:'t',g:'k'}[c]:c,coda?{dev:true}:{});i++;continue;}
    if(nx===c){i++;continue;}
    push(c);i++;}
  return tok;}

/* =====================================================================
   프랑스어
   ===================================================================== */
const FR_D={et:'e',est:'ɛ',les:'le',des:'de',mes:'me',tes:'te',ses:'se',ces:'se',mon:'mɔ̃',ton:'tɔ̃',son:'sɔ̃',un:'œ̃',une:'y.nə',je:'ʒə',me:'mə',te:'tə',se:'sə',ne:'nə',
  le:'lə',de:'də',que:'kə',ce:'sə',la:'la',ma:'ma',ta:'ta',sa:'sa',a:'a',à:'a',ai:'e',as:'a',ont:'ɔ̃',sont:'sɔ̃',femme:'fa.mə',femmes:'fa.mə',monsieur:'mə.sjø',ville:'vi.lə',mille:'mi.lə',
  tranquille:'trɑ̃.ki.lə',fils:'fis',tous:'tu',tout:'tu',plus:'ply',yeux:'jø',œil:'œj',mer:'mɛr',cher:'ʃɛr',chère:'ʃɛ.rə',hier:'jɛr',fier:'fjɛr',enfer:'ɑ̃.fɛr',hiver:'i.vɛr',
  hélas:'e.lɑs',oui:'wi',ennui:'ɑ̃.nɥi',emmener:'ɑ̃m.ne',second:'sə.gɔ̃',aimer:'ɛ.me',
  nous:'nu',vous:'vu',ils:'il',elles:'ɛl',on:'ɔ̃',en:'ɑ̃',dans:'dɑ̃',sans:'sɑ̃',chez:'ʃe',très:'trɛ',bien:'bjɛ̃',rien:'rjɛ̃',quand:'kɑ̃',grand:'grɑ̃',vent:'vɑ̃',lent:'lɑ̃',dent:'dɑ̃',
  cent:'sɑ̃',sent:'sɑ̃',souvent:'su.vɑ̃',moment:'mɔ.mɑ̃',comment:'kɔ.mɑ̃',temps:'tɑ̃',corps:'kɔr',doigt:'dwa',sept:'sɛt',huit:'ɥit',dix:'dis',six:'sis',os:'ɔs',sens:'sɑ̃s',
  avec:'a.vɛk',christ:'krist',jésus:'ʒe.zy',dieu:'djø',cieux:'sjø',
  'l\'':'l','d\'':'d','qu\'':'k','n\'':'n','s\'':'s','m\'':'m','t\'':'t','c\'':'s','j\'':'ʒ'};
/* 리에종이 나는 낱말과 그 소리 */
const FR_LIA={les:'z',des:'z',mes:'z',tes:'z',ses:'z',ces:'z',nos:'z',vos:'z',leurs:'z',aux:'z',un:'n',mon:'n',ton:'n',son:'n',en:'n',on:'n',dans:'z',sans:'z',chez:'z',
  très:'z',plus:'z',bien:'n',rien:'n',tout:'t',quand:'t',nous:'z',vous:'z',ils:'z',elles:'z',est:'t',sont:'t',ont:'t',petit:'t',grand:'t',bon:'n',deux:'z',trois:'z',
  six:'z',dix:'z',mais:'z',jamais:'z',tous:'z',doux:'z',ont:'t'};
const FR_HASP=/^(haut|hauts|haute|héros|haine|hibou|honte|hâte|hasard|hors|hélas|hier|hameau|harpe)$/; /* h 있는 말 중 이어 읽지 않는 것 */
function frStartsV(w){if(!w)return false;if(FR_HASP.test(w))return false;const c=w.replace(/^h/,'')[0];return !!c&&'aeiouyàâéèêëîïôûùœ'.includes(c)&&!/^(oui|ouate|y[aeiou])/.test(w);}
function frWord(w,next){
  const d=FR_D[w];let tok;
  if(d!=null)tok=parseIPA(d);
  else tok=frRules(w);
  const r={tok};
  /* 리에종 */
  if(next&&frStartsV(next)){const lc=FR_LIA[w];if(lc&&w!=='et'){r.lia=lc;}
    else if(/[sx]$/.test(w)&&!/[sx]$/.test(w.slice(0,-1))&&d==null&&!tok.length===0)r.liaOpt='z';
    /* 끝 ə 는 다음 모음 앞에서 빠진다(엘리지옹) */
    const last=tok[tok.length-1];if(last&&last.p==='ə'&&tok.length>1)tok.pop();}
  return r;}
function frRules(w0){
  let w=w0.replace(/oeu/g,'œu').replace(/^oe/,'œ');const tok=[];
  /* 끝 처리: 소리 안 나는 끝자음 떼기 */
  let tail='';
  if(/ent$/.test(w)&&w.length>4){if(/ment$/.test(w)&&w.length>5){w=w.slice(0,-1);} else {w=w.slice(0,-3)+'e';tail='verb';}}
  if(/ez$/.test(w))w=w.slice(0,-2)+'é';
  else if(/ier$/.test(w)&&w.length>4)w=w.slice(0,-3)+'ié';
  else if(/er$/.test(w)&&w.length>3)w=w.slice(0,-2)+'é';
  else if(/et$/.test(w)&&w.length>2)w=w.slice(0,-2)+'è';
  if(/es$/.test(w)&&w.length>3)w=w.slice(0,-1);
  while(w.length>1&&/[stdxzpg]$/.test(w)&&!/[^aeiouyéèêàâîôûœ]s$/.test(w.slice(-2))){w=w.slice(0,-1);}
  while(w.length>1&&/[stdxzpg]$/.test(w))w=w.slice(0,-1);
  const A=[...w],n=A.length;const VV='aeiouyàâéèêëîïôûùœ';const vw=c=>c!=null&&VV.includes(c);
  const push=(p,o)=>{const t=T(p,o);tok.push(t);return t;};
  const nasalNext=k=>{const c=A[k],c2=A[k+1];return (c==='n'||c==='m')&&!vw(c2)&&c2!=='n'&&c2!=='m'&&c2!=='h';};
  let i=0;
  while(i<n){const c=A[i],nx=A[i+1],nx2=A[i+2],pv=A[i-1];const s3=A.slice(i,i+3).join(''),s2=c+(nx||''),s4=A.slice(i,i+4).join('');
    if(vw(c)){
      /* 비모음 */
      if(s3==='ien'&&nasalNext(i+2)){push('j');push('ɛ̃');i+=4;continue;}
      if(s3==='oin'&&nasalNext(i+2)){push('w');push('ɛ̃');i+=4;continue;}
      if((s3==='ain'||s3==='aim'||s3==='ein'||s3==='eim')&&nasalNext(i+2)){push('ɛ̃');i+=4;continue;}
      if((c==='a'||c==='e')&&nasalNext(i+1)){push('ɑ̃');i+=2;continue;}
      if((c==='i'||c==='y')&&nasalNext(i+1)){push('ɛ̃');i+=2;continue;}
      if(c==='o'&&nasalNext(i+1)){push('ɔ̃');i+=2;continue;}
      if(c==='u'&&nasalNext(i+1)){push('œ̃');i+=2;continue;}
      /* 겹모음 글자 */
      if(s3==='eau'){push('o');i+=3;continue;}
      if(s2==='au'){push('o');i+=2;continue;}
      if(s4==='aill'){push('a');push('j');i+=4;continue;}
      if(s4==='eill'){push('ɛ');push('j');i+=4;continue;}
      if(s4==='ouil'&&(A[i+4]==='l'||i+4===n)){push('u');push('j');i+=(A[i+4]==='l'?5:4);continue;}
      if(s3==='ail'&&i+3===n){push('a');push('j');i+=3;continue;}
      if(s3==='eil'&&i+3===n){push('ɛ');push('j');i+=3;continue;}
      if(s2==='ai'||s2==='aî'||s2==='ei'){if(A[i+2]==='l'&&A[i+3]==='l'){push(c==='a'?'a':'ɛ');push('j');i+=4;continue;}
        if(nx2==='y'||(s2==='ai'&&A[i+2]==='y')){}
        push('ɛ');i+=2;continue;}
      if(s2==='oi'||s2==='oî'){push('w');push('a');i+=2;continue;}
      if(s2==='oy'&&vw(nx2)){push('w');push('a');push('j');i+=2;continue;}
      if(s2==='ay'&&vw(nx2)){push('ɛ');push('j');i+=2;continue;}
      if(s2==='ou'||s2==='où'||s2==='oû'){if(vw(nx2)&&nx2!=='e'||(nx2==='e'&&i+3<n)){push('w');i+=2;continue;}push('u');i+=2;continue;}
      if(s2==='œu'||s2==='eu'){const rest=A.slice(i+2).join('');push(rest===''||/^s?e?$/.test(rest)&&rest.includes('s')||rest==='se'?'ø':(rest===''?'ø':'œ'));
        if(rest==='')tok[tok.length-1].p='ø';i+=2;continue;}
      if(c==='œ'){push('œ');i++;continue;}
      if(c==='u'&&vw(nx)&&!(pv==='q'||pv==='g')){if(nx==='i'){push('ɥ');push('i');i+=2;continue;}push('ɥ');i++;continue;}
      if(c==='u'&&(pv==='q'||(pv==='g'&&/[eiéèêy]/.test(nx||'')))){i++;continue;}
      if(c==='i'&&vw(nx)&&i>0&&nx!=='e'||c==='i'&&nx==='e'&&i+2<n){push('j');i++;continue;}
      if(c==='y'&&vw(nx)){push('j');i++;continue;}
      if(c==='i'&&A[i+1]==='l'&&A[i+2]==='l'&&i>0){push('i');push('j');i+=3;continue;}
      const map={'à':'a','â':'ɑ','é':'e','è':'ɛ','ê':'ɛ','ë':'ɛ','î':'i','ï':'i','ô':'o','û':'y','ù':'y',a:'a',i:'i',y:'i',u:'y'};
      if(map[c]){push(map[c]);i++;continue;}
      if(c==='o'){const end=i+1>=n,zz=nx==='s'&&vw(nx2);push(end||zz?'o':'ɔ');i++;continue;}
      if(c==='e'){
        if(i===n-1){if(i>0)push('ə');else push('ə');i++;continue;}
        /* e + 자음 두 개(자음+r/l 제외) 또는 끝 자음 → ɛ, e + 자음 하나 + 모음 → ə */
        let j=i+1,cc=0;while(j<n&&!vw(A[j])){cc++;j++;}
        const cl=A.slice(i+1,j).join('');
        if(j>=n){push('ɛ');i++;continue;}
        if(cc>=2&&!/^[pbtdkgfv][rl]$/.test(cl)&&cl!=='ch'&&cl!=='ph'&&cl!=='th'&&cl!=='gn'){push('ɛ');i++;continue;}
        if(cc>=2&&(cl==='ch'||cl==='ph'||cl==='th'||cl==='gn')){push(i===0?'ɛ':'ə');i++;continue;}
        if(cl==='x'){push('ɛ');i++;continue;}
        push(i===0?'e':'ə');i++;continue;}
      push(c);i++;continue;}
    /* 자음 */
    if(s2==='ch'){push('ʃ');i+=2;continue;}
    if(s2==='ph'){push('f');i+=2;continue;}
    if(s2==='th'){push('t');i+=2;continue;}
    if(s2==='gn'){push('ɲ');i+=2;continue;}
    if(s2==='qu'){push('k');i+=2;continue;}
    if(c==='g'&&nx==='u'&&/[eiéèêy]/.test(nx2||'')){push('g');i+=2;continue;}
    if(c==='g'&&nx==='e'&&/[aou]/.test(nx2||'')){push('ʒ');i+=2;continue;}
    if(c==='c'&&nx==='c'&&/[eiéèêy]/.test(nx2||'')){push('k');push('s');i+=2;continue;}
    if(c==='c'){push(/[eiéèêy]/.test(nx||'')?'s':'k');i+=(nx==='c'?2:1);continue;}
    if(c==='ç'){push('s');i++;continue;}
    if(c==='g'){push(/[eiéèêy]/.test(nx||'')?'ʒ':'g');i+=(nx==='g'?2:1);continue;}
    if(c==='h'){i++;continue;}
    if(c==='j'){push('ʒ');i++;continue;}
    if(c==='t'&&nx==='i'&&nx2==='o'&&A[i+3]==='n'&&pv!=='s'){push('s');i++;continue;}
    if(c==='s'){if(nx==='s'){push('s');i+=2;continue;}push(vw(pv)&&vw(nx)?'z':'s');i++;continue;}
    if(c==='x'){if(pv==='e'&&i===1&&vw(nx)){push('g');push('z');i++;continue;}push('k');push('s');i++;continue;}
    if(c==='w'){push('w');i++;continue;}
    if(nx===c){i++;continue;} /* 겹자음은 하나 */
    push(c);i++;}
  /* 끝 자음: c r f l 은 소리, 나머지는 위에서 떼었다 */
  return tok;}

/* =====================================================================
   E4: 독일어 표기 방식 — 성악 무대 독일어(Siebs) / 일반 사전식(Duden)
   안에서는 이중모음을 'aɛ' 'ao' 'ɔø', r을 'r'로 만들고, 그릴 때 방식에 맞춰 바꾼다.
   - siebs: [ae̯ ao̯ ɔø̯], -er [ər], r [r]  (Siebs 『Deutsche Bühnenaussprache』, 성악 딕션 교재 다수)
   - duden: [aɪ̯ aʊ̯ ɔʏ̯], -er [ɐ], 모음 앞 r [ʁ], 긴 모음 뒤 r [ɐ̯]  (Duden 『Aussprachewörterbuch』)
   ===================================================================== */
let DE_STYLE='siebs';
function deStyle(tok,st){const o=tok.map(t=>Object.assign({},t));o.fixed=tok.fixed;o.preLen=tok.preLen;
  const DI=st==='duden'?{'aɛ':'aɪ̯','ao':'aʊ̯','ɔø':'ɔʏ̯'}:{'aɛ':'ae̯','ao':'ao̯','ɔø':'ɔø̯'};
  o.forEach(t=>{if(DI[t.p])t.p=DI[t.p];});
  if(st!=='duden')return o;
  for(let k=0;k<o.length;k++){const t=o[k];if(t.p!=='r')continue;const pv=o[k-1],nx=o[k+1];
    if(pv&&pv.p==='ə'&&!(nx&&nx.v)){pv.p='ɐ';if(t.b&&nx)nx.b=true;o.splice(k,1);k--;continue;}   /* -er, -ern, -ers → [ɐ] */
    if(nx&&nx.v){t.p='ʁ';continue;}                                                     /* 모음 앞 → [ʁ] */
    if(pv&&pv.v&&(/ː/.test(pv.p)||t.pre)){t.p='ɐ̯';t.v=false;t.coda=true;continue;}         /* 긴 모음·앞붙이 뒤 → [ɐ̯] */
    t.p='ʁ';}
  return o;}

/* =====================================================================
   E4: 한국어 — 표준 발음법 + 노래 관습 (가곡용)
   연음·비음화·유음화·경음화·거센소리·구개음화·ㅎ 탈락·겹받침, 낱말 사이 연음·ㄴ 첨가.
   사잇소리·ㄴ 첨가(낱말 안)·관형형 뒤 된소리는 문법을 봐야 해서 작은 사전으로만 고친다.
   ===================================================================== */
const KO_CHO=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const KO_JUNG=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const KO_JONG=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const koDec=ch=>{const c=ch.charCodeAt(0)-0xAC00;if(c<0||c>11171)return null;return {on:KO_CHO[c/588|0],nu:KO_JUNG[(c%588)/28|0],co:KO_JONG[c%28]};};
const koCom=s=>String.fromCharCode(0xAC00+KO_CHO.indexOf(s.on)*588+KO_JUNG.indexOf(s.nu)*28+KO_JONG.indexOf(s.co));
/* 받침 대표음(홑받침·겹받침) */
const KO_NEU={'ㄱ':'ㄱ','ㄲ':'ㄱ','ㅋ':'ㄱ','ㄳ':'ㄱ','ㄺ':'ㄱ','ㄴ':'ㄴ','ㄵ':'ㄴ','ㄶ':'ㄴ','ㄷ':'ㄷ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'ㄷ',
  'ㄹ':'ㄹ','ㄼ':'ㄹ','ㄽ':'ㄹ','ㄾ':'ㄹ','ㅀ':'ㄹ','ㅁ':'ㅁ','ㄻ':'ㅁ','ㅂ':'ㅂ','ㅍ':'ㅂ','ㅄ':'ㅂ','ㄿ':'ㅂ','ㅇ':'ㅇ'};
const KO_SPLIT={'ㄳ':['ㄱ','ㅆ'],'ㄵ':['ㄴ','ㅈ'],'ㄶ':['ㄴ','ㅎ'],'ㄺ':['ㄹ','ㄱ'],'ㄻ':['ㄹ','ㅁ'],'ㄼ':['ㄹ','ㅂ'],'ㄽ':['ㄹ','ㅆ'],'ㄾ':['ㄹ','ㅌ'],'ㄿ':['ㄹ','ㅍ'],'ㅀ':['ㄹ','ㅎ'],'ㅄ':['ㅂ','ㅆ']};
const KO_TENSE={'ㄱ':'ㄲ','ㄷ':'ㄸ','ㅂ':'ㅃ','ㅅ':'ㅆ','ㅈ':'ㅉ'},KO_ASP={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅂ':'ㅍ','ㅈ':'ㅊ'},KO_NAS={'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'};
/* 규칙만으로 못 맞히는 낱말(낱말 안 ㄴ 첨가·사잇소리 된소리) — 앞부분이 같으면 바꾼다 */
const KO_D={'꽃잎':'꼰닢','나뭇잎':'나문닢','깻잎':'깬닢','끝없':'끋없','맛없':'맏없','멋없':'먿없','겉옷':'걷옷','헛웃음':'헏웃음','솜이불':'솜니불','한여름':'한녀름','늦여름':'는녀름','첫여름':'천녀름','앞일':'암닐','물결':'물껼','바람결':'바람껼',
  '강가':'강까','물가':'물까','길가':'길까','냇가':'내까','등불':'등뿔','촛불':'초뿔','산새':'산쌔','물새':'물쌔','밤길':'밤낄','산길':'산낄','들길':'들낄','봄바람':'봄빠람',
  '손등':'손뜽','발등':'발뜽','눈동자':'눈똥자','술잔':'술짠','햇살':'해쌀','햇빛':'해삧','달빛':'달삧','별빛':'별삧','눈빛':'눈삧','불빛':'불삧','그믐달':'그믐딸',
  '보름달':'보름딸','초승달':'초승딸','냇물':'낸물','뒷동산':'뒤똥산','봄비':'봄삐','들국화':'들구콰','산골':'산꼴','고갯길':'고개낄'};
const KO_VI={'ㅏ':'a','ㅐ':'ɛ','ㅑ':'ja','ㅒ':'jɛ','ㅓ':'ʌ','ㅔ':'e','ㅕ':'jʌ','ㅖ':'je','ㅗ':'o','ㅘ':'wa','ㅙ':'wɛ','ㅚ':'we','ㅛ':'jo','ㅜ':'u','ㅝ':'wʌ','ㅞ':'we','ㅟ':'wi','ㅠ':'ju','ㅡ':'ɯ','ㅢ':'ɰi','ㅣ':'i'};
const KO_CI={'ㄱ':'k̚','ㄷ':'t̚','ㅂ':'p̚','ㄴ':'n','ㅁ':'m','ㅇ':'ŋ','ㄹ':'l'};
const KO_SON='ㄴㅁㅇㄹ';
function koLine(line){
  const sy=[];let wi=-1,pb=true;const W=[];
  String(line||'').replace(/[가-힣]+|[^가-힣\s]+|\s+/g,m=>{
    if(/^[가-힣]/.test(m)){let w=m,dic='';const k=Object.keys(KO_D).filter(x=>w.startsWith(x)).sort((a,b)=>b.length-a.length)[0];
      if(k){w=KO_D[k]+w.slice(k.length);if(KO_D[k]!==k)dic=k;}
      wi++;W.push({orig:m,notes:[],dic});
      [...w].forEach((ch,j)=>{const d=koDec(ch);sy.push(Object.assign(d,{o:Object.assign({},koDec(m[j]||ch)),ch:m[j]||ch,wi,wb:j===0,pb:j===0&&pb,we:j===w.length-1}));});pb=false;}
    else if(/[,.!?;:…]/.test(m))pb=true;
    return m;});
  const note=(s,r)=>{const n=W[s.wi].notes;if(!n.includes(r))n.push(r);};
  W.forEach(w=>{if(w.dic)w.notes.push('사전(낱말 경계·사잇소리)');});
  for(let i=0;i<sy.length;i++){const a=sy[i],b=sy[i+1];
    if(!a.co)continue;
    if(!b||b.pb){a.co=KO_NEU[a.co];continue;}                 /* 쉼 앞: 대표음 */
    const C=a.co,O=b.on,inW=!b.wb;
    if(O==='ㅇ'){
      if(C==='ㅇ')continue;
      if(inW){
        if(C==='ㅎ'){a.co='';note(a,'ㅎ 탈락');continue;}
        if(C==='ㄶ'||C==='ㅀ'){a.co='';b.on=C==='ㄶ'?'ㄴ':'ㄹ';b.chg=1;note(a,'ㅎ 탈락');note(a,'연음');continue;}
        if(KO_SPLIT[C]){a.co=KO_SPLIT[C][0];b.on=KO_SPLIT[C][1];b.chg=1;note(a,'연음');continue;}
        if((C==='ㄷ'||C==='ㅌ')&&b.nu==='ㅣ'){a.co='';b.on=C==='ㄷ'?'ㅈ':'ㅊ';b.chg=1;note(a,'구개음화');continue;}
        a.co='';b.on=C;b.chg=1;note(a,'연음');continue;}
      /* 낱말 사이: 이·야·여·요·유·얘·예로 시작하면 ㄴ 첨가, 아니면 대표음으로 바꿔 연음 */
      const N=KO_NEU[C];
      if(KO_SON.includes(N)){a.co=N;b.lk=1;note(b,'앞말에 이어 부르기');continue;}           /* ㄴㅁㅇㄹ: 제자리에 두고 끊지 않고 잇기 */
      if('ㅣㅑㅕㅛㅠㅒㅖ'.includes(b.nu)){b.on='ㄴ';b.chg=1;a.co=KO_NAS[N];b.lk=1;note(b,'ㄴ 첨가');continue;}   /* 옷 입다 [온닙따] */
      a.co='';b.on=N;b.chg=1;b.lk=1;note(b,'연음(받침이 넘어감)');continue;}
    if(O==='ㅎ'){
      if(inW&&(C==='ㄺ'||C==='ㄼ'||C==='ㄵ')){a.co=KO_SPLIT[C][0];b.on=KO_ASP[KO_SPLIT[C][1]]||'ㅊ';b.chg=1;note(a,'거센소리');continue;}
      if(C==='ㅎ'||C==='ㄶ'||C==='ㅀ'){a.co=C==='ㅎ'?'':KO_SPLIT[C][0];continue;}
      const N=KO_NEU[C];
      if(N==='ㄱ'||N==='ㄷ'||N==='ㅂ'){let asp=C==='ㅈ'?'ㅊ':KO_ASP[N];
        if(inW&&(C==='ㄷ'||C==='ㅌ')&&b.nu==='ㅣ'){asp='ㅊ';note(a,'구개음화');}
        a.co='';b.on=asp;b.chg=1;b.lk=b.wb?1:0;note(a,'거센소리');continue;}
      a.co=N;continue;}                                       /* ㄴㅁㅇㄹ+ㅎ: ㅎ은 약하게 남김 */
    if(inW&&(C==='ㅎ'||C==='ㄶ'||C==='ㅀ')){const rest=C==='ㅎ'?'':KO_SPLIT[C][0];
      if(O==='ㄱ'||O==='ㄷ'||O==='ㅈ'){a.co=rest;b.on=KO_ASP[O];b.chg=1;note(a,'거센소리');continue;}
      if(O==='ㅅ'){a.co=rest;b.on='ㅆ';b.chg=1;b.tns=1;note(a,'된소리');continue;}
      if(O==='ㄴ'){if(C==='ㅀ'){a.co='ㄹ';b.on='ㄹ';b.chg=1;note(a,'유음화');}else{a.co='ㄴ';note(a,'비음화');}continue;}}
    let c=KO_NEU[C],obs=false;
    if(C==='ㄺ'){c=inW&&O==='ㄱ'?'ㄹ':'ㄱ';obs=true;}
    if(C==='ㄼ'){c=a.ch==='밟'?'ㅂ':'ㄹ';obs=true;}
    if(C==='ㄵ'||C==='ㄻ'||C==='ㄾ')obs=true;                 /* 용언 어간 받침 뒤 된소리(앉고·젊고·핥다) */
    if(KO_NAS[c]&&(O==='ㄴ'||O==='ㅁ')){c=KO_NAS[c];note(a,'비음화');}
    else if(O==='ㄹ'){
      if(c==='ㄴ'){c='ㄹ';note(a,'유음화');}
      else if(c==='ㅁ'||c==='ㅇ'){b.on='ㄴ';b.chg=1;note(a,'비음화');}
      else if(KO_NAS[c]){b.on='ㄴ';b.chg=1;c=KO_NAS[c];note(a,'비음화');}}
    else if(c==='ㄹ'&&O==='ㄴ'){b.on='ㄹ';b.chg=1;note(a,'유음화');}
    else if((KO_NAS[c]||inW&&obs)&&KO_TENSE[O]){b.on=KO_TENSE[O];b.chg=1;b.tns=1;note(inW?a:b,'된소리');}   /* ㄱ·ㄷ·ㅂ 받침 뒤는 낱말 사이도 저절로 된소리 */
    a.co=c;}
  /* 모음: ㅢ, 져·쪄·쳐 */
  sy.forEach(s=>{
    if(s.nu==='ㅢ'){if(s.o.on==='ㅇ'&&s.wb){}else if(s.o.on==='ㅇ'&&s.we&&!s.wb){s.nu='ㅔ';s.vchg=1;note(s,'조사 의 → [에]');}else{s.nu='ㅣ';s.vchg=1;note(s,'ㅢ → [ㅣ]');}}
    if('ㅈㅉㅊ'.includes(s.on)&&s.nu==='ㅕ'){s.nu='ㅓ';}});
  /* IPA (낱말 안·숨 안에서 울림소리 사이의 예사소리는 유성음) */
  sy.forEach((s,i)=>{const p=i>0&&!s.pb?sy[i-1]:null;const vd=p&&(!p.co||KO_SON.includes(p.co));
    const fr=/^[ijɰ]/.test(KO_VI[s.nu])||s.nu==='ㅟ';
    const L={'ㄱ':vd?'g':'k','ㄷ':vd?'d':'t','ㅂ':vd?'b':'p','ㅈ':vd?'dʑ':'tɕ','ㄲ':'k͈','ㄸ':'t͈','ㅃ':'p͈','ㅉ':'t͈ɕ','ㅋ':'kʰ','ㅌ':'tʰ','ㅍ':'pʰ','ㅊ':'tɕʰ',
      'ㅅ':fr?'ɕ':'s','ㅆ':fr?'ɕ͈':'s͈','ㅎ':vd?'ɦ':'h','ㄴ':'n','ㅁ':'m','ㄹ':p&&p.co==='ㄹ'?'l':'ɾ','ㅇ':''}[s.on];
    let v=KO_VI[s.nu];if(fr&&/^[ɕ]/.test(L)&&v[0]==='j')v=v.slice(1);
    s.ipa={on:L,nu:v,co:s.co?KO_CI[s.co]:''};s.hg=koCom(s);});
  const words=W.map((w,k)=>{const ss=sy.filter(s=>s.wi===k);return {orig:w.orig,pron:ss.map(s=>s.hg).join(''),sy:ss,notes:w.notes.filter(Boolean),lk:ss[0]&&ss[0].lk};});
  return words;}
function koIPA(words,dots){return words.map((w,k)=>(k&&w.lk?'‿':k?' ':'')+w.sy.map(s=>s.ipa.on+s.ipa.nu+s.ipa.co).join(dots?'.':'')).join('');}

/* =====================================================================
   E4: 러시아어 — 성악 러시아어
   강세: 강세 부호(´ 또는 U+0301)·ё → 그대로, 작은 사전, 한 음절 낱말. 모르면 모음을 줄이지 않고 '확인'.
   강세 없는 모음(노래 관습, 말보다 덜 줄임): о→[a], а→[a], е·я→[ɪ](낱말 끝 е→[e], я→[a]), ж·ш·ц 뒤 е→[ɨ].
   무른 자음 [ʲ], ы [ɨ], 끝소리 무성화, 유성·무성 동화(в는 앞을 울리지 않음), -ого/-его의 г→[v], -тся/-ться→[tsːa],
   소리 안 나는 자음(сердце·солнце·чувство·праздник·лестница), сч/зч→[ɕː], что→[ʂto].
   ===================================================================== */
const RU_V='аеёиоуыэюя';
const RU_FN=new Set('и а но на не ни по за из от до у об во со ко же ли бы без под над при про через передо предо перед для изо обо подо надо'.split(' '));
/* 사전: 대문자 모음 = 강세 */
const RU_DW=('я ты он онА онО онИ мы вы менЯ тебЯ себЯ мне тебЕ себЕ егО ему её ей им их нас вас нам вам емУ мной тобОй тобОю мнОю собОй '+
 'мой моЯ моЁ моИ моЮ моЕй моегО твой твоЯ твоЁ твоИ твоЮ твоЕй свой своЯ своЮ своИ своЕй нАш нАша нАши вАш вАша вАши весь всЯ всЁ всЕ '+
 'кто что где когдА тогдА всегдА никогдА иногдА здесь там тут ужЕ ещЁ опЯть снОва тепЕрь сейчАс потОм тОлько так как нет да вот лишь дАже тОже вмЕсте вновь вдруг '+
 'одИн однА однО однОй одинОк одинОкий одинОко мИлый мИлая мИлой мИлый мИло милА дорогОй дорогАя любОвь любвИ любЯ любИть люблЮ лЮбишь лЮбит лЮбим любИл любИла '+
 'сЕрдце сердцА душА дУшу душИ жизнь жИзни смерть мир свет ночь нОчи нОчью ночнАя день дня сон снЫ мечтА мечтЫ звездА звЁзды звездОю звездОй лунА лунЫ сОлнце '+
 'нЕбо нЕбом небесА землЯ землЁй зЕмлю водА вОду мОре рекА рЕку пОле пОлю лес лесА сад садУ цветЫ цветОк рОза рОзы сирЕнь веснА веснОй лЕто Осень зимА '+
 'вЕтер вЕтра вЕчер вЕчерний Утро зарЯ тумАн дорОга дорОгу дорОге путь пустЫня гОры горА слЁзы слезА глазА Очи Очей рУки рукА рУку лицО гОлос пЕсня пЕсни пЕсню '+
 'поЮ поЁт петь спой пой грусть тоскА печАль рАдость счАстье гОре страдАл страдАть стрАжду жАжду свидАнья свидАнье прощАй простИ простИте здрАвствуй '+
 'спи спит спать ждать жду ждёт знал знать знАю пОмню пОмнишь пОмнит вИжу глядИт гляжУ говорИт говорЮ слЫшу слЫшишь звучИт горИт блестИт плАчет плАчу '+
 'поймИ поймЁт придИ придЁт приходИ летИт летЯт живЁт жить живУ вЕрю вЕра надЕжда бог бОгу бОже госпОдь гОсподи царь князь нарОд русь РоссИя мать мАтушка '+
 'отЕц брат сестрА дЕва дЕвица красАвица крАсный бЕлый сИний чЁрный золотОй золотАя тИхо тихА тишинА тИхий слАдко слАдкий нЕжный нЕжно грУстный грУстно '+
 'хорошО плОхо далекО вдалИ взглянИ огнЁм огОнь кремнИстый выхожУ сквозь внЕмлет чУдное чУдный мгновЕнье мимолЁтное видЕнье гЕний чИстой красотЫ красотА '+
 'явИлась мЕжду раздаЁтся жАворонок соловЕй соловьЯ холмАх ГрУзии лежИт мглА шумИт арАгва печАль светлА полнА унЫнья ничтО мУчит тревОжит лЮбит '+
 'оттогО не мОжет шУмного бАла случАйно тревОге мирскОй суетЫ увИдел тАйна покрывАла чертЫ вОзрасты покОрны порЫвы благотвОрны юнцУ дЕвственным сердцАм '+
 'плАменем глАза хотЯ хочУ хОчешь мОжно нАдо бУдет был былА бЫло бЫли есть нет стал сталА скажИ скажУ слОво словА мОлча молчИ дрУг другА подрУга '+
 'алмАзов несчЁтно счесть камЕнных пещЕрах жемчУгов мОре полУденном далЁкой индИи чудЕс ночнОй вЕсь нЕжность бУря бУри вОлны вОлга степь кольцО '+
 'чУвство прАздник конЕчно смеЯться ширОкий ценА часЫ щУка вьЮга семьЯ соловьИ дрУгом зАвтра вчерА сегОдня скОро дОлго вЕчно дУмаю дУмы мЫсли мысль лЮди человЕк сЫн дочь женА жЕнщина сЕрдцем Ангел Ангелы рай '+
 'ты сИлы потаЁнные велИкие дЕнь осеннЕй здесь хорошО взглянИ вдалИ огнЁм горИт рекА цветнЫм коврОм лугА облакА белЕют').split(/\s+/).filter(Boolean);
const RU_D={};RU_DW.forEach(w=>{const lw=w.toLowerCase();const vs=[...w].filter(c=>RU_V.includes(c.toLowerCase()));const k=vs.findIndex(c=>c!==c.toLowerCase());if(k>=0)RU_D[lw]=k;else if(!(lw in RU_D))RU_D[lw]=-1;});
const RU_OGO_EX=/^(мн|немн|стр|дор|уб|пол|отл)ого$/;
const RU_C={'б':'b','в':'v','г':'g','д':'d','ж':'ʐ','з':'z','к':'k','л':'ɫ','м':'m','н':'n','п':'p','р':'r','с':'s','т':'t','ф':'f','х':'x','ц':'ts','ч':'tɕ','ш':'ʂ','щ':'ɕː'};
const RU_VD={p:'b',f:'v',k:'g',t:'d',s:'z','ʂ':'ʐ'},RU_VL={b:'p',v:'f',g:'k',d:'t',z:'s','ʐ':'ʂ'};
const RU_OBS=new Set(['b','v','g','d','z','ʐ','p','f','k','t','s','ʂ','ts','tɕ','x','ɕ']);
const rb=p=>p.replace(/[ʲː]/g,'');
function ruWord(raw,pre){pre=pre||'';
  /* 강세 부호 읽기 */
  let w=raw.normalize('NFC').toLowerCase().replace(/´/g,'́');const L0=[];let si=-1,vc=-1;
  for(const ch of w){if(ch==='́'){if(vc>=0)si=vc;continue;}if(RU_V.includes(ch))vc++;L0.push(ch);}
  let clean=L0.join('');const nv=vc+1;let how='mark';
  if(si<0){const eo=[...clean].filter(c=>RU_V.includes(c)).indexOf('ё');if(eo>=0){si=eo;how='yo';}}
  if(si<0&&RU_D[clean]>=0){si=RU_D[clean];how='dict';}
  if(si<0&&nv===1){if(RU_FN.has(clean))how='clitic';else{si=0;how='mono';}}
  if(si<0&&nv>1)how=RU_FN.has(clean)?'clitic':'unknown';
  /* 글자 묶음 바꾸기(모음 순서는 그대로) */
  let s=pre+clean;
  if(/(ого|его)$/.test(s)&&!RU_OGO_EX.test(s)&&s.length>=3)s=s.replace(/г(о)$/,'в$1');
  s=s.replace(/^сегодня/,'севодня').replace(/^что/,'што').replace(/^конечно/,'конешно').replace(/^скучно/,'скушно')
    .replace(/[сз]ч/g,'щ').replace(/вств/g,'ств').replace(/стн/g,'сн').replace(/здн/g,'зн').replace(/лнц/g,'нц').replace(/рдц/g,'рц').replace(/ть?ся$/,'Ца');
  const A=[...s],tok=[];let vi=-1;
  const soft=k=>'ьеёиюя'.includes(A[k+1]||'#');
  for(let i=0;i<A.length;i++){const c=A[i],pv=A[i-1];
    if(RU_V.includes(c)){vi++;const st=vi===si;
      const iot='яеёю'.includes(c)&&(i===0||RU_V.includes(pv)||pv==='ь'||pv==='ъ')||(c==='и'&&pv==='ь');
      if(iot)tok.push(T('j',{v:false}));
      const hard='жшцЦ'.includes(pv||'#')&&!iot,fin=i===A.length-1;let q;
      if(how==='unknown'&&nv>1){q={'а':'a','я':'a','о':'o','ё':'o','у':'u','ю':'u','ы':'ɨ','э':'ɛ','и':hard?'ɨ':'i','е':hard?'ɛ':'e'}[c];tok.push(T(q,{amb:true}));continue;}
      if(st){q={'а':'a','я':'a','о':'o','ё':'o','у':'u','ю':'u','ы':'ɨ','э':'ɛ','и':hard?'ɨ':'i','е':hard?'ɛ':'E'}[c];}
      else q={'а':'a','о':'a','у':'u','ю':'u','ы':'ɨ','э':'e','ё':'o','и':hard?'ɨ':'i','я':fin?'a':'ɪ','е':hard?(fin?'ɛ':'ɨ'):fin?'e':'ɪ'}[c];
      tok.push(T(q==='E'?'e':q,{s:st,eS:q==='E'}));continue;}
    if(c==='ь'||c==='ъ')continue;
    if(c==='й'){tok.push(T('j',{v:false,coda:!RU_V.includes(A[i+1]||'')}));continue;}
    if(c==='Ц'){tok.push(T('tsː'));continue;}
    let p=RU_C[c];if(!p){continue;}
    const dbl=A[i+1]===c;
    const sf=!'жшцчщ'.includes(c)&&soft(dbl?i+1:i);
    if(sf)p=c==='л'?'lʲ':p+'ʲ';
    if(dbl){if(RU_V.includes(pv||'')&&RU_V.includes(A[i+2]||''))p+='ː';i++;}
    tok.push(T(p,{cons:true}));}
  /* 끝소리 무성화 */
  const last=tok[tok.length-1];if(last&&!last.v&&RU_VL[rb(last.p)])last.p=last.p.replace(rb(last.p),RU_VL[rb(last.p)]);
  /* 유성·무성 동화(뒤에서 앞으로) */
  for(let k=tok.length-2;k>=0;k--){const a=tok[k],b=tok[k+1];if(a.v||b.v||a.p==='j'||b.p==='j')continue;const ab=rb(a.p),bb=rb(b.p);
    if(!RU_OBS.has(ab)||!RU_OBS.has(bb))continue;
    if(!RU_VL[bb]||bb==='v'){if(!RU_VL[bb]&&RU_VL[ab])a.p=a.p.replace(ab,RU_VL[ab]);}   /* 뒤가 무성 → 앞도 무성 */
    else if(RU_VD[ab])a.p=a.p.replace(ab,RU_VD[ab]);}                               /* 뒤가 유성(в 빼고) → 앞도 유성 */
  /* 무른 자음 앞 с·з·н도 무르게(есть·песня·звезда) */
  for(let k=0;k<tok.length-1;k++){const a=tok[k],b=tok[k+1];if(a.v||b.v)continue;const ab=a.p,bb=rb(b.p);
    if((ab==='s'||ab==='z')&&/ʲ/.test(b.p)&&/^[tdnszl]$/.test(bb))a.p+='ʲ';
    else if(ab==='n'&&(/ʲ/.test(b.p)&&/^[td]$/.test(bb)||bb==='tɕ'||bb==='ɕ'))a.p+='ʲ';}
  /* 강세 е: 무른 자음·끝 앞 [e], 단단한 자음 앞 [ɛ] */
  tok.forEach((t,k)=>{if(!t.eS)return;const n=tok[k+1];t.p=!n||n.v||/ʲ|tɕ|ɕ|^j$/.test(n.p)?'e':'ɛ';});
  if(nv===1)tok.forEach(t=>{t.s=false;});
  return {tok,how};}
function ruSplit(line){return String(line||'').normalize('NFC').replace(/´/g,'́').replace(/[^Ѐ-ӿ́\s-]/g,' ').split(/[\s-]+/).filter(x=>/[Ѐ-ӿ]/.test(x));}

/* =====================================================================
   줄·전체 변환
   ===================================================================== */
const LANGS={it:'이탈리아어',de:'독일어',fr:'프랑스어',la:'라틴어',ko:'한국어',ru:'러시아어'};
const LANG_EN={it:'Italiano',de:'Deutsch',fr:'Français',la:'Latina (교회)',ko:'한국 가곡',ru:'Русский'};
function words(line){return line.toLowerCase().replace(/[’`´]/g,"'").replace(/[«»"“”„.,;:!?¡¿()\[\]–—…-]/g,' ').split(/\s+/).filter(Boolean);}
/* 어포스트로피로 줄인 말(ch'io, l'amour)은 따로 떼어 다음 말에 붙인다 */
function splitElide(ws,lang){const out=[];ws.forEach(w=>{const m=/^([^']*')(.+)$/.exec(w);if(m&&lang!=='de'){out.push(m[1]);out.push(m[2]);}else out.push(w.replace(/'/g,''));});return out;}
function convLine(line,lang,opt){
  if(lang==='ru'){const raw=ruSplit(line),W=[];
    /* 모음 없는 앞말(в·к·с)은 다음 낱말에 붙여 한 덩어리로(동화가 일어난다) */
    for(let k=0;k<raw.length;k++){let w=raw[k],pre='';if(/^[вкс]$/i.test(w)&&raw[k+1]){pre=w.toLowerCase();w=raw[k+1];k++;}const r=ruWord(w,pre);r.w=(pre?pre+' ':'')+w.replace(/́/g,'');W.push(r);}
    return W;}
  const raw=splitElide(words(line),lang);const W=[];
  raw.forEach((w,k)=>{const next=raw[k+1];let r;
    if(lang==='it')r=itWord(w.replace(/'$/,''),next);
    else if(lang==='la')r=laWord(w,next);
    else if(lang==='de'){r=deWord(w,next);r.tok=deStyle(r.tok,(opt&&opt.de)||DE_STYLE);}
    else r=frWord(w,next);
    r.w=w;W.push(r);});
  /* 소리 없는 줄인 말(ch', l')은 다음 말 첫소리로 */
  for(let k=0;k<W.length-1;k++){const x=W[k];if(/'$/.test(x.w)&&!x.tok.some(t=>t.v)){const y=W[k+1];const add=x.tok.map(t=>Object.assign({},t,{b:false}));y.tok=Object.assign(add.concat(y.tok),{fixed:y.tok.fixed});if(y.tok.fixed&&y.tok.length>add.length)y.tok[add.length].b=false;y.pre=x.w;x.gone=true;}}
  const out=W.filter(x=>!x.gone);
  /* 모음 연결(이·라·프) */
  for(let k=0;k<out.length-1;k++){const a=out[k],b=out[k+1];if(!a.tok.length||!b.tok.length)continue;
    const la=a.tok[a.tok.length-1],fb=b.tok[0];
    if(lang==='fr'){if(a.lia){a.tok=Object.assign(a.tok.concat([T(a.lia,{lia:true})]),{fixed:a.tok.fixed});a.link=true;}
      else if(!la.v&&fb.v&&!b.pre)a.link=true;
      else if(a.liaOpt)a.opt=a.liaOpt;}
    else if((lang==='it'||lang==='la')&&(la.v||la.glide)&&fb.v)a.link=true;}
  return out;}
function lineIPA(ws,lang,opt){return ws.map((w,k)=>{let s=wordIPA(w,lang,opt);if(w.opt)s+='('+w.opt+')';return s+(k<ws.length-1?(w.link?'‿':' '):'');}).join('');}
function ipa(text,lang,opt){lang=LANGS[lang]?lang:'it';return String(text||'').split(/\n/).map(l=>!l.trim()?'':lang==='ko'?koIPA(koLine(l),false):lineIPA(convLine(l,lang,opt),lang,{dots:false})).join('\n');}

/* =====================================================================
   화면
   ===================================================================== */
if(typeof document==='undefined'){if(typeof module!=='undefined')module.exports={ipa,convLine,lineIPA,syllabify,koLine,koIPA,ruWord,setDe:s=>{DE_STYLE=s;}};return;}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const isPro=()=>{let m=null;try{m=localStorage.getItem('bc_mode');}catch(e){}return /pro/.test(m||'');};
/* 예문: 저작권이 끝난 옛 가사의 짧은 구절 */
const EX={it:{t:'Caro mio ben, credimi almen,\nsenza di te languisce il cor.',src:'조르다니(18세기) 「Caro mio ben」'},
  de:{t:'Sah ein Knab ein Röslein stehn,\nRöslein auf der Heiden.',src:'괴테(1771) 「들장미」'},
  fr:{t:'Plaisir d\'amour ne dure qu\'un moment,\nchagrin d\'amour dure toute la vie.',src:'플로리앙(1784) 「사랑의 기쁨」'},
  la:{t:'Ave Maria, gratia plena,\nDominus tecum.',src:'성모송(전례문)'},
  ko:{t:'산에는 꽃 피네\n꽃이 피네\n갈 봄 여름 없이\n꽃이 피네',src:'김소월(1902–1934) 「산유화」 — 저작권 끝난 시'},
  ru:{t:'Я помню чудное мгновенье:\nПередо мной явилась ты,\nКак мимолётное виденье,\nКак гений чистой красоты.',src:'푸시킨(1825) — 글린카 가곡의 시'}};
const D={lang:'it',tab:'text',root:null,txt:null,vowel:'a',loop:0,started:false,hold:null,trail:[],cp:0,cres:[null,null],crec:null};
DE_STYLE=LS.get('bc_dic_de','siebs')==='duden'?'duden':'siebs';
/* 표기 근거 한 줄 */
const BASIS={it:'표기: 성악 이탈리아어 IPA — 열린·닫힌 e·o, 겹자음 길게',
  de:{siebs:'표기: 성악 무대 독일어 — Siebs 『Deutsche Bühnenaussprache』 방식(성악 딕션 교재 대부분): [ae̯ ao̯ ɔø̯] · -er [ər] · r [r]',
    duden:'표기: 일반 사전식 — Duden 『Aussprachewörterbuch』 방식: [aɪ̯ aʊ̯ ɔʏ̯] · -er [ɐ] · r [ʁ]·[ɐ̯]'},
  fr:'표기: 성악 프랑스어 — 노래하는 e [ə], 꼭 하는 리에종 ‿',
  la:'표기: 교회 라틴어(로마식, Liber Usualis 관습)',
  ko:'표기: 표준 발음법(국립국어원) + 노래 관습 — 모음은 길게, 받침은 늦게',
  ru:'표기: 성악 러시아어 — 강세 없는 о→[a], е·я→[ɪ](말보다 덜 줄임), 무른 자음 [ʲ]'};
const basisTxt=()=>D.lang==='de'?BASIS.de[DE_STYLE]:BASIS[D.lang];

/* ---- 규칙 카드: 언어마다 5장 (제목 / 예 단어와 IPA / 한 줄 + 비유 하나) ---- */
const RULES={
  it:[['모음은 다섯, 늘 맑게','amore [aˈmo.re]','모음이 노래의 몸이에요. 섞지 말고 순수하게.'],
    ['겹자음은 길게 (이중자음)','notte [ˈnɔt.te]','계단 한 칸 멈췄다 내려가듯, 자음에 잠깐 머물러요.'],
    ['e·o는 열리기도 닫히기도','bene [ˈbɛ.ne] · vero [ˈve.ro]','강세 받은 e·o만 갈려요. 사전·선생님께 확인.'],
    ['단어끼리 모음을 잇기 (시날레파)','mio‿amor','두 모음을 한 음표 안에 이어요. 첫 모음이 주인.'],
    ['r은 혀끝으로 튕기기','caro [ˈka.ɾo] · terra [ˈtɛr.ra]','모음 사이 r 하나는 한 번 톡, rr은 굴려요.']],
  de:[['ich와 ach는 다른 ch','ich [ɪç] · Nacht [naxt]','i·e 뒤는 고양이 "히—", a·o·u 뒤는 목 안 "흐".'],
    ['끝소리는 무성으로 (어말 무성화)','Tag [taːk] · und [ʊnt]','끝의 b·d·g는 p·t·k로 바뀌어요.'],
    ['긴 모음·짧은 모음','Sohn [zoːn] · Sonne [ˈzɔ.nə]','h·겹모음 뒤는 길게, 겹자음 앞은 짧게.'],
    ['이중모음 ei·au·eu','@mein Haus Freude','첫 모음에 머물고 둘째는 끝에 살짝(아래 반원 ̯ = 스치듯).'],
    ['-er와 r','@Vater der Liebe','무대 독일어는 혀끝 r [r]·[ər], 사전식은 모음 같은 [ɐ].']],
  ko:[['받침이 넘어가요 (연음)','꽃이 [꼬치] · 하늘이 [하느리]','징검다리 건너듯 받침이 다음 모음으로 가요.'],
    ['콧소리로 바뀌어요 (비음화·유음화)','국물 [궁물] · 신라 [실라]','ㄱ·ㄷ·ㅂ이 ㄴ·ㅁ 앞에서 코로 울려요.'],
    ['된소리는 가볍게 (경음화)','학교 [학꾜] · 없이 [업씨]','된소리라도 목을 조이지 말고 짧게 튕겨요.'],
    ['ㄷ·ㅌ+이 → ㅈ·ㅊ (구개음화)','같이 [가치] · 굳이 [구지]','혀가 입천장 쪽으로 미끄러져요.'],
    ['모음 길게, 받침은 늦게','사랑 [사—랑] · 마음 [마—음]','받침은 음표 끝에서 문 닫듯 늦게 닫아요.']],
  ru:[['강세 없는 о는 [a] (아카니예)','молоко [ma.ɫaˈko] · вода [vaˈda]','강세 음절만 주인공, 나머지 о는 [a]로 가볍게.'],
    ['무른 자음 [ʲ]','нет [nʲɛt] · любовь [lʲuˈbofʲ]','혀 가운데를 입천장에 살짝, "이"를 머금은 자음.'],
    ['끝소리는 무성으로','хлеб [xlʲɛp] · сад [sat]','끝의 б·д·г·в·з는 п·т·к·ф·с 소리.'],
    ['ы는 [ɨ]','ты [tɨ] · мы [mɨ]','혀를 뒤로 당긴 "으"와 "이" 사이.'],
    ['강세는 사전으로 (´ 찍기)','мо́ре [ˈmo.rʲe] · моё [maˈjo]','ё는 늘 강세. 모르면 가사에 ´를 찍어요.']],
  fr:[['코로 울리는 비모음','enfant [ɑ̃.fɑ̃] · bon [bɔ̃]','n·m을 입 대신 코로. 종소리 여운처럼.'],
    ['노래하는 e (슈와 [ə])','belle [bɛ.lə]','말에선 안 나는 끝 e도 음표가 있으면 [ə]로.'],
    ['이어 읽기 (리에종)','les‿amis [le.z‿a.mi]','숨은 끝자음이 다음 모음 앞에서 깨어나요.'],
    ['둥근 앞모음 [y ø œ]','lune [ly.nə] · feu [fø]','혀는 [i]·[e] 자리, 입술만 휘파람처럼.'],
    ['끝자음은 보통 묵음','temps [tɑ̃] · avec [a.vɛk]','c·r·f·l 끝만 소리(CaReFuL).']],
  la:[['교회 라틴어는 이탈리아식','gratia [ˈgra.tsi.a]','로마식 발음이에요. 글자대로, 규칙대로.'],
    ['e·o는 늘 열린 소리','Deo [ˈdɛ.ɔ]','이탈리아어와 달리 고민할 것 없이 [ɛ][ɔ].'],
    ['ae·oe는 [ɛ] 하나','caeli [ˈtʃɛ.li]','두 글자지만 소리는 하나예요.'],
    ['c·g + e·i 는 부드럽게','pacem [ˈpa.tʃɛm] · agnus [ˈaɲ.ɲus]','c는 [tʃ], gn은 [ɲɲ] 길게.'],
    ['강세는 사전으로 확인','Dominus [ˈdɔ.mi.nus]','세 음절 넘으면 강세 자리를 꼭 확인해요.']]};
const RULES_DE={'@mein Haus Freude':'mein Haus Freude','@Vater der Liebe':'Vater der Liebe'};
function ruleEx(r){if(r[0]==='@'){const t=RULES_DE[r];return t.split(' ').map(w=>w+' ['+ipa(w,'de')+']').join(' · ');}return r;}

/* ---- 모음 목표 (성악 모음, 대략값 Hz) ---- */
const VT={m:{i:[280,2250],e:[400,2000],'ɛ':[540,1800],a:[700,1200],'ɔ':[560,900],o:[430,800],u:[320,700],y:[290,1800],'ø':[410,1500],'œ':[540,1420]},
  f:{i:[320,2700],e:[460,2300],'ɛ':[620,2050],a:[850,1350],'ɔ':[650,1000],o:[480,900],u:[360,800],y:[330,2100],'ø':[460,1750],'œ':[620,1650]}};
const VOWS=['i','e','ɛ','a','ɔ','o','u','y','ø','œ'];
const VKO={i:'이',e:'에(닫힌)',ɛ:'에(열린)',a:'아',ɔ:'오(열린)',o:'오(닫힌)',u:'우',y:'위',ø:'외(닫힌)',œ:'외(열린)'};
const ROUND={o:1,u:1,'ɔ':1,y:1,'ø':1,'œ':1};
const voice=()=>{try{const v=document.getElementById('voice');return v&&v.value||'soprano';}catch(e){return 'soprano';}};
const VINFO=()=>(typeof VOICES!=='undefined'&&VOICES[voice()])||{female:true,name:'소프라노'};
const fem=()=>!!VINFO().female;
function target(v){const sc={soprano:1,mezzo:0.97,alto:0.94,tenor:1.04,baritone:1,bass:0.95}[voice()]||1;const t=VT[fem()?'f':'m'][v];return [t[0]*sc,t[1]*sc];}
/* 남성 파사지오(모음 덮기 시작 대략): 테너 F4, 바리톤 D4, 베이스 B♭3 */
const MPASS={tenor:65,baritone:62,bass:58};

function render(){const R=$('dicRoot');if(!R)return;D.root=R;
  R.innerHTML=`
  <p class="dc-lead">가사를 노래 발음(IPA)으로 바꿔요</p>
  <div class="dc-langs" role="radiogroup" aria-label="언어">${Object.keys(LANGS).map(k=>`<button type="button" role="radio" data-lang="${k}" aria-checked="${k===D.lang}"><b>${LANGS[k]}</b><small>${LANG_EN[k]}</small></button>`).join('')}</div>
  <div class="dc-tabs" role="tablist">${[['text','가사 바꾸기'],['rule','규칙 카드'],['vowel','모음 연습'],['hold','모음 유지'],['cons','자음 길이']].map(([k,t])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${k===D.tab}">${t}</button>`).join('')}</div>
  <section class="dc-pane" data-pane="text"></section>
  <section class="dc-pane" data-pane="rule" hidden></section>
  <section class="dc-pane" data-pane="vowel" hidden></section>
  <section class="dc-pane" data-pane="hold" hidden></section>
  <section class="dc-pane" data-pane="cons" hidden></section>`;
  R.querySelector('.dc-langs').onclick=e=>{const b=e.target.closest('[data-lang]');if(!b)return;setLang(b.dataset.lang);};
  R.querySelector('.dc-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;setTab(b.dataset.tab);};
  paneText();paneRule();paneVowel();paneHold();paneCons();setTab(D.tab);}
/* 글자가 그 언어 글자가 아니면(독일어 가사를 둔 채 한국어를 고름 등) 예문으로 바꾼다 */
const scriptOK=(t,l)=>l==='ko'?/[가-힣]/.test(t):l==='ru'?/[а-яё]/i.test(t):/[a-zà-ÿ]/i.test(t)&&!/[가-힣а-яё]/i.test(t);
function setLang(l){if(!LANGS[l])return;const prev=D.lang;D.lang=l;LS.set('bc_dic_lang',l);
  D.root.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.lang===l)));
  const ta=$('dcText');if(ta&&(!ta.value.trim()||ta.value===EX[prev].t||!scriptOK(ta.value,l))){ta.value=EX[l].t;}
  $('dcSrc').textContent='예문: '+EX[l].src;paneRule();convert();}
function setTab(t){D.tab=t;D.root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===t)));
  D.root.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==t);
  if(t!=='vowel'&&t!=='hold')micOff();}
function setDeStyle(st){DE_STYLE=st==='duden'?'duden':'siebs';LS.set('bc_dic_de',DE_STYLE);if(D.root){paneRule();convert();}}

/* (a) 가사 바꾸기 */
function paneText(){const P=D.root.querySelector('[data-pane=text]');
  P.innerHTML=`<label class="dc-lab" for="dcText">가사를 붙여 넣어요</label>
  <textarea id="dcText" class="dc-ta" rows="3" spellcheck="false" autocapitalize="off">${esc(EX[D.lang].t)}</textarea>
  <p class="dc-sub" id="dcSrc">예문: ${esc(EX[D.lang].src)}</p>
  <div class="dc-style" id="dcStyle" role="radiogroup" aria-label="독일어 표기 방식" hidden><span>표기 방식</span>
    <button type="button" role="radio" data-st="siebs">성악 무대 독일어<small>Siebs</small></button><button type="button" role="radio" data-st="duden">일반 사전식<small>Duden</small></button></div>
  <button type="button" class="dc-go" id="dcGo">IPA로 바꾸기</button>
  <p class="dc-basis" id="dcBasis"></p>
  <div id="dcOut" class="dc-out" aria-live="polite"></div>
  <p class="dc-key" id="dcKey"></p>
  <details class="dc-more"><summary>정확도의 한계</summary><div id="dcLimit"></div></details>`;
  $('dcGo').onclick=()=>convert(true);
  $('dcStyle').onclick=e=>{const b=e.target.closest('[data-st]');if(b)setDeStyle(b.dataset.st);};
  convert();}
const LIMIT={it:'강세 받은 e·o의 열림[ɛ ɔ]/닫힘[e o]은 단어마다 달라 규칙으로 못 정해요. 흔한 가사 단어는 사전으로 맞추고, 나머지는 [e]/[o]로 두고 노란 밑줄(확인)을 달아요. 모음 사이 s는 [z], z는 [ts]로 두었어요(단어마다 다를 수 있어요). 강세는 끝에서 둘째 음절이 기본이에요.',
  de:'장단은 글자 규칙(겹자음·h·자음 수)으로 정해서 합성어·외래어에서 틀릴 수 있어요. 성악 무대 독일어(Siebs)는 이중모음 [ae̯ ao̯ ɔø̯], -er [ər], r은 혀끝 [r]로, 일반 사전식(Duden)은 [aɪ̯ aʊ̯ ɔʏ̯], -er [ɐ], 모음 앞 r [ʁ]·긴 모음 뒤 r [ɐ̯]로 적어요. 같은 소리를 책마다 다르게 적을 뿐이에요. 강세는 첫 음절(앞붙이 뒤) 기본이에요.',
  fr:'끝자음 묵음·리에종은 문법(품사)에 따라 달라요. 꼭 하는 리에종만 ‿로, 해도 되는 것은 (z)로 적어요. 끝 e는 음표가 있으면 [ə]로 부른다고 보고 적어요. 동사 -ent는 소리 없음으로 봐요.',
  la:'교회(로마식) 발음이에요. 세 음절 넘는 단어의 강세는 모음 길이로 정해져 글자만으로는 알 수 없어요. 흔한 전례 단어는 사전으로, 나머지는 끝에서 둘째로 두고 노란 밑줄(확인)을 달아요.',
  ko:'표준 발음법 규칙(연음·비음화·유음화·된소리·거센소리·구개음화·ㅎ 탈락·겹받침)을 글자만 보고 적용해요. 낱말 안 사잇소리·ㄴ 첨가(물결[물껼], 꽃잎[꼰닙])와 "갈 곳[갈꼳]" 같은 꾸밈말 뒤 된소리는 문법을 봐야 해서, 흔한 가사 낱말만 작은 사전으로 고쳐요. 띄어 쓴 낱말 사이는 ㄱ·ㄷ·ㅂ 받침만 넘기고(꽃 위[꼬뒤]), ㄴ·ㅁ·ㄹ·ㅇ 받침은 제자리에 둔 채 끊지 않고 이어요(‿). 조사 "의"는 노래 관습대로 [에]로 적어요.',
  ru:'강세는 강세 부호(´)·ё·작은 사전(가사 낱말 약 400개)으로만 알아요. 사전에 없는 낱말은 강세를 짐작하지 않고 모음을 줄이지 않은 채 노란 밑줄(확인)을 달아요 — 가사에 강세 부호를 찍으면(по́мню) 정확해져요. 강세 없는 모음은 노래 관습대로 말보다 덜 줄여 о→[a], е·я→[ɪ], 낱말 끝 е→[e]로 적어요. 앞말 в·к·с는 뒷말에 붙여 동화(в саду[fsaˈdu])를 적용해요.'};
function fixKey(line){return (D.lang==='de'?'de.'+DE_STYLE:D.lang)+'|'+line.trim();}
/* 한국어 한 줄: 발음(한글)·IPA·바뀐 곳 */
function koHTML(ws,F){
  const hg=ws.map((w,j)=>(j?(w.lk?'<span class="lk">‿</span>':' '):'')+`<span class="w">${w.sy.map(s=>{const c=s.tns?'tns':(s.chg||s.vchg)?'chg':'';if(c)F[c]=1;return c?`<i class="${c}">${esc(s.hg)}</i>`:esc(s.hg);}).join('')}</span>`).join('');
  const ip=ws.map((w,j)=>(j?(w.lk?'<span class="lk">‿</span>':' '):'')+`<span class="w">${w.sy.map(s=>{const c=s.tns?'tns':s.chg?'chg':'';if(s.ipa.co)F.late=1;if(w.lk)F.lk=1;
      return (c&&s.ipa.on?`<i class="${c}">${esc(s.ipa.on)}</i>`:esc(s.ipa.on))+esc(s.ipa.nu)+(s.ipa.co?`<i class="late">${esc(s.ipa.co)}</i>`:'');}).join('<span class="dot">.</span>')}</span>`).join('');
  const why=ws.filter(w=>w.notes.length&&w.pron!==w.orig||w.notes.some(n=>/이어/.test(n))).map(w=>w.pron!==w.orig?`${esc(w.orig)}→[${esc(w.pron)}] ${esc(w.notes.join('·'))}`:`${esc(w.orig)} ${esc(w.notes.join('·'))}`);
  return {hg,ip,why};}
function convert(user){const ta=$('dcText');if(!ta)return;const lines=ta.value.split(/\n/).filter(l=>l.trim()).slice(0,24);const fixes=LS.get('bc_dic_fix',{});
  const pro=isPro();let hasDbl=false,hasLk=false,hasAmb=false,hasLia=false,hasSoft=false;const F={};
  const st=$('dcStyle');if(st){st.hidden=D.lang!=='de';st.querySelectorAll('[data-st]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.st===DE_STYLE)));}
  $('dcBasis').textContent=basisTxt();
  $('dcOut').innerHTML=lines.map((l,k)=>{let body,plain;
    if(D.lang==='ko'){const ws=koLine(l),h=koHTML(ws,F);plain=koIPA(ws,true);
      body=`<p class="dc-hg">[${h.hg}]</p><p class="dc-ipa" FXH>[${h.ip}]</p>${h.why.length?`<p class="dc-why">${h.why.join(' · ')}</p>`:''}`;}
    else{const ws=convLine(l,D.lang);
      const html=ws.map((w,j)=>{const sy=syllabify(w.tok,D.lang);const many=sy.length>1&&D.lang!=='fr';
        const s=sy.map(x=>{const st=many&&x.some(t=>t.s)?'ˈ':'';return st+x.map(t=>{const c=t.gem?'dbl':t.amb?'amb':t.lia?'lia':'';if(t.gem)hasDbl=true;if(t.amb)hasAmb=true;if(t.lia)hasLia=true;if(/ʲ/.test(t.p))hasSoft=true;return c?`<i class="${c}">${esc(t.p)}</i>`:esc(t.p);}).join('');}).join('<span class="dot">.</span>').replace(/<span class="dot">\.<\/span>ˈ/g,'ˈ');
        if(w.link)hasLk=true;
        return `<span class="w">${s}${w.opt?`<span class="opt">(${w.opt})</span>`:''}</span>${j<ws.length-1?(w.link?'<span class="lk">‿</span>':' '):''}`;}).join('');
      plain=lineIPA(ws,D.lang,{dots:true});body=`<p class="dc-ipa" FXH>[${html}]</p>`;}
    const fx=fixes[fixKey(l)];
    return `<div class="dc-line" data-k="${k}"><p class="dc-orig">${esc(l)}</p>
      ${body.replace('FXH',fx?'hidden':'')}
      <input class="dc-edit" type="text" value="${esc(fx||plain)}" aria-label="${k+1}번째 줄 IPA 고치기" ${fx?'':'hidden'} spellcheck="false" autocapitalize="off">
      <div class="dc-acts"><button type="button" class="dc-fix" data-act="edit">${fx?'고친 IPA':'IPA 고치기'}</button>${fx?'<button type="button" class="dc-fix" data-act="undo">원래대로</button>':''}</div></div>`;}).join('')||'<p class="dc-sub">가사를 넣어 주세요.</p>';
  const out=$('dcOut');
  out.querySelectorAll('.dc-line').forEach((el,k)=>{const l=lines[k];const inp=el.querySelector('.dc-edit');
    el.querySelector('[data-act=edit]').onclick=()=>{inp.hidden=false;el.querySelector('.dc-ipa').hidden=true;inp.focus();};
    inp.onchange=()=>{const f=LS.get('bc_dic_fix',{});f[fixKey(l)]=inp.value.trim();LS.set('bc_dic_fix',f);el.querySelector('[data-act=edit]').textContent='고친 IPA';};
    const u=el.querySelector('[data-act=undo]');if(u)u.onclick=()=>{const f=LS.get('bc_dic_fix',{});delete f[fixKey(l)];LS.set('bc_dic_fix',f);convert();};});
  const key=[];
  if(D.lang==='ko'){
    if(F.late)key.push('<i class="late">ŋ</i> 받침: 모음을 길게 부른 뒤 음표 끝에서 닫아요');
    if(F.chg)key.push('<i class="chg">ㅊ</i> 소리가 바뀐 곳(아래 줄에 규칙)');
    if(F.tns)key.push('<i class="tns">ㄲ</i> 된소리: 짧게, 목은 편하게');
    if(F.lk)key.push('<span class="lk">‿</span> 앞말에 끊지 않고 이어요');}
  else{
    if(hasDbl)key.push('<i class="dbl">tt</i> 겹자음: 길게 머물러요');
    if(hasLk)key.push('<span class="lk">‿</span> 이어서 한 숨에');
    if(hasLia)key.push('<i class="lia">z</i> 리에종: 숨은 끝소리');
    if(hasSoft&&D.lang==='ru')key.push('ʲ 무른 자음: 혀 가운데를 입천장에');
    if(hasAmb)key.push(D.lang==='ru'?'<i class="amb">o</i> 강세 확인: 사전에 없어 모음을 줄이지 않았어요. ´를 찍으면 정확해요':(D.lang==='it'?'<i class="amb">e</i> 확인: 앱 사전(약 170낱말) 밖이라 [e]/[o]로 둠 — 발음 사전(DOP)으로 확인':'<i class="amb">e</i> 확인: 사전으로 다시 봐요'));
    if(D.lang==='ru')key.push('ˈ 강세 음절');
    else if(D.lang!=='fr'&&pro)key.push('ˈ 강세 · <span class="dot">.</span> 음절');}
  $('dcKey').innerHTML=key.join('<br>');
  $('dcLimit').textContent=LIMIT[D.lang]+' 틀린 곳은 "IPA 고치기"로 직접 고치면 이 기기에 기억돼요.';
  if(user&&typeof toast==='function')toast('IPA로 바꿨어요','info',1500);}

/* (b) 규칙 카드 */
function paneRule(){const P=D.root&&D.root.querySelector('[data-pane=rule]');if(!P)return;
  P.innerHTML=`<p class="dc-sub">${LANGS[D.lang]} 핵심 규칙 다섯${D.lang==='de'?' · '+(DE_STYLE==='duden'?'일반 사전식 표기':'성악 무대 독일어 표기'):''}</p>`+RULES[D.lang].map((r,k)=>`<article class="dc-card"><h3>${k+1}. ${esc(r[0])}</h3><p class="dc-ex" lang="${D.lang}">${esc(ruleEx(r[1]))}</p><p class="dc-say">${esc(r[2])}</p>${k===0?`<button type="button" class="dc-fix" data-try="${k}">이 예로 바꿔 보기</button>`:''}</article>`).join('');
  P.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{const r=RULES[D.lang][+b.dataset.try][1];const ex=(r[0]==='@'?RULES_DE[r]:r).replace(/\[[^\]]*\]/g,'').replace(/·/g,'\n');$('dcText').value=ex.split('\n').map(x=>x.trim()).join('\n').trim();setTab('text');convert();});}

/* (e) 자음 길이 — 이탈리아어 겹자음: 소리 크기 흐름에서 끊김(무음) 길이를 잰다 */
const CP=[['fato','fatto'],['papa','pappa'],['eco','ecco']];
function envSVG(){const rows=[0,1].map(k=>{const r=D.cres[k],y0=6+k*70,h=54;
  let g=`<text class="ax" x="4" y="${y0+33}">${k?'②':'①'}</text><rect class="bx" x="24" y="${y0}" width="322" height="${h}"/>`;
  if(r&&r.env&&r.env.length>1){const n=r.env.length,X=i=>24+i/(n-1)*322,Y=v=>y0+h-2-Math.max(0,Math.min(1,(v-r.floor)/Math.max(1,r.peak-r.floor)))*(h-4);
    if(r.gap)g+=`<rect class="gap" x="${X(r.a).toFixed(1)}" y="${y0}" width="${Math.max(2,X(r.b)-X(r.a)).toFixed(1)}" height="${h}"/><text class="gl" x="${Math.min(300,Math.max(60,(X(r.a)+X(r.b))/2)).toFixed(1)}" y="${y0+h/2+5}">끊김 ${Math.round(r.gap)} ms</text>`;
    g+=`<polyline class="env" points="${r.env.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}"/>`;}
  else g+=`<text class="ax" x="185" y="${y0+33}" text-anchor="middle">${k?CP[D.cp][1]:CP[D.cp][0]} — 아직 안 불렀어요</text>`;
  return g;}).join('');
  return `<svg class="dc-env" id="dcEnv" viewBox="0 0 352 136" role="img" aria-label="소리 크기 흐름과 끊김 길이">${rows}</svg>`;}
function paneCons(){const P=D.root&&D.root.querySelector('[data-pane=cons]');if(!P)return;const p=CP[D.cp];
  P.innerHTML=`<p class="dc-sub">이탈리아어 겹자음: 소리가 끊기는 길이를 재요</p>
  <div class="dc-pairs" role="radiogroup" aria-label="낱말 짝">${CP.map((x,k)=>`<button type="button" role="radio" data-cp="${k}" aria-checked="${k===D.cp}" lang="it">${x[0]} · ${x[1]}</button>`).join('')}</div>
  <div class="dc-recs">${[0,1].map(k=>`<button type="button" class="dc-rec" data-rec="${k}"><small>${k?'② 겹자음':'① 홑자음'}</small><b lang="it">${p[k]}</b><span>${D.cres[k]&&D.cres[k].gap?'끊김 '+Math.round(D.cres[k].gap)+' ms':'눌러서 부르기'}</span></button>`).join('')}</div>
  <div class="dc-fig">${envSVG()}</div>
  <p class="dc-now" id="dcConsNow"></p>
  <p class="dc-sub" id="dcConsNum"></p>
  <details class="dc-more"><summary>재는 것 · 못 재는 것</summary><p>재는 것: p·t·k처럼 입이 막혀 소리가 끊기는 자음의 끊김(무음) 길이와 그 앞 모음 길이. 휴대폰 마이크의 소리 크기 흐름(5 ms 간격)만 써요.</p><p>못 재는 것: 굴리는 r·튕기는 r, l·m·n·s 겹자음(소리가 안 끊겨요), 독일어 어말 무성화, 프랑스어 비모음·리에종의 실제 소리. 이것들은 규칙 카드와 선생님 귀로 확인해요.</p><p>방 울림이 크거나 주변이 시끄러우면 끊김이 짧게 잡혀요. 같은 자리·같은 거리에서 두 낱말을 한 번씩 불러 비교해요.</p></details>`;
  P.querySelector('.dc-pairs').onclick=e=>{const b=e.target.closest('[data-cp]');if(!b||D.crec)return;D.cp=+b.dataset.cp;D.cres=[null,null];paneCons();};
  P.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>consRec(+b.dataset.rec));
  consShow();}
async function consRec(k){if(D.crec)return;micOff();const had=typeof S!=='undefined'&&!!S.stream;
  if(typeof startMic!=='function'||typeof ensureCtx!=='function'){if(typeof toast==='function')toast('마이크를 쓸 수 없어요','bad');return;}
  if(!(await startMic()))return;
  const ctx=ensureCtx();const src=ctx.createMediaStreamSource(S.stream);const sp=ctx.createScriptProcessor(256,1,1);const z=ctx.createGain();z.gain.value=0;
  const fr=[];sp.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0);let q=0;for(let i=0;i<x.length;i++)q+=x[i]*x[i];fr.push(10*Math.log10(q/x.length+1e-10));};
  src.connect(sp);sp.connect(z);z.connect(ctx.destination);D.crec={k,src,sp,z};if(ctx.state!=='running')try{await ctx.resume();}catch(e){}
  /* 마이크를 막 켰으면 소리가 흐르기까지 잠깐 기다린 뒤 '지금!'을 띄운다(첫 소리를 놓치지 않게) */
  if(!had){await new Promise(r=>setTimeout(r,500));fr.length=0;}
  const b=D.root.querySelector(`[data-rec="${k}"]`);if(b)b.classList.add('on');const lab=b&&b.querySelector('span');
  const w=CP[D.cp][k];$('dcConsNow').innerHTML=`<b>지금 "${w}"를 한 번!</b> ${k?'자음을 막은 채 한 박자 머물렀다 가요':'보통 빠르기로 또렷하게'}`;
  const t0=performance.now();
  await new Promise(res=>{const tick=()=>{const left=2.6-(performance.now()-t0)/1000;if(left<=0)return res();if(lab)lab.textContent=`듣는 중… ${left.toFixed(1)}초`;setTimeout(tick,100);};tick();});
  sp.onaudioprocess=null;try{src.disconnect();sp.disconnect();z.disconnect();}catch(e){}D.crec=null;
  if(!had&&typeof S!=='undefined'&&S.stream&&typeof stopMic==='function')stopMic();
  D.cres[k]=consGap(fr,256/ctx.sampleRate);paneCons();}
function consGap(fr,dt){const n=fr.length;if(n<30)return {err:'마이크가 아직 준비 중이었어요'};
  const sm=fr.map((v,i)=>{const a=[i?fr[i-1]:v,v,i<n-1?fr[i+1]:v].sort((x,y)=>x-y);return a[1];});
  const so=[...sm].sort((x,y)=>x-y),floor=so[Math.floor(n*0.1)],peak=so[Math.floor(n*0.97)];
  const base={env:sm,floor,peak};
  if(peak<-62||peak-floor<14)return Object.assign(base,{err:'소리가 작거나 끊김이 안 보여요'});
  const thr=floor+0.45*(peak-floor),on=sm.map(v=>v>thr),runs=[];
  for(let i=0;i<n;){if(!on[i]){i++;continue;}let j=i;while(j<n&&on[j])j++;runs.push([i,j]);i=j;}
  /* 15 ms 안 되는 틈은 잇고, 40 ms 안 되는 소리 덩어리는 버린다 */
  const mg=[];runs.forEach(r=>{const l=mg[mg.length-1];if(l&&(r[0]-l[1])*dt<0.015)l[1]=r[1];else mg.push(r.slice());});
  const seg=mg.filter(r=>(r[1]-r[0])*dt>=0.04);
  if(seg.length<2)return Object.assign(base,{err:'끊김을 못 찾았어요'});
  let best=null;for(let k=0;k<seg.length-1;k++){const g=(seg[k+1][0]-seg[k][1])*dt;if(g>0.6)continue;if(!best||g>best.g)best={g,k};}
  if(!best)return Object.assign(base,{err:'끊김이 너무 길어요(숨을 쉬었어요)'});
  const A=seg[best.k],B=seg[best.k+1],pad=Math.round(0.08/dt);
  const s0=Math.max(0,A[0]-pad),s1=Math.min(n,B[1]+pad);
  return {gap:best.g*1000,v0:(A[1]-A[0])*dt*1000,env:sm.slice(s0,s1),a:A[1]-s0,b:B[0]-s0,floor,peak,thr};}
function consShow(){const now=$('dcConsNow'),num=$('dcConsNum');if(!now)return;const r0=D.cres[0],r1=D.cres[1],pro=isPro(),p=CP[D.cp];
  const bad=[r0,r1].map((r,k)=>r&&r.err?`${k?'②':'①'} ${r.err}`:'').filter(Boolean);
  num.textContent='';
  if(bad.length){now.innerHTML=`<b>${bad[0]} — 다시 불러요</b> 한 뼘 거리에서 또렷하게 한 번`;return;}
  if(!r0&&!r1){now.innerHTML=`<b>①을 누르고 "${p[0]}"를 한 번</b> 그다음 ②로 "${p[1]}"`;return;}
  if(!r0||!r1){const r=r0||r1;now.innerHTML=`<b>${r0?'①':'②'} 끊김 ${Math.round(r.gap)} ms</b> 이제 ${r0?'②로 "'+p[1]:'①로 "'+p[0]}"를 불러요`;return;}
  const q=r1.gap/r0.gap,qs=q.toFixed(1);
  now.innerHTML=q>=1.7?`<b>좋아요, 겹자음 끊김이 ${qs}배</b> "${p[1]}"에서 한 박자 머물렀어요`:q>=1.3?`<b>조금 더 머물러요 (${qs}배)</b> 자음을 막은 채 한 칸 더 기다려요`:`<b>거의 같아요 (${qs}배)</b> "${p[1]}"는 자음에서 멈췄다 가요 — 계단 한 칸`;
  num.textContent=pro?`끊김 ${Math.round(r0.gap)} → ${Math.round(r1.gap)} ms (×${q.toFixed(2)}) · 앞 모음 ${Math.round(r0.v0)} → ${Math.round(r1.v0)} ms · 참고: 말하는 이탈리아어 겹자음은 홑자음의 약 2배`:`① ${Math.round(r0.gap)} ms · ② ${Math.round(r1.gap)} ms`;}

/* (c) 모음 연습 — 모음 사각도 */
const CH={x0:44,x1:336,y0:18,y1:236,F2a:2900,F2b:600,F1a:200,F1b:1050};
const lx=f=>CH.x0+(Math.log(CH.F2a)-Math.log(Math.max(CH.F2b,Math.min(CH.F2a,f))))/(Math.log(CH.F2a)-Math.log(CH.F2b))*(CH.x1-CH.x0);
const ly=f=>CH.y0+(Math.log(Math.max(CH.F1a,Math.min(CH.F1b,f)))-Math.log(CH.F1a))/(Math.log(CH.F1b)-Math.log(CH.F1a))*(CH.y1-CH.y0);
function chartSVG(id){const vs=VOWS.map(v=>{const t=target(v);return `<g class="tv${v===D.vowel?' on':''}" data-v="${v}"><ellipse cx="${lx(t[1]).toFixed(1)}" cy="${ly(t[0]).toFixed(1)}" rx="${v===D.vowel?22:5}" ry="${v===D.vowel?16:5}"/><text x="${lx(t[1]).toFixed(1)}" y="${(ly(t[0])-(v===D.vowel?20:8)).toFixed(1)}">${v}</text></g>`;}).join('');
  const ticksX=[2500,1500,1000,700].map(f=>`<line x1="${lx(f)}" x2="${lx(f)}" y1="${CH.y1}" y2="${CH.y1+4}"/><text class="ax" x="${lx(f)}" y="${CH.y1+16}">${f}</text>`).join('');
  const ticksY=[300,500,800].map(f=>`<line x1="${CH.x0-4}" x2="${CH.x0}" y1="${ly(f)}" y2="${ly(f)}"/><text class="ax" x="${CH.x0-6}" y="${ly(f)+4}" text-anchor="end">${f}</text>`).join('');
  return `<svg class="dc-chart" id="${id}" viewBox="0 0 352 270" role="img" aria-label="모음 사각도: 가로 F2(혀 앞뒤), 세로 F1(입 벌림)">
   <rect class="bx" x="${CH.x0}" y="${CH.y0}" width="${CH.x1-CH.x0}" height="${CH.y1-CH.y0}"/>${ticksX}${ticksY}
   <text class="cap" x="${CH.x0+2}" y="${CH.y0-5}">혀 앞 ←</text><text class="cap" x="${CH.x1}" y="${CH.y0-5}" text-anchor="end">→ 혀 뒤</text>
   <text class="cap" x="${CH.x1-4}" y="${CH.y1-6}" text-anchor="end">입 크게 ↓</text>
   <text class="ax" x="${(CH.x0+CH.x1)/2}" y="266" text-anchor="middle">F2 Hz</text><text class="ax" x="8" y="${CH.y0+8}">F1</text>
   ${vs}<polyline class="trail" points=""/><circle class="me" r="7" cx="0" cy="0" style="display:none"/></svg>`;}
function paneVowel(){const P=D.root.querySelector('[data-pane=vowel]');
  P.innerHTML=`<p class="dc-sub">모음 하나를 골라 길게 "${'아'}—" 불러요</p>
  <div class="dc-vows" role="radiogroup" aria-label="모음">${VOWS.map(v=>`<button type="button" role="radio" data-v="${v}" aria-checked="${v===D.vowel}"><b>[${v}]</b><small>${VKO[v]}</small></button>`).join('')}</div>
  <div class="dc-fig">${chartSVG('dcChart')}</div>
  <p class="dc-now" id="dcNow">마이크를 켜면 내 모음이 점으로 떠요</p>
  <p class="dc-sub" id="dcNum"></p>
  <button type="button" class="dc-go" id="dcMic">마이크 켜고 부르기</button>
  <details class="dc-more"><summary>그림 읽는 법</summary><p>가로는 혀의 앞뒤(F2), 세로는 입 벌림(F1)이에요. 점이 네모(목표) 안에 들어가면 맞아요. 지도 위 내 위치처럼 보면 돼요. 음이 높아지면 목표가 아니라 '모음 바꾸기(아지우스타멘토)' 안내로 바뀌어요. 휴대폰 마이크·방 울림에 따라 값이 흔들릴 수 있어요(참고용).</p></details>`;
  P.querySelector('.dc-vows').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;D.vowel=b.dataset.v;D.trail=[];
    P.querySelectorAll('.dc-vows [data-v]').forEach(x=>x.setAttribute('aria-checked',String(x.dataset.v===D.vowel)));
    P.querySelector('.dc-fig').innerHTML=chartSVG('dcChart');const sub=P.querySelector('.dc-sub');sub.textContent=`[${D.vowel}] ${VKO[D.vowel]} — 길게 불러요`;};
  $('dcMic').onclick=()=>{if(D.started)micOff();else micOn('vowel');};}
async function micOn(kind){if(typeof startMic!=='function'){if(typeof toast==='function')toast('마이크를 쓸 수 없어요','bad');return;}
  const ok=await startMic();if(!ok)return;D.started=kind;D.trail=[];
  const b=kind==='vowel'?$('dcMic'):$('dcHoldGo');if(b)b.textContent='멈추기';
  cancelAnimationFrame(D.loop);const step=()=>{if(!D.started)return;if(document.getElementById('app').dataset.v!=='diction'){micOff();return;}
    if(D.started==='vowel')liveVowel();else liveHold();D.loop=requestAnimationFrame(step);};D.loop=requestAnimationFrame(step);}
function micOff(){const was=D.started;D.started=false;cancelAnimationFrame(D.loop);
  const a=$('dcMic');if(a)a.textContent='마이크 켜고 부르기';const h=$('dcHoldGo');if(h&&!D.hold)h.textContent='길게 부르기 시작';
  if(was&&typeof S!=='undefined'&&S.stream&&typeof stopMic==='function')stopMic();
  if(was==='hold'&&D.hold)holdEnd();}
/* 최근 프레임에서 F1·F2·f0 (엔진 값 그대로) */
function readLive(win){if(typeof S==='undefined'||!S.live)return null;const now=performance.now()/1000;
  const rec=S.live.filter(f=>f.voiced&&now-f.t<(win||0.35));if(!rec.length)return null;
  const med=a=>{const b=a.filter(v=>v!=null).sort((x,y)=>x-y);return b.length?b[b.length>>1]:null;};
  return {f0:med(rec.map(f=>f.f0)),F1:med(rec.map(f=>f.F1)),F2:med(rec.map(f=>f.F2)),n:rec.filter(f=>f.F1).length};}
const NOTE=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];const nn=m=>NOTE[(m%12+12)%12]+(Math.floor(m/12)-1);
let lastTxt=0;
function liveVowel(){const r=readLive();const svg=$('dcChart');if(!svg)return;const me=svg.querySelector('.me'),tr=svg.querySelector('.trail');
  const t=target(D.vowel),now=performance.now();
  if(!r){if(now-lastTxt>400){$('dcNow').textContent='소리를 기다려요…';lastTxt=now;}return;}
  const midi=Math.round(typeof hzToMidi==='function'?hzToMidi(r.f0):69+12*Math.log2(r.f0/440)),pro=isPro();
  /* 높은 음: 음(f0)이 모음의 첫 울림(F1)에 닿으면 모음 모양 대신 모음 바꾸기 안내 */
  const v=voice(),hiF=fem()&&(r.f0>t[0]*0.9||r.f0>=380),hiM=!fem()&&midi>=(MPASS[v]||64);
  if(hiF||hiM||!r.F1||!r.F2){me.style.display='none';
    if(now-lastTxt>350){lastTxt=now;$('dcNow').innerHTML=hiF||hiM?agg(D.vowel,hiF,midi,r.f0,t):'소리는 들려요. 모음 모양을 재는 중…';
      $('dcNum').textContent=pro?`음 ${nn(midi)} · f0 ${Math.round(r.f0)} Hz · 목표 F1 ${Math.round(t[0])} Hz`+(hiF||hiM?' · 고음: 포먼트 측정 쉼':''):'';}
    return;}
  me.style.display='';D.trail.push([lx(r.F2),ly(r.F1)]);if(D.trail.length>24)D.trail.shift();
  me.setAttribute('cx',lx(r.F2).toFixed(1));me.setAttribute('cy',ly(r.F1).toFixed(1));tr.setAttribute('points',D.trail.map(p=>p.map(x=>x.toFixed(1)).join(',')).join(' '));
  if(now-lastTxt<350)return;lastTxt=now;
  const d1=r.F1/t[0],d2=r.F2/t[1];let msg='',ok=Math.abs(d1-1)<0.18&&Math.abs(d2-1)<0.16;
  if(ok)msg=`<b>좋아요, [${D.vowel}] 자리예요</b> 이대로 길게`;
  else if(Math.abs(d1-1)>=Math.abs(d2-1)*1.1){msg=d1<1?'<b>입을 더 열어요</b> 턱을 세로로 살짝 내려요':'<b>입을 조금 닫아요</b> 턱을 덜 벌려요';}
  else if(d2>1)msg=ROUND[D.vowel]?'<b>입술을 더 둥글게</b> 휘파람처럼 앞으로':'<b>혀를 조금 뒤로</b> 더 어둡게';
  else msg=ROUND[D.vowel]&&'yøœ'.includes(D.vowel)?'<b>혀는 앞으로, 입술만 둥글게</b> [i]·[e] 자리에서':ROUND[D.vowel]?'<b>입술을 조금 풀어요</b> 덜 오므려요':'<b>혀를 앞으로</b> 혀끝을 아랫니 뒤에';
  $('dcNow').innerHTML=msg;
  $('dcNum').textContent=pro?`F1 ${Math.round(r.F1)} / 목표 ${Math.round(t[0])} Hz · F2 ${Math.round(r.F2)} / ${Math.round(t[1])} Hz · 음 ${nn(midi)}`:'';}
/* 아지우스타멘토 안내 */
const OPEN={i:'ɪ 쪽으로(살짝 [e])',e:'ɛ 쪽으로',ɛ:'a 쪽으로',a:'그대로, 입만 더 크게',ɔ:'a 쪽으로',o:'ɔ 쪽으로',u:'ʊ 쪽으로(살짝 [o])',y:'ʏ 쪽으로(살짝 [ø])',ø:'œ 쪽으로',œ:'그대로, 입만 더 크게'};
const CLOSE={a:'ɔ 쪽으로 조금 둥글게',ɛ:'e·œ 쪽으로',e:'ø 쪽으로 살짝',i:'y 쪽으로 살짝(입술만)',ɔ:'o 쪽으로',o:'u 쪽으로 살짝',u:'그대로, 공간만 넓게',œ:'ø 쪽으로',ø:'그대로',y:'그대로'};
function agg(v,isF,midi,f0,t){const pro=isPro();
  if(isF)return `<b>높은 음: 입을 더 열어요</b> [${v}]를 ${OPEN[v]}`+(pro?` <small>(f0 ${Math.round(f0)} Hz ≥ F1 ${Math.round(t[0])} Hz → F1을 음에 맞춰 올림)</small>`:'');
  return `<b>파사지오 위: 모음을 조금 덮어요</b> [${v}]를 ${CLOSE[v]}`+(pro?` <small>(${nn(midi)} 이상, 커버링)</small>`:'');}

/* (d) 순수 모음 유지 */
function paneHold(){const P=D.root.querySelector('[data-pane=hold]');
  P.innerHTML=`<p class="dc-sub">모음 하나를 4초 길게. 모음이 끝까지 같은지 봐요</p>
  <p class="dc-now" id="dcHoldNow">이탈리아 모음은 사진처럼 멈춰 있어요. 미끄러지면 두 모음(이중모음)이 돼요</p>
  <div class="dc-fig"><svg class="dc-hold" id="dcHoldSvg" viewBox="0 0 352 150" role="img" aria-label="시간에 따른 F1·F2"><rect class="bx" x="40" y="8" width="304" height="118"/><text class="ax" x="36" y="20" text-anchor="end">F2</text><text class="ax" x="36" y="122" text-anchor="end">F1</text><text class="ax" x="192" y="144" text-anchor="middle">시간 →</text><polyline class="l2" points=""/><polyline class="l1" points=""/></svg></div>
  <p class="dc-sub" id="dcHoldNum"></p>
  <button type="button" class="dc-go" id="dcHoldGo">길게 부르기 시작</button>`;
  $('dcHoldGo').onclick=()=>{if(D.started)micOff();else{D.hold={t0:performance.now(),pts:[]};$('dcHoldNow').textContent=`[${D.vowel}] 4초 동안 같은 모양으로…`;$('dcHoldNum').textContent='';micOn('hold');}};}
function liveHold(){const H=D.hold;if(!H)return;const el=(performance.now()-H.t0)/1000;const r=readLive(0.12);
  if(r&&r.F1&&r.F2&&el>0.3)H.pts.push([el,r.F1,r.F2]);
  const svg=$('dcHoldSvg');const X=t=>40+Math.min(1,t/4.3)*304,Y2=f=>8+(1-Math.min(1,Math.max(0,(Math.log(f)-Math.log(600))/(Math.log(3000)-Math.log(600)))))*56,Y1=f=>70+(1-Math.min(1,Math.max(0,(Math.log(f)-Math.log(200))/(Math.log(1100)-Math.log(200)))))*56;
  svg.querySelector('.l2').setAttribute('points',H.pts.map(p=>X(p[0]).toFixed(1)+','+Y2(p[2]).toFixed(1)).join(' '));
  svg.querySelector('.l1').setAttribute('points',H.pts.map(p=>X(p[0]).toFixed(1)+','+Y1(p[1]).toFixed(1)).join(' '));
  $('dcHoldNum').textContent=`${Math.min(4,el).toFixed(1)}초`;
  if(el>=4.3){D.started=false;cancelAnimationFrame(D.loop);holdEnd();if(typeof S!=='undefined'&&S.stream&&typeof stopMic==='function')stopMic();}}
function nearest(F1,F2){let b=null,bd=1e9;VOWS.forEach(v=>{const t=target(v);const d=Math.hypot(Math.log(F1/t[0])*1.2,Math.log(F2/t[1]));if(d<bd){bd=d;b=v;}});return b;}
function holdEnd(){const H=D.hold;D.hold=null;const g=$('dcHoldGo');if(g)g.textContent='다시 해 보기';if(!H)return;
  const p=H.pts;const pro=isPro();
  if(p.length<8){$('dcHoldNow').innerHTML='<b>소리가 짧았어요</b> 4초 동안 끊지 말고 불러요';return;}
  const k=Math.max(3,Math.floor(p.length/4)),A=p.slice(0,k),B=p.slice(-k);
  const md=(a,i)=>{const b=a.map(x=>x[i]).sort((x,y)=>x-y);return b[b.length>>1];};
  const a1=md(A,1),a2=md(A,2),b1=md(B,1),b2=md(B,2);
  const all1=p.map(x=>x[1]),all2=p.map(x=>x[2]);const sd=a=>{const m=a.reduce((s,v)=>s+v,0)/a.length;return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/a.length)/m;};
  const c1=b1/a1-1,c2=b2/a2-1,j1=sd(all1),j2=sd(all2);
  const moved=Math.abs(c2)>0.12||Math.abs(c1)>0.15,shaky=!moved&&(j1>0.16||j2>0.14);
  const va=nearest(a1,a2),vb=nearest(b1,b2);
  let msg;
  if(moved)msg=`<b>모음이 끝에서 바뀌어요 (이중모음화)</b> `+(va!==vb?`[${va}] → [${vb}] 쪽으로 미끄러져요. 끝까지 [${va}]`:`${Math.abs(c2)>Math.abs(c1)?(c2>0?'혀가 앞으로':'혀가 뒤로'):(c1>0?'입이 열려':'입이 닫혀')} 가요. 끝까지 같은 입`);
  else if(shaky)msg='<b>모음이 조금 흔들려요</b> 턱·혀를 멈춘 채 숨만 흘려요';
  else msg='<b>끝까지 같은 모음이에요</b> 순수 모음, 좋아요';
  $('dcHoldNow').innerHTML=msg;
  $('dcHoldNum').textContent=pro?`처음 F1 ${Math.round(a1)}·F2 ${Math.round(a2)} → 끝 F1 ${Math.round(b1)}·F2 ${Math.round(b2)} Hz (F1 ${(c1*100).toFixed(0)}%, F2 ${(c2*100).toFixed(0)}%, 흔들림 ${(j1*100).toFixed(0)}/${(j2*100).toFixed(0)}%)`:'';}

function open(lang){if(lang&&LANGS[lang])D.lang=lang;if(!D.root)render();else setLang(D.lang);if(typeof go==='function')go('diction');else if(window.go)window.go('diction');}
D.lang=LS.get('bc_dic_lang','it');if(!LANGS[D.lang])D.lang='it';
window.BCDiction={ipa,open,langs:Object.assign({},LANGS),setDeStyle,deStyle:()=>DE_STYLE,
  analyze:(t,l)=>String(t||'').split(/\n/).map(x=>l==='ko'?koLine(x).map(w=>({w:w.orig,ipa:koIPA([w],true),pron:w.pron,link:!!w.lk,check:false})):convLine(x,l).map(w=>({w:w.w,ipa:wordIPA(w,l,{dots:true}),link:!!w.link,check:w.tok.some(t=>t.amb)}))),
  _setVowel(v){if(VOWS.includes(v)){D.vowel=v;const b=document.querySelector(`#dicRoot .dc-vows [data-v="${v}"]`);if(b)b.click();}}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
