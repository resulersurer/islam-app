# Niyet

Niyet, kişisel ibadet takibi ve hicrî yıl planlaması için Türkçe bir web uygulamasıdır. Günlük kayıtlar tarih, hedef ilerlemeleri dönem bazında saklanır.

## Uygulama

- **Genel Bakış** günlük planı, haftalık kayıt sayısını, kişisel hedefleri ve yaklaşan dinî günleri gösterir.
- **İbadet Takibi** beş vakit namazı ve günlük alışkanlıkları ayrı ayrı kaydeder. Tarih değiştirilebilir, günlük not tutulabilir ve bir adım o gün için takip dışı bırakılabilir.
- **Hicrî Takvim** hicrî ve miladî ay görünümleri ile filtrelenebilir hicrî yıllık liste sunar. Kandil tarihleri gecenin başladığı akşamı gösterir.
- **Yıllık Rehber** günlük, haftalık, aylık ve yıllık ibadetleri kaynaklarıyla açıklar. On iki hicrî ay için ayrı öneriler içerir.
- **Hedeflerim** günlük, haftalık, hicrî aylık ve hicrî yıllık hedefler oluşturur. Haftalık hedefler pazartesi günü, hicrî hedefler ilgili ay veya yıl başında yeni döneme geçer. Eski dönemler tarih seçilerek açılabilir.
- **Ayarlar** isteğe bağlı adımları ve yerel JSON yedeklerini yönetir. Yedek yükleme, onaydan sonra mevcut kayıtların yerine dosyadaki kayıtları koyar.

## Yerel kurulum

Node.js 22.12 veya üstü ile proje dizininde çalıştırın.

```sh
npm ci
npm run dev
```

`npm test` takvim ve takip kurallarını doğrular. `npm run build` üretim dosyalarını `dist/` dizinine yazar.

## Vercel’de yayın

Kodu `resulersurer/islam-app` deposunun `main` dalına gönderin.

```sh
git push -u origin main
```

Vercel’de **Add New → Project** ekranından depoyu içe aktarın ve **Vite** ön ayarını kullanın. Kök dizin depo köküdür. Derleme komutu `npm run build`, çıktı dizini `dist` ve önerilen Node.js sürümü 22.x veya 24.x’tir. Üyelik ve bulut eşitleme için aşağıdaki Neon ortam değişkenlerini bağlayın. Uygulama içi bağlantılar `#/` ile başladığı için Vercel’de ek bir yönlendirme kuralı gerekmez. [Vercel Vite kılavuzu](https://vercel.com/docs/frameworks/frontend/vite)

## Takvim ve veriler

Türkiye için 2025–2035 dinî günler listeleri uygulamayla birlikte gelir. Bu aralık dışındaki tarihler tarayıcının aritmetik hicrî takvimiyle hesaplanır ve arayüzde yaklaşık olarak işaretlenir. Tarihler Türkiye takvimi içindir. Başka bir ülkedeki kullanıcılar yerel dinî takvimi esas alabilir. Namaz ve imsak saatleri için uygulama Diyanet’in il ve ilçe sayfasına bağlantı verir. [Diyanet 2027 listesi](https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=154)

Misafir kayıtları tarayıcıda kalır. Üyeler, planlarını ve notlarını hesaplarına kaydeder ve dilerlerse misafir kayıtlarını Hesabım ekranından içe aktarır. Çakışan günlerde mevcut hesap kaydı korunur. Yedek dosyaları özel kayıtları içerir.

## Üyelik ve Neon

Vercel projesinin Neon entegrasyonunda `DATABASE_URL`, `NEON_AUTH_BASE_URL` ve `NEON_AUTH_JWKS_URL` sunucuda kullanılır. `VITE_NEON_AUTH_URL` tarayıcıda kullanılabilen herkese açık Neon Auth adresidir. Parola veya veritabanı bağlantı dizesi `VITE_` önekiyle tanımlanmamalıdır. Uygulamanın yayın adresi Neon Auth güvenilir alan adları listesinde bulunmalıdır. [Neon React kılavuzu](https://neon.com/docs/auth/quick-start/react)

`db/001_member_plans.sql` migration dosyası hesap verilerinin tablolarını oluşturur. API yalnızca Neon Auth tarafından doğrulanan etkin oturumun hesabına erişir ve sürüm kontrolüyle birden fazla cihazdan gelen değişiklikleri işler. Puanlar sunucuda kayıtlardan hesaplanır. Her namaz 2, her alışkanlık 3 puandır. Her 100 puan bir seviye ilerletir. Puanlar kişisel takip içindir ve diğer üyelere gösterilmez.

Yerel Vite sunucusu misafir akışını çalıştırır. Üye akışını yerelde denemek için Neon değişkenleri ve Vercel Functions desteğiyle `vercel dev` kullanılır.

## Ana ekran görseli

`public/istanbul-alacakaranlik.jpg` yerleşik ImageGen aracıyla üretildi.

<details>
<summary>Görsel istemi</summary>

Create a wide landscape raster background image for a refined Turkish Islamic daily planner web app. Photorealistic fine-art editorial photograph at blue-green twilight in Istanbul looking toward an Ottoman mosque with a large central dome and two elegant narrow minarets. Composition: mosque entirely on the right-hand half with its dome at roughly x=76% and y=57%, viewed through a gently silhouetted pointed arch opening, subtle patterned stone at the far right edge only. A tiny cream crescent moon high above the dome, faint warm dusty light near horizon and a few illuminated amber windows. Gorgeous deep pine green and petrol emerald shadows, subdued sage mist and aged film texture. The entire left 45% is nearly solid deep forest green shadow with extremely understated texture so white website text can overlay. Keep all details on the right. Calm atmospheric real-world architecture, muted tones, clear silhouette, premium design studio color grading. The image will be cropped into a very wide 3.4:1 desktop banner, keep the dome and moon in the middle vertical band and avoid overly tall minarets. No text, no lettering, no logos, no border, no UI.

</details>
