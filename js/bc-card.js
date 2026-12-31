/* 12-23(사용자): 이론·연습·준비 고르기 카드를 그림 카드로 — 세 탭이 준비 캐릭터와 같은 입체 그림체
   - 이론: 고른 선생님(ef·em·bf·bm)이 주제를 보여 줌 img/card/th<0~5>_<who>.webp
   - 연습: 같은 질감의 도구 img/card/pr_<화면>.webp
   - 준비: 이미 있는 캐릭터 자세 img/char/<who>_<자세>.webp
   - 그림을 못 받으면 그 카드만 예전 아이콘 카드로 남음(bcard 표시를 안 붙임)
   - 카드가 큰 단추·탭바 위까지 채워 아래 빈 곳이 남지 않게 높이를 맞춤(이론 목록의 옛 fitList는 이 파일이 대신함) */
(function(){
'use strict';
var PREP = ['breath', 'straw', 'hum', 'trill', 'jaw', 'think'];
/* 바탕색 = 그림 가장자리 색. pos = 잘릴 때 보일 자리 */
var TH = [['#A9CBEF'], ['#FDCFB0', '80% 40%'], ['#BBE1C4', '62% 40%'], ['#FFEBB6'], ['#D6C6E6'], ['#FDCCCB', '88% 40%']];
var PR = { song:['#CCE5F6'], lesson:['#B0DBBF'], voice:['#FEDAC1'], sound:['#D3BDE8'], vibrato:['#FBE4A5'], resonance:['#FDC4C5'], larynx:['#DFCBE6'] };
var PT = ['#BCD6F3', '#FDD3B6', '#D9C9EC', '#C4E3CE', '#FFE6AE', '#FCCFCD'];
var V = '?v=1'; /* 그림을 바꾸면 올림 */

function who(){ try { return BCChar.who(); } catch(e){ return 'bf'; } }
function lists(){
  return { theory:document.querySelector('#view-theory .sess-list'), practice:document.querySelector('#view-practice .plist'), neck:document.querySelector('#bcPrep .bcp-list') };
}
/* 카드마다 [그림 주소, 바탕색, 자리, 종류] */
function spec(el){
  var w = who(), k, go;
  if ((k = el.getAttribute('data-th')) !== null && TH[+k]) return ['img/card/th' + (+k) + '_' + w + '.webp' + V, TH[+k][0], TH[+k][1], 'th'];
  if (el.classList.contains('bcp-item')){ k = el.classList.contains('bcp-knowrow') ? 5 : +el.getAttribute('data-bcp'); return ['img/char/' + w + '_' + PREP[k] + '.webp', PT[k], '', 'ch']; }
  if ((go = el.getAttribute('data-go')) && PR[go]) return ['img/card/pr_' + go + '.webp' + V, PR[go][0], '', 'pr'];
  return null;
}
function dress(el){
  var s = spec(el); if (!s) return;
  el.classList.toggle('bcdone', !!el.querySelector('.v13-thdone'));
  var box = el.querySelector('.bcard-im'), im;
  if (!box){
    box = document.createElement('span'); box.className = 'bcard-im bcard-' + s[3]; box.setAttribute('aria-hidden', 'true');
    im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.draggable = false; box.appendChild(im); el.insertBefore(box, el.firstChild);
    im.addEventListener('load', function(){ el.classList.add('bcard'); if (el.parentNode) el.parentNode.classList.add('bchas');/* :has()를 모르는 옛 사파리용 */ box.classList.add('ok'); fit(); });
    im.addEventListener('error', function(){ el.classList.remove('bcard'); box.classList.remove('ok'); im.removeAttribute('src');/* 다음에 이 탭을 열 때 다시 받음 */ var pl = el.parentNode; if (pl && !pl.querySelector('.bcard')) pl.classList.remove('bchas'); fit(); });
  }
  im = box.firstChild;
  if (im.getAttribute('src') === s[0]) return;
  box.style.background = s[1]; el.style.setProperty('--bcard', s[1]); if (s[2]) im.style.objectPosition = s[2];
  im.src = s[0];
}
function each(list, f){ if (list) [].forEach.call(list.children, f); }
function dressAll(){ var L = lists(), k; for (k in L) each(L[k], dress); }

/* 높이: 카드가 큰 단추(준비) 또는 탭바 위까지. 너무 커지지도(한 줄 440) 글이 눌리지도(최소) 않게 */
function fitOne(list){
  if (!list || !list.offsetParent) return;
  var on = list.querySelector('.bcard'); if (!on){ if (list.getAttribute('data-bcfit')){ list.style.height = ''; list.removeAttribute('data-bcfit'); } return; }
  list.style.height = 'auto';
  var top = list.getBoundingClientRect().top + (window.scrollY || 0), bottom = innerHeight, t = document.querySelector('.tabbar'), c = list.closest('#view-neck') ? document.querySelector('#ctaBtn') : null, r; /* 큰 단추는 준비에만 있음 */
  if (t && t.offsetParent !== null || t && getComputedStyle(t).position === 'fixed'){ r = t.getBoundingClientRect(); if (r.height > 0 && r.top > innerHeight * 0.5 && r.width > innerWidth * 0.5) bottom = r.top; }
  if (c && (r = c.getBoundingClientRect()).height > 0 && r.top > innerHeight * 0.4 && getComputedStyle(c).visibility !== 'hidden' && c.getClientRects().length) bottom = Math.min(bottom, r.top);
  var cs = getComputedStyle(list), cols = (cs.gridTemplateColumns || '').split(' ').length || 1, gap = parseFloat(cs.rowGap) || 12, n = 0;
  each(list, function(e){ if (e.offsetParent) n += Math.min(cols, Math.round((e.getBoundingClientRect().width + gap) / ((list.clientWidth + gap) / cols)) || 1)/* bc-72: 여러 칸 카드는 사이 간격까지 셈 */; });
  var rows = Math.ceil(n / cols), h = Math.floor(bottom - top - 16), min = rows * 104 + (rows - 1) * gap, max = rows * 440 + (rows - 1) * gap;
  list.style.height = Math.max(min, Math.min(h, max)) + 'px'; list.setAttribute('data-bcfit', '1');
}
var raf = 0;
function fit(){ if (raf) return; raf = requestAnimationFrame(function(){ raf = 0; var L = lists(), k; for (k in L) try { fitOne(L[k]); } catch(e){} try { if (window.BCFit) BCFit.check(); } catch(e2){} }); }

var _show = window.show;
if (typeof _show === 'function') window.show = function(name){
  var r = _show.apply(this, arguments);
  if (name === 'theory' || name === 'practice' || name === 'neck'){ try { dressAll(); var L = lists(); fitOne(name === 'theory' ? L.theory : name === 'practice' ? L.practice : L.neck); } catch(e){} fit(); }
  return r;
};
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', function(){ setTimeout(fit, 250); });
/* 첫 화면이 다 뜬 뒤 미리 받아 둠 */
function start(){ if (navigator.connection && navigator.connection.saveData) return; /* 통신 절약이면 그 탭을 열 때 받음 */ setTimeout(function(){ try { dressAll(); } catch(e){} }, 900); }
if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
window.BCCard = { refresh:function(){ dressAll(); fit(); }, fit:fit };
})();
