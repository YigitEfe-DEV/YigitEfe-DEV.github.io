---
title: Grok 5 beta çıktı: 1,8 trilyon parametreli Grok 5, Claude ve GPT’ye ne kadar yaklaştı?
seo_title: Grok 5 beta çıktı: fiyat, testler ve geliştiriciler
description: Grok 5 beta yayında: 1,8T looped transformer, milyon token başına $2/$6 fiyat ve Opus 5.6’ya 5 puan. Geliştiriciler için ne anlama geliyor?
date: 2027-01-01T03:42:00+03:00
tags: [Grok 5, SpaceXSI, yapay zeka modelleri, LLM API, kodlama asistanları]
cover_alt: “Grok 5 beta çıktı” başlıklı koyu lacivert kapak; Artificial Analysis Intelligence Index’te Opus 5.6 (65), Fable 5.2 (62), GPT-6.3 Astra (61), Grok 5 (60), Gemini 4 Neon (59) ve Grok 4.7 (34) skorlarını gösteren çubuk grafik, Grok 5 turuncu ile vurgulanmış.
sources:
  - SpaceXSI, Grok 5 announcement | https://spacexsi.com/news/grok-5
  - SiliconANGLE, SpaceXSI opens Grok 5 beta | https://siliconangle.com/2026/12/31/spacexsi-opens-grok-5-beta-claiming-top-results-on-spacex-and-tesla-engineering-tests
  - Techmeme, Artificial Analysis on Grok 5 | https://www.techmeme.com/261231/p22
---
Yılın son gününde, çoğumuz yeni yıl planı yaparken, SpaceXSI sessiz kalmadı: Grok 5 beta 31 Aralık 2026’da yayınlandı. Şirket onu “kodlama, mühendislik ve bilgi işi için yeni bir öncü model” olarak tanıtıyor. Grok 5, 1,8 trilyon parametreli bir “looped transformer”, API fiyatı milyon token başına 2 dolar girdi ve 6 dolar çıktı, beta süresince de bu fiyat yarı yarıya indirimli. Bağımsız değerlendirme kuruluşu Artificial Analysis’in endeksinde 60 puan alarak dördüncü sıraya yerleşti. Bu yazıda Grok 5’in ne olduğunu, rakamların nereden geldiğini ve TypeScript ve Rust ile açık kaynak araçlar yazan biri olarak benim için ne anlama geldiğini anlatıyorum.

## Grok 5 nedir ve kimler kullanabilir?

Grok 5, Elon Musk’ın yapay zeka şirketi SpaceXSI’ın yeni amiral gemisi modeli. Hatırlatmak gerekirse SpaceX, xAI’ı bu yılın şubat ayında satın aldı ve yapay zeka birimi ekimde SpaceXSI adını aldı. Yani “Grok” markası aynı, ama arkasındaki şirket yapısı artık farklı.

Model şu an beta aşamasında. SpaceXSI’ın duyurusuna göre herkes grok.com üzerinden betaya başvurabiliyor, kurumsal müşteriler ise kendi hesap ekipleriyle görüşüyor. SiliconANGLE’ın aktardığına göre aylık 200 dolarlık Ultra aboneleri modele zaten erişebiliyor. Beta kullanıcıları Grok 5’i SpaceXSI’ın kodlama uygulaması Grok Build içinde ve Grok Bot’ta da kullanabiliyor. Geliştirici tarafında API anahtarları console.x.ai üzerinden alınıyor, belgeler de docs.grok.com’da duruyor.

## Fiyat: Asıl haber burada olabilir

Benchmark tabloları her lansmanın vitrini, ama bir geliştirici olarak ilk baktığım yer fiyat sayfası. Grok 5’in standart API fiyatı şöyle:

- **Girdi:** milyon token başına 2 dolar
- **Çıktı:** milyon token başına 6 dolar
- **Önbelleğe alınmış girdi:** milyon token başına 0,20 dolar
- **Beta indirimi:** beta süresince bu fiyatlar yüzde 50 indirimli, kullanım limitleri de daha yüksek
- **Uzun bağlam (1M token):** beta bittikten sonra standart fiyatın 3 katı

SpaceXSI kendi tablosunda görev başına maliyet karşılaştırması da veriyor. CodeBench 4.1’de bir görevin Grok 5 ile 4,27 dolara, Claude Opus 5.6 ile 15,62 dolara mal olduğunu söylüyor. AA-Briefcase’te ise Grok 5 için 7,93 dolar, GPT-6.3 Astra için 17,58 dolar ve Opus 5.6 için 22,29 dolar gösteriyor. Bu rakamların şirketin kendi ölçümleri olduğunu unutmamak gerek, ama yön net: SpaceXSI, “en zeki” olmaktan çok “bu zekâ seviyesinde en ucuz” olma iddiasıyla geliyor.

Önbellek fiyatının 0,20 dolar olması da gözden kaçmamalı. Ajan tabanlı iş akışlarında aynı sistem talimatı, aynı araç tanımları ve aynı kod bağlamı defalarca modele gönderiliyor. Böyle bir akışta faturanın büyük kısmı önbelleğe alınmış girdiden oluşuyor. Kendi araçlarımda da gördüğüm şey bu: uzun bir kod tabanı üzerinde çalışan bir ajan, yeni token’dan çok tekrar eden bağlam için para ödüyor.

## Benchmark’lar: Güçlü, ama zirvede değil

Grok 5 hakkında en çok konuşulacak iki rakam var. Birincisi bağımsız bir kaynaktan geliyor: Artificial Analysis Intelligence Index’te Grok 5 60 puan aldı. SiliconANGLE’ın aktardığı sıralamada Claude Opus 5.6 65 ile ilk sırada, Fable 5.2 62 ile ikinci, GPT-6.3 Astra 61 ile üçüncü. Grok 5 dördüncü, Gemini 4 Neon ise 59 ile hemen arkasında. Techmeme’nin derlediği yorumlara göre Artificial Analysis, Grok 5’in bir önceki sürüme göre 25 puan yükseldiğini ve özellikle ajan tabanlı bilgi işi, kodlama ve bilimsel akıl yürütmede güçlü olduğunu söylüyor.

Bu sıçrama küçük değil. SpaceXSI’ın kendi tablosunda Grok 4.7’nin endeks puanı 34. SiliconANGLE’a göre Grok 4.7, Opus 5.6’nın yaklaşık 30 puan gerisindeydi. Grok 5 bu farkı 5 puana indirmiş. Ayrıca Grok 5, Artificial Analysis’in uzun süreli ajan görevlerini ölçen AA-Briefcase testinde 1.822 Elo ile ilk sıraya çıkmış ve yüzde 6’lık halüsinasyon oranı, kuruluşun ölçtüğü en düşükler arasında.

İkinci önemli rakam şirketin kendi testlerinden geliyor. SpaceXSI, Tesla mühendislerinin araç ve Optimus robotları için gömülü yazılım yazma işine dayanan TeslaBench’te Grok 5’in yüzde 85,3, Opus 5.6’nın yüzde 82,7 aldığını söylüyor. SpaceX’in güdüm, seyrüsefer ve kontrol (GNC) değerlendirmesinde ise Grok 5 yüzde 94,8 almış, Grok 4.7’nin skoru yüzde 33,1’miş. Bu testler halka açık değil ve bağımsız olarak doğrulanmadı, bu yüzden onları bir iddia olarak okuyorum.

Tablonun geri kalanı da dengeli okunmalı. SpaceXSI’ın kendi paylaştığı sonuçlara göre Opus 5.6, HLE-Diamond akıl yürütme testinde yüzde 75,9’a karşı yüzde 60,2 ile, Terminal-Bench 4.1’de de yüzde 73,7’ye karşı yüzde 67,7 ile önde. CodeBench 4.1’de ise Grok 5 (yüzde 67,5) ile GPT-6.3 Astra (yüzde 67,7) neredeyse başa baş. Yani Grok 5 her alanda zirvede değil, ama artık ilk dört modelin arasında ve çok daha ucuz.

## Nasıl çalışıyor: “Looped transformer” ne demek?

Grok 5’in teknik tarafında en ilginç kelime “looped”. Klasik bir transformer’da veri her katmandan bir kez geçer. SiliconANGLE’ın açıklamasına göre Grok 5 ise aynı katman bloğunu birkaç kez yeniden çalıştırıyor. Böylece parametre sayısını artırmadan işlem derinliği ekleniyor. Bunu bir döngü gibi düşünebilirsiniz: aynı fonksiyonu girdinin üzerinde birkaç tur çalıştırıp her turda temsili biraz daha iyileştirmek.

Bu yaklaşımın sonucu şu: Grok 5, 1,8 trilyon parametreyle kendinden önceki Grok 4.7’den (2,1 trilyon) daha küçük, ama daha iyi skor alıyor. SpaceXSI’ın verdiği diğer rakamlar da şöyle:

- **Eğitim verisi:** 100 trilyon token
- **Donanım:** 220.000 NVIDIA GPU üzerinde 11 günlük eğitim, NVIDIA GB300 NVL72 rafları için tasarlanmış mimari
- **Yazılım:** Şirketin yeni C++ eğitim altyapısını kullanan ilk model
- **Verimlilik:** Eğitim sırasında ortanca raf, 136 kW’lık nominal gücünün yüzde 86’sında çalışmış
- **Çıkarım:** Saf CUDA ve satır içi PTX ile yazılmış kendi motoru, GPU başına Grok 4.7’ye göre 5 kat fazla token sunuyor

GPU başına 5 kat daha fazla token rakamı, fiyatın neden bu kadar düşük olabildiğini de açıklıyor. Daha küçük bir model, daha verimli bir çıkarım motoru ve yüksek donanım kullanımı bir araya gelince milyon token başına maliyet düşüyor. Rust’ta düşük seviyeli performans işleriyle uğraşan biri olarak, bir şirketin çıkarım motorunu doğrudan PTX seviyesinde yazması bana ilginç geliyor: genel amaçlı çerçevelerden vazgeçip donanıma özel kod yazmak, ölçek büyüdükçe karşılığını veriyor.

## Bağlam: Yapay zeka yarışında yılın son hamlesi

Grok 5’i tek başına değerlendirmek eksik olur. Musk, kasım ayında Claude Opus 5.5’i “bir başyapıt” olarak nitelendirmiş ve Grok 5’in iki üç ay içinde onu geçeceğini söylemişti. SiliconANGLE’a göre Grok 5, endekste Opus 5.5’in 5 puan önünde, yani bu sözün bir kısmı tuttu. Ama Anthropic o arada Opus 5.6’yı yayınladı ve zirve yine el değiştirmedi. Musk ise Techmeme’nin aktardığına göre “zirveye giden net bir yol” olduğunu söylüyor.

Bir de ilginç bir ayrıntı var: SiliconANGLE’a göre Anthropic, mayısta imzalanan bir anlaşmayla xAI’dan kalan Memphis’teki Colossus 1 süper bilgisayarının tüm kapasitesini kiralıyor. SpaceXSI ise kendi modellerini daha yeni olan Colossus 2’de eğitiyor. Yani rakip iki şirket, aynı anda hem yarışıyor hem de ticari ortaklık yürütüyor. Yapay zeka altyapısında bu tür karmaşık ilişkiler artık olağan hale geliyor.

## Güvenlik tarafı

SpaceXSI, Grok 5’in biyolojik risk, siber güvenlik, çocuk güvenliği ve kendine zarar verme alanlarında test edildiğini söylüyor. Bazı yüksek riskli alanlar bağımsız dış değerlendiricilerce incelenmiş, siber kullanım için de kötüye kullanıma karşı özel korumalar var. Şirketin tablosuna göre uzun soluklu jailbreak denemelerinde zararlı uyum oranı Grok 4.7’de yüzde 0,65 iken Grok 5’te yüzde 0,00. Ancak daha ayrıntılı bir model kartı henüz yayınlanmadı ve şirket onu sonra paylaşacağını söylüyor. Bir modeli üretime almadan önce model kartını görmek isterim, çünkü sınırlamalar genelde orada yazıyor.

## Geliştiriciler için ne anlama geliyor?

Benim gözümde Grok 5’in asıl etkisi, öncü model pazarında fiyat baskısını artırması. Birkaç somut çıkarım:

1. **Model katmanını soyutlayın.** TypeScript ile yazdığım araçlarda model çağrılarını tek bir arayüzün arkasına koymaya çalışıyorum. Grok 5 gibi yeni bir model çıktığında sadece bir yapılandırma satırını değiştirip kendi test setimde deneyebilmek büyük avantaj. Kodunuzun her yerine tek bir sağlayıcının SDK’sını gömmediyseniz, bu hafta Grok 5’i denemek size birkaç dakika sürer.
2. **Kendi benchmark’ınızı kurun.** Şirketlerin tabloları size yön verir, ama karar vermenize yetmez. Kendi projelerinizden 20-30 gerçek görev seçip her modelde çalıştırın, doğruluğu ve token başına maliyeti ölçün. Grok 5’in CodeBench’teki 4,27 dolarlık maliyet iddiası sizin kod tabanınızda tutuyor mu, bunu ancak böyle görürsünüz.
3. **Beta fiyatına güvenip mimari kurmayın.** Yüzde 50 indirim geçici. Uzun bağlamın beta sonrası 3 kat fiyatla geleceği de şimdiden belli. Bir ürünü beta fiyatına göre tasarlarsanız, indirim bittiğinde maliyetiniz bir anda ikiye, uzun bağlamda daha da fazlasına çıkabilir.
4. **Önbelleği ciddiye alın.** 0,20 dolarlık önbellek fiyatından yararlanmak için istemlerinizi sabit kısım önde, değişken kısım sonda olacak şekilde düzenleyin. Ajan döngülerinde bu tek değişiklik faturayı ciddi biçimde düşürebiliyor.
5. **Tek bir sağlayıcıya bağlanmayın.** Artificial Analysis’in ilk beşindeki modeller arasında artık yalnızca birkaç puan fark var. Bu, en iyi modelin ayda bir değişebileceği anlamına geliyor. Açık kaynak araçlarımda bu yüzden birden fazla sağlayıcıyı desteklemeyi ve yedek modele geçebilmeyi öncelik yapıyorum.

## Sonuç

Grok 5, 2026’yı SpaceXSI için güçlü bir notla kapatıyor: bağımsız endekste ilk dörde giren, selefinden daha küçük ama daha akıllı ve rakiplerinden çok daha ucuz bir model. Zirvede hâlâ Anthropic ve OpenAI var, şirketin en çarpıcı iddiaları da kendi testlerine dayanıyor. Yine de bir geliştirici için mesaj açık: öncü seviyedeki zekâ her ay biraz daha ucuzluyor. Bu hafta kendi küçük test setini Grok 5 ile çalıştırmak, iddiaların senin işinde tutup tutmadığını görmenin en kısa yolu.
