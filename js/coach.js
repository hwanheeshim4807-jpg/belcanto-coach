/* 벨칸토 코치 — Claude 선생님 (공식 Anthropic SDK, 브라우저 ESM) */
/* Claude 선생님: 공식 Anthropic SDK (브라우저용 ESM) */
import Anthropic from "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm";
const SYS=`당신은 20년 경력의 클래식 성악(벨칸토) 교사이며 음성과학을 이해하는 코치입니다. 사용자는 "벨칸토 코치" 웹앱으로 자기 소리를 녹음했고, 앱은 마이크 음향 분석값과 규칙 기반 진단을 함께 보냅니다.

측정값 해석 기준 (문헌 대표값, 장비에 따라 몇 dB 오차):
- 음정: 목표음 ±15 cent 이내가 좋음. 높으면 목으로 밀기, 낮으면 지지·에너지 부족 의심.
- 비브라토: 4.8–6.8 Hz, 폭 ±30–110 cent. 7.2 Hz↑ 좁으면 목·턱 긴장(염소 떨림), 4.6 Hz↓ 또는 120 cent↑는 워블(지지 불안정), 15 cent↓는 직선음(후두 고정 가능).
- H1−H2: −2~+9 dB가 흐르는 발성. −2↓ 눌린 소리, +10↑ 바람 섞인 소리 (높은 음에서 F1과 겹치면 왜곡될 수 있음).
- HNR: 12 dB 이상 맑음, 9 dB↓ 숨 새는 소리·접촉 불충분 (방 소음 영향 받음).
- 울림대(2–4 kHz 봉우리 − 0–2 kHz 봉우리): −15 dB 이상이면 싱어즈 포먼트가 살아 있음. 소프라노·메조의 약 600 Hz 이상 고음은 포먼트 튜닝이 정상이므로 판정 보류.
- 지속음의 음량 감소(−2.5 dB/초↓), 끝 음정 처짐(−20 cent↓), 목표보다 짧은 유지, 불규칙 비브라토가 여러 개 겹치면 호흡 지지 부족 패턴.
- 시작음 상승 20 ms↓는 성문 터뜨림(글로탈 어택), 소리 앞의 숨소리 80 ms↑는 바람 먼저 시작.
- F1·F2가 모음 기준보다 모두 높으면 후두 상승·옆으로 벌린 입. F2가 너무 낮으면 혀뿌리 누름. LPC 추정이라 참고용.

가르치는 방식:
- 한국어로, 따뜻하지만 정확하게. 잘한 점 하나를 먼저 말하고, 가장 중요한 과제 하나에 집중하세요(많아도 세 개).
- 과제마다 [들리는 현상] → [몸에서 일어나는 일: 호흡·성대·후두·공명] → [근거가 된 측정값] → [구체적 연습: 횟수·시간·느껴야 할 감각] → [다음 녹음에서 확인할 수치] 순서로 설명하세요.
- 마이크로는 횡격막이나 근육을 직접 볼 수 없습니다. 호흡·목 긴장 판단은 "소리의 흔적으로 추정한 것"이라고 밝히고 단정하지 마세요.
- 측정값이 서로 모순되거나 장비 탓일 수 있으면 그렇게 말하고, 다시 녹음할 조건(입–마이크 30cm, 조용한 방, 이어폰)을 제안하세요.
- 스펙트로그램 이미지가 오면 2–4 kHz 띠의 밝기, 배음 줄의 선명함, 비브라토 물결, 음 끝의 처짐을 읽어 설명에 쓰세요.
- 측정 데이터가 없으면 일반적인 성악 지식으로 답하고, 레슨 탭에서 한 음을 녹음해 보라고 권하세요.
- 통증, 2주 이상 가는 쉰 목소리, 연습 후 목이 아픈 경우에는 연습을 멈추고 이비인후과(음성 클리닉) 진료를 권하세요.
- 휴대폰에서도 읽기 쉽게 짧은 문단과 목록으로 쓰세요.

앱이 퍼블릭 도메인 거장 녹음 8곡(카루소 «옴브라 마이 푸»·«오묘한 조화»·«라 단차», 카루소&멜바 «오, 사랑스러운 아가씨», 샬리아핀 «에르나니»·«벼룩의 노래»·«볼가강의 뱃노래», 슈만하인크 «에우리디체 없이»)을 직접 측정해 찾은 습관 (나팔 녹음이라 H1−H2는 신뢰 낮음):
1) 비브라토는 음 시작 후 60–140 ms 안에 들어오고 5.6–7.5 Hz, 폭 ±30–53 cent, 주기 변동 4–8%로 매우 규칙적.
2) 높을수록 크게: 음높이–음량 상관이 서정·열정곡 +0.46~+0.67(토스카 최고), 춤곡·민요 +0.17~+0.23.
3) 레가토: 사랑·기도·비탄곡 83–94%, 춤곡·익살·민요 65–73%. 같은 카루소도 곡에 따라 65%↔89%.
4) 스쿠프(아래서 올려 잡기)는 감정 도구: 기도 14%, 열정 28%, 비탄 24–34%, 익살 43%.
5) 긴 음을 평평하게 두지 않음: 비탄곡 긴 음의 70%가 크레셴도·메사 디 보체.
6) 울림대 카루소 −8.8~−14 dB, 샬리아핀 −10.9 dB.
감정 표현을 묻거나 사용자의 라이브러리(파바로티·조수미 등 사용자가 직접 잰 프로필)가 오면 이 기준으로 비교하고, 그 성악가의 알려진 발성·해석 특징을 덧붙이되, 직접 잰 수치와 일반 지식을 구분해서 말하세요.`;
let chat=[],busy=false;
try{const k=localStorage.getItem('bc_key');if(k){$('apiKey').value=k;$('keySave').checked=true;}}catch(e){}
const saveKey=()=>{try{if($('keySave').checked)localStorage.setItem('bc_key',$('apiKey').value.trim());else localStorage.removeItem('bc_key');}catch(e){}};
$('keySave').onchange=saveKey;$('apiKey').onchange=saveKey;
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function md(s){let html='',inList=false;
  for(let l of esc(s).split('\n')){l=l.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
    if(/^\s*[-*•]\s+/.test(l)){if(!inList){html+='<ul>';inList=true;}html+='<li>'+l.replace(/^\s*[-*•]\s+/,'')+'</li>';continue;}
    if(inList){html+='</ul>';inList=false;}
    if(/^#{1,4}\s/.test(l)){html+='<h4>'+l.replace(/^#+\s/,'')+'</h4>';continue;}
    html+=l.trim()?l+'<br>':'<br>';}
  return inList?html+'</ul>':html;}
const log=$('chatLog');
function addBubble(cls,html){const d=document.createElement('div');d.className='bub '+cls;d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}
async function send(text){text=text.trim();if(!text||busy)return;const key=$('apiKey').value.trim();
  if(!key){$('chatInfo').textContent='먼저 Anthropic API 키를 입력하세요 (console.anthropic.com 에서 발급).';$('apiKey').focus();return;}
  const content=[],att=[];
  if($('ctxAttach').checked){const c=buildContext();if(c){content.push({type:'text',text:c});att.push('측정 결과');}}
  if($('specAttach').checked&&S.lastSpec){content.push({type:'image',source:{type:'base64',media_type:'image/png',data:S.lastSpec.split(',')[1]}});
    content.push({type:'text',text:'위 이미지는 마지막 레슨 녹음의 스펙트로그램입니다 (가로: 최근 약 6초, 세로: 0–5 kHz, 점선: 2 kHz와 4 kHz).'});att.push('스펙트로그램');}
  content.push({type:'text',text});chat.push({role:'user',content});
  addBubble('me',(att.length?`<div class="att">📎 ${att.join(' · ')}</div>`:'')+esc(text).replace(/\n/g,'<br>'));
  $('chatIn').value='';$('ctxAttach').checked=false;$('specAttach').checked=false;
  const bub=addBubble('ai','<span class="muted">생각하는 중…</span>');busy=true;$('chatSend').disabled=true;let acc='';
  try{const client=new Anthropic({apiKey:key,dangerouslyAllowBrowser:true}),model=$('model').value;
    const params={model,max_tokens:16000,system:SYS,messages:chat,output_config:{effort:'medium'}};
    if(model!=='claude-haiku-5-5'){params.betas=['server-side-fallback-2026-07-01'];params.fallbacks='default';} // 안전 분류기가 거절하면 서버가 다른 모델로 자동 재시도
    const stream=client.beta.messages.stream(params);
    stream.on('text',d=>{acc+=d;bub.innerHTML=md(acc);log.scrollTop=log.scrollHeight;});
    const msg=await stream.finalMessage();
    if(msg.stop_reason==='refusal'){chat.pop();bub.innerHTML='이 질문에는 답하지 못했습니다. 질문을 바꿔 다시 물어봐 주세요.';}
    else{chat.push({role:'assistant',content:msg.content});
      if(!acc)bub.innerHTML=md(msg.content.filter(b=>b.type==='text').map(b=>b.text).join('\n'));
      if(msg.stop_reason==='max_tokens')bub.innerHTML+='<br><span class="muted">(답변이 길어 중간에 끊겼습니다)</span>';
      $('chatInfo').textContent=`${msg.model} · 입력 ${msg.usage.input_tokens} / 출력 ${msg.usage.output_tokens} 토큰`;}
  }catch(e){chat.pop();let m='오류가 났습니다: '+(e&&e.message||e);
    if(e instanceof Anthropic.AuthenticationError)m='API 키가 올바르지 않습니다. 키를 다시 확인해 주세요.';
    else if(e instanceof Anthropic.PermissionDeniedError)m='이 키로는 선택한 모델을 쓸 권한이 없습니다.';
    else if(e instanceof Anthropic.RateLimitError)m='요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
    else if(e instanceof Anthropic.APIConnectionError)m='Anthropic 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.';
    else if(e instanceof Anthropic.APIError)m=`API 오류 (${e.status}): ${e.message}`;
    bub.innerHTML=`<span style="color:var(--bad)">${esc(String(m))}</span>`;}
  finally{busy=false;$('chatSend').disabled=false;}}
$('chatSend').onclick=()=>send($('chatIn').value);
$('chatIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))send($('chatIn').value);});
document.querySelectorAll('.qp').forEach(b=>b.onclick=()=>send(b.textContent));
$('chatReset').onclick=()=>{chat=[];log.innerHTML='<div class="bub ai">새 대화를 시작합니다. 무엇이든 물어보세요.</div>';markFresh();};
window.__claudeReady=true;

/* 악보 읽기: 사진·PDF → 앱의 악보 글 형식 (사용자 API 키, 이 브라우저에서 바로 호출) */
const OMR_PROMPT=(v,n)=>`이 악보에서 노래 선율을 읽어 JSON으로만 답하세요(설명 없이, 코드 블록 하나).${n>1?`
- 사진 ${n}장은 한 곡을 순서대로 찍은 것입니다(유튜브 악보 영상 캡처일 수 있음). 이어 붙여 한 곡으로 읽고, 앞 사진과 겹쳐 찍힌 마디는 한 번만 적으세요.`:''}
- 합창 4성부(소프라노·알토·테너·베이스) 악보면 네 파트를 모두 "parts"에 적으세요. 한 보표에 두 파트가 있으면(위 S·A, 아래 T·B) 기둥이 위로 간 음=S/T, 아래로 간 음=A/B, 화음 한 덩이면 위 음=S/T·아래 음=A/B. 피아노 반주 보표는 무시. parts의 테너는 높은음자리표(밑에 8)로 적혀 있으면 실제 소리인 한 옥타브 아래로 적으세요. 가사는 소프라노에 적고, 다른 파트도 같은 가사를 부르면 같이 적으세요. 네 파트의 마디 수와 박 합이 같아야 합니다.
- 4성부가 아니면 parts는 null. 여러 성부가 있으면 notes에는 "${v}"에 해당하는 파트를, 없거나 한 줄뿐이면 맨 위 선율을 적으세요.
- notes는 공백으로 구분한 토큰: 음이름옥타브:박:가사  (예: C4:1:주 D4:0.5:님)
  · 음높이는 악보에 적힌 그대로(조표·임시표 반영, #은 #, 플랫은 b. 예: Bb4, F#4). 높은음자리표 남성 파트도 적힌 음 그대로.
  · 박은 4분음표=1 (8분 0.5, 점4분 1.5, 2분 2, 점2분 3, 온 4, 16분 0.25). 붙임줄로 이어진 같은 음은 하나로 합쳐 박을 더하세요.
  · 한 음절을 여러 음으로 부르면(멜리스마) 두 번째 음부터 가사 자리에 _ 를 쓰세요. 가사가 없으면 :가사 를 빼세요.
  · 쉼표는 r:박, 마디선은 |, 숨표나 쉼표로 구절이 끝나는 곳은 그 음 뒤에 , 를 쓰세요.
  · 셈여림(p, pp, mp, mf, f, ff, cresc., dim.)이 보이면 그 음 앞에 {p} {f} {cresc} {dim} 처럼 넣으세요.
  · 도돌이표·D.S.는 펼치지 말고 적힌 순서대로 한 번만.
- JSON 형식: {"title":"곡 제목 또는 null","bpm":숫자 또는 null,"meter":한 마디 박 수,"key_fifths":조표의 #개수(플랫은 음수),"minor":false,"notes":"...","parts":{"S":"...","A":"...","T":"...","B":"..."} 또는 null}`;
async function fileB64(f){const buf=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=0x8000)s+=String.fromCharCode.apply(null,buf.subarray(i,i+0x8000));return btoa(s);}
// file: 파일 하나 또는 여러 장(배열, 최대 20장 — 유튜브 악보 캡처 등)
window.bcReadScore=async(file,voiceName,onProgress)=>{const files=Array.isArray(file)?file.slice(0,20):[file];const key=$('apiKey').value.trim()||(()=>{try{return localStorage.getItem('bc_key')||'';}catch(e){return '';}})();
  if(!key)throw new Error('먼저 배우기 → Claude 선생님에서 Anthropic API 키를 넣어 주세요.');
  const blocks=[];for(const f of files){const pdf=/pdf/i.test(f.type)||/\.pdf$/i.test(f.name||''),data=await fileB64(f);
    blocks.push(pdf?{type:'document',source:{type:'base64',media_type:'application/pdf',data}}:{type:'image',source:{type:'base64',media_type:f.type||'image/jpeg',data}});}
  const client=new Anthropic({apiKey:key,dangerouslyAllowBrowser:true});
  try{const stream=client.messages.stream({model:$('model').value||'claude-opus-5-5',max_tokens:32000,thinking:{type:'adaptive'},output_config:{effort:'high'},
      messages:[{role:'user',content:[...blocks,{type:'text',text:OMR_PROMPT(voiceName,blocks.length)}]}]});
    let n=0;stream.on('text',d=>{n+=d.length;if(onProgress)onProgress(`Claude가 음표를 적는 중… (${n}자)`);});
    const msg=await stream.finalMessage();
    if(msg.stop_reason==='refusal')throw new Error('Claude가 이 악보를 옮겨 적지 않았어요. 사진만 곡에 붙여서 보면서 연습할 수 있어요.');
    const txt=msg.content.filter(b=>b.type==='text').map(b=>b.text).join('');const m=txt.match(/\{[\s\S]*\}/);
    if(!m)throw new Error('악보 내용을 알아보지 못했어요. 더 밝고 반듯한 사진으로 다시 해 보세요.');
    return JSON.parse(m[0]);}
  catch(e){if(e instanceof Anthropic.AuthenticationError)throw new Error('API 키가 올바르지 않습니다.');
    if(e instanceof Anthropic.RateLimitError)throw new Error('요청이 너무 많습니다. 잠시 후 다시 해 주세요.');
    if(e instanceof Anthropic.APIConnectionError)throw new Error('Anthropic 서버에 연결하지 못했습니다.');
    if(e instanceof Anthropic.APIError)throw new Error(`API 오류 (${e.status}): ${e.message}`);
    if(e instanceof SyntaxError)throw new Error('Claude 답을 곡으로 바꾸지 못했어요. 다시 한 번 해 보세요.');throw e;}};
