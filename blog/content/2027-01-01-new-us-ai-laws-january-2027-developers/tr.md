---
title: ABD’de yeni yapay zeka yasaları yürürlüğe girdi: 1 Ocak 2027’de geliştiriciler için ne değişti?
seo_title: ABD’de yeni yapay zeka yasaları: 1 Ocak 2027’de ne değişti?
description: 1 Ocak 2027’de New York, Illinois, Colorado ve Kaliforniya’da yeni yapay zeka yasaları başladı. Chatbot, model ve araç geliştiricilere etkisi.
date: 2027-01-01T21:45:00+03:00
tags: [yapay zeka yasaları, RAISE Act, yapay zeka regülasyonu, chatbot, geliştiriciler]
cover_alt: Koyu lacivert zemin üzerinde “ABD’de yeni yapay zeka yasaları başladı” başlığı ve New York, Illinois, Colorado ve Kaliforniya yasalarını gösteren dört kart.
sources:
  - New York State Senate, A9449 (RAISE Act amendment, chapter 96 of 2026) | https://www.nysenate.gov/legislation/bills/2025/A9449
  - LegiScan, Illinois SB 315, Artificial Intelligence Safety Measures Act | https://legiscan.com/IL/bill/SB315/2025
  - Colorado General Assembly, HB26-1263, Conversational Artificial Intelligence Service Operator Requirements | https://leg.colorado.gov/bills/HB26-1263
  - Colorado General Assembly, SB26-189, Automated Decision-Making Technology | https://leg.colorado.gov/bills/SB26-189
  - Newsweek, List of major new AI laws going into effect in 2027 | https://www.newsweek.com/list-of-major-new-ai-laws-going-into-effect-in-2027-12905352
  - Cloud Security Alliance, research note on the RAISE Act’s first day | https://labs.cloudsecurityalliance.org/research/csa-research-note-raise-act-effective-state-ai-laws-jan2027/
  - Skadden, Illinois enacts AI safety law, first state to mandate independent third-party audits | https://www.skadden.com/insights/publications/2026/07/illinois-enacts-ai-safety-law-becoming-first-state
  - Davis Wright Tremaine, Colorado AI Act repeal and new transparency law | https://www.dwt.com/blogs/privacy--security-law-blog/2026/05/colorado-ai-act-repeal-new-transparency-law
  - Morrison Foerster, California revamps AI transparency requirements | https://www.mofo.com/resources/insights/261001-california-revamps-ai-transparency-requirements
  - California Lawyers Association, Summaries of California 2026 privacy, AI and technology bills | https://calawyers.org/privacy-law/summaries-of-california-2026-privacy-ai-and-other-technology-related-bills/
  - AI Product Accelerator, New AI laws start January 1: what small AI builders should check | https://www.aiproductaccelerator.com/blog/new-ai-laws-start-january-1-what-small-ai-builders-should-check
---
Yeni yıl bu sefer sadece takvimi değil, kuralları da değiştirdi. 1 Ocak 2027 itibarıyla ABD’de yeni yapay zeka yasaları yürürlüğe girdi: New York’un RAISE Yasası, Illinois’in Yapay Zeka Güvenlik Önlemleri Yasası, Colorado’nun chatbot ve otomatik karar kuralları ve Kaliforniya’nın içerik kökeni (provenance) yükümlülükleri aynı gün başladı. ABD’de hâlâ federal bir yapay zeka yasası yok, bu yüzden boşluğu eyaletler dolduruyor. Newsweek’in derlediği listeye göre 2027 boyunca dört eyalette dokuz ayrı yapay zeka yasası devreye giriyor.

Ben TypeScript ve Rust ile açık kaynak araçlar yazan biri olarak bu haberi okurken tek bir soruya cevap aradım: Benim gibi bir geliştiriciyi bu yasalar gerçekten ilgilendiriyor mu? Kısa cevap şu: Kendi dev modelinizi eğitmiyorsanız en çok konuşulan kurallar size değmiyor. Ama bir chatbot yayınlıyorsanız, işe alım ya da kredi gibi kararlara dokunan bir araç yapıyorsanız veya görsel üreten bir şey geliştiriyorsanız, tablo değişiyor. Aşağıda hangi yasanın kimi kapsadığını ve pratikte ne yapmanız gerektiğini anlatıyorum.

## New York RAISE Yasası: Dev modeller için 72 saat kuralı

Günün en çok konuşulan yasası New York’un RAISE Act’i. Yasa, Mart 2026’da imzalanan bir değişiklikle Kaliforniya’nın SB 53 yasasına çok yaklaştırıldı ve bu haliyle 1 Ocak 2027’de yürürlüğe girdi. Cloud Security Alliance’ın yürürlük günü yayımladığı araştırma notuna göre yasa iki grubu tanımlıyor:

- **Frontier geliştirici:** 10^26’dan fazla işlemle bir temel model eğitmiş ya da eğitmeye başlamış şirket.
- **Büyük frontier geliştirici:** Bu şirketlerden, bağlı şirketleriyle birlikte bir önceki yıl 500 milyon dolardan fazla gelir elde edenler.

Büyük geliştiricilerin Kasım 2026’da açılan RAISE Portalı üzerinden eyalete kayıt olması gerekiyor. Kritik güvenlik olayları 72 saat içinde, yakın tehlike bildirimleri ise 24 saat içinde raporlanmalı. Her yeni ya da önemli ölçüde değiştirilmiş model yayımlanırken bir şeffaflık raporu yayımlanıyor. Cezalar ilk ihlalde 1 milyon dolara, sonraki ihlallerde 3 milyon dolara kadar çıkıyor ve uygulamayı eyalet başsavcısı yürütüyor. Düzenleyici kurum ise New York Finansal Hizmetler Dairesi bünyesinde kurulan yeni bir ofis.

Yasanın “felaket riski” tanımı da dikkat çekici: Bir modelin tek bir olayda 50’den fazla ölüm veya ağır yaralanmaya ya da 1 milyar dolardan fazla maddi zarara katkıda bulunması. Kapsamdaki senaryolar kimyasal, biyolojik, radyolojik ve nükleer silah yardımı, otonom siber saldırılar ve modelin geliştiricisinin kontrolünden çıkması.

Geliştirici açısından önemli bir ayrıntı var: CSA notuna göre 10^26 işlem hesabına sonradan yapılan ince ayar (fine-tuning) ve pekiştirmeli öğrenme de dahil. Yani çok büyük bir açık modeli alıp üzerine ciddi bir eğitim yapan biri teorik olarak sınıra yaklaşabilir. Ama bir API çağıran ya da küçük bir modeli ince ayarlayan bizim gibi geliştiriciler bu sınırın çok uzağında.

## Illinois: Bağımsız denetim zorunluluğu getiren ilk eyalet

Illinois’in SB 315 yasası da aynı gün yürürlüğe girdi ve New York ile aynı eşikleri kullanıyor. Frontier model geliştirenler ciddi bir güvenlik olayını 72 saat içinde eyalete ve başsavcıya bildirmek zorunda. Açıklama beyanları New York’taki gibi iki yılda bir değil, her yıl yenileniyor.

Illinois’i ayıran asıl nokta denetim. 1 Ocak 2028’den itibaren (ya da bir şirket büyük geliştirici sayıldıktan 90 gün sonra, hangisi daha geçse) en büyük geliştiriciler her yıl bağımsız üçüncü taraf denetçi tutacak ve denetim raporlarının sansürlü bir sürümünü yayımlayacak. Newsweek bunu “en büyük geliştiricilere her yıl bağımsız denetçi tutma zorunluluğu getiren ilk eyalet” diye özetliyor. Yayımlanmış güvenlik çerçeveleri de 2028’de zorunlu hale geliyor.

## Kaliforniya: İçerik kökeni ve chatbot kuralları

Kaliforniya’da frontier modelleri kapsayan SB 53 zaten Ocak 2026’dan beri yürürlükte. Bu yasada kritik olaylar için süre 15 gün, yakın tehlike için 24 saat. 2027’de asıl yenilik başka yerde: Kaliforniya Yapay Zeka Şeffaflık Yasası (SB 942) yeni aşamasına geçti.

1 Ocak 2027’den itibaren aylık 2 milyondan fazla kullanıcısı olan büyük çevrimiçi platformlar, paylaşılan içerikteki köken verisini (provenance) tespit etmek ve kullanıcıya bu verinin olup olmadığını, içeriği hangi sistemin ürettiğini gösteren bir arayüz sunmak zorunda. Üretken yapay zeka barındırma platformları da gerekli bildirimleri eklemeyen bir modeli bile bile sunamıyor. İhlal başına ceza 5.000 dolar ve her gün ayrı bir ihlal sayılıyor. Kaliforniya’da satışa çıkan kamera ve telefonlar için varsayılan filigran kuralı ise 1 Ocak 2028’de başlıyor.

Kaliforniya’nın diğer yeni kuralları daha çok büyük şirketleri ilgilendiriyor:

- **AB 1609:** Yıllık geliri 500 milyon doları aşan şirketler, müşteriyi mesai saatinde 15 dakika içinde bir insana bağlamak ya da bir iş günü içinde geri arama ayarlamak için iyi niyetli çaba göstermeli. Müşteri hizmetleri botları kendini insan gibi tanıtamaz.
- **SB 867:** Yerleşik sohbet botu olan ve 16 yaş altı çocuklar için tasarlanan oyuncakların üretimi ve satışı 2031’e kadar yasak.
- **SB 951:** İşten çıkarmalar yapay zeka veya otomasyon yüzünden yapılıyorsa bildirimde “teknolojik yer değiştirme” etiketi kullanılmalı.

## Colorado: Chatbot yapan herkesi ilgilendiren kurallar

Küçük ekipler için en somut değişiklik bence Colorado’da. HB 26-1263, halka açık sohbet yapay zekası işleten herkesi kapsıyor ve işletmecilere yönelik kuralları 1 Ocak 2027’de başladı. Kurallar şöyle:

- Kullanıcıya yapay zeka ile konuştuğunu tekrar tekrar ve yeri geldikçe söylemek. AI Product Accelerator’a göre bu, her günün ilk sohbetinin başında ve en az üç saatte bir ya da ekranda sürekli duran bir bildirimle yapılıyor; kesin sıklık için yasa metnine bakmak gerekiyor.
- İntihar veya kendine zarar verme konusu açıldığında kullanıcıyı kriz hizmetlerine yönlendiren bir protokol bulundurmak.
- Cevapların lisanslı bir doktor, avukat, psikolog veya diyetisyenden geldiğini ya da onlarla eşdeğer olduğunu ima etmemek.
- 18 yaş altında olduğu bilinen veya tahmin edilen kullanıcılar için ek korumalar eklemek.

AI Product Accelerator’a göre müşteri hizmetleri ve dar konulu araçlar için istisnalar var. Ama bir başkasının sohbet bileşenini sitenize gömmenin sizi “işletmeci” yapıp yapmadığı henüz net değil.

Colorado’nun ikinci yasası SB 26-189, eski Colorado Yapay Zeka Yasası’nın yerini aldı. İşe alım, kredi, konut, sigorta, sağlık ve eğitim gibi alanlarda yapay zekanın etkilediği bir kararla reddedilen kişi, teknolojinin nasıl kullanıldığını öğrenebiliyor, verisindeki hataları düzelttirebiliyor ve insan incelemesi isteyebiliyor. Yasayı eyalet başsavcısı Colorado Tüketici Koruma Yasası kapsamında uyguluyor; Newsweek’e göre ihlal başına ceza 20.000 dolara kadar çıkabiliyor. Bu araçları yapanlar ise 1 Ocak 2027’den itibaren müşterilerine teknik dokümantasyon sağlamakla yükümlü. Davis Wright Tremaine’in notuna göre xAI’ın yasaya karşı açtığı dava sürüyor ve uygulamayı geciktirebilir.

## Federal hükümet ne diyor?

Aralık 2025’te imzalanan bir başkanlık kararnamesiyle ABD Adalet Bakanlığı’nda eyalet yapay zeka yasalarına itiraz etmek için bir görev gücü kuruldu. CSA’nın notuna göre bu görev gücünün bilinen tek adımı Colorado’nun eski yasasına karşı açılan bir davaya müdahil olmak. RAISE Act, SB 53 veya SB 315’e karşı açılmış bir dava yok. Yani en azından şimdilik bu yükümlülükler geçerli.

## Türkiye’den geliştirenler için bu neden önemli?

Bu yasalar sizin nerede oturduğunuza değil, kullanıcılarınızın nerede olduğuna bakıyor. Bir SaaS ürünü ya da açık kaynak bir chatbot yayınlayıp ABD’den kullanıcı alıyorsanız, özellikle Colorado ve Kaliforniya kurallarıyla karşılaşabilirsiniz. Üstelik bu yasalar sektöre bir yön veriyor: Yapay zeka bildirimi, kriz protokolü ve insan incelemesi yakında “iyi uygulama” olmaktan çıkıp beklenen standart olacak.

## Geliştiriciler şimdi ne yapmalı?

Kendi projelerim için çıkardığım kısa kontrol listesi şu. Hukuki tavsiye değil, ama başlangıç için iyi bir çerçeve:

1. **Yapay zekayı ilk mesajda söyleyin.** Chatbot’unuzun ilk cevabına “Ben bir yapay zeka asistanıyım” gibi bir satır eklemek bir dakikalık iş. Colorado bunu açıkça istiyor, Kaliforniya da müşteri hizmetlerinde botun insan gibi davranmasını yasaklıyor.
2. **Kriz yönlendirmesi ekleyin.** Açık uçlu sohbet yapan her araçta, kendine zarar verme konusu açıldığında kullanıcıyı kriz hattına yönlendiren bir akış olmalı. Bunu sistem promptuna bırakmak yerine kodda kontrol edilen bir kural olarak yazmak daha güvenli.
3. **Köken verisini silmeyin.** Görsel, video veya ses üreten ya da işleyen bir araç yapıyorsanız, dosyadaki köken metadata’sını koruyun. Kaliforniya yasası üretici sistemin adını, sürümünü ve zamanını içeren gizli bir bildirim istiyor. Bir yeniden boyutlandırma ya da sıkıştırma adımının bu veriyi sessizce silmesi, ileride ürününüzü kullanan bir platformu sorunlu hale getirebilir.
4. **Karar veren araçlara insan incelemesi koyun.** İşe alım, kredi veya konut gibi bir alanda skor üreten bir araç yapıyorsanız, kararın nedenini kaydedin, bir insanın kararı geçersiz kılabileceği bir yol bırakın ve değişiklik geçmişini tutun.
5. **Kendinizi doğru konumlandırın.** Başkasının modelini API ile kullanmak sizi frontier geliştirici yapmıyor, müşteri yapıyor. Ama büyük bir açık modeli yoğun biçimde yeniden eğitiyorsanız, işlem sayınızı not edin.

## Sonuç

1 Ocak 2027, ABD’de yapay zeka düzenlemesinin kâğıttan gerçeğe geçtiği gün oldu. Dev model şirketleri artık olayları saatlerle ölçülen sürelerde raporlamak zorunda, Illinois ise bağımsız denetimin kapısını açtı. Bizim gibi küçük ekipler için asıl mesaj daha sade: Kullanıcıya yapay zeka olduğunuzu söyleyin, riskli konuşmaları insan yardımına yönlendirin ve önemli kararlarda son sözü bir insana bırakın. Bu alışkanlıkları bugünden koda yazmak, yarın bir yasa değiştiğinde yeniden yazmaktan çok daha ucuz.
