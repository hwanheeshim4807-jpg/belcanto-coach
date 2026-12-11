/* 성악가 예시 녹음 (총괄 12-11) — 자유 이용 허락(CC BY / CC BY-SA)이 확인된 녹음만. 출처: Wikimedia Commons 설명 페이지.
   옛 음반(저작인접권 불확실)·상업 음반은 넣지 않음. 녹음이 없는 곡은 '예시 듣기' 단추가 숨겨짐. */
(function(){
  var L=[
    ['schubert_an_die_musik','audio/singers/an_die_musik_poupin.mp3','Adrien Poupin(노래)·Armelle Mathis(피아노), CC BY 3.0, Wikimedia Commons'],
    ['schubert_wandrers_nachtlied','audio/singers/wandrers_nachtlied_garcia.mp3','Belén García(노래)·Esther Vilar(피아노), CC BY-SA 4.0, Wikimedia Commons'],
    ['schubert_ave_maria','audio/singers/ave_maria_fayne.mp3','Dorothea Fayne(노래)·Uwe Streibel(피아노), CC BY 3.0, Wikimedia Commons · 녹음은 G장조로 옮겨 부름']
  ];
  function reg(){if(!window.BCKaraoke||!BCKaraoke.setExample)return false;L.forEach(function(x){BCKaraoke.setExample(x[0],{url:x[1],credit:x[2]});});return true;}
  if(!reg())document.addEventListener('DOMContentLoaded',reg);
})();
