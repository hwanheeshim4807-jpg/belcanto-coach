

(function(){
   
var L=[
     
    ['dicapua_o_sole_mio','audio/singers/o_sole_mio_caruso.mp3','Enrico Caruso(테너)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1916년 녹음이라 소리가 거칠 수 있어요','tenor',null,192.5],
    ['bizet_habanera','audio/singers/habanera_calve.mp3','Emma Calvé(카르멘 역)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1916년 녹음이라 소리가 거칠 수 있어요','alto',null,155.6],
    ['bizet_toreador','audio/singers/toreador_degogorza.mp3','Emilio de Gogorza(바리톤)·합창·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1906년 녹음이라 소리가 거칠 수 있어요','bass',null,144.4],
     
    ['schubert_wandrers_nachtlied','audio/singers/wandrers_nachtlied_garcia.mp3','Belén García(노래)·Esther Vilar(피아노), CC BY-SA 4.0, 저작자 Associació Franz Schubert, Wikimedia Commons','soprano',0,109.1,'https://commons.wikimedia.org/wiki/File:Schubert-Wandrers_Nachtlied_II-D_768-Belen_Garcia-Esther_Vilar-2023.ogg'],
    ['schubert_ave_maria','audio/singers/ave_maria_fayne.mp3','Dorothea Fayne(노래)·Uwe Streibel(피아노), CC BY 3.0, Wikimedia Commons · 녹음은 G장조로 옮겨 부름','soprano',-3,366.1,'https://commons.wikimedia.org/wiki/File:Franz_Schubert_-_Ellens_dritter_Gesang.oga'],
    ['hahn_heure_exquise','audio/singers/heure_exquise_teyte.mp3','Maggie Teyte(노래)·피아노, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음은 내림라장조로 옮겨 부름 · 1913년 녹음이라 소리가 거칠 수 있어요','soprano',2,156.5],
    ['gounod_serenade','audio/singers/serenade_farrar.mp3','Geraldine Farrar(노래)·오케스트라 반주(플루트·하프), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 영어 가사로 부름 · 녹음은 악보보다 낮은 조로 옮겨 부름 · 1916년 녹음이라 소리가 거칠 수 있어요','soprano',3,184.9],
     
    ['brahms_wiegenlied','audio/singers/wiegenlied_schumannheink.mp3','Ernestine Schumann-Heink(콘트랄토), 퍼블릭 도메인(PD-old), Wikimedia Commons · 1915년 녹음이라 소리가 거칠 수 있어요','alto',0,110.4],
    ['schubert_forelle','audio/singers/forelle_schumannheink.mp3','Ernestine Schumann-Heink(콘트랄토)·Katharina Hoffmann(피아노), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1911년 녹음이라 소리가 거칠 수 있어요','alto',-2,109.8],
    ['schumann_ich_grolle_nicht','audio/singers/ich_grolle_nicht_gervillereache.mp3','Jeanne Gerville-Réache(콘트랄토)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음은 악보보다 낮은 조로 옮겨 부름 · 1911년 녹음이라 소리가 거칠 수 있어요','alto',-2,155.2],
    ['bishop_home_sweet_home','audio/singers/home_sweet_home_ebaker.mp3','Elsie Baker(콘트랄토), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음은 라장조로 옮겨 부름 · 1914년 녹음이라 소리가 거칠 수 있어요','alto',-2,163.1],
     
    ['schubert_an_die_musik','audio/singers/an_die_musik_poupin.mp3','Adrien Poupin(노래)·Armelle Mathis(피아노), CC BY 3.0, Wikimedia Commons','tenor',0,153.7,'https://commons.wikimedia.org/wiki/File:An_die_Musik_(Schubert_D.547).ogg'],
    ['tosti_ideale','audio/singers/ideale_caruso.mp3','Enrico Caruso(테너), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음 조는 악보와 다를 수 있어요 · 1906년 녹음이라 소리가 거칠 수 있어요','tenor',0,194.8],
    ['schubert_staendchen','audio/singers/staendchen_reimers.mp3','Paul Reimers(테너), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음 조는 악보와 조금 다를 수 있어요 · 1914년 녹음이라 소리가 거칠 수 있어요','tenor',1,248.6],
    ['schubert_das_wandern','audio/singers/das_wandern_joern.mp3','Karl Jörn(테너), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1915년 녹음이라 소리가 거칠 수 있어요','tenor',null,160.8],
     
    ['beethoven_ehre_gottes','audio/singers/ehre_gottes_schorr.mp3','Friedrich Schorr(베이스바리톤)·오케스트라 반주, 퍼블릭 도메인(Public Domain Mark 1.0), Internet Archive · 녹음은 가장조로 옮겨 부름 · 1924년 녹음이라 소리가 거칠 수 있어요','bass',-3,162.3],
    ['schubert_lindenbaum','audio/singers/lindenbaum_vanrooy.mp3','Anton van Rooy(베이스바리톤)·피아노, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1909년 녹음이라 소리가 거칠 수 있어요','bass',0,226.1],
    ['schumann_widmung','audio/singers/widmung_fanning.mp3','Cecil Fanning(바리톤)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1911년 녹음이라 소리가 거칠 수 있어요','bass',0,138.6],
    ['schubert_staendchen','audio/singers/staendchen_heinemann.mp3','Alexander Heinemann(바리톤)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음 조는 악보와 다를 수 있어요 · 1911년 녹음이라 소리가 거칠 수 있어요','bass',-4,256.1]
  ];
  function reg(){if(!window.BCKaraoke||!BCKaraoke.setExample)return false;L.forEach(function(x){BCKaraoke.setExample(x[0],{url:x[1],credit:x[2],part:x[3],rk:x[4],len:x[5],src:x[6]});});return true;}
  if(!reg())document.addEventListener('DOMContentLoaded',reg);
})();
