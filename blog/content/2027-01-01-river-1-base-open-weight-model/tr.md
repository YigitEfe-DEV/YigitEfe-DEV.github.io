---
title: River-1-Base çıktı: 4 kişilik ekip 60 günde 2,66 trilyon parametreli açık ağırlıklı model eğitti
seo_title: River-1-Base: 4 kişi, 60 gün, 2,66T parametreli açık model
description: River-1-Base açık ağırlıklı model: 2,66T parametre, 1M token bağlam, ~7,5M $ eğitim. Benchmarklar, lisans ve donanım ihtiyacı.
date: 2027-01-01T15:42:00+03:00
tags: [River-1-Base, açık ağırlıklı model, River AI, MoE, yapay zeka]
cover_alt: Koyu lacivert kapakta “River-1-Base: 4 kişi, 60 gün, 2,66T parametre” başlığı ve model özellikleri; sağda turkuaz renkte yanan birkaç kare ile bir tokenın uzmanların küçük bir kısmına yönlendirildiğini gösteren uzman karışımı (MoE) şeması.
sources:
  - River AI, River-1-Base | https://river.ai/river-1-base
  - Hugging Face, River-1-Base model card | https://huggingface.co/riverai-org/River-1-Base
  - Implicator.ai, River AI Releases River-1-Base, a 2.66T Open-Weight Model | https://www.implicator.ai/river-ai-river-1-base-open-weight-model-license/
  - Tbreak, River-1-Base: 2.66T Open-Weight AI Model and Local Hardware Needs | https://tbreak.com/river-1-base-open-weight-ai-local-hardware/
---
Yılın son gününde açık kaynak yapay zeka dünyasına büyük bir model düştü: River-1-Base. River AI adlı girişim, 2,66 trilyon parametreli açık ağırlıklı bir temel modeli Hugging Face’te herkesin indirebileceği şekilde yayınladı. Şirkete göre küçük model denemeleri ve eğitim yazılımı dahil bütün projeyi dört kişilik bir ekip yaklaşık 60 günde tamamladı ve eğitimin maliyeti yaklaşık 7,5 milyon dolar. Bu yazıda River-1-Base açık ağırlıklı modelin ne olduğunu, nasıl çalıştığını, benchmark sonuçlarının neyi gösterip neyi göstermediğini, lisansındaki önemli ayrıntıyı ve TypeScript ve Rust ile açık kaynak araçlar yazan bir geliştirici olarak bu haberin benim için ne anlama geldiğini anlatıyorum.

## River-1-Base nedir?

River-1-Base, River AI’ın 31 Aralık 2026’da duyurduğu bir temel model (base model). Temel model, metni devam ettiren ama talimat takibi ya da sohbet için eğitilmemiş ham bir model demek. Yani bugün indirip ChatGPT gibi soru sorabileceğiniz bir asistan değil. Bunun için üstüne ayrıca bir son eğitim (post-training) yapılması gerekiyor.

Şirketin sayfasına göre model özellikle kod, matematik, bilim ve uzun bağlam için geliştirildi. Ağırlıklar Hugging Face’te riverai-org/River-1-Base deposunda, erişim isteği gerektirmeden duruyor. Implicator.ai’ye göre River AI, xAI’ın kurucu ortaklarından Igor Babuschkin’in yönettiği bir girişim. Şirket 2026 Nisan’ında kuruldu, Ağustos’ta aralarında Nvidia’nın da olduğu yatırımcılardan 1,1 milyar dolar topladı ve müşterilerin kendi verisiyle açık modeller eğiten bir hizmet satıyor. Modeli eğiten dört kişinin adı açıklanmadı.

Babuschkin X’te şöyle yazdı: “River AI, sıfırdan yeni bir açık ağırlıklı dil modelini ön eğitmeyi başardı ve bu model test ettiğimiz diğer tüm modelleri geçiyor.” Perplexity’nin CEO’su Aravind Srinivas da X’te bu model üzerinde yakında son eğitime başlayacaklarını ve onu Perplexity Computer’a alacaklarını yazdı, ama bir tarih vermedi.

## Teknik olarak nasıl çalışıyor?

River-1-Base bir uzman karışımı (mixture-of-experts, MoE) modeli. MoE modellerde her katmanda çok sayıda küçük “uzman” ağ bulunuyor ve her token için bunların yalnızca birkaçı çalışıyor. Bu sayede toplam parametre sayısı çok büyük olsa da her adımda yapılan hesaplama çok daha küçük kalıyor.

Şirketin paylaştığı rakamlar şöyle:

- **Parametre:** toplam 2,66 trilyon, token başına aktif 52,8 milyar. River bunu 50,4 kat seyreklik olarak tanımlıyor ve “herkese açık otoregresif temel modeller arasındaki en yüksek seyreklik” diyor.
- **Mimari:** 62 katman, her katmanda 1.536 yönlendirilen uzman ve bunlardan en iyi 16’sının seçilmesi, ayrıca katman başına 2 ortak uzman.
- **Engram bellek:** 1. ve 30. katmanlarda yaklaşık 235 milyar parametrelik “Engram” koşullu bellek.
- **Bağlam:** yerel olarak 1.048.576 token, yani yaklaşık 1 milyon.
- **Veri:** 15,42 trilyon token, yaklaşık 4,88 × 10^24 FLOP hesaplama.
- **Donanım:** 2.304 adet NVIDIA GB300 GPU.
- **Verimlilik:** yüzde 57,3 sürekli MFU (donanımın teorik gücünün ne kadarının gerçekten kullanıldığı) ve yüzde 97,7 ortanca “goodput”.

Bu son iki rakam bence en az parametre sayısı kadar önemli. Büyük eğitim çalışmalarında en büyük sorunlardan biri, pahalı GPU’ların bekleme, hata ya da yeniden başlatma yüzünden boşa dönmesi. River’ın iddiası doğruysa, küçük bir ekip bu kadar büyük bir kümeyi yüksek verimle çalıştırmayı başarmış.

## 7,5 milyon dolar ve 60 gün: Rakamları doğru okumak

Başlıklardaki “dört kişi, 60 gün, 7,5 milyon dolar” üçlüsü çok dikkat çekici, ama rakamı doğru okumak gerekiyor. River’a göre eğitim yaklaşık 1,38 milyon GB300 GPU saati sürdü. 7,5 milyon dolar, bu saatlerin örnek olarak saat başı 5,45 dolardan hesaplanmış hali. Sabit hızdaki maliyeti ise yaklaşık 6 milyon dolar olarak veriliyor.

Implicator.ai’nin altını çizdiği gibi bu rakam maaşları ve daha önceki deneyleri içermiyor. River bunlara bir fiyat biçmiyor. Yani “bu kalitede bir modeli 7,5 milyon dolara herkes eğitebilir” demek doğru olmaz. Doğru okuma şu: son eğitim koşusunun hesaplama maliyeti bu civarda. Yine de bu, büyük modellerin yalnızca dev şirketlerin işi olduğu fikrini sarsan bir rakam.

## Benchmark sonuçları ne gösteriyor?

River, modelini temel model olarak DeepSeek-V4-Pro-Base ile karşılaştırdı. Şirkete göre DeepSeek’in modeli 33 trilyon tokenla eğitildi, River-1-Base ise 15,42 trilyonla. Öne çıkan sonuçlar:

- **SWE-bench Verified Func (232 görev):** River yüzde 59,91, DeepSeek yüzde 44,40.
- **Aider Polyglot:** yüzde 50,22’ye yüzde 48,44.
- **LiveCodeBench:** yüzde 43,17’ye yüzde 39,43.
- MATH (4-shot, 5.000 problem): yüzde 82,18’e yüzde 71,24.
- **GPQA Diamond:** yüzde 57,07’ye yüzde 51,52.
- **MMLU-Pro (5-shot):** yüzde 74,34’e yüzde 71,98.
- **LongBench-v2 (256K):** yüzde 50,50’ye yüzde 47,71.

Kod tarafındaki fark özellikle büyük. Ama burada dürüst olmak gerekiyor. Bu sonuçların tamamı River’ın kendi testleri ve yayın anında bağımsız bir değerlendirme yoktu. Şirketin kendi sayfası da modelin bazı alanlarda geride kaldığını söylüyor: bilgi hatırlamayı ölçen SimpleQA ve TriviaQA’da ve İngilizce dışı geniş web bilgisinde DeepSeek’in gerisinde. 100 dili ölçen Paloma100 testinde de Kimi K3.1’in gerisinde kalıyor. Ayrıca Kimi K3.1 Pro’nun herkese açık bir temel sürümü olmadığı için River onunla son eğitimli bir modeli yaklaşık olarak karşılaştırmış. Hacker News’teki bazı yorumcular da River’ın eğitim verisinde Kimi ve DeepSeek’ten damıtma izleri olup olmadığını sordu. Bu bir iddia değil, bir soru, ama bağımsız testler gelene kadar sonuçları temkinli okumak için iyi bir sebep.

## Lisanstaki önemli ayrıntı

Model “açık ağırlıklı”, ama tamamen kısıtsız bir açık kaynak lisansıyla gelmiyor. River Open Model License ticari kullanıma, araştırmaya, ince ayara, pekiştirmeli öğrenmeye, damıtmaya ve yeniden dağıtıma izin veriyor. Duyuruya göre tek şart, dağıtılan türev modellerin adında “River” kelimesinin bulunması.

Implicator.ai ise lisans dosyasının duyurudan daha geniş olduğunu yazıyor. Habere göre modeli ya da onun çıktılarını bir yapay zeka modeli eğitmek, ince ayar yapmak veya geliştirmek için kullanan herkes, o modelin adının başına “River-1” koymak zorunda, model hiç dağıtılmasa bile. Karşılaştırma için Meta’nın Llama 3.1 lisansında benzer bir madde var ama yalnızca dağıtılan modellerle sınırlı. DeepSeek V4 Pro ise isim şartı olmayan MIT lisansıyla geliyor.

Geliştiriciler için pratik sonuç şu: River-1-Base’in çıktılarıyla sentetik veri üretip kendi modelinizi eğitmeyi düşünüyorsanız, lisans dosyasını duyuruya değil, doğrudan kendisine bakarak okumanızı öneririm.

## Kendi bilgisayarımda çalıştırabilir miyim?

Kısa cevap: hayır. Tbreak’e göre ağırlıklar diskte yaklaşık 5,32 TB yer kaplıyor ve 254 safetensors parçasına bölünmüş durumda. Ağırlıklar BF16 formatında, bazı bileşenler ise daha yüksek hassasiyette. Sunucu notlarına göre sıkıştırılmış ağırlıklar bile yaklaşık 1,71 TiB (yaklaşık 1,88 TB) GPU belleği ve iki arama tablosu için 437,1 GiB (yaklaşık 469 GB) sistem belleği istiyor. Bu, birden fazla sunucudan oluşan bir veri merkezi kurulumu demek. 128 GB’lık bir Mac Studio bile bunun çok gerisinde kalıyor.

Yani çoğumuz için River-1-Base’e erişim, başka şirketlerin onu son eğitimden geçirip bir API olarak sunmasıyla olacak. Perplexity’nin açıklaması tam olarak bu yönü gösteriyor.

## Geliştiriciler için ne anlama geliyor?

Bu haberi okuyunca kendime birkaç not aldım.

1. **Büyük ön eğitim artık küçük ekiplerin de işi olabilir.** Dört kişinin bu ölçekte bir modeli ön eğitmesi, iyi araçlar ve iyi altyapı mühendisliğiyle küçük ekiplerin neler yapabileceğini gösteriyor. Ben de açık kaynak araçlar yazan biri olarak bunu cesaret verici buluyorum. Elbette 1,1 milyar dolarlık yatırım ve 2.304 GB300 herkesin elinde yok, ama darboğazın insan sayısından çok altyapı kalitesi olduğu mesajı önemli.
2. **Temel model, doğrudan ürün değildir.** River-1-Base’i bir kodlama asistanı sanıp indirmek hata olur. Asıl değeri, son eğitim yapacak ekipler için güçlü bir başlangıç noktası olması. Önümüzdeki haftalarda bu modelin üzerine kurulmuş talimat modelleri ve API’ler görürsek şaşırmam.
3. **Benchmark’ları kendi işinizle test edin.** Bir modelin SWE-bench’te yüksek puan alması, sizin TypeScript monoreponuzda ya da Rust projenizde iyi çalışacağı anlamına gelmiyor. Ben yeni bir model geldiğinde kendi depolarımdan birkaç gerçek görevi küçük bir test setine çeviriyorum ve modelleri onunla karşılaştırıyorum. Bir API çıktığında River tabanlı modelleri de bu şekilde denemek en sağlıklısı.
4. **Uzun bağlam ve kod odağı ajanlar için önemli.** Bir milyon tokenlık yerel bağlam ve kod ağırlıklı eğitim, büyük kod tabanlarını bir seferde okuyabilen ajanlar için doğru yön. Bu modelin üzerine kurulacak bir kodlama ajanının nasıl performans göstereceğini merak ediyorum.
5. **Lisansı araç zincirinize göre okuyun.** Bir model çıktısını veri hattınızda kullanıyorsanız, lisansın “çıktılar” ile ilgili maddesi tüm zinciri etkileyebilir. Açık kaynak projelerimde kullandığım modellerin lisanslarını README’de açıkça yazmaya özen gösteriyorum. River gibi isim şartı olan lisanslarda bu daha da önemli.

## Sonuç

River-1-Base, yapay zekada ölçek ve ekip büyüklüğü arasındaki ilişkiye dair ilginç bir soru soruyor: dört kişi, iki ay ve yaklaşık 7,5 milyon dolarlık hesaplama ile bu kadar büyük bir model eğitilebiliyorsa, rekabet nasıl değişir? Şirketin sonuçları özellikle kod ve matematikte güçlü görünüyor, ama hepsi şirketin kendi testleri ve bağımsız değerlendirmeler henüz gelmedi. Lisans da duyuruda söylenenden daha geniş. Bir geliştirici olarak benim önerim şu: heyecanlanın ama bağımsız testleri bekleyin, lisansı kendi gözünüzle okuyun ve bir API çıktığında modeli kendi gerçek görevlerinizle deneyin.
