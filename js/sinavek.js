'use strict';
/* =========================================================
   Sınav paketi: Fen, Türkçe ve İngilizce kapsamı (sinav.js açılınca yükler)
   - TABLO: MEB ÖDSGM "1. dönem 2. ortak yazılı" konu soru dağılım tabloları, 2026-2027. '01001' = kazanımdan 1., 2., 3.… senaryodaki soru sayısı.
     7. sınıf Türkçe ülke geneli ortak sınavdır (5 Ocak 2027): tek düzen, 7 soru.
   - Sorular dersin kendi bankasından yalnız bu kazanım numaralarıyla seçilir; bankada az soru olan kazanımların ek soruları EK'tedir.
   - 1-4. sınıfta resmî tablo yoktur: yıllık planda aralık sonuna kadar işlenen üniteler alınır.
   ========================================================= */
(function () {
  const D = window.DERS && DERS.id;
  const TABLO = {
    fen: {
      5: { '5.1.2': '00011', '5.1.3': '02110', '5.1.4': '10100', '5.2.1': '10011', '5.2.3': '22212', '5.2.4': '22123', '5.3.1': '20220', '5.3.2': '11100' },
      6: { '6.1.1': '10000', '6.1.3': '01000', '6.2.1': '00010', '6.2.3': '10101', '6.3.1': '00111', '6.3.2': '10110', '6.3.3': '01111', '6.3.4': '01010', '6.3.5': '10101', '6.3.6': '12110', '6.3.7': '10101', '6.3.8': '01010', '6.4.1': '10011', '6.4.2': '11101', '6.4.3': '12000' },
      7: { '7.1.3': '00010', '7.2.1': '01010', '7.2.2': '10101', '7.2.3': '22221', '7.3.1': '22122', '7.3.3': '12022', '7.3.4': '01101', '7.3.6': '11200' },
      8: { '8.1.1.1': '010100', '8.2.1.3': '101000', '8.2.2.2': '101010', '8.2.3.1': '110010', '8.2.3.2': '000100', '8.2.3.3': '101011', '8.2.4.1': '011101', '8.3.1.1': '111021', '8.3.1.2': '012112', '8.3.1.3': '100101', '8.4.1.1': '010110', '8.4.1.2': '101001', '8.4.2.1': '110100', '8.4.4.1': '010011', '8.4.4.2': '101000' }
    },
    tur: {
      5: { 'O5': '0110001', 'O6': '1110101', 'O7': '0001010', 'O11': '0000111', 'O13': '1111111', 'O15': '1100000', 'O17': '0011101', 'O18': '0011111', 'O19': '1110111', 'O20': '1001010', 'Y5': '1010100', 'Y8': '0000110', 'Y13': '0000010', 'Y15': '0101001', 'Y16': '0101001' },
      6: { 'O5': '1101001', 'O6': '1010111', 'O7': '0101110', 'O8': '0110000', 'O9': '0001111', 'O10': '1010001', 'O11': '0100100', 'O12': '0010011', 'O16': '1001000', 'O18': '0101111', 'O19': '0000101', 'O21': '0010010', 'Y7': '1010100', 'Y9': '0101000', 'Y10': '0001000', 'Y11': '0010010', 'Y17': '0000011', 'Y21': '1100101' },
      7: { 'O4': '1', 'O8': '1', 'O15': '1', 'O18': '1', 'O19': '1', 'O20': '1', 'Y1': '1' },
      8: { 'O5': '1111110', 'O6': '0001100', 'O7': '1110101', 'O9': '0001000', 'O11': '0001000', 'O14': '1010111', 'O15': '0100000', 'O16': '1001000', 'O17': '1110000', 'O18': '0100000', 'O19': '1100000', 'O20': '0110100', 'O22': '0001010', 'O24': '0010100', 'O25': '0001011', 'O26': '0000111', 'O35': '0000010', 'Y1': '0100000', 'Y2': '0000010', 'Y3': '0010000', 'Y4': '1000100', 'Y6': '0001000', 'Y9': '0010001', 'Y12': '0000001', 'Y18': '1101100', 'Y19': '0001011' }
    },
    ing: {
      5: { '1R2': '01011', '1R3': '10100', '1V1': '00101', '1G1': '11000', '1W3': '00010', '1W4': '10000', '2R2': '00111', '2R3': '11001', '2V1': '01011', '2G1': '00010', '2W3': '01000', '2W4': '00100', '3R2': '10101', '3R3': '00010', '3V1': '01010', '3G1': '00101', '3W3': '00001' },
      6: { '1R2': '01011', '1R3': '10100', '1V1': '00101', '1G1': '11000', '1W3': '00010', '2R2': '00111', '2R3': '11001', '2V1': '00011', '2G1': '00010', '2W3': '10000', '2W4': '00100', '3R2': '10101', '3R3': '00010', '3V1': '01010', '3G1': '00101', '3W3': '00001', '3W4': '01000' },
      7: { '1R1': '01011', '1W1': '00100', '2R1': '10100', '2W1': '01001', '3R1': '11111', '3W1': '11111', '4R1': '10111', '4R2': '01011', '4W1': '10111', '5R1': '00010', '5R2': '00001' },
      8: { '1R1': '00100', '1R2': '00001', '1W1': '00010', '2R1': '11000', '2W1': '00100', '3R1': '10111', '3R2': '11012', '3W1': '11111', '4R1': '12121', '4W1': '01101', '5R1': '00010', '5R2': '00001' }
    }
  };
  // Konu: [simge, çocuğa görünen ad, kazanım kodları]
  const KONU = {
    fen: {
      5: [['🌙', 'Ay ve evreleri', '5.1.2 5.1.3 5.1.4'], ['📏', 'Kuvveti ölçme', '5.2.1'], ['⚖️', 'Kütle ve ağırlık', '5.2.3'], ['🛷', 'Sürtünme kuvveti', '5.2.4'], ['🔬', 'Hücre', '5.3.1'], ['🧍', 'Hücreden organizmaya', '5.3.2']],
      6: [['🪐', 'Gezegenler', '6.1.1'], ['🌑', 'Güneş ve Ay tutulması', '6.1.3'], ['💪', 'Bileşke kuvvet', '6.2.1'], ['🏃', 'Sürat ve hız', '6.2.3'], ['🌱', 'Bitki ve hayvanlarda üreme', '6.3.1 6.3.2 6.3.3 6.3.4'], ['👶', 'İnsanda üreme ve büyüme', '6.3.5 6.3.8'], ['🧠', 'Sinir sistemi ve hormonlar', '6.3.6 6.3.7'], ['🔦', 'Işığın yansıması', '6.4.1 6.4.2'], ['🔍', 'Aynalar', '6.4.3']],
      7: [['🛰️', 'Uzay kirliliği', '7.1.3'], ['🏋️', 'Fen dilinde iş', '7.2.1'], ['⚡', 'Kinetik ve potansiyel enerji', '7.2.2'], ['🎢', 'Enerji dönüşümleri', '7.2.3'], ['🍎', 'Sindirim sistemi', '7.3.1'], ['❤️', 'Dolaşım ve kan bağışı', '7.3.3 7.3.4'], ['🌬️', 'Solunum sistemi', '7.3.6']],
      8: [['🍂', 'Mevsimlerin oluşumu', '8.1.1.1'], ['🧬', 'DNA’nın kendini eşlemesi', '8.2.1.3'], ['🌸', 'Tek karakter çaprazlaması', '8.2.2.2'], ['🦋', 'Mutasyon ve modifikasyon', '8.2.3.1 8.2.3.2 8.2.3.3'], ['🦎', 'Çevreye uyum (adaptasyon)', '8.2.4.1'], ['👢', 'Katı basıncı', '8.3.1.1'], ['🌊', 'Sıvı ve gaz basıncı', '8.3.1.2'], ['🔧', 'Basıncın uygulamaları', '8.3.1.3'], ['🧪', 'Periyodik sistem', '8.4.1.1 8.4.1.2'], ['🔥', 'Fiziksel ve kimyasal değişim', '8.4.2.1'], ['🍋', 'Asitler ve bazlar', '8.4.4.1 8.4.4.2']]
    },
    tur: {
      5: [['🔎', 'Sözcüğün anlamı', 'O5 O20'], ['📖', 'Metni ve görseli anlama', 'O6 O7'], ['🗂️', 'Sınıflandırma', 'O11 Y8'], ['🎭', 'Hikâye unsurları', 'O13 Y5'], ['🔑', 'Anahtar kelimeler', 'O15'], ['🎵', 'Şiirin biçimi', 'O17'], ['💡', 'Düşünceyi geliştirme yolları', 'O18'], ['🎨', 'Söz sanatları', 'O19'], ['🔗', 'Bağlantı ve söz seçimi', 'Y13 Y15'], ['✏️', 'Yazım ve noktalama', 'Y16']],
      6: [['🔎', 'Sözcüğün anlamı', 'O5 O21'], ['📖', 'Metni ve görseli anlama', 'O6 O7'], ['🕵️', 'Çıkarım yapma', 'O8 O9'], ['⚖️', 'Karşılaştırma', 'O10 O11 Y9'], ['🗂️', 'Sınıflandırma', 'O12 Y10'], ['🔑', 'Anahtar kelimeler', 'O16'], ['🎵', 'Şiirin biçimi', 'O18'], ['💡', 'Düşünceyi geliştirme yolları', 'O19 Y17'], ['📝', 'Yaratıcı yazı ve yorum', 'Y7 Y11'], ['✏️', 'Yazım ve noktalama', 'Y21']],
      7: [['🔎', 'Bilinmeyen sözün anlamı', 'O4'], ['🕵️', 'Üst düzey çıkarım', 'O8'], ['🔑', 'Anahtar kelimeler', 'O15'], ['💡', 'Düşünceyi geliştirme yolları', 'O18'], ['🎨', 'Söz sanatları', 'O19'], ['📣', 'İkna teknikleri', 'O20'], ['📝', 'Yazma', 'Y1']],
      8: [['🔎', 'Söz anlamı, deyim ve atasözü', 'O5 O6'], ['🎨', 'Söz sanatları', 'O7'], ['🔤', 'Fiilimsiler', 'O9'], ['🖼️', 'Anlatım biçimleri', 'O11 Y9'], ['📖', 'Metin soruları', 'O14 O15'], ['🎯', 'Konu, ana fikir, başlık', 'O16 O17 O18 O19'], ['🎭', 'Hikâye unsurları, gerçek ve kurgu', 'O20 O24'], ['🕵️', 'Çıkarım ve çözüm üretme', 'O22 O25'], ['📰', 'Metin türleri, işlem basamakları', 'O26 O35 Y6'], ['📝', 'Yazma', 'Y1 Y2 Y3 Y4 Y12'], ['🧱', 'Cümlenin ögeleri', 'Y18'], ['💬', 'Cümle türleri', 'Y19']]
    }
  };
  // 1-4. sınıf: yıllık planda aralık sonuna kadar işlenen ünite ve temalar
  const UNITE = { fen: { 3: [1, 2, 3], 4: [1, 2, 3] }, tur: { 1: [1, 2, 3], 2: [1, 2, 3, 4], 3: [1, 2, 3], 4: [1, 2, 3, 4, 5] }, ing: { 1: [1, 2, 3], 2: [1, 2, 3], 3: [1, 2, 3], 4: [1, 2, 3, 4, 5], 5: [1, 2, 3], 6: [1, 2, 3], 7: [1, 2, 3, 4, 5], 8: [1, 2, 3, 4, 5] } };

  // ---------------------------------------------------------------- ek sorular: [kod, soru, doğru, 3 yanlış, açıklama]
  const YK = 'Yazma sorusu', EK = {
    fen: {
      7: [['7.3.4', 'Kan bağışı neden önemlidir?', 'Fabrikada üretilemeyen kanın tek kaynağı insandır', ['Bağışçının kanı bir daha yenilenmez', 'Yalnız hastaneler para kazanır', 'Kan, sindirimi hızlandırır'], 'Kan yapay olarak üretilemez. Ameliyat, kaza ve bazı hastalıklarda gereken kan ancak *bağışla* sağlanır; bağışçının vücudu verilen kanı yeniler.'],
        ['7.3.4', 'Trafik kazası geçiren birine acil kan gerekiyor. Bu kan nereden sağlanır?', 'Gönüllülerin bağışladığı kandan', ['Meyve suyundan', 'Laboratuvarda üretilen kandan', 'Hayvanların kanından'], 'Hastaya, kendi kan grubuna uygun *bağışlanmış kan* verilir.'],
        ['7.3.4', 'Aşağıdakilerden hangisi kan bağışının yararıdır?', 'Bir bağış, hasta insanların hayatını kurtarabilir', ['Bağış yapan bir daha hasta olmaz', 'Bağış yapanın kan grubu değişir', 'Kalbin çalışması gereksizleşir'], 'Bağışlanan kan bölümlerine ayrılıp birden çok hastaya *umut* olabilir.']],
      8: [['8.2.1.3', 'DNA kendini eşlerken *ilk* ne olur?', 'İki zincir fermuar gibi açılır', ['Fosfatlar yok olur', 'Zincirler birbirine yapışır', 'Şekerler proteine dönüşür'], 'Önce iki zincir *açılır*; sonra her zincirin karşısına uygun nükleotitler gelir ve iki DNA oluşur.'],
        ['8.2.1.3', 'Bir DNA zincirinin sırası *A T G C* ise eşlenmede karşısına hangi sıra gelir?', 'T A C G', ['A T G C', 'G C A T', 'C G T A'], 'A ile T, G ile C eşleşir: A→*T*, T→*A*, G→*C*, C→*G*.'],
        ['8.2.1.3', 'Eşlenme sonunda oluşan iki DNA için hangisi doğrudur?', 'İkisi de birer eski, birer yeni zincir taşır', ['Biri tamamen eski, öteki tamamen yenidir', 'İkisinin genetik bilgisi farklıdır', 'İkisi de tek zincirlidir'], 'Her DNA’da bir *eski*, bir *yeni* zincir bulunur; bilgileri aynıdır.'],
        ['8.4.4.1', 'Asitlerin ortak özelliği hangisidir?', 'Tatları ekşidir ve mavi turnusolu kırmızıya çevirir', ['Ele kayganlık verir', 'Kırmızı turnusolu maviye çevirir', 'pH değerleri 7’den büyüktür'], 'Asitler *ekşidir*, mavi turnusolu *kırmızıya* çevirir, pH’ları 7’den *küçüktür*.'],
        ['8.4.4.1', 'Bazlar için hangisi doğrudur?', 'Ele kayganlık verir, kırmızı turnusolu maviye çevirir', ['Tatları ekşidir', 'pH değerleri 7’den küçüktür', 'Mavi turnusolu kırmızıya çevirir'], 'Sabun gibi bazlar *kaygandır*, tatları acıdır, pH’ları 7’den *büyüktür*.'],
        ['8.4.4.2', 'Aşağıdakilerden hangisi *asit* içerir?', 'Limon', ['Sabun', 'Diş macunu', 'Çamaşır suyu'], 'Limonda sitrik asit vardır. Sabun, diş macunu ve çamaşır suyu *bazik* özelliktedir.'],
        ['8.4.4.2', 'Günlük yaşamda kullandığımız hangi madde *bazdır*?', 'Sabun', ['Sirke', 'Limon suyu', 'Yoğurt'], 'Sirke, limon ve yoğurt *asidik*, sabun *baziktir*.']]
    },
    tur: {
      5: [['O7', '🚫📱 işareti bir kütüphanenin kapısına asılmış. Bu görsel ne anlatır?', 'Burada telefon kullanılmaz', ['Burada telefon satılır', 'Telefonlar burada onarılır', 'Telefonunu evde unutma'], 'Üstü çizili kırmızı daire *yasağı* gösterir.'],
        ['O7', 'Bir afişte musluktan damlayan suyun altına, kurumuş bir göl çizilmiş. Afiş en çok ne demek istiyor?', 'Suyu boşa harcarsak kaynaklar tükenir', ['Göllerde yüzmek tehlikelidir', 'Musluklar pahalıdır', 'Yağmur çok yağacak'], 'Damla ile kuru göl arasında *neden-sonuç* ilişkisi kurulmuş.'],
        ['O7', 'Bir görselde ♻️ işareti ve kâğıt, cam, plastik kutuları var. Bu görsel neyi anlatır?', 'Atıkların ayrı toplanmasını', ['Kutuların boyanmasını', 'Alışveriş yapılmasını', 'Kâğıt üretilmesini'], '♻️ *geri dönüşüm* simgesidir; atıklar türüne göre ayrılır.'],
        ['O11', '“Keman, davul, flüt, gitar, zil” sözcüklerinden *telli çalgılar* grubuna girenler hangileridir?', 'Keman ve gitar', ['Davul ve zil', 'Flüt ve keman', 'Gitar ve davul'], 'Keman ve gitar *telli*, flüt *üflemeli*, davul ve zil *vurmalı* çalgıdır.'],
        ['O11', '“Metinde kartal, yılan, serçe, kertenkele geçiyor.” Bu hayvanlar nasıl iki gruba ayrılabilir?', 'Kuşlar ve sürüngenler', ['Evciller ve balıklar', 'Büyükler ve ağaçlar', 'Böcekler ve kuşlar'], 'Kartal ile serçe *kuş*, yılan ile kertenkele *sürüngendir*.'],
        ['O15', '“Arılar çiçekten çiçeğe konarken polen taşır. Bu taşıma, bitkilerin meyve vermesini sağlar.” Metnin anahtar kelimeleri hangileridir?', 'Arı, polen, bitki', ['Konmak, bu, sağlamak', 'Çiçekten çiçeğe', 'Taşır, verir, sağlar'], 'Anahtar kelimeler metnin *konusunu* anlatan sözcüklerdir.'],
        ['O15', 'Bir metnin anahtar kelimesini nasıl buluruz?', 'Konuyu anlatan ve sık geçen önemli sözcüklere bakarız', ['En uzun sözcüğü seçeriz', 'Her cümlenin son sözcüğünü alırız', 'Bilmediğimiz sözcükleri yazarız'], 'Anahtar kelime çıkarılınca metnin *konusu anlaşılmaz* olur.'],
        ['O18', '“Çocukların çoğu hayvanları sever. Örneğin Ela her sabah sokaktaki kedilere su verir.” Düşünce nasıl geliştirilmiştir?', 'Örnek verme', ['Tanımlama', 'Karşılaştırma', 'Sayısal verilerden yararlanma'], '*Örneğin* sözü ipucudur.'],
        ['O18', '“Tren, otobüsten daha hızlıdır; ama otobüs daha çok yere uğrar.” Düşünce nasıl geliştirilmiştir?', 'Karşılaştırma', ['Tanımlama', 'Örnek verme', 'Tanık gösterme'], '*Daha, ama* sözleri iki şeyin farkını gösterir.'],
        ['O18', '“Atık, kullanıldıktan sonra işe yaramadığı için atılan maddedir.” Düşünce nasıl geliştirilmiştir?', 'Tanımlama', ['Karşılaştırma', 'Örnek verme', 'Sayısal verilerden yararlanma'], '“Nedir?” sorusuna cevap veren cümle *tanımdır*.'],
        ['Y5', 'Bir öykünün *yaratıcı* olması için hangisi en uygundur?', 'Beklenmedik bir olay ya da kahraman eklemek', ['Bilinen bir masalı aynen yazmak', 'Yalnız kısa cümle kurmak', 'Başlık yazmamak'], 'Yaratıcı yazı, *kendi hayal gücünden* yeni bir şey katar.'],
        ['Y5', '“Ayakkabılarım bu sabah benimle konuştu.” Bu cümleyle başlayan bir öykü nasıl sürdürülmelidir?', 'Ayakkabıların ne istediği anlatılarak', ['Ayakkabı fiyatları yazılarak', 'Ayakkabının sözlük anlamı verilerek', 'Konu değiştirilip hava anlatılarak'], 'Hayal edilen olay *giriş, gelişme ve sonuçla* bir bütün olmalıdır.'],
        ['Y8', 'Evdeki atıkları anlatan bir yazıda *sınıflandırma* yapan cümle hangisidir?', 'Atıklar kâğıt, cam ve plastik olarak üçe ayrılır.', ['Atıklar kötü kokar.', 'Dün çöpü ben attım.', 'Atıkları azaltmalıyız.'], 'Sınıflandırma, varlıkları ortak özelliklerine göre *gruplara ayırır*.'],
        ['Y8', '“Basketbol, yüzme, voleybol, koşu” sporlarını bir yazıda nasıl gruplayabilirsin?', 'Takım sporları ve bireysel sporlar', ['Kolay sporlar ve toplar', 'Kış sporları ve su', 'Salonlar ve sporcular'], 'Basketbol ile voleybol *takım*, yüzme ile koşu *bireysel* spordur.'],
        ['Y13', '“Çok güldü” yerine hangisi yazıyı daha *zengin* yapar?', 'Gülmekten gözlerinden yaş geldi', ['Güldü güldü', 'Çok çok güldü', 'Gülme yaptı'], 'Deyimler, benzetmeler ve farklı sözcükler anlatımı *zenginleştirir*.'],
        ['Y13', '“Elif *iyi* bir kız, *iyi* resim yapıyor.” cümlesinde yinelemeyi önlemek için ikinci “iyi” yerine hangisi yazılabilir?', 'Güzel', ['Kız', 'Kötü', 'Elif'], 'Aynı sözcüğü yinelemek yerine *yakın anlamlısını* kullanabilirsin.']],
      6: [['O10', '“Köyde sabahları horoz sesiyle uyanırdık. Şehirde ise bizi korna sesleri uyandırıyor.” Metinde neler karşılaştırılmıştır?', 'Köy ve şehir sabahları', ['Horoz ve tavuk', 'Sabah ve akşam', 'Yaz ve kış'], '*İse* sözü iki durumun farkını gösterir: köydeki sabah ile şehirdeki sabah.'],
        ['O10', '“Ablam plan yapmadan yola çıkmaz. Ağabeyim ise çantasını kapıda toplar.” İki kardeş hangi yönden karşılaştırılmıştır?', 'Hazırlık yapma alışkanlıkları', ['Boyları', 'Yaşları', 'Sevdikleri yemekler'], 'Biri *planlı*, öteki *son anda* hazırlanıyor.'],
        ['O10', '“Kâğıt kitap taşıması ağır ama gözü yormaz; e-kitap hafiftir ama ekranı gözü yorabilir.” Metne göre e-kitabın *üstün* yönü hangisidir?', 'Hafif olması', ['Gözü yormaması', 'Kâğıttan yapılması', 'Ağır olması'], 'Karşılaştırmada her birinin olumlu ve olumsuz yönü ayrı ayrı verilir: e-kitap *hafiftir*.'],
        ['O10', '“Eskiden mektuplar günlerce yolda kalırdı. Bugün bir ileti saniyede ulaşıyor.” Metindeki karşılaştırmanın *ölçütü* nedir?', 'Ulaşma süresi', ['Yazının uzunluğu', 'Kâğıdın rengi', 'Yazanın yaşı'], 'Günlerce ile saniye karşılaştırılıyor: ölçüt *süredir*.'],
        ['O9', '“Dede, yıllardır açmadığı sandığı açtı, küçük bir çift ayakkabıyı eline alıp uzun uzun sustu.” Bu metinden hangi yargıya varılabilir?', 'Eşyalar, geçmişi ve sevdiklerimizi hatırlatır', ['Ayakkabılar sandıkta saklanmalıdır', 'Dedeler az konuşur', 'Eski eşyalar atılmalıdır'], 'Üst düzey çıkarım, metinde *söylenmeyen* genel iletiyi bulmaktır.'],
        ['O9', '“Bir taş attı, bütün göl halkalandı.” Bu söz en çok hangi düşünceyi anlatır?', 'Küçük bir davranış herkesi etkileyebilir', ['Göle taş atmak yasaktır', 'Göller derindir', 'Taşlar suda batar'], 'Taş *küçük davranışı*, halkalar onun *yayılan etkisini* simgeler.'],
        ['O12', '“Tavla, seksek, satranç, saklambaç” oyunları metinde nasıl iki gruba ayrılabilir?', 'Masada oynananlar ve hareketli oyunlar', ['Eski oyunlar ve taşlar', 'Kızlar ve oyunlar', 'Kolaylar ve sayılar'], 'Tavla ile satranç *masada*, seksek ile saklambaç *hareket ederek* oynanır.'],
        ['O16', '“Depremde sarsıntı durana kadar sağlam bir masanın yanına çök, başını koru, tutun.” Metnin anahtar kelimeleri hangileridir?', 'Deprem, sarsıntı, korunma', ['Masa, kadar, sağlam', 'Durana kadar', 'Yan, baş, el'], 'Anahtar kelimeler metnin *konusunu* tek başına hatırlatır.'],
        ['Y7', 'Yaratıcı bir yazıya başlamak için hangisi en iyi *ilk cümledir*?', 'Saat on üç kez çaldı ve bütün gölgeler ayağa kalktı.', ['Bu yazıda bir şey anlatacağım.', 'Yazının konusu saattir.', 'Saatler zamanı gösterir.'], 'İlk cümle *merak uyandırırsa* okur devam etmek ister.'],
        ['Y7', 'Hayalî bir gezegeni anlatırken yazını *özgün* yapan hangisidir?', 'Orada yağmurun yukarı doğru yağması', ['Gezegenin yuvarlak olması', 'Gezegenin adının yazılması', 'Bir filmin aynen anlatılması'], 'Özgünlük, daha önce *duyulmamış* bir ayrıntı bulmaktır.'],
        ['Y9', 'Yazında karşılaştırma yapmak için hangi sözleri kullanırsın?', 'Oysa, ise, -den daha', ['Örneğin, mesela', 'Önce, sonra, en son', 'Çünkü, bu yüzden'], '*Oysa, ise, daha* fark; *gibi, ikisi de* benzerlik gösterir.'],
        ['Y9', 'Hangi cümle *karşılaştırma* yapar?', 'Bisiklet, arabadan daha az yer kaplar.', ['Bisiklet iki tekerleklidir.', 'Dün bisiklete bindim.', 'Bisiklet sürmeyi öğren.'], 'İki varlık aynı ölçütle değerlendiriliyor: *kapladığı yer*.'],
        ['Y10', 'Ulaşım araçlarını anlatan bir yazıda *sınıflandırma* hangisidir?', 'Araçlar kara, hava ve deniz araçları diye üçe ayrılır.', ['Uçak çok hızlıdır.', 'Ben en çok treni severim.', 'Araçlar trafik oluşturur.'], 'Sınıflandırma bir ölçüte göre *gruplara ayırmaktır*. Ölçüt: gittiği yer.'],
        ['Y10', 'Sınıflandırma yaparken hangisine *dikkat edilmelidir*?', 'Bütün grupların aynı ölçüte göre kurulmasına', ['Grup sayısının hep iki olmasına', 'Her grupta tek varlık olmasına', 'Grupların uzun adlı olmasına'], 'Renk ve boy gibi iki ayrı ölçüt *karıştırılmaz*.'],
        ['Y11', 'Hangi cümle bir *yorumdur*?', 'Bence kahraman korktuğunu saklamakla hata etti.', ['Kahramanın adı Deniz.', 'Olay kışın geçiyor.', 'Kitap 96 sayfadır.'], 'Yorum *kişisel görüştür*; nedeni yazılırsa güçlenir.'],
        ['Y11', 'Yorumunu yazarken inandırıcı olmak için ne yapmalısın?', 'Görüşünü nedeni ve metinden bir örnekle desteklemelisin', ['Aynı cümleyi üç kez yazmalısın', 'Metni aynen kopyalamalısın', 'Yalnız “güzel” yazmalısın'], '*Görüş + neden + örnek* üçlüsünü kullan.'],
        ['Y17', '“Kitap okumak yararlıdır.” düşüncesini *örnek vererek* geliştiren cümle hangisidir?', 'Örneğin her gece on sayfa okuyan kardeşim yeni sözcükler öğrendi.', ['Kitap, basılı sayfaların bütünüdür.', 'Kitap okumak film izlemekten iyidir.', 'Herkes kitap okusun.'], '*Örneğin* ile somut bir durum anlatılıyor.'],
        ['Y17', '“Dünya nüfusunun yarıdan fazlası şehirlerde yaşıyor: yaklaşık yüzde elli yedisi.” Yazar hangi yolu kullanmıştır?', 'Sayısal verilerden yararlanma', ['Tanımlama', 'Karşılaştırma', 'Örnek verme'], 'Oran ve sayı düşünceyi *kanıtlar*.']],
      7: [['O4', '“Yolculuk öyle *meşakkatliydi* ki üç gün boyunca kar, çamur ve açlıkla uğraştılar.” Cümledeki “meşakkatli” sözünün anlamı hangisidir?', 'Yorucu, sıkıntılı', ['Eğlenceli', 'Kısa süren', 'Pahalı'], 'Kar, çamur ve açlık ipucudur: yolculuk *zor ve sıkıntılı*.'],
        ['O4', '“Eleştirileri hiç *kulak ardı etmedi*; hepsini not aldı, yazısını yeniden düzenledi.” Cümledeki “kulak ardı etmek” ne demektir?', 'Önemsememek', ['Yüksek sesle okumak', 'Gizlice dinlemek', 'Ezberlemek'], 'Not aldığına göre önemsemiş: “kulak ardı etmek” *önemsememektir*.'],
        ['O4', '“Çarşının en *mütevazı* dükkânıydı: ne tabelası ne ışıkları vardı, küçük bir kapıdan ibaretti.” Cümledeki “mütevazı” sözünün anlamı hangisidir?', 'Gösterişsiz', ['Kalabalık', 'Yeni açılmış', 'Zengin'], 'Tabela ve ışık yok, küçük bir kapı: *gösterişsiz*.'],
        ['O4', '“İki komşu yıllarca küs kaldı; sonunda bir çocuğun gülüşü *buzları eritti*.” “Buzları eritmek” burada ne anlatır?', 'Aradaki soğukluğun bittiğini', ['Havanın ısındığını', 'Çocuğun üşüdüğünü', 'Komşuların taşındığını'], 'Küslük bitiyor: *aralarındaki soğukluk* gitti.'],
        ['O8', '“Usta son taşı koydu, köprüye geriye çekilip baktı. ‘Benim adımı yazmayın,’ dedi, ‘geçen her ayak zaten beni anar.’” Metinden hangi iletiye ulaşılır?', 'İyi bir eser, yapanı yaşatır', ['Köprülere isim yazmak yasaktır', 'Ustalar yazı bilmez', 'Köprüler taştan yapılmalıdır'], 'Usta, adının değil *eserinin* kalıcı olduğunu düşünüyor.'],
        ['O8', '“Herkes birinciyi alkışladı. Sonuncu gelen kız ise bitiş çizgisini geçerken gülümsüyordu.” En uygun çıkarım hangisidir?', 'Başarı, herkes için aynı anlama gelmez', ['Sonuncular ödül alır', 'Yarışlar kısa olmalıdır', 'Alkış koşucuyu yorar'], 'Kız için *bitirebilmek* bir başarıdır.'],
        ['O8', '“Nehir, taşı bir günde değil, bin yılda oydu.” Bu cümleden hangi yargı çıkarılabilir?', 'Sabır ve süreklilik güçlükleri aşar', ['Taşlar suda erir', 'Nehirler tehlikelidir', 'Su her şeyi kirletir'], 'Suyun gücü *hızından* değil, *sürekliliğinden* geliyor.'],
        ['O8', '“Dedem bahçeye ceviz dikti. ‘Meyvesini sen göremezsin,’ dediler. ‘Ben de başkasının diktiğini yedim,’ dedi.” Dede neyi savunuyor?', 'Gelecek kuşakları düşünmeyi', ['Ceviz satmayı', 'Bahçeyi büyütmeyi', 'Meyve yememeyi'], 'Kendisi yararlanmasa da *sonra gelenler* için dikiyor.'],
        ['O15', '“Rüzgâr türbinleri havadaki hareketi elektriğe çevirir. Yakıt yakmadıkları için havayı kirletmezler.” Anahtar kelimeler hangileridir?', 'Rüzgâr türbini, elektrik, temiz enerji', ['Hava, için, yakmak', 'Hareket, çevirir', 'Kirletmezler, havadaki'], 'Anahtar kelimeler birleşince *konuyu* anlatır.'],
        ['O15', '“Uyurken beyin gün içinde öğrenilenleri düzenler. Az uyuyan öğrencinin öğrendikleri çabuk silinir.” Metnin anahtar kelimeleri hangileridir?', 'Uyku, beyin, öğrenme', ['Gün, az, çabuk', 'Öğrenci, içinde', 'Silinmek, düzenlemek'], 'Metin, *uykunun öğrenmeye etkisini* anlatıyor.'],
        ['O15', 'Bilgilendirici metinde hangisi *anahtar kelime değildir*?', 'Konu değişse de her metinde geçebilen “ve, çok, bu” gibi sözler', ['Başlıkta geçen kavram', 'Birçok cümlede yinelenen kavram', 'Çıkarılınca konunun anlaşılmadığı söz'], 'Bağlaçlar ve genel sözler *konuyu* anlatmaz.'],
        ['O18', '“Ünlü hekim İbn-i Sina, ‘Gezinti, bedenin ilacıdır.’ der. Yürüyüş gerçekten iyi gelir.” Yazar hangi yolu kullanmıştır?', 'Tanık gösterme', ['Tanımlama', 'Sayısal verilerden yararlanma', 'Karşılaştırma'], 'Alanında tanınmış birinin *sözü aktarılıyor*.'],
        ['O18', '“Ülkemizde her 10 evden 9’unda internet var.” Düşünce hangi yolla geliştirilmiştir?', 'Sayısal verilerden yararlanma', ['Tanık gösterme', 'Tanımlama', 'Örnek verme'], '10’da 9 bir *orandır*.'],
        ['O18', '“Dergi haftada bir çıkar ve kalıcıdır; gazete ise her gün yenilenir.” Düşünce hangi yolla geliştirilmiştir?', 'Karşılaştırma', ['Örnek verme', 'Tanık gösterme', 'Tanımlama'], '*İse* sözüyle iki yayının farkı veriliyor.'],
        ['O19', '“Dağlar başını eğdi, beni dinledi.” Dizede hangi söz sanatı vardır?', 'Kişileştirme', ['Benzetme', 'Abartma', 'Karşıtlık'], 'Dağlara *insan davranışı* verilmiş: baş eğmek, dinlemek.'],
        ['O19', '“Bir ah çeksem karşıki dağlar yıkılır.” Dizede hangi söz sanatı vardır?', 'Abartma', ['Benzetme', 'Konuşturma', 'Karşıtlık'], 'Gerçekte olamayacak kadar *büyütülmüş*.'],
        ['O19', '“Gülerken ağlarım, varken yok gibiyim.” Dizede öne çıkan söz sanatı hangisidir?', 'Karşıtlık', ['Konuşturma', 'Kişileştirme', 'Abartma'], 'Gülmek-ağlamak, var-yok: *zıt kavramlar* bir arada.'],
        ['O20', '“Diş hekimleri bu fırçayı öneriyor.” Bu reklamda hangi ikna tekniği vardır?', 'Uzman görüşüne başvurma', ['Duygulara seslenme', 'Sayısal veri kullanma', 'Çoğunluğu gösterme'], 'Alanın *uzmanı* olan diş hekimleri gösteriliyor.'],
        ['O20', '“Bütün arkadaşların katıldı, sen hâlâ evde misin?” Bu duyuru nasıl ikna etmeye çalışıyor?', 'Çoğunluğa uymaya çağırarak', ['Uzman görüşü vererek', 'Sayısal veri sunarak', 'Tanım yaparak'], '“Herkes yapıyor” demek *çoğunluğu gösterme* tekniğidir.'],
        ['O20', '“Bu kış bir can dostunu sokakta bırakma; gözleri seni arıyor.” Hangi ikna tekniği kullanılmıştır?', 'Duygulara seslenme', ['Sayısal veri kullanma', 'Uzman görüşüne başvurma', 'Karşılaştırma'], 'Okurda *acıma ve sevgi* uyandırılıyor.'],
        ['O20', '“Araştırmaya göre düzenli kahvaltı yapan 100 öğrenciden 78’i derse daha iyi odaklanıyor.” İkna nasıl sağlanıyor?', 'Sayısal veriyle', ['Duygulara seslenerek', 'Çoğunluğa uymaya çağırarak', 'Kişisel anıyla'], '100 öğrenciden 78’i: *ölçülmüş veri*.'],
        ['Y1', 'Yazma sorusunda kaleme sarılmadan *önce* ne yapmalısın?', 'Konuyu, amacı ve kısa planı belirlemeliyim', ['Hemen sonuç cümlesini yazmalıyım', 'Başlığı silmeliyim', 'Yazım yanlışlarını düzeltmeliyim'], 'Süreç: *planla → yaz → oku ve düzelt*.'],
        ['Y1', 'Bir yazının *giriş* bölümünde ne yapılır?', 'Konu tanıtılır, okurun ilgisi çekilir', ['Bütün örnekler sıralanır', 'Görüş son kez toparlanır', 'Kaynaklar verilir'], '*Giriş* tanıtır, *gelişme* açıklar, *sonuç* toparlar.'],
        ['Y1', 'Yazını bitirdin, beş dakikan var. En doğru iş hangisidir?', 'Baştan okuyup anlam, yazım ve noktalamayı düzeltmek', ['Yazıyı uzatmak için aynı düşünceyi yinelemek', 'Kâğıdı hemen vermek', 'Konuyu değiştirmek'], 'Yazma süreci *denetlemeyle* tamamlanır.'],
        ['Y1', '“Okullarda bahçe derslerine yer verilmeli mi?” konulu yazıda en güçlü *gelişme* cümlesi hangisidir?', 'Toprakla çalışan öğrenciler, fen dersinde öğrendiklerini kendi gözleriyle görür.', ['Bu yazıda bahçeyi anlatacağım.', 'Kısacası bahçe dersleri olmalıdır.', 'Bahçe güzel bir sözcüktür.'], 'Gelişmede görüş *gerekçe ve örnekle* desteklenir.'],
        ['Y1', 'Yazdığın cümlelerin birbirine bağlanması için hangisi gerekir?', '“Çünkü, bu nedenle, oysa” gibi uygun bağlantı sözleri', ['Her cümleye “ve” ile başlamak', 'Her cümleyi yeni paragraf yapmak', 'Noktalama kullanmamak'], 'Bağlantı sözleri düşünceler arasındaki *ilişkiyi* gösterir.']],
      8: [['O15', '“Karıncalar yuvalarını kazarken toprağı havalandırır, böylece bitki kökleri daha kolay nefes alır.” Bu cümlenin cevabı olduğu soru hangisidir?', 'Karıncaların toprağa ne yararı vardır?', ['Karıncalar ne yer?', 'Karıncalar kaç yıl yaşar?', 'Bitkiler nasıl sulanır?'], 'Metinle ilgili sorunun cevabı *metnin içinde* bulunmalıdır.'],
        ['O22', '“Mahallede oyun alanı olmadığı için çocuklar yolda top oynuyor.” Bu soruna en uygun çözüm hangisidir?', 'Boş arsanın güvenli bir oyun alanına dönüştürülmesi', ['Çocukların sokağa hiç çıkmaması', 'Yolun genişletilmesi', 'Topların toplanması'], 'İyi çözüm, sorunun *nedenini* ortadan kaldırır ve kimsenin hakkını kısıtlamaz.'],
        ['Y1', 'Şiir yazarken duyguyu güçlendiren hangisidir?', 'Benzetme ve ses yinelemeleri kullanmak', ['Her dizeyi aynı sözcükle bitirmek zorunda olmak', 'Bilgi ve tarih sıralamak', 'Paragraf kurmak'], 'Şiirde *imge, uyak ve yineleme* duyguyu taşır.'],
        ['Y1', '“Sonbahar geldi” düşüncesini *şiir diliyle* anlatan dize hangisidir?', 'Sararan yapraklar yola mektup bıraktı', ['Sonbahar üç ay sürer', 'Hava sıcaklığı azaldı', 'Eylül, sonbaharın ilk ayıdır'], 'Yaprağın mektup bırakması *imgedir*; ötekiler bilgi verir.'],
        ['Y2', 'Bilgilendirici metin yazarken hangisi *yapılmaz*?', 'Kanıtlanmamış bilgiyi kesinmiş gibi yazmak', ['Konuyu girişte tanıtmak', 'Örnek ve veri kullanmak', 'Açık, anlaşılır cümle kurmak'], 'Bilgilendirici metinde bilgi *doğru ve kaynaklı* olmalıdır.'],
        ['Y2', 'Bilgilendirici bir metnin *sonuç* bölümüne en uygun cümle hangisidir?', 'Görüldüğü gibi sulak alanlar, hem canlılar hem iklim için vazgeçilmezdir.', ['Bu yazıda sulak alanları tanıyacağız.', 'Örneğin Manyas Gölü’nde birçok kuş türü yaşar.', 'Bir sabah göle doğru yürüyorduk.'], '*Görüldüğü gibi* sözü düşünceyi toparlar.'],
        ['Y3', 'Hikâyede *düğüm* bölümünde ne olur?', 'Olay gelişir, merak artar', ['Kişiler ve yer tanıtılır', 'Sorun çözülür', 'Yazar kaynak gösterir'], '*Serim* tanıtır, *düğüm* merakı artırır, *çözüm* sonuca bağlar.'],
        ['Y3', 'Bir hikâyenin *serim* bölümüne en uygun cümle hangisidir?', 'Küçük kasabanın tek kitapçısı Yusuf Usta, her sabah kepengi yedide açardı.', ['Sonunda kayıp defter bulundu ve herkes evine döndü.', 'Tam o anda kapı büyük bir gürültüyle kapandı.', 'Kitapçılık, kitap satma işidir.'], 'Serimde *kişi, yer ve zaman* tanıtılır.'],
        ['Y4', '*Güdümlü yazma* yaparken ne kullanılır?', 'Verilen sözcükler, sorular ya da yönergeler', ['Yalnız hayal gücü, hiçbir bilgi verilmeden', 'Başkasının metni aynen', 'Yalnız resim'], 'Güdümlü yazmada öğretmen *yönerge ya da sözcük* verir, sen onlarla yazarsın.'],
        ['Y4', '“Sis, fener, kayık” sözcükleri verildi; bunlarla bir metin yazacaksın. Bu hangi stratejidir?', 'Kelime ve kavram havuzundan seçerek yazma', ['Özetleme', 'Dikte', 'Metni kopyalama'], 'Verilen sözcüklerden *anlamlı bir bütün* kurulur.'],
        ['Y6', '“Fidan dikimi” yazısının basamakları hangi sırada olmalıdır?', 'Çukur kaz → fidanı yerleştir → toprağı kapat → sula', ['Sula → çukur kaz → toprağı kapat → fidanı yerleştir', 'Fidanı yerleştir → sula → çukur kaz → toprağı kapat', 'Toprağı kapat → çukur kaz → sula → fidanı yerleştir'], 'İşlem basamakları *yapılış sırasıyla* yazılır.'],
        ['Y6', 'İşlem basamaklarını yazarken hangi sözler sırayı gösterir?', 'Önce, ardından, son olarak', ['Oysa, buna karşın', 'Örneğin, mesela', 'Belki, sanki'], '*Önce, sonra, ardından, son olarak* sıra bildirir.'],
        ['Y9', 'Okurun gözünde bir odayı *canlandırmak* istiyorsun. Hangi anlatım biçimini kullanırsın?', 'Betimleme', ['Açıklama', 'Tartışma', 'Öyküleme'], 'Betimleme *sözcüklerle resim çizmektir*.'],
        ['Y9', '“Bazıları e-kitabın kitabın yerini tutacağını söylüyor. Bence yanılıyorlar.” cümleleriyle yazmaya başlayan biri hangi anlatım biçimini kullanır?', 'Tartışma', ['Betimleme', 'Öyküleme', 'Açıklama'], 'Bir görüşe *karşı çıkıp* kendi görüşünü savunuyor.'],
        ['Y12', '“Sevgili Günlük” diye başlayan kısa bir metnin özelliği hangisidir?', 'Olayların yaşandığı gün, içten bir dille yazılması', ['Yıllar sonra yazılması', 'Haber sorularına cevap vermesi', 'Kaynakça içermesi'], '*Günlük* aynı gün, *anı* yıllar sonra yazılır.'],
        ['Y12', 'Kısa bir *haber metninde* hangi soruların cevabı bulunur?', 'Ne, nerede, ne zaman, nasıl, neden, kim', ['Yalnız ne hissettim', 'Yalnız ben ne düşünüyorum', 'Yalnız kaç sayfa'], 'Haber, *5N 1K* sorularına cevap verir.']]
    }
  };
  // Dersin kartlarında ayrı başlığı olmayan ya da çok genel geçen yazma kazanımlarının notları
  const EKNOT = {
    'tur5': { 'Sınıflandırma': [['Ölçütü seç', 'Neye göre gruplayacağını önce belirle: tür, renk, kullanıldığı yer… Bütün gruplar <b>aynı ölçüte</b> göre kurulur.']], 'Hikâye unsurları': [['Yaratıcı yazı', 'Kahramanını ve sorununu seç, beklenmedik bir şey ekle. Giriş, gelişme ve sonucu unutma.']], 'Metni ve görseli anlama': [['5N 1K ile oku', '<b>Kim, ne, nerede, ne zaman, nasıl, neden?</b> Cevap metinde açıkça yazar; bulduğun cümlenin altını çiz.'], ['Görseli oku', 'Renklere, simgelere ve yazılara bak. Kırmızı çizgi yasak, sarı üçgen dikkat demektir.']], 'Bağlantı ve söz seçimi': [['Yineleme yerine', 'Aynı sözcüğü üst üste yazma. Eş ya da yakın anlamlısını, bir deyimi ya da benzetmeyi kullan.']] },
    'tur6': { 'Karşılaştırma': [['Ölçütü bul', 'İki şey <b>hangi yönden</b> karşılaştırılıyor? Fark için “ise, oysa, daha”, benzerlik için “gibi, ikisi de” sözlerine bak.']], 'Sınıflandırma': [['Yazarken grupla', 'Tek bir ölçüt seç ve gruplara ad ver: “Araçlar kara, hava ve deniz araçları diye ayrılır.”']], 'Yaratıcı yazı ve yorum': [['Merak uyandır', 'İlk cümlen okuru şaşırtsın, sonra bir sorun kur ve çöz.'], ['Yorum = görüş + neden + örnek', '“Bence …, çünkü …. Örneğin ….” kalıbını kullan.']], 'Düşünceyi geliştirme yolları': [['Yazında kullan', 'Tanım yap, örnek ver, karşılaştır ya da bir sayı ekle. En az <b>birini</b> kullanınca yazın güçlenir.']] },
    'tur7': { 'Yazma': [['Önce planla', 'Konu ne? Amacım ne? Üç satırlık plan yap: <b>giriş, gelişme, sonuç</b>.'], ['Gelişmeyi doldur', 'Görüşünü bir <b>gerekçe</b> ve bir <b>örnekle</b> destekle. “Çünkü, bu nedenle, örneğin” sözleriyle bağla.'], ['Son iki dakika', 'Baştan oku: anlam, büyük harf, nokta, virgül, de/da ve ki yazımı.']] },
    'tur8': { 'Yazma': [['Türü tanı', '<b>Şiir</b>: dize, imge. <b>Bilgilendirici</b>: giriş, gelişme, sonuç. <b>Hikâye</b>: serim, düğüm, çözüm. <b>Haber</b>: 5N 1K. <b>Günlük</b>: aynı gün, içten dil.'], ['Önce planla', 'Soruda verilen sözcükleri ve yönergeyi işaretle. Hepsini kullandığını sonunda kontrol et.']] }
  };

  // ---------------------------------------------------------------- soru kurma
  const sec = L => L[Math.floor(Math.random() * L.length)], bol = s => s.split(' '), say = s => [...s].map(Number);
  function bankali(G) {   // Fen ve Türkçe, 5-8. sınıf
    const I = D === 'fen' ? window.FEN : window.TURKCE, M = I.motor, U = I.U.filter(u => u.sinif === G), T = TABLO[D][G], ek = (EK[D][G] || []);
    // Yazma kazanımları dışında soru yalnız sınav kapsamındaki kazanımlardan oluşmalı
    const kodU = (u, z) => D === 'fen' ? `${u.id}.${z}` : z, ic = (u, x) => x.kz.every(z => kodU(u, z) in T), uy = (u, x, k) => x.kz.some(z => kodU(u, z) === k) && ic(u, x);
    function havuz(k) {
      const L = ek.filter(x => x[0] === k).map(x => () => I.soruHtml({ soru: x[1], sub: /^Y/.test(k) ? YK : 'Doğru cevabı seç.', sik: M.karistir([x[2], ...x[3]]), dogru: x[2], acik: x[4], ipucu: '' }));
      // Söz varlığı her temada başka konudur: yalnız ilk üç tema alınır
      const V = D === 'tur' && /^(O20|O21|Y13|Y15|Y16)$/.test(k) && G < 7 || D === 'tur' && k === 'Y21' ? U.filter(u => u.no <= 3) : U;
      V.forEach(u => {
        const kk = u.k.filter(x => ic(u, x)), dar = kk.length >= 4 ? { ...u, k: kk } : u, nn = (u.n || []).filter(x => ic(u, x)), darN = nn.length >= 4 ? { ...u, n: nn } : u, H = f => () => I.soruHtml(f());
        u.q.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.bankaSoru(u, x))));
        u.y.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.dySoru(u, x))));
        if (D === 'fen') {
          u.k.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.kavramSoru(dar, x, false))));
          u.n.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.nedenSoru(darN, x))));
          u.s.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.farkliSoru(u, x)))); u.c.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.semaSoru(u, x)))); u.r.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.siraSoru(u, x))));
        } else {
          u.p.forEach(m => m.o.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.metinSoru(u, m, x)))));
          u.b.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.bankaSoru(u, { ...x, duzey: 2 }))));
          u.w.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.yanlisSoru(u, x)))); u.e.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.esSoru(u, x)))); u.s.filter(x => uy(u, x, k)).forEach(x => L.push(H(() => M.farkliSoru(u, x))));
        }
      });
      return L;
    }
    // Ders kartı → hatırlatma notu
    const kart = a => [a.ad, M.zengin(a.metin) + (a.ornek.length ? `<div class="snvO">${a.ornek.map(x => '• ' + M.zengin(x)).join('<br>')}</div>` : '')];
    return KONU[D][G].map(([e, ad, k], i) => {
      const kod = bol(k), parca = kod.map(z => { const H = havuz(z); return { s: say(T[z]), n: H.length, gen: () => sec(H)() }; });
      return { id: 'k' + i, ad, e, kod, p: parca, not: () => {
        const yalin = /^(O20|O21|Y13|Y15|Y16|Y21)$/, A = U.flatMap(u => u.a.filter(a => a.kz.length <= 7 && a.kz.some(z => kod.includes(kodU(u, z))) && (D === 'fen' || u.no <= 3 || !a.kz.some(z => yalin.test(z)))).map(kart));
        const W = D === 'fen' ? U.flatMap(u => u.k.filter(w => w.kz.some(z => kod.includes(kodU(u, z)))).map(w => `<span class="snvO">${w.e} <b>${w.ad}:</b> ${M.zengin(w.tanim)}</span>`)) : [];
        return [...((EKNOT[D + G] || {})[ad] || []), ...A, ...(W.length ? [['Kavramlar', W.join('')]] : [])];
      } };
    });
  }
  function unitelerden(G) {   // Fen ve Türkçe, 1-4. sınıf
    const I = D === 'fen' ? window.FEN : window.TURKCE, M = I.motor;
    return I.U.filter(u => u.sinif === G && UNITE[D][G].includes(u.no)).map(u => ({ id: 'u' + u.no, ad: u.ad, e: u.simge, kod: [], p: [{ s: null, gen: () => I.soruHtml(M.soruUret(u, G <= 2 ? sec([1, 1, 2]) : sec([1, 2, 2, 3]))) }],
      not: () => [...u.a.map(a => [a.ad, M.zengin(a.metin) + (a.ornek.length ? `<div class="snvO">${a.ornek.map(x => '• ' + M.zengin(x)).join('<br>')}</div>` : '')]), ['Sözlük', u.k.map(w => `<span class="snvO">${w.e} <b>${w.ad}:</b> ${M.zengin(w.tanim)}</span>`).join('')]] }));
  }
  // İngilizce: yazılı sınavın dört becerisi — R okuma, V sözcük, G dil bilgisi, W yazma (cümle kurma)
  function ingilizce(G) {
    const I = window.ING, T = TABLO.ing[G] || null, en = s => `<span lang="en">${esc(s)}</span>`, BEC = { R: 'Okuma', V: 'Kelimeler', G: 'Dil bilgisi', W: 'Cümle kurma' };
    const uret = (u, b) => {
      const Q = I.TUR, w = sec(u.k);
      if (b === 'V') return G >= 5 && w.tanim && Math.random() < .7 ? Q.tanim(u, w) : Q.resimKelime(u, w);
      if (b === 'G') return Q.bosluk(u);
      if (b === 'W') return Math.random() < .3 ? Q.bosluk(u) : Q.cumle(u);
      if (u.tR.length && Math.random() < .35) { const q = sec(u.tR); return { q: `<div style="text-align:left;font-weight:600">${en(q.metin)}</div><br>${en(q.en)}`, long: true, sub: '📖 Kısa metin', choices: I.motor.karistir([q.dogru, ...q.yanlis]).map(x => ({ h: /^\P{L}{1,12}$/u.test(x) || /^(svg|renk|bayrak):/.test(x) ? I.resim(x) : en(x), ok: x === q.dogru })), exp: `${en(q.en)}<br><b>${/^\P{L}{1,12}$/u.test(q.dogru) || /^(svg|renk|bayrak):/.test(q.dogru) ? I.resim(q.dogru) : en(q.dogru)}</b><br>${esc(q.tr)}` }; }
      return Q.oku(u);
    };
    return I.U.filter(u => u.sinif === G && UNITE.ing[G].includes(u.no)).map(u => {
      const L = T ? Object.keys(T).filter(k => +k[0] === u.no) : (G <= 2 ? ['V', 'V', 'G', 'R'] : ['V', 'G', 'R', 'W']).map(b => u.no + b);
      return { id: 'u' + u.no, ad: u.ad, alt: u.tr, e: I.simge ? I.simge(u) : '📘', kod: T ? L.map(k => k.slice(1)) : [], p: L.map(k => ({ bec: BEC[k[1]], s: T ? say(T[k]) : null, gen: () => uret(u, k[1]) })),
        not: () => [['Kelimeler', `<div class="snvK">${u.k.map(w => `<button type="button" data-en="${esc(w.en)}">🔊 ${en(w.en)}<small>${esc(w.tr)}</small></button>`).join('')}</div>`],
          ['Kalıplar', u.p.map(p => `<div class="snvO">${en(p.soru)}<br>→ <b>${en(p.cevap)}</b><br><small>${esc(p.tr)}</small></div>`).join('')]] };
    });
  }
  window.SINAV_KAPSAM = { TABLO, KONU, EK, konular: G => D === 'ing' ? ingilizce(G) : G <= 4 ? unitelerden(G) : bankali(G) };
})();
