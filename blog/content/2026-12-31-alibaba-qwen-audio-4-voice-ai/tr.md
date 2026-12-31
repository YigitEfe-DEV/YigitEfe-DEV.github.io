---
title: Alibaba Qwen-Audio-4 çıktı: Aynı anda dinleyip konuşan sesli yapay zeka
seo_title: Qwen-Audio-4: Aynı anda dinleyip konuşan sesli yapay zeka
description: Alibaba Qwen-Audio-4’ü duyurdu: full-duplex Live, 153 dilli ASR ve 138 dilli TTS. Fiyatlar, sınırlar ve geliştiriciler için anlamı.
date: 2026-12-31T15:42:00+03:00
tags: [yapay zeka, Qwen-Audio-4, sesli asistan, konuşma tanıma, metinden sese]
cover_alt: Koyu arka planda “Qwen-Audio-4” başlığı, Live, ASR ve TTS yazıları, mavi-mor bir ses dalgası ve iki yönlü oklarla “full-duplex” çizimi.
sources:
  - MarkTechPost, Alibaba Qwen Releases Qwen-Audio-4 Live, ASR and TTS Voice Models | https://www.marktechpost.com/2026/12/31/qwen-audio-4-live-asr-tts/
  - Business Upturn, Alibaba releases Qwen-Audio-4 voice models and runs part of the training on its own chips | https://businessupturn.com/technology/alibaba-releases-qwen-audio-4-voice-models-and-runs-part-of-the-training-on-its-own-chips/
---
Alibaba, 30 Aralık 2026’da **Qwen-Audio-4** ses modeli ailesini yayınladı. Aile üç modelden oluşuyor: gerçek zamanlı sohbet için Qwen-Audio-4-Live, konuşma tanıma için Qwen-Audio-4-ASR ve metinden sese için Qwen-Audio-4-TTS. En dikkat çeken nokta, Live modelinin “full-duplex” olması: yani konuşurken aynı anda seni dinleyebiliyor.

Bu tek kelime, sesli bir uygulamanın nasıl hissettirdiğini tamamen değiştiriyor. O yüzden rakamlara geçmeden önce biraz üzerinde durmaya değer. Yeni aile, Qwen-Audio-3.1-Live’dan sadece bir ay sonra geldi ve Alibaba bu neslin eski modelin küçük bir güncellemesi değil, yeni bir mimari ve yenilenmiş bir eğitim tarifiyle yapıldığını söylüyor.

## Half-duplex ile full-duplex arasındaki fark

Bugüne kadar kullandığın sesli asistanların çoğu **half-duplex** çalışıyor. Telsiz gibi düşün: sen konuşuyorsun, sistem sessizlik bekliyor, sıranın bittiğine karar veriyor ve ancak o zaman cevap veriyor. Araya girersen ya seni duymuyor ya da birden susup baştan başlıyor. Birçok asistanla konuşmanın sesli mesaj bırakmak gibi hissettirmesinin sebebi bu.

Böyle bir sistemi kurmanın klasik yolu bir **zincir**: önce konuşma tanıma modeli sesini metne çeviriyor, sonra bir dil modeli cevap yazıyor, en son metinden sese modeli bu cevabı okuyor. Her adım biraz gecikme ekliyor ve ses metne dönüştüğü anda konuşmandaki ton kayboluyor.

**Full-duplex** bir model ise sesi alıp sesi tek bir akışta, aynı anda geri veriyor. Kendi cümlesinin ortasında “dur, o değil” dediğini duyup tepki verebiliyor, tıpkı telefonda konuşan biri gibi. Düşünmek için durduğunda da yarım saniyelik sessizlikten sonra hemen araya girmek yerine bekleyebiliyor. Bu sıra alma işini doğru yapmak zor; bu yüzden artık kendine ait bir test kategorisi haline geldi.

## Üç modelde neler var?

- **Live:** Alibaba’ya göre ton, bağlam ve duraklamalara bakarak ne zaman susacağına, cevap vereceğine ya da araya gireceğine karar veriyor. Bir görevi sürdürürken sesli komutla görevin bir kısmını eklemeye, değiştirmeye ya da iptal etmeye izin veriyor; Alibaba buna sesli kodlama diyor. Girdi olarak metin ve ses alıyor, en fazla 64K girdi kabul ediyor.
- **ASR:** 153 dili tanıyor, çok kişili toplantılarda konuşanları gerçek zamanlı ayırıyor ve paylaşılan ekrandaki slayt ya da dokümana bakarak teknik terimleri, kısaltmaları ve model numaralarını doğru yazmaya çalışıyor. Alibaba, 16 büyük dilde ortalama hata oranının kendi önceki nesline göre %42,2 düştüğünü söylüyor. Düzenlenmiş transkript özelliği şimdiden Qwen Office ve DingTalk içinde çalışıyor.
- **TTS:** 138 dil ve 24 lehçe destekliyor, ses ve üslup ayrı ayrı kontrol edilebiliyor, ayrıca yedi yeni Çince ve İngilizce aksan eklendi. İki ses klonlama modu var: biri doğal vurgu ve ritim için, diğeri orijinal sese olabildiğince yakın kalmak için ayarlanmış.

## Live konuşurken nasıl düşünüyor?

Bence en ilginç tasarım kararı Live’ın içinde. Model, hızlı bir **ön plan ses modeli** ile daha yavaş bir **arka plan akıl yürütme modelini** birlikte kullanıyor. Ön plandaki model sohbeti sürdürüyor ve basit istekleri kendisi cevaplıyor. Bir istek gerçek bir iş gerektirdiğinde görevi arka plandaki modele veriyor ve cevap hazırlanırken seninle konuşmaya devam ediyor. İsteğini yarı yolda değiştirebilmen, aramayı baştan başlatmana gerek kalmaması bu sayede oluyor.

Geliştiriciler bu devrin nasıl yapılacağını üç moddan biriyle seçiyor:

- `none`: devir yok, ses modeli her şeye kendisi cevap veriyor.
- `responses`: Alibaba, senin ayarladığın bir arka plan modelini çağırıyor; örneğin büyük bir Qwen metin modeli.
- `client`: görevi senin uygulaman alıyor, kendi araçlarınla çalıştırıyor ve sonucu geri gönderiyor.

Benim en işe yarar bulduğum `client` modu. Bu modda ses katmanı ince ve değiştirilebilir bir ön yüz olarak kalıyor; asıl mantık, veriler ve yetkiler senin kodunda duruyor.

## Testler ve onlara ne kadar güvenmeli

Rakamları kimin ölçtüğüne göre ayırmak gerekiyor.

- **Bağımsız ölçüm:** Dinleyicilerin iki sesi kör şekilde karşılaştırıp oy verdiği Artificial Analysis sıralamasında Qwen-Audio-4-TTS, sağlayıcı sesleri kategorisinde 1.370 Elo puanıyla birinci. Önceki sürüm 1.366 puan almıştı; yani eski sürüme karşı fark hata payının içinde. ABD ve İngiltere İngilizcesinde ses klonlamada 1.274 puan aldı; MOSS-TTS-2.0-Pro-Preview 1.245, Eleven v4 ise 1.159 puanda.
- **Alibaba’nın kendi testleri:** Live, altı full-duplex ölçütünün beşinde GPT-Live-1.2 ve SeedDuplex’in önünde. Altıncı ölçütün adı verilmedi ve ölçüt bazında puan yayınlanmadı. DRAMA-Eval’de TTS, Çincede %2,16 karakter hata oranına, İngilizcede %3,69 kelime hata oranına ulaştı.

ASR’deki %42,2’lik iyileşme rakiplere göre değil, Alibaba’nın önceki modeline göre ölçülmüş. Üç model için de parametre sayısı ve gecikme süresi açıklanmadı. Sesli bir üründe en önemli rakam çoğu zaman gecikmedir; o yüzden şirketin kendi sonuçlarını bir hüküm değil, denemek için bir sebep olarak görürüm.

## Fiyat ve erişim

Modeller şimdilik yalnızca QwenCloud API’si üzerinden kullanılabiliyor; indirilebilir ağırlık yok, yani yerelde ya da küçültülmüş sürümle çalıştırma seçeneği de yok. Model kimlikleri `qwen-audio-4-live`, `qwen-audio-4-asr` ve `qwen-audio-4-tts`. MarkTechPost’un Singapur bölgesi için aktardığı uluslararası liste fiyatları şöyle:

- **Live:** Aktifken dakikası 0,039 dolar, beklemede 0,0195 dolar. Arka plandaki akıl yürütme modeli ayrıca ücretlendiriliyor.
- **ASR:** Ses kaydının saati 0,108 dolar.
- **TTS:** Bin karakter başına 0,02 dolar.

Çin’de Live dakikası 0,18 yuandan başlıyor. Dakika başına istek sınırı Live için 60, ASR için 600, TTS için 180. Live’a WebSocket ya da WebRTC ile bağlanılıyor; ASR dosyaları beş dakikayla sınırlı, yani uzun kayıtları parçalara bölmek gerekiyor.

Bekleme modu oturum ücretini yarıya indirdiği için iyi anlamak gerekiyor. Oturum boştayken onu yalnızca konuşma uyandırıyor, uygulamanın ses göndermeyi sürdürmesi gerekiyor ve bekleme ayarları ilk oturum güncellemesinde sabitleniyor. Bir kiosk ya da sürekli açık duran bir asistan yapıyorsan dakikalarının çoğu orada geçecek.

## Gerçek ölçekte maliyet

Liste fiyatlarını somut bir ayla düşünmek daha kolay. Diyelim ki uygulaman ayda 10.000 dakika aktif konuşma yapıyor:

- Qwen-Audio-4-Live: yaklaşık 390 dolar.
- Dakikası 0,05 dolar olan OpenAI GPT-Live-1.2: yaklaşık 500 dolar.
- Dakikası 0,09 dolar olan Google Gemini Live Duplex 1: yaklaşık 900 dolar.

Ses üretiminde bir milyon karakter Qwen-Audio-4-TTS ile yaklaşık 20 dolar, Eleven v4 ile yaklaşık 80 dolar tutuyor. Transkripsiyonda 1.000 saat, Qwen-Audio-4-ASR ile yaklaşık 108 dolar, Scribe v3 ile yaklaşık 200 dolar. Bunlar aynı haberdeki liste fiyatları ve Live’ın arkasındaki akıl yürütme modelini içermiyor; gerçek fark, onu neyle eşleştirdiğine bağlı.

## Modelin arkasındaki çip hikâyesi

Alibaba, eğitim sonrası aşamanın bir kısmının T-Head biriminin ocak ayında tanıttığı eğitim ve çıkarım çipi Zhenwu 810 üzerinde yapıldığını da açıkladı. Ekip, dil ve akustik modelleri bu çipte birlikte eğitti ve kart başına saatte 4,65 milyon token ile 60 saatlik konuşma işlediğini, sürecin de kararlı olduğunu söylüyor.

Bunun önemi bu tek duyurunun ötesinde. Çinli laboratuvarların Nvidia’nın en iyi donanımına erişimi kısıtlı ve yerli bir çipte yapılan her gerçek eğitim, darboğazın yer değiştirdiğinin bir kanıtı. Business Upturn’ün çıkardığı sonuç şu: Zhenwu gerçek eğitim işini kaldırabiliyorsa Çin’deki yapay zekanın asıl sınırı silikondan enerjiye ve veriye kayıyor.

## Geliştirici olarak benim yorumum

TypeScript ve Rust ile açık kaynak araçlar yazan biri olarak bu duyuruda beni üç şey ilgilendiriyor:

1. **Sesli arayüzün maliyeti düşüyor.** Dakikası birkaç sent olan bir full-duplex model, küçük bir projeye bile sesli asistan eklemeyi mümkün kılıyor. Bir yıl önce bu kadar doğal bir sıra alma bir demoydu, fiyat listesi değil.
2. **Türkçe dahil çok dilli destek.** ASR ve TTS’nin geniş dil listesi, Türkçe ürün yapanlar için önemli. Ama Türkçe tam da gerçek aksanlar ve teknik kelimelerle, kendi örneklerimle test etmeden karar vermeyeceğim bir dil.
3. **Kapalı API, bağımlılık riski.** Ağırlıklar açık değil, yani fiyat ya da şart değişirse taşınması zor olabilir. Kodumda ses katmanını bir arayüzün arkasına koyar, mantık bende kalsın diye `client` modunu kullanır ve gerekirse sağlayıcıyı değiştirebilecek kadar kayıt tutarım.

Denemek istersen küçük başla: tek bir kısa konuşma akışı kur, normal bir mobil bağlantıda gecikmesini ölç ve ağ koptuğunda düz metin cevaba düşen bir yedek ekle. Sesli ürünler sıralar arasındaki boşluklarda bozulur; o yüzden sadece her şeyin yolunda gittiği senaryoyu değil, araya girmeleri de test et.

Kısacası sesli yapay zeka artık hem ucuzluyor hem de doğal konuşmaya yaklaşıyor. Asıl soru, bunu hangi sağlayıcıya ne kadar bağlanarak kullanacağın.
