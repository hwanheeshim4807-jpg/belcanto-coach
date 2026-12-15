/* 성악가 예시 녹음 (총괄 12-11) — 미국에서도 자유 이용이 확실한 것만: CC BY / CC BY-SA 현대 녹음, 또는 1926년 전에 발표된 녹음(미국 PD, 원본 페이지에 PD 표시).
   출처: Wikimedia Commons 설명 페이지, Internet Archive 항목 페이지(라이선스 칸), 미 의회도서관 National Jukebox(archive.org loc-jukebox-* 사본).
   L 항목 = [곡 id, 파일 경로, 출처 글, 파트, 녹음 조]. 파트는 'soprano'|'alto'|'tenor'|'bass' (바리톤은 bass 묶음).
   녹음 조 = 악보(index.json key)보다 반음 몇 개 위(+)·아래(-)인지(옥타브는 뺌). 출처에 적힌 조로 셈('언저리'는 어림). 모르면 null(화면에 '모름'). 옛 녹음은 출처에 조가 안 적혀 있으면 null(78회전 녹음은 빠르기·높이가 조금씩 달라서).
   같은 곡에 파트가 다른 녹음이 여럿 있을 수 있음(예: Ständchen 테너·베이스).
   옛 78회전 녹음은 출처 글 끝에 'NNNN년 녹음이라 소리가 거칠 수 있어요'를 붙임 → 노래방이 '옛 녹음이에요' 딱지를 씀.
   라이선스 표시가 없는 항목·유튜브·NC/ND·상업 음반·1926년 뒤 유럽 녹음은 넣지 않음. */
(function(){
  /* 12-11: null이던 녹음 조와 Lindenbaum(-5→0)은 녹음↔악보 맞추기(scratchpad/singsync_report.md, conf≥0.7)로 잰 값 */
var L=[
    /* bc-64(사용자 12-15): 대중 명곡 거장 녹음 — 미 의회도서관 National Jukebox, Public Domain Mark 1.0 (audio/CREDITS.txt). 녹음 조는 모름(null) */
    ['puccini_o_mio_babbino_caro','audio/singers/o_mio_babbino_caro_alda.mp3','Frances Alda(소프라노)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1919년 녹음이라 소리가 거칠 수 있어요','soprano',null],
    ['dicapua_o_sole_mio','audio/singers/o_sole_mio_caruso.mp3','Enrico Caruso(테너)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1916년 녹음이라 소리가 거칠 수 있어요','tenor',null],
    ['bizet_habanera','audio/singers/habanera_calve.mp3','Emma Calvé(카르멘 역)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1916년 녹음이라 소리가 거칠 수 있어요','alto',null],
    ['bizet_toreador','audio/singers/toreador_degogorza.mp3','Emilio de Gogorza(바리톤)·합창·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1906년 녹음이라 소리가 거칠 수 있어요','bass',null],
    /* 소프라노 */
    ['schubert_wandrers_nachtlied','audio/singers/wandrers_nachtlied_garcia.mp3','Belén García(노래)·Esther Vilar(피아노), CC BY-SA 4.0, Wikimedia Commons','soprano',0],
    ['schubert_ave_maria','audio/singers/ave_maria_fayne.mp3','Dorothea Fayne(노래)·Uwe Streibel(피아노), CC BY 3.0, Wikimedia Commons · 녹음은 G장조로 옮겨 부름','soprano',-3],
    ['hahn_heure_exquise','audio/singers/heure_exquise_teyte.mp3','Maggie Teyte(노래)·Reynaldo Hahn(피아노), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음은 내림라장조로 옮겨 부름 · 1913년 녹음이라 소리가 거칠 수 있어요','soprano',2],
    ['gounod_serenade','audio/singers/serenade_farrar.mp3','Geraldine Farrar(노래)·오케스트라 반주(플루트·하프), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 영어 가사로 부름 · 녹음은 악보보다 낮은 조로 옮겨 부름 · 1916년 녹음이라 소리가 거칠 수 있어요','soprano',3],
    /* 알토 (메조·콘트랄토) */
    ['brahms_wiegenlied','audio/singers/wiegenlied_schumannheink.mp3','Ernestine Schumann-Heink(콘트랄토), 퍼블릭 도메인(PD-old), Wikimedia Commons · 1915년 녹음이라 소리가 거칠 수 있어요','alto',0],
    ['schubert_forelle','audio/singers/forelle_schumannheink.mp3','Ernestine Schumann-Heink(콘트랄토)·Katharina Hoffmann(피아노), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1911년 녹음이라 소리가 거칠 수 있어요','alto',-2],
    ['schumann_ich_grolle_nicht','audio/singers/ich_grolle_nicht_gervillereache.mp3','Jeanne Gerville-Réache(콘트랄토)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음은 악보보다 낮은 조로 옮겨 부름 · 1911년 녹음이라 소리가 거칠 수 있어요','alto',-2],
    ['bishop_home_sweet_home','audio/singers/home_sweet_home_ebaker.mp3','Elsie Baker(콘트랄토), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음은 라장조로 옮겨 부름 · 1914년 녹음이라 소리가 거칠 수 있어요','alto',-2],
    /* 테너 */
    ['schubert_an_die_musik','audio/singers/an_die_musik_poupin.mp3','Adrien Poupin(노래)·Armelle Mathis(피아노), CC BY 3.0, Wikimedia Commons','tenor',0],
    ['tosti_ideale','audio/singers/ideale_caruso.mp3','Enrico Caruso(테너), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음 조는 악보와 다를 수 있어요 · 1906년 녹음이라 소리가 거칠 수 있어요','tenor',0],
    ['schubert_staendchen','audio/singers/staendchen_reimers.mp3','Paul Reimers(테너), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음 조는 악보와 조금 다를 수 있어요 · 1914년 녹음이라 소리가 거칠 수 있어요','tenor',1],
    ['schubert_das_wandern','audio/singers/das_wandern_joern.mp3','Karl Jörn(테너), 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1915년 녹음이라 소리가 거칠 수 있어요','tenor',null],
    /* 베이스 (베이스·바리톤) */
    ['beethoven_ehre_gottes','audio/singers/ehre_gottes_schorr.mp3','Friedrich Schorr(베이스바리톤)·오케스트라 반주, 퍼블릭 도메인(Public Domain Mark 1.0), Internet Archive · 녹음은 가장조로 옮겨 부름 · 1924년 녹음이라 소리가 거칠 수 있어요','bass',-3],
    ['schubert_lindenbaum','audio/singers/lindenbaum_vanrooy.mp3','Anton van Rooy(베이스바리톤)·피아노, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1909년 녹음이라 소리가 거칠 수 있어요','bass',0],
    ['schumann_widmung','audio/singers/widmung_fanning.mp3','Cecil Fanning(바리톤)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 1911년 녹음이라 소리가 거칠 수 있어요','bass',0],
    ['schubert_staendchen','audio/singers/staendchen_heinemann.mp3','Alexander Heinemann(바리톤)·오케스트라 반주, 퍼블릭 도메인(미 의회도서관 National Jukebox), Internet Archive · 녹음 조는 악보와 다를 수 있어요 · 1911년 녹음이라 소리가 거칠 수 있어요','bass',-4]
  ];
  function reg(){if(!window.BCKaraoke||!BCKaraoke.setExample)return false;L.forEach(function(x){BCKaraoke.setExample(x[0],{url:x[1],credit:x[2],part:x[3],rk:x[4]});});return true;}
  if(!reg())document.addEventListener('DOMContentLoaded',reg);
})();
