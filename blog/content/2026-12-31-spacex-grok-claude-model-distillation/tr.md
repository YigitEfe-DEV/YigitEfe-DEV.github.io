---
title: SpaceX Grok’u Claude ile mi eğitti? Yapay zekada model damıtma tartışması
seo_title: SpaceX Grok’u Claude ile mi eğitti? Model damıtma tartışması
description: NYT’ye göre SpaceX mühendisleri Grok’u Claude çıktılarıyla eğitti. Model damıtma nedir, Musk ne dedi, geliştiriciler için ne anlama geliyor?
date: 2026-12-31T09:42:00+03:00
updated: 2026-12-31T16:00:00+03:00
tags: [yapay zeka, model damıtma, Grok, Claude, API kullanım şartları]
cover_alt: İki model kutusu arasında “distillation” yazan bir ok ve yanında kullanım şartları uyarı işareti; başlık: AI Distillation.
sources:
  - The Next Web, Musk disputes report on SpaceX’s use of Claude to train Grok | https://thenextweb.com/news/spacex-grok-training-claude-anthropic-distillation
  - Gizmodo, Elon Musk’s SpaceX Secretly Used Claude to Train Grok: Report | https://gizmodo.com/elon-musks-spacex-secretly-used-claude-to-train-grok-report-2000859014
---
SpaceX’in Grok’u Claude ile eğittiği iddiası 30 Aralık’ta yapay zeka dünyasının en çok konuşulan konusu oldu. New York Times’ın haberine göre SpaceX mühendisleri, bir yıldan uzun süre Anthropic’in Claude modellerinin çıktılarını Grok’u geliştirmek için kullandı. Bu tekniğin adı **model damıtma** (distillation): güçlü bir modelin cevaplarını toplayıp başka bir modeli onlarla eğitmek.

Bu, yapay zekadaki en yaygın yöntemlerden biri ve aynı zamanda en çok tartışılanlardan biri. Bu haber nedenini çok iyi gösteriyor ve model API’leri üzerine bir şey inşa eden herkes için pratik dersler içeriyor.

## Haberde ne var?

Times, bir düzineden fazla mevcut ve eski SpaceX çalışanıyla konuştuğunu yazıyor. Habere göre:

- Bir proje, Claude’un kodlama görevlerini adım adım çözdüğü bir milyon örnek toplamayı hedefledi ve yaklaşık 100.000 örnekte durduruldu. Times’ın tahminine göre planın tamamı yaklaşık yarım trilyon token ve milyonlarca dolar gerektirecekti; bu tür projelerde yüzlerce kişi çalıştı.
- Şirket erişimi kesildiğinde bazı mühendisler kişisel hesaplara, ardından başka şirketlerin modellerini sunan üçüncü taraf servislere geçti; böylece kullanımları Anthropic’in alarmlarına takılmayacaktı.
- Anthropic geçen ay şikâyet etti, SpaceX de bu projeleri kapattı. Grok’u eğiten ekibin erişimi kalıcı olarak kesildi; Tesla’nın ve bazı SpaceX mühendislerinin erişimi ise birkaç gün içinde geri geldi.

Anthropic’in kullanım şartları, yazılı izin olmadan servisi rakip model eğitmek için kullanmayı yasaklıyor. Anthropic ve SpaceX habere resmi bir yorum yapmadı.

## Musk ne dedi?

Musk X’te “Onlar bizi kesmedi, ben onları kestim” diye yazdı. Claude çıktılarının kullanıldığını reddetmedi, ama miktarı “mikroskobik” olarak niteledi ve Grok’un yaklaşık 130 trilyon token ile eğitildiğini söyledi. Claude’un payı için bir rakam vermedi. Asıl meselenin veri sahipliği olduğunu savundu: ona göre yapay zeka şirketleri, araçları bir şirketin verisine dokundu diye o veri üzerinde hak kazanmamalı. Tesla’nın geçen hafta Anthropic ile uzun vadeli bir anlaşma imzaladığını da ekledi. Bu anlaşmanın ayrıntıları henüz açıklanmadı.

## Karmaşık bir ilişki

İki şirket aynı yıl içinde hem rakip, hem eleştirmen, hem de iş ortağı oldu. TNW ve Gizmodo’nun aktardığı sırayla:

- **Ocak:** Anthropic, xAI’ın Claude erişimini kesti. Bir SpaceX yöneticisi çalışanlara Anthropic erişiminin bittiğini söyledi.
- **Şubat:** Musk, xAI’ı SpaceX ile birleştirdi.
- **Nisan:** Musk mahkemede xAI’ın Grok’u eğitmek için OpenAI modellerinde “kısmen” damıtma kullandığını söyledi.
- **Mayıs:** Anthropic, Memphis’teki Colossus 1 veri merkezinin işlem gücü için SpaceX’e ayda 1,25 milyar dolar ödemeyi kabul etti; birçok SpaceX mühendisinin Claude erişimi geri geldi.
- **Temmuz:** Musk, Anthropic konusunda “açıkça yanıldığını” yazdı.
- **Ekim:** Musk, SpaceX’in ajanının bazı görevleri Claude’a devredeceğini söyledi. Anthropic’in bunun Claude’un adım adım nasıl düşündüğünü açığa çıkaracağından endişelendiği bildiriliyor. Şikâyet ve erişim kesintisi birkaç hafta içinde geldi.

Bir ayrıntı daha var: New York Times, Grok’u eğitmek için kullanılan makaleler yüzünden SpaceX’in yapay zeka birimine dava açmış durumda. Haberi okurken bunu da akılda tutmak gerekiyor.

## Damıtma aslında nasıl çalışıyor?

Fikir, sohbet botlarından daha eski. Klasik **bilgi damıtmada** küçük bir “öğrenci” model, büyük bir “öğretmen” modelin çıktılarını taklit etmeyi öğreniyor; öğretmenin her olası cevaptan ne kadar emin olduğu da buna dahil. Sonunda öğrenci çok daha ucuza çalışırken öğretmenin becerisinin önemli bir kısmını koruyor.

Kapalı bir API’de öğretmenin iç yapısını hiç görmüyorsun, sadece metnini görüyorsun. Bu yüzden API üzerinden damıtma aslında büyük ölçekli bir **sentetik veri** üretimi: çok sayıda istem gönderiyor, cevapları kaydediyor ve kendi modelini bu çiftlerle ince ayardan geçiriyorsun. En değerli cevaplar, işin nasıl yapıldığını gösterenler. Bir kodlama görevinin adım adım çözümü, öğrenciye çıplak bir sonuçtan çok daha fazlasını öğretiyor; SpaceX projesinin topladığı da tam olarak buydu.

Anthropic bunun bir türüne **aktif çıkarma** diyor: modeli, tüm akıl yürütmesini açıkça yazmaya zorlamak ki daha küçük bir model ondan öğrenebilsin. Şirket ekimde yayınladığı bir raporda damıtma yapanları “ısrarcı ve yaratıcı” diye tanımladı.

## Sektör bu konuda neden kavga ediyor?

Neredeyse her laboratuvar, kendi modellerinin daha küçük ve ucuz sürümlerini yapmak için damıtmayı içeride kullanıyor. Kavga, bunu başkasının modeline yapmak üzerine. Öncü bir modeli eğitmek milyarlarca dolara mal oluyor; damıtma ise bir rakibin bu emeğin bir kısmını API çağrılarının fiyatına almasını sağlıyor.

ABD’li laboratuvarların Çinli rakiplerini büyük ölçekli gizli damıtmayla suçlamasının sebebi bu. Anthropic eylülde 23 milyondan fazla Claude konuşmasını Çinli laboratuvar Moonshot ile ilişkilendirdi. ABD hükümeti nisanda, Amerikan modellerinden yetenek çıkaran koordineli kampanyalara karşı sert önlem sözü veren bir talimat yayınladı; birkaç gün içinde yürürlüğe girecek yeni bir yasa da Amerikan modellerini kopyalayan Çinli şirketleri herkese açık bir listeye koyacak. Sağlayıcılar kendilerini doğrudan da koruyor: API trafiğinde gizli damıtmayı yakalamak için sınıflandırıcılar kullanıyor ve bunu yapan hesapları kapatıyorlar.

Hukuki zemin ise çoğunlukla telif değil, sözleşme. Anthropic’in standart şartları müşterilerin aldıkları çıktıların sahibi olduğunu söylüyor, ama bu çıktıları izinsiz rakip model eğitmek için kullanmayı da yasaklıyor. SpaceX’in kendi kurumsal şartları da Grok çıktılarıyla izinsiz herhangi bir yapay zeka sistemi eğitmeyi yasaklıyor. Yani iki taraf da şu an tartıştıkları aynı kuralı kendileri uyguluyor.

## Geliştirici olarak benim yorumum

TypeScript ve Rust ile açık kaynak araçlar yazarken ben de sık sık LLM API’leri kullanıyorum. Bu haber bana dört şey hatırlatıyor:

1. **Çıktılar senin, ama kullanım alanı sınırlı.** Birçok sağlayıcı çıktının sahipliğini sana veriyor, ama rakip model eğitimini yasaklıyor. Bir veri seti oluşturmadan önce şartları oku ve “rakip” kelimesinin geniş yorumlanabileceğini unutma.
2. **Sağlayıcılar damıtmayı izliyor.** API tarafında sınıflandırıcılarla kaçak damıtmayı yakalamaya çalışıyorlar. Büyük ölçekli otomatik sorgular hesabın kapanmasına yol açabilir. Bir yasağı kişisel hesaplar ya da aracı servislerle aşmak onu serbest hale getirmiyor.
3. **Açık lisanslı modeller daha güvenli bir yol.** Kendi küçük modelini eğiteceksen, Apache-2.0 gibi lisansla gelen açık ağırlıklı modellerden veri üretmek hukuken daha temiz. Yine de her modelin lisansına bak; bazı açık modellerin de çıktıların kullanımıyla ilgili kendi sınırları var.
4. **Verinin nereden geldiğini kaydet.** Herhangi bir modeli ince ayardan geçireceksen, veri setinin her parçasını hangi modelin, hangi sürümün ve hangi şartların ürettiğini sakla. Şimdi yapması ucuz, sonradan yeniden kurması çok zor.

Kısacası damıtma güçlü bir teknik, ama kimin modelinden öğrendiğin artık teknik değil hukuki bir soru.
