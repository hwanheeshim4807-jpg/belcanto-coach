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
