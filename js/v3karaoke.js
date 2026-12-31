

(function(){
'use strict';
if(window.BCKaraoke)return;
var $=function(id){return document.getElementById(id);};
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
var TEAL='#09131F',INK='#191F28',STAFF='#3C3C3C',LEDGER='#3C3C3C';
var STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},DIA={C:0,D:1,E:2,F:3,G:4,A:5,B:6},LET='CDEFGAB';
var DYN={pppp:1,ppp:1,pp:1,p:1,mp:1,mf:1,f:1,ff:1,fff:1};
var PART_V={'소프라노':'soprano','메조소프라노':'mezzo','알토':'alto','테너':'tenor','바리톤':'baritone','베이스':'bass'}; 
var MALE={'테너':1,'바리톤':1,'베이스':1};
var LANG={de:'독일어',it:'이탈리아어',fr:'프랑스어',en:'영어',la:'라틴어',es:'스페인어',ru:'러시아어',ko:'한국어'};
var KO_N=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
var KO_F=['도','레♭','레','미♭','미','파','솔♭','솔','라♭','라','시♭','시']; 
function noteKo(m,f){m=Math.round(m);return (f<0?KO_F:KO_N)[((m%12)+12)%12]+(Math.floor(m/12)-1);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ctx(){return typeof window.ensureCtx==='function'?window.ensureCtx():null;}
function partNow(){return (typeof partVal!=='undefined'&&partVal)?partVal:LS.get('bc3_part','소프라노');}
function curView(){return typeof current!=='undefined'?current:'';}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+(s%60<10?'0':'')+(s%60);}
function bz(){if(typeof buzz==='function')try{buzz();}catch(e){}}



(function(){var st=document.createElement('style');st.id='kr-style';st.textContent=[
 
'.kr-pv{margin-top:24px;background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:12px 12px 10px;min-width:0}',
'.kr-pv[hidden]{display:none}',
'.kr-pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px}',
'.kr-pv-note{margin:6px 2px 0;font-size:13px;line-height:18px;color:#6B7280}',
 
'.kr-scr{position:fixed;inset:0;z-index:96;background:#FAFAF9;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;font-family:Pretendard Variable,-apple-system,sans-serif;color:#191F28}',
'.kr-scr[hidden]{display:none}',
'.kr-in{box-sizing:border-box;max-width:760px;margin:0 auto;min-height:100%;padding:calc(16px + env(safe-area-inset-top,0px)) 20px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column}',
'.kr-p{display:none;flex-direction:column;flex:1;min-height:0}',
'.kr-scr[data-mode="check"] .kr-check,.kr-scr[data-mode="sing"] .kr-sing,.kr-scr[data-mode="result"] .kr-res{display:flex}',
'.kr-back{align-self:flex-start;display:inline-flex;align-items:center;gap:2px;min-height:44px;border:0;background:none;padding:0 12px 0 0;font:inherit;font-size:15px;font-weight:600;color:#6B7280;cursor:pointer}',
'.kr-back svg{width:20px;height:20px}',
'.kr-h1{margin:4px 0 0;font-size:22px;line-height:30px;font-weight:700}',
'.kr-h2{margin:0;font-size:20px;line-height:28px;font-weight:700;min-width:0;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:keep-all}',
'.kr-sub{margin:2px 0 0;font-size:14px;line-height:20px;color:#6B7280;word-break:keep-all}',
'.kr-sm{margin:0;font-size:13px;line-height:18px;color:#6B7280}',
'.kr-card{background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:14px 12px 10px;min-width:0}',
'.kr-gcard{background:#F5F7F7;border-radius:14px;padding:14px 16px;min-width:0}',
'.kr-st{margin:0;font-size:18px;line-height:25px;font-weight:700;padding:0 4px}',
'.kr-check .kr-card{margin-top:16px}.kr-check .kr-card .kr-sm{padding:0 4px 6px}',
'.kr-info{margin-top:12px;font-size:14px;line-height:22px}.kr-info p{margin:0}.kr-info .kr-sm{font-size:14px}',
'.kr-ok{margin:20px 0 0;font-size:16px;line-height:23px;font-weight:700}',
'.kr-foot{margin-top:auto;padding-top:16px;display:flex;flex-direction:column;gap:8px}',
'.kr-foot{position:sticky;bottom:0;background:linear-gradient(rgba(250,250,249,0),#FAFAF9 14px);padding-bottom:2px;z-index:2}',
'.kr-bt{height:48px;border:0;border-radius:24px;background:#09131F;color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer;transition:transform .08s ease;width:100%}',
'.kr-bw{height:48px;border:1px solid #E5E7EB;border-radius:20px;background:#fff;color:#6B7280;font:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:transform .08s ease;width:100%}',
'.kr-bt:active,.kr-bw:active,.kr-chip:active,.kr-row:active{transform:scale(.97)}',
'.kr-bt:focus-visible,.kr-bw:focus-visible,.kr-chip:focus-visible,.kr-row:focus-visible,.kr-back:focus-visible{outline:2px solid #09131F;outline-offset:2px}',
 
'.kr-top{min-width:0}',
'.kr-prog{height:6px;border-radius:3px;background:#E5E7EB;overflow:hidden;margin-top:8px}.kr-prog i{display:block;height:100%;width:100%;background:#09131F;transform-origin:0 50%;transform:scaleX(0)}',
'.kr-scard{margin-top:14px;padding:10px 8px 6px}',
'.kr-shead{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 4px 2px;min-height:24px}',
'.kr-fn{flex:none;background:#09131F;color:#fff;font-size:12px;font-weight:700;line-height:16px;border-radius:12px;padding:4px 10px;white-space:nowrap}',
'.kr-fn[hidden]{display:none}',
'.kr-stage{position:relative;overflow:hidden}',
'.kr-scroll{position:absolute;left:0;top:0;right:0;transition:transform .3s cubic-bezier(.3,.7,.3,1);will-change:transform}',
'.kr-sys{display:block;overflow:visible}',
'.kr-sys .kr-h{fill:#191F28;stroke:#191F28;stroke-width:1}.kr-sys .kr-ho{fill:#fff}',
'.kr-sys .kr-cur .kr-h{fill:#09131F;stroke:#09131F}.kr-sys .kr-cur .kr-ho{fill:#09131F}',
'.kr-sys .kr-cur .kr-st{stroke:#09131F}',
'.kr-sys .kr-ly{font-size:14px;fill:#191F28;text-anchor:middle;font-family:inherit}',
'.kr-sys .kr-ly.kr-cur{fill:#09131F;font-weight:700}',
'.kr-sys .kr-mn{font-size:14px;fill:#6B7280;font-family:inherit}',
'.kr-sys .kr-vs{font-size:14px;fill:#09131F;font-weight:700;font-family:inherit}',
'.kr-sys .kr-ts{font-size:15px;font-weight:800;fill:#191F28;text-anchor:middle;font-family:inherit}',
'.kr-bar{position:absolute;left:0;top:0;width:2.5px;margin-left:-1.25px;background:#09131F;pointer-events:none}',
'.kr-bar::before{content:"";position:absolute;left:50%;top:-4px;width:9px;height:9px;margin-left:-4.5px;border-radius:50%;background:#09131F}',
'.kr-count{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.78);pointer-events:none}',
'.kr-count[hidden]{display:none}',
'.kr-exo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(255,255,255,.88);padding:0 24px;text-align:center;word-break:keep-all}',
'.kr-exo[hidden]{display:none}',
'.kr-exo b{font-size:16px;line-height:22px;font-weight:700;color:#09131F}',
'.kr-exo .kr-prog{width:100%;max-width:360px;margin-top:0}',
'.kr-count b{font-size:48px;line-height:56px;font-weight:800;color:#09131F}',
'.kr-count b.kr-pop{animation:kr-pop .15s ease-out}',
'@keyframes kr-pop{0%{transform:scale(1)}50%{transform:scale(1.18)}100%{transform:scale(1)}}',
'.kr-lyr{margin-top:12px;background:#F5F7F7;border-radius:14px;padding:12px 16px 14px;min-width:0}',
'.kr-lab{margin:0;font-size:12px;line-height:17px;color:#6B7280}',
'.kr-l1{margin:2px 0 0;font-size:calc(20px + var(--ts-d,0px));line-height:1.4;font-weight:700;min-height:1.4em;word-break:keep-all;overflow-wrap:anywhere}',
'.kr-l1.kr-in2{animation:kr-up .3s ease-out}',
'@keyframes kr-up{0%{transform:translateY(10px);opacity:.3}100%{transform:none;opacity:1}}',
'.kr-l2{margin:2px 0 0;font-size:calc(14px + var(--ts-d,0px));line-height:1.45;color:#6B7280;min-height:1.45em;word-break:keep-all;overflow-wrap:anywhere}',
'.kr-lab2{margin-top:8px}',
'.kr-sy{--p:0%;background:linear-gradient(90deg,#09131F 0,#09131F var(--p),#191F28 var(--p),#191F28 100%);-webkit-background-clip:text;background-clip:text;color:transparent}',
'.kr-gap{color:#6B7280;font-weight:600}',
'.kr-tip{margin-top:12px;background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:11px 16px;font-size:14px;line-height:20px;min-height:20px;transition:opacity .3s ease;word-break:keep-all}',
'.kr-tip b{color:#09131F;font-weight:700;margin-right:6px}',
'.kr-tip.kr-fade{opacity:.15}',
'.kr-bot{display:flex;flex-direction:column;flex:1}',
'.kr-ctl{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}',
'.kr-chip{height:32px;border:1px solid #E5E7EB;border-radius:16px;background:#fff;color:#191F28;font:inherit;font-size:13px;font-weight:700;cursor:pointer;padding:0 12px;white-space:nowrap;transition:transform .08s ease}',
'.kr-chip[aria-pressed="true"]{border:1.5px solid #09131F;color:#09131F}',
'.kr-chip[hidden]{display:none}',
'.kr-mode{margin-top:12px}.kr-mode+.kr-ctl{margin-top:6px}',
'.kr-legend{margin:12px 0 0;font-size:13px;line-height:19px;color:#4E5968}',
'.kr-legend i{display:inline-block;width:7px;height:7px;border-radius:50%;margin:0 3px 1px 0;vertical-align:middle}',
 
'.kr-chip{font-size:calc(13px + var(--ts-d,0px));height:calc(32px + var(--ts-d,0px))}',
'.kr-legend,.kr-safe{font-size:calc(13px + var(--ts-d,0px));line-height:calc(19px + var(--ts-d,0px))}',
'.kr-sys .kr-ly{font-size:calc(14px + var(--ts-d,0px))}',
'.kr-legend .g{background:var(--good,#16B364)}.kr-legend .w{background:var(--warn,#F5A400)}.kr-legend .n{background:#B0B8C1}',
'.kr-safe{margin:2px 0 0;font-size:calc(13px + var(--ts-d,0px));line-height:calc(19px + var(--ts-d,0px));color:#4E5968}',
'.kr-credit{margin:4px 0 0;font-size:13px;line-height:17px;color:#6B7280}.kr-credit[hidden]{display:none}',
 
'.kr-res .kr-gcard{margin-top:16px}',
'.kr-eval{margin:2px 0 0;font-size:18px;line-height:25px;font-weight:700;word-break:keep-all}',
'.kr-h3{margin:22px 0 8px;font-size:16px;line-height:22px;font-weight:700}',
'.kr-rows{display:flex;flex-direction:column;gap:8px}',
'.kr-row{display:flex;align-items:center;gap:10px;min-height:48px;box-sizing:border-box;width:100%;background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:8px 16px;font:inherit;font-size:15px;line-height:21px;color:#191F28;text-align:left;cursor:pointer;transition:transform .08s ease}',
'div.kr-row{cursor:default}',
'.kr-row .kr-dot{flex:none;width:12px;height:12px;border-radius:50%}',
'.kr-row .kr-t{flex:1;min-width:0;word-break:keep-all}.kr-row .kr-go{flex:none;color:#6B7280;font-size:18px}',
'.kr-dot.g{background:var(--good,#16B364)}.kr-dot.w{background:var(--warn,#F5A400)}.kr-dot.b{background:var(--bad,#E5484D)}',
'.kr-none{margin:0;font-size:15px;line-height:21px;color:#4E5968}',
'.kr-static{display:flex;flex-direction:column}',
 
'@media (min-width:700px) and (min-height:640px){.kr-in{max-width:900px;padding-left:32px;padding-right:32px}.kr-l1{font-size:calc(24px + var(--ts-d,0px))}}',
 
'@media (orientation:landscape) and (max-height:639px){',
' .kr-in{max-width:none;padding:calc(8px + env(safe-area-inset-top,0px)) max(20px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(20px,env(safe-area-inset-left,0px))}',
' .kr-sing .kr-h2{font-size:18px;line-height:24px}.kr-sing .kr-prog{margin-top:4px}',
' .kr-scard{margin-top:8px;padding:4px 8px 2px}.kr-shead{min-height:20px}',
' .kr-lyr{background:none;padding:6px 2px 0;margin-top:2px}.kr-lyr .kr-lab{display:none}',
' .kr-l1{font-size:calc(22px + var(--ts-d,0px));line-height:1.3}.kr-l2{margin-top:0}.kr-l2::before{content:"다음 줄: "}',
' .kr-tip{border:0;background:none;padding:2px 2px 0;margin-top:0;color:#09131F;font-weight:600}',
' .kr-bot{flex-direction:row;align-items:center;flex-wrap:wrap;gap:8px;flex:none;margin-top:6px}',
' .kr-ctl{margin-top:0;flex:0 1 auto;min-width:0}.kr-mode{margin-top:0}.kr-mode+.kr-ctl{margin-top:0}.kr-sing .kr-foot{margin-left:auto}',
' .kr-shead{display:none}.kr-scard{padding-top:6px}.kr-credit{display:none}.kr-legend,.kr-safe{display:block;margin:2px 0 0;font-size:calc(12px + var(--ts-d,0px) / 2);line-height:calc(16px + var(--ts-d,0px) / 2)}',
' .kr-chip{font-size:calc(13px + var(--ts-d,0px) / 2);height:calc(32px + var(--ts-d,0px) / 2)}',  
' .kr-sing .kr-foot{margin-top:0;padding-top:0;flex:none}.kr-sing .kr-bt{width:200px;height:40px;font-size:16px}',
' .kr-check .kr-foot,.kr-res .kr-foot{flex-direction:row-reverse}.kr-check .kr-foot>*,.kr-res .kr-foot>*{flex:1}',
'}',
'@media (prefers-reduced-motion:reduce){.kr-scroll,.kr-tip{transition:none}.kr-count b.kr-pop,.kr-l1.kr-in2{animation:none}}'
].join('\n');document.head.appendChild(st);})();


(function(){var st=document.createElement('style');st.id='kr-fix';st.textContent=[
'.kr-exbadge{display:flex;justify-content:space-between;align-items:center;gap:8px;box-sizing:border-box;margin:0 0 10px;padding:0 18px;height:52px;border-radius:26px;background:#09131F;color:#fff;font-size:14px;font-weight:700;line-height:20px;flex:none}',
'.kr-exbadge[hidden]{display:none}',
'.kr-scr[data-ex="1"]:not([data-exapp]) .kr-exbadge{background-image:linear-gradient(90deg,rgba(255,255,255,.2) 0,rgba(255,255,255,.2) var(--exp,0%),rgba(255,255,255,0) var(--exp,0%))}', 
 
'.kr-excard[hidden]{display:none}',
'.kr-exq{display:inline-block;padding:0 10px;border-radius:9999px;background:#09131F;color:#fff;font-size:12px;font-weight:700;line-height:22px}',
'.kr-exq.old{background:#F5A400;color:#191F28}',
'.kr-exn{margin:8px 0 0;font-size:16px;line-height:22px;font-weight:700;word-break:keep-all}',
'.kr-excard .kr-sm{padding:0;margin-top:2px;word-break:keep-all}',
'.kr-exrow{display:flex;align-items:center;gap:12px;margin-top:10px}',
'.kr-exbtn{flex:1;max-width:240px;height:48px;border:1.5px solid #09131F;border-radius:24px;background:#fff;color:#09131F;font:inherit;font-size:15px;font-weight:700;cursor:pointer;transition:transform .08s ease}',
'.kr-exbtn:active{transform:scale(.97)}.kr-exbtn:focus-visible{outline:2px solid #09131F;outline-offset:2px}',
'.kr-scr[data-exdone="1"] #krEnd{background:#fff;color:#6B7280;border:1px solid #E5E7EB}',
'.kr-scr[data-exdone="1"] .kr-legend,.kr-scr[data-exdone="1"] .kr-mode{display:none}',
'@media (min-width:700px){.kr-scr[data-exdone="1"] .kr-sing .kr-foot{flex-direction:row}.kr-scr[data-exdone="1"] .kr-sing .kr-foot>*{flex:1}}',  
'html:has(.kr-scr:not([hidden])) #sheetDim{z-index:97}html:has(.kr-scr:not([hidden])) #sheet{z-index:98}', 
'.kr-exbadge span{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}',
'.kr-scr[data-ex="1"]:not([data-exsync]) .kr-stage{opacity:.45;transition:opacity .2s ease}', 
'.kr-scr[data-ex="1"]:not([data-exsync]) .kr-bar{display:none}',
'.kr-scr[data-ex="1"] .kr-legend,.kr-scr[data-ex="1"] .kr-mode{display:none}', 
'@media (max-width:480px) and (max-height:860px){',
' .kr-in{padding-top:calc(10px + env(safe-area-inset-top,0px));padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))}',
' .kr-sing .kr-h2{font-size:18px;line-height:24px}',
' .kr-prog{margin-top:6px}',
' .kr-scard{margin-top:8px;padding:6px 8px 4px}',
' .kr-shead{min-height:20px}',
' .kr-lyr{margin-top:8px;padding:10px 16px 12px}',
' .kr-lab2{margin-top:4px}',
' .kr-tip{margin-top:8px;padding:9px 16px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
' .kr-mode{margin-top:8px}',
' .kr-ctl{margin-top:8px}',
' .kr-chip{height:calc(30px + var(--ts-d,0px))}',
' .kr-legend{margin-top:8px}',
' .kr-foot{padding-top:10px}',
' .kr-exbadge{margin-bottom:8px}',
'}',
 
'@media (orientation:landscape) and (max-height:639px){.kr-exbadge{height:32px;border-radius:16px;margin-bottom:4px;font-size:13px}.kr-scr[data-exdone="1"] .kr-sing .kr-foot{flex-direction:row}.kr-scr[data-exdone="1"] .kr-sing .kr-bt{width:180px}}',
 
'.kr-exq.app{background:#E5E7EB;color:#374151}',
'.kr-scr[data-exapp="1"] .kr-stage{opacity:1}',
'.kr-scr[data-exapp="1"] .kr-bar{display:block}'
].join('\n');document.head.appendChild(st);})();
 
(function(){var st=document.createElement('style');st.id='kr-m11';st.textContent=[
 
'.kr-info .kr-i3{margin:4px 0 0;font-size:14px;line-height:20px;font-weight:500;color:#6B7280}',
 
'.kr-dif{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.kr-dif[hidden]{display:none}',
'.kr-dif span{display:inline-flex;align-items:center;box-sizing:border-box;height:30px;padding:0 12px;border-radius:15px;border:1.5px solid #09131F;background:#fff;color:#09131F;font-size:13px;font-weight:700}',
'.kr-dif+.kr-info{margin-top:8px}',
 
'.kr-clefb{display:block;border:0;background:none;margin:-6px 0 -4px;padding:0 4px;min-height:44px;font:inherit;font-size:13px;font-weight:700;color:#09131F;cursor:pointer}.kr-clefb[hidden]{display:none}',
'.kr-shc{align-self:flex-start;margin-top:8px;height:32px;border:1.5px solid #09131F;border-radius:16px;background:#fff;color:#09131F;font:inherit;font-size:13px;font-weight:700;padding:0 14px;cursor:pointer;transition:transform .08s ease}.kr-shc[hidden]{display:none}.kr-shc:active,.kr-clefb:active{transform:scale(.97)}',
'.kr-check .kr-sub[hidden],.kr-check .kr-bw[hidden]{display:none}',
 
'button.kr-fn{border:0;font:inherit;font-size:13px;font-weight:700;line-height:16px;padding:8px 12px;min-height:0;border-radius:12px;background:#09131F;color:#fff;cursor:pointer;position:relative;transition:transform .08s ease}',
'button.kr-fn::before{content:"";position:absolute;left:0;right:0;top:-6px;bottom:-6px}button.kr-fn:active{transform:scale(.97)}button.kr-fn:focus-visible{outline:2px solid #09131F;outline-offset:2px}',
'button.kr-fn[hidden]{display:none}',
 
'.kr-lpg{margin:6px 0 0;font-size:13px;line-height:18px;color:#6B7280}.kr-lpg[hidden]{display:none}',
'.kr-sys .kr-lp{animation:kr-fd .15s ease}@keyframes kr-fd{from{opacity:0}to{opacity:1}}',
'.kr-sys .kr-mnh{fill:transparent;cursor:pointer}',
'.kr-sys .kr-mn.on{fill:#fff;font-size:14px;font-weight:700}.kr-sys .kr-mn.on2{fill:#09131F;font-size:14px;font-weight:700}',
 
'.kr-pron{margin:2px 0 0;font-size:13px;line-height:19px;font-weight:600;color:#4E5968;word-break:keep-all;overflow-wrap:anywhere}.kr-pron[hidden]{display:none}',
'.kr-pron.kr-pin{animation:kr-fd .15s ease}',
 
'.kr-tx{min-height:44px;border:0;background:none;color:#6B7280;font:inherit;font-size:15px;font-weight:600;cursor:pointer;width:100%;transition:transform .08s ease}.kr-tx[hidden]{display:none}.kr-tx:active{transform:scale(.97)}',
 
'.kr-exq.old{min-height:0;background:#F5F7F7;color:#4E5968;font-size:12px;font-weight:700;line-height:16px;padding:4px 10px;border-radius:9999px;cursor:pointer}',
'.kr-exq.old:focus-visible{outline:2px solid #09131F;outline-offset:2px}',
'.kr-exold{margin:6px 0 0;font-size:13px;line-height:18px;font-weight:600;color:#4E5968}.kr-exold[hidden]{display:none}',
 
'.kr-gate{width:100%}.kr-gate ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}',
'.kr-gate li{display:flex;align-items:center;gap:10px;font-size:15px;line-height:21px;color:#191F28;word-break:keep-all}',
'.kr-gate li b{flex:none;width:24px;height:24px;border-radius:50%;background:#F5F7F7;color:#09131F;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}',
'.sheet p.kr-gate-s{margin:14px 0 0;font-size:13px;line-height:18px;color:#4E5968}',
'.kr-gate-more{display:flex;gap:8px;margin-top:8px}',
'.kr-gate-b{flex:1;min-width:0;height:48px;border:0;border-radius:16px;background:#F5F7F7;color:#4E5968;font:inherit;font-size:16px;font-weight:700;cursor:pointer;transition:transform .08s ease}.kr-gate-b:active{transform:scale(.97)}',
 
'@media (min-width:700px){.kr-sing .kr-foot{flex-direction:row;align-items:center}.kr-sing .kr-foot>.kr-bt{flex:1}.kr-sing .kr-tx{width:auto;flex:none;padding:0 20px}}',
 
'@media (min-width:700px) and (min-height:1000px){',
' .kr-l1{font-size:calc(28px + var(--ts-d,0px));line-height:1.3}.kr-l2{font-size:calc(16px + var(--ts-d,0px))}.kr-pron{font-size:15px;line-height:21px}',
' .kr-chip{height:calc(40px + var(--ts-d,0px));font-size:calc(15px + var(--ts-d,0px));padding:0 16px;border-radius:20px}',
' .kr-bt{height:56px;font-size:18px;border-radius:28px}.kr-tx{font-size:16px}',
' .kr-lyr{margin-top:16px}.kr-tip{margin-top:16px;font-size:15px;line-height:22px}.kr-ctl{gap:10px;margin-top:16px}.kr-mode+.kr-ctl{margin-top:10px}.kr-foot{padding-top:20px}',
' .kr-legend,.kr-safe{font-size:calc(14px + var(--ts-d,0px));line-height:calc(20px + var(--ts-d,0px))}',
'}',
 
'@media (orientation:landscape) and (max-height:639px){',
' .kr-sing .kr-foot{position:static;background:none;flex-direction:row;align-items:center}',
' .kr-tip{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}',
' .kr-sing .kr-tx{width:auto;padding:0 10px;min-height:40px}',
' .kr-lpg{margin-top:2px}',
'}',
 
'@media (orientation:landscape) and (max-height:500px){.kr-sing .kr-tip{display:none}.kr-sing .kr-top .kr-sm{display:none}.kr-sing .kr-chip{height:36px;min-height:36px}.kr-sing .kr-bt{height:40px;min-height:40px}}'
].join('\n');document.head.appendChild(st);})();
 
(function(){var st=document.createElement('style');st.id='kr-view';st.textContent=[
'.kr-view+.kr-ctl{margin-top:6px}',
'.kr-scr[data-ex="1"] .kr-view,.kr-scr[data-exdone="1"] .kr-view{display:none}',
'.kr-legend .b{background:var(--bad,#E5484D)}',
'.kr-scr:not([data-view="color"]) .kr-lgc{display:none}.kr-scr[data-view="color"] .kr-legend:not(.kr-lgc){display:none}',
'.kr-scr[data-view="color"] .kr-tr{display:none}',
'.kr-qw{display:none}',
'.kr-scr[data-view="color"][data-q] .kr-qw{display:inline-block;margin-left:8px;padding:0 10px;border-radius:12px;font-size:calc(14px + var(--ts-d,0px));line-height:24px;font-weight:800;color:#fff;vertical-align:middle;background:#8B95A1}',
'.kr-scr[data-view="color"] .kr-lyr{transition:background-color .15s ease,box-shadow .15s ease}',
'.kr-scr[data-view="color"] .kr-scard{transition:box-shadow .15s ease}',
'.kr-scr[data-view="color"][data-q]::after{content:"";position:fixed;inset:0;border:6px solid #B0B8C1;pointer-events:none;z-index:5}',
'.kr-scr[data-view="color"][data-q] .kr-sing.kr-mic .kr-scard::after{display:none}',
 
'.kr-scr[data-view="color"][data-q="g"]::after{border-color:var(--good,#16B364)}',
'.kr-scr[data-view="color"][data-q="g"] .kr-lyr{background:var(--good-soft,#E6F7EE);box-shadow:inset 0 0 0 3px var(--good,#16B364)}',
'.kr-scr[data-view="color"][data-q="g"] .kr-scard{box-shadow:0 0 0 3px var(--good,#16B364)}',
'.kr-scr[data-view="color"][data-q="g"] .kr-qw{background:var(--good-dark,#0B7A43)}',
'.kr-scr[data-view="color"][data-q="g"] .kr-sys .kr-cur .kr-h{fill:var(--good,#16B364);stroke:var(--good,#16B364)}.kr-scr[data-view="color"][data-q="g"] .kr-sys .kr-cur .kr-ho{fill:var(--good,#16B364)}.kr-scr[data-view="color"][data-q="g"] .kr-sys .kr-cur .kr-st{stroke:var(--good,#16B364)}',
 
'.kr-scr[data-view="color"][data-q="w"]::after{border-color:var(--warn,#F5A400)}',
'.kr-scr[data-view="color"][data-q="w"] .kr-lyr{background:var(--warn-soft,#FEF3D8);box-shadow:inset 0 0 0 3px var(--warn,#F5A400)}',
'.kr-scr[data-view="color"][data-q="w"] .kr-scard{box-shadow:0 0 0 3px var(--warn,#F5A400)}',
'.kr-scr[data-view="color"][data-q="w"] .kr-qw{background:var(--warn-dark,#8F5E00)}',
'.kr-scr[data-view="color"][data-q="w"] .kr-sys .kr-cur .kr-h{fill:var(--warn,#F5A400);stroke:var(--warn,#F5A400)}.kr-scr[data-view="color"][data-q="w"] .kr-sys .kr-cur .kr-ho{fill:var(--warn,#F5A400)}.kr-scr[data-view="color"][data-q="w"] .kr-sys .kr-cur .kr-st{stroke:var(--warn,#F5A400)}',
 
'.kr-scr[data-view="color"][data-q="b"]::after{border-color:var(--bad,#E5484D)}',
'.kr-scr[data-view="color"][data-q="b"] .kr-lyr{background:var(--bad-soft,#FDEBEC);box-shadow:inset 0 0 0 3px var(--bad,#E5484D)}',
'.kr-scr[data-view="color"][data-q="b"] .kr-scard{box-shadow:0 0 0 3px var(--bad,#E5484D)}',
'.kr-scr[data-view="color"][data-q="b"] .kr-qw{background:var(--bad-dark,#B4232A)}',
'.kr-scr[data-view="color"][data-q="b"] .kr-sys .kr-cur .kr-h{fill:var(--bad,#E5484D);stroke:var(--bad,#E5484D)}.kr-scr[data-view="color"][data-q="b"] .kr-sys .kr-cur .kr-ho{fill:var(--bad,#E5484D)}.kr-scr[data-view="color"][data-q="b"] .kr-sys .kr-cur .kr-st{stroke:var(--bad,#E5484D)}',
 
'.kr-scr[data-view="color"][data-q="n"] .kr-lyr{background:#F2F4F6;box-shadow:inset 0 0 0 3px #B0B8C1}',
'.kr-scr[data-view="color"][data-q="n"] .kr-scard{box-shadow:0 0 0 3px #B0B8C1}',
 
'@media (orientation:landscape) and (max-height:639px){.kr-scr[data-view="color"] .kr-lyr{padding:6px 10px 4px;border-radius:12px}.kr-vx{display:none}.kr-sing .kr-chip{padding:0 9px}.kr-sing .kr-bot{column-gap:6px}}',
'@media (prefers-reduced-motion:reduce){.kr-scr[data-view="color"] .kr-lyr,.kr-scr[data-view="color"] .kr-scard{transition:none}}'
].join('\n');document.head.appendChild(st);})();
 
(function(){var st=document.createElement('style');st.id='kr-rr';st.textContent=[
 
'.kr-scr[data-ex="1"]:not([data-exapp]) #krFirst{display:none}',
'.kr-scr[data-ex="1"]:not([data-exapp]):not([data-exsync]) .kr-lyr .kr-lab,.kr-scr[data-ex="1"]:not([data-exapp]):not([data-exsync]) .kr-lyr .kr-gap{display:none}',
'.kr-scr[data-ex="1"]:not([data-exapp]):not([data-exsync]) .kr-lyr{opacity:.4;transition:opacity .2s ease}',
 
'.kr-exkey{margin:8px 0 0;font-size:calc(14px + var(--ts-d,0px));line-height:1.45;font-weight:700;color:#191F28;word-break:keep-all}.kr-exkey[hidden]{display:none}',
'.kr-exkey.far{color:#09131F}',
'.kr-excard .kr-dif{margin-top:8px}',
 
'.kr-lic{margin:6px 0 0;font-size:13px;line-height:18px;color:#6B7280}.kr-lic[hidden]{display:none}',
'.kr-lic summary{cursor:pointer;min-height:32px;display:inline-flex;align-items:center;font-weight:600;color:#4E5968;list-style:none}.kr-lic summary::-webkit-details-marker{display:none}',
'.kr-lic summary::after{content:"›";margin-left:4px;transform:rotate(90deg);display:inline-block}.kr-lic[open] summary::after{transform:rotate(-90deg)}',
'.kr-lic p{margin:2px 0 0;word-break:keep-all;overflow-wrap:anywhere}',
 
'@media (orientation:portrait) and (max-width:600px){.kr-res .kr-foot{display:grid;grid-template-columns:1fr 1fr;gap:8px}.kr-res .kr-foot>.kr-bt{grid-column:1/-1}.kr-res .kr-foot>[hidden]{display:none}.kr-res .kr-safe{margin-bottom:12px}}',
 
'@media (orientation:portrait) and (max-height:700px){.kr-sing .kr-foot{flex-direction:row;align-items:center}.kr-sing .kr-foot>.kr-bt{flex:1;min-width:0}.kr-sing .kr-foot>.kr-tx{flex:none;width:auto;padding:0 12px}.kr-sing .kr-foot>[hidden]{display:none}}',
 
'.kr-pron .kr-pc{font-size:.8em;font-weight:500;opacity:.85}',
 
'.kr-pron{font-size:calc(13px + var(--ts-d,0px));line-height:1.45}',
'.kr-lab{font-size:calc(12px + var(--ts-d,0px))}',
'.kr-tip{font-size:calc(14px + var(--ts-d,0px));line-height:1.45}',
'.kr-scr .kr-sm,.kr-lpg{font-size:calc(13px + var(--ts-d,0px));line-height:1.45}',
'button.kr-fn{font-size:calc(13px + var(--ts-d,0px))}',
'@media (orientation:landscape) and (max-height:639px){.kr-pron,.kr-scr .kr-sm,.kr-lpg,button.kr-fn{font-size:calc(13px + var(--ts-d,0px) / 2)}.kr-lab{font-size:calc(12px + var(--ts-d,0px) / 2)}.kr-tip{font-size:calc(14px + var(--ts-d,0px) / 2)}}',
'@media (min-width:700px) and (min-height:1000px){.kr-pron{font-size:calc(15px + var(--ts-d,0px))}.kr-tip{font-size:calc(15px + var(--ts-d,0px))}}'
].join('\n');document.head.appendChild(st);})();
 
(function(){var st=document.createElement('style');st.id='kr-m12';st.textContent=[
 
'@media (orientation:portrait) and (max-height:700px) and (max-width:600px){',
' .kr-sing .kr-tip{display:none}',
' .kr-sing .kr-chip{height:calc(30px + var(--ts-d,0px));min-height:calc(30px + var(--ts-d,0px));position:relative}',
' .kr-sing .kr-chip::before{content:"";position:absolute;left:0;right:0;top:-6px;bottom:-6px}',
' .kr-sing .kr-mode,.kr-sing .kr-ctl{row-gap:6px}',
' .kr-scr.kr-tight .kr-sing .kr-foot{position:static;background:none}',
' .kr-scr.kr-lean .kr-sing .kr-lyr .kr-lab{display:none}.kr-scr.kr-lean .kr-sing .kr-l2::before{content:"다음 줄: "}.kr-scr.kr-lean .kr-sing .kr-l1{margin-top:0}',
' .kr-sing details.kr-credit summary{min-height:22px}.kr-sing .kr-foot{padding-top:8px}.kr-sing .kr-lab2{margin-top:2px}', 
'}',
 
'.kr-sing .kr-top{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:6px}.kr-sing .kr-top>*{flex:0 0 100%}',
'.kr-sing .kr-top>.kr-orig{flex:0 1 auto;max-width:62%}.kr-sing .kr-top>.kr-orig::after{content:" ·";color:#6B7280}.kr-sing .kr-top>#krTime{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
 '@media (max-width:389px) and (orientation:portrait){.kr-sing .kr-top>.kr-orig{flex:1 1 0;max-width:max-content}.kr-sing .kr-top>#krTime{flex:0 0 auto;max-width:100%}}',
 
'.kr-orig{margin:0;font-size:13px;line-height:18px;color:#4E5968;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.kr-orig[hidden]{display:none}',
'.kr-crtop{display:none}',
'@media (orientation:landscape) and (max-height:639px){.kr-sing .kr-top{column-gap:8px}.kr-sing .kr-top>.kr-h2{flex:0 1 auto;max-width:50%;-webkit-line-clamp:1}.kr-sing .kr-top>.kr-orig{flex:1 1 0;max-width:none}.kr-sing .kr-top>.kr-orig::after{content:none}',
' .kr-sing .kr-top>.kr-crtop{display:block;flex:0 1 auto;max-width:45%;margin:0 0 0 auto;font-size:13px;line-height:18px;color:#6B7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kr-sing .kr-top>.kr-crtop[hidden]{display:none}}',
 
'.kr-lic.kr-lic12 summary{display:flex;align-items:center;min-height:28px;font-size:13px;line-height:18px;font-weight:400;color:#6B7280;word-break:keep-all;overflow-wrap:anywhere}',
'.kr-lic.kr-lic12 summary::after{color:#6B7280;flex:none}',
'.kr-lic.kr-lic12 p{color:#6B7280}.kr-lic.kr-lic12 a{color:#09131F;font-weight:600;text-decoration:underline}',
'.kr-sing .kr-lic.kr-lic12{margin-top:2px}',
 
'.kr-lpg .kr-lpg1{display:block;font-size:inherit;line-height:18px;color:#191F28;font-weight:700}',
'.kr-lpg .kr-lpg2{display:block;font-size:.923em;line-height:17px;color:#6B7280;font-weight:400}',
 
'.kr-pron .kr-pc{font-size:max(11px,.8em);font-weight:500;color:#4E5968;opacity:1}'
 
].join('\n');document.head.appendChild(st);})();



function tx(el,sel){var e=el.querySelector(sel);return e?e.textContent.trim():'';}
function parse(xmlText,name){
  var x=new DOMParser().parseFromString(xmlText,'application/xml');
  if(x.querySelector('parsererror'))throw new Error('악보 파일(MusicXML)을 읽지 못했어요');
  var title=((x.querySelector('work-title')||x.querySelector('movement-title')||{}).textContent||String(name||'').replace(/\.[^.]+$/,'')).trim();
  var comp=((x.querySelector('creator[type="composer"]')||{}).textContent||'').trim(),lang='';
  var lt=x.querySelector('lyric text[xml\\:lang]')||x.querySelector('lyric[xml\\:lang]');
  if(!lt){var all=x.getElementsByTagName('text');for(var q=0;q<all.length&&q<40;q++){var lv=all[q].getAttribute('xml:lang')||(all[q].parentNode&&all[q].parentNode.getAttribute&&all[q].parentNode.getAttribute('xml:lang'));if(lv){lang=lv;break;}}}
  else lang=lt.getAttribute('xml:lang')||'';
  var names={};x.querySelectorAll('score-part').forEach(function(sp){names[sp.getAttribute('id')]=((sp.querySelector('part-name')||{}).textContent||'').trim();});
  var bpm=null,meas=[],tracks={},order=[],dyns=[],marks={};
  function tmAdd(mi,pos,v,rit){var k=mi+'|'+Math.round(pos*1000);if(v>0&&!marks[k])marks[k]={mi:mi,pos:pos,bpm:v,rit:!!rit};} 
  x.querySelectorAll('part').forEach(function(part,pi){
    var pid=part.getAttribute('id'),pname=names[pid]||'',div=1,tr=0,fifths=0,tb=4,tt=4,clefs={},mi=-1;
    part.querySelectorAll(':scope > measure').forEach(function(me){mi++;
      var info=meas[mi];if(!info)info=meas[mi]={len:0,num:me.getAttribute('number')||String(mi+1),fwd:false,bwd:false,times:2,endNums:null,endStop:false,ending:null,time:null};
      var pos=0,maxPos=0,lastStart={},snap=null,mem={};
      function snapshot(){if(!snap)snap={clefs:JSON.parse(JSON.stringify(clefs)),fifths:fifths};}
      Array.prototype.forEach.call(me.children,function(el){var tg=el.tagName;
        if(tg==='attributes'){var dv=el.querySelector('divisions');if(dv)div=+dv.textContent||1;
          var fi=el.querySelector('key > fifths');if(fi)fifths=parseInt(fi.textContent,10)||0;
          var bt=el.querySelector('time > beats'),bty=el.querySelector('time > beat-type');if(bt){tb=parseInt(bt.textContent,10)||4;tt=bty?(parseInt(bty.textContent,10)||4):4;}
          el.querySelectorAll('clef').forEach(function(c){var n=c.getAttribute('number')||'1';clefs[n]={sign:tx(c,'sign')||'G',oct:parseInt(tx(c,'clef-octave-change'),10)||0};});
          var tp=el.querySelector('transpose chromatic');if(tp)tr=+tp.textContent||0;}
        else if(tg==='direction'){var snd=el.querySelector('sound[tempo]');if(snd&&!bpm)bpm=+snd.getAttribute('tempo');if(snd)tmAdd(mi,pos,+snd.getAttribute('tempo'),/(^|\s)(rit|riten|ritard|rall|rallent)[a-z]*\b/i.test(tx(el,'words')||''));
          var dy=el.querySelector('dynamics > *');if(dy&&DYN[dy.tagName])dyns.push({mi:mi,k:dy.tagName});
          var w=el.querySelector('wedge');if(w&&(w.getAttribute('type')==='crescendo'||w.getAttribute('type')==='diminuendo'))dyns.push({mi:mi,k:w.getAttribute('type')==='crescendo'?'cresc':'dim'});}
        else if(tg==='sound'&&el.getAttribute('tempo')){if(!bpm)bpm=+el.getAttribute('tempo');tmAdd(mi,pos,+el.getAttribute('tempo'));}
        else if(tg==='backup'){pos-=(+tx(el,'duration')||0)/div;if(pos<0)pos=0;}
        else if(tg==='forward'){pos+=(+tx(el,'duration')||0)/div;maxPos=Math.max(maxPos,pos);}
        else if(tg==='barline'&&pi===0){var rp=el.querySelector('repeat');if(rp){if(rp.getAttribute('direction')==='forward')info.fwd=true;else{info.bwd=true;info.times=parseInt(rp.getAttribute('times'),10)||2;}}
          var en=el.querySelector('ending');if(en){var ty=en.getAttribute('type');if(ty==='start')info.endNums=String(en.getAttribute('number')||'1').split(/[,\s]+/).filter(Boolean).map(function(v){return parseInt(v,10);});else info.endStop=true;}}
        else if(tg==='note'){if(el.querySelector('grace'))return;snapshot();
          var d=(+tx(el,'duration')||0)/div,chord=!!el.querySelector('chord'),vo=tx(el,'voice')||'1',sf=tx(el,'staff')||'1',vk=vo+'|'+sf;
          var key=pid+'#'+vk,T=tracks[key];
          if(!T){T=tracks[key]={key:key,pid:pid,name:pname,staff:sf,byM:{},clefM:{},keyM:{},sum:0,n:0,lyrN:{},piano:/piano|pianoforte|klavier|organ|keyboard|harpsichord|cembalo|clavecin|하프시코드|피아노|반주/i.test(pname) };order.push(key);}
          var arr=T.byM[mi]||(T.byM[mi]=[]);T.clefM[mi]=T.clefM[mi]||(snap.clefs[sf]||null);if(T.keyM[mi]==null)T.keyM[mi]=snap.fifths;
          var st=chord?(lastStart[vk]!=null?lastStart[vk]:pos):pos;
          var rest=!!el.querySelector('rest'),ev;
          if(chord&&arr.length&&Math.abs(arr[arr.length-1].pos-st)<1e-6&&!arr[arr.length-1].rest)ev=arr[arr.length-1];
          else{ev={pos:st,d:d,type:tx(el,'type'),dots:el.querySelectorAll('dot').length,rest:rest,mrest:rest&&(el.querySelector('rest').getAttribute('measure')==='yes'||!tx(el,'type')),heads:[],beam:'',beam2:'',lyr:{}};arr.push(ev);
            if(el.querySelector('cue')||el.querySelector('type[size="cue"]'))ev.cue=true;var bm=el.querySelector('beam[number="1"]')||el.querySelector('beam');if(bm)ev.beam=bm.textContent.trim();var b2=el.querySelector('beam[number="2"]');if(b2)ev.beam2=b2.textContent.trim();
            el.querySelectorAll('lyric').forEach(function(ly){var n=ly.getAttribute('number')||'1',t=Array.prototype.map.call(ly.querySelectorAll('text'),function(e){return e.textContent;}).join('');
              var ex=ly.querySelector('extend');if(!t&&!ex)return;ev.lyr[n]={t:t,syl:tx(ly,'syllabic')||'single',ext:!!(ex&&ex.getAttribute('type')!=='stop')};if(t)T.lyrN[n]=1;});}
          if(!rest){var pt=el.querySelector('pitch');if(pt){var step=tx(pt,'step'),oct=+tx(pt,'octave'),alt=+(tx(pt,'alter')||0),m=(oct+1)*12+STEP[step]+alt+tr;
            var ac=tx(el,'accidental');
            var tS=!!(el.querySelector('tie[type="start"]')||el.querySelector('tied[type="start"]')),tE=!!(el.querySelector('tie[type="stop"]')||el.querySelector('tied[type="stop"]'));
            var mk=step+oct,ka=keyAlter(snap.fifths,step),prev=mem[mk]!=null?mem[mk]:ka;
            if(!ac&&alt!==prev&&!tE)ac=accName(alt);
            mem[mk]=alt;ev.heads.push({step:step,oct:oct,alt:alt,m:m,acc:ac,tS:tS,tE:tE});T.sum+=m;T.n++;}}
          if(!chord){lastStart[vk]=pos;pos+=d;maxPos=Math.max(maxPos,pos);}}});
      snapshot();if(info.time==null&&pi===0)info.time=[tb,tt];
      info.len=Math.max(info.len,maxPos);});});
  if(!meas.length)throw new Error('악보에 마디가 없어요');
  meas.forEach(function(m,i){if(!m.time)m.time=i?meas[i-1].time:[4,4];if(!(m.len>0))m.len=m.time[0]*4/m.time[1];});
  var open=null;meas.forEach(function(m){if(m.endNums)open=m.endNums;if(open)m.ending=open;if(m.endStop)open=null;});
  var list=order.map(function(k){return tracks[k];}).filter(function(T){return T.n>0;});
  if(!list.length)throw new Error('악보에 음표가 없어요');
  if(list.some(function(T){return !T.piano&&!/ossia/i.test(T.name);}))list=list.filter(function(T){return !/ossia/i.test(T.name);}); 
  list=joinSplitVoices(list); 
  list=dropDivisi(list);
  list.forEach(function(T){T.avg=T.sum/T.n;T.verses=Object.keys(T.lyrN).sort(function(a,b){return (parseInt(a,10)||0)-(parseInt(b,10)||0)||(a<b?-1:1);});T.lyr=T.verses.length>0;});
   
  var mxN=list.reduce(function(a,t){return t.piano?a:Math.max(a,t.n);},0);
  var vocal=list.filter(function(t){return !t.piano&&(t.n>=mxN*0.3||!list.some(function(o){return o!==t&&o.pid===t.pid&&!o.piano&&o.n>=mxN*0.3;}));}).sort(function(a,b){return b.avg-a.avg;}),parts={}; 
  if(vocal.length>=4){parts['소프라노']=vocal[0];parts['알토']=vocal[1];parts['테너']=vocal[2];parts['베이스']=vocal[3];parts['바리톤']=vocal[3];}
  else vocal.forEach(function(t){var lab=t.avg>=64?(parts['소프라노']?'알토':'소프라노'):t.avg>=57?(parts['알토']?'테너':'알토'):t.avg>=50?(parts['테너']?'바리톤':'테너'):'베이스';if(!parts[lab])parts[lab]=t;});
  if(vocal.length===1){['소프라노','알토','테너','바리톤','베이스'].forEach(function(p){parts[p]=vocal[0];});}
  var M={title:title,composer:comp,lang:String(lang||'').slice(0,2).toLowerCase(),id:String(name||title).replace(/^.*[\/\\]/,'').replace(/\.[^.]+$/,''),bpm:bpm||80,meas:meas,tracks:list,parts:parts,dyns:dyns,hasPiano:list.some(function(t){return t.piano;})};
  M.seq=unfold(meas);var b=0;M.seq.forEach(function(s){s.b0=b;s.len=meas[s.mi].len;b+=s.len;});M.total=b;
  M.tmap=tempoMap(M.seq,Object.keys(marks).map(function(k){return marks[k];}),M.bpm);
  return M;}
 
function joinSplitVoices(list){var top={};list.forEach(function(T){var g=T.pid+'|'+T.staff;if(!top[g]||T.n>top[g].n)top[g]=T;});
  return list.filter(function(T){var P=top[T.pid+'|'+T.staff];if(T===P||P.piano)return true;if(realSecond(T,P)){if(T.n<P.n*0.3)T.div={P:P,own:T.byM};T.byM=Object.assign({},T.byM);fillUnison(T,P);return true;}if(T.n>=P.n*0.3)return true;
    mergeVoice(T,P);return false;});}
function mergeVoice(T,P){
    Object.keys(T.byM).forEach(function(mi){var base=P.byM[mi]||[];
      var hit=function(x,y){return x.pos<y.pos+y.d-1e-6&&y.pos<x.pos+x.d-1e-6;};
      var add=T.byM[mi].filter(function(e){return !e.rest&&e.heads.length&&!base.some(function(b){return !b.rest&&b.heads.length&&hit(b,e);});});
      if(!add.length)return;
      P.byM[mi]=base.filter(function(b){return !(b.rest&&add.some(function(e){return hit(b,e);}));}).concat(add).sort(function(a,b){return a.pos-b.pos;});
      if(!P.clefM[mi])P.clefM[mi]=T.clefM[mi];if(P.keyM[mi]==null)P.keyM[mi]=T.keyM[mi];
      add.forEach(function(e){e.heads.forEach(function(h){P.sum+=h.m;P.n++;});for(var v in e.lyr)if(e.lyr[v].t)P.lyrN[v]=1;});});}
 
function evHit(x,y){return x.pos<y.pos+y.d-1e-6&&y.pos<x.pos+x.d-1e-6;}
function realSecond(T,P){var n=0,ov=0,ms=0;Object.keys(T.byM).forEach(function(mi){var base=P.byM[mi]||[],o=0;
    T.byM[mi].forEach(function(e){if(e.rest||e.cue||!e.heads.length)return; n++;if(base.some(function(b){return !b.rest&&b.heads.length&&evHit(b,e)&&b.heads[0].m!==e.heads[0].m;}))o++;});ov+=o;if(o)ms++;});
  return ov>=8&&ms>=4&&ov>=n*0.5;}


function dropDivisi(list){var main=list.filter(function(T){return !T.piano&&!T.div;}).map(function(T){return T.sum/T.n;}).sort(function(a,b){return b-a;});
  if(!(main.length>=4||(main.length===3&&main[1]>=60)))return list;
  return list.filter(function(T){if(!T.div)return true;T.byM=T.div.own;mergeVoice(T,T.div.P);return false;});}
 
function fillUnison(T,P){Object.keys(P.byM).forEach(function(mi){var own=T.byM[mi]||[],part=own.length>0;
     
    if(part&&!own.some(function(e){return Object.keys(e.lyr).length;}))own=T.byM[mi]=own.map(function(e){var b=!e.rest&&P.byM[mi].filter(function(x){return !x.rest&&Math.abs(x.pos-e.pos)<1e-6;})[0];if(!b||!Object.keys(b.lyr).length)return e;var c={},q;for(q in e)c[q]=e[q];c.lyr=b.lyr;for(var v in b.lyr)if(b.lyr[v].t)T.lyrN[v]=1;return c;});
    var add=P.byM[mi].filter(function(b){return !own.some(function(e){return evHit(b,e);});}).map(function(b){var c={},q;for(q in b)c[q]=b[q];if(part){c.beam='';c.beam2='';}return c;});
    if(!add.length)return;T.byM[mi]=own.concat(add).sort(function(a,b){return a.pos-b.pos;});
    if(!T.clefM[mi])T.clefM[mi]=P.clefM[mi];if(T.keyM[mi]==null)T.keyM[mi]=P.keyM[mi];
    add.forEach(function(e){e.heads.forEach(function(h){T.sum+=h.m;T.n++;});for(var v in e.lyr)if(e.lyr[v].t)T.lyrN[v]=1;});});}
function accName(a){return a===0?'natural':a===1?'sharp':a===-1?'flat':a===2?'double-sharp':a===-2?'flat-flat':'';}
function keyAlter(fifths,step){var sh='FCGDAEB',fl='BEADGCF';if(fifths>0)return sh.indexOf(step)>=0&&sh.indexOf(step)<fifths?1:0;if(fifths<0)return fl.indexOf(step)>=0&&fl.indexOf(step)< -fifths?-1:0;return 0;}

 
 
function tempoMap(seq,marks,bpm){if(!marks.length)return null;marks.sort(function(a,b){return a.mi-b.mi||a.pos-b.pos;});while(marks.length&&marks[marks.length-1].rit)marks.pop(); if(!marks.length)return null;var out=[{b:0,bpm:bpm}];
  function add(b,v){var l=out[out.length-1];if(Math.abs(l.b-b)<1e-6){l.bpm=v;if(out.length>1&&out[out.length-2].bpm===v)out.pop();}else if(l.bpm!==v)out.push({b:b,bpm:v});}
  seq.forEach(function(s){var enter=bpm,i;for(i=0;i<marks.length&&marks[i].mi<s.mi;i++)enter=marks[i].bpm;add(s.b0,enter);for(;i<marks.length&&marks[i].mi===s.mi;i++)add(s.b0+marks[i].pos,marks[i].bpm);});
  return out.length>1?out:null;}
function unfold(meas){var out=[],i=0,start=0,pass=1,keep=0,done={},jumped=false,guard=0;
   
  function again(k){for(;k<meas.length;k++){if(meas[k].fwd)return false;if(meas[k].bwd)return true;}return false;}
  while(i<meas.length&&guard++<5000){var m=meas[i];
    if(m.fwd&&!jumped){start=i;pass=1;keep=0;}
    if(!jumped&&!m.fwd&&!m.ending&&i&&meas[i-1].ending){start=i;keep=again(i)?0:pass;pass=1;} 
    jumped=false;
    if(m.ending&&m.ending.indexOf(pass)<0){i++;continue;}
    out.push({mi:i,pass:keep||pass});
    if(m.bwd){var c=m.ending?pass:done[i]||1,lim=m.times;
       
      if(m.ending){lim=1;for(var q=i;q<meas.length&&meas[q].ending;q++)lim=Math.max(lim,Math.max.apply(null,meas[q].ending));if(pass===1)lim=Math.max(lim,2);}
      if(c<lim){done[i]=c+1;pass=c+1;i=start;jumped=true;continue;}
      done[i]=0;start=i+1;if(!m.ending){keep=again(i+1)?0:pass;pass=1;}}
    i++;}
  return out;}



function letI(f){return ((4*f)%7+7)%7;}
function newKey(f,n){var g=((f+7*n)%12+12)%12;if(g>6)g-=12;return g;}
function xform(T,n,oct8){if(!n&&!oct8)return T;var ov=oct8==='up'?1:oct8?-1:0,C={},k; for(k in T)C[k]=T[k];C.byM={};C.keyM={};C.clefM={};
  for(k in T.keyM)C.keyM[k]=n?newKey(T.keyM[k],n):T.keyM[k];
  for(k in T.clefM)C.clefM[k]=oct8?{sign:'G',oct:oct8==='up'?0:-1}:T.clefM[k];
  Object.keys(T.byM).forEach(function(mi){var f=keyNear(T,+mi),f2=n?newKey(f,n):f,dd=0,mem={};
    if(n){var dl=letI(f2)-letI(f),want=n*7/12,best=dl,bd=99;for(var j=-2;j<=2;j++){var c=dl+7*j;if(Math.abs(c-want)<bd){bd=Math.abs(c-want);best=c;}}dd=best;}
    C.byM[mi]=T.byM[mi].map(function(e){var e2={},q;for(q in e)e2[q]=e[q];
      e2.heads=e.heads.map(function(h){var dia=h.oct*7+DIA[h.step]+dd+7*ov,oc=Math.floor(dia/7),st=LET.charAt(((dia%7)+7)%7),m2=h.m+n+12*ov,alt=m2-((oc+1)*12+STEP[st]),ac=h.acc;
        if(n){var mk=st+oc,ka=keyAlter(f2,st),pv=mem[mk]!=null?mem[mk]:ka;ac=(alt!==pv&&!h.tE)?accName(alt):'';mem[mk]=alt;}
        return{step:st,oct:oc,alt:alt,m:m2,acc:ac,tS:h.tS,tE:h.tE};});return e2;});});
  C.avg=T.avg+n+12*ov;return C;}



function verseFor(T,s){if(!T.verses.length)return null;var vk=T.verses[s.pass-1],evs=T.byM[s.mi]||[];
  if(vk!=null){if(evs.some(function(e){return e.lyr[vk]&&e.lyr[vk].t;}))return vk;}
   
  if(!evs.some(function(e){for(var q in e.lyr)if(e.lyr[q]&&e.lyr[q].t)return true;return false;}))return null;
  return T.verses[0];}
 
function prevVerse(K,si){for(var i=si-1;i>=0;i--)if(K.vks[i])return K.vks[i];return null;}
 
function flat(M,T){var out=[];
  M.seq.forEach(function(s,si){(T.byM[s.mi]||[]).forEach(function(e){if(e.rest||!e.heads.length)return;var b=s.b0+e.pos;
    e.heads.forEach(function(h){if(h.tE){for(var j=out.length-1;j>=0&&j>=out.length-8;j--){var p=out[j];if(p.m===h.m&&Math.abs(p.b+p.d-b)<0.02){p.d+=e.d;return;}}}
      out.push({b:b,d:e.d,m:h.m,si:si});});});});
  out.sort(function(a,b){return a.b-b.b;});return out;}
function buildMine(M,T){var notes=[],syls=[],emap=[],cur=null,vks=[];
  M.seq.forEach(function(s,si){var vk=verseFor(T,s),evs=T.byM[s.mi]||[];vks[si]=vk;emap[si]=[];
    evs.forEach(function(e,ei){var b=s.b0+e.pos;
      if(e.rest||!e.heads.length){emap[si][ei]=-1;if(cur&&b>=cur.b1-0.01)cur=null;return;}
      var h=e.heads.reduce(function(a,x){return x.m>a.m?x:a;},e.heads[0]),k;
      if(h.tE&&notes.length&&notes[notes.length-1].m===h.m&&Math.abs(notes[notes.length-1].b+notes[notes.length-1].d-b)<0.02){k=notes.length-1;notes[k].d+=e.d;if(cur&&cur.lastK===k)cur.b1=notes[k].b+notes[k].d;}
      else{k=notes.length;var ly=vk&&e.lyr[vk];notes.push({b:b,d:e.d,m:h.m,si:si});
        if(ly&&ly.t){cur={t:ly.t,syl:ly.syl,b0:b,b1:b+e.d,k0:k,lastK:k,lastB:b,si:si};syls.push(cur);notes[k].sy=syls.length-1;}
        else if(cur&&Math.abs(b-cur.b1)<0.02){cur.b1=b+e.d;cur.lastK=k;cur.lastB=b;notes[k].sy=syls.length-1;}
        else cur=null;}
      emap[si][ei]=k;});});
  return{notes:notes,syls:syls,emap:emap,vks:vks};}



var G={s:8,top:26,bot:22,lyr:22};
var TSD=0; 
function tsdNow(){var v=0;try{v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ts-d'))||0;}catch(e){}return Math.max(0,Math.min(8,v));} 
function tsdSync(d){try{var v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ts-d'))||0;if(d){if(v<0)d.style.setProperty('--ts-d','0px');else d.style.removeProperty('--ts-d');}}catch(e){}}
function geo(compact){if(compact){G.top=18;G.bot=12;G.lyr=18;}else{G.top=26;G.bot=22;G.lyr=22;}TSD=tsdNow();G.lyr+=TSD;}
function sysH(){return G.top+G.s*4+G.bot+G.lyr;}
function yOf(p){return G.top+(8-p)*G.s/2;}


function fitExt(M,T){if(!M||!T)return;var up=0,dn=0,seen={},STEM=21;M.seq.forEach(function(sq){var mi=sq.mi;if(seen[mi])return;seen[mi]=1;var ck=clefKind(T.clefM[mi]||firstClef(T,mi),T);
  (T.byM[mi]||[]).forEach(function(e){if(e.rest||!e.heads.length)return;var ps=e.heads.map(function(h){return posOf(h,ck);}),top=Math.max.apply(null,ps),bot=Math.min.apply(null,ps),stemUp=(top+bot)/2<4,stemless=e.type==='whole'||e.type==='breve',bm=e.beam?4:0;
    var rTop=(8-top)*G.s/2,rBot=(8-bot)*G.s/2; 
    up=Math.max(up,4-rTop+(e.heads.some(function(h){return h.acc;})?6:0));dn=Math.max(dn,rBot+4-G.s*4);
    if(!stemless){if(stemUp)up=Math.max(up,STEM-rTop+bm);else dn=Math.max(dn,rBot+STEM+bm-G.s*4);}});});
  G.bot=Math.max(G.bot,Math.min(48,Math.ceil(dn)+5));G.top=Math.max(G.top,22,Math.min(58,Math.ceil(up)+20));}
 
function lowF(){var p=partNow();return (p==='바리톤'||p==='베이스')&&!LS.get('bc3_kr_clefG',false);}
function clefKind(c,T){var k=clefKind0(c,T);return k==='G8'&&lowF()?'F':k;}
function clefKind0(c,T){if(!c)return T.avg>=57?'G':'F';if(c.sign==='F')return 'F';if(c.sign==='G')return (c.oct===-1||(T.avg<55&&!c.oct))?'G8':'G'; return T.avg>=57?'G':'F';}
function refDia(k){return k==='F'?18:k==='G8'?23:30;}
function posOf(h,ck){return h.oct*7+DIA[h.step]-refDia(ck);}
var SEMI_DIA=[0,0.5,1,1.5,2,3,3.5,4,4.5,5,5.5,6];
function posOfMidi(m,ck){var o=Math.floor(m/12)-1,r=m-(o+1)*12,i=Math.floor(r),f=r-i,d0=SEMI_DIA[i],d1=i<11?SEMI_DIA[i+1]:7;return o*7+d0+(d1-d0)*f-refDia(ck);}
function f1(v){return Math.round(v*10)/10;}
function clefSvg(k,x){var y=G.top,s=G.s,o=[],C=TEAL;
  if(k==='F'){o.push('<path d="M'+(x+5)+' '+(y+s)+' C'+(x+5)+' '+(y+s*0.1)+' '+(x+17)+' '+(y-s*0.3)+' '+(x+19)+' '+(y+s*1.1)+' C'+(x+21)+' '+(y+s*2.4)+' '+(x+12)+' '+(y+s*3.4)+' '+(x+3)+' '+(y+s*3.8)+'" fill="none" stroke="'+C+'" stroke-width="2.2" stroke-linecap="round"/>');
    o.push('<circle cx="'+(x+5.5)+'" cy="'+(y+s)+'" r="2.8" fill="'+C+'"/><circle cx="'+(x+23)+'" cy="'+(y+s*0.5)+'" r="1.5" fill="'+C+'"/><circle cx="'+(x+23)+'" cy="'+(y+s*1.5)+'" r="1.5" fill="'+C+'"/>');}
  else{var c=y+s*3;
    o.push('<path d="M'+(x+12)+' '+(c+2)+' C'+(x+7)+' '+(c+2)+' '+(x+7)+' '+(c-5)+' '+(x+12)+' '+(c-6)+' C'+(x+18)+' '+(c-7)+' '+(x+21)+' '+(c)+' '+(x+17)+' '+(c+5)+' C'+(x+13)+' '+(c+9)+' '+(x+4)+' '+(c+8)+' '+(x+3)+' '+(c+1)+' C'+(x+2)+' '+(c-8)+' '+(x+11)+' '+(c-13)+' '+(x+15)+' '+(c-19)+' C'+(x+18)+' '+(c-24)+' '+(x+18)+' '+(c-31)+' '+(x+14.5)+' '+(c-32)+' C'+(x+11)+' '+(c-33)+' '+(x+9.5)+' '+(c-26)+' '+(x+10.5)+' '+(c-19)+' L'+(x+14)+' '+(c+14)+' C'+(x+14.5)+' '+(c+18)+' '+(x+10)+' '+(c+20)+' '+(x+7.5)+' '+(c+17)+'" fill="none" stroke="'+C+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>');
    o.push('<circle cx="'+(x+8.5)+'" cy="'+(c+16.5)+'" r="2.3" fill="'+C+'"/>');
    if(k==='G8')o.push('<text x="'+(x+14)+'" y="'+(c+27)+'" font-size="9" font-weight="700" fill="'+C+'" text-anchor="middle">8</text>');}
  return o.join('');}
function accSvg(a,x,y){var o='';
  if(a==='sharp')o='<path d="M'+(x-1.6)+' '+(y-7)+'V'+(y+7.5)+'M'+(x+1.6)+' '+(y-7.5)+'V'+(y+7)+'" stroke="'+INK+'" stroke-width="1"/><path d="M'+(x-3.6)+' '+(y-1.6)+'L'+(x+3.6)+' '+(y-3.2)+'M'+(x-3.6)+' '+(y+3.2)+'L'+(x+3.6)+' '+(y+1.6)+'" stroke="'+INK+'" stroke-width="2"/>';
  else if(a==='flat'||a==='flat-flat'){o='<path d="M'+(x-2)+' '+(y-10)+'V'+(y+3.5)+'C'+(x+4.5)+' '+(y-0.5)+' '+(x+3.5)+' '+(y-5)+' '+(x-2)+' '+(y-1.5)+'" fill="none" stroke="'+INK+'" stroke-width="1.3"/>';if(a==='flat-flat')o+=accSvg('flat',x-5,y);}
  else if(a==='natural')o='<path d="M'+(x-2)+' '+(y-7)+'V'+(y+3.5)+'M'+(x+2)+' '+(y-3.5)+'V'+(y+7)+'" stroke="'+INK+'" stroke-width="1"/><path d="M'+(x-2)+' '+(y-0.8)+'L'+(x+2)+' '+(y-2.2)+'M'+(x-2)+' '+(y+3.2)+'L'+(x+2)+' '+(y+1.8)+'" stroke="'+INK+'" stroke-width="2"/>';
  else if(a==='double-sharp')o='<path d="M'+(x-3)+' '+(y-3)+'L'+(x+3)+' '+(y+3)+'M'+(x+3)+' '+(y-3)+'L'+(x-3)+' '+(y+3)+'" stroke="'+INK+'" stroke-width="1.8"/>';
  return o;}
var KS_SH=[8,5,9,6,3,7,4],KS_FL=[4,7,3,6,2,5,1];
function keySvg(fifths,ck,x){var o=[],n=Math.abs(fifths),sh=fifths>0,P=sh?KS_SH:KS_FL,dz=ck==='F'?-2:0;
  for(var i=0;i<n&&i<7;i++)o.push(accSvg(sh?'sharp':'flat',x+4+i*7,yOf(P[i]+dz)));return o.join('');}
function restSvg(e,x){var s=G.s,t=e.mrest?'whole':e.type,o='';
  if(t==='whole')o='<rect x="'+f1(x-5)+'" y="'+yOf(6)+'" width="10" height="'+(s/2)+'" fill="'+INK+'"/>';
  else if(t==='half')o='<rect x="'+f1(x-5)+'" y="'+(yOf(4)-s/2)+'" width="10" height="'+(s/2)+'" fill="'+INK+'"/>';
  else if(t==='quarter'||!t){var y=yOf(4);o='<path d="M'+f1(x-2)+' '+(y-11)+'l4.5 5.5l-4 4l4.5 5.5c-3.5-1.5-6 0.5-3 4" fill="none" stroke="'+INK+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';}
  else{var n=t==='eighth'?1:t==='16th'?2:3,y2=yOf(4);o='<path d="M'+f1(x+3)+' '+(y2-6)+'L'+f1(x-1)+' '+(y2+7+(n-1)*4)+'" stroke="'+INK+'" stroke-width="1.4"/>';
    for(var i=0;i<n;i++)o+='<circle cx="'+f1(x-1.5-i)+'" cy="'+(y2-4.5+i*4)+'" r="1.9" fill="'+INK+'"/><path d="M'+f1(x-1.5-i)+' '+(y2-3+i*4)+'Q'+f1(x+1)+' '+(y2-2+i*4)+' '+f1(x+3-i)+' '+(y2-6+i*4)+'" fill="none" stroke="'+INK+'" stroke-width="1.2"/>';}
  if(e.dots&&!e.mrest)o+='<circle cx="'+f1(x+8)+'" cy="'+(yOf(5))+'" r="1.4" fill="'+INK+'"/>';
  return o;}
function flagN(t){return t==='eighth'?1:t==='16th'?2:t==='32nd'?3:0;}
function xAtM(mm,p){var pts=mm.pts;for(var r=1;r<pts.length;r++)if(p<=pts[r][0]+1e-6){var a=pts[r-1],b=pts[r];return a[1]+(b[1]-a[1])*((p-a[0])/Math.max(1e-6,b[0]-a[0]));}return pts[pts.length-1][1];}
function firstClef(T,mi){for(var i=mi;i>=0;i--)if(T.clefM[i])return T.clefM[i];for(var k in T.clefM)if(T.clefM[k])return T.clefM[k];return null;}
function keyNear(T,mi){for(var i=mi;i>=0;i--)if(T.keyM[i]!=null)return T.keyM[i];for(var k in T.keyM)if(T.keyM[k]!=null)return T.keyM[k];return 0;}

 
 
function textW(t){return textW0(t)*(14+TSD)/14;}
 
function hyOf(ly){return !!(ly&&(ly.syl==='begin'||ly.syl==='middle')&&ly.t&&!isKo(ly.t));}
var DRAW_HIT=false;
function textW0(t){var w=0;t=String(t||'');for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);w+=(c>=0x1100&&c<=0xD7FF)||c>=0x3000?13.5:/[.,;:!'’"]/.test(t.charAt(i))?3.6:/[mwMW]/.test(t.charAt(i))?10.5:7.4;}return w;}
 
function measNeed(M,T,K,si){var sq=M.seq[si],evs=T.byM[sq.mi]||[],vk=K.vks[si],len=sq.len,on=[];
  evs.forEach(function(e){if(on.indexOf(e.pos)<0)on.push(e.pos);});on.sort(function(a,b){return a-b;});
  var keys=[0].concat(on.filter(function(p){return p>0.001;})).concat([len]),lw=[],ac=[];
  keys.forEach(function(k,q){var ev=evs.filter(function(e){return Math.abs(e.pos-k)<1e-6&&!e.rest;})[0];lw[q]=q<keys.length-1&&ev&&vk&&ev.lyr[vk]&&ev.lyr[vk].t?textW(ev.lyr[vk].t)+6+(hyOf(ev.lyr[vk])?10:0):0;ac[q]=ev&&ev.heads.some(function(h){return h.acc;})?9:0;});
  var segs=[],lp=Math.max(10,lw[0]/2+2)+ac[0],sum=lp+8;
  for(var q=0;q<keys.length-1;q++){var dd=Math.max(0.001,keys[q+1]-keys[q]),ev=evs.filter(function(e){return Math.abs(e.pos-keys[q])<1e-6;})[0],dotx=ev&&ev.dots?6:0;
    var nd=Math.max(12+11*Math.sqrt(dd)+dotx,lw[q]/2+lw[q+1]/2+(q+1<keys.length-1?ac[q+1]:0));segs.push({dd:dd,need:nd,w:Math.pow(dd,0.62)});sum+=nd;}
  return{keys:keys,segs:segs,lp:lp,rp:8,min:sum,len:len};}
function headW(M,T,si,first){var s0=M.seq[si],f=keyNear(T,s0.mi),tm=M.meas[s0.mi].time,pv=si>0?M.meas[M.seq[si-1].mi].time:null,showT=first||!pv||pv[0]!==tm[0]||pv[1]!==tm[1];return{hx:32+Math.abs(f)*7+(showT?20:0)+4,showT:showT,f:f,tm:tm};}
 
function breakLines(M,T,K,W,target){var out=[],i=0,n=M.seq.length;while(i<n){var h=headW(M,T,i,i===0),sum=h.hx+4,sis=[];
    while(i<n&&sis.length<target){var nd=measNeed(M,T,K,i).min;if(sis.length&&sum+nd>W)break;sis.push(i);sum+=nd;i++;}
    out.push({sis:sis});}
  return out;}
function drawLine(M,T,K,L,W,N,first){var s=G.s,H=sysH(),o=[],seq=M.seq,s0=seq[L.sis[0]],STEM=21;
  var ck0=clefKind(T.clefM[s0.mi]||firstClef(T,s0.mi),T),fifths=keyNear(T,s0.mi),tm=M.meas[s0.mi].time;
  var prevTm=L.sis[0]>0?M.meas[seq[L.sis[0]-1].mi].time:null,showT=first||!prevTm||prevTm[0]!==tm[0]||prevTm[1]!==tm[1];
  var hx=32+Math.abs(fifths)*7+(showT?20:0)+4,needs=L.sis.map(function(si){return measNeed(M,T,K,si);}),avail=W-hx-4,tmin=0,tlen=0;
  needs.forEach(function(nd){tmin+=nd.min;tlen+=nd.len;});var extra=avail-tmin,lastPart=L.sis[L.sis.length-1]===seq.length-1&&L.sis.length<N;
  if(lastPart&&extra>0)extra=Math.min(extra,tmin*0.5);
  var mws=needs.map(function(nd){return extra>=0?nd.min+extra*(nd.len/tlen):nd.min*avail/tmin;}),xs=[hx];mws.forEach(function(w,j){xs.push(xs[j]+w);});
  o.push(clefSvg(ck0,4));o.push(keySvg(fifths,ck0,30));
  if(showT){var tx0=hx-14;o.push('<text class="kr-ts" x="'+tx0+'" y="'+(G.top+s*2-1.5)+'">'+tm[0]+'</text><text class="kr-ts" x="'+tx0+'" y="'+(G.top+s*4-1.5)+'">'+tm[1]+'</text>');}
  var endX=xs[xs.length-1];
  for(var li=0;li<5;li++)o.push('<line x1="2" x2="'+f1(endX)+'" y1="'+(G.top+li*s)+'" y2="'+(G.top+li*s)+'" stroke="'+STAFF+'" stroke-width="1"/>');
  L.meas=[];var heads=[],lys=[];
  L.sis.forEach(function(si,j){var sq=seq[si],mi=sq.mi,len=sq.len,x0=xs[j],mw=mws[j],nd=needs[j],evs=T.byM[mi]||[],ck=clefKind(T.clefM[mi]||firstClef(T,mi),T),vk=K.vks[si];
    var keys=nd.keys,sc=mw/nd.min,ex=Math.max(0,mw-nd.min),wsum=0;nd.segs.forEach(function(g){wsum+=g.w;});
    var pts=[],acc=x0+(sc<1?nd.lp*sc:nd.lp);pts.push([0,acc]);
    nd.segs.forEach(function(g,q2){acc+=sc<1?g.need*sc:g.need+ex*g.w/wsum;pts.push([keys[q2+1],acc]);});
    pts[pts.length-1]=[len,x0+mw-(sc<1?nd.rp*sc:nd.rp)];
    var mmo={si:si,b0:sq.b0,len:len,x0:x0,x1:x0+mw,pts:pts};L.meas.push(mmo);
     
    var pv=prevVerse(K,si),vi=(T.verses.length>1&&vk&&(!pv||pv!==vk))?T.verses.indexOf(vk)+1:0,numS=String(M.meas[mi].num),numW=textW0(numS)+2, lblW=numW+(vi?14+textW0(vi+'절'):0)+7,ltop=1e9;
    var last=si===seq.length-1;o.push('<line x1="'+f1(x0+mw)+'" x2="'+f1(x0+mw)+'" y1="'+G.top+'" y2="'+(G.top+4*s)+'" stroke="'+STAFF+'" stroke-width="'+(last?2.4:1)+'"/>');
    if(last)o.push('<line x1="'+f1(x0+mw-4)+'" x2="'+f1(x0+mw-4)+'" y1="'+G.top+'" y2="'+(G.top+4*s)+'" stroke="'+STAFF+'" stroke-width="1"/>');
    var groups=[],g=null;evs.forEach(function(e,ei){if(e.rest||!e.heads.length){g=null;return;}if(e.beam==='begin'){g=[ei];groups.push(g);}else if(g&&(e.beam==='continue'||e.beam==='end')){g.push(ei);if(e.beam==='end')g=null;}});
    var gOf={};groups.forEach(function(gr,gi){if(gr.length<2)return;gr.forEach(function(ei){gOf[ei]=gi;});});
    var gInfo=groups.map(function(gr){if(gr.length<2)return null;var ps=[];gr.forEach(function(ei){evs[ei].heads.forEach(function(h){ps.push(posOf(h,ck));});});
      var avg=ps.reduce(function(a,b){return a+b;},0)/ps.length,up=avg<4,ys=ps.map(yOf),yEnd=up?Math.min.apply(null,ys)-STEM:Math.max.apply(null,ys)+STEM;return{up:up,y:yEnd,xs:[]};});
    evs.forEach(function(e,ei){var x=e.mrest?(x0+mw/2):xAtM(mmo,e.pos),k=K.emap[si]?K.emap[si][ei]:-1;
      if(e.rest||!e.heads.length){o.push(restSvg(e,x));return;}
      var ps=e.heads.map(function(h){return posOf(h,ck);}),gi=gOf[ei],gI=gi!=null?gInfo[gi]:null;
      var hollow=e.type==='half'||e.type==='whole'||e.type==='breve',stemless=e.type==='whole'||e.type==='breve';
      var top=Math.max.apply(null,ps),bot=Math.min.apply(null,ps),up=gI?gI.up:((top+bot)/2<4);
      if(x-12<x0+lblW+4){var yt=yOf(top)-4-(e.heads.some(function(h){return h.acc;})?6:0);if(!stemless&&up)yt=Math.min(yt,gI?gI.y:yOf(top)-STEM);ltop=Math.min(ltop,yt);}
      var gg=['<g data-k="'+k+'">'];
      e.heads.forEach(function(h,hi){var p=ps[hi],y=yOf(p);
        for(var lk=-2;lk>=p;lk-=2)gg.push('<line x1="'+f1(x-7)+'" x2="'+f1(x+7)+'" y1="'+yOf(lk)+'" y2="'+yOf(lk)+'" stroke="'+LEDGER+'" stroke-width="1"/>');
        for(var lk2=10;lk2<=p;lk2+=2)gg.push('<line x1="'+f1(x-7)+'" x2="'+f1(x+7)+'" y1="'+yOf(lk2)+'" y2="'+yOf(lk2)+'" stroke="'+LEDGER+'" stroke-width="1"/>');
        if(h.acc)gg.push(accSvg(h.acc,x-11,y));
        gg.push('<ellipse class="kr-h'+(hollow?' kr-ho':'')+'" cx="'+f1(x)+'" cy="'+f1(y)+'" rx="'+(stemless?5.2:4.5)+'" ry="3" transform="rotate(-18 '+f1(x)+' '+f1(y)+')"/>');
        if(e.dots){var dy=(Math.round(p)%2===0)?y-s/2:y;for(var d2=0;d2<e.dots;d2++)gg.push('<circle cx="'+f1(x+8+d2*4)+'" cy="'+f1(dy)+'" r="1.5" fill="'+INK+'"/>');}
        heads.push({x:x,y:y,m:h.m,tS:h.tS,up:up});});
      if(!stemless){var sx=up?x+4.1:x-4.1,y0=up?yOf(bot):yOf(top),y1=gI?gI.y:(up?yOf(top)-STEM:yOf(bot)+STEM);
        gg.push('<line class="kr-st" x1="'+f1(sx)+'" x2="'+f1(sx)+'" y1="'+f1(y0)+'" y2="'+f1(y1)+'" stroke="'+INK+'" stroke-width="1.2"/>');
        if(gI)gI.xs.push({x:sx,t:e.type});
        else{var fn=flagN(e.type);for(var fi=0;fi<fn;fi++){var fy=up?y1+fi*5:y1-fi*5;gg.push('<path d="M'+f1(sx)+' '+f1(fy)+'c0 '+(up?4:-4)+' 7 '+(up?5:-5)+' 6 '+(up?12:-12)+'" fill="none" stroke="'+INK+'" stroke-width="1.5"/>');}}}
      gg.push('</g>');o.push(gg.join(''));
      var ly=vk&&e.lyr[vk];if(ly&&ly.t&&k>=0){lys.push('<text class="kr-ly" data-k="'+k+'" x="'+f1(x)+'" y="'+(G.top+4*s+G.bot+12+TSD)+'">'+esc(ly.t)+'</text>');
        if(hyOf(ly))lys.push('<text class="kr-ly kr-hy" x="'+f1(x+textW(ly.t)/2+5)+'" y="'+(G.top+4*s+G.bot+12+TSD)+'">-</text>'); }});
    gInfo.forEach(function(gI){if(!gI||gI.xs.length<2)return;var a=gI.xs[0],b=gI.xs[gI.xs.length-1],th=3.5,dy=gI.up?1:-1;
      o.push('<path d="M'+f1(a.x-0.6)+' '+f1(gI.y)+'L'+f1(b.x+0.6)+' '+f1(gI.y)+'L'+f1(b.x+0.6)+' '+f1(gI.y+dy*th)+'L'+f1(a.x-0.6)+' '+f1(gI.y+dy*th)+'Z" fill="'+INK+'"/>');
      for(var r=0;r<gI.xs.length-1;r++){var c1=gI.xs[r],c2=gI.xs[r+1];if(flagN(c1.t)>=2&&flagN(c2.t)>=2){var yy=gI.y+dy*6;o.push('<path d="M'+f1(c1.x)+' '+f1(yy)+'L'+f1(c2.x)+' '+f1(yy)+'L'+f1(c2.x)+' '+f1(yy+dy*th)+'L'+f1(c1.x)+' '+f1(yy+dy*th)+'Z" fill="'+INK+'"/>');}}});
    var ny=G.top-7;if(ltop<ny+4)ny=Math.max(G.top-21,14,Math.min(ny,ltop-4)); 
    o.push('<text class="kr-mn" data-si="'+si+'" x="'+f1(x0+7)+'" y="'+f1(ny)+'">'+esc(numS)+'</text>');
    if(vi)o.push('<text class="kr-vs" x="'+f1(x0+7+numW+14)+'" y="'+f1(ny)+'">'+vi+'절</text>'); 
    if(DRAW_HIT)o.push('<rect class="kr-mnh" data-si="'+si+'" x="'+f1(x0+7+numW/2-22)+'" y="'+f1(ny-26)+'" width="44" height="44"/>'); });
  heads.forEach(function(h,i){if(!h.tS)return;var nx=null;for(var j=i+1;j<heads.length&&j<i+8;j++)if(heads[j].m===h.m){nx=heads[j];break;}
    var x2=nx?nx.x-5:endX-2,yy=h.y+(h.up?5:-5),cy=h.y+(h.up?10:-10);o.push('<path d="M'+f1(h.x+5)+' '+f1(yy)+'Q'+f1((h.x+5+x2)/2)+' '+f1(cy)+' '+f1(x2)+' '+f1(yy)+'" fill="none" stroke="'+INK+'" stroke-width="1.1"/>');});
  L.x0=hx;L.x1=endX;
  return '<svg class="kr-sys" viewBox="0 0 '+f1(W)+' '+H+'" width="'+f1(W)+'" height="'+H+'" role="img" aria-label="'+esc(M.meas[s0.mi].num)+'마디부터 악보">'+o.join('')+lys.join('')+'<g class="kr-tr"></g></svg>';}
 
function perLineFor(T,W,target){var n=0,c=0;for(var k in T.byM){var on={};T.byM[k].forEach(function(e){on[e.pos]=1;});n+=Object.keys(on).length;c++;}
  var avg=c?n/c:4,fit=Math.floor((W-60)/(26+14*avg));return Math.max(2,Math.min(target,fit));}



var K={M:null,T:null,T0:null,mine:null,lines:[],perLine:4,rows:2,W:0,line:-1,curK:-1,curSi:-1,
  st:'idle', rate:1,loop:null,segs:[],sb:0,ei:0,ev:[],iv:null,raf:0,startB:0,pauseB:0,clicks:[],cnt:null,
  hits:{},mic:false,syncLog:[],at:{},name:'',xml:'',ex:null,exAudio:null,scr:null,pv:null,mode:'',checked:'',
  listen:(function(v){return v==='minus'?'piano':v;})(LS.get('bc3_kr_listen2','piano')),view:'color', cueT:{},cueSkip:-1,pfB:0,shift:0,shiftAuto:0,shiftUser:null,oct8:false,firstM:null,idx:null,lastDot:null,lastDotT:0};
var EX={}; 
var PKEY={'소프라노':'soprano','메조소프라노':'alto','메조':'alto','알토':'alto','테너':'tenor','바리톤':'bass','베이스':'bass',soprano:'soprano',mezzo:'alto','mezzo-soprano':'alto',alto:'alto',contralto:'alto',tenor:'tenor',baritone:'bass',bass:'bass'};
var PKO={soprano:'소프라노',alto:'알토',tenor:'테너',bass:'베이스'};
function partKey(p){return PKEY[p]||PKEY[String(p||'').toLowerCase()]||'';}
 
function exPick(id,p){var L=(EX[id||(K.M&&K.M.id)]||[]).filter(function(x){return x.url;});if(!L.length)return null;var me=partKey(p||partNow()),fem={soprano:1,alto:1},i;
  for(i=0;i<L.length;i++)if(me&&L[i].part===me)return L[i];
  for(i=0;i<L.length;i++)if(!L[i].part)return L[i];
  for(i=0;i<L.length;i++)if(!!fem[L[i].part]===!!fem[me])return L[i];
  return L[0];}
function isOld(e){return !!(e&&String(e.credit||'').indexOf('년 녹음이라 소리가 거칠')>=0);}

 
var IDXP=null;
function loadIdx(){if(IDXP)return IDXP;IDXP=fetch('audio/scores/index.json').then(function(r){if(!r.ok)throw new Error('index '+r.status);return r.json();}).then(function(a){var o={};(Array.isArray(a)?a:[]).forEach(function(x){if(!x)return;var id=String(x.id||String(x.file||'').replace(/^.*\//,'').replace(/\.[^.]+$/,''));o[id]=x;});K.idx=o;return o;},function(){IDXP=null;K.idx=null;return {};});return IDXP;} 
function autoShift(){var x=K.idx&&K.M&&K.idx[K.M.id],sh=x&&x.shift,v=sh&&+sh[PART_V[partNow()]||''];return isFinite(v)&&v?Math.max(-6,Math.min(6,Math.round(v))):0;}
function shiftText(){var n=K.shift,t=n?('반음 '+Math.abs(n)+' '+(n<0?'내림':'올림')):'';if(K.oct8)t=(t?t+' · ':'')+(K.oct8==='up'?'한 옥타브 위':'한 옥타브 아래');return t;}



var BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
function ensureScr(){if(K.scr&&document.body.contains(K.scr))return K.scr;
  var d=document.createElement('div');d.className='kr-scr';d.id='krScr';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','노래방');
  d.innerHTML='<div class="kr-in">'+
   
  '<section class="kr-p kr-check" aria-label="악보 확인"><button type="button" class="kr-back" id="krCkBack">'+BACK+'노래 연습</button>'+
    '<h1 class="kr-h1">악보 확인</h1><p class="kr-sub" id="krCkSub">다시 그린 악보예요. 맞는지 봐요.</p>'+
    '<div class="kr-card"><p class="kr-st" id="krCkTitle"></p><p class="kr-sm" id="krCkMeta"></p><button type="button" class="kr-clefb" id="krClef" hidden></button><div id="krCkScore"></div></div>'+
    '<div class="kr-gcard kr-info"><p id="krCkInfo1"></p><p class="kr-sm" id="krCkInfo2"></p><p class="kr-i3" id="krCkInfo3">합성 목소리는 "아"로만 불러요 · 피아노 반주</p></div>'+ 
    '<p class="kr-ok" id="krOk">이대로 부르면 돼요</p><button type="button" class="kr-shc" id="krShc" hidden></button><p class="kr-sub" id="krCkSub2">원본 악보와 다르면 다시 넣어 주세요.</p>'+
    '<div class="kr-card kr-excard" id="krExCard" hidden><span class="kr-exq" id="krExQ">깨끗해요</span><p class="kr-exold" id="krExOld" hidden></p><p class="kr-exn" id="krExName"></p><p class="kr-sm" id="krExWho"></p>'+
      '<p class="kr-exkey" id="krExKey" hidden></p><div class="kr-dif" id="krDif" hidden></div><p class="kr-sm" id="krExSrc"></p>'+
      '<details class="kr-lic kr-lic12" id="krExLic" hidden><summary id="krExLicS">출처 보기</summary><p id="krExLicT"></p></details>'+   
      '<div class="kr-exrow"><button type="button" class="kr-exbtn" id="krExPlay">▶ 예시 듣기</button><span class="kr-sm" id="krExLen"></span></div></div>'+ 
    '<div class="kr-foot"><button type="button" class="kr-bw" id="krReload">다시 넣기</button><button type="button" class="kr-bt" id="krGo">이대로 부르기</button></div></section>'+
   
  '<section class="kr-p kr-sing" aria-label="노래방">'+
    '<p class="kr-exbadge" id="krExBadge" hidden aria-live="polite"><span id="krExLab">성악가 예시 듣는 중</span><span id="krExTime">0:00</span></p>'+ 
    '<div class="kr-top"><h1 class="kr-h2" id="krTitle"></h1><p class="kr-orig" id="krOrig" hidden></p><p class="kr-crtop" id="krCrTop" hidden></p><p class="kr-sm" id="krTime"></p><div class="kr-prog" aria-hidden="true"><i id="krProg"></i></div><p class="kr-lpg" id="krLpG" hidden aria-live="polite"></p></div>'+
    '<div class="kr-card kr-scard"><div class="kr-shead"><span class="kr-sm" id="krPartLab">내 파트 악보</span><button type="button" class="kr-fn" id="krFirst" hidden></button></div>'+
      '<div class="kr-stage" id="krStage"><div class="kr-scroll" id="krScroll"></div><div class="kr-count" id="krCount" hidden><b id="krCountN">4</b></div></div></div>'+
    '<div class="kr-lyr" aria-live="off"><p class="kr-lab">지금 부를 줄<b class="kr-qw" id="krQW" aria-hidden="true"></b></p><p class="kr-l1" id="krL1"></p><p class="kr-pron" id="krPron1" hidden></p><p class="kr-lab kr-lab2">다음 줄</p><p class="kr-l2" id="krL2"></p></div>'+
    '<div class="kr-tip" id="krTipBox"><b>팁</b><span id="krTip"></span></div>'+
    '<div class="kr-bot"><div class="kr-ctl kr-mode" role="group" aria-label="듣기 방식"><button type="button" class="kr-chip" id="krL_piano" aria-pressed="false">반주만</button><button type="button" class="kr-chip" id="krL_all" aria-pressed="false">합창 듣기</button><button type="button" class="kr-chip" id="krL_minus" aria-pressed="false">내 파트만 빼고</button><button type="button" class="kr-chip" id="krL_mine" aria-pressed="false">내 파트만</button></div>'+
      '<div class="kr-ctl kr-view" role="group" aria-label="보기 방식"><button type="button" class="kr-chip" id="krV_dot" aria-pressed="false">점<span class="kr-vx">으로</span> 보기</button><button type="button" class="kr-chip" id="krV_color" aria-pressed="false">색<span class="kr-vx">으로</span> 보기</button></div><div class="kr-ctl"><button type="button" class="kr-chip" id="krPlay">멈춤</button><button type="button" class="kr-chip" id="krRestart">처음부터</button>'+
      '<button type="button" class="kr-chip" id="krSlow" aria-pressed="false">0.75배</button><button type="button" class="kr-chip" id="krLoop" aria-pressed="false">구간 반복</button>'+
      '<button type="button" class="kr-chip" id="krEx" hidden>예시 듣기</button><button type="button" class="kr-chip" id="krPron" aria-pressed="false" hidden>발음 보기</button><button type="button" class="kr-chip" id="krEar" aria-pressed="false">이어폰</button></div>'+
      '<p class="kr-legend"><i class="g"></i>맞으면 초록 · <i class="w"></i>높거나 낮으면 노랑 · <i class="n"></i>못 재면 회색</p><p class="kr-legend kr-lgc"><i class="g"></i>맞음 · <i class="w"></i>조금 어긋남 · <i class="b"></i>많이 어긋남 · <i class="n"></i>소리 없음</p><p class="kr-safe">목이 따끔하거나 힘들면 바로 멈춰요</p><details class="kr-credit kr-lic kr-lic12" id="krCredit" hidden><summary id="krCreditS">예시 녹음 출처 보기</summary><p id="krCreditT"></p></details>'+
      '<div class="kr-foot"><button type="button" class="kr-bt" id="krExGo" hidden>지금 마디부터 부르기</button><button type="button" class="kr-bt" id="krEnd">끝내기</button><button type="button" class="kr-tx" id="krEnd2" hidden>끝내기</button></div></div></section>'+
   
  '<section class="kr-p kr-res" aria-label="결과"><button type="button" class="kr-back" id="krResBack">'+BACK+'노래 연습</button>'+
    '<h1 class="kr-h1">다 불렀어요</h1><p class="kr-sub" id="krResSub"></p><p class="kr-orig" id="krResOrig" hidden></p>'+ 
    '<div class="kr-gcard"><p class="kr-sm">전체 한 줄 평가</p><p class="kr-eval" id="krEval"></p><p class="kr-sub" id="krEval2"></p></div>'+
    '<div class="kre" id="krRe" hidden></div>'+ 
    '<h2 class="kr-h3">고칠 마디</h2><div class="kr-rows" id="krFix"></div>'+
    '<h2 class="kr-h3">잘한 마디</h2><div class="kr-rows" id="krGood"></div>'+
    '<p class="kr-sm" id="krChipNote" style="margin-top:12px" hidden>노래 연습 화면에도 남아요.</p>'+ 
    '<p class="kr-safe" style="margin-top:14px">목이 따끔하거나 힘들면 바로 멈춰요</p>'+
    '<div class="kr-foot"><button type="button" class="kr-bt" id="krAgain">다시 부르기</button><button type="button" class="kr-bw" id="krPick">곡 고르기</button><button type="button" class="kr-bw" id="krShare">결과 나누기</button></div></section>'+
  '</div>';
  document.body.appendChild(d);K.scr=d;
  $('krCkBack').onclick=function(){bz();closeScr();};$('krResBack').onclick=function(){bz();closeScr();};
  $('krReload').onclick=function(){bz();pickAgain();};$('krPick').onclick=function(){bz();pickAgain();};
  $('krGo').onclick=function(){bz();lsnStop();if(K.demo)stopExample(true);K.checked=K.M?K.M.id:'';sing(0);}; 
  $('krAgain').onclick=function(){bz();sing(0);};
  $('krShare').onclick=function(){bz();if(window.BCShareResult)window.BCShareResult();}; 
  $('krExPlay').onclick=function(){bz();exFromCheck();};
  $('krExGo').onclick=function(){bz();var b=measStartAt(K.pauseB);exShow(false);startAt(b,4);};
  $('krPlay').onclick=function(){bz();toggle();};
  $('krRestart').onclick=function(){bz();restart();};
  $('krSlow').onclick=function(){bz();setRate(K.rate===1?0.75:K.rate===0.75?0.5:1);}; 
  $('krLoop').onclick=function(){bz();toggleLoop();};
  $('krEx').onclick=function(){bz();if(K.st==='ex'||K.demo)stopExample();else playExample();};
  $('krEnd').onclick=function(){bz();endSong(false);}; 
  $('krEnd2').onclick=function(){bz();endSong(false);};
  $('krFirst').onclick=function(){bz();playOne(this._m);};$('krPron').onclick=function(){bz();setPron(!LS.get('bc3_kr_pron',false));};
  $('krScroll').addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('.kr-mnh');if(t)mnTap(+t.getAttribute('data-si'));});
  $('krClef').onclick=function(){bz();LS.set('bc3_kr_clefG',!LS.get('bc3_kr_clefG',false));openScr('check');paintPv();};
  $('krExQ').onclick=function(){var o=$('krExOld');if(this.getAttribute('role')==='button'&&o){bz();o.hidden=!o.hidden;}};
  $('krExQ').onkeydown=function(e){if((e.key==='Enter'||e.key===' ')&&this.getAttribute('role')==='button'){e.preventDefault();this.onclick();}};
  ['piano','all','minus','mine'].forEach(function(m){$('krL_'+m).onclick=function(){bz();setListen(m);};});
  ['dot','color'].forEach(function(v){$('krV_'+v).onclick=function(){bz();setView(v);};});d.setAttribute('data-view',K.view);
  $('krEar').onclick=function(){bz();setEar(!earOn());};earBtn(); 
  d.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault(); if(K.mode==='sing')endSong(false);else closeScr();}});
  fb4Dom(d); 
  return d;}
function ensurePv(){if(K.pv&&document.body.contains(K.pv))return K.pv;var view=$('view-song');if(!view)return null;
  var b=document.createElement('section');b.className='kr-pv';b.id='krPv';b.hidden=true;b.setAttribute('aria-label','내 파트 악보 미리보기');
  b.innerHTML='<div class="kr-pv-h"><span class="kr-sm">내 파트 악보</span><button type="button" class="kr-fn" id="krPvFirst" hidden></button></div><div id="krPvScore"></div><p class="kr-pv-note" id="krPvNote"></p>';
  var pr=view.querySelector('.part-row');if(pr&&pr.parentNode)pr.parentNode.insertBefore(b,pr.nextSibling);else view.appendChild(b);K.pv=b;
  $('krPvFirst').onclick=function(){bz();playOne(K.firstM);}; return b;}
function landPhone(){var w=window.innerWidth,h=window.innerHeight;return w>h&&h<640;}
function tablet(){return Math.min(window.innerWidth,window.innerHeight)>=640;}

 
function staticHTML(W,rows){var T=K.T,M=K.M,N=landPhone()||tablet()?6:4,out=[],g0={top:G.top,bot:G.bot,lyr:G.lyr};geo(false);fitExt(M,T);
  var Ls=breakLines(M,T,K.mine,W,N),fn=K.mine.notes[0],st=0; 
  if(fn)Ls.forEach(function(L,i){var z=M.seq[L.sis[L.sis.length-1]];if(!st&&i&&fn.b>=M.seq[L.sis[0]].b0&&fn.b<z.b0+z.len)st=i;});
  Ls.slice(st,st+rows).forEach(function(L,li){out.push(drawLine(M,T,K.mine,L,W,N,li===0));});
  G.top=g0.top;G.bot=g0.bot;G.lyr=g0.lyr; 
  return '<div class="kr-static">'+out.join('')+'</div>';}
function paintPv(){var b=ensurePv();if(!b||!K.M)return;b.hidden=false;var box=$('krPvScore'),W=Math.floor(box.getBoundingClientRect().width)||Math.floor(b.getBoundingClientRect().width-24)||320;if(!(W>=200))W=320; 
  box.innerHTML=staticHTML(W,2);var f=$('krPvFirst');f.hidden=!K.firstM;if(K.firstM)f.textContent='첫 음 '+nkN(K.mine.notes[0]);
  $('krPvNote').textContent=partNow()+(shiftText()?' · '+shiftText():'')+'';$('krPvNote').hidden=!shiftText();} 
 
function nkN(n){if(!n)return '';var f=0;try{f=keyNear(K.T,K.M.seq[n.si].mi);}catch(e){}return noteKo(n.m,f);}
 
function dispTitle(M){var x=K.idx&&M&&K.idx[M.id];return (x&&x.ko)||(M&&M.title)||'';}
function dispComp(M){var c=M&&M.composer||'',X=window.BCScoreX;return (X&&X.CKO&&X.CKO[c])||c;}
 
function origTitle(M){var t=M&&M.title||'',d=dispTitle(M);return (t&&d&&String(t).trim()!==String(d).trim())?t:'';}
 
function licName(cr){var parts=String(cr||'').split(',');var L=(parts[1]||'').trim().replace(/\s*\(.*$/,'');return L;}
function licWho(cr){var w=String(cr||'').split(',')[0].split('·')[0];return w.replace(/\([^)]*\)/g,'').trim();}
function licUrl(L){var m=/^CC (BY(?:-SA)?) (\d\.\d)$/.exec(L||'');if(m)return 'https://creativecommons.org/licenses/'+m[1].toLowerCase()+'/'+m[2]+'/deed.ko';if(/퍼블릭 도메인/.test(L||''))return 'https://creativecommons.org/publicdomain/mark/1.0/deed.ko';return '';}
function setLic(det,sum,body,cr,src){if(!det)return;det.hidden=!cr;det.open=false;if(!cr)return;var who=licWho(cr),L=licName(cr);
  if(sum)sum.textContent='예시 녹음: '+[who,L].filter(Boolean).join(', ');
  if(body){body.textContent='';var t=document.createElement('span');t.textContent=cr;body.appendChild(t);var u=licUrl(L);
    if(u){body.appendChild(document.createElement('br'));var a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.textContent=L+' 라이선스 보기';body.appendChild(a);}
    if(src){body.appendChild(u?document.createTextNode(' · '):document.createElement('br'));var o=document.createElement('a');o.href=src;o.target='_blank';o.rel='noopener noreferrer';o.textContent='원본 보기';body.appendChild(o);}}}
function infoTexts(){var M=K.M,ns=K.mine.notes,lo=null,hi=null,t=M.meas[0].time;ns.forEach(function(n){if(!lo||n.m<lo.m)lo=n;if(!hi||n.m>hi.m)hi=n;});
  var F=facts(M); 
  return['마디 '+F.meas+(lo?' · 음역 '+nkN(lo)+'~'+nkN(hi):'')+' · 빠르기 '+F.bpm+'('+tempoWord(F.bpm)+')',(K.firstM!=null?'첫 음: '+nkN(ns[0])+' · ':'')+F.time+'박자'+(shiftText()?' · '+shiftText():'')];}
 
function tempoWord(b){return b<60?'느리게':b>100?'빠르게':'보통';}
 
function facts(M){var t=M.meas[0].time;return{meas:M.seq.length,bpm:Math.round(M.bpm), time:t[0]+'/'+t[1],repeat:M.seq.length!==M.meas.length};}
function openScr(mode){var d=ensureScr();tsdSync(d);var pv0=$('krPv');if(pv0)tsdSync(pv0);d.hidden=false;d.setAttribute('data-mode',mode);K.mode=mode;document.documentElement.style.overflow='hidden';d.scrollTop=0;
  if(mode==='check'){var M=K.M,dt=dispTitle(M);$('krCkTitle').textContent=dt;$('krCkMeta').textContent=[dt!==M.title?M.title:'',dispComp(M),LANG[M.lang]||'',partNow()].filter(Boolean).join(' · ');
    exCard();checkExtras();
    var box=$('krCkScore');box.innerHTML='';var W=Math.floor(box.getBoundingClientRect().width)||300;if(W<200)W=300;box.innerHTML=staticHTML(W,(landPhone()||(K.M&&K.exShown&&window.innerWidth<=480&&window.innerHeight<=860))?1:2); var it=infoTexts();$('krCkInfo1').textContent=it[0];$('krCkInfo2').textContent=it[1];
    setTimeout(function(){try{$('krGo').focus({preventScroll:true});}catch(e){}},30);lsnOnCheck();}}
 
function srcNow(){var X=window.BCScoreX,c=X&&X.cur;if(c&&c.src&&K.name&&c.name===K.name)return c.src;
  if(X&&X.list&&K.name&&X.list.some(function(e){return e.file===K.name;}))return 'builtin';
  return K.idx&&K.M&&K.idx[K.M.id]?'builtin':'file';}
function fitAdvice(){var X=window.BCScoreX,raw=K.idx&&K.M&&K.idx[K.M.id],pk=PART_V[partNow()];if(!X||!raw||!pk||K.shift||typeof X.rateSong!=='function'||typeof X.bestFit!=='function')return null;
  try{if(X.rateSong(raw,pk))return null;var r=X.bestFit(raw,pk,true),n=r&&r.shift?Math.max(-6,Math.min(6,r.shift)):0;
    if(K.oct8==='up'&&r&&!n&&!r.over)return null; 
    if(!n)return{t:'음역이 안 맞아요. 따라 부르기 어려울 수 있어요',n:0};
    return{t:'음역이 안 맞아요. 반음 '+Math.abs(n)+(n<0?' 내리면':' 올리면')+' 편해요',n:n,chip:'반음 '+Math.abs(n)+(n<0?' 내려서':' 올려서')+' 부르기'};}catch(e){return null;}}
function checkExtras(){if(!K.idx){loadIdx().then(function(){if(K.mode==='check'&&K.idx)checkExtras();});} 
  var bi=srcNow()==='builtin';['krCkSub','krCkSub2','krReload'].forEach(function(id){var e=$(id);if(e)e.hidden=bi;});
  var e=K.M&&exPick(),dif=exDifs(e);
  var dv=$('krDif');dv.innerHTML=dif.slice(0,2).map(function(t){return '<span>'+esc(t)+'</span>';}).join('');dv.hidden=!dif.length;
  var c=$('krClef'),p=partNow(),fc=firstClef(K.T,0),can=(p==='바리톤'||p==='베이스')&&clefKind0(fc,K.T)==='G8';c.hidden=!can;if(can)c.textContent=lowF()?'높은음자리표로 보기':'낮은음자리표로 보기';
  var fa=fitAdvice(),ok=$('krOk'),sc=$('krShc');ok.textContent=fa?fa.t:'이대로 부르면 돼요';ok.hidden=!fa; sc.hidden=!(fa&&fa.n);
  if(fa&&fa.n){sc.textContent=fa.chip;sc.onclick=function(){bz();if(window.BCKaraoke)BCKaraoke.setShift(fa.n);};}}
 
var KMAJ={'-7':'내림다장조','-6':'내림사장조','-5':'내림라장조','-4':'내림가장조','-3':'내림마장조','-2':'내림나장조','-1':'바장조','0':'다장조','1':'사장조','2':'라장조','3':'가장조','4':'마장조','5':'나장조','6':'올림바장조','7':'올림다장조'};
var KMIN={'-7':'내림가단조','-6':'내림마단조','-5':'내림나단조','-4':'바단조','-3':'다단조','-2':'사단조','-1':'라단조','0':'가단조','1':'마단조','2':'나단조','3':'올림바단조','4':'올림다단조','5':'올림사단조','6':'올림라단조','7':'올림가단조'};
function keyName(f,minor){return (minor?KMIN:KMAJ)[String(f)]||'모름';}
function keyShift(f,n){f=+f||0;n=Math.round(+n||0);if(!n)return f;var g=((f+7*n)%12+12)%12;if(g>6)g-=12;return g;}
function semi(d){d=Math.round(+d||0);return ((d%12)+12+6)%12-6;}
function scoreKey(){var x=K.idx&&K.M&&K.idx[K.M.id];if(x&&x.keyFifths!=null&&isFinite(+x.keyFifths))return{f:+x.keyFifths,minor:x.mode==='minor'};var f=0;try{f=keyNear(K.T0||K.T,0);}catch(er){}return{f:f,minor:false};}
 
function exKeyInfo(e){if(!e||!K.M)return null;var sk=scoreKey(),mine=keyName(keyShift(sk.f,K.shift),sk.minor);
  if(e.rk==null)return null; 
  var d=semi(e.rk-K.shift),rec=keyName(keyShift(sk.f,e.rk),sk.minor);if(rec==='모름')return null;rec+=(/언저리/.test(e.credit||'')?'쯤':'');
  return{t:'녹음 '+rec+' · '+(d?'반음 '+Math.abs(d)+(d>0?' 높아요':' 낮아요'):'같은 조예요'),d:d};} 
 
function exDifs(e){var out=[];if(!e)return out;var cr=e.credit||'',ki=exKeyInfo(e);
  if(ki&&ki.d)out.push('녹음은 '+Math.abs(ki.d)+'칸 '+(ki.d>0?'높게':'낮게')+' 불러요');  
  var lm=/(\S+) 가사로 부름/.exec(cr);if(lm)out.push(lm[1]+'로 불러요');return out;}
 
function partWord(e){var cr=e&&e.credit||'';if(e.part==='bass'&&/\(바리톤\)/.test(cr))return '바리톤';if(e.part==='bass'&&/베이스바리톤/.test(cr))return '베이스바리톤';return PKO[e.part]||'';}
 
function exCard(){var c=$('krExCard'),e=K.M&&exPick();if(!c)return;K.exShown=!!(e||(K.M&&K.mine&&K.mine.notes.length));c.hidden=!K.exShown;if(!K.exShown)return;
  var i3=$('krCkInfo3');if(i3)i3.hidden=!!e; 
  var ky=$('krExKey'),ki=exKeyInfo(e);if(ky){ky.textContent=ki?ki.t:'';ky.hidden=!ki;ky.classList.toggle('far',!!(ki&&ki.d!=null&&Math.abs(ki.d)>=3));}
  if(!e){var lc0=$('krExLic');if(lc0)lc0.hidden=true; var q0=$('krExQ');q0.textContent='앱이 만든 예시';q0.className='kr-exq app';
    q0.removeAttribute('role');q0.removeAttribute('tabindex');$('krExOld').hidden=true;
    $('krExName').textContent='내 파트 선율을 앱 목소리로';$('krExWho').textContent=partNow()+' 파트 · 합성 목소리는 "아"로만 불러요 · 피아노 반주';$('krExWho').hidden=false; 
    $('krExSrc').textContent='성악가 녹음이 아니에요. 박은 악보 그대로예요.';$('krExSrc').hidden=false;$('krExLen').textContent=mmss(K.M.tmap?secOf(K.M.total)*K.rate:K.M.total*60/K.M.bpm);return;}
  var cr=e.credit||'',i=cr.indexOf(','),who=(i>=0?cr.slice(0,i):cr).split('·'),src=i>=0?cr.slice(i+1).trim():'',old=isOld(e);
  setLic($('krExLic'),$('krExLicS'),$('krExLicT'),cr,e.src);  
  src=(e.part&&PKO[e.part]&&e.part!==partKey(partNow()))?'다른 파트('+partWord(e)+') 녹음이에요':''; 
   
  var yr=(/(\d{4})년 녹음이라 소리가 거칠/.exec(cr)||[])[1];src=src.replace(/\s*·\s*\d{4}년 녹음이라 소리가 거칠 수 있어요/,'');
  src=src.replace(/\s*·\s*녹음(은| 조는)[^·]*(옮겨 부름|다를 수 있어요)/g,'').replace(/\s*·\s*\S+ 가사로 부름/,''); 
  var q=$('krExQ');q.textContent=old?'옛 녹음이에요':'잡음 없는 녹음'; q.className='kr-exq'+(old?' old':'');
  if(old){q.setAttribute('role','button');q.setAttribute('tabindex','0');}else{q.removeAttribute('role');q.removeAttribute('tabindex');}
  var eo=$('krExOld');eo.hidden=true;eo.textContent=yr?yr+'년 녹음이라 잡음이 있어요':'옛날 녹음이라 잡음이 있어요';
  $('krExName').textContent=((who[0]||'성악가').replace('(노래)','').trim()||'성악가')+(yr?' · '+yr+'년 녹음':'');
  $('krExWho').textContent='';$('krExWho').hidden=true;
  $('krExSrc').textContent=src;$('krExSrc').hidden=!src;
  var len=$('krExLen');len.textContent='';if(e.len){len.textContent=mmss(e.len);}else if(!/^https?:/i.test(e.url)){ 
    var a=new Audio();a.preload='metadata';a.onloadedmetadata=function(){if(isFinite(a.duration)&&a.duration>0){e.len=a.duration;if(K.M&&exPick()===e)len.textContent=mmss(a.duration);}a.removeAttribute('src');};a.src=e.url;}}
 
function exFromCheck(){if(!K.M||!K.exShown)return;K.checked=K.M.id;openScr('sing');K.loop=null;K.lpPick=null;$('krLoop').setAttribute('aria-pressed','false');K.hits={};K.tmJ={};K.pauseB=0;layoutSing(0);
  try{var c=ctx();if(c&&c.state!=='running')c.resume();}catch(e){}playExample();}
function closeScr(){if(K.noMicAuto&&window.BCNav&&BCNav.micBand){try{BCNav.micBand(false);}catch(e){}}if(window.BCSongRe)BCSongRe.reset();K.noMic=false; stopAllMine(false);vClear();var mv=$('krMoreS');if(mv)mv.hidden=true; if(K.scr){K.scr.hidden=true;K.scr.removeAttribute('data-mode');}K.mode='';document.documentElement.style.overflow='';setBtns();}
function pickAgain(){closeScr();if(curView()!=='song'&&typeof window.show==='function')window.show('song');setTimeout(function(){var b=$('scoreBtn');if(b)b.click();},30);}

 
function layoutSing(keepB){if(!K.M)return;var d=ensureScr(),sc=$('krScroll'),stage=$('krStage');
  var compact=landPhone();geo(compact);if(compact&&window.innerHeight<=500){G.top=15;G.bot=10;} 
  if(!compact&&window.innerWidth<=480&&window.innerHeight<=860)geo(true);fitExt(K.M,K.T);   
  var W=Math.floor(stage.getBoundingClientRect().width)||Math.floor((d.clientWidth||360)-60);if(W<200)W=300;K.W=W;
  K.perLine=(compact||tablet())?6:4;
  var H=sysH();
  if(compact){var used=0;['.kr-exbadge','.kr-hd','.kr-lyr','.kr-tp','.kr-shead','.kr-foot'].forEach(function(s){var e=d.querySelector('.kr-sing '+s);if(e)used+=e.getBoundingClientRect().height;});
    var low=window.innerHeight<=500,avail=window.innerHeight-used-(low?14:40);K.rows=Math.max(1,Math.min(window.innerHeight<=500?3:4,Math.floor(avail/H)));}  
  else K.rows=tablet()?3:2;
  stage.style.height=(H*K.rows)+'px';
  K.lines=breakLines(K.M,K.T,K.mine,W,K.perLine);K.lines.forEach(function(L){var a=K.M.seq[L.sis[0]],z=K.M.seq[L.sis[L.sis.length-1]];L.b0=a.b0;L.b1=z.b0+z.len;});
  var html=[];DRAW_HIT=true;K.lines.forEach(function(L,li){html.push('<div class="kr-line" style="height:'+H+'px">'+drawLine(K.M,K.T,K.mine,L,W,K.perLine,li===0)+'</div>');});DRAW_HIT=false;
  sc.style.transition='none'; requestAnimationFrame(function(){requestAnimationFrame(function(){sc.style.transition='';});});
  sc.innerHTML=html.join('')+'<div class="kr-bar" id="krBar" style="height:'+(G.s*4+24)+'px"></div>';
  K.lines.forEach(function(L,li){L.el=sc.children[li];L.tr=L.el.querySelector('.kr-tr');L.syls=K.mine.syls.filter(function(sy){return sy.b0>=L.b0-1e-6&&sy.b0<L.b1-1e-6;});});
  lyrSplit();K.line=-1;K.card=-1;K.curK=-1;K.curSi=-1;K.lastDot=null;
  $('krTitle').textContent=dispTitle(K.M);var og=$('krOrig');if(og){og.textContent=origTitle(K.M);og.hidden=!og.textContent;} var f=$('krFirst');f.hidden=!K.firstM;if(K.firstM){f.textContent='이 줄 첫 음 '+nkN(K.mine.notes[0]);f._m=K.firstM;}
  var pm=pronMap(),pc=$('krPron');pc.hidden=!pm;if(!K.idx)loadIdx().then(function(){if(K.mode==='sing'&&K.idx&&pronMap()){pc.hidden=false;pc.setAttribute('aria-pressed',LS.get('bc3_kr_pron',false)?'true':'false');pronLine(K.lines[K.card]);}});pc.setAttribute('aria-pressed',pm&&LS.get('bc3_kr_pron',false)?'true':'false');
  $('krPartLab').textContent='내 파트 악보 · '+partNow()+(shiftText()?' · '+shiftText():'');
  var ex=exPick();$('krEx').hidden=!(ex||K.mine.notes.length); setLic($('krCredit'),$('krCreditS'),$('krCreditT'),ex&&ex.credit||'',ex&&ex.src); 
  var ct=$('krCrTop');if(ct){var cs0=$('krCreditS');ct.textContent=(ex&&ex.credit&&cs0)?cs0.textContent:'';ct.hidden=!ct.textContent;} 
  listenBtns();viewBtns();
  paint(keepB!=null?keepB:visBeat(),true);paintLoop();
   
  if(tablet()&&window.innerHeight>window.innerWidth){ 
    var ft=d.querySelector('.kr-sing .kr-foot'),lc=null;['.kr-credit','.kr-safe','.kr-legend'].forEach(function(s2){var e2=d.querySelector('.kr-sing '+s2);if(!lc&&e2&&e2.getBoundingClientRect().height>0)lc=e2;});
    if(ft&&lc&&window.innerHeight>=1100){var gap=ft.getBoundingClientRect().top-lc.getBoundingClientRect().bottom-24,add=Math.floor(gap/H);if(add>0){K.rows=Math.min(4,K.rows+add);stage.style.height=(H*K.rows)+'px';}}} 
  var shortP=!compact&&!tablet()&&window.innerHeight<=700&&window.innerHeight>window.innerWidth,minR=shortP?2:1;d.classList.remove('kr-tight');d.classList.remove('kr-lean'); 
  if(compact||tablet()||TSD>0||window.innerHeight<=700)while(K.rows>minR&&d.scrollHeight>d.clientHeight+1){  K.rows--;stage.style.height=(H*K.rows)+'px';}
  if(!compact&&window.innerHeight>window.innerWidth){ 
    var tp0=d.querySelector('.kr-sing .kr-tp'),sc0=d.querySelector('.kr-sing .kr-lyr');if(!sc0||!sc0.getBoundingClientRect().height)sc0=d.querySelector('.kr-sing .kr-scard');if(tp0&&sc0){var gp=tp0.getBoundingClientRect().top-sc0.getBoundingClientRect().bottom-20,ad=Math.floor(gp/H);if(ad>0){K.rows=Math.min(tablet()?6:5,K.rows+ad);stage.style.height=(H*K.rows)+'px';}}
    while(K.rows>2&&d.scrollHeight>d.clientHeight+1){K.rows--;stage.style.height=(H*K.rows)+'px';}}
  fitShort();}
 
function fitShort(){var d=K.scr;if(!d)return;d.classList.remove('kr-lean');d.classList.remove('kr-tight');
  if(K.mode!=='sing'||landPhone()||tablet()||window.innerHeight>700||window.innerHeight<=window.innerWidth)return;
  if(d.scrollHeight>d.clientHeight+1)d.classList.add('kr-lean');if(d.scrollHeight>d.clientHeight+1)d.classList.add('kr-tight');} 

 
function load(xmlText,name){var M=parse(xmlText,name);stopAllMine(true);vClear();K.M=M;K.xml=xmlText;K.name=name||'';K.rate=1;K.loop=null;
  var sl0=$('krSlow');if(sl0)sl0.setAttribute('aria-pressed','false');var lp0=$('krLoop');if(lp0)lp0.setAttribute('aria-pressed','false'); K.pauseB=0;K.startB=0;if(!(Date.now()-(K.shiftUserT||0)<5000))K.shiftUser=null;K.checked='';
  pickPart();paintPv();loadIdx().then(function(){if(K.M!==M)return;var n=autoShift();if(n!==K.shiftAuto||n!==K.shift){pickPart();refresh();}});setBtns();return M;}
function pickPart(){var M=K.M,p=partNow();K.T0=M.parts[p]||(p==='메조소프라노'?(M.parts['알토']||M.parts['소프라노']):null)||M.tracks.filter(function(t){return !t.piano;})[0]||M.tracks[0];
  K.shiftAuto=autoShift();K.shift=K.shiftUser!=null?K.shiftUser:K.shiftAuto;
  var c=firstClef(K.T0,0);K.oct8=!!(MALE[p]&&(!c||(c.sign==='G'&&c.oct!==-1))&&K.T0.avg>=57);
  if(!MALE[p]&&K.T0.avg<57&&M.parts['소프라노']&&M.parts['소프라노']===M.parts['베이스'])K.oct8='up'; 
  K.T=xform(K.T0,K.shift,K.oct8);K.mine=buildMine(M,K.T);K.firstM=K.mine.notes.length?K.mine.notes[0].m:null;K.hits={};K.tips=measTips();}
function refresh(){paintPv();if(K.mode==='sing')layoutSing(K.st==='play'?null:K.pauseB);else if(K.mode==='check')openScr('check');}



 
function bpmAt(b){var T=K.M.tmap,v=K.M.bpm,i;if(!T)return v;v=T[0].bpm;for(i=1;i<T.length&&T[i].b<=b+1e-6;i++)v=T[i].bpm;return v;}
function spb(b){return 60/((b==null?K.M.bpm:bpmAt(b))*K.rate);}
function nextTempo(b){var T=K.M.tmap,i;if(T)for(i=1;i<T.length;i++)if(T[i].b>b+1e-6)return T[i].b;return Infinity;}
 
function secOf(b){var T=K.M.tmap,s=0,i,last;if(!T)return b*spb();for(i=0;i<T.length;i++){last=i+1>=T.length||b<=T[i+1].b;s+=((last?b:T[i+1].b)-T[i].b)*60/(T[i].bpm*K.rate);if(last)break;}return s;}
function beatOfSec(t){var T=K.M.tmap,i,d;if(!T)return t/spb();for(i=0;i<T.length-1;i++){d=(T[i+1].b-T[i].b)*60/(T[i].bpm*K.rate);if(t<d)break;t-=d;}return T[i].b+t*T[i].bpm*K.rate/60;}
 
function noteSpb(e,sp){return K.M.tmap&&e.d>0?(secOf(e.b+e.d)-secOf(e.b))/e.d:sp;}
 
function audT(){var c=window.S&&S.ctx;if(!c)return 0;try{if(c.getOutputTimestamp){var ts=c.getOutputTimestamp();if(ts&&ts.contextTime>0&&ts.performanceTime>0){var v=ts.contextTime+(performance.now()-ts.performanceTime)/1000;if(Math.abs(v-c.currentTime)<0.5)return v;}}}catch(e){}
  return c.currentTime-(c.outputLatency||c.baseLatency||0);}
function segAt(t){var g=K.segs[0];for(var i=1;i<K.segs.length;i++)if(K.segs[i].ctx<=t)g=K.segs[i];return g;}
function beatAt(t){if(!K.segs.length)return K.pauseB;var g=segAt(t);return g.b+(t-g.ctx)/g.spb;}
function visBeat(){if(K.st==='ex'){var xb=exSyncB();return xb!=null?xb:K.pauseB;} if(K.st==='play'){var t=audT();if(K.segs.length&&t<K.segs[0].ctx)return K.startB;return beatAt(t);}return K.pauseB;}
function lowerB(b){var a=0,z=K.ev.length;while(a<z){var m=(a+z)>>1;if(K.ev[m].b<b-1e-6)a=m+1;else z=m;}return a;}
 
function vocals(){return K.M.tracks.filter(function(t){return !t.piano;});}
function voiceOfTrack(t){var L=['소프라노','알토','테너','베이스','바리톤'];for(var i=0;i<L.length;i++)if(K.M.parts[L[i]]===t)return PART_V[L[i]];return t.avg>=64?'soprano':t.avg>=57?'alto':t.avg>=50?'tenor':'bass';}
 
var DYNV={pppp:0.78,ppp:0.8,pp:0.84,p:0.9,mp:0.96,mf:1,f:1.07,ff:1.12,fff:1.15};
function dynLevels(){var M=K.M,lv=1,out=[];M.seq.forEach(function(s,si){M.dyns.forEach(function(d){if(d.mi===s.mi&&DYNV[d.k])lv=DYNV[d.k];});out[si]=lv;});return out;}
 


function artOf(N,i){var x=N[i],p=N[i-1],nx=N[i+1],gap=p?x.b-(p.b+p.d):9,lg=gap<0.02,nlg=false,cut='';
  if(nx&&nx.b-(x.b+x.d)<0.02){var mel=nx.sy!=null&&nx.sy===x.sy;if(mel&&nx.m!==x.m)nlg=true;else cut=nx.m===x.m?'same':'diff';}
  return{art:!p||gap>=1?'b':!lg?'a':x.m>p.m?'u':x.m<p.m?'d':'r',nlg:nlg,cut:cut};}
var CUT={same:{gap:0.09,rel:0.04},diff:{gap:0.04,rel:0.03}};
 
function vEnv(e,sp){var len=e.d*sp;if(e.nlg)return{sec:Math.max(0.15,len+0.03),rel:0,tau:0.04};
  if(e.cut&&CUT[e.cut]){var C=CUT[e.cut],g=e.d<=0.25+1e-6?Math.min(C.gap,len*0.25):Math.min(C.gap,len*0.4),r=Math.min(C.rel,Math.max(0.012,len*0.15));
    return{sec:Math.max(Math.min(0.15,len*0.75),len-g),rel:r,tau:0};}
  return{sec:Math.max(0.15,len*0.95),rel:0,tau:0.07};}
function vSec(e,sp){return vEnv(e,sp).sec;}
function buildEvents(){var M=K.M,T0=K.T0,n=K.shift,ev=[],mode=K.demo?(K.demo.m||(K.demo.all?'all':'mine')):K.listen,dl=dynLevels(),myV=PART_V[partNow()]||voiceOfTrack(T0),voc=vocals(),solo=voc.length<2;
  var acc=M.hasPiano?M.tracks.filter(function(t){return t.piano;}):[];
  acc.forEach(function(t){flat(M,t).forEach(function(x){var s=M.seq[x.si],down=Math.abs(x.b-s.b0)<1e-3;ev.push({b:x.b,d:x.d,m:x.m+n,v:Math.min(0.62,0.44*dl[x.si]*(down?1.08:1))});});});
  var guide=mode==='all'||mode==='mine',accOnly=mode==='mine'||mode==='piano'; 
  if(guide)K.mine.notes.forEach(function(x,k){var sy=x.sy!=null?K.mine.syls[x.sy]:null,a=artOf(K.mine.notes,k);ev.push({b:x.b,d:x.d,m:x.m,v:0.6,mine:true,k:k,voice:myV,vw:vowelOf(sy&&sy.t),art:a.art,nlg:a.nlg,cut:a.cut,g:(mode==='all'&&!solo)?0.26:0.34});});
  else K.mine.notes.forEach(function(x,k){ev.push({b:x.b,d:0,m:x.m,v:0,mine:true,k:k,mark:true});
    if(mode==='piano'&&KR_CUE&&artOf(K.mine.notes,k).art==='b')ev.push({b:x.b,d:x.d,m:x.m,v:0.3,cue:true,k:k});}); 
  if(mode==='piano'&&!M.hasPiano&&solo)K.mine.notes.forEach(function(x){ev.push({b:x.b,d:x.d,m:x.m,v:0.26});}); 
  if(!accOnly||!M.hasPiano){voc.forEach(function(t){if(t===T0)return;
    var T=xform(t,n,false),B=buildMine(M,T),vv=voiceOfTrack(t),asV=!accOnly;
    B.notes.forEach(function(x,q){var sy=x.sy!=null?B.syls[x.sy]:null,a=asV?artOf(B.notes,q):null;if(asV)ev.push({b:x.b,d:x.d,m:x.m,v:0.36,voice:vv,vw:vowelOf(sy&&sy.t),art:a.art,nlg:a.nlg,cut:a.cut,g:0.22});else ev.push({b:x.b,d:x.d,m:x.m,v:0.3});});});}
  ev.sort(function(a,b){return a.b-b.b||(a.mine?1:0)-(b.mine?1:0);});K.ev=ev;}
 
function prefetch(b0,b1){if(!window.BCSound||!BCSound.voice||!BCSound.voice.render)return;var lim=VC.max>>1;for(var i=lowerB(b0);i<K.ev.length&&K.ev[i].b<b1&&VC.q.length<lim;i++){var e=K.ev[i];if(e.voice&&!e.mark)vReq(e.voice,e.m,e.vw,dBucket(vSec(e,noteSpb(e,spb(e.b)))),e.art);}}
function loopEnd(){return K.loop?K.loop.b1:K.M.total;}
function sched(){if(K.st!=='play')return;var c=S.ctx,now=c.currentTime,hz=now+0.6,guard=0;
  var g0=K.segs[K.segs.length-1],pB=g0.b+(now+6-g0.ctx)/g0.spb;if(pB>K.pfB){prefetch(K.pfB,pB);K.pfB=pB;}
  while(guard++<50){var g=K.segs[K.segs.length-1],endB=loopEnd(),tB=nextTempo(g.b),limB=Math.min(g.b+(hz-g.ctx)/g.spb,endB,tB);
    while(K.ei<K.ev.length&&K.ev[K.ei].b<limB-1e-6){var e=K.ev[K.ei++];if(e.b<K.sb-1e-6)continue;var nsp=noteSpb(e,g.spb),en=e.voice?vEnv(e,nsp):null,at=g.ctx+(e.b-g.b)*g.spb,d=en?en.sec:e.cue?Math.min(0.3,Math.max(0.15,e.d*nsp)):Math.max(0.15,e.d*nsp*0.95);
      if(at<now-0.02)continue;
      if(e.cue){if(K.cnt&&e.k===K.cueSkip)continue;K.cueT[e.k]=at;BCSound.piano.note(e.m,{at:at,dur:d,vel:e.v||0.3});continue;} 
      if(e.mine)K.at[e.k]=at;
      if(e.mark)continue;
      if(e.voice)vPlay(e,at,d,en);else BCSound.piano.note(e.m,{at:at,dur:d,vel:e.v||0.4});}
    K.sb=limB;
    if(limB>=endB-1e-6&&K.loop){var tEnd=g.ctx+(endB-g.b)*g.spb;K.segs.push({ctx:tEnd,b:K.loop.b0,spb:K.M.tmap?spb(K.loop.b0):g.spb});if(K.segs.length>40)K.segs.splice(1,K.segs.length-40);K.sb=K.loop.b0;K.ei=lowerB(K.loop.b0);continue;}
    if(limB>=tB-1e-6&&tB<endB){K.segs.push({ctx:g.ctx+(tB-g.b)*g.spb,b:tB,spb:spb(tB)});if(K.segs.length>40)K.segs.splice(1,K.segs.length-40);continue;} 
    break;}}
function clickAt(at,accent){var c=S.ctx;try{var o=c.createOscillator(),g=c.createGain();o.frequency.value=accent?1568:1047;g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(accent?0.3:0.2,at+0.004);g.gain.exponentialRampToValueAtTime(0.0001,at+0.07);
  o.connect(g);g.connect(S.master||c.destination);o.start(at);o.stop(at+0.09);K.clicks.push(o);}catch(e){}}
function killClicks(){K.clicks.forEach(function(o){try{o.stop(0);}catch(e){}});K.clicks=[];VC.live.forEach(function(o){try{o.stop(0);o.disconnect();}catch(e){}});VC.live=[];}



var VC={map:new Map(),q:[],qset:{},busy:false,live:[],miss:0,made:0,max:120}; 
function vClear(){VC.map.clear();VC.q=[];VC.qset={};}
var KO_V='aeaeoeoeoaeeouoeiuuii'; 
var KR_ONE_VOWEL=true; 
function vowelOf(t){if(KR_ONE_VOWEL)return 'a';t=String(t||'');for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);if(c>=0xAC00&&c<=0xD7A3)return KO_V.charAt(Math.floor((c-0xAC00)/28)%21);
    var ch=t.charAt(i).toLowerCase().normalize?t.charAt(i).toLowerCase().normalize('NFD').charAt(0):t.charAt(i).toLowerCase();
    if('aeiou'.indexOf(ch)>=0){var nx=t.charAt(i+1).toLowerCase();if(ch==='e'&&nx==='i')return 'a';if(ch==='a'&&nx==='u')return 'a';if(ch==='o'&&nx==='u')return 'u';return ch;}
    if(ch==='y')return 'i';if(ch==='ä'||ch==='æ')return 'e';if(ch==='ö'||ch==='ø')return 'e';if(ch==='ü')return 'i';}
  return 'a';}
function dBucket(sec){if(sec<=1)return Math.max(0.25,Math.ceil(sec*4-0.05)/4);return Math.min(4,Math.ceil(sec*2-0.05)/2);}
function vKey(v,m,vw,db,art){return v+'|'+m+'|'+vw+'|'+db+'|'+(art||'');}
function vReq(v,m,vw,db,art){var k=vKey(v,m,vw,db,art);if(VC.map.has(k)||VC.qset[k])return;VC.qset[k]=1;VC.q.push({k:k,v:v,m:m,vw:vw,db:db,art:art||''});vPump();}
function vPump(){if(VC.busy)return;VC.busy=true;var step=function(){var t0=performance.now(),c=S&&S.ctx;
    while(VC.q.length&&performance.now()-t0<14){var j=VC.q.shift();delete VC.qset[j.k];if(!c||!window.BCSound||!BCSound.voice)continue;
      try{var r=BCSound.voice.sing?BCSound.voice.sing(j.v,{midi:j.m,dur:j.db,vowel:j.vw,art:j.art,sr:22050}):BCSound.voice.render(j.v,{midi:j.m,dur:j.db,vowel:j.vw,sr:22050}),b=c.createBuffer(1,r.data.length,r.sr);b.copyToChannel(r.data,0);b.bcPre=r.pre||0;VC.map.set(j.k,b);VC.made++;
        while(VC.map.size>VC.max)VC.map.delete(VC.map.keys().next().value);}catch(e){}}
    if(VC.q.length)setTimeout(step,4);else VC.busy=false;};setTimeout(step,0);}
function vWait(ms){return new Promise(function(res){var t0=Date.now();(function w(){if(!VC.q.length&&!VC.busy||Date.now()-t0>ms)res();else setTimeout(w,40);})();});}
function vPlay(e,at,sec,en){var c=S.ctx,db=dBucket(sec),vk=vKey(e.voice,e.m,e.vw,db,e.art),b=VC.map.get(vk);if(b){VC.map.delete(vk);VC.map.set(vk,b);} 
  if(!b){VC.miss++;vReq(e.voice,e.m,e.vw,db,e.art);BCSound.piano.note(e.m,{at:at,dur:sec,vel:0.3});return;}
   
  var pre=b.bcPre||0,st=at-pre,off=0;if(st<c.currentTime){off=Math.min(pre,c.currentTime-st);st=c.currentTime;}
  var src=c.createBufferSource(),g=c.createGain(),rel=en&&en.rel>0?en.rel:0;src.buffer=b;g.gain.setValueAtTime(e.g,st);
  if(rel){g.gain.setValueAtTime(e.g,Math.max(st,at+sec-rel));g.gain.linearRampToValueAtTime(0,at+sec);} 
  else g.gain.setTargetAtTime(0,at+sec,e.nlg?0.04:0.07);src.connect(g);g.connect(S.voiceBus||S.master||c.destination);
  src.start(st,off);src.stop(at+sec+(rel?0.05:0.45));VC.live.push(src);src.onended=function(){var i=VC.live.indexOf(src);if(i>=0)VC.live.splice(i,1);try{g.disconnect();}catch(er){}};}
 
function countGap(b){var c=spb(b);while(c<0.5)c*=2;while(c>1.25)c/=2;return c;}

function startAt(b,count,demo){if(!K.M)return;var c=ctx();if(!c||!window.BCSound)return;
  BCSound.stop();killClicks();stopExample(true);clearInterval(K.iv);cancelAnimationFrame(K.raf);
  K.demo=demo?{b0:b,all:demo==='all',m:(demo==='all'||demo==='piano')?demo:'mine'}:null;   
  K.st='load';K.startB=b;K.pauseB=b;if(K.demo)exShow(true);setBtns();showCount('…');
  var tok=K.tok=(K.tok||0)+1;
  var ready=function(){if(tok!==K.tok||K.st!=='load')return;buildEvents();var b1=b+8/spb(b);K.pfB=b1;prefetch(b,b1);if(!VC.q.length&&!VC.busy){go();return;}showCount('…');vWait(3000).then(go);};
  var go=function(){if(tok!==K.tok||K.st!=='load')return;pianoWait(false);var sp=spb(b),cg=countGap(b),t0=c.currentTime+0.15,ts=t0+count*cg;
    K.cnt=count>0?{t0:t0,cg:cg,n:count}:null;K.segs=[{ctx:ts,b:b,spb:sp}];K.sb=b;K.ei=lowerB(b);K.at={};K.syncLog=[];K.lastDot=null;K.cueT={};qClear();
    for(var i=0;i<count;i++)clickAt(t0+i*cg,i===0);
    var fn=K.mine.notes.filter(function(n){return n.b>=b-1e-6;})[0];K.cueSkip=fn?K.mine.notes.indexOf(fn):-1;if(fn&&count>0)BCSound.piano.note(fn.m,{at:t0,dur:Math.min(2.4,cg*2),vel:0.55});
    var f=$('krFirst');if(f&&fn){f.hidden=false;f.textContent='이 줄 첫 음 '+nkN(fn);f._m=fn.m;}
    K.st='play';setBtns();sched();K.iv=setInterval(sched,60);K.raf=requestAnimationFrame(frame);if(K.noMic)K.mic=false;else if(!K.demo)micOn();}; 
  if(BCSound.piano.isReady&&BCSound.piano.isReady())ready();else{pianoWait(true);BCSound.piano.ready().then(ready,ready);}}
 
function pianoWait(on){var e=$('krWait'),c=$('krCount');if(!on){if(e)e.remove();return;}if(e||!c)return;e=document.createElement('p');e.id='krWait';e.setAttribute('role','status');e.textContent='피아노 소리를 받는 중이에요';
  e.style.cssText='position:absolute;left:12px;right:12px;bottom:8px;margin:0;text-align:center;font-size:15px;line-height:22px;font-weight:700;color:#09131F;background:rgba(255,255,255,.92);border-radius:10px;padding:4px 8px';c.appendChild(e);}
 
function reanchor(){if(K.st!=='play')return;var started=K.segs.length&&audT()>=K.segs[0].ctx;if(!started){startAt(K.startB,K.cnt?K.cnt.n:(K.demo?0:4),K.demo?(K.demo.m||(K.demo.all?'all':true)):false);return;}
  BCSound.stop();killClicks();buildEvents();var c=S.ctx,t=c.currentTime+0.15,b2=beatAt(t);K.segs.push({ctx:t,b:b2,spb:spb(b2)});K.sb=b2;K.ei=lowerB(b2);K.pfB=b2;sched();}
function setListen(m){K.listen=m;LS.set('bc3_kr_listen2',m);listenBtns();reanchor();} 
function listenBtns(){var solo=!!(K.M&&vocals().length<2);if(K.listen==='minus'){K.listen='piano';LS.set('bc3_kr_listen2','piano');}  
  ['piano','all','minus','mine'].forEach(function(m){var e=$('krL_'+m);if(e)e.setAttribute('aria-pressed',K.listen===m?'true':'false');});
  var a=$('krL_all');if(a&&K.M)a.hidden=solo;var mi=$('krL_minus');if(mi)mi.hidden=true;var mn=$('krL_mine');if(mn&&K.M)mn.textContent=solo?'목소리도 같이':'내 파트만';}
 
function setView(v){K.view='color'; LS.set('bc3_kr_view',K.view);viewBtns();if(K.mode==='sing'&&K.lines.length&&(landPhone()||tablet()))layoutSing(K.st==='play'?null:K.pauseB);} 
function viewBtns(){['dot','color'].forEach(function(v){var e=$('krV_'+v);if(e)e.setAttribute('aria-pressed',K.view===v?'true':'false');});if(K.scr)K.scr.setAttribute('data-view',K.view);qClear();}


function micOn(){var MIC=window.BCMic;if(!MIC)return;var tok=K.tok,opts=earOn()?null:{echoCancellation:true};
  K.echoR=[];K.echoC=[];K.echoDb=null;K.unkN=0;K.judN=0;K.unkWarn=false;K.okR=[];
  (opts?MIC.start(opts):MIC.start()).then(function(ok){K.mic=!!ok;
    if(!ok){if(tok===K.tok&&K.st==='play'&&!K.demo){var b=measStartAt(Math.max(0,Math.min(visBeat(),K.M?K.M.total:0)));pause();K.pauseB=b;paint(b,false);micGateSheet(MIC.denied?'denied':'error',b,4,MIC.err,Object.keys(K.hits||{}).length?startAt:null); }return;}
    K.ec=null;K.inLat=0.02;try{var tr=MIC.stream&&MIC.stream.getAudioTracks()[0],st=tr&&tr.getSettings?tr.getSettings():null;if(st){if(typeof st.echoCancellation==='boolean')K.ec=st.echoCancellation;if(st.latency>0&&st.latency<0.5)K.inLat=st.latency;}}catch(e){}
    if(K.st==='play'){var sg=K.scr&&K.scr.querySelector('.kr-sing');if(sg)sg.classList.add('kr-mic');}if(K.st!=='play')return;if(MIC.cbs.indexOf(onMic)<0)MIC.cbs.push(onMic);if(window.BCSongRe)BCSongRe.on(); 
    clearTimeout(K.lvT);K.lvT=setTimeout(function(){micLevelCheck(tok);},3500);
    if(!K.micLsn&&typeof MIC.listen==='function'){K.micLsn=true;MIC.listen(function(e){if(e&&(e.type==='dead'||e.type==='lost')&&K.st==='play'&&K.mic&&!K.demo)noSoundSheet();});} });}
 
function micLevelCheck(tok){if(tok!==K.tok||K.st!=='play'||!K.mic)return;var MIC=window.BCMic;if(!MIC)return;
  var fin=function(dead){if(dead&&tok===K.tok&&K.st==='play')noSoundSheet();};
  var own=function(){var F=MIC.frames||[],t1=F.length?F[F.length-1].t:0,mx=-999;for(var i=F.length-1;i>=0&&t1-F[i].t<=3.5;i--)if(isFinite(F[i].db))mx=Math.max(mx,F[i].db);return !F.length||mx<-70;};
  var read=function(r){if(r==null)return own();if(typeof r==='number')return r<-70;if(typeof r==='boolean')return !r;
    if(typeof r.state==='string')return r.state==='silent'||r.state==='dead'||(r.state==='wait'&&!(MIC.frames||[]).length); 
    var m=[r.maxDb,r.max,r.db,r.peak].filter(function(x){return typeof x==='number';})[0];return m!=null?m<-70:own();};
  if(typeof MIC.level==='function'){var r;try{r=MIC.level({win:3.5,after:3});}catch(e){r=null;}if(r&&typeof r.then==='function'){r.then(function(x){fin(read(x));},function(){fin(own());});return;}fin(read(r));return;}
  fin(own());}
function noSoundSheet(){pause();var b=K.pauseB;
  openSheet('마이크에 소리가 안 들어와요','마이크 구멍이 막히지 않았는지 보고 다시 켜 주세요.','','다시 켜기',function(){var MIC=window.BCMic;if(MIC)MIC.stop();K.noMic=false;startAt(measStartAt(b),4);},{label:'닫기',action:function(){}});}
function micOff(){clearTimeout(K.lvT);if(window.BCSongRe)BCSongRe.off();var sg=K.scr&&K.scr.querySelector('.kr-sing');if(sg)sg.classList.remove('kr-mic');var MIC=window.BCMic;if(!MIC)return;var i=MIC.cbs.indexOf(onMic);if(i>=0)MIC.cbs.splice(i,1);MIC.stop();}



function frame(){if(K.st!=='play'&&K.st!=='ex')return;var b=visBeat();
  if(K.st==='play'){var t=audT();if(K.cnt&&t<K.segs[0].ctx){var n=K.cnt.n-Math.floor((t-K.cnt.t0)/K.cnt.cg);showCount(String(Math.max(1,Math.min(K.cnt.n,n))));}else hideCount();
    if(!K.loop&&b>=K.M.total+0.3){if(K.demo)demoEnd();else endSong(true);return;}
    if(K.demo){var et=$('krExTime'),s1=mmss(secOf(Math.max(0,b)));if(et&&et.textContent!==s1)et.textContent=s1;}
    if(K.qT&&performance.now()-K.qT>900)qClear();}
  else{var a=K.exAudio;if(!a){stopExample();return;}if(a.ended){exEnded();return;}exSyncFrame(a);exProg(a);K.raf=requestAnimationFrame(frame);return;}
  paint(b,false);K.raf=requestAnimationFrame(frame);}
 
function exProg(a){var d=a.duration,t=a.currentTime||0,ok=isFinite(d)&&d>0,tot=ok?d:(K.ex&&K.ex.len||(K.M?secOf(K.M.total):0)),p=tot>0?Math.min(1,t/tot):0;
  var pr=$('krProg');if(pr)pr.style.transform='scaleX('+p+')';
  var eb=$('krExBadge'),pp=(Math.round(p*1000)/10)+'%';if(eb&&eb._p!==pp){eb._p=pp;eb.style.setProperty('--exp',pp);}
  var et=$('krExTime'),s1=mmss(t);if(et&&et.textContent!==s1)et.textContent=s1;
  var te=$('krTime'),tt=[K.M&&dispComp(K.M),'예시 '+s1+' / '+mmss(tot)].filter(Boolean).join(' · ')+(K.rate!==1?' · 0.75배':'');if(te&&te.textContent!==tt)te.textContent=tt;}
 
function exClean(){var sc=$('krScroll');if(sc){sc.querySelectorAll('.kr-tr').forEach(function(g){g.innerHTML='';});sc.querySelectorAll('.kr-cur').forEach(function(e){e.classList.remove('kr-cur');});}
  K.lastDot=null;K.curK=-1;K.curSi=-1;K.ntShown=null;
  var CL=K.lines[K.card];if(CL&&CL.lyrSp)for(var j=0;j<CL.lyrSp.length;j++){CL.lyrSp[j]._p=0;CL.lyrSp[j].style.setProperty('--p','0%');}
  clearTimeout(K.tipT);var tb=$('krTipBox');if(tb)tb.classList.remove('kr-fade');var tp=$('krTip');if(tp)tp.textContent=exSync()?'성악가 녹음에 맞춰 악보가 따라가요':'성악가 녹음을 들어요. 악보는 따라가지 않아요';}
function exDoneOff(){var d=K.exDone;K.exDone=false;var g=$('krExGo');if(g)g.hidden=true;if(K.scr)K.scr.removeAttribute('data-exdone');var l=$('krExLab');if(l)l.textContent='성악가 예시 듣는 중';return d;}
function exShow(on){var wasDone=exDoneOff(),eb=$('krExBadge'),was=!!(K.scr&&K.scr.getAttribute('data-ex'))||wasDone;if(eb)eb.hidden=!on;if(K.scr){if(on)K.scr.setAttribute('data-ex','1');else K.scr.removeAttribute('data-ex');if(on&&K.demo)K.scr.setAttribute('data-exapp','1');else K.scr.removeAttribute('data-exapp');if(on&&!K.demo&&exSync())K.scr.setAttribute('data-exsync','1');else K.scr.removeAttribute('data-exsync');}K.exA=null;K.exPh='';
  var lb=$('krExLab');if(lb&&on)lb.textContent=K.demo?'앱 예시 듣는 중':'성악가 예시 듣는 중';
   
  if(was!==on&&K.mode==='sing'&&K.lines.length&&(landPhone()||tablet()))layoutSing(K.pauseB);
  if(eb){eb._p='0%';eb.style.setProperty('--exp','0%');}
  if(on){var et=$('krExTime');if(et)et.textContent='0:00';var pr=$('krProg');if(pr)pr.style.transform='scaleX(0)';}
  else if(K.mode==='sing'&&K.lines.length)paint(K.pauseB,false); }
function lineOf(b){if(!K.lines.length)return 0;for(var i=0;i<K.lines.length;i++)if(b<K.lines[i].b1-1e-6)return i;return K.lines.length-1;}
function siOf(b){var s=K.M.seq,r=0;for(var i=0;i<s.length;i++){if(s[i].b0<=b+1e-6)r=i;else break;}return r;}
function noteIdx(b){var N=K.mine.notes,a=0,z=N.length-1,r=-1;while(a<=z){var m=(a+z)>>1;if(N[m].b<=b+1e-6){r=m;a=m+1;}else z=m-1;}return r;}
function paint(b,force){if(!K.lines.length||K.mode!=='sing')return;var bb=Math.max(0,b),li=lineOf(bb),L=K.lines[li],H=sysH();
  if(li!==K.line||force){var prev=K.line;K.line=li;$('krScroll').style.transform='translateY('+(-li*H)+'px)';
    if(K.st==='play'&&L.tr&&prev!==li){var keep=[].slice.call(L.tr.querySelectorAll('.kr-tm')).filter(function(g){return +g.getAttribute('data-b')>=bb-0.01;});L.tr.innerHTML='';L.tmBox=[];keep.forEach(function(g){L.tr.appendChild(g);});} 
    var fn0=null,NN=K.mine.notes,from=L.b0;if(K.loop&&K.loop.b0>L.b0-1e-6&&K.loop.b0<L.b1-1e-6)from=K.loop.b0; 
    for(var q=0;q<NN.length;q++)if(NN[q].b>=from-1e-6){fn0=NN[q];break;} 
    var ff=$('krFirst');if(ff&&fn0){ff.hidden=false;ff.textContent='이 줄 첫 음 '+nkN(fn0);ff._m=fn0.m;}}
  var ci=cardOf(bb);if(ci!==K.card||force){K.card=ci;lyrLines(ci,!force);} 
  var si=siOf(bb),nt=noteNow();if(si!==K.curSi||force||nt!==K.ntShown){K.curSi=si;K.ntShown=nt;setTip(nt||'',false);} 
  var bar=$('krBar'),x=L.x0;for(var i=0;i<L.meas.length;i++){var mm=L.meas[i];if(bb<mm.b0+mm.len-1e-6||i===L.meas.length-1){x=xAtM(mm,Math.min(mm.len,Math.max(0,bb-mm.b0)));break;}}
  if(bar)bar.style.transform='translate('+f1(x)+'px,'+(li*H+G.top-12)+'px)';
  var k=noteIdx(bb),N=K.mine.notes;if(k>=0&&bb>=N[k].b+N[k].d+0.01)k=-1;if(K.st==='play'&&K.cnt&&audT()<K.segs[0].ctx)k=-1;
  if(k!==K.curK){var sc=$('krScroll');sc.querySelectorAll('.kr-cur').forEach(function(e){e.classList.remove('kr-cur');});
    if(k>=0){sc.querySelectorAll('[data-k="'+k+'"]').forEach(function(e){e.classList.add('kr-cur');});
      if(K.st==='play'&&K.at[k]!=null&&K.syncLog.length<400)K.syncLog.push({k:k,m:N[k].m,d:Math.round((audT()-K.at[k])*1000)});}
    K.curK=k;}
  var CL=K.lines[K.card]||L,spans=CL.lyrSp||[];for(var j=0;j<spans.length;j++){var sy=CL.dsy[j];if(!sy)continue;var p=bb>=sy.b1?100:bb<=sy.b0?0:(bb-sy.b0)/(sy.b1-sy.b0)*100,pr=Math.round(p);if(spans[j]._p!==pr){spans[j]._p=pr;spans[j].style.setProperty('--p',pr+'%');}}
  var tot=secOf(K.M.total);$('krProg').style.transform='scaleX('+Math.min(1,Math.max(0,bb/K.M.total))+')';
  var tt=[dispComp(K.M),mmss(secOf(Math.max(0,bb)))+' / '+mmss(tot)].filter(Boolean).join(' · ')+'';var te=$('krTime');if(te.textContent!==tt){var tn=te.firstChild;if(tn&&tn.nodeType===3&&!tn.nextSibling)tn.nodeValue=tt;else te.textContent=tt;}}
 
function isKo(t){return /[가-힣]/.test(t||'');}
function sylText(arr){return arr.map(function(sy,i){var p=arr[i-1],sp='';
  if(i>0&&!(p.syl==='begin'||p.syl==='middle')){if(isKo(p.t)&&isKo(sy.t)&&p.syl==='single'&&sy.syl==='single')sp=(sy.b0-p.b1>0.05||p.b1-p.b0>=2)?' ':'';else sp=' ';}
  return{sp:sp,t:sy.t};});}
function gapWord(li){var first=-1,last=-1;K.lines.forEach(function(L,i){if(L.syls.length){if(first<0)first=i;last=i;}});if(first<0)return '(가사 없음)';return li<first?'(전주)':li>last?'(후주)':'(간주)';}


function lyrSplit(){var all=K.mine.syls,sp=sylText(all);all.forEach(function(sy,i){sy._sp=sp[i].sp;});
  K.lines.forEach(function(L){L.dsy=L.syls.slice();L.cEnd=L.b1;});
  for(var i=1;i<K.lines.length;i++){var P=K.lines[i-1],N=K.lines[i],c=0;if(!P.dsy.length||!N.dsy.length||N.dsy[0]._sp!=='')continue;
    while(c<N.dsy.length&&N.dsy[c]._sp==='')c++;
    if(c>=N.dsy.length||c>4)continue; 
    var fr=N.dsy.splice(0,c);P.dsy=P.dsy.concat(fr);P.cEnd=Math.max(P.cEnd,fr[fr.length-1].b1);}
  lyrSplit2();}


function wordStart(d,j){while(j>0&&d[j]._sp==='')j--;return j;}
function nWords(d){var n=0;for(var j=0;j<d.length;j++)if(!j||d[j]._sp!=='')n++;return n;}
function lyrSplit2(){var Ls=K.lines,i;
   
  for(i=0;i<Ls.length-1;i++){var A=Ls[i],B=Ls[i+1];if(!A.dsy.length||B.dsy.length<2)continue;var e0=0;while(e0+1<B.dsy.length&&B.dsy[e0+1]._sp==='')e0++;
    if(e0+1>=B.dsy.length||e0>2||!/[.!?;,]["'’”»)]*$/.test(String(B.dsy[e0].t||''))||/[.!?;,]["'’”»)]*$/.test(String(A.dsy[A.dsy.length-1].t||'')))continue;
    var fr0=B.dsy.splice(0,e0+1);A.dsy=A.dsy.concat(fr0);A.cEnd=Math.max(A.cEnd,fr0[fr0.length-1].b1);}
  for(i=0;i<Ls.length-1;i++){var P=Ls[i],N=Ls[i+1],d=P.dsy;if(!d.length||!N.dsy.length)continue;
    var w=d.length-1,cut=-1,tries=0;
    while(w>0&&tries<2){w=wordStart(d,w);if(w<=0)break;if(/[,.;:!?]["'’”»)]*$/.test(String(d[w-1].t||''))){cut=w;break;}w--;tries++;}
    if(cut<=0||d.length-cut>4||nWords(d.slice(0,cut))<2)continue;
    var mv=d.splice(cut);N.dsy=mv.concat(N.dsy);N.cS=mv[0].b0;}
  for(i=0;i<Ls.length;i++){var L=Ls[i];if(!L.dsy.length||nWords(L.dsy)>1)continue;
    var nx=Ls[i+1],pv=null;for(var j=i-1;j>=0;j--){if(Ls[j].dsy.length){pv=Ls[j];break;}if(Ls[j].syls.length)break;}
    var frag=L.dsy[0]._sp===''&&pv&&pv===Ls[i-1]&&pv.dsy.length; 
    if(frag){pv.dsy=pv.dsy.concat(L.dsy);L.dsy=[];pv.cEnd=Math.max(pv.cEnd,L.cEnd||L.b1);L.merged=1;}
    else if(nx&&nx.dsy.length&&nWords(nx.dsy)<=8){nx.dsy[0]._sp=nx.dsy[0]._sp||' ';L.dsy=L.dsy.concat(nx.dsy);nx.dsy=[];L.cEnd=Math.max(L.cEnd,nx.cEnd||nx.b1);nx.merged=1;}
    else if(pv&&pv===Ls[i-1]&&nWords(pv.dsy)<=8){pv.dsy=pv.dsy.concat(L.dsy);L.dsy=[];pv.cEnd=Math.max(pv.cEnd,L.cEnd||L.b1);L.merged=1;}}}
function cardOf(b){if(!K.lines.length)return 0;var Ls=K.lines;
  for(var i=0;i<Ls.length;i++){var L=Ls[i],end=Math.max(L.b1,L.cEnd||0),nx=Ls[i+1];if(nx&&nx.cS!=null&&nx.cS<end&&!L.merged)end=Math.min(end,nx.cS);if(L.merged&&!L.dsy.length)continue;if(b<end-1e-6)return i;}
  return Ls.length-1;}
function dsyText(arr){return arr.map(function(sy,j){return{sp:j?(sy._sp!=null?sy._sp:' '):'',t:sy.t+(hyOf(sy)?'-':''),r:sy.t};});} 
function lyrLines(li,anim){var L=K.lines[li],l1=$('krL1'),l2=$('krL2');if(!L.dsy)lyrSplit();
  if(L.dsy.length){l1.innerHTML=dsyText(L.dsy).map(function(x){return x.sp+'<span class="kr-sy">'+esc(x.t)+'</span>';}).join('');L.lyrSp=l1.querySelectorAll('.kr-sy');}
  else{l1.innerHTML='<span class="kr-gap">'+gapWord(li)+'</span>';L.lyrSp=[];}
  pronLine(L);
  if(anim){l1.classList.remove('kr-in2');void l1.offsetWidth;l1.classList.add('kr-in2');l2.classList.remove('kr-in2');void l2.offsetWidth;l2.classList.add('kr-in2');} 
  var nx=null;for(var i=li+1;i<K.lines.length;i++)if(K.lines[i].dsy&&K.lines[i].dsy.length){nx=K.lines[i];break;}
  l2.textContent=nx?dsyText(nx.dsy).map(function(x){return x.sp+x.t;}).join(''):'';}
 
function noteNow(){var N=K.notes;if(!N||!N.length||(K.st!=='play'&&K.st!=='load'))return null;var now=performance.now();for(var i=0;i<N.length;i++)if(now>=N[i].from&&now<N[i].until)return N[i].t;return null;}
function showCount(n){var c=$('krCount');if(!c)return;c.hidden=false;var e=$('krCountN');if(e.textContent!==n){e.textContent=n;e.classList.remove('kr-pop');void e.offsetWidth;e.classList.add('kr-pop');}}
function hideCount(){pianoWait(false);var c=$('krCount');if(c&&!c.hidden)c.hidden=true;}
function setTip(t,anim){var box=$('krTipBox'),e=$('krTip');box.classList.toggle('kr-on',!!t);if(e.textContent===t)return;if(!anim){e.textContent=t;return;}box.classList.add('kr-fade');clearTimeout(K.tipT);K.tipT=setTimeout(function(){e.textContent=t;box.classList.remove('kr-fade');},150);}
 
function measTips(){var M=K.M,N=K.mine.notes,hi=N.length?Math.max.apply(null,N.map(function(n){return n.m;})):null,first=N.length?N[0].b:0,last=N.length?N[N.length-1].b:0;
  return M.seq.map(function(s,si){var ns=N.filter(function(n){return n.b>=s.b0-1e-6&&n.b<s.b0+s.len-1e-6;}),dy=M.dyns.filter(function(d){return d.mi===s.mi;}).map(function(d){return d.k;});
    if(!ns.length)return s.b0<first?'전주예요. 첫 음을 마음속으로 불러 봐요':s.b0>last?'후주예요. 숨을 편히 내쉬어요':'쉬는 마디예요. 숨을 미리 들이쉬어요';
    var nx=N.filter(function(n){return n.b>=s.b0+s.len-1e-6;})[0],prevEnd=null;
    if(ns.some(function(n){return n.m===hi;}))return '가장 높은 음이에요. 턱을 내리고 위에서 받듯 불러요';
    for(var i=1;i<ns.length;i++)if(Math.abs(ns[i].m-ns[i-1].m)>=7)return '큰 도약이 있어요. 위 음을 가볍게 짚어요';
    if(ns.some(function(n){return n.d*60/(M.tmap?bpmAt(n.b):M.bpm)>=2.5;}))return '긴 음이에요. 숨을 천천히 아껴 내쉬어요';
    if(dy.indexOf('cresc')>=0)return '점점 크게. 숨을 더 써서 키워요';if(dy.indexOf('dim')>=0)return '점점 작게. 음정은 처지지 않게요';
    if(dy.indexOf('f')>=0||dy.indexOf('ff')>=0)return '크게. 목이 아니라 숨으로 키워요';if(dy.indexOf('p')>=0||dy.indexOf('pp')>=0)return '여리게. 작아도 숨은 이어요';
    var end=ns[ns.length-1];if(nx&&nx.b-(end.b+end.d)>=0.5)return '마디 끝 쉼표에서 숨을 미리 들이쉬어요';
    return '가사를 또박또박, 입을 세로로 열어요';});}



var SVGNS='http://www.w3.org/2000/svg';
 
var KR_CUE=true;


var KR_QUAL=true;
function qSet(q,w){var d=K.scr;if(!d)return;K.qT=performance.now();if(d.getAttribute('data-q')!==q)d.setAttribute('data-q',q);var e=$('krQW');if(e&&e.textContent!==w)e.textContent=w;qMark(q==='g'?'✓':/높아요$/.test(w)?'↑':/낮아요$/.test(w)?'↓':'');}
 
function qMark(t){var c=K.scr&&K.scr.querySelector('.kr-sing .kr-scard'),m=$('krQM');if(!c){return;}if(!m){if(!t)return;m=document.createElement('span');m.id='krQM';m.setAttribute('aria-hidden','true');
  m.style.cssText='position:absolute;left:8px;top:8px;z-index:3;width:30px;height:30px;line-height:30px;border-radius:50%;text-align:center;font-size:19px;font-weight:800;color:#09131F;background:#fff;box-shadow:0 0 0 1.5px #09131F;pointer-events:none';c.style.position='relative';c.appendChild(m);}
  if(m.textContent!==t)m.textContent=t;m.hidden=!t;}
function qClear(){K.cq=null;K.qT=0;if(K.scr){K.scr.removeAttribute('data-q');qMark('');}var e=$('krQW');if(e)e.textContent='';}
function qJudge(k,cents){if(K.view!=='color')return;if(!K.cq||K.cq.k!==k)K.cq={k:k,c:[],un:0};var Q=K.cq;
  if(cents==null){Q.un++;if(Q.un>=3)qSet('n','소리가 안 들려요');return;}
  Q.un=0;Q.c.push(cents);if(Q.c.length>4)Q.c.shift();if(Q.c.length<2)return; 
  var a=Q.c.slice().sort(function(x,y){return x-y;}),md=a.length%2?a[a.length>>1]:(a[a.length/2-1]+a[a.length/2])/2,ab=Math.abs(md);
  var _tl={good:15,big:40};try{if(typeof window.srTol==='function')_tl=window.srTol();}catch(eT){} 
  var q=ab<=_tl.good?'g':ab<=_tl.big?'w':'b',w=q==='g'?'맞아요':(q==='w'?'조금 ':'많이 ')+(md<0?'낮아요':'높아요');
  var J=K.qual;if(q==='g'&&J&&performance.now()-J.t<1600){if(J.noisy){q='n';w='주변 소리가 커요';} else if(J.q==='bad'){q='b';w='목에 힘이 들어가요';}else if(J.q==='warn'){q='w';w=J.kind==='breath'?'숨이 새요':J.kind==='throat'?'목에 힘이 조금 들어가요':J.kind==='ring'?'울림이 약해요':'소리가 흔들려요';}}
  qSet(q,w);qQual();}
function qQual(){if(!KR_QUAL||K.view!=='color'||K.qBusy||guideOn())return;var now=performance.now();if(K.qLast&&now-K.qLast<1200)return;
  var V=window.BCV3;if(!V||typeof V.judgeRecent!=='function')return;K.qLast=now;K.qBusy=true;var tok=K.tok;
  V.judgeRecent(1.5,null).then(function(J){K.qBusy=false;if(tok!==K.tok||!J||J.q==='none')return;K.qual={q:J.q,kind:J.kind,noisy:!!J.noisy,t:performance.now()};},function(){K.qBusy=false;});}
 
function guideOn(){return K.st==='play'&&!K.demo&&(K.listen==='all'||K.listen==='mine');}


var KR_ANA=0.043,KR_F0MIN=70;
function earOn(){return LS.get('bc3_kr_earph',null)===true;}
function earBtn(){var e=$('krEar');if(e)e.setAttribute('aria-pressed',earOn()?'true':'false');}
function setEar(v){LS.set('bc3_kr_earph',!!v);earBtn();if(K.st==='play'&&!K.demo&&!K.noMic&&K.mic){micOff();micOn();}}
function askEar(then){openSheet('이어폰을 꼈나요?','스피커로 들으면 앱 소리가 마이크에 섞여요. 그 소리는 \'모름\'으로 빼고 재요.','','이어폰을 꼈어요',function(){setEar(true);then();},{label:'안 꼈어요',action:function(){setEar(false);then();}});}
function medOf(a){if(!a.length)return null;var s=a.slice().sort(function(x,y){return x-y;}),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2;}
 
function f0Med(sec){var MIC=window.BCMic,F=MIC&&MIC.frames;if(!F||!F.length)return null;var t1=F[F.length-1].t,a=[];
  for(var i=F.length-1;i>=0&&t1-F[i].t<=sec+0.001;i--){var x=F[i];if(x&&x.voiced&&x.f0>=KR_F0MIN)a.push(x);}
  return a.length?{m:window.srCenter?69+12*Math.log2(window.srCenter(a.reverse())/440):medOf(a.map(function(x){return 69+12*Math.log2(x.f0/440);})),n:a.length}:null;} 
 
function appNotesAt(t){var out=[];if(!K.ev||!K.segs.length)return out;var g=segAt(t),b=g.b+(t-g.ctx)/g.spb,tail=0.5/g.spb,b0=K.segs[0].b;
  if(K.cnt&&t<K.segs[0].ctx){var fn=K.mine.notes[K.cueSkip];if(fn&&t<K.cnt.t0+Math.min(2.4,K.cnt.cg*2)+0.5)out.push(fn.m);return out;}
  for(var i=lowerB(b-8);i<K.ev.length&&K.ev[i].b<=b+0.02;i++){var e=K.ev[i];if(e.mark||e.b<b0-1e-6)continue;if(e.b+e.d+tail<b)continue;if(e.cue&&!(K.cueT&&K.cueT[e.k]!=null))continue;out.push(e.m);}
  return out;}
function nearApp(sm,ms){for(var i=0;i<ms.length;i++){var r=sm-ms[i];if(Math.abs(r)>24.5)continue;var d=Math.abs(r-12*Math.round(r/12));if(d<=0.5)return true;}return false;}
 
function outTap(){var c=window.S&&S.ctx,src=window.S&&(S.vol||S.master);if(!c||!src)return null;if(K.oan&&K.oanC===c)return K.oan;
  try{var a=c.createAnalyser();a.fftSize=2048;a.smoothingTimeConstant=0;src.connect(a);K.oan=a;K.oanC=c;K.obuf=new Float32Array(2048);K.oh=[];return a;}catch(e){return null;}}
function outNote(){var a=outTap();if(!a)return;a.getFloatTimeDomainData(K.obuf);var s=0,B=K.obuf;for(var i=0;i<B.length;i++)s+=B[i]*B[i];
  K.oh.push({t:performance.now()/1000,db:10*Math.log10(s/B.length+1e-12)});if(K.oh.length>80)K.oh.shift();}
function outDbAt(){var H=K.oh;if(!H||!H.length)return null;var c=S.ctx,lag=(c&&(c.outputLatency||c.baseLatency)||0)+(K.inLat!=null?K.inLat:0.02)+KR_ANA+(K.late||0),t=performance.now()/1000-lag,mx=null;
  for(var i=H.length-1;i>=0;i--){var d=H[i].t-t;if(d>0.04)continue;if(d<-0.1)break;if(mx==null||H[i].db>mx)mx=H[i].db;}return mx;}
 
function echoNote(f,t,cnt,b,k,sp){if(!f||!isFinite(f.db)||f.db<-150)return;var od=outDbAt();if(od==null||od<-70)return;
  if(cnt){K.echoC.push(f.db-od);if(K.echoC.length>40)K.echoC.shift();}
  else{var N=K.mine.notes;if(k>=0&&b<N[k].b+N[k].d+0.4/sp)return;var nx=N[k+1];if(nx&&nx.b-b<0.15/sp)return;
    K.echoR.push(f.db-od);if(K.echoR.length>60)K.echoR.shift();}
  K.echoDb=medOf(K.echoR.length>=5?K.echoR:K.echoR.concat(K.echoC));}
 
function isEcho(t,jm,f){var ms=appNotesAt(t),od=outDbAt();if(!ms.length&&(od==null||od<-70))return false;var E=K.echoDb,ex=(E!=null&&od!=null&&od>-90)?od+E:null;
  if(ms.length&&nearApp(jm,ms)&&(ex==null||f.db<ex+6))return true;
  return ex!=null&&f.db<ex+2;}


function echoLoud(t,jm,f){var R=K.okR||[],g=0;R.forEach(function(x){g+=x;});if(R.length<6||g<R.length/2)return false;var ms=appNotesAt(t),od=outDbAt(),E=K.echoDb;return !!ms.length&&E!=null&&od!=null&&od>-90&&nearApp(jm,ms)&&f.db<od+E+12;}
function onMic(f){if(K.st!=='play'||K.demo||!K.lines.length)return;var now=performance.now();
   
  var M0=window.BCMic,late=M0&&M0.t0&&f&&isFinite(f.t)?performance.now()/1000-M0.t0-f.t-0.03:0;K.late=late>0?Math.min(late,1):0;
  var ear=earOn(),t=audT()-KR_ANA-(K.inLat!=null?K.inLat:0.02)-K.late;if(!K.echoR){K.echoR=[];K.echoC=[];}if(!ear)outNote();
  if(K.segs.length&&t<K.segs[0].ctx){if(!ear)echoNote(f,t,true);return;}var b=beatAt(t),sp=segAt(t).spb;
  var k=noteIdx(b),N=K.mine.notes;if(!ear)echoNote(f,t,false,b,k,sp);
  try{tmFrame(f,t,b,sp,ear);}catch(er){} 
  if(now-K.lastDotT<95)return;
  if(k<0||b>=N[k].b+N[k].d-0.03||b<N[k].b+Math.max(0.12,0.12/sp))return;if(K.cueT&&K.cueT[k]!=null&&t-K.cueT[k]<0.35)return;K.lastDotT=now;var n=N[k],li=lineOf(b),L=K.lines[li];if(!L||!L.tr)return;
  var x=null;for(var i=0;i<L.meas.length;i++){var mm=L.meas[i];if(b>=mm.b0-1e-6&&b<mm.b0+mm.len-1e-6){x=xAtM(mm,b-mm.b0);break;}}if(x==null)return;
  var ck=clefKind(K.T.clefM[K.M.seq[n.si].mi]||firstClef(K.T,K.M.seq[n.si].mi),K.T),col,y,q;
  var H=K.hits[n.si]||(K.hits[n.si]={n:0,ok:0,dev:0,none:0,far:0,near:0,gd:0,unk:0});
  if(f&&f.voiced&&f.f0>=KR_F0MIN){var sm=69+12*Math.log2(f.f0/440),md=f0Med(Math.min(0.25,Math.max(0.05,(b-N[k].b)*sp))),jm=md?md.m:sm,d=jm-n.m,di=sm-n.m;
    var ec=!ear&&isEcho(t,jm,f);if(!ear&&!ec){var bad=Math.abs(d)>0.4;ec=bad&&echoLoud(t,jm,f);K.okR=K.okR||[];K.okR.push(bad?0:1);if(K.okR.length>20)K.okR.shift();}
    if(ec){H.unk=(H.unk||0)+1;K.unkN++;q='n';col='#B0B8C1';y=yOf(posOfMidi(n.m+Math.max(-5,Math.min(5,di)),ck)); 
      if(!K.unkWarn&&K.unkN+K.judN>=20&&K.unkN>(K.unkN+K.judN)/2){K.unkWarn=true;var nw=performance.now();K.notes=(K.notes||[]).filter(function(o){return o.until>nw;});K.notes.push({t:'다른 소리가 섞였어요 · 이어폰을 권해요',from:nw,until:nw+8000});K.ntShown=null;}}
    else{K.judN++;
    

    qJudge(k,d*100);var okC=40;try{okC=window.srTol().big;}catch(eO){}var ok=Math.abs(d)*100<=okC, far=Math.abs(d)>3;H.n++;if(ok)H.ok++;if(far)H.far=(H.far||0)+1;else{H.dev+=d;H.near=(H.near||0)+1;}
    if(guideOn())H.gd=(H.gd||0)+1; 
    q=ok?'g':'w';col=ok?'var(--good,#16B364)':'var(--warn,#F5A400)';y=yOf(posOfMidi(n.m+Math.max(-5,Math.min(5,di)),ck)); }}
  else{H.none++;q='n';col='#B0B8C1';y=yOf(posOfMidi(n.m,ck));qJudge(k,null);}
  var ld=K.lastDot,sp2=trSpare(L.tr),ln=sp2[0],c=sp2[1];
  if(ld&&ld.li===li&&x-ld.x>0&&x-ld.x<24){ln.setAttribute('x1',f1(ld.x));ln.setAttribute('y1',f1(ld.y));ln.setAttribute('x2',f1(x));ln.setAttribute('y2',f1(y));ln.setAttribute('style','stroke:'+col+';stroke-width:1.2;opacity:.5');ln.removeAttribute('display');}
  c.setAttribute('cx',f1(x));c.setAttribute('cy',f1(y));c.setAttribute('r','3.5');c.setAttribute('style','fill:'+col);c.removeAttribute('display');
  K.lastDot={li:li,x:x,y:y};}


function trSpare(tr){var S=tr._sp;if(!S||!S.length||S[S.length-1][1]!==tr.lastChild){if(S)S.forEach(function(p){if(p[0].parentNode===tr){tr.removeChild(p[0]);tr.removeChild(p[1]);}});
    var fr=document.createDocumentFragment();S=tr._sp=[];for(var i=0;i<15;i++){var l=document.createElementNS(SVGNS,'line'),c=document.createElementNS(SVGNS,'circle');l.setAttribute('display','none');c.setAttribute('display','none');fr.appendChild(l);fr.appendChild(c);S.push([l,c]);}
    tr.appendChild(fr);while(tr.childNodes.length>830)tr.removeChild(tr.firstChild);}
  return S.shift();}



function micGateSheet(st,b,count,why,go1){go1=go1||sing;var G=window.BCMicGate,m=(G&&G.MSG&&(G.MSG[st]||G.MSG.error))||{t:'마이크를 켜지 못했어요',d:'다시 시도해 주세요.'};
  if(st!=='denied'&&why){openSheet('마이크가 안 켜졌어요',String(why)+' 마이크 없이 불러도 돼요. 그때는 음을 재지 않아요.','','다시 켜기',function(){K.noMic=false;go1(b,count);},{label:'마이크 없이 부르기',action:function(){K.noMic=true;go1(b,count);}});return;} 
  if(st==='denied'&&G&&typeof G.sheet==='function'){var go=function(){K.noMic=false;sing._gateOk=true;go1(b,count);},nm=function(){K.noMic=true;go1(b,count);};if(G.sheet(go,{label:'마이크 없이 부르기',action:nm}))return;}  
  if(st==='denied'&&G&&typeof G.ask==='function'){gateDenied(m,b,count,go1);return;}
  openSheet(m.t,m.d+' 마이크 없이 불러도 돼요. 그때는 음을 재지 않아요.','','마이크 없이 부르기',function(){K.noMic=true;go1(b,count);});} 
 
function gateDenied(m,b,count,go1){go1=go1||sing;var ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  var st=ios?['주소창 왼쪽 ㅁ 모양을 눌러요.','\'웹사이트 설정\'을 눌러요.','\'마이크\'를 \'허용\'으로 바꿔요.']:['주소창 옆 자물쇠를 눌러요.','\'사이트 설정\'을 눌러요.','\'마이크\'에서 \'허용\'을 눌러요.'];
  var html='<div class="kr-gate"><ol>'+st.map(function(t,i){return '<li><b>'+(i+1)+'</b><span>'+esc(t)+'</span></li>';}).join('')+'</ol><p class="kr-gate-s">소리는 휴대폰 안에서만 분석하고 밖으로 보내지 않아요.</p></div>';
  openSheet(m.t,'설정에서 마이크를 허락해 주세요.',html,'허락했어요, 다시 켜기',function(){gateOff();BCMicGate.ask().then(function(r){if(r&&r.ok){K.noMic=false;sing._gateOk=true;go1(b,count);}else micGateSheet(r&&r.why||'denied',b,count,null,go1);});});
  var btn=$('sheetBtn');if(!btn||!btn.parentNode)return;var w=document.createElement('div');w.className='kr-gate-more';w.id='krGateMore';
  w.innerHTML='<button type="button" class="kr-gate-b" id="krGateNo">마이크 없이 부르기</button><button type="button" class="kr-gate-b" id="krGateX">닫기</button>';
  btn.parentNode.insertBefore(w,btn.nextSibling);
  $('krGateNo').onclick=function(){bz();gateOff();if(typeof closeSheet==='function')closeSheet();K.noMic=true;go1(b,count);}; 
  $('krGateX').onclick=function(){bz();gateOff();if(typeof closeSheet==='function')closeSheet();};}
function gateOff(){var w=$('krGateMore');if(w&&w.parentNode)w.parentNode.removeChild(w);}
(function(){var o=window.openSheet;if(typeof o==='function'&&!o._kr){window.openSheet=function(){gateOff();return o.apply(this,arguments);};window.openSheet._kr=true;}
  var dm=$('sheetDim');if(dm)dm.addEventListener('click',gateOff);})();
 
function playOne(m){if(m==null||!window.BCSound||!BCSound.piano)return;try{var c=ctx();if(c&&c.state!=='running')c.resume();BCSound.piano.note(m,{dur:2,vel:0.6});}catch(e){}}
 
function pausedNow(){return K.mode==='sing'&&K.st==='pause'&&!K.exDone&&!K.demo&&!!K.M;}
 
function loopTip(si){if(!K.loop||!K.M)return null;var a=siOf(K.loop.b0);return si===a?K.M.meas[K.M.seq[a].mi].num+'마디부터 다시 불러요':null;}
function numOf(si){return K.M.meas[K.M.seq[si].mi].num;}
function mnTap(si){if(!K.M||K.st==='ex'||!(si>=0))return;var s=K.M.seq;
  if(K.lpPick==null){if(K.loopSel&&K.loop&&si===K.loopSel.a){K.loop=null;K.loopSel=null;$('krLoop').setAttribute('aria-pressed','false');paintLoop();return;}
    K.lpPick=si;K.loopSel={a:si,z:null};K.loop=null;$('krLoop').setAttribute('aria-pressed','false');paintLoop();return;}
  if(si===K.lpPick){K.lpPick=null;K.loopSel=null;paintLoop();return;}
  var a=Math.min(si,K.lpPick),z=Math.max(si,K.lpPick);K.lpPick=null;K.loopSel={a:a,z:z};K.loop={b0:s[a].b0,b1:s[z].b0+s[z].len};$('krLoop').setAttribute('aria-pressed','true');paintLoop();
  if(K.demo){startAt(K.loop.b0,0,true);return;}startAt(K.loop.b0,4);}
function paintLoop(){if(!K.M||!K.lines.length)return;if(!K.loop&&K.lpPick==null)K.loopSel=null;var S=K.loopSel,NS='http://www.w3.org/2000/svg',H=sysH();
  var g=$('krLpG');if(g){var t=K.lpPick!=null?'끝 마디를 눌러 주세요':(K.loop&&S&&S.z!=null)?numOf(S.a)+'마디부터 '+numOf(S.z)+'마디까지 반복해요':'';
    if(t&&K.lpPick==null){g.innerHTML='<span class="kr-lpg1">'+esc(t)+'</span><span class="kr-lpg2">마디 번호를 눌러 바꿔요</span>';}else g.textContent=t;var was=g.hidden;g.hidden=!t;if(was!==g.hidden)fitShort();} 
  K.lines.forEach(function(L){var sv=L.el&&L.el.querySelector('svg');if(!sv)return;
    Array.prototype.slice.call(sv.querySelectorAll('.kr-lp')).forEach(function(e){e.parentNode.removeChild(e);});
    sv.querySelectorAll('.kr-mn.on,.kr-mn.on2').forEach(function(e){e.classList.remove('on');e.classList.remove('on2');});
    if(!S)return;
    (L.meas||[]).forEach(function(mm){var si=mm.si;
      if(K.loop&&S.z!=null&&si>=S.a&&si<=S.z){var r=document.createElementNS(NS,'rect');r.setAttribute('class','kr-lp');r.setAttribute('x',f1(mm.x0));r.setAttribute('y',f1(G.top-4));r.setAttribute('width',f1(mm.x1-mm.x0));r.setAttribute('height',f1(H-G.top));r.setAttribute('fill','rgba(9,19,31,0.10)');sv.insertBefore(r,sv.firstChild);
        if(si===S.a){var ln=document.createElementNS(NS,'rect');ln.setAttribute('class','kr-lp');ln.setAttribute('x',f1(mm.x0));ln.setAttribute('y',f1(G.top-4));ln.setAttribute('width','2');ln.setAttribute('height',f1(H-G.top));ln.setAttribute('fill','#09131F');sv.insertBefore(ln,r.nextSibling);}}
      var end=si===S.z&&S.z!==S.a;if(si!==S.a&&!end)return;
      var tx=sv.querySelector('.kr-mn[data-si="'+si+'"]');if(!tx)return;tx.classList.add(si===S.a?'on':'on2');
      var w=textW0(tx.textContent)*13/14+16,x=+tx.getAttribute('x')-8,y=+tx.getAttribute('y'),cr=document.createElementNS(NS,'rect');
      cr.setAttribute('class','kr-lp kr-lpc');cr.setAttribute('x',f1(x));cr.setAttribute('y',f1(Math.max(0,y-15)));cr.setAttribute('width',f1(w));cr.setAttribute('height','20');cr.setAttribute('rx','10');
      if(si===S.a)cr.setAttribute('fill','#09131F');else{cr.setAttribute('fill','#fff');cr.setAttribute('stroke','#09131F');cr.setAttribute('stroke-width','1.5');}
      tx.parentNode.insertBefore(cr,tx);});});
  if(K.mode==='sing'&&K.lines.length&&K.curSi>=0)setTip(noteNow()||'',false);}
 
function pronMap(){var x=K.idx&&K.M&&K.idx[K.M.id],p=x&&x.pron;return (p&&typeof p==='object'&&K.M.lang!=='ko')?p:null;}
function pronKey(t){return String(t||'').replace(/[\s.,;:!?'’"()«»\-–—]+/g,'').toLowerCase();}
function pronLine(L){var e=$('krPron1');if(!e)return;var pm=pronMap(),on=!!(pm&&LS.get('bc3_kr_pron',false));
  if(K.scr)K.scr.removeAttribute('data-pron');if(!on||!L||!L.dsy||!L.dsy.length){e.hidden=true;e.textContent='';return;}
  var D=dsyText(L.dsy),h='',any=false;
  var ws=0;L.dsy.forEach(function(sy,j){if(j&&sy._sp!=='')ws=j;var we=j;while(we+1<L.dsy.length&&L.dsy[we+1]._sp==='')we++;
    var wk=L.dsy.slice(ws,we+1).map(function(x){return pronKey(x.t);}).join('')+'#'+(j-ws);
    var v=pm[wk]!=null?String(pm[wk]):pronOf(pm,sy);if(v)any=true;h+=(D[j].sp?' ':'')+pronHTML(v,sy.t);});
  h=h.replace(/\s+/g,' ').trim();e.innerHTML=any?h:'';e.hidden=!any;if(any&&K.scr)K.scr.setAttribute('data-pron','1');}
 
function pronOf(pm,sy){var k=pronKey(sy&&sy.t);if(!k)return '';var cont=sy.syl==='middle'||sy.syl==='end',v=null;
  if(cont&&pm['-'+k]!=null)v=pm['-'+k];else if(sy.syl==='begin'&&pm[k+'-']!=null)v=pm[k+'-'];else v=pm[k];return v==null?'':String(v);}
 
var PRON_C='트스프크르흐츠브드그즈슈히';
function pronHTML(v,raw){if(!v)return '';if(!/[bcdfghjklmnpqrstvwxzß]$/i.test(String(raw||'').replace(/[\s.,;:!?'’"()«»\-–—]+$/,'')))return esc(v);
  var i=v.length;while(i>1&&PRON_C.indexOf(v.charAt(i-1))>=0)i--;if(i>=v.length)return esc(v);return esc(v.slice(0,i))+'<span class="kr-pc">'+esc(v.slice(i))+'</span>';}
function setPron(on){LS.set('bc3_kr_pron',!!on);var c=$('krPron');if(c)c.setAttribute('aria-pressed',on?'true':'false');
  var L=K.lines[K.card],e=$('krPron1');pronLine(L);if(e&&!e.hidden){e.classList.remove('kr-pin');void e.offsetWidth;e.classList.add('kr-pin');}
  if(K.mode==='sing'&&(landPhone()||tablet()))layoutSing(K.st==='play'?null:K.pauseB);}
function sing(b,count){if(!K.M)return;
  var _den=!!(window.BCMic&&BCMic.denied);if(K.noMicAuto&&!_den){K.noMicAuto=false;K.noMic=false;}
  if(!K.noMic&&!K.mic&&_den&&!window.BC_KR_DENY_SHEET){K.noMic=true;K.noMicAuto=true;} 
  if(K.noMicAuto){try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true,true);}catch(e){}} 
  if(!K.noMic&&LS.get('bc3_kr_earph',null)===null){askEar(function(){sing(b,count);});return;} 
  if(!sing._gateOk&&!K.mic&&!K.noMic&&window.BCMicGate&&typeof BCMicGate.state==='function'){ 
    BCMicGate.state().then(function(st){
      if(st==='granted'){sing._gateOk=true;sing(b,count);return;}
      if(st==='prompt'){BCMicGate.ask().then(function(r){if(r&&r.ok){sing._gateOk=true;sing(b,count);}else micGateSheet(r&&r.why||'denied',b,count);});return;}
      micGateSheet(st,b,count);
    },function(){sing._gateOk=true;sing(b,count);});
    return;}
  if(window.BCSongRe)BCSongRe.reset();openScr('sing');K.loop=null;K.lpPick=null;$('krLoop').setAttribute('aria-pressed','false');K.hits={};K.mic=false; K.tmJ={}; tmReset();fb4First();
   
  var b2=b||0,skipped=false;if(!b2){var fn=K.mine.notes[0];if(fn&&siOf(fn.b)>4){b2=measStartAt(Math.max(0,fn.b-3));skipped=b2>0;}}
  var now=performance.now();K.notes=[];
  if(!LS.get('bc3_kr_ear',false)&&!earOn()){LS.set('bc3_kr_ear',true);K.notes.push({t:'이어폰을 쓰면 더 정확해요',from:now,until:now+6000});} 
  if(skipped){var t0=K.notes.length?now+6000:now;K.notes.push({t:'긴 전주는 건너뛰었어요 · 전주는 ⟲',from:t0,until:t0+6000});}
  K.pauseB=b2;layoutSing(b2);var s=$('songSay');if(s)s.textContent=partNow()+' 파트를 따라 불러요. 커서와 가사를 보면서요.';
  try{var c=ctx();if(c&&c.state!=='running')c.resume();}catch(e){}
  startAt(b2,count==null?4:count);}
function measStartAt(b){var s=K.M.seq,r=0;for(var i=0;i<s.length;i++){if(s[i].b0<=b+1e-6)r=s[i].b0;else break;}return r;}
function toggle(){if(!K.M)return;if(K.st==='play'||K.st==='load')pause();else if(K.st==='ex')stopExample();else{var b=K.pauseB>0.01?measStartAt(K.pauseB):0;startAt(b,4);}}
function pause(){if(K.demo){stopExample();return;}if(K.st!=='play'&&K.st!=='load')return;var b=K.st==='play'?visBeat():K.pauseB;K.tok++;K.st='pause';K.pauseB=Math.max(0,Math.min(b,K.M.total));
  clearInterval(K.iv);cancelAnimationFrame(K.raf);if(window.BCSound)BCSound.stop();killClicks();micOff();hideCount();qClear();paint(K.pauseB,false);setBtns();}
function restart(){if(!K.M)return;
   
  if(K.st==='ex'&&K.exAudio){try{K.exAudio.currentTime=0;exProg(K.exAudio);}catch(e){}return;}
  if(K.demo){K.loop=null;K.lpPick=null;$('krLoop').setAttribute('aria-pressed','false');paintLoop();startDemo(0);return;}
  K.loop=null;K.lpPick=null;$('krLoop').setAttribute('aria-pressed','false');paintLoop();K.pauseB=0;K.hits={};K.tmJ={};tmReset();if(window.BCSongRe)BCSongRe.reset();startAt(0,4);}
function setRate(r){if(!K.M)return;var was=K.st==='play'&&K.segs.length&&audT()>=K.segs[0].ctx,b=K.st==='play'?visBeat():K.pauseB;K.rate=r;$('krSlow').setAttribute('aria-pressed',r!==1?'true':'false');rateLab();
  if(K.exAudio){try{K.exAudio.preservesPitch=true;K.exAudio.playbackRate=r;}catch(e){}}
  if(K.st==='play')reanchor();else paint(b,false);}
function toggleLoop(){if(!K.M)return;if(K.st==='ex')return; 
  if(K.loop||K.lpPick!=null){K.loop=null;K.lpPick=null;K.loopSel=null;$('krLoop').setAttribute('aria-pressed','false');paintLoop();return;}
  var b=K.st==='play'?visBeat():K.pauseB,si=siOf(Math.max(0,b)),s=K.M.seq,a=Math.max(0,si-2),z=Math.min(s.length-1,si+2);
  var Lc=K.lines.length?K.lines[lineOf(Math.max(0,b))]:null;if(Lc&&Lc.sis&&Lc.sis.length){a=Lc.sis[0];z=Lc.sis[Lc.sis.length-1];} 
  K.loop={b0:s[a].b0,b1:s[z].b0+s[z].len};K.loopSel={a:a,z:z};$('krLoop').setAttribute('aria-pressed','true');paintLoop();
  if(K.demo){startAt(K.loop.b0,0,true);return;} 
  startAt(K.loop.b0,4);}
 
function startDemo(b,all){if(!K.M||!K.mine||!K.mine.notes.length)return;b=measStartAt(Math.max(0,b||0));if(b>=K.M.total-0.01)b=0;
  var fn=K.mine.notes[0];if(b<0.01&&fn&&fn.b>=6)b=measStartAt(Math.max(0,fn.b-3)); 
  try{var c=ctx();if(c&&c.state!=='running')c.resume();}catch(er){}startAt(b,0,all===true?'all':(typeof all==='string'&&all?all:true));} 
function demoEnd(){var b0=K.demo?K.demo.b0:0;if(K.mode==='check'&&LSN.kind==='choir')LSN.ended=true; K.tok++;clearInterval(K.iv);cancelAnimationFrame(K.raf);killClicks();K.demo=null;K.st='pause';K.pauseB=b0;exDoneUI();}
function playExample(){if(!K.M)return;var e=exPick();if(!e){var b=K.st==='play'?visBeat():K.pauseB;if(K.st==='play'||K.st==='load')pause();startDemo(b);return;} pause();K.st='ex';K.ex=e;var from=exStart(K.pauseB);exShow(true);hideCount();exClean();var a=K.exAudio=new Audio(e.url);a.ontimeupdate=function(){if(K.exAudio===a)exProg(a);};a.onended=function(){if(K.exAudio===a)exEnded();};
  a.addEventListener('error',function(){if(K.exAudio!==a)return;stopExample();openSheet('예시 녹음을 불러오지 못했어요','인터넷이 연결돼 있는지 보고 다시 눌러 주세요.','','닫기',function(){});});  a.preload='auto';try{a.preservesPitch=true;a.playbackRate=K.rate;}catch(er){}
  if(from>0)try{a.currentTime=from;}catch(er){} 
  a.play().then(function(){},function(){stopExample();setTip('예시 녹음을 틀지 못했어요',false);});
  setBtns();K.raf=requestAnimationFrame(frame);}
 
function exEnded(){var a=K.exAudio;if(a){try{a.pause();a.removeAttribute('src');a.load();}catch(e){}}K.exAudio=null;if(K.st==='ex'){K.st='pause';cancelAnimationFrame(K.raf);}
  exDoneUI();}
function rateBack(){if(K.rate===1)return;K.rate=1;var sl=$('krSlow');if(sl)sl.setAttribute('aria-pressed','false');rateLab();} 
function exDoneUI(){rateBack();exShow(false);if(K.mode!=='sing')return;K.exDone=true;var eb=$('krExBadge');if(eb){eb.hidden=false;$('krExLab').textContent='예시가 끝났어요';$('krExTime').textContent='';}
  var g=$('krExGo');if(g)g.hidden=false;if(K.scr)K.scr.setAttribute('data-exdone','1');setBtns();
  if(K.lines.length&&(landPhone()||tablet()))layoutSing(K.pauseB);try{if(g)g.focus({preventScroll:true});}catch(e){}}
function stopExample(silent){
  if(K.demo){ var db=K.st==='play'?visBeat():K.pauseB;K.tok++;clearInterval(K.iv);cancelAnimationFrame(K.raf);if(window.BCSound)BCSound.stop();killClicks();hideCount();
    K.demo=null;K.st='pause';K.pauseB=measStartAt(Math.max(0,Math.min(db,K.M?K.M.total:0)));exShow(false);if(!silent){rateBack();setBtns();}return;}
  exShow(false);if(!K.exAudio)return;if(!silent)rateBack();var b=visBeat();try{K.exAudio.pause();K.exAudio.removeAttribute('src');K.exAudio.load();}catch(e){}K.exAudio=null;if(K.st==='ex'){K.st='pause';K.pauseB=Math.max(0,Math.min(b,K.M?K.M.total:0));cancelAnimationFrame(K.raf);if(exSync()&&K.mode==='sing'&&K.lines.length)paint(K.pauseB,true); }if(!silent)setBtns();}


function exSync(){var e=K.ex,S=window.BC_SINGSYNC;if(!e||!S||!K.M||!e.url)return null;var s=S[e.url];return (s&&s.pts&&s.pts.length>1)?s:null;}
 
function exStart(b){var s=exSync();if(!s)return 0;var P=s.pts,m=measStartAt(Math.max(0,b));if(m<0.01||m<P[0][1]||m>P[P.length-1][1])return 0;return lsnB2T(m);}
function exSyncB(){var s=K.st==='ex'&&K.exAudio?exSync():null;if(!s)return null;var P=s.pts,n=P.length,t=+K.exAudio.currentTime||0,a=0,z=n-1,m;
  if(t<=P[0][0])return P[0][1];if(t>=P[n-1][0])return P[n-1][1];
  while(z-a>1){m=(a+z)>>1;if(P[m][0]<=t)a=m;else z=m;}
  return P[a][1]+(P[z][1]-P[a][1])*(t-P[a][0])/Math.max(1e-6,P[z][0]-P[a][0]);}
function exSyncFrame(a){var s=exSync();if(!s||K.mode!=='sing'||!K.lines.length)return;var P=s.pts,t=+a.currentTime||0,d=a.duration,b=exSyncB(),
    ph=t<P[0][0]?'pre':(t>P[P.length-1][0]&&!(isFinite(d)&&d-P[P.length-1][0]<3))?'post':'',force=K.exA!==a;
  K.exA=a;if(b==null)return;
  if(ph!==K.exPh){K.curSi=-1;var lb=$('krExLab');if(lb)lb.textContent=ph==='pre'?'성악가 예시 · 전주예요':'성악가 예시 듣는 중';}
  paint(b,force);
  if(ph){clearTimeout(K.tipT);var tb=$('krTipBox');if(tb)tb.classList.remove('kr-fade');}
  if(ph==='post')setTip('여기부터는 악보에 없는 부분이에요',false);else if(ph==='pre')setTip('',false); 
  K.exPh=ph;}
function stopAllMine(reset){if(window.BCSongRe)BCSongRe.stop();K.tok=(K.tok||0)+1;qClear();var was=K.st==='play'||K.st==='load'||K.st==='ex';if(K.st==='play')K.pauseB=Math.max(0,visBeat());
  clearInterval(K.iv);cancelAnimationFrame(K.raf);clearTimeout(K.tipT);killClicks();stopExample(true);lsnStop();if(was){if(window.BCSound)BCSound.stop();micOff();}hideCount();K.st=K.M?'pause':'idle';if(reset){K.pauseB=0;K.loop=null;}setBtns();}
 
function krWake(){var w=!!(K.noMic&&!K.demo&&(K.st==='play'||K.st==='load'));if(w===!!K.wk||!window.BCWake)return;K.wk=w;BCWake(w);}
function setBtns(){krWake();var on=K.st==='play'||K.st==='load'||K.st==='ex',p=$('krPlay');
  if(p){p.innerHTML=on?IC.pause:IC.play;p.setAttribute('aria-label',on?'멈춤':'재생');p.setAttribute('data-name',on?'멈춤':'재생');p.hidden=false;} 
  var lp=$('krLoop');if(lp)lp.hidden=K.st==='ex';  
  var ex=$('krEx');if(ex)(ex.querySelector('.kr-mt')||ex).textContent=(K.st==='ex'||K.demo)?'예시 멈추기':'예시 듣기';rateLab();
  var en=$('krEnd'),e2=$('krEnd2');if(en)en.textContent='끝내기';if(e2)e2.hidden=true;  
  if(curView()==='song'&&typeof ctaBtn!=='undefined'&&K.M&&!K.mode){ctaBtn.textContent='반주 시작하기';ctaBtn.classList.remove('weak');}}

 
function spot(r){var s=K.M.seq,q=s[r.go],first=0;while(first<r.go&&s[first].mi!==q.mi)first++;
  return first===r.go?'마디 '+r.num:K.T.verses.length>1&&q.pass>1?q.pass+'절 '+r.num+'마디':'마디 '+r.num+' (되풀이)';}
 
function endSong(natural){var M=K.M;if(!M)return;var me=$('krMoreS');if(me)me.hidden=true; var mic=K.mic;stopAllMine(false);K.pauseB=0;K.loop=null;
  var rows=[],tot=0,ok=0,firstH=[0,0],lastH=[0,0],half=M.seq.length/2,byNum={},sLo=-1,sHi=-1,gd=0,unk=0;
  Object.keys(K.hits).forEach(function(si){var h=K.hits[si];if(!h)return;tot+=h.n;ok+=h.ok;unk+=h.unk||0;var X=(+si<half)?firstH:lastH;X[0]+=h.n;X[1]+=h.ok;
    var num=M.meas[M.seq[+si].mi].num,r=byNum[num];if(!r){r=byNum[num]={num:num,si:+si,go:+si,wb:-1,n:0,ok:0,dev:0,none:0,far:0,near:0};rows.push(r);}if(h.n-h.ok>r.wb){r.wb=h.n-h.ok;r.go=+si;} r.n+=h.n;r.ok+=h.ok;r.dev+=h.dev;r.none+=h.none;r.far+=h.far||0;r.near+=h.near||0;
    if(h.n>0){if(sLo<0||+si<sLo)sLo=+si;if(+si>sHi)sHi=+si;}gd+=h.gd||0;});
   
  var fixes=[],goods=[];rows.forEach(function(r){if(r.n<4)return;var q=r.ok/r.n;if(q<0.7){var avg=r.near?r.dev/r.near:0;fixes.push({r:r,q:q,why:r.far>r.near?'다른 음을 불렀어요':avg<-0.25?'음이 낮아요':avg>0.25?'음이 높아요':'음이 흔들려요'});}else if(q>=0.85)goods.push(r);});
  fixes.sort(function(a,b){return a.q-b.q;});fixes=fixes.slice(0,4);fixes.sort(function(a,b){return a.r.si-b.r.si;});if(tot<20){fixes=[];goods=[];} 
  openScr('result');$('krResSub').textContent=[dispTitle(M),dispComp(M)].filter(Boolean).join(' · ');var ro=$('krResOrig');if(ro){ro.textContent=origTitle(M);ro.hidden=!ro.textContent;} 
   
  if(tot>=20)mic=true; var h1=K.scr&&K.scr.querySelector('.kr-res .kr-h1'),heard=mic&&tot>=20,mixed=mic&&unk>=10&&unk>(unk+tot)/2,nm=K.noMic&&!mic; 
  if(h1)h1.textContent=nm?'마이크 없이 불렀어요':(mic&&!heard&&!mixed)?'소리가 안 들렸어요':natural?'다 불렀어요':'여기까지 불렀어요'; 
  if(h1){h1.tabIndex=-1;try{h1.focus({preventScroll:true});}catch(e){}} 
  var rng=sLo>=0?(function(){var a=M.meas[M.seq[sLo].mi].num,z=M.meas[M.seq[sHi].mi].num;return a===z?'마디 '+a:'마디 '+a+'–'+z;})():'';
  var ev='',ev2='';
  if(!mic&&K.noMic){ev='마이크 없이 불러서 음은 재지 않았어요.';ev2='마이크를 허락하면 마디마다 음을 견줘 드려요.';} 
  else if(!mic){ev='마이크가 꺼져 있어 평가는 모름이에요.';ev2='마이크를 허락하면 마디마다 음을 견줘 드려요.';}
  else if(tot<20&&mixed){ev='다른 소리가 섞였어요 · 이어폰을 권해요.';ev2='스피커 소리와 내 목소리를 가르지 못했어요. 평가는 모름이에요.';}
  else if(tot<20){ev='소리가 거의 잡히지 않았어요.';ev2='휴대폰을 가까이 두고 다시 불러 보세요. 평가는 모름이에요.';}
  else{var pct=ok/tot;ev=pct>=0.8?'음이 잘 맞았어요.':pct>=0.6?'대체로 음이 맞았어요.':'음이 자주 어긋났어요.';
    var a=firstH[0]>=10?firstH[1]/firstH[0]:null,b=lastH[0]>=10?lastH[1]/lastH[0]:null;
    ev2='맞은 음 '+Math.round(pct*100)+'%'+(rng?' · '+rng:'')+((a!=null&&b!=null)?(b-a>0.1?' · 끝이 더 좋아요':a-b>0.1?' · 끝에서 흔들림':''):'');  
     
    if(mixed){ev='다른 소리가 섞였어요 · 이어폰을 권해요.';ev2='섞인 곳은 \'모름\'으로 뺐어요. 나머지에서 거의 맞은 음 '+Math.round(pct*100)+'%예요.';} 
    else if(gd>tot/2&&pct>=0.6&&!earOn())ev2+=' 스피커로 들었다면 앱 소리가 섞여 실제보다 좋게 나왔을 수 있어요. 이어폰을 쓰거나 \'반주만\'으로 불러 봐요.';}
  $('krEval').textContent=ev;$('krEval2').textContent=ev2;tmResult(mic);var sh=$('krShare');if(sh)sh.hidden=!mic||tot<20;
  var tJ=K.tmJ||{},tk=Object.keys(tJ),late0=tk.length>=4&&tk.filter(function(k){return tJ[k].q==='ok';}).length/tk.length<0.7; 
  var fx=$('krFix');fx.innerHTML=fixes.length?fixes.map(function(f){return '<button type="button" class="kr-row" data-si="'+f.r.go+'"><span class="kr-dot '+(f.q<0.4?'b':'w')+'"></span><span class="kr-t">'+esc(spot(f.r))+' · '+f.why+'<small style="display:block;font-size:13px;line-height:18px;font-weight:600;color:#4E5968">이 마디부터 다시 부르기</small></span><span class="kr-go" aria-hidden="true">›</span></button>'; }).join(''):'<p class="kr-none">'+(mic&&tot>=20?(late0?'음은 고칠 곳이 없어요. 박자만 맞춰 봐요':'고칠 마디가 없어요. 잘했어요.'):K.noMic?'마이크 없이 불러서 재지 않았어요':'모름')+'</p>';
  fx.querySelectorAll('[data-si]').forEach(function(btn){btn.onclick=function(){bz();var si=+btn.getAttribute('data-si');sing(K.M.seq[si].b0,4);};});
  $('krGood').innerHTML=goods.length?'<div class="kr-row"><span class="kr-dot g"></span><span class="kr-t">마디 '+goods.slice(0,8).map(function(r){return esc(r.num);}).join(' · ')+'  잘했어요</span></div>':'<p class="kr-none">'+(mic&&tot>=20?'아직 없어요. 다시 불러 봐요.':K.noMic?'마이크 없이 불러서 재지 않았어요':'모름')+'</p>';
  if(heard){ var L=window.BCWire&&BCWire.logs?BCWire.logs():LS.get('bc3_log',[]);L.push({t:Date.now(),k:'song',d:{title:M.title,part:partNow(),acc:tot?ok/tot:null,kara:1,end:natural?'done':'stop'}});if(window.BCWire&&BCWire.saveLogs)BCWire.saveLogs(L);else LS.set('bc3_log',L); }
  var cn=$('krChipNote');if(cn)cn.hidden=!(mic&&tot>=20&&fixes.length&&$('songFeedback'));
  var ov=$('songOverall'),box=$('songFeedback');if(ov&&box&&mic&&tot>=20){box.classList.add('done');if($('songFbState'))$('songFbState').textContent='방금 끝난 곡';ov.classList.remove('empty');ov.textContent=ev+' '+ev2;
    if($('songFbBody'))$('songFbBody').innerHTML=fixes.length?'<p class="sf-fix-label">고칠 점</p><div class="sf-chips">'+fixes.map(function(f){return '<span class="sf-chip">'+esc(spot(f.r))+' · '+f.why+'</span>';}).join('')+'</div>':'<p class="sf-empty">고칠 점이 따로 잡히지 않았어요.</p>';}
  if(window.BCSongRe)BCSongRe.result({mic:mic,heard:heard,mixed:mixed,guide:gd>tot/2&&!earOn(),ear:earOn(),voice:PART_V[partNow()]||null,oks:tot<20?[]:Object.keys(K.hits).filter(function(si){var h=K.hits[si];return h&&h.n>=4&&h.ok/h.n>=0.7;}).map(Number),fixes:tot<20?[]:Object.keys(K.hits).map(function(si){var h=K.hits[si],av;if(!h||h.n<4||h.ok/h.n>=0.7)return null;av=h.near?h.dev/h.near:0; 
      return{si:+si,q:h.ok/h.n<0.4?'bad':'warn',num:numOf(+si),why:(h.far||0)>(h.near||0)?'다른 음을 불렀어요':av<-0.25?'음이 낮아요':av>0.25?'음이 높아요':'음이 흔들려요'};}).filter(Boolean)});
  bz();}
 
var RE={K:K,audT:audT,noteIdx:noteIdx,siOf:siOf,numOf:numOf,spb:spb,
  xOf:function(L,b){for(var i=0;i<L.meas.length;i++){var m=L.meas[i];if(b<m.b0+m.len-1e-6||i===L.meas.length-1)return xAtM(m,Math.min(m.len,Math.max(0,b-m.b0)));}return L.x0;},
  lines:function(W,col){var g0={top:G.top,bot:G.bot,lyr:G.lyr},M=K.M,N=W>=560?6:4,h='',H,r;geo(true);fitExt(M,K.T);G.lyr+=6;H=sysH();
    var Ls=breakLines(M,K.T,K.mine,W,N);Ls.forEach(function(L,li){var a=M.seq[L.sis[0]],z=M.seq[L.sis[L.sis.length-1]],sv=drawLine(M,K.T,K.mine,L,W,N,li===0),q='';L.b0=a.b0;L.b1=z.b0+z.len;
      if(col)L.meas.forEach(function(m){var c=col(m.b0,m.b0+m.len);if(c)q+='<rect x="'+f1(m.x0+2)+'" y="'+f1(H-5)+'" width="'+f1(Math.max(4,m.x1-m.x0-4))+'" height="4" rx="2" fill="'+c+'"/>';});
      h+='<div style="height:'+H+'px">'+(q?sv.replace('</svg>',q+'</svg>'):sv)+'</div>';});
    r={html:h,lines:Ls,H:H,top:G.top-8,cur:G.s*4+16};G.top=g0.top;G.bot=g0.bot;G.lyr=g0.lyr;return r;}};




var _load=window.BCSongLoad;
window.BCSongLoad=function(txt,name){var r=_load?_load.apply(this,arguments):undefined; 
  K.failed=false;try{load(txt,name);}catch(e){console.warn('노래방 악보를 만들지 못했어요:',e&&e.message);K.M=null;K.failed=true;if(K.pv)K.pv.hidden=true;}
  if(K.M){var sd=$('scoreDesc');if(sd){var F=facts(K.M);sd.textContent=(K.M.hasPiano?'피아노 반주 있음':'반주는 다른 파트 음으로')+' · '+F.meas+'마디 · 빠르기 '+F.bpm;}} 
  if(K.M){var sy=$('songSay');if(sy&&/팁/.test(sy.textContent))sy.textContent=partNow()+' 파트로 불러요.';} 
  return r;};
var _start=window.startSong;
window.startSong=function(){if(!K.M){if(K.failed){openSheet('악보를 노래방으로 만들지 못했어요','이 악보는 노래방으로 그리지 못했어요. 다른 곡을 골라 주세요.','','곡 고르기',function(){var sb=$('scoreBtn');if(sb)sb.click();});return;}return _start.apply(this,arguments);}  
  if(window.BCSound)try{BCSound.stop();}catch(e){}
  try{var c=ctx();if(c&&c.state!=='running')c.resume();}catch(e){}
  if(K.mode==='sing'&&(K.st==='play'||K.st==='load'))return;
  if(typeof resetSongFeedback==='function')try{resetSongFeedback();}catch(e){}
  if(K.checked!==K.M.id)openScr('check');else sing(0);};
var _stop=window.stopSong;
window.stopSong=function(){stopAllMine(false);return _stop?_stop.apply(this,arguments):undefined;};
if(typeof CTA!=='undefined'&&CTA.song){var _act=CTA.song.act;CTA.song.act=function(){if(!K.M)return _act.apply(this,arguments);window.startSong();};}
var _show=window.show;
if(_show)window.show=function(v){if(K.mode)closeScr();else if(curView()==='song'&&v!=='song'){stopAllMine(false);vClear();}var r=_show.apply(this,arguments);if(v==='song'&&K.M){setBtns();setTimeout(paintPv,0);}return r;};
var _stopAll=window.stopAll;if(_stopAll)window.stopAll=function(){stopAllMine(false);return _stopAll.apply(this,arguments);};
var _setPart=window.setPart;
 
if(_setPart)window.setPart=function(p){var before=partNow(),r=_setPart.apply(this,arguments);
  if(K.M){var now=partNow();if(now!==before){var sh=0;try{if(window.BCScoreX&&typeof BCScoreX.shiftFor==='function')sh=+BCScoreX.shiftFor(K.M.id,now)||0;}catch(e){}K.shiftUser=Math.max(-6,Math.min(6,Math.round(sh)));K.shiftUserT=0;}
    var was=K.st==='play'||K.st==='ex';if(K.st==='ex')stopExample();else if(was)pause();pickPart();refresh();var sy=$('songSay');if(sy&&partNow()!==before)sy.textContent=partNow()+' 파트로 불러요.';}return r;}; 
 
var rzT=0,lastWH='';function onRz(){clearTimeout(rzT);rzT=setTimeout(function(){if(!K.M)return;var wh=window.innerWidth+'x'+window.innerHeight;if(wh===lastWH)return;lastWH=wh;
  if(K.mode==='sing'){var b=visBeat();layoutSing(K.st==='play'?null:b);setTimeout(function(){if(K.mode==='sing')layoutSing(K.st==='play'?null:visBeat());},400); }else if(K.mode==='check')openScr('check');if(curView()==='song')paintPv();},180);}
window.addEventListener('resize',onRz);window.addEventListener('orientationchange',function(){lastWH='';onRz();}); 
document.addEventListener('visibilitychange',function(){if(document.hidden){if(LSN.kind==='rec'&&LSN.a&&!LSN.a.paused){LSN.a.pause();lsnPaint();} if(K.st==='play'||K.st==='load')pause();else if(K.st==='ex')stopExample();}});



 
function render(container,score,opts){opts=opts||{};var M=typeof score==='string'?parse(score,opts.name||''):score;if(!M||!M.seq)throw new Error('악보가 없어요');
  var pp=opts.part||partNow(),T=M.parts[pp]||(pp==='메조소프라노'?(M.parts['알토']||M.parts['소프라노']):null)||M.tracks[0];T=xform(T,+opts.shift||0,false);var mine=buildMine(M,T),W=opts.width||Math.floor(container.getBoundingClientRect().width)||340,N=opts.perLine||(W>=600?6:4),out=[],g0={top:G.top,bot:G.bot,lyr:G.lyr};geo(false);
  var Ls=breakLines(M,T,mine,W,N);if(opts.rows)Ls=Ls.slice(0,opts.rows);Ls.forEach(function(L,li){out.push(drawLine(M,T,mine,L,W,N,li===0));});
  G.top=g0.top;G.bot=g0.bot;G.lyr=g0.lyr;container.innerHTML='<div class="kr-static">'+out.join('')+'</div>';return M;}


var IC={
  play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.2v13.6L19.5 12z" fill="currentColor"/></svg>',
  pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.3" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.3" fill="currentColor"/></svg>',
  restart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.8v4.6h4.6"/></svg>',
  loop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 2.8l3 3-3 3"/><path d="M4.5 11V9.8a4 4 0 0 1 4-4h11"/><path d="M7.5 21.2l-3-3 3-3"/><path d="M19.5 13v1.2a4 4 0 0 1-4 4h-11"/></svg>',
  more:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.1" fill="currentColor"/><circle cx="12" cy="12" r="2.1" fill="currentColor"/><circle cx="19" cy="12" r="2.1" fill="currentColor"/></svg>',
  ex:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  ear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/></svg>',
  pron:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M9 4v2M6.5 6c.5 3.5 3 6 6 7.5M12 6c-.8 3.6-3.6 6.6-7 8"/><path d="M13 20l3.5-8 3.5 8M14.2 17.3h4.6"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
function rateTxt(r){return (r===1?'1':r===0.75?'0.75':r===0.5?'0.5':String(r))+'×';}
function rateLab(){var e=$('krSlow');if(!e)return;var t=rateTxt(K.rate);if(e.textContent!==t)e.textContent=t;e.setAttribute('aria-label','빠르기 '+t.replace('×','배')+' (누르면 바뀜)');e.setAttribute('aria-pressed',K.rate!==1?'true':'false');}
function ibtn(b,cls,icon,name){if(!b)return;b.className=cls;if(icon)b.innerHTML=icon;b.setAttribute('aria-label',name);b.setAttribute('data-name',name);}
function fb4Dom(d){var sg=d.querySelector('.kr-sing');if(!sg||sg.getAttribute('data-fb4'))return;sg.setAttribute('data-fb4','1');
  var top=sg.querySelector('.kr-top'),tb=document.createElement('div');tb.className='kr-tbar';
  var bk=document.createElement('button');bk.type='button';bk.id='krSingBack';ibtn(bk,'kr-ib kr-ibk',BACK,'나가기');
  var mo=document.createElement('button');mo.type='button';mo.id='krMore';ibtn(mo,'kr-ib',IC.more,'더보기');mo.setAttribute('aria-haspopup','dialog');
  top.parentNode.insertBefore(tb,top);tb.appendChild(bk);tb.appendChild(top);tb.appendChild(mo);
  var mode=sg.querySelector('.kr-mode'),scard=sg.querySelector('.kr-scard'),hd=document.createElement('div');hd.className='kr-hd';sg.insertBefore(hd,tb);hd.appendChild(tb);if(mode)hd.appendChild(mode); 
   
  var tp=document.createElement('div');tp.className='kr-tp';tp.setAttribute('role','group');tp.setAttribute('aria-label','재생 조작');
  var lp=$('krLoop'),rs=$('krRestart'),pl=$('krPlay'),sl=$('krSlow'),en=$('krEnd');
  ibtn(lp,'kr-ib kr-ibt',IC.loop,'지금 줄 반복');lp.setAttribute('data-name','줄 반복');ibtn(rs,'kr-ib kr-ibt',IC.restart,'처음부터');ibtn(pl,'kr-pp',IC.play,'재생');sl.className='kr-ib kr-ibt kr-rate';sl.setAttribute('data-name','빠르기');
  var L1=document.createElement('div');L1.className='kr-tps';L1.appendChild(lp);L1.appendChild(rs);
  var R1=document.createElement('div');R1.className='kr-tps';R1.appendChild(sl);
  tp.appendChild(L1);tp.appendChild(pl);tp.appendChild(R1);
  var bot=sg.querySelector('.kr-bot'),foot=sg.querySelector('.kr-foot');bot.insertBefore(tp,foot);
  if(en){en.className='kr-endb';en.setAttribute('data-name','끝내고 결과 보기');en.setAttribute('aria-label','끝내고 결과 보기');R1.appendChild(en);}
   
  var mv=document.createElement('div');mv.className='kr-more';mv.id='krMoreS';mv.hidden=true;
  mv.innerHTML='<div class="kr-mdim" data-x="1"></div><div class="kr-msheet" role="dialog" aria-modal="true" aria-label="더보기"><div class="kr-mhd"><b>더보기</b><button type="button" class="kr-ib kr-mx" data-x="1" aria-label="닫기">'+IC.x+'</button></div><div class="kr-mlist" id="krMList"></div></div>';
  d.appendChild(mv);var ml=mv.querySelector('#krMList');
  [['krEx',IC.ex],['krEar',IC.ear],['krPron',IC.pron]].forEach(function(a){var b=$(a[0]);if(!b)return;b.className='kr-mrow';var lab=a[0]==='krEar'?'이어폰 끼고 불러요':a[0]==='krPron'?'발음 보기':(b.textContent||'예시 듣기');
    b.innerHTML=a[1]+'<span class="kr-mt">'+lab+'</span>'+(a[0]!=='krEx'?'<span class="kr-sw" aria-hidden="true"></span>':'');ml.appendChild(b);});
  mo.onclick=function(){bz();moreOpen(true);};
  mv.addEventListener('click',function(e){var t=e.target;if(t.closest&&t.closest('[data-x]')){moreOpen(false);return;}if(t.closest&&t.closest('#krEx'))moreOpen(false);});
  bk.onclick=function(){bz();singLeave();};
   
  [bk,mo,lp,rs,pl,sl,en].forEach(function(b){if(!b)return;var tm=0;
    b.addEventListener('pointerdown',function(){clearTimeout(tm);tm=setTimeout(function(){K.lpSup=true;showTag(b,1600);},450);});
    ['pointerup','pointerleave','pointercancel'].forEach(function(ev){b.addEventListener(ev,function(){clearTimeout(tm);});});
    b.addEventListener('contextmenu',function(e){e.preventDefault();});});
  d.addEventListener('pointerdown',function(){K.lpSup=false;},true); 
  d.addEventListener('click',function(e){if(K.lpSup){K.lpSup=false;e.stopPropagation();e.preventDefault();}},true);
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!mv.hidden){e.stopImmediatePropagation();moreOpen(false);}},true);
  rateLab();setBtns();}
function moreOpen(on){var mv=$('krMoreS');if(!mv)return;mv.hidden=!on;if(on){var c=mv.querySelector('.kr-mx');try{c.focus({preventScroll:true});}catch(e){}}else{try{$('krMore').focus({preventScroll:true});}catch(e){}}}
function showTag(b,ms,up){if(!K.scr||!b||b.hidden)return;var nm=b.getAttribute('data-name')||b.getAttribute('aria-label');if(!nm)return;var r=b.getBoundingClientRect();if(!r.width)return;
  var t=document.createElement('div');t.className='kr-tag';t.setAttribute('aria-hidden','true');t.textContent=nm;K.scr.appendChild(t);
  var w=t.getBoundingClientRect().width,x=Math.max(6,Math.min(window.innerWidth-w-6,r.left+r.width/2-w/2)),below=r.top<60;
  t.style.left=Math.round(x)+'px';t.style.top=Math.round(below?r.bottom+6:r.top-t.getBoundingClientRect().height-6-(up||0))+'px';
  setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);},ms||1600);}


var LSN={id:null,a:null,kind:'',sel:'',raf:0,blocked:false,ended:false,began:false};
 
function lsnKind(){if(!K.M)return'';if(exPick())return'rec';if(K.mine&&K.mine.notes.length)return'choir';return'';}
function lsnOpts(){var o=[];if(!K.M)return o;if(exPick())o.push(['rec','성악가']);if(K.mine&&K.mine.notes.length){o.push(['piano','반주만']);if(vocals().length>=2)o.push(['all','합창']);o.push(['mine','내 파트']);}return o;}
function lsnDef(){var o=lsnOpts();if(!o.length)return'';if(o[0][0]==='rec')return'rec';for(var i=0;i<o.length;i++)if(o[i][0]==='all')return'all';return'mine';}
function lsnMap(){var e=exPick(),S=window.BC_SINGSYNC,s=e&&S&&e.url?S[e.url]:null;return (s&&s.pts&&s.pts.length>1)?s.pts:null;}
function lsnT2B(t){var P=lsnMap(),n,a=0,z,m;if(!P)return Math.max(0,beatOfSec(t));n=P.length;z=n-1;if(t<=P[0][0])return P[0][1];if(t>=P[n-1][0])return P[n-1][1];while(z-a>1){m=(a+z)>>1;if(P[m][0]<=t)a=m;else z=m;}return P[a][1]+(P[z][1]-P[a][1])*(t-P[a][0])/Math.max(1e-6,P[z][0]-P[a][0]);}
function lsnB2T(b){var P=lsnMap(),n,a=0,z,m;if(!P)return Math.max(0,secOf(b));n=P.length;z=n-1;if(b<=P[0][1])return P[0][0];if(b>=P[n-1][1])return P[n-1][0];while(z-a>1){m=(a+z)>>1;if(P[m][1]<=b)a=m;else z=m;}return P[a][0]+(P[z][0]-P[a][0])*(b-P[a][1])/Math.max(1e-6,P[z][1]-P[a][1]);}
function lsnChips(){var w=$('krLsnC');if(!w)return;var o=lsnOpts(),h=o.map(function(x){return '<button type="button" class="kr-lsnc" data-m="'+x[0]+'" aria-pressed="'+(LSN.sel===x[0]?'true':'false')+'">'+x[1]+'</button>';}).join('');if(w._h!==h){w._h=h;w.innerHTML=h;}w.hidden=o.length<2;}
function lsnTitle(){var t=$('krLsnT');if(!t)return;var s=LSN.sel,e=s==='rec'?exPick():null,who=e&&e.credit?String(e.credit).split(',')[0].split('·')[0].replace(/\(.*?\)/g,'').trim():'';
  t.textContent=s==='rec'?(who?who+' 노래':'성악가 녹음'):s==='piano'?'반주만 듣기':s==='mine'?'내 파트 듣기':'합창으로 듣기';}
function lsnSet(m){if(!K.M||m===LSN.sel)return;var was=lsnPlaying(),b=0;
  if(LSN.sel==='rec'){var a=LSN.a;if(a){b=lsnT2B(+a.currentTime||0);try{a.pause();}catch(er){}}}else{b=K.demo&&K.st==='play'?Math.max(0,visBeat()):K.pauseB;if(K.demo)stopExample(true);}
  if(LSN.ended){b=0;LSN.ended=false;}LSN.sel=m;LSN.kind=m==='rec'?'rec':'choir';
  if(m==='rec'){lsnAud();var t=lsnB2T(b),a2=LSN.a;if(a2){if(a2.readyState>=1){try{a2.currentTime=t;}catch(er){}}else a2._seek=t;}}else{K.pauseB=Math.max(0,Math.min(b,K.M.total-0.01));}
  LSN.began=true;lsnChips();lsnTitle();if(was)lsnPlay();else lsnPaint();}
function lsnAud(){var e=exPick(),a=LSN.a;if(!e)return null;
  if(!a||a._u!==e.url){lsnKill();a=LSN.a=new Audio(e.url);a._u=e.url;a.preload='auto';
    a.onloadedmetadata=function(){if(a._seek!=null){try{a.currentTime=a._seek;}catch(er){}a._seek=null;}};
    a.onended=function(){if(LSN.a===a){LSN.ended=true;lsnPaint();}};
    a.onerror=function(){if(LSN.a!==a)return;lsnKill();LSN.err=true;lsnPaint();};}
  return a;}
function lsnDom(){var b=$('krLsn');if(b)return b;var sec=K.scr&&K.scr.querySelector('.kr-check');if(!sec)return null;
  b=document.createElement('div');b.className='kr-lsn';b.id='krLsn';b.hidden=true;
  b.innerHTML='<div class="kr-lsncs" id="krLsnC" role="group" aria-label="듣기 방식"></div><button type="button" class="kr-lsnb" id="krLsnB" aria-label="듣기">'+IC.play+'</button><div class="kr-lsnr"><p class="kr-lsnt" id="krLsnT"></p><div class="kr-lsnp" aria-hidden="true"><i id="krLsnP"></i></div><p class="kr-lsnm" id="krLsnM"></p></div>';
  var card=sec.querySelector('.kr-card');sec.insertBefore(b,card?card.nextSibling:null);
  $('krLsnB').onclick=function(){bz();lsnToggle();};$('krLsnC').onclick=function(ev){var t=ev.target&&ev.target.closest?ev.target.closest('.kr-lsnc'):null;if(!t)return;bz();lsnSet(t.getAttribute('data-m'));};return b;}
function lsnOnCheck(){var b=lsnDom();if(!b||!K.M)return;var k=lsnKind();b.hidden=!k;if(K.scr)K.scr.setAttribute('data-lsn',k||'');if(!k){lsnStop();return;}
  if(LSN.id!==K.M.id){LSN.id=K.M.id;lsnStop();LSN.sel=lsnDef();lsnChips();lsnTitle();if(window.BC_LSN_AUTO)lsnPlay(); }else{var ok=lsnOpts().some(function(x){return x[0]===LSN.sel;});if(!ok)LSN.sel=lsnDef();lsnChips();lsnTitle();}
  lsnLoop();}
function lsnPlaying(){if(LSN.kind==='rec'){var a=LSN.a;return !!(a&&!a.paused&&!a.ended);}return !!(K.demo&&(K.st==='play'||K.st==='load'));}
function lsnPlay(){if(!K.M)return;if(!LSN.sel)LSN.sel=lsnDef();var k=LSN.sel==='rec'?'rec':LSN.sel?'choir':'';LSN.kind=k;LSN.blocked=false;var c=null;try{c=ctx();if(c&&c.state!=='running')c.resume();}catch(er){}
  if(k==='rec'){var a=lsnAud();if(!a)return;
    if(LSN.ended||a.ended){try{a.currentTime=0;}catch(er){}}LSN.ended=false;LSN.err=false;LSN.began=true;
    var p=a.play();if(p&&p.then)p.then(function(){lsnPaint();},function(){if(LSN.a!==a)return;LSN.blocked=true;lsnPaint();});}
  else if(k==='choir'){var b0=LSN.began&&!LSN.ended&&K.pauseB>0&&K.pauseB<K.M.total-0.01?K.pauseB:0;LSN.ended=false;LSN.began=true;startDemo(b0,LSN.sel==='rec'?true:LSN.sel);
    setTimeout(function(){if(c&&c.state!=='running'&&LSN.kind==='choir'){LSN.blocked=true;if(K.demo)stopExample(true);lsnPaint();}},600);}
  lsnPaint();}
function lsnToggle(){if(lsnPlaying()){if(LSN.kind==='rec')LSN.a.pause();else stopExample();lsnPaint();return;}lsnPlay();}
function lsnKill(){var a=LSN.a;LSN.a=null;if(a){try{a.pause();a.removeAttribute('src');a.load();}catch(e){}}}
function lsnStop(){lsnKill();LSN.began=false;LSN.ended=false;LSN.blocked=false;if(LSN.raf){cancelAnimationFrame(LSN.raf);LSN.raf=0;}}
function lsnLoop(){if(LSN.raf)return;var f=function(){LSN.raf=0;if(!K.scr||K.scr.hidden||K.mode!=='check')return;lsnPaint();LSN.raf=requestAnimationFrame(f);};LSN.raf=requestAnimationFrame(f);}
function lsnPaint(){var bt=$('krLsnB');if(!bt||!K.M)return;var on=lsnPlaying(),blk=LSN.blocked&&!on;
  var ic=on?'p':'s';if(bt.getAttribute('data-ic')!==ic){bt.setAttribute('data-ic',ic);bt.innerHTML=on?IC.pause:IC.play;bt.setAttribute('aria-label',on?'멈춤':'듣기');}
  bt.classList.toggle('kr-blink',blk);
  var cur=0,tot=0;if(LSN.kind==='rec'){var a=LSN.a;tot=a&&isFinite(a.duration)?a.duration:0;cur=a?(a.currentTime||0):0;if(!(tot>0))tot=(exPick()||{}).len||0;}
  else{tot=secOf(K.M.total);cur=secOf(K.demo&&K.st==='play'?Math.max(0,visBeat()):(LSN.began?K.pauseB:0));}
  if(LSN.ended)cur=tot;var pr=$('krLsnP');if(pr)pr.style.width=(tot>0?Math.min(100,cur/tot*100):0).toFixed(1)+'%';
  var m=LSN.err?'녹음을 불러오지 못했어요':blk?'눌러서 듣기':LSN.ended?'다 들었어요 · 이제 불러 봐요':(mmss(cur)+(tot?' / '+mmss(tot):''));
  var me=$('krLsnM');if(me&&me.textContent!==m)me.textContent=m;}
 
function singLeave(){moreOpen(false);clearTimeout(K.hintT);var h=$('krHint');if(h)h.hidden=true;if(K.scr)K.scr.querySelectorAll('.kr-tag').forEach(function(t){t.parentNode.removeChild(t);});
  closeScr();if(curView()!=='song'&&typeof window.show==='function')window.show('song');}
 
function fb4First(){if(LS.get('bc3_kr_fb4hint',false))return;LS.set('bc3_kr_fb4hint',true);
  var st=$('krStage');if(!st)return;var h=$('krHint');if(!h){h=document.createElement('p');h.className='kr-hint';h.id='krHint';h.setAttribute('role','status');
    h.innerHTML='<i class="g"></i>맞으면 초록 · <i class="b"></i>틀리면 빨강';st.appendChild(h);}
  h.hidden=false;clearTimeout(K.hintT);K.hintT=setTimeout(function(){h.hidden=true;},3000);
  setTimeout(function(){['krLoop','krRestart','krPlay','krSlow','krEnd'].forEach(function(id,i){showTag($(id),2900,i%2?30:0);});},120);} 


var TM_TOL_B=0.25,TM_TOL_S=0.15;
function tmReset(){(K.lines||[]).forEach(function(L){L.tmBox=[];if(L.tr)[].slice.call(L.tr.querySelectorAll('.kr-tm')).forEach(function(g){g.parentNode.removeChild(g);});});K.tmH=[];K.tmK=null;K.tmLb=null;K.tmTok=K.tok;K.tmOff=[];if(!K.tmJ)K.tmJ={};}
function tmFrame(f,t,b,sp,ear){var N=K.mine&&K.mine.notes;if(!N||!N.length)return;
  if(K.tmTok!==K.tok||K.tmH==null||(K.tmLb!=null&&b<K.tmLb-0.3)){var J=K.tmJ;tmReset();K.tmJ=J||{};}K.tmLb=b;
  var v=!!(f&&f.voiced&&f.f0>=KR_F0MIN),m=v?69+12*Math.log2(f.f0/440):null;
  if(v&&!ear&&isEcho(t,m,f))v=false;
  var H=K.tmH;H.push({t:t,b:b,v:v,m:m});if(H.length>80)H.shift();
  if(v){var kk=noteIdx(b);if(kk>=0&&b<N[kk].b+N[kk].d&&b>=N[kk].b+0.6/sp){ var dv=m-N[kk].m;if(Math.abs(dv)<=3){K.tmOff.push(dv);if(K.tmOff.length>30)K.tmOff.shift();}}}
  if(K.tmK==null){var k0=0;while(k0<N.length&&N[k0].b<b+Math.max(0.5,0.35/sp))k0++; K.tmK=k0;}
  var off=K.tmOff.length>=5?medOf(K.tmOff):0,guard=0;
  while(K.tmK<N.length&&guard++<8){var k=K.tmK,n=N[k],pv=N[k-1],nx=N[k+1],E=Math.max(0.5,0.35/sp),Lw=Math.max(0.75,0.6/sp);
    var rest=!pv||n.b-(pv.b+pv.d)>=0.25;
    if(!rest&&Math.abs(n.m-pv.m)<0.5){K.tmK++;continue;} 
    var tA=n.b-E;if(pv)tA=Math.max(tA,pv.b+pv.d*(rest?0.6:0.5));var tB=n.b+Lw;if(nx)tB=Math.min(tB,nx.b+nx.d*0.5);
    if(b<tA)break;
    var on=null;for(var i=1;i<H.length-1;i++){var h=H[i];if(h.b<tA-1e-6||h.b>tB)continue;if(!h.v||!H[i+1].v)continue;
      if(rest){if(!H[i-1].v){on=h;break;}}
      else{var tg=n.m+off,pg=pv.m+off,ok=function(x){return x.m!=null&&Math.abs(x.m-tg)<=0.75&&Math.abs(x.m-tg)<Math.abs(x.m-pg);};if(ok(h)&&ok(H[i+1])&&!ok(H[i-1])){on=h;break;}}}
    if(on){var ds=(on.b-n.b)*sp,tol=Math.max(TM_TOL_B*sp,TM_TOL_S),q=ds<-tol?'e':ds>tol?'l':'ok';K.tmJ[k]={d:Math.round(ds*1000)/1000,q:q};if(q!=='ok')tmMark(k,q);K.tmK++;continue;}
    if(b>tB+0.12/sp){K.tmK++;continue;} 
    break;}}
function tmMark(k,q){var n=K.mine.notes[k],L=null;for(var i=0;i<K.lines.length;i++)if(n.b>=K.lines[i].b0-1e-6&&n.b<K.lines[i].b1-1e-6){L=K.lines[i];break;}if(!L||!L.tr)return;
  var x=null;for(var j=0;j<L.meas.length;j++){var mm=L.meas[j];if(n.b>=mm.b0-1e-6&&n.b<mm.b0+mm.len-1e-6){x=xAtM(mm,n.b-mm.b0);break;}}if(x==null)return;
  var big=q==='e'?'빨라요 ◀':'▶ 늦어요',sm=q==='e'?'◀':'▶',hgt=20,Wd=K.W||300,B=L.tmBox||(L.tmBox=[]),pick=null;
  function fit(t){var w=textW0(t)+14,xx=Math.max(1,Math.min(Wd-w-1,x-w/2));for(var yy=1;yy<=23;yy+=22){var hit=false;for(var i=0;i<B.length;i++){var o=B[i];if(o.y===yy&&xx<o.x+o.w+2&&o.x<xx+w+2){hit=true;break;}}if(!hit)return{t:t,w:w,x:xx,y:yy};}return null;}
  var lb=B.length?B[B.length-1]:null,same=lb&&lb.q===q&&x-lb.cx<90; 
  pick=(same?null:fit(big))||fit(sm);if(!pick)return;B.push({x:pick.x,w:pick.w,y:pick.y,q:q,cx:x});var txt=pick.t,w=pick.w,xx=pick.x,y=pick.y;
  var g=document.createElementNS(SVGNS,'g');g.setAttribute('class','kr-tm kr-tm-'+q);g.setAttribute('data-b',String(n.b));
  g.innerHTML='<rect x="'+f1(xx)+'" y="'+y+'" width="'+f1(w)+'" height="'+hgt+'" rx="10"/><text x="'+f1(xx+w/2)+'" y="'+(y+15)+'">'+txt+'</text>';L.tr.appendChild(g);}
function tmResult(mic){var e=$('krTmRes');if(!e){var a=$('krEval2');if(!a)return;e=document.createElement('p');e.className='kr-sub kr-tmres';e.id='krTmRes';a.parentNode.insertBefore(e,a.nextSibling);}
  var J=K.tmJ||{},n=0,ok=0,el=0,la=0;Object.keys(J).forEach(function(k){n++;if(J[k].q==='ok')ok++;else if(J[k].q==='e')el++;else la++;});
  if(!mic||n<4){e.hidden=true;e.textContent='';return;}
  e.hidden=false;e.textContent='박자 맞음 '+Math.round(ok/n*100)+'%'+(la>el&&la>=2?' · 늦게 들어간 음이 많아요':el>la&&el>=2?' · 일찍 들어간 음이 많아요':'');}
window.BCKaraoke={_re:RE,
  render:render,parse:parse,facts:function(x){var M=typeof x==='string'?parse(x,''):x;return M&&M.seq?facts(M):null;},
  check:function(){if(!K.M)return false;K.checked=null;return window.BCKaraoke.open();}, 
  open:function(){if(!K.M)return false;if(curView()!=='song'&&typeof window.show==='function'){if(typeof window.stopAll==='function')window.stopAll();window.show('song');}window.startSong();return true;},
  close:function(){closeScr();},
  play:function(){if(K.M&&K.st!=='play')toggle();},pause:pause,restart:restart,setRate:setRate,toggleLoop:toggleLoop,sing:sing,end:function(){endSong(false);},
  setShift:function(n){n=Math.max(-6,Math.min(6,Math.round(+n||0)));K.shiftUser=n;K.shiftUserT=Date.now();if(K.M){var was=K.st==='play';if(was)pause();pickPart();refresh();}return n;},
  

  setExample:function(songId,o){if(!songId)return;var L=EX[songId]||[],pk=o&&o.part?partKey(o.part):'';
    if(!o||!o.url)L=(o&&o.part)?L.filter(function(x){return x.part!==pk;}):[];
    else{var e={url:String(o.url),credit:o.credit?String(o.credit):'',offset:+o.offset||0,bpm:+o.bpm||0,part:pk,rk:(typeof o.rk==='number'&&isFinite(o.rk))?o.rk:null,len:+o.len>0?+o.len:0,src:/^https?:\/\//i.test(o.src||'')?String(o.src):''};L=L.filter(function(x){return pk?x.url!==e.url:!!x.part;});L.push(e);}
    if(L.length)EX[songId]=L;else delete EX[songId];
    if(K.M&&K.M.id===songId){if(K.mode==='sing')layoutSing(K.pauseB);else if(K.mode==='check')exCard();}},
   
  exampleFor:function(songId,p){var e=exPick(songId,p);if(!e)return{kind:'app',part:'',other:false};return{kind:isOld(e)?'old':'rec',part:e.part,other:!!(e.part&&e.part!==partKey(p||partNow())),credit:e.credit,rk:e.rk==null?null:e.rk};},
  examples:function(songId){return (EX[songId]||[]).map(function(x){return{url:x.url,credit:x.credit,part:x.part};});},
  state:K};
K.audT=audT;K.beat=function(){return visBeat();};K.vc=VC;K.artOf=artOf;K.vEnv=vEnv;
})();
