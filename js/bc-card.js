

(function(){
'use strict';
var PREP = ['breath', 'straw', 'hum', 'trill', 'jaw', 'think'];
 
var TH = [['#A9CBEF'], ['#FDCFB0', '80% 40%'], ['#BBE1C4', '62% 40%'], ['#FFEBB6'], ['#D6C6E6'], ['#FDCCCB', '88% 40%']];
var PR = { song:['#CCE5F6'], lesson:['#B0DBBF'], voice:['#FEDAC1'], sound:['#D3BDE8'], vibrato:['#FBE4A5'], resonance:['#FDC4C5'], larynx:['#DFCBE6'] };
var PT = ['#BCD6F3', '#FDD3B6', '#D9C9EC', '#C4E3CE', '#FFE6AE', '#FCCFCD'];
var V = '?v=1';  

function who(){ try { return BCChar.who(); } catch(e){ return 'bf'; } }
function lists(){
  return { theory:document.querySelector('#view-theory .sess-list'), practice:document.querySelector('#view-practice .plist'), neck:document.querySelector('#bcPrep .bcp-list') };
}
 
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
    im.addEventListener('load', function(){ el.classList.add('bcard'); if (el.parentNode) el.parentNode.classList.add('bchas');  box.classList.add('ok'); fit(); });
    im.addEventListener('error', function(){ el.classList.remove('bcard'); box.classList.remove('ok'); im.removeAttribute('src');  var pl = el.parentNode; if (pl && !pl.querySelector('.bcard')) pl.classList.remove('bchas'); fit(); });
  }
  im = box.firstChild;
  if (im.getAttribute('src') === s[0]) return;
  box.style.background = s[1]; el.style.setProperty('--bcard', s[1]); if (s[2]) im.style.objectPosition = s[2];
  im.src = s[0];
}
function each(list, f){ if (list) [].forEach.call(list.children, f); }
function dressAll(){ var L = lists(), k; for (k in L) each(L[k], dress); }

 
function fitOne(list){
  if (!list || !list.offsetParent) return;
  var on = list.querySelector('.bcard'); if (!on){ if (list.getAttribute('data-bcfit')){ list.style.height = ''; list.removeAttribute('data-bcfit'); } return; }
  list.style.height = 'auto';
  var top = list.getBoundingClientRect().top + (window.scrollY || 0), bottom = innerHeight, t = document.querySelector('.tabbar'), c = list.closest('#view-neck') ? document.querySelector('#ctaBtn') : null, r;  
  if (t && t.offsetParent !== null || t && getComputedStyle(t).position === 'fixed'){ r = t.getBoundingClientRect(); if (r.height > 0 && r.top > innerHeight * 0.5 && r.width > innerWidth * 0.5) bottom = r.top; }
  if (c && (r = c.getBoundingClientRect()).height > 0 && r.top > innerHeight * 0.4 && getComputedStyle(c).visibility !== 'hidden' && c.getClientRects().length) bottom = Math.min(bottom, r.top);
  var cs = getComputedStyle(list), cols = (cs.gridTemplateColumns || '').split(' ').length || 1, gap = parseFloat(cs.rowGap) || 12, n = 0;
  each(list, function(e){ if (e.offsetParent) n += Math.min(cols, Math.round((e.getBoundingClientRect().width + gap) / ((list.clientWidth + gap) / cols)) || 1) ; });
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
 
function start(){ if (navigator.connection && navigator.connection.saveData) return;   setTimeout(function(){ try { dressAll(); } catch(e){} }, 900); }
if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
window.BCCard = { refresh:function(){ dressAll(); fit(); }, fit:fit };
})();
