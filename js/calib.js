/* bc-final F1: calib.js — 공개 성악 녹음으로 잰 판정 정확도(data/calib.json)를 앱에 싣는다.
   - 측정: test/F1_measure.mjs가 VocalSet(CC BY 4.0)·Phonation Modes Dataset(CC BY-NC-SA) 녹음을 앱의 실시간 분석 경로
     (app.js tick → engine.js Analyzer → xray.js liveCore/probs)에 그대로 흘려 넣어 프레임마다 판정을 모았다(검증/README.md).
   - window.BCCalib = { d: calib.json 내용(없으면 null), ready: Promise, rate(cat) → 그 판정이 떼어 둔 녹음에서 맞은 비율(%) }
   - 판정 근거 한 줄(probs의 4번째 칸)에 "실제 녹음 시험 z%"를 짧게 붙인다(눌림·숨 섞임·좋아요만). */
"use strict";
(function(){
const C=window.BCCalib={d:null,rate(cat){const d=C.d;if(!d||!d.prec)return null;const v=d.prec[cat];return v==null?null:Math.round(v);}};
C.ready=fetch('data/calib.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{C.d=j;return j;}).catch(()=>null);
const catOf=t=>/눌린|눌림|조여|조인/.test(t)?'pressed':/숨이 섞/.test(t)?'breathy':/^좋아요|^좋아 보여요/.test(t)?'good':null;
function tag(L){if(!Array.isArray(L)||!C.d)return L;
  for(const x of L){if(!x||typeof x[1]!=='string')continue;const k=catOf(x[1]),z=k?C.rate(k):null;if(z==null)continue;
    const s=`실제 녹음 시험에서 맞은 비율 ${z}%`;if(typeof x[3]==='string'&&x[3].includes('실제 녹음 시험'))continue;x[3]=x[3]?x[3]+' · '+s:s;}
  return L;}
/* xray.js의 probs(전역 함수)를 감싼다 — 판정 자체는 바꾸지 않고 근거 줄에 한 마디만 */
const wrap=()=>{if(typeof window.probs!=='function'||window.probs.__f1)return;const p0=window.probs;const p=function(r){return tag(p0.apply(this,arguments));};p.__f1=1;window.probs=p;};
wrap();document.addEventListener('DOMContentLoaded',wrap);
})();
