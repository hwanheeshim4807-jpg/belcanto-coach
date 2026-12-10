반주 연습실 예시 악보 (MusicXML)
- 모두 '벨칸토 코치' 제작진이 새로 쓴 짧은 연습곡이다(옛 곡을 옮겨 적은 것이 아님). 저작권 걱정 없이 연습에 쓴다.
- scala_C.musicxml   연습곡 1 · 음계 노래 (Do re mi) — 다장조 4/4, 5마디
- arietta1_F.musicxml 아리에타 1 · Dolce sera — 바장조 3/4, 8마디 (가사: 제작진이 쓴 이탈리아어)
- arietta2_G.musicxml 아리에타 2 · Bella luna — 사장조 4/4, 8마디 (가사: 제작진이 쓴 이탈리아어)
- 만드는 스크립트: out/bc-final/test/D1_mkscores.mjs

앱에 든 곡 (E2, 3회차) — 72곡, 목록은 index.json
- 출처: OpenScore Lieder 코퍼스 https://github.com/OpenScore/Lieder (전사본 CC0 1.0 — 저장소 LICENSE.txt 확인).
  작곡가는 모두 세상을 떠난 지 70년이 넘었다(가장 늦은 이: Roger Quilter 1953). 가사도 옛 시인 글이다.
- 곡마다 index.json에 license(라이선스)·source(원본 GitHub 주소와 파일 경로)·musescore 주소·가사 쓴 이를 적었다.
  파일 안에도 <rights>와 출처 주석이 있다.
- 바꾸는 법: 받은 .mxl(zip)을 node로 풀어 MusicXML로 쓰고, 화면 배치 정보(좌표·지면 설정)만 지웠다.
  음·쉼표·붙임줄·가사·박자·조·빠르기·셈여림·도돌이표·볼타·세뇨는 그대로다. 번역 가사 줄은 뺐다.
  스크립트: out/bc-final/test/E2_build.mjs (도우미 E2_lib.mjs). 대조 시험: E2_expect.mjs, E2_check.mjs.
