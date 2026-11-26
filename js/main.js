/* 벨칸토 코치 — 시작 */
"use strict";
fillVoices();buildMeters();initSpec();drawTrace();buildKinds();fillRoutineNotes(true);refreshCal();xrBuildPresets();buildMasters();renderLib();
if(RG.low!=null||RG.high!=null){if(RG.low!=null)$('rgLowRes').innerHTML=`<b>${noteName(RG.low)}</b>`;if(RG.high!=null)$('rgHighRes').innerHTML=`<b>${noteName(RG.high)}</b>`;if(RG.siren&&RG.siren.text)$('rgSirenRes').innerHTML=RG.siren.text;rgRecommend();}
sgInit();lvInit();crsInit();nbInit().then(()=>{if(typeof scInit==='function')scInit();});
{const v=load('bc_view');go(VIEWS[v]?v:'home');}
onboarding();
