/* bc-final: design.js — 두 디자인 안 바꾸기 (W1)
   - 안: 's2' 「오선지」(투표 1위, 기본) · 's1' 「종이」(2위). 저장 키 localStorage 'bc_design'.
   - 값은 css/tokens-s2.css, css/tokens-s1.css 에 있고, html[data-design]만 바꾸면 화면이 바로 바뀐다.
   - 처음 그리기 전 적용은 index.html <head>의 짧은 스크립트가 한다(깜박임 없음). 이 파일은 '나' 화면의 바꾸기 단추와 다시 그리기.
   - 캔버스(기록 그래프·노래 줄·분석 그래프)는 CSS 변수 색을 읽어 그리므로, 바꾼 뒤 다시 그린다.
     다른 파일이 따로 다시 그려야 하면 window 'bc-design' 이벤트를 들으면 된다(detail.design). */
(function(){
  const KEY='bc_design',ALL={s2:{name:'오선지',say:'악보처럼 가는 선, 붉은 단추 하나'},s1:{name:'종이',say:'따뜻한 종이 위에 파란 단추 하나'}};
  const root=document.documentElement;
  /* R5(2026-12-10): 사용자가 디자인 2(오선지)로 확정 — 늘 s2. 바꾸기 단추는 숨김(지우지 않음), s1 값은 css에 남김 */
  const get=()=>'s2';
  try{const st=document.createElement('style');st.textContent='#bcDesign{display:none!important}';document.head.appendChild(st);}catch(e){}
  function meta(){const m=document.querySelector('meta[name=theme-color]');if(!m)return;
    const v=getComputedStyle(root).getPropertyValue('--bg').trim();if(v)m.content=v;}
  function redraw(){
    try{if(typeof laneColors==='function')laneColors();}catch(e){}
    try{if(typeof sgRefresh==='function'&&!(window.SG&&SG.running))sgRefresh();}catch(e){}
    try{const v=document.getElementById('app');if(v&&v.dataset.v==='hist'&&typeof renderHist==='function')renderHist();}catch(e){}
    try{window.dispatchEvent(new CustomEvent('bc-design',{detail:{design:get()}}));}catch(e){}
  }
  function sync(){const d=get(),box=document.getElementById('bcDesign');if(!box)return;
    box.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.d===d)));
    const s=document.getElementById('bcDesignS');if(s)s.textContent=ALL[d].say;}
  function set(d,quiet){if(!ALL[d])d='s2';root.dataset.design=d;try{localStorage.setItem(KEY,d);}catch(e){}
    sync();meta();requestAnimationFrame(redraw);
    if(!quiet&&typeof toast==='function')toast(`화면 모양을 '${ALL[d].name}'(으)로 바꿨어요`,'good',2500);}
  window.BCDesign={get,set,list:()=>Object.keys(ALL)};
  const box=document.getElementById('bcDesign');
  if(box){box.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b&&b.dataset.d!==get())set(b.dataset.d);});
    /* 방향키로도 고를 수 있게(라디오 묶음) */
    box.addEventListener('keydown',e=>{if(!/Arrow(Left|Right|Up|Down)/.test(e.key))return;const L=[...box.querySelectorAll('[data-d]')],i=L.findIndex(b=>b.dataset.d===get());
      const n=L[(i+(/Right|Down/.test(e.key)?1:L.length-1))%L.length];e.preventDefault();set(n.dataset.d);n.focus();});}
  root.dataset.design=get();sync();meta();
  /* 테마(밝기)가 바뀌어도 상태 표시줄 색을 맞춘다 */
  try{new MutationObserver(()=>meta()).observe(root,{attributes:true,attributeFilter:['data-theme','data-design']});}catch(e){}
})();
/* 위 띠 제목(#viewTitle)과 똑같은 말을 되풀이하는 화면 첫 큰 제목에 bc-dup 표시(가독성 기준 9: 같은 말 두 번 금지).
   눈으로는 숨기고 화면 읽기 프로그램에는 남긴다(final2.css .bc-dup). */
(function(){const app=document.getElementById('app'),vt=document.getElementById('viewTitle');if(!app||!vt)return;
  const norm=s=>String(s||'').replace(/\s+/g,'').trim();
  function mark(){const v=document.querySelector('#app .view.on');if(!v)return;
    v.querySelectorAll('.bc-dup').forEach(e=>e.classList.remove('bc-dup'));
    const top=document.getElementById('f3Top');if(!top||getComputedStyle(top).display==='none')return;
    const h=v.querySelector('h2');if(h&&norm(h.textContent)===norm(vt.textContent))h.classList.add('bc-dup');}
  try{new MutationObserver(()=>setTimeout(mark,0)).observe(app,{attributes:true,attributeFilter:['data-v']});}catch(e){}
  setTimeout(mark,0);})();
