/* bc-final: repdata.js — 성부별 레퍼토리 자료 (D3)
   곡 이름·작곡가·작품·성부만 담는다(사실). 가사·악보는 넣지 않는다.
   한 줄 = R(작곡가키, 원제, 작품, 성부, 언어, 수준1~4, 장르, 음역, 음역글, 연습 포인트[, 덧말])
   - 성부: 'S.col S.lyr ...' 띄어 쓴 목록. S=소프라노(col 콜로라투라·lyr 리릭·spi 스핀토·dra 드라마틱·sou 수브레트)
           M=메조·알토(mez 메조·con 콘트랄토·alt 알토)  T=테너(leg 레제로·lyr 리릭·spi 스핀토·dra 드라마틱·hel 헬덴)
           Br=바리톤(lyr 리릭·ver 드라마틱(베르디)·bb 베이스바리톤)  Bs=베이스(can 칸탄테·buf 부포·pro 프로푼도)  ALL=모든 성부
   - 음역: 'F4-F6'(낮은-높은). 확실한 한쪽만 알면 '-B5'(높은 음만), 'F#2-'(낮은 음만). 모르면 ''(비움). 적힌 악보 기준, 덧붙인 전통 고음은 넣지 않는다.
   - 장르: op 오페라·오페레타 / or 오라토리오·종교곡 / li 독일 리트 / me 프랑스 멜로디 / an 이탈리아 옛 노래 / so 그 밖의 가곡 / en 영어 노래 / et 연습곡 / ch 합창 / mo 현대곡
   - 저작권(pd): 작곡가가 죽은 해 + 70년이 지났는가(작곡가 기준). 가사 쓴 이가 더 늦게 죽은 곳은 덧말에 적는다. */
"use strict";
(function(){
const C={ /* 키: [한글 이름, 원어 이름, 죽은 해(살아 있으면 null, 전해 오는 곡 0)] */
mozart:['모차르트','W. A. Mozart',1791],handel:['헨델','G. F. Handel',1759],bach:['바흐','J. S. Bach',1750],haydn:['하이든','J. Haydn',1809],
beethoven:['베토벤','L. van Beethoven',1827],schubert:['슈베르트','F. Schubert',1828],schumann:['슈만','R. Schumann',1856],mendelssohn:['멘델스존','F. Mendelssohn',1847],
brahms:['브람스','J. Brahms',1897],wolf:['볼프','H. Wolf',1903],mahler:['말러','G. Mahler',1911],rstrauss:['R. 슈트라우스','R. Strauss',1949],
wagner:['바그너','R. Wagner',1883],weber:['베버','C. M. von Weber',1826],verdi:['베르디','G. Verdi',1901],puccini:['푸치니','G. Puccini',1924],
rossini:['로시니','G. Rossini',1868],donizetti:['도니체티','G. Donizetti',1848],bellini:['벨리니','V. Bellini',1835],gounod:['구노','C. Gounod',1893],
bizet:['비제','G. Bizet',1875],massenet:['마스네','J. Massenet',1912],delibes:['들리브','L. Delibes',1891],offenbach:['오펜바흐','J. Offenbach',1880],
thomas:['토마','A. Thomas',1896],saintsaens:['생상스','C. Saint-Saëns',1921],faure:['포레','G. Fauré',1924],debussy:['드뷔시','C. Debussy',1918],
duparc:['뒤파르크','H. Duparc',1933],hahn:['안','R. Hahn',1947],chausson:['쇼송','E. Chausson',1899],ravel:['라벨','M. Ravel',1937],poulenc:['풀랑크','F. Poulenc',1963],
purcell:['퍼셀','H. Purcell',1695],dowland:['다울랜드','J. Dowland',1626],arne:['아른','T. Arne',1778],bishop:['비숍','H. Bishop',1855],quilter:['퀼터','R. Quilter',1953],
rvw:['본 윌리엄스','R. Vaughan Williams',1958],butterworth:['버터워스','G. Butterworth',1916],ireland:['아일랜드','J. Ireland',1962],finzi:['핀지','G. Finzi',1956],
britten:['브리튼','B. Britten',1976],barber:['바버','S. Barber',1981],copland:['코플랜드','A. Copland',1990],bernstein:['번스타인','L. Bernstein',1990],rorem:['로럼','N. Rorem',2022],
burleigh:['벌리(편곡)','H. T. Burleigh',1949],caccini:['카치니','G. Caccini',1618],giordani:['조르다니(전함)','G. Giordani',1798],carissimi:['카리시미','G. Carissimi',1674],
caldara:['칼다라','A. Caldara',1736],ascarlatti:['A. 스카를라티','A. Scarlatti',1725],durante:['두란테','F. Durante',1755],gluck:['글루크','C. W. Gluck',1787],
bononcini:['보논치니','G. Bononcini',1747],paisiello:['파이시엘로','G. Paisiello',1816],lotti:['로티','A. Lotti',1740],cesti:['체스티','A. Cesti',1669],
legrenzi:['레그렌치','G. Legrenzi',1690],falconieri:['팔코니에리','A. Falconieri',1656],monteverdi:['몬테베르디','C. Monteverdi',1643],parisotti:['파리소티','A. Parisotti',1913],
pergolesi:['페르골레시','G. B. Pergolesi',1736],vivaldi:['비발디','A. Vivaldi',1741],vaccai:['바카이','N. Vaccai',1848],concone:['콘코네','G. Concone',1861],
marchesi:['마르케시','M. Marchesi',1913],panofka:['파노프카','H. Panofka',1887],garcia:['가르시아','M. García II',1906],lablache:['라블라슈','L. Lablache',1858],
abt:['아프트','F. Abt',1885],sieber:['지버','F. Sieber',1895],catalani:['카탈라니','A. Catalani',1893],leoncavallo:['레온카발로','R. Leoncavallo',1919],
mascagni:['마스카니','P. Mascagni',1945],giordano:['조르다노','U. Giordano',1948],cilea:['칠레아','F. Cilea',1950],ponchielli:['폰키엘리','A. Ponchielli',1886],
lehar:['레하르','F. Lehár',1948],jstrauss:['J. 슈트라우스 2세','J. Strauss II',1899],humperdinck:['훔퍼딩크','E. Humperdinck',1921],dvorak:['드보르자크','A. Dvořák',1904],
tchaikovsky:['차이콥스키','P. I. Tchaikovsky',1893],rachmaninoff:['라흐마니노프','S. Rachmaninoff',1943],mussorgsky:['무소륵스키','M. Mussorgsky',1881],glinka:['글린카','M. Glinka',1857],
korngold:['코른골트','E. W. Korngold',1957],flotow:['플로토','F. von Flotow',1883],lalo:['랄로','É. Lalo',1892],meyerbeer:['마이어베어','G. Meyerbeer',1864],
halevy:['알레비','F. Halévy',1862],nicolai:['니콜라이','O. Nicolai',1849],lortzing:['로르칭','A. Lortzing',1851],loewe:['뢰베','C. Loewe',1869],grieg:['그리그','E. Grieg',1907],
tosti:['토스티','F. P. Tosti',1916],dicapua:['디 카푸아','E. di Capua',1917],decurtis:['데 쿠르티스','E. De Curtis',1937],cardillo:['카르딜로','S. Cardillo',1947],
respighi:['레스피기','O. Respighi',1936],falla:['파야','M. de Falla',1946],obradors:['오브라도르스','F. Obradors',1945],elgar:['엘가','E. Elgar',1934],
berg:['베르크','A. Berg',1935],schoenberg:['쇤베르크','A. Schoenberg',1951],stravinsky:['스트라빈스키','I. Stravinsky',1971],berio:['베리오','L. Berio',2003],
ligeti:['리게티','G. Ligeti',2006],messiaen:['메시앙','O. Messiaen',1992],crumb:['크럼','G. Crumb',2022],kurtag:['쿠르타그','G. Kurtág',null],
bruckner:['브루크너','A. Bruckner',1896],allegri:['알레그리','G. Allegri',1652],tallis:['탤리스','T. Tallis',1585],palestrina:['팔레스트리나','G. P. da Palestrina',1594],
victoria:['빅토리아','T. L. de Victoria',1611],arcadelt:['아르카델트','J. Arcadelt',1568],
/* E4: 러시아 */ rimsky:['림스키코르사코프','N. Rimsky-Korsakov',1908],borodin:['보로딘','A. Borodin',1887],dargomyzhsky:['다르고미시스키','A. Dargomyzhsky',1869],
alyabyev:['알랴비예프','A. Alyabyev',1851],varlamov:['바를라모프','A. Varlamov',1848],
/* E4: 한국 (죽은 해 확인된 분만) */ hongnanpa:['홍난파','Hong Nan-pa',1941],hyunjemyung:['현제명','Hyun Je-myung',1960],chaedongsun:['채동선','Chae Dong-sun',1953],
parktaejun:['박태준','Park Tae-jun',1986],kimdongjin:['김동진','Kim Dong-jin',2009],jodunam:['조두남','Cho Du-nam',1984],kimsungtae:['김성태','Kim Sung-tae',2012],
leeheungryul:['이흥렬','Lee Heung-ryeol',1980],yunyongha:['윤용하','Yun Yong-ha',1965],kimsunnam:['김순남','Kim Sun-nam',1983],jangilnam:['장일남','Jang Il-nam',2006],
kimyeonjun:['김연준','Kim Yeon-jun',2008],choiyoungsub:['최영섭','Choi Young-sub',2022],leesuin:['이수인','Lee Su-in',2021],byunhoon:['변훈','Byun Hun',2000],
naunyoung:['나운영','Na Un-young',1993],korfolk:['전해 오는 노래','Korean folk song',0],
};
const L=[];
function R(c,title,work,v,lang,lv,g,rg,tess,note,extra){L.push({c,title,work,v,lang,lv,g,rg,tess,note,extra});}

/* ================= 소프라노 ================= */
R('mozart','Der Hölle Rache kocht in meinem Herzen','마술피리 (Die Zauberflöte) — 밤의 여왕','S.col','de',4,'op','F4-F6','높은 C6~F6 스타카토','높은 스타카토를 가볍게 튕기기');
R('mozart','O zittre nicht, mein lieber Sohn','마술피리 (Die Zauberflöte) — 밤의 여왕','S.col','de',4,'op','','','느린 레치타티보에서 빠른 콜로라투라로');
R('mozart','Ach, ich fühl\'s, es ist verschwunden','마술피리 (Die Zauberflöte) — 파미나','S.lyr','de',3,'op','','','느린 선율을 숨 하나로 길게');
R('mozart','Porgi, amor','피가로의 결혼 (Le nozze di Figaro) — 백작부인','S.lyr','it',3,'op','','','첫 음부터 고른 레가토');
R('mozart','E Susanna non vien!… Dove sono i bei momenti','피가로의 결혼 (Le nozze di Figaro) — 백작부인','S.lyr','it',3,'op','','','레치타티보 말맛과 긴 선율');
R('mozart','Deh vieni, non tardar','피가로의 결혼 (Le nozze di Figaro) — 수잔나','S.sou S.lyr','it',2,'op','A3-A5','가운데 음역, 낮은 A3도 나옴','낮은 음까지 가볍게, 말하듯');
R('mozart','Venite, inginocchiatevi','피가로의 결혼 (Le nozze di Figaro) — 수잔나','S.sou','it',3,'op','','','빠른 이탈리아어 말 붙이기');
R('mozart','Batti, batti, o bel Masetto','돈 조반니 (Don Giovanni) — 체를리나','S.sou','it',2,'op','','','달래는 말투 + 6/8 빠른 부분');
R('mozart','Vedrai, carino','돈 조반니 (Don Giovanni) — 체를리나','S.sou','it',2,'op','','','짧은 프레이즈를 부드럽게');
R('mozart','Or sai chi l\'onore','돈 조반니 (Don Giovanni) — 돈나 안나','S.dra S.spi','it',4,'op','','','힘 있는 소리를 조이지 않고');
R('mozart','Come scoglio','코지 판 투테 (Così fan tutte) — 피오르딜리지','S.lyr S.spi','it',4,'op','A3-C6','두 옥타브 넘는 큰 도약','낮은 A3~높은 C6 큰 도약');
R('mozart','Una donna a quindici anni','코지 판 투테 (Così fan tutte) — 데스피나','S.sou','it',3,'op','','','가볍고 재치 있는 말맛');
R('mozart','Martern aller Arten','후궁 탈출 (Die Entführung aus dem Serail) — 콘스탄체','S.col S.dra','de',4,'op','','','긴 곡의 힘 나누기와 콜로라투라');
R('mozart','Exsultate, jubilate — Alleluja','모테트 K.165','S.col S.lyr','la',3,'or','','','"아" 모음으로 빠른 굴림(멜리스마)');
R('mozart','Laudate Dominum','저녁 기도 (Vesperae solennes de confessore) K.339','S.lyr','la',2,'or','','','긴 레가토와 라틴어 모음');
R('mozart','Et incarnatus est','다단조 미사 (Messe in c-Moll) K.427','S.col S.lyr','la',4,'or','','','긴 카덴차, 목관과 맞추기');
R('handel','I know that my Redeemer liveth','메시아 (Messiah)','S.lyr','en',2,'or','E4-G#5','가운데~조금 높은 음역','영어 모음을 둥글게, 긴 선율');
R('handel','Rejoice greatly, O daughter of Zion','메시아 (Messiah)','S.lyr S.col','en',3,'or','','','빠른 굴림을 음마다 또렷하게');
R('handel','Lascia ch\'io pianga','리날도 (Rinaldo) — 알미레나','S.lyr','it',2,'op','','','느린 사라방드, 다시 부를 때 꾸밈');
R('handel','V\'adoro, pupille','줄리오 체사레 (Giulio Cesare) — 클레오파트라','S.lyr','it',3,'op','','','아주 여린 소리로 긴 선율');
R('handel','Piangerò la sorte mia','줄리오 체사레 (Giulio Cesare) — 클레오파트라','S.lyr','it',3,'op','','','느린 부분과 빠른 가운데 부분 대비');
R('handel','Let the bright Seraphim','삼손 (Samson)','S.col S.lyr','en',3,'or','','','트럼펫과 겨루는 밝은 굴림');
R('handel','O sleep, why dost thou leave me','세멜레 (Semele)','S.lyr','en',2,'op','','','숨 섞이지 않은 여린 소리');
R('handel','Bel piacere','아그리피나 (Agrippina)','S.lyr S.sou','it',2,'op','','','박자가 바뀌는 리듬을 가볍게');
R('vivaldi','Domine Deus, Rex coelestis','글로리아 (Gloria) RV 589','S.lyr','la',2,'or','','','오보에 같은 곧은 선율');
R('pergolesi','Vidit suum dulcem natum','스타바트 마테르 (Stabat Mater)','S.lyr','la',2,'or','','','슬픈 말을 여리게 길게');
R('bach','Aus Liebe will mein Heiland sterben','마태 수난곡 (Matthäus-Passion) BWV 244','S.lyr','de',3,'or','','','플루트와 맞춘 아주 여린 선율');
R('bach','Blute nur, du liebes Herz','마태 수난곡 (Matthäus-Passion) BWV 244','S.lyr','de',3,'or','','','독일어 자음을 선율 위에 얹기');
R('bach','Ich folge dir gleichfalls','요한 수난곡 (Johannes-Passion) BWV 245','S.lyr','de',3,'or','','','가볍게 따라 걷는 빠른 선율');
R('bach','Zerfließe, mein Herze','요한 수난곡 (Johannes-Passion) BWV 245','S.lyr','de',3,'or','','','긴 프레이즈 숨 나누기');
R('bach','Jauchzet Gott in allen Landen','칸타타 BWV 51','S.col S.lyr','de',4,'or','','','트럼펫과 함께하는 빠른 굴림');
R('haydn','Nun beut die Flur das frische Grün','천지창조 (Die Schöpfung) — 가브리엘','S.lyr','de',3,'or','','','밝고 가벼운 독일어');
R('haydn','Auf starkem Fittiche','천지창조 (Die Schöpfung) — 가브리엘','S.col S.lyr','de',4,'or','','','새소리 같은 꾸밈음과 트릴');
R('mendelssohn','Hear ye, Israel','엘리야 (Elijah)','S.lyr S.spi','en',3,'or','','','느린 부분 뒤 힘 있는 높은 음');
R('faure','Pie Jesu','레퀴엠 (Requiem) Op.48','S.lyr','la',2,'or','','','곧고 맑은 소리, 비브라토 절제');
R('bellini','Casta diva','노르마 (Norma) — 노르마','S.dra S.col','it',4,'op','','','긴 벨칸토 선율과 카발레타');
R('bellini','Ah! non credea mirarti','몽유병의 여인 (La sonnambula) — 아미나','S.col S.lyr','it',4,'op','','','아주 긴 레가토와 여린 소리');
R('bellini','Qui la voce sua soave','청교도 (I puritani) — 엘비라','S.col','it',4,'op','','','광란 장면의 긴 선율');
R('donizetti','Regnava nel silenzio','람메르무어의 루치아 (Lucia di Lammermoor) — 루치아','S.col','it',4,'op','','','느린 칸타빌레 + 빠른 카발레타');
R('donizetti','Quel guardo il cavaliere… So anch\'io la virtù magica','돈 파스콸레 (Don Pasquale) — 노리나','S.sou S.col','it',3,'op','','','재치 있는 말투와 가벼운 굴림');
R('donizetti','Prendi, per me sei libero','사랑의 묘약 (L\'elisir d\'amore) — 아디나','S.lyr S.sou','it',3,'op','','','부드러운 선율과 끝의 굴림');
R('rossini','Una voce poco fa','세비야의 이발사 (Il barbiere di Siviglia) — 로지나','M.mez S.col','it',3,'op','','원래 메조, 소프라노는 높여 부름','로시니 굴림과 재치 있는 말맛');
R('verdi','Caro nome','리골레토 (Rigoletto) — 질다','S.col S.lyr','it',3,'op','','','여리고 맑은 굴림, 트릴');
R('verdi','È strano!… Ah, fors\'è lui… Sempre libera','라 트라비아타 (La traviata) — 비올레타','S.lyr S.col','it',4,'op','','','느린 아리아에서 빠른 카발레타');
R('verdi','Ritorna vincitor!','아이다 (Aida) — 아이다','S.spi S.dra','it',4,'op','','','마음이 바뀌는 장면 연기');
R('verdi','O patria mia','아이다 (Aida) — 아이다','S.spi','it',4,'op','-C6','높은 C6 여리게','높은 C6를 여리게');
R('verdi','D\'amor sull\'ali rosee','일 트로바토레 (Il trovatore) — 레오노라','S.spi','it',4,'op','','','긴 레가토와 트릴');
R('verdi','Pace, pace, mio Dio!','운명의 힘 (La forza del destino) — 레오노라','S.spi S.dra','it',4,'op','-B♭5','첫 "Pace" 긴 음','첫 음을 여리게 길게 키우기');
R('verdi','Piangea cantando… Ave Maria','오텔로 (Otello) — 데스데모나','S.lyr S.spi','it',3,'op','','','아주 여린 높은 음, 기도하듯');
R('puccini','O mio babbino caro','잔니 스키키 (Gianni Schicchi) — 라우레타','S.lyr','it',2,'op','E♭4-A♭5','가운데~A♭5','짧은 곡으로 레가토·높은 음 연습','대본(포르차노, 1970년 죽음)은 아직 저작권이 남은 나라가 많아요');
R('puccini','Sì, mi chiamano Mimì','라 보엠 (La bohème) — 미미','S.lyr','it',3,'op','-A5','말하듯 시작, A5에서 펼침','말하듯 시작해 크게 펼치기');
R('puccini','Quando m\'en vo\'','라 보엠 (La bohème) — 무제타','S.lyr S.sou','it',3,'op','-B5','왈츠, 끝에 B5','느린 왈츠와 높은 음 여유');
R('puccini','Vissi d\'arte','토스카 (Tosca) — 토스카','S.spi','it',4,'op','-B♭5','B♭5 클라이맥스','긴 선율을 키워 가는 힘 나누기');
R('puccini','Un bel dì, vedremo','나비부인 (Madama Butterfly) — 초초상','S.spi','it',4,'op','','','여린 시작에서 큰 끝까지');
R('puccini','Signore, ascolta!','투란도트 (Turandot) — 류','S.lyr','it',3,'op','','','높은 음을 여리게 띄우기');
R('puccini','Chi il bel sogno di Doretta','라 론디네 (La rondine) — 마그다','S.lyr','it',3,'op','','','높은 음 여린 소리(피아니시모)');
R('catalani','Ebben? Ne andrò lontana','라 왈리 (La Wally) — 왈리','S.lyr S.spi','it',3,'op','','','긴 선율을 따뜻하게');
R('gounod','Ah! je ris de me voir si belle','파우스트 (Faust) — 마르그리트 (보석의 노래)','S.lyr','fr',3,'op','-B5','왈츠, 끝 B5','프랑스어 모음과 가벼운 굴림');
R('gounod','Ah! Je veux vivre','로미오와 줄리엣 (Roméo et Juliette) — 줄리엣','S.lyr S.col','fr',3,'op','','','왈츠 리듬에 가벼운 굴림');
R('delibes','Où va la jeune Hindoue? (Air des clochettes)','라크메 (Lakmé) — 라크메','S.col','fr',4,'op','','','반주 없는 높은 굴림, 방울 소리');
R('offenbach','Les oiseaux dans la charmille','호프만의 이야기 (Les contes d\'Hoffmann) — 올랭피아','S.col','fr',4,'op','','','인형처럼 고른 스타카토');
R('massenet','Adieu, notre petite table','마농 (Manon) — 마농','S.lyr','fr',3,'op','','','작은 소리로 말하듯');
R('bizet','Je dis que rien ne m\'épouvante','카르멘 (Carmen) — 미카엘라','S.lyr','fr',3,'op','','','긴 레가토, 높은 음 앞 준비');
R('wagner','Dich, teure Halle','탄호이저 (Tannhäuser) — 엘리자베트','S.dra S.spi','de',4,'op','-B5','밝게 터지는 B5','기쁨에 찬 큰 소리를 밝게');
R('wagner','Einsam in trüben Tagen','로엔그린 (Lohengrin) — 엘자 (엘자의 꿈)','S.spi S.lyr','de',4,'op','','','꿈꾸듯 여린 시작');
R('wagner','Mild und leise wie er lächelt','트리스탄과 이졸데 (Tristan und Isolde) — 이졸데 (사랑의 죽음)','S.dra','de',4,'op','','','관현악 위로 길게 떠오르기');
R('wagner','Du bist der Lenz','발퀴레 (Die Walküre) — 지글린데','S.dra S.spi','de',4,'op','','','벅찬 기쁨을 짧은 곡에');
R('wagner','Starke Scheite schichtet mir dort','신들의 황혼 (Götterdämmerung) — 브륀힐데','S.dra','de',4,'op','','','아주 긴 장면의 힘 나누기');
R('rstrauss','Großmächtige Prinzessin','낙소스섬의 아리아드네 (Ariadne auf Naxos) — 체르비네타','S.col','de',4,'op','','','긴 콜로라투라 장면');
R('rstrauss','Es gibt ein Reich','낙소스섬의 아리아드네 (Ariadne auf Naxos) — 아리아드네','S.dra','de',4,'op','','','낮은 음과 넓은 선율');
R('rstrauss','Da geht er hin','장미의 기사 (Der Rosenkavalier) — 원수 부인','S.lyr S.spi','de',4,'op','','','말하듯 노래하는 독백');
R('weber','Wie nahte mir der Schlummer… Leise, leise, fromme Weise','마탄의 사수 (Der Freischütz) — 아가테','S.lyr S.spi','de',4,'op','','','여린 기도와 밝은 빠른 부분');
R('beethoven','Abscheulicher! Wo eilst du hin?','피델리오 (Fidelio) — 레오노레','S.dra','de',4,'op','','','호른과 함께 넓은 도약');
R('dvorak','Měsíčku na nebi hlubokém','루살카 (Rusalka) — 루살카 (달에게 부치는 노래)','S.lyr S.spi','cs',3,'op','','','긴 선율, 체코어 모음');
R('korngold','Glück, das mir verblieb','죽음의 도시 (Die tote Stadt) — 마리에타','S.lyr','de',3,'op','','','넓은 선율을 부드럽게');
R('jstrauss','Mein Herr Marquis','박쥐 (Die Fledermaus) — 아델레','S.sou S.col','de',3,'op','','','웃음소리 굴림과 연기');
R('humperdinck','Der kleine Sandmann bin ich','헨젤과 그레텔 (Hänsel und Gretel) — 잠의 요정','S.sou','de',2,'op','','','작고 맑은 소리');
R('pergolesi','Stizzoso, mio stizzoso','마님이 된 하녀 (La serva padrona) — 세르피나','S.sou','it',2,'op','','','또박또박 놀리는 말투');
R('purcell','Thy hand, Belinda… When I am laid in earth','디도와 에네아스 (Dido and Aeneas) — 디도','S.lyr M.mez','en',2,'op','','','되풀이 베이스 위 긴 탄식');
R('rstrauss','Beim Schlafengehen','네 개의 마지막 노래 (Vier letzte Lieder)','S.dra S.spi','de',4,'li','','','바이올린 독주 뒤 넓은 선율','가사(헤세, 1962년 죽음)는 아직 저작권이 남아 있어요');
R('schubert','Gretchen am Spinnrade','D 118','S.lyr M.mez','de',3,'li','','','물레 반주 위로 커지는 감정');
R('schubert','Der Hirt auf dem Felsen','D 965 (클라리넷 함께)','S.lyr S.col','de',4,'li','','','클라리넷과 메아리, 끝의 굴림');
R('schumann','Seit ich ihn gesehen','여인의 사랑과 생애 (Frauenliebe und -leben) Op.42','S.lyr M.mez','de',2,'li','','','조용한 놀라움을 여리게');
R('mahler','Das himmlische Leben','교향곡 4번 4악장','S.lyr','de',3,'li','','','아이처럼 맑은 소리');
R('mahler','Wer hat dies Liedlein erdacht?','어린이의 이상한 뿔피리 (Des Knaben Wunderhorn)','S.lyr S.sou','de',3,'li','','','가벼운 굴림과 사투리 말맛');
R('wagner','Träume','베젠동크 가곡 (Wesendonck-Lieder)','S.lyr S.dra M.mez','de',3,'li','','','꿈꾸듯 긴 레가토');
R('grieg','Solveigs sang','페르 귄트 (Peer Gynt) Op.23','S.lyr','no',3,'so','','','여린 높은 음, 노르웨이어');
R('rachmaninoff','Vocalise','Op.34 14번','S.lyr ALL','vo',3,'so','','가사 없이 모음 하나','모음 하나로 긴 레가토');
R('rachmaninoff','Zdes\' khorosho (Здесь хорошо)','Op.21 7번','S.lyr T.lyr','ru',3,'so','','','높은 음을 여리게 띄우기');
R('arne','Where the bee sucks','셰익스피어 노래 (The Tempest)','S.sou S.lyr','en',1,'en','','','가볍고 밝은 영어 노래');
R('bishop','Lo, here the gentle lark','셰익스피어 노래 (플루트 함께)','S.col','en',4,'en','','','플루트와 주고받는 굴림');
R('purcell','Nymphs and shepherds','The Libertine','S.lyr S.sou','en',1,'en','','','밝은 리듬, 영어 첫걸음');
R('quilter','Love\'s Philosophy','Op.3 1번','S.lyr T.lyr','en',2,'en','','','빠른 반주 위 들뜬 선율');
R('schoenberg','Mondestrunken','달에 홀린 피에로 (Pierrot lunaire) Op.21','S.lyr M.mez','de',4,'mo','','슈프레히슈티메(말하는 노래)','말하는 노래(슈프레히슈티메)');
R('berg','Nacht','일곱 개의 초기 가곡 (Sieben frühe Lieder)','S.lyr M.mez','de',4,'mo','','','후기 낭만 화성 위 긴 선율');
R('stravinsky','No word from Tom… I go to him','난봉꾼의 행각 (The Rake\'s Progress) — 앤','S.lyr S.col','en',4,'mo','','','레치타티보·아리아·카발레타');
R('barber','Knoxville: Summer of 1915','Op.24','S.lyr','en',4,'mo','','','이야기하듯 긴 영어 노래');
R('ligeti','Mysteries of the Macabre','그랑 마카브르 (Le Grand Macabre)에서','S.col','en',4,'mo','','','소리 지르기·말·높은 음 섞기');
R('messiaen','Poèmes pour Mi','','S.dra','fr',4,'mo','','','넓은 음역과 낯선 화성');
R('crumb','Ancient Voices of Children','','S.lyr','es',4,'mo','','','특수 창법(피아노 속으로 노래)');
R('kurtag','Kafka-Fragmente','Op.24 (바이올린 함께)','S.lyr','de',4,'mo','','','짧은 조각마다 다른 소리');
R('bernstein','Glitter and Be Gay','캔디드 (Candide) — 쿠네공드','S.col','en',4,'mo','','','연기와 높은 굴림');

/* ================= 메조 · 알토 · 콘트랄토 ================= */
R('bizet','L\'amour est un oiseau rebelle (Habanera)','카르멘 (Carmen) — 카르멘','M.mez','fr',3,'op','D4-F#5','가운데 음역','반음 내려가는 선율, 유혹하는 말투');
R('bizet','Près des remparts de Séville (Seguedilla)','카르멘 (Carmen) — 카르멘','M.mez','fr',3,'op','','','가볍고 리듬 있는 프랑스어');
R('mozart','Voi che sapete','피가로의 결혼 (Le nozze di Figaro) — 케루비노','M.mez S.lyr','it',2,'op','C4-F5','가운데 음역','고른 레가토, 숨 위치 익히기');
R('mozart','Non so più cosa son, cosa faccio','피가로의 결혼 (Le nozze di Figaro) — 케루비노','M.mez','it',3,'op','','','숨 가쁜 빠른 이탈리아어');
R('mozart','Smanie implacabili','코지 판 투테 (Così fan tutte) — 도라벨라','M.mez','it',3,'op','','','과장된 연기와 빠른 말');
R('mozart','Parto, parto, ma tu ben mio','티토 황제의 자비 (La clemenza di Tito) — 세스토','M.mez','it',4,'op','','','클라리넷과 주고받는 굴림');
R('rossini','Nacqui all\'affanno… Non più mesta','라 체네렌톨라 (La Cenerentola) — 안젤리나','M.mez','it',4,'op','','','넓은 음역의 화려한 굴림');
R('rossini','Cruda sorte! Amor tiranno!','알제리의 이탈리아 여인 (L\'italiana in Algeri) — 이사벨라','M.con M.mez','it',4,'op','','','낮은 가슴 소리와 굴림');
R('saintsaens','Mon cœur s\'ouvre à ta voix','삼손과 데릴라 (Samson et Dalila) — 데릴라','M.mez M.con','fr',3,'op','','','어둡고 부드러운 긴 선율');
R('gounod','Faites-lui mes aveux','파우스트 (Faust) — 지벨','M.mez','fr',2,'op','','','밝고 가벼운 프랑스어');
R('massenet','Va! laisse couler mes larmes','베르테르 (Werther) — 샤를로트','M.mez','fr',3,'op','','','눈물 장면을 조용히');
R('thomas','Connais-tu le pays?','미뇽 (Mignon) — 미뇽','M.mez','fr',3,'op','','','그리움을 담은 긴 선율');
R('verdi','Stride la vampa','일 트로바토레 (Il trovatore) — 아추체나','M.mez M.con','it',4,'op','','','어두운 소리와 트릴');
R('verdi','O don fatale','돈 카를로 (Don Carlo) — 에볼리','M.mez','it',4,'op','','','큰 소리와 넓은 음역');
R('verdi','Re dell\'abisso, affrettati','가면무도회 (Un ballo in maschera) — 울리카','M.con','it',4,'op','','','낮은 가슴 소리를 깊게');
R('verdi','Liber scriptus','레퀴엠 (Messa da Requiem)','M.mez','la',4,'or','','','라틴어 말을 크게 또렷이');
R('donizetti','O mon Fernand','라 파보리트 (La favorite) — 레오노르','M.mez','fr',4,'op','','','긴 선율과 카발레타');
R('ponchielli','Voce di donna o d\'angelo','라 조콘다 (La Gioconda) — 눈먼 어머니','M.con','it',3,'op','','','낮고 따뜻한 레가토');
R('gluck','Che farò senza Euridice','오르페오와 에우리디체 (Orfeo ed Euridice) — 오르페오','M.con M.mez','it',2,'op','','','단순한 선율을 고르게');
R('handel','Ombra mai fù','세르세 (Serse) — 세르세','M.con M.mez ALL','it',2,'op','','','첫 긴 음을 여리게 키우기(메사 디 보체)');
R('handel','Cara sposa','리날도 (Rinaldo) — 리날도','M.mez M.con','it',3,'op','','','느린 탄식의 긴 선율');
R('handel','Verdi prati','알치나 (Alcina) — 루지에로','M.mez','it',3,'op','','','부드러운 레가토');
R('handel','Scherza infida','아리오단테 (Ariodante) — 아리오단테','M.mez','it',4,'op','','','아주 느린 긴 장면');
R('handel','He was despised','메시아 (Messiah)','M.alt M.con','en',2,'or','','','영어 낱말을 무게 있게');
R('handel','O thou that tellest good tidings to Zion','메시아 (Messiah)','M.alt M.con','en',3,'or','','','6/8 밝은 리듬과 굴림');
R('handel','He shall feed his flock','메시아 (Messiah)','M.alt M.con S.lyr','en',2,'or','','','목가풍 부드러운 레가토');
R('bach','Erbarme dich, mein Gott','마태 수난곡 (Matthäus-Passion) BWV 244','M.alt M.con','de',3,'or','','','바이올린 독주와 긴 탄식');
R('bach','Buß und Reu','마태 수난곡 (Matthäus-Passion) BWV 244','M.alt','de',3,'or','','','플루트와 맞춘 가벼운 선율');
R('bach','Es ist vollbracht','요한 수난곡 (Johannes-Passion) BWV 245','M.alt M.con','de',3,'or','','','느린 부분과 빠른 가운데 부분');
R('bach','Bereite dich, Zion','크리스마스 오라토리오 (Weihnachtsoratorium) BWV 248','M.alt','de',2,'or','','','오보에 다모레와 3박 리듬');
R('bach','Schlafe, mein Liebster, genieße der Ruh','크리스마스 오라토리오 (Weihnachtsoratorium) BWV 248','M.alt','de',3,'or','','','자장가처럼 긴 숨');
R('bach','Agnus Dei','b단조 미사 (Messe in h-Moll) BWV 232','M.alt M.con','la',3,'or','','','바이올린 선율과 긴 레가토');
R('vivaldi','Qui sedes ad dexteram Patris','글로리아 (Gloria) RV 589','M.alt','la',2,'or','','','밝은 리듬과 짧은 굴림');
R('pergolesi','Fac ut portem Christi mortem','스타바트 마테르 (Stabat Mater)','M.alt','la',2,'or','','','느린 라틴어 레가토');
R('mendelssohn','O rest in the Lord','엘리야 (Elijah)','M.alt M.con','en',2,'or','','','따뜻한 가운데 음역 레가토');
R('mahler','Urlicht','교향곡 2번 4악장','M.alt M.con','de',3,'li','','','첫 "O Röschen rot" 여리게');
R('mahler','Nun will die Sonn\' so hell aufgeh\'n','죽은 아이를 그리는 노래 (Kindertotenlieder)','M.mez Br.lyr','de',3,'li','','','감정을 누른 곧은 소리');
R('mahler','Ich bin der Welt abhanden gekommen','뤼케르트 가곡 (Rückert-Lieder)','M.mez Br.lyr','de',3,'li','','','아주 느린 숨, 여린 소리');
R('brahms','Gestillte Sehnsucht','Op.91 1번 (비올라 함께)','M.alt M.con','de',3,'li','','','비올라와 함께 긴 선율');
R('brahms','Sapphische Ode','Op.94 4번','M.alt M.mez Bs.can Br.lyr','de',2,'li','','','낮은 목소리용 긴 레가토');
R('brahms','Alt-Rhapsodie — Aber abseits, wer ist\'s?','알토 랩소디 Op.53 (남성 합창 함께)','M.con M.alt','de',4,'or','','','낮고 어두운 긴 독창');
R('elgar','Where corals lie','바다 그림 (Sea Pictures) Op.37','M.con M.mez','en',3,'en','','','물결 같은 반주 위 레가토');
R('wagner','Weiche, Wotan! Weiche!','라인의 황금 (Das Rheingold) — 에르다','M.con','de',4,'op','','','낮고 깊은 예언의 소리');
R('tchaikovsky','Da, chas nastal! … Prostite vy, kholmy','오를레앙의 처녀 (Орлеанская дева) — 잔','M.mez','ru',4,'op','','','러시아어 긴 작별 노래');
R('schubert','Der Tod und das Mädchen','D 531','M.alt M.con Bs.can','de',2,'li','','','두 인물의 목소리 바꾸기');
R('mozart','Als Luise die Briefe ihres ungetreuen Liebhabers verbrannte','K.520','M.mez S.lyr','de',2,'li','','','짧은 곡 안의 감정 변화');
R('jstrauss','Ich lade gern mir Gäste ein','박쥐 (Die Fledermaus) — 오를로프스키','M.mez','de',3,'op','','','도도한 말투, 독일어');
R('respighi','Nebbie','','M.mez S.spi Br.lyr','it',3,'so','','','안개처럼 무거운 반주 위 큰 선율');
R('falla','Nana','일곱 개의 스페인 민요 (Siete canciones populares españolas)','M.mez S.lyr','es',2,'so','','','스페인어 자장가, 여린 소리');
R('obradors','Del cabello más sutil','고전 스페인 노래 (Canciones clásicas españolas)','ALL','es',2,'so','','','스페인어 긴 레가토');
R('berio','Sequenza III','여성 목소리 독창','M.mez S.lyr','en',4,'mo','','','웃음·속삭임 등 소리 조각');
R('chausson','Le temps des lilas','사랑과 바다의 시 (Poème de l\'amour et de la mer) Op.19','M.mez S.lyr','fr',3,'me','','','긴 프랑스어 선율');
R('massenet','Élégie','','M.mez ALL','fr',2,'me','','','슬픈 선율, 프랑스어 첫걸음');
R('purcell','Music for a while','오이디푸스 (Oedipus)','ALL','en',2,'en','','','되풀이 베이스 위 꾸밈음');

/* ================= 테너 ================= */
R('rossini','Ecco ridente in cielo','세비야의 이발사 (Il barbiere di Siviglia) — 알마비바','T.leg','it',3,'op','','','가벼운 굴림과 세레나데');
R('rossini','Sì, ritrovarla io giuro','라 체네렌톨라 (La Cenerentola) — 돈 라미로','T.leg','it',4,'op','','','높은 음 가볍게 여러 번');
R('donizetti','Ah! mes amis… Pour mon âme','연대의 딸 (La fille du régiment) — 토니오','T.leg','fr',4,'op','-C5','높은 C5 아홉 번','높은 C5를 가볍게 되풀이');
R('donizetti','Una furtiva lagrima','사랑의 묘약 (L\'elisir d\'amore) — 네모리노','T.leg T.lyr','it',3,'op','','','바순 뒤 여린 레가토');
R('donizetti','Com\'è gentil','돈 파스콸레 (Don Pasquale) — 에르네스토','T.leg','it',3,'op','','','세레나데, 여린 높은 음');
R('donizetti','Cercherò lontana terra','돈 파스콸레 (Don Pasquale) — 에르네스토','T.leg T.lyr','it',3,'op','','','긴 선율, 트럼펫 독주 뒤');
R('bellini','A te, o cara','청교도 (I puritani) — 아르투로','T.leg','it',4,'op','','','합창 위로 떠오르는 높은 음');
R('mozart','Il mio tesoro intanto','돈 조반니 (Don Giovanni) — 돈 오타비오','T.leg T.lyr','it',4,'op','','','아주 긴 굴림을 숨 하나로');
R('mozart','Dalla sua pace','돈 조반니 (Don Giovanni) — 돈 오타비오','T.leg T.lyr','it',3,'op','','','느린 레가토, 고른 소리');
R('mozart','Dies Bildnis ist bezaubernd schön','마술피리 (Die Zauberflöte) — 타미노','T.lyr T.leg','de',3,'op','','','독일어 말을 레가토로');
R('mozart','Un\'aura amorosa','코지 판 투테 (Così fan tutte) — 페란도','T.leg T.lyr','it',3,'op','','','여린 높은 음과 긴 숨');
R('mozart','Konstanze, Konstanze, dich wiederzusehen','후궁 탈출 (Die Entführung aus dem Serail) — 벨몬테','T.lyr T.leg','de',3,'op','','','설렘을 담은 레가토');
R('mozart','Ich baue ganz auf deine Stärke','후궁 탈출 (Die Entführung aus dem Serail) — 벨몬테','T.leg','de',4,'op','','','긴 굴림 구간');
R('flotow','M\'appari tutt\'amor','마르타 (Martha) — 리오넬','T.lyr','it',3,'op','','','부드러운 레가토에서 높은 끝');
R('verdi','Questa o quella','리골레토 (Rigoletto) — 만토바 공작','T.lyr','it',3,'op','','','가볍고 빠른 말투');
R('verdi','La donna è mobile','리골레토 (Rigoletto) — 만토바 공작','T.lyr','it',3,'op','','','짧은 곡으로 고음 준비');
R('verdi','Parmi veder le lagrime','리골레토 (Rigoletto) — 만토바 공작','T.lyr','it',4,'op','','','긴 레가토와 높은 음');
R('verdi','Lunge da lei… De\' miei bollenti spiriti','라 트라비아타 (La traviata) — 알프레도','T.lyr','it',3,'op','','','레치타티보와 밝은 선율');
R('verdi','Dal labbro il canto estasiato vola','팔스타프 (Falstaff) — 펜톤','T.lyr','it',3,'op','','','여리고 밝은 높은 음');
R('verdi','Quando le sere al placido','루이자 밀러 (Luisa Miller) — 로돌포','T.lyr T.spi','it',4,'op','','','긴 레가토, 감정 쌓기');
R('verdi','Ma se m\'è forza perderti','가면무도회 (Un ballo in maschera) — 리카르도','T.spi T.lyr','it',4,'op','','','레치타티보와 긴 선율');
R('verdi','Celeste Aida','아이다 (Aida) — 라다메스','T.spi','it',4,'op','-B♭4','끝 B♭4 (적힌 것은 여리게)','끝 높은 음을 여리게 끝내기');
R('verdi','Ah sì, ben mio','일 트로바토레 (Il trovatore) — 만리코','T.spi','it',4,'op','','','느린 레가토와 트릴');
R('verdi','Di quella pira','일 트로바토레 (Il trovatore) — 만리코','T.spi T.dra','it',4,'op','','','힘 있는 리듬 노래(카발레타)');
R('verdi','La vita è inferno… O tu che in seno agli angeli','운명의 힘 (La forza del destino) — 알바로','T.spi','it',4,'op','','','클라리넷 뒤 긴 선율');
R('verdi','Esultate!','오텔로 (Otello) — 오텔로','T.dra','it',4,'op','','','짧고 힘찬 첫 등장');
R('verdi','Niun mi tema','오텔로 (Otello) — 오텔로','T.dra','it',4,'op','','','어둡고 무거운 마지막 장면');
R('verdi','Ingemisco','레퀴엠 (Messa da Requiem)','T.spi T.lyr','la',4,'or','','','라틴어 긴 레가토와 높은 음');
R('puccini','Che gelida manina','라 보엠 (La bohème) — 로돌포','T.lyr','it',4,'op','-C5','높은 C5','말하듯 시작해 높은 C5까지');
R('puccini','Recondita armonia','토스카 (Tosca) — 카바라도시','T.spi T.lyr','it',3,'op','-B♭4','B♭4','짧은 곡으로 높은 B♭4 연습');
R('puccini','E lucevan le stelle','토스카 (Tosca) — 카바라도시','T.spi T.lyr','it',3,'op','-A4','A4 클라이맥스','클라리넷 뒤 여린 시작');
R('puccini','Nessun dorma','투란도트 (Turandot) — 칼라프','T.spi','it',4,'op','-B4','끝 B4','긴 B4 끝음 준비');
R('puccini','Donna non vidi mai','마농 레스코 (Manon Lescaut) — 데 그리외','T.spi','it',4,'op','','','첫눈에 반한 설렘, 긴 선율');
R('puccini','Ch\'ella mi creda','서부의 아가씨 (La fanciulla del West) — 존슨','T.spi','it',3,'op','','','짧고 넓은 선율');
R('puccini','Firenze è come un albero fiorito','잔니 스키키 (Gianni Schicchi) — 리누초','T.lyr','it',3,'op','','','밝고 힘찬 높은 음','대본(포르차노, 1970년 죽음)은 아직 저작권이 남은 나라가 많아요');
R('puccini','Addio, fiorito asil','나비부인 (Madama Butterfly) — 핑커턴','T.lyr T.spi','it',3,'op','','','짧은 곡의 높은 B♭4');
R('leoncavallo','Recitar!… Vesti la giubba','팔리아치 (Pagliacci) — 카니오','T.spi T.dra','it',4,'op','-A4','A4 "Ridi, Pagliaccio"','울음을 섞어도 목은 열고');
R('mascagni','Mamma, quel vino è generoso','카발레리아 루스티카나 (Cavalleria rusticana) — 투리두','T.spi','it',4,'op','','','작별 장면의 큰 감정');
R('giordano','Come un bel dì di maggio','안드레아 셰니에 (Andrea Chénier) — 셰니에','T.spi','it',4,'op','','','시 낭송 같은 긴 선율');
R('giordano','Amor ti vieta','페도라 (Fedora) — 로리스','T.spi T.lyr','it',3,'op','','','아주 짧은 곡, 넓은 선율');
R('cilea','È la solita storia del pastore','아를의 여인 (L\'arlesiana) — 페데리코','T.lyr','it',3,'op','','','슬픈 이야기를 말하듯');
R('ponchielli','Cielo e mar!','라 조콘다 (La Gioconda) — 엔초','T.spi','it',4,'op','','','바다를 그리는 긴 선율');
R('bizet','La fleur que tu m\'avais jetée','카르멘 (Carmen) — 돈 호세','T.lyr T.spi','fr',4,'op','-B♭4','끝 B♭4 여리게','높은 B♭4를 여리게');
R('bizet','Je crois entendre encore','진주조개잡이 (Les pêcheurs de perles) — 나디르','T.lyr T.leg','fr',3,'op','','','머리 소리 섞은 여린 고음');
R('gounod','Salut! demeure chaste et pure','파우스트 (Faust) — 파우스트','T.lyr','fr',4,'op','-C5','높은 C5','바이올린 독주와 높은 C5');
R('gounod','Ah! lève-toi, soleil!','로미오와 줄리엣 (Roméo et Juliette) — 로미오','T.lyr','fr',4,'op','','','밝은 프랑스어 선율');
R('massenet','En fermant les yeux (Le rêve)','마농 (Manon) — 데 그리외','T.lyr','fr',3,'op','','','속삭이듯 여린 소리');
R('massenet','Pourquoi me réveiller','베르테르 (Werther) — 베르테르','T.lyr','fr',4,'op','','','짧고 강렬한 감정');
R('offenbach','Il était une fois à la cour d\'Eisenach','호프만의 이야기 (Les contes d\'Hoffmann) — 호프만','T.lyr','fr',4,'op','','','이야기 노래, 합창과 함께');
R('lalo','Vainement, ma bien-aimée','이스의 왕 (Le roi d\'Ys) — 밀리오','T.lyr','fr',3,'op','','','세레나데, 여린 높은 음');
R('meyerbeer','Ô paradis','아프리카의 여인 (L\'Africaine) — 바스코 다 가마','T.spi','fr',4,'op','','','넓은 선율과 큰 끝');
R('tchaikovsky','Kuda, kuda vy udalilis\' (Куда, куда)','예브게니 오네긴 (Евгений Онегин) — 렌스키','T.lyr','ru',4,'op','','','러시아어 긴 독백');
R('lehar','Dein ist mein ganzes Herz','미소의 나라 (Das Land des Lächelns) — 수총','T.lyr T.spi','de',3,'op','','','오페레타 큰 선율');
R('rstrauss','Di rigori armato il seno','장미의 기사 (Der Rosenkavalier) — 이탈리아 가수','T.lyr','it',4,'op','','','높은 음이 많은 짧은 아리아');
R('weber','Durch die Wälder, durch die Auen','마탄의 사수 (Der Freischütz) — 막스','T.spi T.dra','de',4,'op','','','독일 낭만 오페라 큰 선율');
R('beethoven','Gott! welch Dunkel hier!','피델리오 (Fidelio) — 플로레스탄','T.dra T.hel','de',4,'op','','','첫 "Gott!" 긴 음 키우기');
R('wagner','In fernem Land','로엔그린 (Lohengrin) — 로엔그린','T.hel T.spi','de',4,'op','','','긴 이야기를 고른 소리로');
R('wagner','Mein lieber Schwan','로엔그린 (Lohengrin) — 로엔그린','T.hel T.spi','de',4,'op','','','작별을 여리게');
R('wagner','Winterstürme wichen dem Wonnemond','발퀴레 (Die Walküre) — 지크문트','T.hel','de',4,'op','','','봄 노래, 가운데 음역 레가토');
R('wagner','Morgenlich leuchtend im rosigen Schein (Preislied)','뉘른베르크의 마이스터징거 (Die Meistersinger) — 발터','T.hel T.spi','de',4,'op','','','넓은 선율과 높은 A4');
R('wagner','Inbrunst im Herzen (Romerzählung)','탄호이저 (Tannhäuser) — 탄호이저','T.hel','de',4,'op','','','아주 긴 이야기 장면');
R('wagner','Amfortas! Die Wunde!','파르지팔 (Parsifal) — 파르지팔','T.hel','de',4,'op','','','깨달음의 큰 외침');
R('wagner','Nothung! Nothung! Neidliches Schwert!','지크프리트 (Siegfried) — 지크프리트','T.hel','de',4,'op','','','오래 버티는 힘과 리듬');
R('wagner','Allmächt\'ger Vater, blick herab','리엔치 (Rienzi) — 리엔치','T.hel','de',4,'op','','','기도처럼 긴 레가토');
R('handel','Comfort ye… Ev\'ry valley shall be exalted','메시아 (Messiah)','T.lyr','en',2,'or','','','레치타티보와 굴림 첫걸음');
R('handel','Thou shalt break them','메시아 (Messiah)','T.lyr','en',3,'or','','','힘 있는 굴림');
R('handel','Where\'er you walk','세멜레 (Semele) — 유피테르','T.lyr ALL','en',2,'op','','','느린 영어 레가토');
R('handel','Waft her, angels, through the skies','입다 (Jephtha)','T.lyr','en',3,'or','','','긴 선율과 굴림');
R('handel','Sound an alarm','유다스 마카베우스 (Judas Maccabaeus)','T.lyr T.spi','en',3,'or','','','힘찬 굴림');
R('haydn','Mit Würd\' und Hoheit angetan','천지창조 (Die Schöpfung) — 우리엘','T.lyr','de',3,'or','','','당당한 선율과 여린 끝');
R('bach','Ich will bei meinem Jesu wachen','마태 수난곡 (Matthäus-Passion) BWV 244','T.lyr','de',3,'or','','','오보에와 합창 사이 레가토');
R('bach','Ach, mein Sinn','요한 수난곡 (Johannes-Passion) BWV 245','T.lyr','de',3,'or','','','점 리듬과 큰 감정');
R('bach','Frohe Hirten, eilt, ach eilet','크리스마스 오라토리오 (Weihnachtsoratorium) BWV 248','T.lyr T.leg','de',4,'or','','','플루트와 빠른 굴림');
R('mendelssohn','If with all your hearts','엘리야 (Elijah)','T.lyr','en',2,'or','','','부드러운 영어 레가토');
R('rossini','Cujus animam gementem','스타바트 마테르 (Stabat Mater)','T.lyr T.spi','la',4,'or','','','행진 리듬과 높은 D♭5');
R('monteverdi','Tu se\' morta','오르페오 (L\'Orfeo) — 오르페오','T.lyr Br.lyr','it',3,'op','','','말하듯 노래하기(레치타르 칸탄도)');
R('beethoven','Adelaide','Op.46','T.lyr','de',3,'li','','','긴 레가토와 빠른 끝');
R('schubert','Das Wandern','아름다운 물방앗간 아가씨 (Die schöne Müllerin) D 795','T.lyr ALL','de',1,'li','','','걷는 리듬, 독일어 첫걸음');
R('schubert','Gute Nacht','겨울 나그네 (Winterreise) D 911','T.lyr Br.lyr Bs.can','de',2,'li','','','걷는 박자로 긴 이야기');
R('schubert','Der Lindenbaum','겨울 나그네 (Winterreise) D 911','T.lyr Br.lyr Bs.can','de',2,'li','','','민요처럼 단순한 선율');
R('schumann','Im wunderschönen Monat Mai','시인의 사랑 (Dichterliebe) Op.48','T.lyr Br.lyr','de',2,'li','','','여린 소리, 끝나지 않는 화성');
R('schumann','Ich grolle nicht','시인의 사랑 (Dichterliebe) Op.48','T.lyr Br.lyr','de',3,'li','','','큰 소리를 조이지 않고');
R('faure','Lydia','Op.4 2번','T.lyr S.lyr','fr',2,'me','','','프랑스어 레가토 첫걸음');
R('debussy','Nuit d\'étoiles','','T.lyr S.lyr','fr',2,'me','','','밝은 높은 소리 프랑스어');
R('hahn','L\'heure exquise','회색 노래 (Chansons grises)','ALL','fr',2,'me','','','속삭이듯 여린 소리');
R('tosti','Ideale','','T.lyr ALL','it',2,'so','','','이탈리아어 레가토 첫걸음');
R('tosti','\'A vucchella','','T.lyr ALL','nap',2,'so','','','가볍고 귀여운 나폴리어');
R('tosti','L\'ultima canzone','','T.lyr Br.lyr','it',3,'so','','','왈츠 리듬과 높은 끝');
R('tosti','Marechiare','','T.lyr Br.lyr','nap',3,'so','','','밝은 나폴리 노래');
R('dicapua','\'O sole mio','나폴리 노래','T.lyr T.spi','nap',2,'so','','','힘찬 높은 음과 레가토');
R('decurtis','Torna a Surriento','나폴리 노래','T.lyr T.spi','nap',2,'so','','','단조·장조 바뀜 표현');
R('cardillo','Core \'ngrato','나폴리 노래','T.lyr T.spi','nap',3,'so','','','큰 감정, 높은 음 준비');
R('rossini','La danza','저녁 음악회 (Soirées musicales)','T.lyr ALL','it',3,'so','','','빠른 타란텔라 말 붙이기');
R('britten','Now the Great Bear and Pleiades','피터 그라임스 (Peter Grimes) — 그라임스','T.lyr T.dra','en',4,'mo','','','한 음에 머무는 긴 선율');
R('britten','The Salley Gardens','영국 민요 편곡 1집','T.lyr ALL','en',1,'en','','','단순한 민요, 영어 첫걸음');
R('purcell','I attempt from love\'s sickness to fly','인디언 퀸 (The Indian Queen)','ALL','en',1,'en','','','가볍고 짧은 바로크 노래');
R('dowland','Come again, sweet love doth now invite','첫 번째 노래책 (First Booke of Songs)','ALL','en',1,'en','','','류트 노래, 말과 리듬');
R('dowland','Flow, my tears','두 번째 노래책 (Second Booke of Songs)','ALL','en',2,'en','','','곧은 소리, 내려가는 선율');

/* ================= 바리톤 · 베이스바리톤 ================= */
R('mozart','Deh, vieni alla finestra','돈 조반니 (Don Giovanni) — 돈 조반니','Br.lyr','it',2,'op','','','만돌린 세레나데, 여린 레가토');
R('mozart','Fin ch\'han dal vino','돈 조반니 (Don Giovanni) — 돈 조반니','Br.lyr Br.bb','it',3,'op','','','아주 빠른 말과 숨');
R('mozart','Donne mie, la fate a tanti','코지 판 투테 (Così fan tutte) — 굴리엘모','Br.lyr','it',3,'op','','','빠른 이탈리아어 말맛');
R('mozart','Der Vogelfänger bin ich ja','마술피리 (Die Zauberflöte) — 파파게노','Br.lyr','de',1,'op','','','민요풍, 독일어 첫걸음');
R('mozart','Ein Mädchen oder Weibchen','마술피리 (Die Zauberflöte) — 파파게노','Br.lyr','de',2,'op','','','종 소리 반주, 가벼운 소리');
R('mozart','Hai già vinta la causa!… Vedrò mentr\'io sospiro','피가로의 결혼 (Le nozze di Figaro) — 백작','Br.lyr Br.ver','it',4,'op','','','화난 레치타티보와 굴림');
R('mozart','Non più andrai','피가로의 결혼 (Le nozze di Figaro) — 피가로','Br.bb Bs.can','it',2,'op','C3-E4','가운데 음역','행진 리듬, 또렷한 말');
R('mozart','Se vuol ballare','피가로의 결혼 (Le nozze di Figaro) — 피가로','Br.bb Bs.can','it',2,'op','','','비꼬는 말투, 리듬 바뀜');
R('mozart','Aprite un po\' quegl\'occhi','피가로의 결혼 (Le nozze di Figaro) — 피가로','Br.bb Bs.can','it',3,'op','','','빠른 말과 호른 반주');
R('rossini','Largo al factotum','세비야의 이발사 (Il barbiere di Siviglia) — 피가로','Br.lyr','it',4,'op','-G4','적힌 최고음 G4','아주 빠른 말(파를란도)');
R('donizetti','Bella siccome un angelo','돈 파스콸레 (Don Pasquale) — 말라테스타','Br.lyr','it',3,'op','','','부드러운 벨칸토 레가토');
R('donizetti','Come Paride vezzoso','사랑의 묘약 (L\'elisir d\'amore) — 벨코레','Br.lyr','it',3,'op','','','뽐내는 말투와 굴림');
R('donizetti','Cruda, funesta smania','람메르무어의 루치아 (Lucia di Lammermoor) — 엔리코','Br.ver','it',4,'op','','','화난 카발레타');
R('verdi','Pari siamo!','리골레토 (Rigoletto) — 리골레토','Br.ver','it',4,'op','','','독백, 말과 노래 오가기');
R('verdi','Cortigiani, vil razza dannata','리골레토 (Rigoletto) — 리골레토','Br.ver','it',4,'op','','','분노에서 애원으로');
R('verdi','Di Provenza il mar, il suol','라 트라비아타 (La traviata) — 제르몽','Br.ver Br.lyr','it',3,'op','','','긴 레가토, 따뜻한 소리');
R('verdi','Il balen del suo sorriso','일 트로바토레 (Il trovatore) — 루나 백작','Br.ver','it',4,'op','','','높은 음역 긴 레가토');
R('verdi','Eri tu che macchiavi quell\'anima','가면무도회 (Un ballo in maschera) — 레나토','Br.ver','it',4,'op','','','분노와 그리움 대비');
R('verdi','Credo in un Dio crudel','오텔로 (Otello) — 야고','Br.ver','it',4,'op','','','악역의 말투와 큰 소리');
R('verdi','Per me giunto… O Carlo, ascolta','돈 카를로 (Don Carlo) — 로드리고','Br.lyr Br.ver','it',4,'op','','','긴 레가토로 죽음 장면');
R('verdi','Pietà, rispetto, amore','맥베스 (Macbeth) — 맥베스','Br.ver','it',4,'op','','','어두운 레가토');
R('verdi','È sogno? o realtà?','팔스타프 (Falstaff) — 포드','Br.ver','it',4,'op','','','질투로 커지는 독백');
R('verdi','Urna fatale del mio destino','운명의 힘 (La forza del destino) — 카를로','Br.ver','it',4,'op','','','긴 선율과 카발레타');
R('leoncavallo','Si può?… Signore! Signori! (Prologo)','팔리아치 (Pagliacci) — 토니오','Br.ver','it',4,'op','','','관객에게 말하듯, 높은 끝');
R('giordano','Nemico della patria','안드레아 셰니에 (Andrea Chénier) — 제라르','Br.ver','it',4,'op','','','양심과 분노의 독백');
R('gounod','Avant de quitter ces lieux','파우스트 (Faust) — 발랑탱','Br.lyr','fr',3,'op','','','기도하는 레가토');
R('bizet','Votre toast (Couplets du toréador)','카르멘 (Carmen) — 에스카밀로','Br.bb','fr',3,'op','','','낮은 음과 뽐내는 리듬');
R('massenet','Vision fugitive','에로디아드 (Hérodiade) — 에로드','Br.lyr Br.ver','fr',4,'op','','','프랑스어 긴 선율');
R('thomas','Ô vin, dissipe la tristesse','햄릿 (Hamlet) — 햄릿','Br.lyr','fr',4,'op','','','술 노래, 밝은 높은 음');
R('tchaikovsky','Ya vas lyublyu (Я вас люблю)','스페이드의 여왕 (Пиковая дама) — 옐레츠키','Br.lyr','ru',3,'op','','','러시아어 긴 레가토');
R('tchaikovsky','Vy mne pisali (Вы мне писали)','예브게니 오네긴 (Евгений Онегин) — 오네긴','Br.lyr','ru',3,'op','','','차갑게 타이르는 말투');
R('rachmaninoff','Ves\' tabor spit (Aleko\'s Cavatina)','알레코 (Алеко) — 알레코','Br.ver Bs.can','ru',4,'op','','','러시아어 큰 독백');
R('wagner','O du mein holder Abendstern','탄호이저 (Tannhäuser) — 볼프람','Br.lyr','de',3,'op','','','아주 고른 레가토');
R('wagner','Die Frist ist um','방황하는 네덜란드인 (Der fliegende Holländer) — 네덜란드인','Br.bb','de',4,'op','','','긴 독백, 힘 나누기');
R('wagner','Leb wohl, du kühnes, herrliches Kind!','발퀴레 (Die Walküre) — 보탄','Br.bb','de',4,'op','','','아주 긴 작별 장면');
R('wagner','Was duftet doch der Flieder','뉘른베르크의 마이스터징거 (Die Meistersinger) — 작스','Br.bb','de',4,'op','','','말하듯 생각하는 독백');
R('wagner','Wahn! Wahn! Überall Wahn!','뉘른베르크의 마이스터징거 (Die Meistersinger) — 작스','Br.bb','de',4,'op','','','긴 독백, 감정 쌓기');
R('korngold','Mein Sehnen, mein Wähnen (Pierrots Tanzlied)','죽음의 도시 (Die tote Stadt) — 프리츠','Br.lyr','de',3,'op','','','부드러운 왈츠 레가토');
R('lehar','Da geh\' ich zu Maxim','유쾌한 미망인 (Die lustige Witwe) — 다닐로','Br.lyr','de',2,'op','','','오페레타 말맛');
R('faure','Libera me','레퀴엠 (Requiem) Op.48','Br.lyr','la',2,'or','','','곧은 라틴어 선율');
R('brahms','Herr, lehre doch mich','독일 레퀴엠 (Ein deutsches Requiem) Op.45','Br.lyr Br.bb','de',3,'or','','','합창과 주고받는 독창');
R('mendelssohn','It is enough','엘리야 (Elijah)','Br.bb Bs.can','en',3,'or','','','지친 마음, 긴 레가토');
R('mendelssohn','Lord God of Abraham','엘리야 (Elijah)','Br.bb Bs.can','en',2,'or','','','기도하는 따뜻한 소리');
R('schubert','Der Atlas','백조의 노래 (Schwanengesang) D 957','Br.ver Br.bb','de',3,'li','','','짧고 힘센 독일어');
R('schubert','Der Leiermann','겨울 나그네 (Winterreise) D 911','Br.lyr Bs.can T.lyr','de',2,'li','','','텅 빈 듯 담담한 소리');
R('schubert','Erlkönig','D 328','Br.lyr T.lyr M.mez','de',4,'li','','','네 인물의 목소리 바꾸기');
R('schumann','Die beiden Grenadiere','Op.49 1번','Br.ver Bs.can','de',3,'li','','','행진 리듬, 끝의 큰 소리');
R('loewe','Edward','Op.1 1번','Br.ver Bs.can','de',3,'li','','','대화하는 발라드');
R('loewe','Tom der Reimer','Op.135','Br.lyr Bs.can','de',2,'li','','','이야기하는 발라드');
R('loewe','Archibald Douglas','Op.128','Br.ver Bs.can','de',4,'li','','','긴 발라드, 장면 바꾸기');
R('mahler','Ging heut\' morgen übers Feld','방랑하는 젊은이의 노래 (Lieder eines fahrenden Gesellen)','Br.lyr M.mez','de',3,'li','','','밝게 걷는 노래');
R('faure','La mer est infinie','꿈의 수평선 (L\'horizon chimérique) Op.118','Br.lyr','fr',3,'me','','','넓은 바다 같은 레가토');
R('ravel','Chanson à boire','둘시네아를 그리는 돈키호테 (Don Quichotte à Dulcinée)','Br.lyr Br.bb','fr',3,'me','','','술 취한 리듬과 웃음','가사(모랑, 1976년 죽음)는 아직 저작권이 남아 있어요');
R('duparc','Phidylé','','Br.lyr T.lyr','fr',3,'me','','','여린 시작에서 큰 끝까지');
R('duparc','L\'invitation au voyage','','Br.lyr M.mez S.lyr','fr',3,'me','','','물결 반주 위 긴 선율');
R('poulenc','Hôtel','평범한 것들 (Banalités)','Br.lyr ALL','fr',2,'me','','','느긋한 말투의 짧은 노래');
R('butterworth','Loveliest of trees','슈롭셔의 젊은이 (A Shropshire Lad)','Br.lyr','en',2,'en','','','영어 레가토, 여린 소리');
R('rvw','The Vagabond','여행의 노래 (Songs of Travel)','Br.lyr Br.bb','en',2,'en','','','걷는 리듬, 무게 있는 영어');
R('ireland','Sea Fever','','Br.lyr','en',2,'en','','','바다 그리움, 긴 프레이즈');
R('finzi','Let us garlands bring','Op.18','Br.lyr','en',3,'en','','','셰익스피어 노래 묶음');
R('copland','The Boatmen\'s Dance','옛 미국 노래 (Old American Songs) 1집','Br.lyr Br.bb','en',2,'en','','','빠른 리듬과 말');

/* ================= 베이스 ================= */
R('mozart','Madamina, il catalogo è questo','돈 조반니 (Don Giovanni) — 레포렐로','Bs.buf Br.bb','it',3,'op','','','빠른 말과 느린 미뉴에트');
R('mozart','Ho capito, signor, sì!','돈 조반니 (Don Giovanni) — 마세토','Bs.buf Br.lyr','it',2,'op','','','짧고 화난 말투');
R('mozart','In diesen heil\'gen Hallen','마술피리 (Die Zauberflöte) — 자라스트로','Bs.pro Bs.can','de',3,'op','F#2-','낮은 F#2까지','낮은 음을 누르지 않고 깊게');
R('mozart','O Isis und Osiris','마술피리 (Die Zauberflöte) — 자라스트로','Bs.pro Bs.can','de',3,'op','F2-','낮은 F2까지','느린 기도, 낮은 음 울림');
R('mozart','O, wie will ich triumphieren','후궁 탈출 (Die Entführung aus dem Serail) — 오스민','Bs.buf Bs.pro','de',4,'op','D2-','아주 낮은 D2 긴 음','아주 낮은 D2 긴 음');
R('mozart','Solche hergelaufne Laffen','후궁 탈출 (Die Entführung aus dem Serail) — 오스민','Bs.buf','de',3,'op','','','화난 빠른 말');
R('mozart','La vendetta','피가로의 결혼 (Le nozze di Figaro) — 바르톨로','Bs.buf','it',3,'op','','','아주 빠른 말(파타 노래)');
R('mozart','Per questa bella mano','콘서트 아리아 K.612 (더블베이스 함께)','Bs.can','it',3,'op','','','더블베이스와 넓은 음역');
R('rossini','La calunnia è un venticello','세비야의 이발사 (Il barbiere di Siviglia) — 바실리오','Bs.buf Bs.can','it',3,'op','','','작게 시작해 크게(크레셴도)');
R('rossini','A un dottor della mia sorte','세비야의 이발사 (Il barbiere di Siviglia) — 바르톨로','Bs.buf','it',4,'op','','','아주 빠른 말(파를란도)');
R('rossini','Miei rampolli femminini','라 체네렌톨라 (La Cenerentola) — 돈 마니피코','Bs.buf','it',3,'op','','','우스운 연기와 빠른 말');
R('donizetti','Udite, udite, o rustici','사랑의 묘약 (L\'elisir d\'amore) — 둘카마라','Bs.buf','it',3,'op','','','약장수 말투, 빠른 말');
R('pergolesi','Sempre in contrasti','마님이 된 하녀 (La serva padrona) — 우베르토','Bs.buf','it',2,'op','','','짧고 투덜대는 말투');
R('bellini','Vi ravviso, o luoghi ameni','몽유병의 여인 (La sonnambula) — 로돌포 백작','Bs.can','it',3,'op','','','벨칸토 베이스 레가토');
R('bellini','Cinta di fiori','청교도 (I puritani) — 조르조','Bs.can','it',3,'op','','','이야기하듯 긴 선율');
R('verdi','Ella giammai m\'amò','돈 카를로 (Don Carlo) — 필리포 2세','Bs.can','it',4,'op','','','첼로 독주 뒤 긴 독백');
R('verdi','Il lacerato spirito','시몬 보카네그라 (Simon Boccanegra) — 피에스코','Bs.can Bs.pro','it',4,'op','','','낮은 음과 긴 레가토');
R('verdi','Come dal ciel precipita','맥베스 (Macbeth) — 방코','Bs.can','it',3,'op','','','어두운 예감, 레가토');
R('verdi','Vieni, o Levita!… Tu sul labbro de\' veggenti','나부코 (Nabucco) — 자카리아','Bs.can','it',4,'op','','','기도처럼 넓은 선율');
R('verdi','Infelice! e tuo credevi','에르나니 (Ernani) — 실바','Bs.can','it',4,'op','','','벨칸토 베이스 긴 선율');
R('verdi','Confutatis maledictis','레퀴엠 (Messa da Requiem)','Bs.can','la',4,'or','','','라틴어 긴 선율과 큰 소리');
R('gounod','Le veau d\'or','파우스트 (Faust) — 메피스토펠레스','Bs.can Br.bb','fr',3,'op','','','힘찬 리듬, 악마 말투');
R('gounod','Vous qui faites l\'endormie','파우스트 (Faust) — 메피스토펠레스','Bs.can Br.bb','fr',3,'op','','','비웃는 세레나데, 웃음');
R('puccini','Vecchia zimarra, senti','라 보엠 (La bohème) — 콜리네','Bs.can','it',2,'op','','','짧은 곡, 따뜻한 낮은 소리');
R('halevy','Si la rigueur et la vengeance','유대 여인 (La Juive) — 브로니','Bs.can Bs.pro','fr',3,'op','','','넓고 느린 레가토');
R('meyerbeer','Piff, paff','위그노 교도 (Les Huguenots) — 마르셀','Bs.can Bs.buf','fr',4,'op','','','전투 노래, 낮은 음');
R('mussorgsky','Dostig ya vysshey vlasti (Достиг я высшей власти)','보리스 고두노프 (Борис Годунов) — 보리스','Bs.can Br.bb','ru',4,'op','','','러시아어 긴 독백');
R('tchaikovsky','Lyubvi vse vozrasty pokorny (Любви все возрасты покорны)','예브게니 오네긴 (Евгений Онегин) — 그레민','Bs.can Bs.pro','ru',3,'op','','','긴 레가토, 따뜻한 낮은 소리');
R('glinka','Ty vzoydyosh, moya zarya (Ты взойдёшь, моя заря)','이반 수사닌 (Иван Сусанин) — 수사닌','Bs.can','ru',4,'op','','','러시아어 긴 장면');
R('wagner','Tatest du\'s wirklich?','트리스탄과 이졸데 (Tristan und Isolde) — 마르케 왕','Bs.can','de',4,'op','','','긴 탄식, 고른 소리');
R('weber','Schweig, schweig, damit dich niemand warnt','마탄의 사수 (Der Freischütz) — 카스파르','Bs.can Br.bb','de',4,'op','','','악역의 빠른 말과 큰 소리');
R('nicolai','Als Büblein klein an der Mutterbrust','윈저의 유쾌한 아낙네들 (Die lustigen Weiber von Windsor) — 팔스타프','Bs.buf','de',3,'op','','','술 노래, 우스운 연기');
R('lortzing','O sancta justitia','차르와 목수 (Zar und Zimmermann) — 판 베트','Bs.buf','de',3,'op','','','허풍 떠는 말투');
R('rstrauss','Ohne mich, ohne mich','장미의 기사 (Der Rosenkavalier) — 옥스 남작','Bs.buf','de',4,'op','','','왈츠, 느긋하고 뻔뻔한 말투');
R('handel','Why do the nations so furiously rage together','메시아 (Messiah)','Bs.can Br.bb','en',3,'or','','','빠른 굴림을 힘 있게');
R('handel','The trumpet shall sound','메시아 (Messiah)','Bs.can Br.bb','en',3,'or','','','트럼펫과 함께 당당하게');
R('handel','The people that walked in darkness','메시아 (Messiah)','Bs.can','en',3,'or','','','반주와 같은 선율, 음정 정확히');
R('handel','But who may abide the day of his coming','메시아 (Messiah)','Bs.can M.alt','en',3,'or','','','느린 부분과 빠른 굴림');
R('handel','O ruddier than the cherry','아시스와 갈라테아 (Acis and Galatea) — 폴리페무스','Bs.buf Bs.can','en',3,'op','','','리코더와 우스운 굴림');
R('bach','Mache dich, mein Herze, rein','마태 수난곡 (Matthäus-Passion) BWV 244','Bs.can Br.bb','de',3,'or','','','긴 레가토, 숨 나누기');
R('bach','Komm, süßes Kreuz','마태 수난곡 (Matthäus-Passion) BWV 244','Bs.can Br.bb','de',3,'or','','','비올라 다 감바와 점 리듬');
R('bach','Gerne will ich mich bequemen','마태 수난곡 (Matthäus-Passion) BWV 244','Bs.can Br.bb','de',3,'or','','','밝은 굴림');
R('bach','Betrachte, meine Seel\'','요한 수난곡 (Johannes-Passion) BWV 245','Bs.can Br.bb','de',3,'or','','','짧은 아리오소, 여린 소리');
R('bach','Großer Herr, o starker König','크리스마스 오라토리오 (Weihnachtsoratorium) BWV 248','Bs.can Br.bb','de',3,'or','','','트럼펫과 당당한 선율');
R('bach','Ich habe genug','칸타타 BWV 82','Bs.can Br.bb','de',3,'or','','','오보에와 긴 레가토');
R('bach','Ich will den Kreuzstab gerne tragen','칸타타 BWV 56','Bs.can Br.bb','de',3,'or','','','긴 굴림, 무게 있는 소리');
R('haydn','Rollend in schäumenden Wellen','천지창조 (Die Schöpfung) — 라파엘','Bs.can','de',3,'or','','','그림 그리듯 장면 바꾸기');
R('haydn','Nun scheint in vollem Glanze der Himmel','천지창조 (Die Schöpfung) — 라파엘','Bs.can Bs.pro','de',3,'or','','','낮은 음까지 고른 소리');
R('mozart','Tuba mirum','레퀴엠 (Requiem) K.626','Bs.can','la',3,'or','','','4중창(B·T·A·S)의 첫 베이스 독창 부분, 트롬본과');
R('rossini','Pro peccatis','스타바트 마테르 (Stabat Mater)','Bs.can','la',3,'or','','','당당한 라틴어 레가토');
R('brahms','Denn es gehet dem Menschen wie dem Vieh','네 개의 엄숙한 노래 (Vier ernste Gesänge) Op.121','Bs.can Br.bb','de',4,'li','','','성경 말씀, 어두운 소리');
R('schubert','Der Wanderer','D 489','Bs.can Br.lyr','de',3,'li','','','어두운 낮은 음 레가토');
R('mussorgsky','Pesnya o blokhe (Песня о блохе)','벼룩의 노래','Bs.buf Bs.can','ru',3,'so','','','웃음소리와 러시아어');
R('lablache','Méthode complète de chant','','Bs.can Br.lyr','',2,'et','','','베이스 가수가 쓴 발성 책');
R('concone','40 Lessons','Op.17 (베이스·바리톤용)','Bs.can Br.lyr','',1,'et','','','낮은 목소리 레가토 연습곡');

/* ================= 모든 성부: 이탈리아 옛 노래 ================= */
R('caccini','Amarilli, mia bella','새 음악 (Le nuove musiche)','ALL','it',1,'an','','','말하듯 노래하기, 긴 숨');
R('giordani','Caro mio ben','','ALL','it',1,'an','','','첫 이탈리아 노래, 레가토');
R('carissimi','Vittoria, mio core!','','ALL','it',2,'an','','','밝은 리듬과 짧은 굴림');
R('caldara','Sebben, crudele','사랑은 속임수를 이긴다 (La costanza in amor vince l\'inganno)','ALL','it',1,'an','','','같은 선율 세 번, 고른 소리');
R('caldara','Come raggio di sol','','ALL','it',2,'an','','','아주 느린 긴 음');
R('caldara','Selve amiche','사랑은 속임수를 이긴다 (La costanza in amor vince l\'inganno)','ALL','it',1,'an','','','부드러운 레가토 첫걸음');
R('caldara','Alma del core','사랑은 속임수를 이긴다 (La costanza in amor vince l\'inganno)','ALL','it',2,'an','','','짧은 꾸밈음');
R('ascarlatti','Le violette','피로와 데메트리오 (Pirro e Demetrio)','ALL','it',2,'an','','','가볍고 또렷한 말');
R('ascarlatti','O cessate di piagarmi','폼페오 (Il Pompeo)','ALL','it',1,'an','','','단순한 선율, 긴 숨');
R('ascarlatti','Già il sole dal Gange','정숙한 사랑 (L\'honestà negli amori)','ALL','it',2,'an','','','밝은 리듬과 굴림');
R('ascarlatti','Se Florindo è fedele','','ALL','it',1,'an','','','가볍고 짧은 노래');
R('durante','Danza, danza, fanciulla gentile','','ALL','it',2,'an','','','빠른 춤 리듬과 굴림');
R('durante','Vergin, tutto amor','','ALL','it',1,'an','','','느린 기도, 레가토');
R('gluck','O del mio dolce ardor','파리스와 헬레나 (Paride ed Elena)','ALL','it',2,'an','','','긴 선율과 숨 나누기');
R('bononcini','Per la gloria d\'adorarvi','그리셀다 (Griselda)','ALL','it',1,'an','','','부드러운 3박 리듬');
R('paisiello','Nel cor più non mi sento','물방앗간 여인 (La molinara)','ALL','it',1,'an','','','짧고 밝은 선율');
R('lotti','Pur dicesti, o bocca bella','아르미니오 (Arminio)','ALL','it',2,'an','','','가벼운 꾸밈음');
R('cesti','Intorno all\'idol mio','오론테아 (Orontea)','ALL','it',2,'an','','','긴 레가토, 말 붙이기');
R('legrenzi','Che fiero costume','','ALL','it',2,'an','','','빠르고 또렷한 말');
R('falconieri','O bellissimi capelli','','ALL','it',2,'an','','','밝은 리듬, 짧은 굴림');
R('monteverdi','Lasciatemi morire','아리아나의 탄식 (Lamento d\'Arianna)','ALL','it',2,'an','','','말의 슬픔을 그대로');
R('parisotti','Se tu m\'ami, se sospiri','','ALL','it',1,'an','','','가볍고 재치 있는 말','오래 페르골레시 곡으로 알려졌지만 파리소티가 썼어요');
R('bellini','Vaga luna, che inargenti','','ALL','it',2,'so','','','벨칸토 첫걸음, 긴 선율');
R('bellini','Malinconia, ninfa gentile','여섯 개의 아리에타 (Sei ariette)','ALL','it',2,'so','','','짧은 벨칸토 레가토');
R('donizetti','Me voglio fà \'na casa','','ALL','nap',2,'so','','','밝은 나폴리 노래, 굴림');

/* ================= 모든 성부: 리트·멜로디·영어 ================= */
R('schubert','Heidenröslein','D 257','ALL','de',1,'li','','','짧은 민요풍, 독일어 첫걸음');
R('schubert','An die Musik','D 547','ALL','de',1,'li','','','긴 레가토, 숨 위치');
R('schubert','Die Forelle','D 550','ALL','de',2,'li','','','가볍게 튀는 리듬과 말');
R('schubert','Ellens dritter Gesang (Ave Maria)','D 839','ALL','de',2,'li','','','아주 긴 레가토');
R('schubert','Ständchen (Leise flehen meine Lieder)','백조의 노래 (Schwanengesang) D 957','ALL','de',2,'li','','','세레나데, 여린 소리');
R('schubert','Du bist die Ruh','D 776','ALL','de',2,'li','','','아주 느린 숨, 높은 음 여리게');
R('schumann','Widmung','미르테의 꽃 (Myrthen) Op.25 1번','ALL','de',2,'li','','','벅찬 선율과 조용한 가운데');
R('schumann','Mondnacht','리더크라이스 (Liederkreis) Op.39 5번','ALL','de',3,'li','','','아주 여린 긴 선율');
R('mendelssohn','Auf Flügeln des Gesanges','Op.34 2번','ALL','de',1,'li','','','물결 반주 위 레가토');
R('brahms','Wiegenlied','Op.49 4번','ALL','de',1,'li','','','자장가, 조용한 숨');
R('brahms','Vergebliches Ständchen','Op.84 4번','ALL','de',2,'li','','','두 인물 말투 바꾸기');
R('brahms','Von ewiger Liebe','Op.43 1번','M.mez Br.lyr S.spi','de',3,'li','','','인물 바뀜과 큰 끝');
R('wolf','Verborgenheit','뫼리케 가곡 (Mörike-Lieder)','ALL','de',2,'li','','','조용한 시작, 큰 가운데');
R('rstrauss','Morgen!','Op.27 4번','ALL','de',3,'li','','','긴 전주 뒤 아주 여린 소리');
R('rstrauss','Zueignung','Op.10 1번','ALL','de',2,'li','','','벅찬 끝 "Habe Dank"');
R('rstrauss','Allerseelen','Op.10 8번','ALL','de',3,'li','','','긴 선율, 감정 쌓기');
R('mozart','Das Veilchen','K.476','ALL','de',2,'li','','','작은 이야기 노래');
R('mozart','Abendempfindung','K.523','ALL','de',3,'li','','','긴 숨과 고른 소리');
R('beethoven','Ich liebe dich','WoO 123','ALL','de',1,'li','','','짧고 단순한 선율');
R('faure','Après un rêve','Op.7 1번','ALL','fr',2,'me','','','긴 레가토, 프랑스어 모음');
R('faure','Les roses d\'Ispahan','Op.39 4번','ALL','fr',2,'me','','','부드러운 프랑스어 선율');
R('faure','Mandoline','베네치아의 다섯 노래 (Cinq mélodies "de Venise") Op.58','ALL','fr',2,'me','','','가볍고 튀는 리듬');
R('debussy','Beau soir','','ALL','fr',2,'me','','','저녁 노을처럼 여린 소리');
R('duparc','Chanson triste','','ALL','fr',2,'me','','','긴 레가토, 따뜻한 소리');
R('hahn','À Chloris','','ALL','fr',2,'me','','','바로크풍 반주 위 레가토');
R('hahn','Si mes vers avaient des ailes','','ALL','fr',2,'me','','','가볍고 여린 소리');
R('gounod','Ave Maria (Bach–Gounod)','바흐 평균율 1번 전주곡 위 선율','ALL','la',1,'or','','','라틴어 긴 레가토 첫걸음');
R('tchaikovsky','Net, tol\'ko tot, kto znal (Нет, только тот, кто знал)','Op.6 6번','ALL','ru',2,'so','','','러시아어 첫걸음, 긴 선율');
R('dvorak','Když mne stará matka','집시의 노래 (Cigánské melodie) Op.55 4번','ALL','cs',2,'so','','','체코어, 고른 레가토');
R('quilter','Now sleeps the crimson petal','Op.3 2번','ALL','en',2,'en','','','영어 레가토, 여린 소리');
R('burleigh','Deep River','흑인 영가 편곡','ALL','en',2,'en','','','긴 숨, 낮은 음 울림');
R('purcell','Evening Hymn (Now that the sun hath veil\'d his light)','','ALL','en',3,'en','','','되풀이 베이스 위 알렐루야');
R('purcell','If music be the food of love','Z.379','ALL','en',2,'en','','','짧은 꾸밈음, 영어 말');
R('barber','Sure on this shining night','Op.13 3번','ALL','en',2,'mo','','','넓은 선율, 영어 모음');
R('copland','Simple Gifts','옛 미국 노래 (Old American Songs) 1집','ALL','en',1,'en','','','단순한 선율, 영어 첫걸음');
R('rorem','Early in the Morning','','ALL','en',2,'en','','','가벼운 영어 노래');
R('rvw','Silent Noon','생명의 집 (The House of Life)','ALL','en',3,'en','','','고요한 긴 선율');
R('poulenc','Les chemins de l\'amour','','S.lyr M.mez','fr',2,'me','','','왈츠, 프랑스어 말맛');

/* ================= 입문 연습곡 ================= */
R('vaccai','Metodo pratico di canto italiano','','ALL','it',1,'et','','','짧은 이탈리아어 연습곡 묶음');
R('vaccai','Manca sollecita più dell\'usato (1과 음계)','Metodo pratico di canto italiano','ALL','it',1,'et','','','음계를 레가토로');
R('concone','50 Lessons','Op.9 (가운데 목소리)','ALL','',1,'et','','','모음 하나로 레가토 연습곡');
R('concone','25 Lessons','Op.10','ALL','',2,'et','','','50곡 다음 단계 연습곡');
R('marchesi','Méthode de chant théorique et pratique','Op.31','S.col S.lyr M.mez','',2,'et','','','여성 목소리 굴림·트릴 연습');
R('panofka','24 Vocalises','','ALL','',2,'et','','','점점 어려워지는 보칼리제');
R('garcia','Traité complet de l\'art du chant','','ALL','fr',3,'et','','','벨칸토 발성 고전 교본(곡이 아닌 책)');
R('abt','Practical Singing Tutor','','ALL','',1,'et','','','짧은 연습곡, 첫 교본');
R('sieber','36 Eight-Measure Vocalises','','ALL','',1,'et','','','여덟 마디짜리 짧은 연습');
R('rossini','Gorgheggi e solfeggi','','S.col S.lyr M.mez T.leg','it',3,'et','','','로시니 굴림 연습');

/* ================= 합창 ================= */
R('mozart','Ave verum corpus','K.618','ALL','la',1,'ch','','','합창 레가토, 라틴어');
R('faure','Cantique de Jean Racine','Op.11','ALL','fr',2,'ch','','','긴 선율, 고른 소리 맞추기');
R('handel','Hallelujah','메시아 (Messiah)','ALL','en',2,'ch','','','힘찬 리듬, 영어 자음 맞추기');
R('bruckner','Locus iste','','ALL','la',1,'ch','','','화음 맞추기, 곧은 소리');
R('allegri','Miserere mei, Deus','','ALL','la',3,'ch','','','소프라노 높은 C6 (편곡판)');
R('tallis','If ye love me','','ALL','en',1,'ch','','','르네상스 4성부, 곧은 소리');
R('brahms','Wie lieblich sind deine Wohnungen','독일 레퀴엠 (Ein deutsches Requiem) Op.45','ALL','de',3,'ch','','','긴 레가토, 부드러운 소리');
R('palestrina','Sicut cervus','','ALL','la',2,'ch','','','성부마다 다른 선율 듣기');
R('victoria','O magnum mysterium','','ALL','la',2,'ch','','','조용한 화음, 숨 맞추기');
R('arcadelt','Il bianco e dolce cigno','','ALL','it',1,'ch','','','쉬운 마드리갈, 이탈리아어');
R('rachmaninoff','Bogoroditse Devo (Богородице Дево)','철야 기도 (Всенощное бдение) Op.37','ALL','ru',2,'ch','','','교회 슬라브어, 여린 화음');
R('mendelssohn','Denn er hat seinen Engeln befohlen','엘리야 (Elias)','ALL','de',2,'ch','','','두 합창 4성부, 고른 소리');
R('haydn','Die Himmel erzählen die Ehre Gottes','천지창조 (Die Schöpfung)','ALL','de',2,'ch','','','밝은 합창, 독일어 자음');
R('bach','O Haupt voll Blut und Wunden','마태 수난곡 (Matthäus-Passion) BWV 244 코랄','ALL','de',1,'ch','','','코랄 4성부 맞추기');
R('lotti','Crucifixus','','ALL','la',3,'ch','','','쌓이는 불협화음 음정');

/* ================= E4: 러시아 가곡·아리아 더함 (곡 정보만) ================= */
R('tchaikovsky','Puskay pogibnu ya (Пускай погибну я)','예브게니 오네긴 (Евгений Онегин) — 타티야나 편지 장면','S.lyr S.spi','ru',4,'op','','','긴 장면, 러시아어 말맛과 큰 선율');
R('tchaikovsky','Ya lyublyu vas, Olga (Я люблю вас, Ольга)','예브게니 오네긴 (Евгений Онегин) — 렌스키','T.lyr','ru',3,'op','','','밝은 고백, 높은 음 가볍게');
R('tchaikovsky','Ya ne sposobna k grusti tomnoy (Я не способна к грусти томной)','예브게니 오네긴 (Евгений Онегин) — 올가','M.con M.mez','ru',3,'op','','','낮은 음 밝게, 빠른 말');
R('tchaikovsky','Otkuda eti slyozy (Откуда эти слёзы)','스페이드의 여왕 (Пиковая дама) — 리자','S.spi S.lyr','ru',3,'op','','','조용한 아리오소, 긴 숨');
R('tchaikovsky','Uzh polnoch\' blizitsya (Уж полночь близится)','스페이드의 여왕 (Пиковая дама) — 리자','S.spi S.dra','ru',4,'op','','','극적인 장면, 힘 나누기');
R('tchaikovsky','Chto nasha zhizn\'? Igra! (Что наша жизнь? Игра!)','스페이드의 여왕 (Пиковая дама) — 게르만','T.dra T.spi','ru',4,'op','','','힘찬 소리, 조이지 않고');
R('tchaikovsky','Odnazhdy v Versale (Однажды в Версале)','스페이드의 여왕 (Пиковая дама) — 톰스키 발라드','Br.lyr Br.ver','ru',3,'op','','','이야기하듯, 빠른 러시아어');
R('tchaikovsky','Podrugi milye (Подруги милые)','스페이드의 여왕 (Пиковая дама) — 폴리나 로망스','M.con M.alt','ru',3,'op','','','낮은 음 따뜻하게');
R('tchaikovsky','Kto mozhet sravnit\'sya s Matil\'doy moyey (Кто может сравниться с Матильдой моей)','이올란타 (Иоланта) — 로베르트','Br.lyr Br.ver','ru',3,'op','','','힘찬 노래, 높은 음 준비');
R('tchaikovsky','Gospod\' moy, yesli greshen ya (Господь мой, если грешен я)','이올란타 (Иоланта) — 르네 왕','Bs.can','ru',3,'op','','','기도하는 레가토, 깊은 소리');
R('tchaikovsky','Net! Chary laski krasoty (Нет! Чары ласки красоты)','이올란타 (Иоланта) — 보데몽','T.lyr T.spi','ru',3,'op','','','뜨거운 로망스, 높은 음');
R('tchaikovsky','Sred\' shumnogo bala (Средь шумного бала)','Op.38 3번','ALL','ru',2,'so','','','왈츠 리듬, 조용한 회상');
R('tchaikovsky','Serenada Don-Zhuana (Серенада Дон-Жуана)','Op.38 1번','Br.lyr Br.ver','ru',3,'so','','','힘찬 세레나데, 기타 같은 반주');
R('tchaikovsky','Otchego? (Отчего?)','Op.6 5번','ALL','ru',2,'so','','','물음이 커지는 선율');
R('tchaikovsky','Blagoslovlyayu vas, lesa (Благословляю вас, леса)','Op.47 5번','Br.lyr Bs.can','ru',3,'so','','','넓은 찬가, 긴 숨');
R('rachmaninoff','Ne poy, krasavitsa, pri mne (Не пой, красавица, при мне)','Op.4 4번','ALL','ru',3,'so','','','동방풍 선율, 긴 멜리스마');
R('rachmaninoff','Vesennie vody (Весенние воды)','Op.14 11번','S.spi T.spi ALL','ru',4,'so','','','빠른 반주 위 힘찬 소리');
R('rachmaninoff','Siren\' (Сирень)','Op.21 5번','S.lyr ALL','ru',2,'so','','','여린 아침 노래, 가벼운 레가토');
R('rachmaninoff','Son (Сон)','Op.8 5번','ALL','ru',2,'so','','','꿈결 같은 여린 소리');
R('rachmaninoff','V molchan\'i nochi taynoy (В молчаньи ночи тайной)','Op.4 3번','ALL','ru',3,'so','','','긴 레가토, 큰 끝');
R('glinka','Ya pomnyu chudnoe mgnovenye (Я помню чудное мгновенье)','푸시킨 시','ALL','ru',2,'so','','','러시아 가곡 첫걸음, 고른 레가토');
R('glinka','Zhavoronok (Жаворонок)','페테르부르크와의 작별 (Прощание с Петербургом)','ALL','ru',1,'so','','','종달새 노래, 가벼운 꾸밈음');
R('glinka','Ne iskushay menya bez nuzhdy (Не искушай меня без нужды)','','ALL','ru',2,'so','','','조용한 로망스, 긴 선율');
R('glinka','V pole chistoe glyazhu (В поле чистое гляжу)','이반 수사닌 (Иван Сусанин) — 안토니다','S.col S.lyr','ru',4,'op','','','카바티나와 론도, 빠른 굴림');
R('glinka','O pole, pole (О поле, поле)','루슬란과 류드밀라 (Руслан и Людмила) — 루슬란','Br.bb Bs.can','ru',4,'op','','','넓은 서창과 아리아');
R('glinka','Blizok uzh chas torzhestva moyego (Близок уж час торжества моего)','루슬란과 류드밀라 (Руслан и Людмила) — 파를라프 론도','Bs.buf','ru',4,'op','','','아주 빠른 러시아어 말 붙이기');
R('glinka','Kak mat\' ubili (Как мать убили)','이반 수사닌 (Иван Сусанин) — 바냐','M.con M.alt','ru',3,'op','','','바지 역, 소박한 노래');
R('mussorgsky','Kak vo gorode bylo vo Kazani (Как во городе было во Казани)','보리스 고두노프 (Борис Годунов) — 바를라암','Bs.buf Bs.can','ru',3,'op','','','힘찬 민요풍, 거친 말맛');
R('mussorgsky','Yeshchyo odno, posledneye skazan\'ye (Ещё одно, последнее сказанье)','보리스 고두노프 (Борис Годунов) — 피멘','Bs.can Bs.pro','ru',3,'op','','','조용한 독백, 낮은 레가토');
R('mussorgsky','Sily potaynye (Силы потайные)','호반시치나 (Хованщина) — 마르파 점치기','M.con M.mez','ru',4,'op','','','어두운 낮은 음, 주문 같은 말','쇼스타코비치 관현악판(1959)은 저작권 남음 — 림스키코르사코프 판은 끝');
R('mussorgsky','Trepak (Трепак)','죽음의 노래와 춤 (Песни и пляски смерти) 3번','Bs.can Br.bb M.con','ru',4,'so','','','춤 리듬 위 이야기');
R('mussorgsky','Kolybel\'naya (Колыбельная)','죽음의 노래와 춤 (Песни и пляски смерти) 1번','M.mez M.con Bs.can','ru',4,'so','','','두 목소리(어머니·죽음) 연기');
R('rimsky','Pesnya indiyskogo gostya (Песня индийского гостя)','사드코 (Садко) — 인도 상인','T.lyr T.leg','ru',3,'op','','','동방풍 레가토, 여린 높은 음');
R('rimsky','Pesnya varyazhskogo gostya (Песня варяжского гостя)','사드코 (Садко) — 바랑 상인','Bs.can Bs.pro','ru',3,'op','','','무거운 낮은 음, 힘찬 말');
R('rimsky','Snaryazhay skorey, matushka-golubushka (Снаряжай скорей, матушка-голубушка)','차르의 신부 (Царская невеста) — 류바샤','M.mez M.con','ru',3,'op','','','반주 없이 시작하는 민요풍');
R('rimsky','Ivan Sergeich, khochesh\' v sad poydyom (Иван Сергеич, хочешь в сад пойдём)','차르의 신부 (Царская невеста) — 마르파','S.lyr S.col','ru',4,'op','','','여린 높은 음, 맑은 소리');
R('rimsky','Otvet\' mne, zorkoye svetilo (Ответь мне, зоркое светило)','황금 수탉 (Золотой петушок) — 셰마하 여왕','S.col','ru',4,'op','','','높은 콜로라투라, 동방풍 꾸밈');
R('rimsky','Ne veter, veya s vysoty (Не ветер, вея с высоты)','Op.43 2번','ALL','ru',2,'so','','','짧은 로망스, 여린 끝');
R('rimsky','Na kholmakh Gruzii (На холмах Грузии)','Op.3 4번','ALL','ru',3,'so','','','푸시킨 시, 조용한 레가토');
R('borodin','Ni sna, ni otdykha (Ни сна, ни отдыха)','이고르 공 (Князь Игорь) — 이고르','Br.ver Br.lyr','ru',4,'op','','','큰 독백, 길게 쌓는 힘');
R('borodin','Medlenno den\' ugasal (Медленно день угасал)','이고르 공 (Князь Игорь) — 블라디미르','T.lyr','ru',3,'op','','','여린 밤 노래, 높은 음 띄우기');
R('borodin','Merknet svet dnevnoy (Меркнет свет дневной)','이고르 공 (Князь Игорь) — 콘차코브나','M.con M.mez','ru',3,'op','','','동방풍 카바티나, 낮은 음 울림');
R('borodin','Zdorov li, knyaz\'? (Здоров ли, князь?)','이고르 공 (Князь Игорь) — 콘차크','Bs.can Bs.pro','ru',4,'op','','','넉넉한 낮은 소리, 위엄');
R('borodin','Dlya beregov otchizny dal\'noy (Для берегов отчизны дальной)','푸시킨 시','ALL','ru',3,'so','','','슬픈 작별 노래, 긴 숨');
R('dargomyzhsky','Akh, to-to vse vy devki molodye (Ах, то-то все вы девки молодые)','루살카 (Русалка) — 방앗간 주인','Bs.buf Bs.can','ru',3,'op','','','익살스러운 말투, 빠른 러시아어');
R('dargomyzhsky','Nevol\'no k etim grustnym beregam (Невольно к этим грустным берегам)','루살카 (Русалка) — 공작','T.lyr','ru',3,'op','','','회상하는 카바티나, 레가토');
R('alyabyev','Solovey (Соловей)','델비크 시','S.col','ru',3,'so','','','꾀꼬리 꾸밈음, 가벼운 굴림');
R('varlamov','Krasny sarafan (Красный сарафан)','치가노프 시','ALL','ru',1,'so','','','쉬운 러시아 로망스');

/* ================= E4: 한국 가곡 (곡 정보만 — 악보·가사 본문 없음) =================
   저작권: 한국 기준 작곡가 사후 70년. 1962년 이전에 세상을 떠난 작곡가는 이미 끝남(옛 법의 보호 기간이 2013년 연장 전에 끝남).
   시(가사)를 쓴 이가 더 늦게 세상을 떠났으면 덧말에 적는다. 확실히 모르는 곳은 '따로 확인'. */
R('hongnanpa','봉선화','김형준 시 (1920)','ALL','ko',1,'kg','','','짧은 프레이즈를 숨 하나로, 받침 늦게','시(김형준)의 저작권은 따로 확인하세요.');
R('hongnanpa','성불사의 밤','이은상 시','ALL','ko',2,'kg','','','고요한 소리, 긴 모음','시인 이은상(1982년 사망) — 가사 저작권은 2052년 말까지 남아요.');
R('hongnanpa','사공의 노래','함호영 시','ALL','ko',1,'kg','','','뱃노래 흔들림, 가볍게','시(함호영)의 저작권은 따로 확인하세요.');
R('hongnanpa','고향의 봄','이원수 시 (동요)','ALL','ko',1,'kg','','','동요, 맑은 모음','시인 이원수(1981년 사망) — 가사 저작권은 2051년 말까지 남아요.');
R('hyunjemyung','고향 생각','현제명 시','ALL','ko',1,'kg','','','쓸쓸한 말투, 레가토');
R('hyunjemyung','산들바람','정인보 시','ALL','ko',1,'kg','','','가벼운 3박, 산들산들 띄우기','시인 정인보(1950년 무렵 사망) — 가사도 저작권이 끝났어요.');
R('hyunjemyung','그 집 앞','이은상 시','ALL','ko',1,'kg','','','부드러운 왈츠풍, 말 붙이기','시인 이은상(1982년 사망) — 가사 저작권은 2052년 말까지 남아요.');
R('chaedongsun','고향','정지용 시','ALL','ko',2,'kg','','','긴 프레이즈, 낮은 음 울림','시인 정지용(1950년 무렵 사망) — 가사도 저작권이 끝났어요.');
R('parktaejun','동무생각 (사우)','이은상 시','ALL','ko',1,'kg','','','밝은 첫 노래, 고른 리듬');
R('kimdongjin','가고파','이은상 시','ALL','ko',3,'kg','','','긴 곡, 앞뒤 분위기 바꾸기');
R('kimdongjin','봄이 오면','김동환 시','ALL','ko',1,'kg','','','밝은 봄 노래, 가볍게');
R('kimdongjin','내 마음','김동명 시','ALL','ko',2,'kg','','','"호수요" 긴 모음 레가토');
R('kimdongjin','목련화','조영식 시','T.lyr T.spi S.lyr','ko',3,'kg','','','높은 클라이맥스, 힘 나누기');
R('jodunam','선구자','윤해영 시','Br.lyr Br.ver Bs.can T.spi','ko',2,'kg','','','힘 있는 소리, 조이지 않고');
R('kimsungtae','동심초','설도 시 · 김억 옮김','ALL','ko',2,'kg','','','느린 3박, 긴 숨');
R('kimsungtae','이별의 노래','박목월 시','ALL','ko',2,'kg','','','슬픈 말투, 가는 소리');
R('leeheungryul','바위고개','','ALL','ko',1,'kg','','','쉬운 가곡, 받침 늦게 닫기');
R('leeheungryul','꽃구름 속에','박목월 시','ALL','ko',2,'kg','','','밝은 6/8, 가볍게 굴리기');
R('yunyongha','보리밭','박화목 시','ALL','ko',1,'kg','','','넓은 선율, 고른 숨');
R('kimsunnam','산유화','김소월 시','ALL','ko',3,'kg','','','짧은 말 반복, 표정 바꾸기','시인 김소월(1934년 사망)의 시는 저작권이 끝났어요. 곡은 남아 있어요.');
R('jangilnam','비목','한명희 시','ALL','ko',2,'kg','','','조용한 시작, 긴 모음');
R('jangilnam','기다리는 마음','김민부 시','ALL','ko',2,'kg','','','민요풍 꺾임, 말맛');
R('kimyeonjun','청산에 살리라','김연준 시','ALL','ko',2,'kg','','','넓은 레가토, 차분한 숨');
R('choiyoungsub','그리운 금강산','한상억 시','ALL','ko',3,'kg','','','높은 클라이맥스, 큰 호흡');
R('leesuin','내 맘의 강물','이수인 시','ALL','ko',2,'kg','','','흐르는 레가토');
R('byunhoon','명태','양명문 시','Br.lyr Br.ver Bs.can','ko',3,'kg','','','말하듯 노래, 익살과 무게');
R('byunhoon','떠나가는 배','양중해 시','ALL','ko',2,'kg','','','넓은 바다 같은 레가토');
R('naunyoung','달밤','김태오 시','ALL','ko',2,'kg','','','조용한 밤, 여린 소리');
R('korfolk','아리랑','경기 민요','ALL','ko',1,'kg','','','민요 가락, 꾸밈음 가볍게','편곡판은 편곡한 이의 저작권을 따로 확인하세요.');
R('korfolk','도라지 타령','경기 민요','ALL','ko',1,'kg','','','빠른 민요, 말 붙이기','편곡판은 편곡한 이의 저작권을 따로 확인하세요.');

/* ---------- 펼치기 ---------- */
const SUBK={S:'soprano',M:'mezzo',T:'tenor',Br:'baritone',Bs:'bass'};
const SUBN={'soprano:col':'coloratura','soprano:lyr':'lyric','soprano:spi':'spinto','soprano:dra':'dramatic','soprano:sou':'soubrette',
  'mezzo:mez':'mezzo','mezzo:con':'contralto','mezzo:alt':'alto','tenor:leg':'leggero','tenor:lyr':'lyric','tenor:spi':'spinto','tenor:dra':'dramatic','tenor:hel':'helden',
  'baritone:lyr':'lyric','baritone:ver':'dramatic','baritone:bb':'bassbar','bass:can':'cantante','bass:buf':'buffo','bass:pro':'profondo'};
const NM=s=>{const m=/^([A-G])([#♯b♭]?)(-?\d)$/.exec(s);if(!m)return null;return (+m[3]+1)*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(/[#♯]/.test(m[2])?1:/[b♭]/.test(m[2])?-1:0);};
const slug=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,28);
const YEAR=new Date().getFullYear();
const ids={};
const LIST=L.map(o=>{const cp=C[o.c]||[o.c,o.c,null];
  const voice=o.v.split(/\s+/).map(x=>{if(x==='ALL')return 'all';const [g,s]=x.split('.');const k=SUBK[g];return k+':'+(SUBN[k+':'+s]||s);});
  let range=null;if(o.rg){const [a,b]=o.rg.split('-');range=[a?NM(a):null,b?NM(b):null];}
  const d=cp[2],pdKo=o.lang==='ko'&&d!=null&&d>0&&d<=1962&&YEAR<d+71,pd=d===0?true:d==null?false:(pdKo||YEAR>=d+71);
  /* 저작권 이유 한 줄(E4): 전해 오는 노래·한국 기준 */
  const pdWhy=d===0?'전해 오는 노래라 곡 자체의 저작권은 없어요(편곡판은 따로 확인).':pdKo?`작곡가가 ${d}년에 세상을 떠나 한국에서는 저작권이 끝났어요(1962년까지 세상을 떠난 작곡가 기준). 다른 나라는 다를 수 있어요.`:'';
  const nm=cp[1].replace(/ II$/,'').split(' '),last=nm.filter((w,i)=>i===nm.length-1||/^(van|von|da|de|di|De)$/.test(w)).join(' ');
  const paren=(o.work.match(/\(([^)]+)\)/)||[])[1],ttl=o.title.split('…').pop().split(' (')[0].trim();
  const qq=o.lang==='ko'?cp[1]:last+' '+((o.g==='an'||o.g==='et'||!paren)?ttl:paren);
  let id=o.c+'-'+slug(o.title.split('…').pop());if(ids[id])id+='-'+(++ids[id]);else ids[id]=1;
  return {id,composer:cp[1],composerKo:cp[0],died:d,title:o.title,work:o.work||'',voice,lang:o.lang,level:['','입문','중급','고급','전문'][o.lv],lv:o.lv,genre:o.g,
    range,tess:o.tess||'',pd,pdWhy,pdNote:o.extra||'',note:o.note,imslp:'https://imslp.org/wiki/Special:Search?search='+encodeURIComponent(qq.replace(/\s+/g,' ').trim())};});
window.BC_REPDATA={list:LIST,genres:{op:'오페라·오페레타',or:'오라토리오·종교곡',li:'독일 리트',me:'프랑스 멜로디',an:'이탈리아 옛 노래',so:'그 밖의 가곡',kg:'한국 가곡',en:'영어 노래',et:'연습곡',ch:'합창',mo:'현대곡'},
  langs:{it:'이탈리아어',de:'독일어',fr:'프랑스어',en:'영어',la:'라틴어',ru:'러시아어',ko:'한국어',cs:'체코어',es:'스페인어',no:'노르웨이어',nap:'나폴리어',vo:'모음만'},
  subs:{soprano:[['coloratura','콜로라투라'],['lyric','리릭'],['spinto','스핀토'],['dramatic','드라마틱'],['soubrette','수브레트']],
    mezzo:[['mezzo','메조'],['contralto','콘트랄토'],['alto','알토']],
    tenor:[['leggero','레제로'],['lyric','리릭'],['spinto','스핀토'],['dramatic','드라마틱'],['helden','헬덴']],
    baritone:[['lyric','리릭'],['dramatic','드라마틱'],['bassbar','베이스바리톤']],
    bass:[['cantante','칸탄테'],['buffo','부포'],['profondo','프로푼도']]}};
})();
