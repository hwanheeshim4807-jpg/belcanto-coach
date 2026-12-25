/* =====================================================================
   벨칸토 코치 13차 — 이론 6주제를 '짧은 카드 레슨'으로 (시험판 bc-13-app 전용, 사용자 피드백 12-12)
   - 이론 주제를 누르면 3~5장 카드가 한 장씩 넘어가요: 위 진행 막대(1/5) · 큰 움직이는 그림 · 선생님 얼굴+한 줄 · '다음'
   - 마지막 카드: '이걸 실전에서 연습해 볼까요?' + '연습하러 가기'(그 주제의 #thGo) + '나중에 할게요'(#thBack)
   - 끝내면 이론 목록 그 주제에 완료 표시(네이비 원 + 흰 체크), localStorage bc13_th_done
   - 근거·근거 보기·단계 글은 화면에서 숨기기만 함(THEORY·BCTheory6 데이터와 v13.js thSync는 그대로)
   - 그림: xrayfig.js 해부도(BCFig.XRay)와 img/v3/drill 그림을 다시 씀 + 간단한 SVG. 새 그림 파일 없음
   - 움직임 줄이기(prefers-reduced-motion · html[data-reduced])에서는 움직임 끔 (소리는 그대로 남)
   - 12-12 2차(th2): 카드 바탕 = 바른 것 초록(#CFF0DE)·틀린 것 빨강(#FAD4D5)·설명 모래(#F2E3D5), 틀린 곳은 그림에 빨갛게.
     카드가 나오면 선생님 목소리(기기 음성 합성 — 남자 파트는 BCBreathVoice.pick()의 남자 목소리)로 한 줄을 읽고,
     이어서 예시 소리(BCSound.voice.example — 연습 화면 예시와 같은 합성 목소리)가 나오며 그림이 소리에 맞춰 움직임.
     🔊 = 다시 듣기. 자동 재생이 막히면 🔊가 깜박이고 '다음'을 누를 때 같이 남.
     후두 위치·모음과 딕션(+울림 맞추기 턱 카드)은 v13headfig.js(BCHeadFig, XRay와 같은 방식의 머리·목 단면) 그림.
   함수 지우지 않고 show만 감쌈. var/function만.
   ===================================================================== */
(function(){
  'use strict';
  var view = document.getElementById('view-theory-detail');
  if (!view) return;
  function el(id){ return document.getElementById(id); }
  function reduced(){
    return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-reduced') === '1');
  }
  /* 카드 바탕: 바른 것 = 초록, 틀린 것 = 빨강, 설명 = 모래 (글은 모두 네이비) */
  var C = { g:'#CFF0DE', b:'#FAD4D5', n:'#F2E3D5', blue:'#9CBFE9', coral:'#FF8369', lav:'#C3BDE9', sand:'#F2E3D5' };
  var TONE_LABEL = { g:'바른 것', b:'틀린 것', n:'설명' };
  var IMG = { lar:'img/v3/drill/larynx_a.webp', hum:'img/v3/drill/larynx_b.webp', vert:'img/v3/drill/vertical_a.webp', vow:'img/v3/drill/vowels_a.webp' };
  /* 머리·목 단면(v13headfig.js) 자세 */
  function HV(v, o){ var p = window.BCHeadFig ? BCHeadFig.vowel(v) : {}; if (o) for (var k in o) p[k] = o[k]; return p; }
  function HM(a, b, u, o){ var p = window.BCHeadFig ? BCHeadFig.mix(BCHeadFig.vowel(a), BCHeadFig.vowel(b), u) : {}; if (o) for (var k in o) p[k] = o[k]; return p; }

  /* ---------- 6주제 카드 (한 줄 25자 안쪽)
     t: g 바른 것(초록) · b 틀린 것(빨강) · n 설명(모래)
     f: 그림  ·  x: 설명 다음에 나오는 예시 소리(BCSound 합성 목소리 — 연습 화면 예시와 같은 소리 엔진)
     hf 그림의 pose(e)는 예시 소리 한 음(e: i 몇째 음, up 0~1 높이, v 모음)마다 단면 자세
     lb: 부위 이름표 { p: 그림 안 부위 선택자, n: 이름, l: 움직임 한 줄 } — v13label.js(BCPartLabel)로 그 부위만 빛나고 나머지 흐림 ---------- */
  var LES = [
    [ /* 0 숨과 지지 */
      { t:'g', lb:{ p:'diaph', n:'횡격막', l:'숨 쉴 때 내려가요' }, f:{ k:'an', m:'breath', pre:1, shal:1, st:{ r:'breath_front_rest', i:'breath_front_inhale', x:'breath_front_exhale' } }, x:{ k:'sus', kind:'good', v:'a', d:2.4, pre:1.6 }, s:'숨 들이쉬면 배와 갈비뼈 옆이 넓어져요' },
      { t:'b', lb:{ p:'shoulder', n:'어깨·쇄골', l:'숨 쉴 때 올라가요' }, f:{ k:'an', m:'breath', pre:1, shal:1, st:{ r:'breath_front_rest', i:'breath_front_inhale', x:'breath_front_exhale' } }, x:{ k:'sus', kind:'collapse', v:'a', d:2.4, pre:1.6 }, s:'어깨는 올리지 않아요' },
      { t:'g', lb:{ p:'ribs', n:'갈비뼈', l:'넓게 버텨요' }, f:{ k:'an', m:'breath', st:{ r:'breath_front_rest', i:'breath_front_inhale', x:'breath_front_exhale' } }, x:{ k:'sus', kind:'good', v:'a', d:3.2 }, s:'내쉴 때도 갈비뼈는 넓게 지켜요' },
      { t:'b', lb:{ p:'diaph', n:'횡격막', l:'한 번에 올라와요' }, f:{ k:'an', m:'breath', fast:1, st:{ r:'breath_front_rest', i:'breath_front_inhale', x:'breath_front_exhale' } }, x:{ k:'sus', kind:'collapse', v:'o', d:3.2 }, s:'숨이 한 번에 빠지면 소리가 꺼져요' },
      { t:'g', lb:{ p:'diaph', n:'횡격막', l:'천천히 올라와요' }, f:{ k:'an', m:'breath', pre:1, st:{ r:'breath_front_rest', i:'breath_front_inhale', x:'breath_front_exhale' } }, x:{ k:'sus', kind:'good', v:'o', d:3.4, pre:1.6 }, s:'숨은 천천히, 고르게 내보내요' }
    ],
    [ /* 1 성구와 파사지오 */
      { t:'n', lb:{ p:'.fl', n:'성대', l:'두껍게 닿아요' }, f:{ k:'folds', w:32, amp:16, hz:1.1 }, x:{ k:'sus', kind:'good', v:'a', m:-9, d:2.2 }, s:'가슴 소리는 성대가 두껍게 닿아요' },
      { t:'n', lb:{ p:'.fl', n:'성대', l:'얇게 닿아요' }, f:{ k:'folds', w:11, amp:9, hz:2.2 }, x:{ k:'sus', kind:'good', v:'a', m:6, d:2.2 }, s:'머리 소리는 성대가 얇게 닿아요' },
      { t:'n', f:{ k:'ladder', mode:'band' }, x:{ k:'ladder' }, s:'둘이 바뀌는 곳이 파사지오예요' },
      { t:'b', f:{ k:'ladder', mode:'break' }, x:{ k:'ladder', brk:1 }, s:'밀어붙이면 그곳에서 소리가 끊겨요' },
      { t:'g', f:{ k:'ladder', mode:'smooth' }, x:{ k:'ladder' }, s:'그곳을 끊기지 않게 이어 불러요' }
    ],
    [ /* 2 올바른 발성 */
      { t:'g', lb:{ p:'.fl', n:'성대', l:'부드럽게 닫혀요' }, f:{ k:'folds', w:20, amp:12, hz:1.6 }, x:{ k:'sus', kind:'good', v:'a', d:2.6 }, s:'성대가 부드럽게 닫혀야 좋은 소리' },
      { t:'b', lb:{ p:'.fl', n:'성대', l:'세게 눌려 꽉 닫혀요' }, f:{ k:'folds', w:22, amp:4, hz:2.6, mode:'pressed' }, x:{ k:'sus', kind:'pressed', v:'a', d:2.6 }, s:'목에 힘을 주면 소리가 조여요' },
      { t:'b', lb:{ p:'.gl', n:'성대 틈', l:'덜 닫혀 숨이 새요' }, f:{ k:'folds', w:18, amp:10, hz:1.6, mode:'leak' }, x:{ k:'sus', kind:'breathy', v:'a', d:2.6 }, s:'힘이 너무 빠지면 숨이 새요' },
      { t:'g', lb:{ p:'.fl', n:'성대', l:'편하게 닫혀요' }, f:{ k:'folds', w:20, amp:12, hz:1.4 }, x:{ k:'sus', kind:'good', v:'o', d:2.6 }, s:'그 가운데, 편하게 닫힌 소리예요' }
    ],
    [ /* 3 울림 맞추기 */
      { t:'n', lb:{ p:'oral', n:'입 안', l:'소리가 울려요' }, f:{ k:'an', m:'still', hear:1, st:{ a:'oral_cavity_section' } }, x:{ k:'sus', kind:'good', v:'a', d:2.6 }, s:'목과 입 안은 소리의 울림통이에요' },
      { t:'g', lb:{ p:'oral', n:'입 안·목 안', l:'울림이 커져요' }, f:{ k:'an', m:'seq', st:{ s0:'oral_side_hum', s1:'oral_side_ma' } }, x:{ k:'hum' }, s:'울림이 맞으면 입술 앞이 간질간질해요' },
      { t:'g', lb:{ p:'jaw', n:'아래턱', l:'세로로 내려가요' }, f:{ k:'an', m:'up', st:{ a:'oral_side_basic', b:'oral_side_ma' } }, x:{ k:'scale', v:'a' }, s:'높은 음일수록 턱을 세로로 열어요' },
      { t:'b', lb:{ p:'jaw', n:'아래턱', l:'닫힌 채 있어요' }, f:{ k:'an', m:'up', rest:1, hear:1, st:{ a:'oral_side_basic', b:'oral_side_ma' } }, x:{ k:'scale', v:'a', flat:1 }, s:'턱을 닫은 채 올라가면 소리가 납작해요' }
    ],
    [ /* 4 후두 위치 — 머리·목 단면 */
      { t:'g', lb:{ p:'lar', n:'후두', l:'편한 자리에 있어요' }, f:{ k:'an', m:'up', by:'lar', rest:1, hear:1, crop:'neck', st:{ a:'oral_side_larynx_stable', b:'oral_side_larynx_wrong' } }, x:{ k:'scale', v:'a' }, s:'목울대(후두)는 편한 자리에 그대로' },
      { t:'b', lb:{ p:'lar', n:'후두', l:'음 따라 올라가요' }, f:{ k:'an', m:'up', by:'lar', crop:'neck', st:{ a:'oral_side_larynx_stable', b:'oral_side_larynx_wrong' } }, x:{ k:'scale', v:'a', lar:1 }, s:'음 따라 올라가면 목이 조여요' },
      { t:'g', lb:{ p:'lar', n:'후두', l:'하품 시작처럼 조금 낮게' }, f:{ k:'an', m:'still', hear:1, st:{ a:'oral_side_larynx_stable' } }, x:{ k:'sus', kind:'good', v:'o', m:-2, d:2.6 }, s:'하품 시작처럼 조금 낮게 두면 소리가 깊어져요' },
      { t:'b', lb:{ p:'tongue', n:'혀뿌리', l:'눌려 내려가요' }, f:{ k:'an', m:'still', hear:1, st:{ a:'oral_side_larynx_stable' } }, /* bc-63(사용자): 머리 단면 대신 다른 카드와 같은 해부도 */ x:{ k:'sus', kind:'good', v:'a', d:2.2, pmod:{ lar:0.82, tilt:2600 } }, s:'억지로 누르지는 않아요' }
    ],
    [ /* 5 모음과 딕션 — 머리·목 단면 */
      { t:'n', lb:{ p:'tongue', n:'혀', l:'모음마다 바뀌어요' }, f:{ k:'an', m:'vow', st:{ A:'tongue_vowels#A', I:'tongue_vowels#I', U:'tongue_vowels#U' } }, x:{ k:'vowels' }, s:'모음마다 혀와 입 모양이 달라요' },
      { t:'b', lb:{ p:'tongue', n:'혀', l:'가운데 음에서 너무 내려가요' }, f:{ k:'an', m:'still', hear:1, st:{ I:'tongue_vowels#I' } }, /* bc-63(사용자) */ x:{ k:'sus', kind:'good', v:'e', d:2.0 }, s:'혀가 너무 내려가면 “이”가 “에”처럼 들려요' },
      { t:'g', lb:{ p:'jaw', n:'아래턱', l:'조금 더 열려요' }, f:{ k:'an', m:'up', st:{ a:'oral_side_basic', b:'oral_side_ma' } }, x:{ k:'scale', v:'a' }, s:'높은 음에선 모음이 조금 열려요' },
      { t:'g', lb:{ p:'tongue', n:'혀', l:'높은 음에서 조금 내려가요' }, f:{ k:'an', m:'still', hear:1, st:{ I:'tongue_vowels#I' } }, x:{ k:'sus', kind:'good', v:'i', m:5, d:2.2 }, s:'높은 음에서는 혀가 조금 내려가도 괜찮아요' },
      { t:'g', f:{ k:'cv' }, x:{ k:'cv' }, s:'자음은 짧게, 모음은 길게' }
    ]
  ];
  /* bc-63(사용자): 캐릭터는 카드 글(요약)을 그대로 읽지 않고 친절한 선생님처럼 풀어서 설명한 뒤 그림에 맞는 소리를 들려줌.
     바른 것·틀린 것은 '전' 소리와 '후' 소리를 이어 들려줘 차이를 바로 듣게 함. q: [{ s:말, x:예시 소리 }, …] */
  var QSEQ = [
    [ [ { s:'숨을 들이쉴 때는 배와 옆구리 갈비뼈가 풍선처럼 넓어져요. 먼저 숨을 거의 안 쉬고 낸 소리를 들어 볼게요.', x:{ k:'sus', kind:'collapse', v:'a', d:2.0 } }, { s:'이번엔 배와 갈비뼈를 넓히며 숨을 채운 다음 낸 소리예요. 훨씬 단단하죠?', x:{ k:'sus', kind:'good', v:'a', d:2.4 } } ],
      [ { s:'숨을 들이쉴 때 어깨가 들썩이면 목까지 같이 굳어요. 어깨로 숨 쉬고 낸 소리부터 들어 봐요.', x:{ k:'sus', kind:'collapse', v:'a', d:2.0 } }, { s:'어깨는 그대로 두고 배로 숨 쉬면 이렇게 편하게 나와요.', x:{ k:'sus', kind:'good', v:'a', d:2.4 } } ],
      [ { s:'소리를 내는 동안에도 갈비뼈를 넓게 버텨 주면 소리가 오래 가요. 갈비뼈가 금방 좁아지면 이래요.', x:{ k:'sus', kind:'collapse', v:'a', d:2.4 } }, { s:'넓게 지키면서 내면 이렇게 끝까지 고르게 이어져요.', x:{ k:'sus', kind:'good', v:'a', d:3.2 } } ],
      [ { s:'숨을 한꺼번에 내보내면 소리가 금방 힘을 잃어요. 먼저 천천히 내쉬며 낸 소리예요.', x:{ k:'sus', kind:'good', v:'o', d:2.6 } }, { s:'이번엔 숨이 한 번에 빠져 버린 소리예요. 끝이 꺼지는 게 들리죠?', x:{ k:'sus', kind:'collapse', v:'o', d:2.6 } } ],
      [ { s:'숨은 수도꼭지를 살짝 연 것처럼 조금씩 고르게 써요. 급하게 쓰면 이래요.', x:{ k:'sus', kind:'collapse', v:'o', d:2.2 } }, { s:'천천히 고르게 쓰면 이렇게 길고 편안해요.', x:{ k:'sus', kind:'good', v:'o', d:3.4 } } ] ],
    [ [ { s:'낮은 음에서는 성대가 두툼하게 맞닿아 가슴이 울리는 소리가 나요. 이게 가슴 소리예요.', x:{ k:'sus', kind:'good', v:'a', m:-9, d:2.2 } } ],
      [ { s:'높은 음으로 가면 성대가 얇게 늘어나며 닿아요. 아까 가슴 소리를 다시 들어 보고요.', x:{ k:'sus', kind:'good', v:'a', m:-9, d:1.8 } }, { s:'이게 성대가 얇게 닿는 머리 소리예요. 느낌이 가볍죠?', x:{ k:'sus', kind:'good', v:'a', m:6, d:2.2 } } ],
      [ { s:'가슴 소리에서 머리 소리로 넘어가는 구간을 파사지오라고 해요. 아래에서 위로 올라가며 들어 봐요.', x:{ k:'ladder' } } ],
      [ { s:'그 구간을 힘으로 밀어붙이면 소리가 뚝 끊기며 뒤집혀요. 한번 들어 볼까요?', x:{ k:'ladder', brk:1 } }, { s:'힘을 조금 빼고 이어 부르면 이렇게 매끄러워요.', x:{ k:'ladder' } } ],
      [ { s:'목표는 바뀌는 곳이 티 나지 않게 이어 부르는 거예요. 끊긴 소리와', x:{ k:'ladder', brk:1 } }, { s:'이어진 소리를 비교해 봐요.', x:{ k:'ladder' } } ] ],
    [ [ { s:'좋은 소리는 성대가 너무 세지도 약하지도 않게 부드럽게 닫힐 때 나요. 먼저 꽉 조인 소리예요.', x:{ k:'sus', kind:'pressed', v:'a', d:1.8 } }, { s:'이번엔 부드럽게 닫힌 소리예요. 훨씬 편하게 울리죠?', x:{ k:'sus', kind:'good', v:'a', d:2.6 } } ],
      [ { s:'목에 힘을 주면 성대가 세게 눌려서 소리가 답답해져요. 먼저 편한 소리를 들어 봐요.', x:{ k:'sus', kind:'good', v:'a', d:1.8 } }, { s:'이건 목에 힘을 준 소리예요. 조이는 느낌이 들리죠?', x:{ k:'sus', kind:'pressed', v:'a', d:2.6 } } ],
      [ { s:'반대로 힘을 너무 빼면 성대 사이로 숨이 새어 나가요. 먼저 편한 소리예요.', x:{ k:'sus', kind:'good', v:'a', d:1.8 } }, { s:'이건 숨이 새는 소리예요. 바람 소리가 섞여 있죠?', x:{ k:'sus', kind:'breathy', v:'a', d:2.6 } } ],
      [ { s:'조인 소리와 새는 소리, 그 가운데를 찾는 거예요. 조인 소리,', x:{ k:'sus', kind:'pressed', v:'o', d:1.6 } }, { s:'숨 새는 소리,', x:{ k:'sus', kind:'breathy', v:'o', d:1.6 } }, { s:'그리고 그 가운데, 편하게 닫힌 소리예요.', x:{ k:'sus', kind:'good', v:'o', d:2.6 } } ] ],
    [ [ { s:'성대에서 난 작은 소리가 목과 입 안을 지나며 커져요. 그래서 목과 입 안을 울림통이라고 불러요.', x:{ k:'sus', kind:'good', v:'a', d:2.6 } } ],
      [ { s:'울림이 잘 맞으면 입술과 코 앞이 간질간질해요. 음 하고 울린 다음 아로 열어 볼게요.', x:{ k:'hum' } } ],
      [ { s:'높이 올라갈수록 턱을 세로로 열어 울림통을 넓혀 줘요. 먼저 턱을 닫고 올라간 소리예요.', x:{ k:'scale', v:'a', flat:1 } }, { s:'이번엔 턱을 세로로 열며 올라간 소리예요.', x:{ k:'scale', v:'a' } } ],
      [ { s:'턱을 닫은 채 올라가면 울림통이 좁아져 소리가 납작해져요. 먼저 턱을 연 소리예요.', x:{ k:'scale', v:'a' } }, { s:'이건 닫은 채 올라간 소리예요. 납작하게 들리죠?', x:{ k:'scale', v:'a', flat:1 } } ] ],
    [ [ { s:'목울대, 그러니까 후두는 음이 바뀌어도 편한 자리에 머무는 게 좋아요. 먼저 후두가 따라 올라간 소리예요.', x:{ k:'scale', v:'a', lar:1 } }, { s:'이번엔 편한 자리에 두고 부른 소리예요.', x:{ k:'scale', v:'a' } } ],
      [ { s:'음을 따라 후두가 올라가면 목이 좁아지며 조여요. 먼저 편하게 부른 소리예요.', x:{ k:'scale', v:'a' } }, { s:'이건 후두가 따라 올라간 소리예요. 끝이 조이죠?', x:{ k:'scale', v:'a', lar:1 } } ],
      [ { s:'하품을 막 시작할 때처럼 목 안을 살짝 열면 후두가 조금 내려가요. 먼저 보통 소리예요.', x:{ k:'sus', kind:'good', v:'o', m:-2, d:2.0, pmod:{ lar:1.12 } } }, { s:'하품 시작처럼 열고 낸 소리예요. 더 깊고 둥글죠?', x:{ k:'sus', kind:'good', v:'o', m:-2, d:2.6 } } ],
      [ { s:'그렇다고 혀뿌리로 후두를 꾹 누르면 소리가 먹먹해져요. 먼저 자연스러운 소리예요.', x:{ k:'sus', kind:'good', v:'a', d:2.0 } }, { s:'이건 혀뿌리로 누른 소리예요. 억지로 누르지 않아요.', x:{ k:'sus', kind:'good', v:'a', d:2.2, pmod:{ lar:0.82, tilt:2600 } } } ] ],
    [ [ { s:'모음이 바뀔 때마다 혀와 입 모양이 조금씩 달라져요. 아, 에, 이, 오, 우를 들어 봐요.', x:{ k:'vowels' } } ],
      [ { s:'이를 부를 때 혀가 너무 내려가면 에처럼 들려요. 먼저 바른 이 소리예요.', x:{ k:'sus', kind:'good', v:'i', d:1.8 } }, { s:'이건 혀가 내려간 소리예요. 에처럼 들리죠?', x:{ k:'sus', kind:'good', v:'e', d:2.0 } } ],
      [ { s:'높은 음에서는 모음을 조금 열어 주면 편하게 올라가요. 들어 볼게요.', x:{ k:'scale', v:'a' } } ],
      [ { s:'높은 음에서는 혀가 조금 내려가도 괜찮아요. 그래야 소리가 편하게 열려요.', x:{ k:'sus', kind:'good', v:'i', m:5, d:2.2 } } ],
      [ { s:'가사를 부를 때 자음은 짧고 또렷하게, 모음은 길게 이어 불러요. 들어 봐요.', x:{ k:'cv' } } ] ]
  ];
  (function(){ for (var t = 0; t < LES.length; t++) for (var i = 0; i < LES[t].length; i++) if (QSEQ[t] && QSEQ[t][i]) LES[t][i].q = QSEQ[t][i]; })();
  /* bc-69(사용자 12-25 "연습에 맞춰"): 남성 파트는 전환(파사지오) 위에서 턱을 더 여는 대신 '아'를 '어' 쪽으로 살짝 닫음 — '높은 음에서 턱 열기' 연습(v3drills coverFrom)과 같은 말.
     여성·파트 모름은 위의 원래 카드. 바뀌는 카드는 3-2(울림 맞추기), 5-2(모음과 딕션) 둘뿐 */
  var MLES = {};
  (function(){
    function sw(t, i, o){ var L = MLES[t] || (MLES[t] = LES[t].slice()), c = {}, k; for (k in LES[t][i]) c[k] = LES[t][i][k]; for (k in o) c[k] = o[k]; L[i] = c; }
    sw(3, 2, { s:'낮은 음은 세로로, 전환 위는 살짝 닫아요',
      q:[ { s:'낮은 음은 턱을 세로로 열고, 전환 위에서는 ‘아’ 소리를 ‘어’ 쪽으로 살짝 닫아요. 먼저 턱을 닫고 올라간 소리예요.', x:{ k:'scale', v:'a', flat:1 } }, { s:'이번엔 턱을 세로로 열며 올라간 소리예요.', x:{ k:'scale', v:'a' } } ] });
    sw(5, 2, { s:'높은 음에선 ‘아’를 ‘어’ 쪽으로 살짝', lb:{ p:'jaw', n:'아래턱', l:'더 벌리지 않아요' }, f:{ k:'an', m:'still', hear:1, st:{ a:'oral_side_ma' } }, x:{ k:'scale', v:'a', cov:1 },
      q:[ { s:'전환 위의 높은 음에서는 ‘아’ 소리를 ‘어’ 쪽으로 살짝 닫으면 편하게 이어져요. 들어 볼게요.', x:{ k:'scale', v:'a', cov:1 } } ] });
  })();
  /* 남성이면 전환이 시작되는 음(미디 번호), 여성·모름이면 null — v13res.js coverLo와 같은 기준 */
  function maleHigh(){
    try {
      var D = window.BCDrills, v = voiceId();
      if (D && D.partUnknown && D.partUnknown()){ if (!D.guess || D.guess() !== 'm') return null; v = 'baritone'; }
      if (!VOICES[v] || VOICES[v].female || !window.BCPass) return null;
      var b = BCPass.band(v); return b ? b.lo : null;
    } catch(e){ return null; }
  }
  /* bc-67: 견줌 소리(카드의 표와 다른 쪽) 표시 — 보통은 마지막 소리가 카드 본래 소리, 0-1·1-3만 첫 소리가 본래 소리 */
  var OWN_FIRST = { '0-1':1, '1-3':1 };
  MLES[3][2].q[0].con = 1;
  (function(){ for (var t = 0; t < LES.length; t++) for (var i = 0; i < LES[t].length; i++){ var q = LES[t][i].q || [], own = OWN_FIRST[t + '-' + i] ? 0 : q.length - 1; for (var k = 0; k < q.length; k++) q[k].con = k === own ? 0 : 1; } })();
  window.BCLesson13 = { list:LES, tone:TONE_LABEL };

  /* ---------- 완료 기록 ---------- */
  var DONE_KEY = 'bc13_th_done';
  function doneMap(){ try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}') || {}; } catch(e){ return {}; } }
  function markDone(i){ var m = doneMap(); m[i] = 1; try { localStorage.setItem(DONE_KEY, JSON.stringify(m)); } catch(e){} paintDone(); }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function paintDone(){
    var m = doneMap();
    var cards = document.querySelectorAll('.th-card[data-th]');
    for (var i = 0; i < cards.length; i++){
      var c = cards[i], k = c.getAttribute('data-th'), b = c.querySelector('.v13-thdone');
      if (m[k]){
        if (!b){ b = document.createElement('span'); b.className = 'v13-thdone'; b.innerHTML = CHECK; b.setAttribute('role','img'); b.setAttribute('aria-label','다 봤어요'); var im0 = c.querySelector('.th-img'); c.insertBefore(b, im0 ? im0.nextSibling : c.firstChild); }
        c.classList.add('v13-th-isdone');
      } else if (b){ b.parentNode.removeChild(b); c.classList.remove('v13-th-isdone'); }
    }
  }

  /* ---------- 이론 목록: 주제 아이콘 + 화면 높이를 6줄이 고르게 나눔 ---------- */
  var THIC = [
    '<path d="M12 3v7M12 9c-2 0-3-2-5-2-2.5 0-3.5 3.5-3.5 7.5 0 3 1.2 5.5 3.2 5.5 2.3 0 4.3-1.2 4.3-4.5V9M12 9c2 0 3-2 5-2 2.5 0 3.5 3.5 3.5 7.5 0 3-1.2 5.5-3.2 5.5-2.3 0-4.3-1.2-4.3-4.5V9"/>',
    '<path d="M3 20h5v-4.5h5V11h5V6.5h3"/>',
    '<path d="M12 3c-4.8 0-8 4-8 9s3.2 9 8 9 8-4 8-9-3.2-9-8-9z"/><path d="M9 7l3 11 3-11"/>',
    '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    '<path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/>',
    '<path d="M3 12c3-4.5 15-4.5 18 0-3 5.5-15 5.5-18 0z"/><path d="M5 12h14"/>'
  ];
  function listIcons(){
    var cards = document.querySelectorAll('#view-theory .th-card[data-th]');
    for (var i = 0; i < cards.length; i++){
      var c = cards[i]; if (c.querySelector('.v13-thic')) continue;
      var k = +c.getAttribute('data-th'), ic = document.createElement('span');
      ic.className = 'v13-thic'; ic.setAttribute('aria-hidden', 'true');
      ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (THIC[k] || THIC[0]) + '</svg>';
      c.insertBefore(ic, c.firstChild);
    }
  }
  function fitList(){
    var v = document.getElementById('view-theory'), list = v && v.querySelector('.sess-list');
    if (!list || !v.classList.contains('on')) return;
    if (list.querySelector('.bcard')) return; /* 12-23: 그림 카드 높이는 js/bc-card.js가 정함 */
    list.style.height = '';
    var top = list.getBoundingClientRect().top, tb = document.querySelector('.tabbar'), bottom = innerHeight;
    if (tb){ var r = tb.getBoundingClientRect(); if (r.height > 0 && r.top > top && getComputedStyle(tb).display !== 'none') bottom = r.top; }
    var h = Math.floor(bottom - top - 16), n = list.querySelectorAll('.th-card').length || 6;
    var cols = (getComputedStyle(list).gridTemplateColumns || '').split(' ').length || 1, rw = Math.ceil(n / cols); /* bc-65: 두 칸 타일 — 줄 수만큼, 한 줄은 150px까지 */
    var hx = Math.min(h, rw * 150 + (rw - 1) * 12); if (hx >= rw * 104 + (rw - 1) * 12) list.style.height = hx + 'px';
  }
  window.addEventListener('resize', function(){ try { fitList(); } catch(e){} });
  listIcons();
  /* 이론 목록을 처음 열 때 새 해부도 그림을 미리 불러 둠 */
  setTimeout(function(){ try { anPreload(); } catch(e){} }, 1500);

  /* 2차(12-23): 다시 듣기 스피커 그림 하나 — 이론·준비(js/bc-prep.js)가 같이 쓰고, 턱 설명(js/bc-jaw.js)과 같은 그림 */
  var SPK = window.BC_SPK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z"/><path d="M15.5 9a4 4 0 010 6"/></svg>';

  /* ---------- 화면 틀 ---------- */
  var box = document.createElement('section');
  box.className = 'v13-les'; box.id = 'v13Les'; box.setAttribute('aria-label','이론 레슨');
  box.innerHTML =
    '<div class="v13-les-top"><div class="v13-les-bar" role="group" aria-label="카드 바로 가기"><i></i></div><span class="v13-les-num"></span></div>' +
    '<div class="v13-les-fig"><div class="v13-les-spread" aria-hidden="true"></div><div class="v13-les-art"></div>' +
      '<svg class="v13-les-leader" aria-hidden="true"><line class="v13-les-leadline" x1="0" y1="0" x2="0" y2="0"></line><circle class="v13-les-leaddot" r="4" cx="0" cy="0"></circle></svg>' +
      '<span class="v13-les-char" aria-hidden="true"></span></div>' +
    '<div class="v13-les-say"><p class="v13-les-line" aria-live="polite"></p>' +
      '<button type="button" class="v13-les-snd press" aria-label="다시 듣기">' + SPK + '</button></div>' +
    '<div class="v13-les-acts">' +
      '<button type="button" class="v13-les-go press">연습하러 가기</button>' +
      '<div class="v13-les-nav"><button type="button" class="v13-les-prev press">‹ 이전</button>' +
      '<button type="button" class="v13-les-next press">다음 ›</button></div>' +
      '<button type="button" class="v13-les-later">나중에 할게요</button>' +
    '</div>';
  var title = el('thTitle');
  if (title && title.parentNode === view) view.insertBefore(box, title.nextSibling); else view.appendChild(box);
  var Q = function(s){ return box.querySelector(s); };
  var barI = Q('.v13-les-bar i'), bar = Q('.v13-les-bar'), num = Q('.v13-les-num'), fig = Q('.v13-les-fig'), spread = Q('.v13-les-spread'), art = Q('.v13-les-art');
  var charHost = Q('.v13-les-char'), leader = Q('.v13-les-leader'), line = Q('.v13-les-line'), btnNext = Q('.v13-les-next'), btnGo = Q('.v13-les-go'), btnLater = Q('.v13-les-later'), btnSnd = Q('.v13-les-snd'), btnPrev = Q('.v13-les-prev');

  var topic = 0, idx = 0, raf = 0, t0 = 0, drawFn = null, curColor = '', spreadT = 0;
  var MOT = { go:false, hold:false, fb:0, fb0:0 }, FIG = { sig:'', draw:null, at:0 }, LBL = null, PEND = null; /* 그림은 예시 소리(움직임)가 시작될 때 움직이고 이름표도 그때 나타남 */

  function cardsOf(i){ return (maleHigh() != null && MLES[i]) || LES[i] || LES[0]; }
  function total(){ return cardsOf(topic).length + 1; }

  function setColor(col, instant){
    if (!col || col === curColor){ fig.style.backgroundColor = col || fig.style.backgroundColor; curColor = col; return; }
    clearTimeout(spreadT);
    if (instant || reduced() || !curColor){
      spread.classList.remove('on'); fig.style.backgroundColor = col; curColor = col; return;
    }
    spread.style.backgroundColor = col;
    spread.classList.remove('on'); void spread.offsetWidth; spread.classList.add('on');
    curColor = col;
    spreadT = setTimeout(function(){ fig.style.backgroundColor = col; spread.classList.remove('on'); }, 420);
  }

  function faceSrc(){
    try { if (typeof theoryImgFor === 'function') return theoryImgFor(topic); } catch(e){}
    try { return THEORY[topic].img; } catch(e2){}
    return 'img/v3/7b97b7b5c6.webp';
  }
  /* 카드 종류로 자세 고르기: 바른 것=칭찬/설명, 틀린 것=생각/격려, 노래=sing, 숨=breath */
  function poseFor(card){
    if (!card) return 'praise';
    if (card.t === 'b') return idx % 2 ? 'cheer' : 'think';
    if (topic === 0) return 'breath';
    if (topic === 1 && card.t === 'g') return 'sing';
    if (card.t === 'g') return idx % 2 ? 'explain' : 'praise';
    return 'explain';
  }
  function setChar(pose){
    if (!charHost) return;
    CH.pose = pose; CH.fresh = true;
    if (window.BCChar){
      if (!charHost.querySelector('.bc-char')){ BCChar.mount(charHost, { pose:pose }); CH.spot = null; CH.first = true; }
    } else {
      charHost.innerHTML = '<img class="v13-les-charimg" alt="" src="' + faceSrc() + '">';
    }
  }
  /* bc-59(사용자): 지휘봉으로 가리키는 그림(img/char/{누구}_point_{ul,ur,dl,dr}.webp). 값 = 그림 안 지휘봉 끝 자리(가로·세로 비율) */
  var PT_TIP = {"ef_ul": [0.008, 0.07], "ef_ur": [0.975, 0.06], "ef_dl": [0.008, 0.717], "ef_dr": [0.998, 0.658], "em_ul": [0.015, 0.028], "em_ur": [0.992, 0.04], "em_dl": [0.013, 0.717], "em_dr": [0.998, 0.835], "bf_ul": [0.003, 0.117], "bf_ur": [0.985, 0.112], "bf_dl": [0.013, 0.801], "bf_dr": [0.998, 0.812], "bm_ul": [0.003, 0.16], "bm_ur": [0.99, 0.095], "bm_dl": [0.0, 0.725], "bm_dr": [0.998, 0.697]};
  var PT_BAD = false;
  /* 예전 방식(매 프레임 방향 고르기) — bc-67부터 pickSpot·putSpot이 대신함. 지금은 부르지 않음 */
  function pointPose(dir){
    try {
      if (PT_BAD) return null;
      var im = charHost.querySelector('img.bc-char-img'); if (!im) return null;
      var m = /img\/char\/(ef|em|bf|bm)_/.exec(im.getAttribute('src') || ''); if (!m) return null;
      var key = m[1] + '_' + dir, tip = PT_TIP[key]; if (!tip) return null;
      var want = 'img/char/' + m[1] + '_point_' + dir + '.webp';
      if ((im.getAttribute('src') || '').indexOf(want) < 0){
        var old = im.getAttribute('src');
        im.onerror = function(){ PT_BAD = true; im.onerror = null; im.setAttribute('src', old); requestAnimationFrame(charLeader); };
        im.onload = function(){ im.onload = null; requestAnimationFrame(charLeader); };
        im.setAttribute('src', want);
      }
      return tip;
    } catch(e){ return null; }
  }
  /* bc-67: 자리(구석)·지휘봉 방향은 카드마다 한 번만 고르고, 그 뒤에는 점선 끝만 부위를 따라감.
     자리나 그림이 달라지면 0.12초 사라졌다가 새 자리에서 0.2초 나타남(날아가지 않음). 그다음 점선이 지휘봉 끝에서 부위까지 그려짐 */
  var CH = { pose:'explain', fresh:false, first:false, spot:null, pend:0, wait:0, t:0, fw:0, fh:0 };
  function charImg(){ return charHost.querySelector('img.bc-char-img'); }
  function charWho(){
    try { if (window.BCChar && BCChar.who) return BCChar.who(); } catch(e){}
    var im = charImg(), m = im && /img\/char\/(ef|em|bf|bm)_/.exec(im.getAttribute('src') || ''); return m ? m[1] : '';
  }
  var PT_PRE = {};
  function pointPreload(){ var w = charWho(); if (!w || PT_PRE[w]) return; PT_PRE[w] = ['ul','ur','dl','dr'].map(function(d){ var im = new Image(); im.decoding = 'async'; im.src = 'img/char/' + w + '_point_' + d + '.webp'; return im; }); }
  /* 이 카드에서 설 자리: 네 구석 중 이름표·부위(그림이 바뀌며 옮겨 가는 자리까지)와 덜 겹치는 곳. 부위가 없으면 원래 자리(오른쪽 아래) */
  function pickSpot(dot, F){
    var w = charWho(), im = charImg();
    if (!dot) return { corner:-1, src:im && window.BCChar && BCChar.src ? BCChar.src(CH.pose) : '', tip:null, flip:false };
    var D = dot.getBoundingClientRect(), C = charHost.getBoundingClientRect(), ch = C.height || Math.min(F.height * 0.34, 170), cw = C.width || ch * 0.54;
    var dx = D.left - F.left + D.width / 2, dy = D.top - F.top + D.height / 2, pad = 6, A = art.getBoundingClientRect();
    var obs = [[dx - 46, dy - 46, dx + 46, dy + 46, 3]];
    if (drawFn && drawFn.spots && LBL && LBL.pid) drawFn.spots(LBL.pid).forEach(function(p){ var x0 = p.x + A.left - F.left, y0 = p.y + A.top - F.top; obs.push([x0 - 46, y0 - 46, x0 + 46, y0 + 46, 3]);
      /* 이름표도 부위를 따라 오르내리므로 그 자리까지 */
      var cp = art.querySelector('.bcpl-chip'), q = cp && cp.getBoundingClientRect(); if (q && q.width){ var qy = Math.max(56, Math.min(A.height - q.height - 12, p.y - q.height / 2)) + A.top - F.top; obs.push([q.left - F.left - 4, qy - 4, q.right - F.left + 4, qy + q.height + 4, 3]); } });
    [].forEach.call(fig.querySelectorAll('.bcpl-chip,.v13-les-tag,.bc-folds'), function(e){ var r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2) obs.push([r.left - F.left - 4, r.top - F.top - 4, r.right - F.left + 4, r.bottom - F.top + 4]); });
    var tn = fig.getAttribute('data-tone'); if (tn === 'g' || tn === 'b') obs.push([F.width - 112, 6, F.width - 6, 46, 6]);/* 오른쪽 위 '바른 것·틀린 것' 표 */
    var ax = A.left - F.left + A.width / 2, ay = A.top - F.top + A.height / 2;
    obs.push([ax - A.width * 0.2, ay - A.height * 0.28, ax + A.width * 0.2, ay + A.height * 0.28]);
    var cand = [[pad, pad], [F.width - cw - pad, pad], [pad, F.height - ch - pad], [F.width - cw - pad, F.height - ch - pad]], best = 3, bs = 1e12, i, j, o, x, y, ov, ww, hh, sc;
    for (i = 0; i < 4; i++){ x = cand[i][0]; y = cand[i][1]; ov = 0;
      for (j = 0; j < obs.length; j++){ o = obs[j]; ww = Math.min(x + cw, o[2]) - Math.max(x, o[0]); hh = Math.min(y + ch, o[3]) - Math.max(y, o[1]); if (ww > 0 && hh > 0) ov += ww * hh * (o[4] || 1); }
      sc = ov - 0.6 * Math.sqrt((x + cw / 2 - dx) * (x + cw / 2 - dx) + (y + ch / 2 - dy) * (y + ch / 2 - dy)) - (i === 3 ? 20 : 0) - (CH.spot && CH.spot.corner === i ? 60 : 0);/* 앞 카드에서 선 자리가 괜찮으면 그대로 */
      if (sc < bs){ bs = sc; best = i; } }
    var key = w + '_' + (dy < cand[best][1] + ch / 2 ? 'u' : 'd') + (dx < cand[best][0] + cw / 2 ? 'l' : 'r'), tip = !PT_BAD && im && PT_TIP[key] ? PT_TIP[key] : null;
    return { corner:best, tip:tip, flip:!tip && (best === 0 || best === 2), src:tip ? 'img/char/' + key.replace('_', '_point_') + '.webp' : (im && window.BCChar && BCChar.src ? BCChar.src(CH.pose) : '') };
  }
  function putSpot(sp){
    var h = charHost.style, im = charImg(), c = sp.corner;
    CH.spot = sp;
    if (c < 0){ h.left = h.top = h.right = h.bottom = ''; charHost.removeAttribute('data-corner'); }
    else {
      h.left = c === 0 || c === 2 ? '6px' : 'auto'; h.right = c === 1 || c === 3 ? '6px' : 'auto';
      h.top = c < 2 ? '6px' : 'auto'; h.bottom = c > 1 ? '6px' : 'auto';
      charHost.setAttribute('data-corner', ['ul','ur','dl','dr'][c]);
    }
    h.transform = sp.flip ? 'scaleX(-1)' : '';
    try { var bc = charHost.querySelector('.bc-char'); if (bc) bc.setAttribute('data-pose', CH.pose); } catch(e){}
    if (im && sp.src && im.getAttribute('src') !== sp.src){
      im.onerror = sp.tip ? function(){ im.onerror = null; PT_BAD = true; CH.fresh = true; if (!raf) charLeader(); } : null;
      /* 그림이 늦게 뜨면 크기가 바뀌므로 점선을 한 번 다시 맞춤(움직임 줄이기에는 매 프레임 고리가 없음) */
      im.onload = function(){ im.onload = null; if (!raf) charLeader(); };
      im.setAttribute('src', sp.src);
    }
  }
  function charShow(){ CH.pend = 0; CH.wait = performance.now(); charHost.style.opacity = '1'; CH.t = performance.now(); if (!raf) charLeader(); }
  function charMove(sp, now){
    clearTimeout(CH.pend); CH.pend = 0;
    var old = CH.spot, same = old && old.corner === sp.corner && old.src === sp.src;
    if (same || now || !old || reduced()){ putSpot(sp); charShow(); return; }
    charHost.style.opacity = '0';
    CH.pend = setTimeout(function(){
      putSpot(sp);
      var im = charImg(), n = 0;
      /* 새 그림이 다 불러와진 뒤에 나타남(최대 0.6초 기다림) */
      (function look(){ if (!im || (im.complete && im.naturalWidth) || ++n > 12){ charShow(); return; } CH.pend = setTimeout(look, 50); })();
    }, 120);
  }
  /* 지휘봉 끝 → 부위 이름표 점까지 점선 */
  function setA(e, k, v){ v = String(v); if (e.getAttribute(k) !== v) e.setAttribute(k, v); }/* 같은 값은 다시 넣지 않음(다시 넣으면 배치를 새로 함) */
  function charLeader(){
    if (!leader || !fig || !charHost) return;
    var F = fig.getBoundingClientRect(); if (!F.width) return;
    var dot = art.querySelector('circle.bcpl-lead'), im = charImg();
    if (dot && !dot.getAttribute('cx')) dot = null;
    if (CH.fresh || Math.abs(F.width - CH.fw) > 1 || Math.abs(F.height - CH.fh) > 1){
      var now = !CH.fresh || CH.first; CH.fresh = CH.first = false; CH.fw = F.width; CH.fh = F.height;
      charMove(pickSpot(dot, F), now);
    } else if (!CH.pend && im && CH.spot && CH.spot.src && im.getAttribute('src') !== CH.spot.src){ charMove(pickSpot(dot, F), true); }/* 파트가 바뀌어 그림이 다시 칠해졌을 때 */
    var ln = leader.querySelector('.v13-les-leadline'), cd = leader.querySelector('.v13-les-leaddot');
    if (!dot || !ln || !cd || CH.pend || !CH.spot || CH.spot.corner < 0){ leader.style.opacity = '0'; return; }
    var C = charHost.getBoundingClientRect(), D = dot.getBoundingClientRect(), sp = CH.spot;
    if (!C.width || (!D.width && !D.height)){ leader.style.opacity = '0'; return; }
    var x1 = C.left - F.left + C.width * (sp.tip ? sp.tip[0] : (sp.flip ? 0.84 : 0.16)), y1 = C.top - F.top + C.height * (sp.tip ? sp.tip[1] : 0.34);
    var x2 = D.left - F.left + D.width / 2, y2 = D.top - F.top + D.height / 2;
    /* 0.35초 동안 지휘봉 끝에서 부위까지 그려지고, 닿으면 점이 0.15초에 커짐 */
    var ms = reduced() ? 9999 : performance.now() - CH.t, u = Math.max(0, Math.min(1, ms / 350)), v = Math.max(0, Math.min(1, (ms - 350) / 150)); u = u * u * (3 - 2 * u);
    setA(leader, 'viewBox', '0 0 ' + F.width + ' ' + F.height);
    setA(ln, 'x1', x1); setA(ln, 'y1', y1);
    setA(ln, 'x2', x1 + (x2 - x1) * u); setA(ln, 'y2', y1 + (y2 - y1) * u);
    setA(cd, 'cx', x2); setA(cd, 'cy', y2);
    setA(cd, 'r', (4 * (0.6 + 0.4 * v)).toFixed(2)); setA(cd, 'opacity', u >= 1 ? 1 : 0);
    if (leader.style.opacity !== '1') leader.style.opacity = '1';
  }

  /* ---------- 그림들 ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var CROP = { full:'18 8 272 506', head:'18 8 272 250', neck:'100 90 180 180' };
  function stOf(name){
    var F = window.BCFig; if (!F) return null;
    var s = {}, k, base = F.GOOD_ST;
    for (k in base) s[k] = base[k];
    if (name === 'low'){ s.larynx = 'low'; return s; }
    if (name !== 'good' && F.XPRESETS[name] && F.XPRESETS[name].st){ var p = F.XPRESETS[name].st; for (k in p) s[k] = p[k]; }
    return s;
  }
  function figXR(f){
    var F = window.BCFig;
    if (!F || !F.XRay){ return figImg({ src:IMG.lar, half:'left', fx:'float' }); }
    var wrap = document.createElement('div'); wrap.className = 'v13-les-xrw';
    var host = document.createElement('div'); host.className = 'xr-host xr-light v13-les-xr';
    wrap.appendChild(host); art.appendChild(wrap);
    var xr;
    try { xr = new F.XRay(host); } catch(e){ art.innerHTML = ''; return figImg({ src:IMG.lar, half:'left', fx:'float' }); }
    var svg = host.querySelector('svg');
    if (svg){
      var bgs = host.querySelectorAll('svg > rect'); for (var b = 0; b < 2 && b < bgs.length; b++) bgs[b].parentNode.removeChild(bgs[b]);
      svg.setAttribute('viewBox', CROP[f.crop] || CROP.full);
      svg.setAttribute('aria-hidden','true');
    }
    host.setAttribute('role','img'); host.removeAttribute('tabindex'); host.removeAttribute('aria-pressed');
    host.setAttribute('aria-label','몸 속 그림');
    host.classList.add('crop-' + (f.crop || 'full'));
    var st = stOf(f.st) || F.GOOD_ST;
    /* 틀린 카드: 숨 새는 안개도 빨강으로(그림 안 색만 바꿈) */
    try { var ms = host.querySelectorAll('#' + xr.id + 'mistg stop'); for (var m = 0; m < ms.length; m++) ms[m].setAttribute('stop-color', '#E5484D'); } catch(e){}
    return function(t, s){
      var P, u;
      if (s >= 0 && SND.x){
        /* 예시 소리에 맞춤: (pre 동안 들숨) → 소리 나는 동안 phon → 끝나면 쉼 */
        var pre = SND.x.pre || 0, dur = SND.dur || 2;
        if (s < pre){ u = F.ease(s / pre); P = F.bodyParams(st, 'inhale', u); P.air = -1; }
        else if (s < pre + dur){ P = F.bodyParams(st, 'phon', Math.min(1, (s - pre) / dur)); }
        else { P = F.bodyParams(st, 'rest', Math.min(1, (s - pre - dur) / 1.2)); }
        if (f.fx) P.fx = f.fx;
        try { xr.update(P, t); } catch(e){}
        return;
      }
      if (f.mode === 'in'){
        var w = (t % 4.4) / 4.4, inh = w < 0.6;
        u = inh ? F.ease(w / 0.6) : 1 - F.ease((w - 0.6) / 0.4);
        P = F.bodyParams(st, 'inhale', u);
        P.air = inh ? -1 : 0;
      } else if (f.mode === 'cycle'){
        var ph = F.phaseAt(t); P = F.bodyParams(st, ph[0], ph[1]);
      } else {
        P = F.bodyParams(st, 'phon', 0.12 + 0.1 * Math.sin(t * 0.8));
      }
      if (f.fx) P.fx = f.fx;
      try { xr.update(P, t); } catch(e){}
    };
  }
  function svgEl(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  /* bc-67: 보이는 값이 목표를 조금씩 따라감(한 프레임에 튀지 않게). tau 0.07 ≈ 0.2초에 거의 다 옮김. 움직임 줄이기면 바로 */
  function follow(){ var last = 0; return function(tau){ var n = performance.now(), dt = last ? Math.min(0.1, (n - last) / 1000) : 0; last = n; return reduced() ? 1 : 1 - Math.exp(-dt / tau); }; }
  function moving(){ return MOT.go && !MOT.hold; }
  /* 지금 들리는 소리(견줌 포함)에 맞는 성대: 조임 · 샘 · 두껍게(낮은 음) · 얇게(높은 음) · 편하게. 소리가 없으면 카드 그대로 */
  function foldsFor(f, x){
    if (!x) return f;
    if (x.kind === 'pressed') return { w:22, amp:4, hz:2.6, mode:'pressed' };
    if (x.kind === 'breathy') return { w:18, amp:10, hz:1.6, mode:'leak' };
    if ((x.m || 0) <= -5) return { w:32, amp:16, hz:1.1 };
    if ((x.m || 0) >= 4) return { w:11, amp:9, hz:2.2 };
    return f.mode ? { w:20, amp:12, hz:1.6 } : f;
  }
  /* 위에서 본 성대: 두껍게/얇게 닿으며 열리고 닫힘 */
  function figFolds(f){
    /* 12-13: 성대 그림은 공용 BCFolds(xrayfig.js) 하나로 — 다른 화면의 성대 원과 같은 그림. f.mode: pressed(꽉 닫힘) · leak(뒤쪽 틈) */
    if (window.BCFolds){
      var bf = BCFolds.create(art, { w:f.w, amp:f.amp, hz:f.hz, mode:f.mode || 'good' });
      bf.svg.setAttribute('class', 'bc-folds v13-les-svg');
      var cw = null, fk = follow();
      var dr = function(t, s){
        var o = foldsFor(f, s >= 0 ? SND.x : null), on = s >= 0 ? sndOn(s) : true, md = o.mode || 'good', add = md === 'pressed' && on ? 9 : 0;/* BCFolds가 조일 때 두께에 9를 더하므로 그만큼 빼서 이어지게 */
        var k = fk(performance.now() - FIG.at < 800 ? 0.17 : 0.07); if (cw == null) cw = o.w + add; else cw += (o.w + add - cw) * k;
        bf.set({ w:cw - add, amp:o.amp, hz:o.hz, mode:md });
        bf.draw(t, on);
      };
      dr.setF = function(nf){ f = nf; };
      return dr;
    }
    var svg = svgEl('svg', { viewBox:'0 0 200 200', 'class':'v13-les-svg', 'aria-hidden':'true' });
    svgEl('circle', { cx:100, cy:100, r:92, fill:'#09131F' }, svg);
    svgEl('ellipse', { cx:100, cy:100, rx:70, ry:78, fill:'#1E2A38' }, svg);
    var gl = svgEl('path', { fill:'#05080C' }, svg);
    var L = svgEl('path', { fill:'#F2E3D5', 'class':'fl' }, svg), R = svgEl('path', { fill:'#F2E3D5', 'class':'fl' }, svg);
    art.appendChild(svg);
    var w = f.w, amp = f.amp, hz = f.hz;
    return function(t, s){
      /* 소리가 날 때만 떨림, 조용할 때는 살짝 열린 채 숨 쉼 */
      var on = s >= 0 ? sndOn(s) : true;
      /* 고침 12-13: 매 프레임 좌우가 뒤집히던 빠른 떨림 → 느리고 작은 물결(초당 1.7~2.3번). 움직임 줄이기면 멈춤 */
      var a = on ? 1.5 + amp * 0.32 * (reduced() ? 0.5 : 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * (1.2 + hz * 0.5))) : 8 + (reduced() ? 0 : 3 * Math.sin(t * 1.4));
      L.setAttribute('d', 'M100,34 Q' + (99 - a * 0.6) + ',100 ' + (100 - a) + ',166 L' + (100 - a - w) + ',166 Q' + (100 - a - w - 6) + ',100 ' + (100 - w * 0.35) + ',34 Z');
      R.setAttribute('d', 'M100,34 Q' + (101 + a * 0.6) + ',100 ' + (100 + a) + ',166 L' + (100 + a + w) + ',166 Q' + (100 + a + w + 6) + ',100 ' + (100 + w * 0.35) + ',34 Z');
      gl.setAttribute('d', 'M100,34 L' + (100 - a) + ',166 L' + (100 + a) + ',166 Z');
    };
  }
  /* 음 사다리: 점이 올라가며 띠(파사지오)를 지남. 아래는 큰 점(두껍게) → 위는 작은 점(얇게) */
  function figLadder(f){
    var svg = svgEl('svg', { viewBox:'0 0 300 200', 'class':'v13-les-svg wide', 'aria-hidden':'true' });
    var band = svgEl('rect', { x:128, y:8, width:60, height:184, rx:14, fill:'#09131F', opacity:0.12 }, svg);
    for (var i = 0; i < 9; i++){
      var x = 16 + i * 31, y = 170 - i * 18;
      svgEl('rect', { x:x, y:y, width:22, height:8, rx:4, fill:'#09131F', opacity:0.28 }, svg);
    }
    var trail = svgEl('path', { fill:'none', stroke:'#09131F', 'stroke-width':4, 'stroke-linecap':'round', opacity:0.55 }, svg);
    var dot = svgEl('circle', { r:12, fill:'#09131F' }, svg);
    art.appendChild(svg);
    var smooth = f.mode === 'smooth', brk = f.mode === 'break';
    function rung(i){ return [27 + i * 31, 166 - i * 18]; }
    var gx = null, gy = 0, gl = 0;
    /* bc-67: 점이 멀리 갈 때(처음으로 돌아갈 때)는 빠르기를 막아 약 0.25초에 미끄러짐. 한 칸씩 오르는 것은 그대로 */
    function glide(x, y){ var n = performance.now(), mx = Math.min(100, n - gl), dx = x - gx, dy = y - gy, d = Math.sqrt(dx * dx + dy * dy); gl = n; if (gx == null || reduced() || d <= mx * 1.15){ gx = x; gy = y; } else { gx += dx / d * mx * 1.15; gy += dy / d * mx * 1.15; } }
    return function(t, ss){
      var e = ss >= 0 ? sndAt(ss) : null;
      brk = ss >= 0 && SND.x ? !!SND.x.brk : f.mode === 'break'; smooth = ss >= 0 && SND.x ? !brk && f.mode !== 'band' : f.mode === 'smooth';/* bc-67: 지금 들리는 소리대로 */
      if (ss >= 0){
        /* 예시 소리의 몇째 음인지에 맞춰 점이 그 계단에 */
        var ix = e ? e.i : (ss < 0.1 ? 0 : 8), k = e ? Math.min(1, (ss - e.a) / 0.12) : 1, pv = rung(Math.max(0, ix - 1)), nx = rung(ix);
        var px = e && ix > 0 ? pv[0] + (nx[0] - pv[0]) * k : nx[0], py = e && ix > 0 ? pv[1] + (nx[1] - pv[1]) * k : nx[1];
        if (brk && e && ix === 5 && ss - e.a < 0.35){ py += Math.sin(t * 16) * 5; }
        var rr = 12 - 6 * Math.max(0, Math.min(1, (px - 128) / 60));
        glide(px, py); px = gx; py = gy; rr = 12 - 6 * Math.max(0, Math.min(1, (px - 128) / 60));
        dot.setAttribute('cx', px.toFixed(1)); dot.setAttribute('cy', py.toFixed(1)); dot.setAttribute('r', rr.toFixed(1));
        dot.setAttribute('fill', brk && ix >= 5 ? '#E5484D' : '#09131F');
        band.setAttribute('opacity', brk ? 0.22 : 0.12);
        band.setAttribute('fill', brk ? '#E5484D' : '#09131F');
        if (!brk){ trail.setAttribute('d', 'M27,166 L' + px.toFixed(1) + ',' + py.toFixed(1)); trail.setAttribute('opacity', smooth ? 0.55 : 0.3); }
        else { trail.setAttribute('d', 'M27,166 L' + Math.min(px, 151).toFixed(1) + ',' + Math.max(py, 94).toFixed(1)); trail.setAttribute('opacity', 0.55); }
        return;
      }
      var s = (t % 4.6) / 4, s1 = Math.min(1, s);
      var x = 27 + s1 * 248, y = 168 - s1 * 144;
      var inBand = x > 128 && x < 188;
      if (brk && inBand){ y += Math.sin(t * 16) * 5; }
      glide(x, y); x = gx; y = gy;
      dot.setAttribute('fill', brk && x > 160 ? '#E5484D' : '#09131F');
      band.setAttribute('fill', brk ? '#E5484D' : '#09131F');
      var r = 12 - 6 * Math.max(0, Math.min(1, (x - 128) / 60));
      dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); dot.setAttribute('r', r.toFixed(1));
      band.setAttribute('opacity', smooth ? 0.1 : brk ? 0.22 : 0.12);
      if (smooth){ trail.setAttribute('d', 'M27,168 L' + x.toFixed(1) + ',' + y.toFixed(1)); trail.setAttribute('opacity', 0.55); }
      else trail.setAttribute('opacity', 0);
    };
  }
  /* 그림 다시 쓰기: 절반만(왼/오) + 물결·떠오름·열림 */
  function figImg(f){
    var frame = document.createElement('div'); frame.style.backgroundColor = curColor || '#F2E3D5'; frame.className = 'v13-les-img' + (f.half ? ' half ' + f.half : '') + (f.fx ? ' fx-' + f.fx : '');
    var im = document.createElement('img'); im.src = f.src; im.alt = ''; im.setAttribute('aria-hidden','true'); im.decoding = 'async';
    frame.appendChild(im);
    if (f.fx === 'ripple'){
      var rp = document.createElement('span'); rp.className = 'v13-les-rip';
      rp.style.left = f.at[0] + '%'; rp.style.top = f.at[1] + '%';
      rp.innerHTML = '<i></i><i></i><i></i>';
      frame.appendChild(rp);
    }
    if (f.fx === 'scan'){ var sc = document.createElement('span'); sc.className = 'v13-les-scan'; frame.appendChild(sc); }
    art.appendChild(frame);
    /* 물결·열림은 예시 소리가 나는 동안만 */
    return function(t, s){ var on = s >= 0 ? sndOn(s) : false; if (on !== frame.classList.contains('snd')) frame.classList.toggle('snd', on); };
  }
  /* 자음 짧게 · 모음 길게 */
  function figCV(){
    var w = document.createElement('div'); w.className = 'v13-les-cv';
    w.innerHTML = '<div class="row"><b class="c">ㅁ</b><span class="v"><i>아</i></span></div><div class="row"><b class="c">ㄹ</b><span class="v"><i>오</i></span></div>';
    art.appendChild(w);
    var rows = w.querySelectorAll('.row'), bars = w.querySelectorAll('.v i'), cs = w.querySelectorAll('.c');
    /* 두 줄: 자음 동그라미는 소리 시작 순간만 진하게, 모음 막대는 소리 길이만큼 자람 */
    return function(t, s){
      var tl = s >= 0 ? SND.tl : null;
      for (var r = 0; r < bars.length; r++){
        var e = tl && tl[r], fr = 1, hot = false;
        if (tl){ fr = !e ? 0 : s < e.a ? 0 : Math.min(1, (s - e.a) / e.d); hot = e && s >= e.a && s < e.a + 0.18; }
        bars[r].style.clipPath = 'inset(0 ' + ((1 - fr) * 100).toFixed(1) + '% 0 0 round 9999px)';
        cs[r].style.opacity = hot || !tl ? 1 : 0.55;
        cs[r].style.transform = hot ? 'scale(1.12)' : '';
      }
    };
  }

  /* ---------- 뮤즈 새 해부도 그림(img/anat, 12-13) ----------
     같은 구도 그림 여러 장을 겹쳐 두고 예시 소리 시각에 맞춰 교차 페이드 → 움직임.
     st: { 상태id: '파일' 또는 '파일#A|I|U'(tongue_vowels 세 칸 중 하나) }
     m: breath(쉼→들숨→날숨) · folds(열림 ↔ 닫힘/떨림) · up(음이 오를수록 a→b) · seq(음마다 다음 그림) · vow(모음별 칸) · still(한 장) */
  var AN_DIR = 'img/anat/';
  var AN_CROP = { side:[0.2,0.24,0.54,0.92], neck:[0.22,0.36,0.52,0.86], /* 최종리뷰 12-13(페이블 보통-3): 흐린 머리 대신 입~목을 크게 */ front:[0,0.03,1,0.97], folds:[0.02,0.03,0.98,0.97], cav:[0.29,0.2,0.75,0.9],
    A:[0.0,0.24,0.335,0.8], I:[0.335,0.24,0.665,0.8], U:[0.665,0.24,1.0,0.8] };
  var AN_FILES = ['breath_front_rest','breath_front_inhale','breath_front_exhale','vocal_folds_open','vocal_folds_closed','vocal_folds_vibrate',
    'oral_side_basic','oral_side_hum','oral_side_ma','oral_side_larynx_stable','oral_side_larynx_wrong','oral_cavity_section','tongue_vowels'];
  var AN_PRE = [];
  /* 처음 깜빡임 없게 미리 불러 둠 */
  function anPreload(){ if (AN_PRE.length) return; AN_FILES.forEach(function(n){ var im = new Image(); im.decoding = 'async'; im.src = AN_DIR + n + '.webp'; AN_PRE.push(im); }); }
  function anCrop(file, panel, f){
    if (panel) return AN_CROP[panel];
    if (/^breath_front/.test(file)) return AN_CROP.front;
    if (/^vocal_folds/.test(file)) return AN_CROP.folds;
    if (/^oral_cavity/.test(file)) return AN_CROP.cav;
    return AN_CROP[f.crop || 'side'];
  }
  function figAN(f){
    anPreload();
    var wrap = document.createElement('div'); wrap.className = 'v13-les-anw';
    wrap.setAttribute('role', 'img'); wrap.setAttribute('aria-label', '해부도 그림');
    art.appendChild(wrap);
    var S = [], byId = {}, order = 0;
    for (var id in f.st){
      var src = f.st[id], pn = src.split('#'), im = document.createElement('img');
      im.src = AN_DIR + pn[0] + '.webp'; im.alt = ''; im.decoding = 'async'; im.draggable = false;
      im.className = 'v13-les-anim';
      wrap.appendChild(im);
      var o = { id:id, file:pn[0], panel:pn[1] || '', img:im, crop:anCrop(pn[0], pn[1], f), w:0, n:order++ };
      S.push(o); byId[id] = o;
    }
    var lastW = 0, lastH = 0, lastT = -1, SW = null, fk = follow();
    function layout(){
      var W = wrap.clientWidth, H = wrap.clientHeight; if (!W || !H) return;
      if (W === lastW && H === lastH) return; lastW = W; lastH = H;
      S.forEach(function(o){
        var nw = o.img.naturalWidth || (/^breath/.test(o.file) ? 1080 : /^vocal/.test(o.file) ? 1024 : 1440);
        var nh = o.img.naturalHeight || (/^breath/.test(o.file) ? 1440 : /^vocal/.test(o.file) ? 1024 : 960);
        var c = o.crop, cw = (c[2] - c[0]) * nw, ch = (c[3] - c[1]) * nh, k = Math.min(W / cw, H / ch);
        o.img.style.width = (nw * k).toFixed(1) + 'px'; o.img.style.height = (nh * k).toFixed(1) + 'px';
        o.img.style.left = ((W - cw * k) / 2 - c[0] * nw * k).toFixed(1) + 'px';
        o.img.style.top = ((H - ch * k) / 2 - c[1] * nh * k).toFixed(1) + 'px';
        /* 뮤즈 2차 D9: 넓은 화면에서 옆 칸 그림(다른 얼굴)이 같이 보이지 않게 고른 칸만 보이게 자름 */
        try { var ci = 'inset(0px ' + ((1 - c[2]) * nw * k).toFixed(1) + 'px 0px ' + (c[0] * nw * k).toFixed(1) + 'px)'; /* 옆만 자름(위아래·폰 세로 모습은 그대로) */ o.img.style.clipPath = ci; o.img.style.webkitClipPath = ci;
          /* bc-68: 양옆에 빈 자리가 있으면 그림의 옆 경계가 네모 선으로 보여, 경계만 바탕색으로 흐리게 */
          var mL = c[0] * 100, mR = c[2] * 100, mF = (mR - mL) * 0.05, mk = (W - cw * k) > 2 ? 'linear-gradient(to right, transparent ' + mL.toFixed(2) + '%, #000 ' + (mL + mF).toFixed(2) + '%, #000 ' + (mR - mF).toFixed(2) + '%, transparent ' + mR.toFixed(2) + '%)' : '';
          o.img.style.maskImage = mk; o.img.style.webkitMaskImage = mk; } catch(eC){}
      });
    }
    S.forEach(function(o){ o.img.addEventListener('load', function(){ lastW = 0; layout(); if (LBL) LBL.update(); if (!raf) charLeader(); }); });
    function sm(u){ u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
    function two(a, b, u){ var T = {}; T[a] = 1 - u; T[b] = (T[b] || 0) + u; return T; }
    /* 상태별 목표 무게 */
    function target(t, s){
      var e = s >= 0 ? sndAt(s) : null, m = f.m, k;
      if (m === 'still'){ var T0 = {}; T0[S[0].id] = 1; return T0; }
      if (m === 'breath'){
        var base = f.pre ? 'r' : 'i';
        if (!moving()) { k = {}; k[base] = 1; return k; }
        if (s >= 0 && SND.x){
          var pre = SND.x.pre || 0, dur = SND.dur || 2.4;
          if (s < pre) return two('r', 'i', sm(s / pre));
          var low = SND.x.kind === 'collapse';/* bc-67: 꺼지는 소리 = 숨이 한 번에, 좋은 소리 = 천천히. shal: 거의 안 쉬고 낸 소리는 넓어지지 않은 채 */
          if (s < pre + dur){ var u = (s - pre) / dur; if (low) u = Math.min(1, u / 0.3); return two(low && f.shal ? 'r' : 'i', 'x', sm(u)); }
          return two('x', 'r', sm((s - pre - dur) / 1.2));
        }
        var c = t % 5.2;
        return c < 2 ? two('r', 'i', sm(c / 2)) : c < 4.6 ? two('i', 'x', sm((c - 2) / 2.6)) : two('x', 'r', sm((c - 4.6) / 0.6));
      }
      if (m === 'folds'){
        var open = f.leak ? 'o' : 'c';
        if (!moving()) return { o:1 };
        var on = s >= 0 ? sndOn(s) : ((t % 3.2) > 1.2);
        if (!on) return { o:1 };
        var v = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 5);
        return two(open, 'v', v);
      }
      if (m === 'up'){
        if (!moving()) return { a:1 };
        var up = e ? e.up : (s >= 0 ? 1 : 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 4.4));
        if (s >= 0 && !e) up = 0;
        if (s >= 0 && SND.x ? (f.by === 'lar' ? !SND.x.lar : !!SND.x.flat) : f.rest) up = 0;/* bc-67: 턱을 닫은 소리·후두가 가만한 소리에는 그대로 */
        return two('a', 'b', sm(up));
      }
      if (m === 'seq' || m === 'vow'){
        var tl = s >= 0 ? SND.tl : DRY.tl, ss = s;
        if (!moving() || !tl || !tl.length){ var T1 = {}; T1[S[0].id] = 1; return T1; }
        if (s < 0){ ss = t % (DRY.end + 1.4); }
        var cur = null, prev = null;
        for (var i = 0; i < tl.length; i++){ if (ss >= tl[i].a){ prev = cur; cur = tl[i]; } }
        var sid = function(x){ if (!x) return S[0].id; if (m === 'seq') return byId['s' + x.i] ? 's' + x.i : S[S.length - 1].id; var V = { a:'A', e:'I', i:'I', o:'U', u:'U' }[x.v] || 'A'; return byId[V] ? V : S[0].id; };
        var to = sid(cur), from = prev ? sid(prev) : to;
        return from === to ? (function(){ var T2 = {}; T2[to] = 1; return T2; })() : two(from, to, sm((ss - cur.a) / 0.3));
      }
      var T3 = {}; T3[S[0].id] = 1; return T3;
    }
    function apply(T){
      S.forEach(function(o){ o.w = T[o.id] || 0; });
      /* bc-67: 세 장이 겹치는 순간(쉼·들숨·날숨)에도 무게대로 섞이게 — 아래부터 차례로 덮음 */
      var vis = S.filter(function(o){ return o.w > 0.001; }), sum = 0;
      if (!vis.length) vis = [S[0]];
      S.forEach(function(o){
        var n = vis.indexOf(o), op = 0;
        if (n >= 0){ sum += o.w; op = n === 0 ? 1 : o.w / sum; }
        var os = op.toFixed(3), zs = n < 0 ? 0 : n === 0 ? 1 : 2;/* 같은 값은 다시 넣지 않음 */
        if (o.os !== os){ o.os = os; o.img.style.opacity = os; } if (o.zs !== zs){ o.zs = zs; o.img.style.zIndex = zs; }
      });
      draw.vis = vis;
    }
    function ease(T){ var k = fk(f.m === 'breath' ? 0.12 : 0.07), j, o; if (!SW){ SW = {}; for (j = 0; j < S.length; j++) SW[S[j].id] = T[S[j].id] || 0; }
      for (j = 0; j < S.length; j++){ o = S[j].id; SW[o] += ((T[o] || 0) - SW[o]) * k; if (Math.abs((T[o] || 0) - SW[o]) < 0.002) SW[o] = T[o] || 0; } return SW; }
    var draw = function(t, s){ layout(); apply(ease(target(t, s))); };
    draw.setF = function(nf){ f = nf; };
    /* 그림이 바뀔 때마다 부위가 가는 자리 모두(캐릭터가 설 구석 고르기용) */
    draw.spots = function(pid){
      var MP = window.BCPartLabel && BCPartLabel.MAP, out = [];
      S.forEach(function(o){ var mm = MP && MP[o.file], q = mm && (mm[pid + o.panel] || mm[pid]); if (q) out.push(BCPartLabel.imgPoint(o.img, q[0], q[1], art)); });
      return out;
    };
    draw.an = { states:S, wrap:wrap, layout:layout };
    /* 이름표 자리: 보이는 두 장의 부위 좌표를 무게로 섞음(그림이 바뀌면 이름표도 따라감) */
    draw.where = function(pid){
      var vis = draw.vis || [S[0]], sx = 0, sy = 0, sr = 0, sw = 0, MP = window.BCPartLabel && BCPartLabel.MAP;
      vis.forEach(function(o){
        var mm = MP && MP[o.file], key = o.panel ? pid + o.panel : pid, q = mm && (mm[key] || mm[pid]);
        if (!q) return;
        var pt = BCPartLabel.imgPoint(o.img, q[0], q[1], art), w = vis.length > 1 ? o.w : 1;
        sx += pt.x * w; sy += pt.y * w; sr += Math.max(16, q[2] * pt.dw) * w; sw += w;
      });
      return sw ? { x:sx / sw, y:sy / sw, r:sr / sw } : null;
    };
    apply(target(0, -1));/* 크기 맞추기(layout)는 첫 장을 그릴 때 한 번 — 여기서 재면 화면을 여는 동안 배치가 한 번 더 일어남 */
    return draw;
  }

  /* 머리·목 단면(v13headfig.js): 예시 소리 한 음마다 pose(e) 자세로 옮겨 감 */
  function figHF(f){
    var H = window.BCHeadFig;
    if (!H){ return figImg({ src:IMG.lar, half:'left', fx:'float' }); }
    var wrap = document.createElement('div'); wrap.className = 'v13-les-hfw';
    art.appendChild(wrap);
    var hf = H.create(wrap, { crop:f.crop || 'head' });
    hf.svg.setAttribute('role','img'); hf.svg.removeAttribute('aria-hidden'); hf.svg.setAttribute('aria-label','머리와 목 옆 단면 그림');
    var last = null;
    function poseOf(e){ var p = f.pose ? f.pose(e || { i:0, up:0, v:'a' }) : H.base(); return p; }
    function ease(u){ u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
    var draw = function(t, s){
      var tl = SND.tl, e = null, prev = null, P, amp = 0;
      if (s < 0){
        /* 소리 없을 때: 같은 순서를 조용히 되풀이(움직임만, 성대 떨림 없음) */
        tl = DRY.tl; var L = DRY.end + 1.4; s = tl && tl.length ? t % L : 0; amp = 0;
        if (!tl || !tl.length){ P = poseOf(null); P.t = t; P.amp = 0; hf.set(P); return; }
      }
      for (var i = 0; i < tl.length; i++){ if (s >= tl[i].a){ prev = e; e = tl[i]; } }
      if (!e){ P = poseOf(tl[0]); P.amp = 0; }
      else {
        var to = poseOf(e), from = prev ? poseOf(prev) : to, u = ease((s - e.a) / 0.22);
        P = H.mix(from, to, u); P.mark = to.mark;
        var inN = s < e.a + e.d;
        amp = draw.dry ? 0 : (inN ? Math.min(1, (s - e.a) / 0.06) : Math.max(0, 1 - (s - e.a - e.d) / 0.15));
        if (SND.tl !== tl) amp = 0;
        P.amp = amp;
      }
      P.t = t; last = P; hf.set(P);
    };
    draw.hf = hf;
    return draw;
  }

  /* =====================================================================
     소리: 선생님 한 줄(음성 합성) → 예시 소리(BCSound) — 그림은 예시 소리 시각에 맞춤
     ===================================================================== */
  var SND = { on:false, t0:0, dur:0, end:0, tl:null, x:null }, DRY = { tl:null, end:0 };
  var AU = { tok:0, timers:[], u:null, blocked:false, playing:false };
  var LOG = [];
  function logEv(k, extra){ var o = { k:k, ms:Math.round(performance.now()) }; if (extra) for (var q in extra) o[q] = extra[q]; LOG.push(o); if (LOG.length > 200) LOG.shift(); }
  function actx(){ try { return typeof window.ensureCtx === 'function' ? window.ensureCtx() : null; } catch(e){ return null; } }
  function sndT(){ if (!SND.on && !SND.tl) return -1; var c = actx(); if (!c || !SND.tl) return -1; var s = c.currentTime - SND.t0; return s < 0 && c.state === 'running' ? 0 : s; }/* bc-67: 소리 직전 0.12초에 되풀이 장면이 비치지 않게 */
  function sndOn(s){ var tl = SND.tl; if (!tl) return false; for (var i = 0; i < tl.length; i++){ if (s >= tl[i].a && s < tl[i].a + tl[i].d) return true; } return false; }
  function sndAt(s){ var tl = SND.tl, e = null; if (!tl) return null; for (var i = 0; i < tl.length; i++){ if (s >= tl[i].a) e = tl[i]; } return e; }
  function voiceId(){ try { var v = window.BCPrefs && BCPrefs.voice ? BCPrefs.voice() : 'tenor'; return (typeof VOICES !== 'undefined' && VOICES[v]) ? v : 'tenor'; } catch(e){ return 'tenor'; } }
  function vInfo(){ try { return VOICES[voiceId()] || {}; } catch(e){ return {}; } }
  function maleTeacher(){
    try { if (window.BCBreathVoice && BCBreathVoice.male) return !!BCBreathVoice.male(); } catch(e){}
    try { return /테너|바리톤|베이스/.test(typeof partVal !== 'undefined' ? partVal : ''); } catch(e2){ return false; }
  }
  /* 여자 선생님 목소리: 이름에 여자 표시가 있는 한국어 목소리 → 없으면 첫 한국어 목소리 */
  function pickFemale(){
    var vs = [];
    try { vs = window.speechSynthesis ? speechSynthesis.getVoices().filter(function(v){ return /^ko/i.test(v.lang || ''); }) : []; } catch(e){}
    var fm = vs.filter(function(v){ return /female|heami|sunhi|yuna|sora|seoyeon|jimin|yujin|해미|선히|유나|소라|서연|여성|여자|ko-kr-x-ism|ko-kr-x-koa/i.test(v.name + ' ' + v.voiceURI); });
    fm.sort(function(a, b){ return (/natural|online/i.test(b.name) ? 1 : 0) - (/natural|online/i.test(a.name) ? 1 : 0); });
    return fm[0] || vs[0] || null;
  }
  function speak(text, done){
    var fin = false, tok = AU.tok, t0 = performance.now();
    function end(why){ if (fin) return; fin = true; logEv('sayEnd', { why:why }); if (tok === AU.tok) done(); }
    logEv('say', { s:text, male:maleTeacher() });
    /* 12-13 안내 목소리: 미리 만든 남/여 목소리 파일 먼저(js/v13tts.js), 없으면 그 안에서 기기 음성 합성 */
    if (text && window.BCTTS && BCTTS.say){
      var r13 = BCTTS.say(text, { sex:maleTeacher() ? 'm' : 'f', onend:function(why){ if (why === 'err:not-allowed' || why === 'blocked'){ AU.blocked = true; needTap(true); } end(why); } });
      LOG.voice = r13 && r13.via === 'file' ? r13.file : (r13 && r13.voice) || '(기기 음성)';
      return;
    }
    if (!window.BC_TTS_DEVICE){ AU.timers.push(setTimeout(function(){ end('none'); }, Math.min(4000, 600 + String(text || '').length * 90))); return; } /* 1차 리뷰 B8 */
    if (!text || !window.speechSynthesis || !window.SpeechSynthesisUtterance){ AU.timers.push(setTimeout(function(){ end('none'); }, 200)); return; }
    try {
      var u = new SpeechSynthesisUtterance(text), male = maleTeacher();
      u.lang = 'ko-KR'; u.rate = 1.0;
      if (male && window.BCBreathVoice && BCBreathVoice.pick){ var pk = BCBreathVoice.pick(); if (pk.v) u.voice = pk.v; u.pitch = pk.male ? 1.0 : 0.55; }
      else { var fv = pickFemale(); if (fv) u.voice = fv; u.pitch = 1.0; }
      LOG.voice = (u.voice ? u.voice.name : '(기본 한국어)') + ' · pitch ' + u.pitch;
      u.onend = function(){ end('end'); };
      u.onerror = function(ev){ if (ev && ev.error === 'not-allowed'){ AU.blocked = true; needTap(true); } end('err:' + (ev && ev.error)); };
      AU.u = u;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
      /* 목소리가 끝 신호를 안 주는 기기 대비: 글자 수로 어림한 시간 뒤엔 넘어감 */
      AU.timers.push(setTimeout(function(){ end('timeout'); }, 1400 + text.length * 210));
    } catch(e){ end('fail'); }
  }
  function P(){ return window.BCSound && BCSound.piano; }
  function vex(o){ var v = voiceId(); try { return BCSound.voice.example(v, o); } catch(e){ return o.at + (o.dur || 1); } }
  function pNote(m, t, d){ var p = P(); if (p) try { p.note(m, { at:t, dur:d, vel:0.18 }); } catch(e){} }
  /* 합성기 모음 포먼트를 그 순간만 바꿔 만들고 바로 되돌림(v13res.js 턱 열기 예시와 같은 방법) */
  function withVow(v, k1, k2, fn){
    if (typeof VOW === 'undefined') return fn();
    var g = vInfo().female ? 'f' : 'm', o = VOW[g] && VOW[g][v]; if (!o) return fn();
    VOW[g][v] = [o[0] * k1, o[1] * k2, o[2]];
    try { return fn(); } finally { VOW[g][v] = o; }
  }
  /* 예시 소리 만들기. dry = 소리 없이 시간표만. 돌려줌 {end(초, at부터), tl:[{a,d,i,up,v}]} */
  function buildEx(x, at, dry, c){
    var def = vInfo().def || 57, tl = [], t = 0;
    function play(o){ if (dry) return o.at + o.dur; var r = vex(o); return r; }
    if (!x) return { end:0, tl:tl };
    if (x.k === 'sus'){
      var pre = x.pre || 0, m = def + (x.m || 0);
      var o = { kind:x.kind || 'good', vowel:x.v || 'a', midi:m, dur:x.d || 2.4, at:at + pre };
      if (x.pmod) o.pmod = x.pmod;
      play(o); tl.push({ a:pre, d:o.dur, i:0, up:0, v:o.vowel }); t = pre + o.dur;
    } else if (x.k === 'scale'){
      var mh = x.cov ? maleHigh() : null, R = mh != null ? mh - 5 : def - 5, st = [0, 2, 4, 5, 7];/* bc-69: cov = 끝 두 음이 남성 전환 위에 오게 */
      for (var i = 0; i < st.length; i++){
        var d = i === st.length - 1 ? 1.1 : 0.6, up = i / (st.length - 1);
        var so = { kind:'good', vowel:x.v || 'a', midi:R + st[i], dur:d, at:at + t };
        if (x.lar) so.pmod = { lar:+(1 + 0.2 * up).toFixed(3) };
        if (x.flat){ so.pmod = { flatF1:+(1 - 0.18 * up).toFixed(3) }; if (up >= 0.7) so.kind = 'pressed'; }
        if (x.flat && !dry){ (function(oo, uu){ withVow(oo.vowel, 1 - 0.18 * uu, 1 + 0.35 * uu, function(){ return vex(oo); }); })(so, up); }
        else if (mh != null && !dry && st[i] >= 5){ (function(oo, w){ withVow(oo.vowel, 1 - 0.14 * w, 1 - 0.11 * w, function(){ return vex(oo); }); })(so, st[i] === 5 ? 0.6 : 1); }/* '아' → '어' 쪽(첫·둘째 울림을 조금 낮춤) */
        else play(so);
        if (!dry) pNote(R + st[i], at + t, d * 0.9);
        tl.push({ a:t, d:d, i:i, up:up, v:so.vowel }); t += d;
      }
    } else if (x.k === 'ladder'){
      var R2 = def - 7, st2 = [0, 2, 4, 5, 7, 9, 11, 12, 14];
      for (var j = 0; j < st2.length; j++){
        var d2 = j === st2.length - 1 ? 0.9 : 0.42, up2 = j / 8;
        if (x.brk && j === 5) t += 0.18; /* 끊김: 잠깐 빈 뒤 다른 소리로 */
        var lo = { kind:x.brk ? (j < 5 ? 'pressed' : 'breathy') : 'good', vowel:'a', midi:R2 + st2[j], dur:d2, at:at + t };
        play(lo); if (!dry) pNote(R2 + st2[j], at + t, d2 * 0.9);
        tl.push({ a:t, d:d2, i:j, up:up2, v:'a' }); t += d2;
      }
    } else if (x.k === 'vowels'){
      var seq = ['a', 'e', 'i', 'o', 'u'], R3 = def - 3;
      for (var k = 0; k < seq.length; k++){
        play({ kind:'good', vowel:seq[k], midi:R3, dur:1.0, at:at + t });
        tl.push({ a:t, d:1.0, i:k, up:0, v:seq[k] }); t += 1.3;
      }
      t -= 0.3;
    } else if (x.k === 'hum'){
      var R4 = def - 3;
      if (!dry && c && window.BCSound && BCSound.out){
        try { var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.5; lp.connect(BCSound.out()); AU.lp = lp;
          vex({ kind:'good', vowel:'u', midi:R4, dur:1.2, at:at, gain:0.3, dest:lp }); } catch(e){}
      }
      tl.push({ a:0, d:1.2, i:0, up:0, v:'u' });
      play({ kind:'good', vowel:'a', midi:R4, dur:1.8, at:at + 1.4 });
      tl.push({ a:1.4, d:1.8, i:1, up:1, v:'a' }); t = 3.2;
    } else if (x.k === 'cv'){
      var R5 = def - 3;
      play({ kind:'good', vowel:'a', midi:R5, dur:1.4, at:at }); tl.push({ a:0, d:1.4, i:0, up:0, v:'a' });
      play({ kind:'good', vowel:'o', midi:R5 + 2, dur:1.4, at:at + 1.7 }); tl.push({ a:1.7, d:1.4, i:1, up:1, v:'o' }); t = 3.1;
    }
    return { end:t, tl:tl };
  }
  function clearTimers(){ for (var i = 0; i < AU.timers.length; i++) clearTimeout(AU.timers[i]); AU.timers = []; }
  function stopAudio(){
    AU.tok++; clearTimers();
    try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch(e){}
    try { if (window.BCTTS) BCTTS.stop(); } catch(e13){}
    if (AU.playing){ try { if (window.BCSound && BCSound.stop) BCSound.stop(); } catch(e2){} }
    try { if (AU.lp){ AU.lp.disconnect(); AU.lp = null; } } catch(e3){}
    AU.playing = false; SND.on = false; SND.tl = null; SND.x = null;
    MOT.hold = false; if (MOT.go) t0 = performance.now(); setHear(null);
    box.classList.remove('talk'); btnSnd.classList.remove('on');
    if (window.BCChar) BCChar.talk(false, box);
  }
  /* bc-67: st = 지금 나는 소리(없으면 null). 견줌 소리면 표·고리·점·선을 옅게(css/bc-67-les.css), 그림이 멈춘 카드는 짚은 고리에서 물결이 퍼짐 */
  var HEAR = null;
  function setHear(st){ HEAR = st || null; paintHear(); }
  /* 소리 장치가 잠겨 실제로는 소리가 안 나면 옅게 하거나 물결을 내지 않음. 풀리면 다음 프레임에 */
  function paintHear(){ var c = HEAR ? actx() : null, on = !!(c && c.state === 'running'); fig.classList.toggle('v13-les-con', !!(on && HEAR.con)); fig.classList.toggle('v13-les-hear', on); }
  function sndRest(){ SND.tl = null; SND.x = null; t0 = performance.now(); }
  function endText(){ var q = box.querySelector('.v13-les-endq'); var t = q ? (q.innerText || q.textContent || '') : ''; return t.replace(/\s+/g, ' ').trim() || '이걸 실전에서 연습해 볼까요?'; }
  function needTap(on){ btnSnd.classList.toggle('need', !!on); }
  /* 카드 하나 들려주기: 한 줄 읽기 → 예시 소리 */
  function playCard(card, textOnly){
    if (!textOnly && card && card.q && card.q.length && !window.BC_LES_OLDREAD) return playSeq(card); /* bc-63 */
    stopAudio();
    var tok = AU.tok;
    var c = actx();
    try { if (c && c.state === 'suspended') c.resume(); } catch(e){}
    box.classList.add('talk'); btnSnd.classList.add('on');
    if (window.BCChar) BCChar.talk(true, box);
    speak(textOnly || card.s, function(){
      if (tok !== AU.tok) return;
      box.classList.remove('talk');
      if (window.BCChar) BCChar.talk(false, box);
      if (textOnly || !card.x || !window.BCSound || !BCSound.voice){ btnSnd.classList.remove('on'); goMotion(); return; }
      var cc = actx(); if (!cc){ btnSnd.classList.remove('on'); goMotion(); return; }
      try { if (cc.state === 'suspended') cc.resume(); } catch(e){}
      if (cc.state !== 'running'){ AU.blocked = true; needTap(true); }
      var at = cc.currentTime + 0.12;
      var r = buildEx(card.x, at, false, cc);
      AU.playing = true;
      SND.on = true; SND.t0 = at; SND.tl = r.tl; SND.x = card.x; SND.end = r.end;
      SND.dur = r.tl.length ? r.tl[r.tl.length - 1].a + r.tl[r.tl.length - 1].d - (card.x.pre || 0) : 0;
      logEv('ex', { x:card.x.k, end:+r.end.toFixed(2), notes:r.tl.length, ctx:cc.state });
      goMotion();
      if (!raf && drawFn && !reduced()){ raf = requestAnimationFrame(loop); }
      AU.timers.push(setTimeout(function(){
        if (tok !== AU.tok) return;
        logEv('exEnd'); AU.playing = false; SND.on = false; btnSnd.classList.remove('on');
        /* 끝난 뒤 1.4초는 마지막 자세 유지, 그다음 조용한 되풀이로 */
        AU.timers.push(setTimeout(function(){ if (tok === AU.tok) sndRest(); }, 1400));
      }, Math.max(300, (r.end + 0.15) * 1000)));
    });
  }

  /* bc-63(사용자): 짧은 말 → 소리 → 짧은 말 → 소리 … (그림은 소리에 맞춰 움직임) */
  function playSeq(card){
    stopAudio();
    var tok = AU.tok, k = 0, c = actx();
    try { if (c && c.state === 'suspended') c.resume(); } catch(e){}
    btnSnd.classList.add('on');
    if (MOT.go) MOT.hold = true; /* 다시 듣기도 처음과 같은 순서: 말하는 동안은 첫 자세 */
    function fin(){ btnSnd.classList.remove('on'); goMotion(); AU.timers.push(setTimeout(function(){ if (tok === AU.tok) sndRest(); }, 1400)); }
    function next(){
      if (tok !== AU.tok) return;
      if (k >= card.q.length){ fin(); return; }
      var st = card.q[k++];
      box.classList.add('talk'); if (window.BCChar) BCChar.talk(true, box);
      speak(st.s, function(){
        if (tok !== AU.tok) return;
        box.classList.remove('talk'); if (window.BCChar) BCChar.talk(false, box);
        var cc = actx();
        if (!st.x || !cc || !window.BCSound || !BCSound.voice){ AU.timers.push(setTimeout(next, 200)); return; }
        try { if (cc.state === 'suspended') cc.resume(); } catch(e){}
        if (cc.state !== 'running'){ AU.blocked = true; needTap(true); }
        try { if (AU.lp){ AU.lp.disconnect(); AU.lp = null; } } catch(e3){}
        var at = cc.currentTime + 0.12, r = buildEx(st.x, at, false, cc);
        AU.playing = true; SND.on = true; SND.t0 = at; SND.tl = r.tl; SND.x = st.x; SND.end = r.end;
        SND.dur = r.tl.length ? r.tl[r.tl.length - 1].a + r.tl[r.tl.length - 1].d - (st.x.pre || 0) : 0;/* 실제 소리 길이(숨 그림이 이 길이로 내쉼) */
        logEv('ex', { x:st.x.k, step:k, end:+r.end.toFixed(2) });
        goMotion(); setHear(st);
        if (reduced()){ drawStill(card.f, st.x); AU.timers.push(setTimeout(paintHear, 250)); }
        if (!raf && drawFn && !reduced()){ raf = requestAnimationFrame(loop); }
        AU.timers.push(setTimeout(function(){
          if (tok !== AU.tok) return;
          AU.playing = false; SND.on = false; setHear(null);
          if (k < card.q.length){ SND.tl = null; SND.x = null; MOT.hold = true; }/* 다음 말을 하는 동안 첫 자세로 돌아가 기다림 */
          if (reduced()) drawStill(card.f);
          AU.timers.push(setTimeout(next, 450));
        }, Math.max(300, (r.end + 0.15) * 1000)));
      });
    }
    next();
  }

  window.BCLesson13.log = LOG;
  window.BCLesson13.state = function(){ return { snd:SND, dry:DRY, au:{ blocked:AU.blocked, playing:AU.playing }, topic:topic, idx:idx, hf:(drawFn && drawFn.hf) ? drawFn.hf.get() : null, voice:LOG.voice || '' }; };

  function stopLoop(){ if (raf) cancelAnimationFrame(raf); raf = 0; }
  function loop(now){
    raf = 0;
    if (typeof current !== 'undefined' && current !== 'theory-detail'){ return; }
    if (!drawFn) return;
    /* 한 줄을 읽는 동안은 첫 자세로 멈춤 → 예시 소리와 같이 움직이기 시작 */
    if (moving()) drawFn((now - t0) / 1000, sndT()); else drawFn(0, -1);
    if (LBL) LBL.update();
    if (HEAR) paintHear();
    charLeader();
    raf = requestAnimationFrame(loop);
  }
  /* 소리가 끝내 안 나도 7초 뒤엔 움직임 시작. 단, 목소리 파일을 읽는 중이면 끝날 때까지 기다림(최대 12초) */
  function fbMotion(){
    var say = false; try { var l = BCTTS.last(); say = box.classList.contains('talk') && !!l && l.via === 'file'; } catch(e){}
    if (say && performance.now() - MOT.fb0 < 12000){ MOT.fb = setTimeout(fbMotion, 200); return; }
    goMotion();
  }
  function goMotion(){
    clearTimeout(MOT.fb); MOT.hold = false;
    if (MOT.go) return;
    MOT.go = true; t0 = performance.now();
    if (LBL) LBL.reveal();
    logEv('move');
  }
  /* 짚은 고리에서 퍼지는 물결(그림이 멈춘 카드, 소리가 나는 동안만 — css/bc-67-les.css) */
  function addWave(t){ var r = art.querySelector('.bcpl-ring'); if (!r) return; var w = document.createElement('i'); w.className = 'v13-les-wave'; w.style.borderColor = r.style.borderTopColor || ''; r.appendChild(w); }
  /* 부위 이름표: 카드의 lb { p, n, l } — 바른 카드 초록, 틀린 카드 빨강, 설명 카드 네이비 */
  function addLabel(card){
    if (LBL){ try { LBL.remove(); } catch(e){} LBL = null; }
    if (!card || !card.lb || !window.BCPartLabel) return;
    if (drawFn && drawFn.an){
      /* 새 해부도 그림: 부위 좌표표(BCPartLabel.MAP)로 그림 위 층에 */
      var pid = card.lb.p, dfn = drawFn;
      try {
        LBL = BCPartLabel.show(dfn.an.states[0].img, function(){ return dfn.where(pid); }, card.lb.n, card.lb.l, card.t === 'g' ? 'good' : card.t === 'b' ? 'bad' : 'info', { box:art, defer:!reduced(), dimColor:C[card.t] || C.n, top:56, side:'left', avoid:true });
        LBL.pid = pid; if (card.f.hear) addWave(card.t);
      } catch(e0){ LBL = null; if (window.console) console.warn(e0); }
      return;
    }
    var svg = drawFn && drawFn.hf ? drawFn.hf.svg : art.querySelector('svg');
    if (!svg) return;
    try {
      LBL = BCPartLabel.show(svg, card.lb.p, card.lb.n, card.lb.l, card.t === 'g' ? 'good' : card.t === 'b' ? 'bad' : 'info', { box:art, defer:!reduced(), dimColor:C[card.t] || C.n, top:56, side:'left', at:card.lb.p === '.fl' ? [0.25, 0.5] : null });/* 성대 점은 틈이 아니라 왼쪽 성대 위에 */
    } catch(e){ LBL = null; if (window.console) console.warn(e); }
  }
  /* 진행 막대 = 카드 칸들. 칸을 누르면 그 카드로 */
  function paintBar(n){
    if (bar.children.length !== n || bar.getAttribute('data-topic') !== String(topic)){
      bar.innerHTML = ''; bar.setAttribute('data-topic', topic);
      for (var k = 0; k < n; k++){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'v13-les-seg';
        b.setAttribute('aria-label', (k + 1) + '번째 카드'); b.setAttribute('data-k', k);
        b.innerHTML = '<i></i>';
        bar.appendChild(b);
      }
    }
    for (var j = 0; j < bar.children.length; j++){
      bar.children[j].classList.toggle('done', j <= idx);
      if (j === idx) bar.children[j].setAttribute('aria-current', 'step'); else bar.children[j].removeAttribute('aria-current');
    }
  }
  /* 주제 사이 이동: 원래 openTheory로 제목·연습 단추를 맞추고, 원하는 카드에서 시작 */
  function goTopic(t, k){
    if (!LES[t]) return;
    PEND = k || 0;
    var c = document.querySelector('#view-theory .th-card[data-th="' + t + '"]');
    var from = 'theory'; try { if (typeof thFrom !== 'undefined' && thFrom) from = thFrom; } catch(e){}
    if (typeof openTheory === 'function'){ try { openTheory(t, c ? c.getAttribute('data-sum') : '', from); return; } catch(e2){ if (window.console) console.warn(e2); } }
    try { thIdx = t; } catch(e3){}
    start(t);
  }

  function figSig(f){ if (f.k === 'folds') return window.BCFolds ? 'folds' : ''; if (f.k !== 'an') return ''; var a = [], k; for (k in f.st) a.push(k + '=' + f.st[k]); return 'an|' + (f.crop || '') + '|' + a.join(','); }
  function render(){
    stopLoop(); var keep = drawFn; drawFn = null; stopAudio();
    var list = cardsOf(topic), n = total(), last = idx >= list.length;
    if (LBL){ try { LBL.remove(); } catch(e0){} LBL = null; }
    MOT.go = false; clearTimeout(MOT.fb);
    /* bc-67: 앞 카드와 같은 그림이면 지우지 않고 그대로 이어 씀(새로 뜨는 움직임 없음) */
    var fsig = last ? '' : figSig(list[idx].f), same = !!(fsig && fsig === FIG.sig && keep && keep === FIG.draw && keep.setF && art.firstChild);
    FIG.sig = fsig; FIG.at = same ? performance.now() : 0;
    paintBar(n);
    num.textContent = (idx + 1) + '/' + n;
    box.classList.toggle('is-last', last);
    /* 이전: 첫 주제 첫 카드에서만 못 누름. 마지막 장의 다음 = 다음 주제(마지막 주제면 숨김) */
    var noPrev = topic === 0 && idx === 0;
    btnPrev.disabled = noPrev; btnPrev.setAttribute('aria-disabled', noPrev ? 'true' : 'false');
    btnPrev.textContent = idx === 0 && topic > 0 ? '‹ 앞 주제' : '‹ 이전';
    btnNext.textContent = last ? '다음 주제 ›' : '다음 ›';
    btnNext.hidden = last && !LES[topic + 1];
    if (!same){
      art.innerHTML = '';
      /* 속도(12-23): 이름만 다른 같은 움직임을 번갈아 붙여 처음부터 다시 나오게(강제 배치 없이) */
      var inC = art.classList.contains('in') ? 'in2' : 'in'; art.classList.remove('in', 'in2'); art.classList.add(inC);
    }
    if (last){
      setColor(C.sand);
      box.removeAttribute('data-tone'); fig.removeAttribute('data-tone');
      var T = (typeof THEORY !== 'undefined' && THEORY[topic]) ? THEORY[topic] : null;
      setChar('praise'); requestAnimationFrame(charLeader);
      art.innerHTML = '<div class="v13-les-end">' +
        '<p class="v13-les-endq">이걸 실전에서<br>연습해 볼까요?</p>' +
        (T && T.goLabel ? '<p class="v13-les-endsub">' + T.goLabel + '</p>' : '') + '</div>';
      line.textContent = '';
      markDone(topic);
      /* 마지막 장 글(다른 파일이 바꿀 수 있음 — 예: 모음과 딕션은 '잘 봤어요!')을 그대로 읽음 */
      var tokE = AU.tok; setTimeout(function(){ if (tokE === AU.tok) playCard(null, endText()); }, 0);
      setTimeout(function(){ try { btnGo.focus({ preventScroll:true }); } catch(e){} }, 30);
      return;
    }
    var card = list[idx], tone = card.t || 'n';
    setColor(C[tone] || C[card.c] || C.n);
    box.setAttribute('data-tone', tone); fig.setAttribute('data-tone', tone);
    fig.setAttribute('aria-label', TONE_LABEL[tone] || '');
    line.textContent = card.s;
    /* 소리 없을 때 그림이 조용히 되풀이할 시간표 */
    DRY = card.x ? buildEx(card.x, 0, true) : { tl:null, end:0 };
    setChar(poseFor(card));
    var f = card.f;
    if (same){ drawFn = keep; drawFn.setF(f); }
    else if (f.k === 'xr') drawFn = figXR(f);
    else if (f.k === 'folds') drawFn = figFolds(f);
    else if (f.k === 'ladder') drawFn = figLadder(f);
    else if (f.k === 'cv') drawFn = figCV(f);
    else if (f.k === 'hf') drawFn = figHF(f);
    else if (f.k === 'an') drawFn = figAN(f);
    else drawFn = figImg(f);
    FIG.draw = drawFn;
    if (drawFn){
      t0 = performance.now();
      addLabel(card);
      if (reduced()){ drawStill(f); if (LBL){ LBL.reveal(); requestAnimationFrame(function(){ if (LBL) LBL.update(); charLeader(); }); }
        else requestAnimationFrame(charLeader); }/* 이름표 없는 카드에서도 앞 카드의 점선·캐릭터를 치움 */
      else raf = requestAnimationFrame(loop);
    }
    /* 소리가 끝내 안 나도(목소리·소리 장치 없음) 7초 뒤엔 움직임 시작 */
    MOT.fb0 = performance.now(); MOT.fb = setTimeout(fbMotion, 7000);
    /* 한 줄 읽기 → 예시 소리 (움직임 줄이기여도 소리는 남) */
    playCard(card);
  }
  /* 움직임 줄이기: 한 장면만. bc-67: 되풀이 중간이 아니라 끝 자세를 또렷하게. x = 지금 나는 소리(없으면 카드 본래 소리) */
  function drawStill(f, x){
    if (!drawFn) return;
    var g0 = MOT.go, h0 = MOT.hold, x0 = SND.x, tl0 = SND.tl, r, e;
    MOT.go = true; MOT.hold = false;
    if (f.k === 'an' || f.k === 'ladder' || f.k === 'folds'){
      r = x || cardsOf(topic)[idx].x; SND.x = r; SND.tl = buildEx(r, 0, true).tl; e = SND.tl[SND.tl.length - 1];
      if (f.m === 'breath'){ if (!x) SND.x = { k:'sus', kind:'good' }; else SND.tl = [{ a:0, d:x.d || 2.4, i:0, up:0 }]; drawFn(0, x && x.kind === 'collapse' ? (SND.dur || 2.4) * 0.9 : 0); }
      else if (f.m === 'seq' || f.m === 'vow') drawFn(1.3, 0.9);
      else drawFn(1.3, e ? e.a + e.d * 0.9 : 0);
    } else if (f.k === 'hf' && DRY.tl && DRY.tl.length){ e = DRY.tl[DRY.tl.length - 1]; SND.tl = DRY.tl; drawFn(1.3, e.a + 0.3); }
    else drawFn(f.mode === 'in' ? 2.6 : 1.3, -1);
    MOT.go = g0; MOT.hold = h0; SND.x = x0; SND.tl = tl0;
    if (LBL){ LBL.update(); charLeader(); }
  }

  function start(i){
    topic = (typeof i === 'number' && LES[i]) ? i : 0;
    idx = 0; curColor = '';
    if (PEND != null){ idx = Math.max(0, Math.min(PEND, cardsOf(topic).length)); PEND = null; }
    view.classList.add('v13-les-on'); pointPreload();
    needTap(false);/* 앞 주제에서 깜박이던 🔊는 끔(이 주제에서 또 막히면 다시 깜박임) */
    CH.spot = null; CH.first = true; FIG.sig = '';/* 화면을 새로 열 때는 캐릭터가 바로 제자리에 */
    render();
  }

  /* bc-68: 마지막 장·첫 장에 막 닿은 직후 350ms는 같은 자리의 다른 단추(다음 주제·앞 주제·나중에 할게요)가 두 번 누르기로 눌리지 않게 */
  var EDGE = { last:0, first:0 };
  function justAt(k){ return performance.now() - EDGE[k] < 350; }
  btnNext.addEventListener('click', function(){
    if (idx >= cardsOf(topic).length && justAt('last')) return;
    needTap(false);
    if (idx < cardsOf(topic).length){ idx++; if (idx >= cardsOf(topic).length) EDGE.last = performance.now(); render(); if (typeof buzz === 'function') buzz(); }
    else if (LES[topic + 1]){ goTopic(topic + 1, 0); }
  });
  btnPrev.addEventListener('click', function(){
    if (idx === 0 && justAt('first')) return; /* bc-68 */
    needTap(false);
    if (idx > 0){ idx--; if (!idx) EDGE.first = performance.now(); render(); }
    else if (topic > 0){ goTopic(topic - 1, cardsOf(topic - 1).length - 1); }
  });
  bar.addEventListener('click', function(ev){
    var b = ev.target && ev.target.closest ? ev.target.closest('.v13-les-seg') : null;
    if (!b) return;
    var k = +b.getAttribute('data-k'); if (k === idx) return;
    needTap(false); idx = k; render();
  });
  /* 🔊 다시 듣기: 지금 카드의 한 줄 + 예시 소리 */
  btnSnd.addEventListener('click', function(){
    needTap(false);
    var list = cardsOf(topic);
    if (idx >= list.length) playCard(null, endText()); else playCard(list[idx]);
  });
  btnGo.addEventListener('click', function(){
    if (justAt('last')) return; /* bc-68 */
    stopLoop(); stopAudio();
    var g = el('thGo'); if (g) g.click();
  });
  btnLater.addEventListener('click', function(){
    if (justAt('last')) return; /* bc-68 */
    stopLoop(); stopAudio();
    var b = el('thBack'); if (b) b.click();
  });

  /* bc-67: 말하는 도중 앱을 떠나면 설명을 깨끗이 멈추고, 돌아오면 🔊가 깜박여 다시 들을 수 있음(저절로 말하지 않음) */
  var LEFT = false;
  document.addEventListener('visibilitychange', function(){
    if (typeof current !== 'undefined' && current !== 'theory-detail'){ LEFT = false; return; }
    if (document.hidden){ if (btnSnd.classList.contains('on')){ LEFT = true; stopAudio(); if (reduced() && drawFn && cardsOf(topic)[idx]) drawStill(cardsOf(topic)[idx].f); } }
    else if (LEFT){ LEFT = false; if (!btnSnd.classList.contains('on')) needTap(true); }
  });

  /* show 감싸기: 이론 상세를 열면 레슨 처음부터, 떠나면 그림 멈춤 */
  var _show = window.show;
  if (typeof _show === 'function'){
    window.show = function(name){
      var r = _show.apply(this, arguments);
      try {
        if (name === 'theory-detail') start(typeof thIdx === 'number' ? thIdx : 0);
        else { stopLoop(); stopAudio(); clearTimeout(MOT.fb); clearTimeout(CH.pend); CH.pend = 0; }
        if (name === 'theory' || name === 'today') paintDone();
        if (name === 'theory'){ listIcons(); fitList(); setTimeout(fitList, 60); }
      } catch(e){ if (window.console) console.warn(e); }
      return r;
    };
  }
  paintDone();

  /* ---------- 모양 ---------- */
  var css = document.createElement('style'); css.id = 'v13LesCss';
  css.textContent =
    /* 근거·단계 글·예전 그림·주 단추는 레슨 동안 화면에서 숨김(데이터는 그대로) */
    '#view-theory-detail.v13-les-on > :not(.back-btn):not(#thTitle):not(.v13-les){display:none !important}' +
    '#view-theory-detail .th-refs,#view-theory-detail .v13-why{display:none !important}' +
    '#view-theory-detail.v13-les-on #thTitle{font-size:20px !important;line-height:28px !important;font-weight:700 !important;color:#09131F !important;margin:4px 0 0 !important}' +
    '.v13-les{display:flex;flex-direction:column;gap:14px;margin-top:12px;color:#09131F}' +
    '.v13-les-top{display:flex;align-items:center;gap:12px}' +
    /* 진행 칸: 누르면 그 카드로 (칸 높이 28px = 누르기 쉬움, 보이는 막대 8px) */
    '.v13-les-bar{flex:1;display:flex;gap:4px;align-items:center;min-height:28px}' +
    '.v13-les-bar > i{display:none}' +
    '.v13-les-seg{flex:1;min-width:0;height:28px;padding:0;border:0;background:transparent;cursor:pointer;display:flex;align-items:center}' +
    '.v13-les-seg i{display:block;width:100%;height:8px;border-radius:9999px;background:#E5E8EB;transition:background-color .3s ease}' +
    '.v13-les-seg.done i{background:#09131F}' +
    '.v13-les-seg[aria-current] i{height:12px}' +
    '.v13-les-num{font-size:15px;line-height:22px;font-weight:700;color:#09131F;min-width:36px;text-align:right;font-variant-numeric:tabular-nums}' +
    '.v13-les-fig{position:relative;border-radius:16px;overflow:hidden;height:clamp(240px,calc(100dvh - 430px),600px);display:flex;align-items:center;justify-content:center;background:#F2E3D5;isolation:isolate}' +
    '.v13-les-spread{position:absolute;inset:0;z-index:0;clip-path:circle(0% at 50% 55%);pointer-events:none}' +
    '.v13-les-spread.on{animation:v13LesSpread .4s ease-out forwards}' +
    '@keyframes v13LesSpread{from{clip-path:circle(0% at 50% 55%)}to{clip-path:circle(75% at 50% 55%)}}' +
    '.v13-les-art{position:relative;z-index:1;width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}' +
    '.v13-les-art.in{animation:v13LesIn .4s ease-out}.v13-les-art.in2{animation:v13LesIn2 .4s ease-out}' +
    '@keyframes v13LesIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}' +
    '@keyframes v13LesIn2{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}' +
    /* 해부도: 이름표·안내 글은 숨기고 그림만 */
    '.v13-les-xrw{height:100%;display:flex;align-items:center;justify-content:center}' +
    '.v13-les .xr-host.v13-les-xr{width:auto !important;max-width:none !important;height:100%;margin:0;cursor:default}' +
    '.v13-les .xr-host.v13-les-xr svg{height:100% !important;width:auto !important;max-width:100%;display:block;border-radius:0}' +
    '.v13-les .xr-host svg text,.v13-les .xr-host .labels,.v13-les .xr-host [class^="ld-"],.v13-les .xr-host [class^="ldd-"],.v13-les .xr-host [class^="tg-"],.v13-les .xr-host .cmp{display:none !important}' +
    '.v13-les-xrw .xr-hint,.v13-les-xrw .xr-inset-cap,.v13-les-xrw .xr-cap,.v13-les-xrw p{display:none !important}' +
    '.v13-les-svg{height:100%;max-height:300px;width:auto;max-width:100%;display:block}' +
    /* 머리·목 단면 */
    '.v13-les-hfw{height:100%;width:100%;display:flex;align-items:center;justify-content:center}' +
    /* 새 해부도 그림: 상자 꽉 차게, 겹친 그림 교차 페이드 */
    '.v13-les-anw{position:absolute;inset:0;overflow:hidden}' +
    '.v13-les-anim{position:absolute;max-width:none;display:block;pointer-events:none;user-select:none;-webkit-user-drag:none}' +
    '.v13-les-hfw svg{height:100%;width:auto;max-width:100%;display:block;-webkit-mask-image:linear-gradient(to bottom,#000 82%,transparent);mask-image:linear-gradient(to bottom,#000 82%,transparent)}' +
    /* 바른 것 / 틀린 것 표: 색만으로 알리지 않게 글도 */
    '.v13-les-fig[data-tone="g"]::after,.v13-les-fig[data-tone="b"]::after{position:absolute;z-index:2;right:12px;top:12px;padding:4px 12px;border-radius:9999px;background:#fff;color:#09131F;font-size:15px;line-height:22px;font-weight:700;pointer-events:none}' +
    '.v13-les-fig[data-tone="g"]::after{content:"✓ 바른 것";box-shadow:inset 0 0 0 2px #16B364}' +
    '.v13-les-fig[data-tone="b"]::after{content:"✕ 틀린 것";box-shadow:inset 0 0 0 2px #E5484D}' +
    '.v13-les-svg.wide{width:100%;height:auto;max-height:100%}' +
    /* 그림 다시 쓰기 */
    '.v13-les-img{position:relative;height:100%;max-width:100%;aspect-ratio:3/2;overflow:hidden;border-radius:16px;display:flex;align-items:center;justify-content:center}' +
    '.v13-les-img img{display:block;width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}' +
    '.v13-les-img.half{aspect-ratio:3/4}' +
    '.v13-les-img.half img{position:absolute;top:0;height:100%;width:200%;max-width:none;object-fit:cover}' +
    '.v13-les-img.half.left img{left:0}.v13-les-img.half.right img{left:-100%}' +
    '.v13-les-img.fx-float img{animation:v13LesFloat 3.2s ease-in-out infinite}' +
    '.v13-les-img:not(.snd) .v13-les-rip{display:none}.v13-les-img.fx-open:not(.snd) img{animation:none}' +
    '.v13-les-img.fx-open img{transform-origin:50% 35%;animation:v13LesOpen 2.6s ease-in-out infinite}' +
    '@keyframes v13LesFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '@keyframes v13LesOpen{0%,100%{transform:scaleY(.94)}50%{transform:scaleY(1.06)}}' +
    '.v13-les-rip{position:absolute;width:0;height:0;pointer-events:none}' +
    '.v13-les-rip i{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;border:3px solid #09131F;opacity:0;animation:v13LesRip 2.1s ease-out infinite}' +
    '.v13-les-rip i:nth-child(2){animation-delay:.7s}.v13-les-rip i:nth-child(3){animation-delay:1.4s}' +
    '@keyframes v13LesRip{0%{transform:scale(.4);opacity:.75}100%{transform:scale(3.4);opacity:0}}' +
    '.v13-les-scan{position:absolute;top:18%;bottom:30%;width:22%;left:0;border-radius:16px;background:rgba(9,19,31,.12);animation:v13LesScan 5s ease-in-out infinite}' +
    '@keyframes v13LesScan{0%,8%{left:0}22%,30%{left:20%}44%,52%{left:40%}66%,74%{left:60%}88%,100%{left:78%}}' +
    /* 자음·모음 막대 */
    '.v13-les-cv{width:min(100%,340px);display:flex;flex-direction:column;gap:18px}' +
    '.v13-les-cv .row{display:flex;align-items:center;gap:8px}' +
    '.v13-les-cv .c{flex:none;width:52px;height:52px;border-radius:9999px;background:#09131F;color:#fff;font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center}' +
    '.v13-les-cv .v{flex:1;height:52px;position:relative}' +
    '.v13-les-cv .v i{position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:9999px;background:#fff;color:#09131F;font-style:normal;font-size:20px;font-weight:700;display:flex;align-items:center;padding-left:18px;box-sizing:border-box;transform-origin:left center;transition:opacity .2s}' +
    '.v13-les-cv .c{transition:transform .12s,opacity .12s}' +
    '.v13-les-cv .row:nth-child(2) .v i{animation-delay:.5s}' +
    '@keyframes v13LesLong{0%{clip-path:inset(0 100% 0 0 round 9999px)}60%,100%{clip-path:inset(0 0 0 0 round 9999px)}}' +
    /* 말풍선 + 작은 얼굴 */
    '.v13-les-say{display:flex;align-items:center;gap:12px;min-height:64px}' +
    '.v13-les-char{position:absolute;right:6px;bottom:0;z-index:4;height:min(64%,300px);pointer-events:none;line-height:0}' +
    '.v13-les-char .bc-char{height:100%}' +
    '.v13-les-charimg{height:100%;width:auto;display:block}' +
    '.v13-les-leader{position:absolute;inset:0;z-index:3;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .3s ease}' +
    '.v13-les-leadline{stroke:#09131F;stroke-width:2;stroke-dasharray:5 6;stroke-linecap:round}' +
    '.v13-les-leaddot{fill:#fff;stroke:#09131F;stroke-width:2}' +
    '.v13-les-face{display:none}' +
    '.v13-les-line{position:relative;flex:1;margin:0;padding:14px 16px;border-radius:18px;background:#fff;font-size:18px;line-height:26px;font-weight:700;color:#09131F;word-break:keep-all;box-shadow:0 2px 10px rgba(9,19,31,.10)}' +
    '.v13-les-line::before{content:"";position:absolute;right:64px;top:-7px;border:8px solid transparent;border-top:0;border-bottom-color:#fff}' +
    '.v13-les.talk .v13-les-line{box-shadow:inset 0 0 0 2px #09131F}' +
    '.v13-les.talk .v13-les-line::before{display:none}' +/* 말꼬리가 말하는 동안의 테두리를 지우던 것 */
    /* 🔊 다시 듣기 */
    '.v13-les-snd{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:0;border-radius:9999px;background:#F5F7F8;color:#09131F;font-size:20px;line-height:44px;padding:0;cursor:pointer;position:relative}' +
    '.v13-les-snd.on{background:#09131F;color:#fff}' +
    '.v13-les-snd:active{transform:scale(.97)}' +
    '.v13-les-snd.need::after{content:"";position:absolute;inset:-4px;border-radius:9999px;border:3px solid #09131F;animation:v13LesNeed 1.2s ease-in-out infinite}' +
    '@keyframes v13LesNeed{0%,100%{opacity:.25}50%{opacity:1}}' +
    '.v13-les.is-last .v13-les-say{display:none}' +
    /* 단추: 알약 */
    '.v13-les-acts{display:flex;flex-direction:column;gap:8px}' +
    '.v13-les-nav{display:flex;gap:8px}' +
    '.v13-les.is-last .v13-les-fig{height:clamp(200px,calc(100dvh - 500px),520px)}' +
    '.v13-les-prev{flex:1;min-height:56px;border:0;border-radius:9999px;background:#F2F4F6;color:#09131F;font-size:17px;font-weight:700;cursor:pointer}' +
    '.v13-les-prev:disabled{opacity:.4;cursor:default}' +
    '.v13-les-nav .v13-les-next{flex:2;width:auto}' +
    '.v13-les-prev:active:not(:disabled){transform:scale(.97)}' +
    '.v13-les.is-last .v13-les-nav .v13-les-next{background:#F2F4F6;color:#09131F;display:block}' +
    '.v13-les-next[hidden]{display:none !important}' +
    '.v13-les-next,.v13-les-go{width:100%;min-height:56px;border:0;border-radius:9999px;background:#09131F;color:#fff;font-size:17px;font-weight:700;cursor:pointer}' +
    '.v13-les-later{width:100%;min-height:44px;border:0;border-radius:9999px;background:transparent;color:#09131F;font-size:17px;font-weight:700;cursor:pointer}' +
    '.v13-les-next:active,.v13-les-go:active,.v13-les-later:active{transform:scale(.97)}' +
    '.v13-les-go,.v13-les-later{display:none}' +
    '.v13-les.is-last .v13-les-go,.v13-les.is-last .v13-les-later{display:block}' +
    /* 마지막 카드 */
    '.v13-les-end{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px}' +
    '.v13-les-bigface{display:none}' +
    '.v13-les-endq{margin:0;font-size:32px;line-height:40px;font-weight:800;color:#09131F;letter-spacing:-0.02em;word-break:keep-all}' +
    '.v13-les-endsub{margin:0;font-size:17px;line-height:24px;font-weight:600;color:#09131F}' +
    /* 완료 표시: 네이비 원 + 흰 체크 */
    '.v13-thdone{flex:none;position:relative;z-index:1;width:26px;height:26px;border-radius:50%;background:#09131F;box-shadow:0 0 0 2px #fff;display:inline-flex;align-items:center;justify-content:center;align-self:flex-end;margin:0 0 6px -26px}' +
    '.v13-thdone svg{width:16px;height:16px}' +
    /* 이론 목록: 한 주제 = 가로 한 줄 큰 단추(넓은 화면도 1열), 6개가 화면을 고르게 채움 */
    '#view-theory .sess-list{display:flex !important;flex-direction:column !important;grid-template-columns:none !important;gap:12px !important}' +
    '#view-theory .th-card{flex:1 1 0;width:100% !important;min-height:76px !important;margin:0 !important;display:flex !important;align-items:center !important;gap:16px !important;padding:12px 20px !important;border:0 !important;border-radius:20px !important;background:#F5F7F8 !important;text-align:left;box-sizing:border-box}' +
    '#view-theory .th-card .th-img,#view-theory .th-card .rec-badge{display:none !important}' +
    '#view-theory .th-card .txt{flex:1;min-width:0}' +
    '#view-theory .th-card .t{font-size:20px !important;line-height:28px !important;font-weight:700 !important;color:#09131F !important}' +
    '#view-theory .th-card .d{display:block;font-size:15px !important;line-height:22px !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#4E5968 !important}' +
    '#view-theory .th-card .chev{flex:none;color:#09131F !important}' +
    '#view-theory .v13-thic{flex:none;width:56px;height:56px;border-radius:9999px;background:#fff;display:flex;align-items:center;justify-content:center;color:#09131F}' +
    '#view-theory .v13-thic svg{width:30px;height:30px}' +
    '#view-theory .v13-thdone{align-self:center;margin:30px 0 0 -30px}' +
    '#view-theory .th-card:active{transform:scale(.97)}' +
    '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){#view-theory .th-card{min-height:64px !important;padding:8px 16px !important}#view-theory .v13-thic{width:48px;height:48px}}' +
    /* 가로: 왼쪽 그림, 오른쪽 진행·말풍선·단추 */
    '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){' +
      '#view-theory-detail.v13-les-on.on{display:block !important}' +
      '#view-theory-detail.v13-les-on #thTitle{display:none}' +
      '.v13-les{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:auto 1fr auto;column-gap:20px;row-gap:12px;margin-top:4px}' +
      '.v13-les-fig{grid-column:1;grid-row:1 / span 3;height:calc(100dvh - 112px);min-height:200px}' +
      '.v13-les-top{grid-column:2;grid-row:1}' +
      '.v13-les-say{grid-column:2;grid-row:2;align-self:center}' +
      '.v13-les-acts{grid-column:2;grid-row:3}' +
      '.v13-les-endq{font-size:28px;line-height:36px}' +
      '.v13-les-bigface{width:72px;height:72px}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){.v13-les *{animation:none !important;transition:none !important}.v13-les-rip i{opacity:.5;transform:scale(1.6)}.v13-les-rip i + i{display:none}}' +
    'html[data-reduced="1"] .v13-les *{animation:none !important;transition:none !important}html[data-reduced="1"] .v13-les-rip i{opacity:.5;transform:scale(1.6)}html[data-reduced="1"] .v13-les-rip i + i{display:none}';
  document.head.appendChild(css);
})();
