---
title: Plaud veri ihlali: Yapay zeka ses kaydedicisinin kayıtlarına erişildi, geliştiriciler için dersler
seo_title: Plaud veri ihlali: ses kayıtları ve özetlere erişildi
description: Plaud veri ihlalinde ses kayıtları, transkriptler ve AI özetleri erişildi. Ne oldu, kullanıcılar ne yapmalı, geliştiriciler ne öğrenmeli?
date: 2027-01-02T09:45:00+03:00
tags: [veri ihlali, siber güvenlik, Plaud, yapay zeka, AWS]
cover_alt: Koyu arka planda kilidi açık bir bulut simgesi ve altında ses dalgası çizilmiş üç dosya; yanında “Plaud veri ihlali: AI ses kayıtları ve özetler erişildi” başlığı.
sources:
  - Plaud, Cybersecurity Incident: What You Need to Know | https://security.plaud.ai/notice
  - 9to5Mac, Plaud discloses data breach, says recordings, transcriptions and AI summaries were accessed | https://9to5mac.com/2027/01/01/plaud-discloses-data-breach-says-recordings-transcriptions-and-ai-summaries-were-accessed/
  - Let’s Data Science, Plaud Discloses Breach of Customer Recordings, Transcriptions and AI Summaries | https://letsdatascience.com/news/plaud-discloses-breach-of-customer-recordings-transcriptions-a69299a6
  - BigGo Finance, Unauthorized Access to AI Voice Recorder Plaud | https://finance.biggo.com/news/91bbb931-ac38-41f5-b750-571e099e8849
---
Plaud veri ihlali, yılın ilk günlerinin en çok konuşulan güvenlik haberi oldu. Yapay zeka destekli not alma ve ses kaydı cihazlarıyla tanınan Plaud, 31 Aralık 2026’da yayımladığı güvenlik duyurusunda, yetkisiz bir kişinin bazı müşterilerin ses kayıtlarına, transkriptlerine ve yapay zekanın ürettiği özetlere eriştiğini açıkladı. Şirkete göre erişim, AWS üzerindeki bulut depolamasının “sınırlı bir bölümünde” gerçekleşti.

Bu yazıda önce neyin olduğunu kaynaklara dayanarak özetleyeceğim, sonra Plaud kullanıyorsan ne yapabileceğini anlatacağım. Son bölümde de kendi açık kaynak araçlarımı TypeScript ve Rust ile yazan bir geliştirici olarak, ses ve metin verisi saklayan her yapay zeka ürünü için bu olaydan çıkardığım dersleri paylaşacağım.

## Plaud veri ihlalinde ne oldu?

Plaud’un [resmi güvenlik duyurusuna](https://security.plaud.ai/notice) göre olayın zaman çizelgesi şöyle:

- **15 Aralık 2026:** Plaud, AWS bulut depolamasının sınırlı bir bölümünde olası yetkisiz bir etkinlik fark etti. Erişimi kapattı, kolluk kuvvetlerine bildirdi ve bağımsız siber güvenlik uzmanlarıyla çalışmaya başladı.
- **31 Aralık 2026:** Şirket, bir grup müşteri çalışma alanına ait belirli dosyaların etkilendiğini belirledi ve duyuruyu yayımladı. Müşterilere e-postalar aşamalı olarak gönderilmeye başlandı.

Erişilen veriler ses kayıtları, bu kayıtların transkriptleri ve yapay zekanın hazırladığı özetler. Plaud’un kendi ifadesiyle “etkilenen bilgiler kişiden kişiye değişiyor”. Şirket, bugüne kadar etkilenen verilerin herhangi bir şekilde kötüye kullanıldığına dair bir kanıt görmediğini söylüyor.

Duyuruda cevapsız kalan sorular da var. [Let’s Data Science](https://letsdatascience.com/news/plaud-discloses-breach-of-customer-recordings-transcriptions-a69299a6) ve [BigGo Finance](https://finance.biggo.com/news/91bbb931-ac38-41f5-b750-571e099e8849) haberlerine göre şunlar henüz açıklanmadı:

- Kaç müşterinin ya da kaç dosyanın etkilendiği
- Saldırganın depolamaya nasıl eriştiği
- Verilerin şirket dışına çıkarılıp çıkarılmadığı
- Her kullanıcının hangi dosyalarının etkilendiği

Son madde önemli. [9to5Mac’in haberine](https://9to5mac.com/2027/01/01/plaud-discloses-data-breach-says-recordings-transcriptions-and-ai-summaries-were-accessed/) göre duyuru sayfasına giriş yapmak şimdilik hangi dosyaların etkilendiğini göstermiyor. Plaud bu bilgiyi yakında uygulama içinde her kullanıcıya özel olarak vermeyi planladığını ve bunu en önemli önceliği saydığını söylüyor.

## Tespit ile bildirim arasındaki 16 gün

Haberlerde en çok dikkat çeken ayrıntı, tespit ile müşteri bildirimi arasındaki 16 günlük fark. Plaud bu süreyi, etkilenen kişileri ve olayın kapsamını doğru belirlemek için gerekli gördüğünü söylüyor.

BigGo Finance’in haberi ise bir noktanın altını çiziyor. Plaud’un kurumsal veri işleme sözleşmesi, güvenlik olaylarının “gecikmeden” ve 72 saat içinde yazılı olarak bildirilmesini öngörüyor. Ama şirket bu 72 saatlik sürenin hangi andan itibaren başladığını açıklamadı. Yani 15 Aralık’taki “olası etkinlik” tespiti mi, yoksa 31 Aralık’taki “dosyalar etkilendi” kararı mı esas alındı, bilmiyoruz.

Bu fark kurumsal müşteriler için önemli. Plaud kendini, müşteriler adına kişisel veri işleyen bir “veri işleyen” olarak tanımlıyor. Ekip hesabıyla Plaud kullanan bir şirket, kendi müşterilerine ya da düzenleyicilere karşı kendi bildirim yükümlülüklerini taşıyor. Plaud, ekip çalışma alanı yöneticilerini doğrudan bilgilendirdiğini söylüyor. Ekip üyelerine de yöneticileriyle iletişime geçmelerini öneriyor.

## Plaud kullanıyorsan ne yapabilirsin?

Plaud’un duyurusunda kullanıcılara yönelik birkaç net öneri var:

- **E-postanı kontrol et:** Plaud bildirim e-postalarını aşamalı olarak gönderiyor. Bu yüzden spam klasörüne de bakmakta fayda var. Gönderen adresini duyurudaki resmi adresle karşılaştır.
- **Beklenmedik mesajlara dikkat et:** Olayı bahane eden oltalama girişimleri beklenebilir. Plaud, şifre, doğrulama kodu ya da tam ödeme bilgisi asla istemeyeceğini söylüyor.
- **İki adımlı doğrulamayı aç:** Hesap ayarlarında ücretsiz olarak sunuluyor.
- **Yalnızca resmi adresleri kullan:** Gelen e-postadaki bağlantıya tıklama; Plaud’un resmi adreslerini ve destek sayfasını duyurunun kendisinden kontrol et.

Plaud etkilenen kullanıcılara telafi de sunuyor. Etkilenen kişisel çalışma alanlarına 90 gün ücretsiz üyelik veriliyor: Starter kullanıcılarına Pro, Pro ve Unlimited kullanıcılarına mevcut planlarında 90 ek gün. Etkilenen ekip çalışma alanlarının aboneliği de 90 gün uzatılıyor. Standart iade politikası geçerliliğini koruyor.

Bir ayrıntı daha var. Plaud, müşteri verilerini varsayılan olarak kendi yapay zeka modellerini eğitmek için kullanmadığını ve alt işleyicilerinin de kullanmasına izin vermediğini söylüyor. Bu tercih isteğe bağlı olarak açılabiliyor. Ancak BigGo Finance’in belirttiği gibi, uygulamadaki “Private Cloud Sync” ayarının erişilen verilerle ilişkisi açıklanmadı. Senkronizasyonu kapalı olanların etkilenmediği de söylenmedi.

## Yapay zeka not alma ürünleri nasıl çalışıyor?

Bu tür ürünlerin çoğunda akış benzer. Cihaz ya da uygulama sesi kaydediyor, kayıt buluta yükleniyor, orada konuşma tanıma modeli sesi metne çeviriyor, ardından bir dil modeli bu metinden özet, yapılacaklar listesi ya da toplantı notu çıkarıyor. Sonuçlar da kullanıcının hesabında, yine bulutta saklanıyor.

Bu mimarinin avantajı açık: güçlü modeller küçük bir cihazda çalışamaz, bulutta çalışır. Dezavantajı da aynı yerden geliyor. Bir kullanıcının aylarca biriken toplantıları, görüşmeleri ve notları tek bir depolama hizmetinde duruyor. O depolamanın bir bölümüne erişen biri, ses dosyalarını, onların metnini ve özetlerini aynı anda görebiliyor. Plaud olayında erişilen üç veri türünün tam olarak bunlar olması tesadüf değil.

## Neden bu ihlal sıradan bir sızıntıdan daha ağır?

Bir e-posta adresinin ya da şifre özetinin sızması kötüdür ama sınırları bellidir. Şifreyi değiştirirsin, hesabı korursun. Ses kaydı ise değiştirilemez. Bir toplantının kaydı, bir doktor görüşmesi ya da bir iş görüşmesi bir kez açığa çıktıysa geri alınamaz.

Yapay zeka ise bu riski katlıyor. Plaud gibi bir ürün yalnızca ham sesi saklamıyor. O sesi metne döküyor, sonra da kim ne dedi, hangi kararlar alındı gibi bilgileri özetliyor. Saldırgan için en değerli veri muhtemelen özetler. Saatlerce ses dinlemek zorunda kalmadan, bir toplantının en hassas kısmına birkaç satırda ulaşabiliyor.

Plaud ayrıca duyurusunda “giderek yaygınlaşan yapay zeka destekli saldırılara” karşı ek savunmalar eklediğini söylüyor. Bu ifade saldırının yapay zekayla yapıldığı anlamına gelmiyor. Şirket saldırı yöntemini açıklamadı. Ama sektörün bu tehdidi ciddiye aldığını gösteriyor.

## Geliştirici olarak benim çıkardığım dersler

Ben de kendi projelerimde kullanıcı dosyaları saklayan küçük servisler yazıyorum. Plaud’un saldırıya nasıl uğradığını bilmiyoruz. O yüzden burada “Plaud şunu yanlış yaptı” demeyeceğim. Ama bu olay, ses ya da metin saklayan her ürün için kontrol listemi yeniden gözden geçirmemi sağladı.

1. **Dosya düzeyinde erişim kaydı tut.** Plaud’un en zorlandığı nokta, her kullanıcıya hangi dosyasının etkilendiğini söyleyebilmek gibi görünüyor. AWS’de S3 için CloudTrail veri olaylarını (data events) açmazsan, hangi nesnenin kim tarafından okunduğunu sonradan kesin olarak bilemeyebilirsin. Bu kayıtların bir maliyeti var. Ama bir ihlal sonrasında kullanıcıya “senin şu üç dosyan okundu” diyebilmek, belirsiz bir “bazı dosyalar” cümlesinden çok daha değerli.
2. **Erişim anahtarlarını dar tut.** Bir servisin tüm depolamayı okuyabilen tek bir anahtarı varsa, o anahtarın sızması her şeyin sızması demek. IAM rollerini yalnızca gerekli önekle (prefix) ve yalnızca gerekli eylemlerle sınırlamak, olası bir hasarı “sınırlı bir bölüm” ile kısıtlar.
3. **Kiracı başına şifreleme düşün.** Her çalışma alanı için ayrı şifreleme anahtarı kullanmak (örneğin AWS KMS ile) daha fazla iş demek. Ama bir anahtarın ele geçmesi tüm müşterileri değil, yalnızca bir çalışma alanını etkiler. Uçtan uca şifreleme ise bulutta yapay zeka özeti üretmeyi zorlaştırır. Bu yüzden ürün kararını bilinçli vermek gerekiyor.
4. **Kısa ömürlü imzalı bağlantılar kullan.** İstemcinin dosyayı indirmesi için üretilen imzalı URL’lerin (presigned URL) süresini dakikalarla sınırlamak, bir bağlantının sızmasını günler süren bir açığa dönüştürmez.
5. **Veriyi gereğinden uzun saklama.** Ham ses, transkript üretildikten sonra gerçekten gerekli mi? Kullanıcıya otomatik silme seçeneği sunmak, saklanmayan verinin sızamayacağı basit gerçeğine dayanıyor.
6. **Bildirim planını önceden yaz.** 72 saatlik bir taahhüdün hangi anda başladığını olay sırasında tartışmak istemezsin. “Olası etkinlik tespit edildi” ile “veri etkilendi” arasındaki adımları ve kimin neyi bildireceğini önceden belgelemek, hem hukuki hem de güven açısından fark yaratır.

Bu listenin çoğu yeni değil. Ama yapay zeka ürünleri, eskiden hiç bu kadar merkezi olarak saklanmayan konuşma verisini tek bir bulutta topluyor. Bu da eski kuralları daha önemli hale getiriyor.

## Sonuç

Plaud veri ihlali, yapay zeka destekli kayıt cihazlarının kullanıcılara sunduğu kolaylığın bir bedeli olduğunu hatırlatıyor. Şirket erişimi kapattığını, uzmanlarla çalıştığını ve kötüye kullanım kanıtı görmediğini söylüyor. Kaç kişinin etkilendiği ve saldırının nasıl gerçekleştiği ise hâlâ bilinmiyor.

Plaud kullanıyorsan e-postanı kontrol etmeni, iki adımlı doğrulamayı açmanı ve olayla ilgili beklenmedik mesajlara şüpheyle yaklaşmanı öneririm. Ses ya da metin saklayan bir ürün geliştiriyorsan da bu hafta erişim kayıtlarını ve anahtar yetkilerini bir kez gözden geçirmek iyi bir başlangıç olur.
