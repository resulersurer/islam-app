export const sources = {
  prayer: ['TDV İslâm Ansiklopedisi · Namaz', 'https://islamansiklopedisi.org.tr/namaz'],
  friday: ['Kur’an Yolu · Cuma 9–11', 'https://kuran.diyanet.gov.tr/kuran?ayet=9&mode=tefsir&sure=62'],
  quran: ['Diyanet Kur’an Platformu', 'https://kuran.diyanet.gov.tr/'],
  fast: ['TDV İslâm Ansiklopedisi · Oruç', 'https://islamansiklopedisi.org.tr/oru%C3%A7'],
  ramadan: ['Kur’an Yolu · Bakara 183–185', 'https://kuran.diyanet.gov.tr/kuran?ayet=183&mode=tefsir&sure=2'],
  zakat: ['Türkiye Diyanet Vakfı · Zekât', 'https://tdv.org/tr-TR/zekat/'],
  fitr: ['Diyanet · Fıtır sadakası', 'https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/Zekat.pdf#page=17'],
  hajj: ['TDV İslâm Ansiklopedisi · Hac', 'https://islamansiklopedisi.org.tr/hac'],
  sacrifice: ['TDV İslâm Ansiklopedisi · Kurban', 'https://islamansiklopedisi.org.tr/kurban'],
  nights: ['TDV İslâm Ansiklopedisi · Kandil', 'https://islamansiklopedisi.org.tr/kandil'],
  respect: ['Kur’an Yolu · İsrâ 23–29', 'https://kuran.diyanet.gov.tr/kuran?ayet=23&mode=tefsir&sure=17'],
  sacred: ['Kur’an Yolu · Tevbe 36', 'https://kuran.diyanet.gov.tr/kuran?ayet=36&mode=tefsir&sure=9'],
  times: ['Diyanet · Namaz vakitleri', 'https://namazvakitleri.diyanet.gov.tr/tr-TR'],
};
export const guideSections = [
  {
    id: 'daily', title: 'Günlük', icon: 'sun',
    items: [
      ['Beş vakit namaz', 'Farz', 'Sabah, öğle, ikindi, akşam ve yatsı namazlarını yerel vakitlerine göre planla.', [
        'Temizlik, abdest ve gerekiyorsa gusül, kıble, vakit ve örtünme koşullarını öğren. Sabah 2, öğle 4, ikindi 4, akşam 3, yatsı 4 rekât farz içerir. Sünnetler ve vitir hakkında kendi mezhebinin ilmihaline bak.',
        'Bulunduğun il veya ilçenin vakit çizelgesini kullan. Yolculuk, hastalık ve özel hâllerde uygulanacak hükümler değişebilir.',
        'Tek tek kaydetmek için İbadet Takibi’ndeki beş vakit listesini aç. Uygun olmayan bir gün için ilgili kaydı takip dışı bırakabilirsin.',
      ], ['prayer', 'times']],
      ['Kur’an okumak ve anlamak', 'Öneri', 'Her gün sürdürebileceğin küçük bir okuma hedefi belirle.', [
        'Bir sayfa ya da beş dakika ile başlayabilirsin. Meal ve güvenilir tefsirden okuduğun bölümün anlamını araştır.',
        'Bir ayeti seç ve günlük hayatında neye karşılık geldiğini düşün. “Günlük not” alanına kendi düşünceni yazabilirsin.',
      ], ['quran']],
      ['Dua, zikir ve tövbe', 'Öneri', 'Günün belirli bir anını dua, şükür ve istiğfara ayır.', [
        'Namaz sonrasını, sabahı ya da akşamı seçebilirsin. Öğrendiğin duaların anlamlarına da bak. Bir iyiliğe şükretmek ve düzeltmek istediğin bir davranışı düşünmek kısa bir başlangıç olabilir.',
        'Birine zarar verdiysen, özür dilemek ve mümkünse hakkını iade etmek için somut bir adım belirle.',
      ], ['quran', 'respect']],
      ['Ahlâk ve kul hakkı', 'Sorumluluk', 'İbadet düzeninin yanında insanlarla ilişkilerine de dikkat et.', [
        'Doğru sözlü olmak, emaneti korumak, borçları zamanında ödemek, ölçü ve tartıda dürüst davranmak, gıybetten kaçınmak ve helâl kazancı gözetmek günlük hayatın parçasıdır.',
        'Anne babana, ailene, komşularına ve ihtiyaç sahiplerine karşı sorumluluklarını gözden geçir. Bugün yapabileceğin küçük bir yardımı seç.',
      ], ['respect']],
    ],
  },
  {
    id: 'weekly', title: 'Haftalık', icon: 'calendar',
    items: [
      ['Cuma namazı', 'Şarta bağlı farz', 'Cuma namazı, yükümlülük şartlarını taşıyanlar için cuma günü öğle vaktinde kılınır.', [
        'Temizlik ve hazırlık için zaman ayır, hutbeye yetişmeye çalış. Cuma, şartları taşıyan kişi için o günün öğle namazının yerini alır.',
        'Yolculuk, hastalık ve diğer mazeretlerde hükümler değişebilir. Cuma takibi sana uygunsa Ayarlar’dan açabilirsin.',
      ], ['friday', 'prayer']],
      ['Pazartesi ve perşembe orucu', 'Nafile', 'Uygun günlerde pazartesi veya perşembe orucunu planlayabilirsin.', [
        'Düzenli tutmak istersen tek günle başlamak mümkün. Oruç tutulmayan bayram günlerinde uygulama bu öneriyi göstermez. Ramazan günlerinde Ramazan orucu takip edilir.',
        'Ayarlar’dan açtığında uygun günlerde günlük planına eklenir.',
      ], ['fast']],
      ['Yakınları ve çevreyi gözetmek', 'Öneri', 'Her hafta bir ziyaret, telefon görüşmesi veya yardımlaşma işi planla.', [
        'Akrabalardan, komşulardan ya da çalışma çevrenden birinin hâlini sor. Zamanını, bilgini veya elindeki imkânı paylaşacağın somut bir iş seç.',
        'Haftanın sonunda hatırlamak istediğin bir iyiliği ve düzeltmek istediğin bir tutumu not et.',
      ], ['respect']],
    ],
  },
  {
    id: 'monthly', title: 'Aylık', icon: 'moon',
    items: [
      ['Eyyâm-ı bîd orucu', 'Nafile', 'Kamerî ayın 13, 14 ve 15. günlerinde oruç tutmak tavsiye edilir.', [
        'Bu günler miladî takvimde her ay yer değiştirir. Takvimde günün hicrî karşılığını kontrol edebilirsin.',
        'Zilhicce’nin 13. günü Kurban Bayramı’na denk gelir. Uygulama bu gün ile diğer oruç tutulmayan bayram günlerinde nafile hatırlatmaz.',
      ], ['fast']],
      ['Sadaka ve gönüllülük', 'Öneri', 'Bütçene uygun küçük bir paylaşım payı ya da gönüllülük hedefi belirle.', [
        'Bağışın yanında gönüllü emek, bir ihtiyacı gidermek veya birine zaman ayırmak da değerlidir. Düzenli yardımda ihtiyacı ve güvenilirliği gözet.',
        'Hedefler’de “Aylık” tekrar seçersen sayaç her hicrî ayın başında yeni bir döneme geçer.',
      ], ['respect', 'zakat']],
      ['Ay sonu muhasebesi', 'Öneri', 'İşe yarayan alışkanlıklarını ve zorlandığın noktaları gözden geçir.', [
        'Geçen ayın kayıtlarını incele. Çok zor gelen bir hedefi küçült, unuttuğun bir alışkanlık için gün içinde sabit bir zaman belirle.',
        'Kişisel notlarını bir yedek dosyasıyla saklamak istersen Ayarlar’dan dışa aktar.',
      ], []],
    ],
  },
  {
    id: 'yearly', title: 'Yıllık', icon: 'repeat',
    items: [
      ['Ramazan orucu', 'Şarta bağlı farz', 'Yükümlülük şartlarını taşıyanlar Ramazan boyunca gündüz oruç tutar.', [
        'İmsaktan güneş batımına kadar yeme, içme ve orucu bozan diğer fiillerden kaçınılır. Niyet ve vakitleri öğren, sahur ve iftar için yerel imsakiye kullan.',
        'Hastalık, yolculuk ve özel hâller için kaza veya fidye hükümleri kişinin durumuna göre değişir. Kendi durumunu güvenilir dinî kaynaklardan öğren.',
        'Teravih, iftar paylaşımı, Kur’an okuma ve son on gecede ibadet için gücüne uygun bir düzen kurabilirsin. İtikâfın koşullarını ayrıca öğren.',
      ], ['ramadan', 'fast', 'times']],
      ['Zekât ve fitre', 'Şarta bağlı', 'Zekâtın zamanı kişiye göre belirlenir. Fitre Ramazan Bayramı ile bağlantılıdır.', [
        'Zekât için malın türünü, nisabı, borçları ve bir kamerî yıl şartının hangi mala uygulanacağını kontrol et. Sadece Ramazan’da verilmesi gerekmez.',
        'Fitrenin şartları ve miktarı zekâttan ayrıdır. Diyanet’in ilgili yıl için açıkladığı miktarı ve kimlere verilebileceğini kontrol et. Bayram namazından önce vermek tavsiye edilir.',
        'Zekât vade tarihin için yıllık bir kişisel hedef oluşturabilirsin. Uygulama finansal tutar hesaplamaz.',
      ], ['zakat', 'fitr']],
      ['Hac ve umre', 'Hac · Şarta bağlı farz', 'Gerekli imkân ve şartları taşıyanlar için hac ömürde bir defa farzdır.', [
        'Hac hazırlığında başvuru usulü, sağlık ve yol güvenliği gibi şartları kendi durumuna göre kontrol et. İhram, Arafat vakfesi, tavaf ve sa‘y gibi menâsiki önceden öğren.',
        'Umrenin zamanı ve hükmü hacdan farklıdır. Umre yılın farklı zamanlarında yapılabilir ve hükmü konusunda mezhepler arasında görüş farkı vardır.',
      ], ['hajj']],
      ['Kurban ve bayramlar', 'Mezhebe göre', 'Kurban Bayramı’ndaki kurban ibadetinin hükmü mezhebe ve kişisel şartlara göre değişir.', [
        'Hanefî mezhebinde şartlarını taşıyanlar için kurban vacip, çoğu diğer mezhepte müekked sünnet kabul edilir. Hayvan, kesim zamanı, vekâlet ve paylaşım şartlarını güvenilir bir kaynaktan öğren.',
        'Bayram namazına ve bayramlaşmaya hazırlık yap. Ramazan Bayramı’nın ilk gününde ve Kurban Bayramı’nın dört gününde oruç tutulmaz.',
      ], ['sacrifice', 'fast']],
      ['Hicrî yıl ve mübarek geceler', 'Gelenek ve nafile', 'Dinî günler kamerî takvime göre ilerlediği için miladî karşılıkları her yıl değişir.', [
        'Kandiller Türkiye’deki anma geleneğinin parçasıdır. Dua, tövbe, Kur’an ve iyilik için değerlendirilebilir. Bu gecelere özgü bir ibadeti genel yükümlülük olarak görme.',
        'Yıl boyunca takip ettiğin işleri değerlendir. Yeni hicrî yıl başlayınca yıllık hedefler yeni döneme geçer ve geçmiş kayıtlar korunur.',
      ], ['nights', 'sacred']],
    ],
  },
];

export const monthGuide = [
  ['Aşure ve yeni başlangıç', 'Muharrem dört haram aydan biridir. 10. gün Aşure’dir. Nafile oruç için 9–10 veya 10–11. günleri değerlendirebilirsin.'],
  ['Düzeni koru', 'Günlük ibadet ve ilişkilerindeki sorumluluklara odaklan. Haftalık ziyaret veya yardım alışkanlığını sürdürülebilir kıl.'],
  ['Siyer ve salavat', 'Türkiye takviminde Mevlid Kandili bu aydadır. Siyerden bir bölüm okuyabilir ve öğrendiğin bir davranışı hayatına taşıyabilirsin.'],
  ['Öğrendiklerini uygula', 'Siyer veya ilmihal okumanı sürdür. Bir davranış seçip hafta boyunca nasıl uyguladığını gözlemle.'],
  ['Paylaşımı düzenle', 'İhtiyaç sahiplerine destek, gönüllü emek veya aile ziyareti için aylık bir hedef koyabilirsin.'],
  ['Üç aylara hazırlan', 'Yaklaşan Recep ve Şaban için küçük bir okuma düzeni kur. Ramazan’da kullanacağın yerel vakit kaynağını belirle.'],
  ['Üç aylar başlar', 'Recep dört haram aydan biridir. Türkiye takviminde Regaip ve Miraç kandilleri bu aydadır. Ramazan öncesi günlük alışkanlıklarını gözden geçir.'],
  ['Ramazan hazırlığı', 'Ramazan günlerindeki saatleri, paylaşım planını ve varsa kaza oruçlarını gözden geçir. Berat Kandili Türkiye takviminde bu aydadır.'],
  ['Oruç, Kur’an ve paylaşım', 'Farz orucu şartlarına göre takip et. Teravih ve Kur’an’a vakit ayırabilir, son on geceye ayrı bir plan yapabilirsin. Fitre şartlarını kontrol et.'],
  ['Bayram ve altı gün orucu', 'Şevval’in ilk günü Ramazan Bayramı başlar ve oruç tutulmaz. Ayın geri kalanında altı gün nafile oruç tutmak tavsiye edilir.'],
  ['Hac hazırlığı', 'Zilkade dört haram aydan biridir. Hacca gideceksen yolculuk hazırlığını ve ibadetin uygulama adımlarını tamamla.'],
  ['Hac, arefe ve Kurban Bayramı', 'Arefe 9. gündür, bayram 10–13. günlerdir. Hacda olmayanlar arefe orucunu değerlendirebilir. Bayram günlerinde oruç tutulmaz.'],
];
