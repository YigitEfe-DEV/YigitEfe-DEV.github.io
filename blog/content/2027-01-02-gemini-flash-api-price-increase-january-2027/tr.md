---
title: Gemini Flash API fiyatları 1 Ocak’ta iki katına çıktı: Geliştiriciler için yeni maliyetler ve seçenekler
seo_title: Gemini Flash API fiyatları 1 Ocak’ta iki katına çıktı
description: Gemini 3.8 Flash ve 3.6 Flash API fiyatları 1 Ocak 2027’de iki katına çıktı. Yeni tarifeler, örnek maliyet hesabı ve geliştiriciler için seçenekler.
date: 2027-01-02T03:45:00+03:00
tags: [Gemini API, Gemini 3.8 Flash, API fiyatlandırma, Google AI Studio, LLM maliyeti]
cover_alt: Koyu lacivert zemin üzerinde “Gemini Flash API fiyatları iki katına çıktı” başlığı ve girdi fiyatının 0,75 dolardan 1,50 dolara, çıktı fiyatının 3,75 dolardan 7,50 dolara çıktığını gösteren sütun grafiği.
sources:
  - Google AI Studio, Gemini Developer API pricing | https://aistudio.google.com/docs/pricing
  - Google Blog, Gemini 3.8 Flash and 3.8 Flash Cyber | https://blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/
  - OpenAI, Deprecations | https://developers.openai.com/api/docs/deprecations
  - TS2, Google doubles Gemini 3.8 Flash API prices as introductory rates end | https://ts2.tech/en/google-doubles-gemini-3-8-flash-api-prices-as-introductory-rates-end/
  - Trend & Ticker, Gemini 3.8 Flash price doubles to $1.50 input | https://trendandticker.com/news/technology/2027-01-01/alphabet-googl-gemini-3-8-flash-price-doubles-hydrogen
  - DEV Community, What else changes in January 2027 | https://dev.to/helmhubtools/gemini-38-flash-api-prices-double-on-january-1-2027-what-it-costs-and-what-else-changes-in-27ll
  - DeepLearning.AI The Batch, Carbon, Hydrogen, Neon, oh my | https://www.deeplearning.ai/the-batch/carbon-hydrogen-neon-oh-my/
---
Yeni yılın ilk zammı geliştiricilerin faturasına geldi. Gemini 3.8 Flash API fiyatları 1 Ocak 2027’de iki katına çıktı. Google’ın AI Studio fiyat sayfasına göre ücretli Standart katmanda girdi fiyatı 1 milyon token başına 0,75 dolardan 1,50 dolara, çıktı fiyatı 3,75 dolardan 7,50 dolara yükseldi. Aynı artış Gemini 3.6 Flash için de geçerli. Önbellek (context caching) fiyatları ile toplu işlem (Batch) ve Flex tarifeleri de aynı oranda arttı.

Aslında bu bir sürpriz değil. Google, Gemini 3.8 Flash’ı 2 Eylül 2026’da tanıttığı blog yazısında bu fiyatların tanıtım fiyatı olduğunu ve 31 Aralık 2026’da sona ereceğini açıkça yazmıştı. Ama dört ay boyunca ucuz fiyatla kurulan ürünlerin çoğu bu tarihi takvime not etmedi. TypeScript ve Rust ile açık kaynak araçlar yazan biri olarak bu haberde iki soruya cevap aradım: Fatura gerçekten ne kadar değişiyor ve Flash hâlâ en mantıklı seçim mi? Aşağıda ikisini de anlatıyorum.

## Ne değişti? Yeni fiyatlar bir bakışta

1 milyon token başına fiyatlar, 31 Aralık 2026’ya kadar ve 1 Ocak 2027’den itibaren:

- **Girdi:** 0,75 $ → 1,50 $
- **Çıktı (düşünme tokenları dahil):** 3,75 $ → 7,50 $
- **Önbellekli girdi:** 0,075 $ → 0,15 $
- **Önbellek saklama (saatlik):** 0,50 $ → 1,00 $
- **Batch/Flex girdi:** 0,375 $ → 0,75 $
- **Batch/Flex çıktı:** 1,875 $ → 3,75 $
- **Priority girdi:** 1,35 $ → 2,70 $
- **Priority çıktı:** 6,75 $ → 13,50 $

Bu rakamlar Google’ın Gemini Developer API fiyat sayfasından alındı ve Gemini 3.6 Flash’ın tarifesi birebir aynı.

Google Cloud (Vertex AI) tarafında da tablo benzer. TS2’nin aktardığına göre global olmayan uç noktalarda girdi 0,825 dolardan 1,65 dolara, çıktı 4,125 dolardan 8,25 dolara çıktı ve aynı artış Gemini 3.7 Flash için de listelendi. Trend & Ticker ise ses üreten TTS modellerinde de fiyatların ikiye katlandığını yazıyor: Gemini 3.8 Flash TTS ses çıktısı 9 dolardan 18 dolara, Flash-Lite TTS ise 6 dolardan 12 dolara çıkmış. DEV Community’deki rehber de bu iki TTS modelinin 1 Ocak’ta zamlandığını doğruluyor.

Değişmeyenler de en az değişenler kadar önemli. Ücretsiz katman duruyor: Fiyat sayfasına göre 3.8 Flash ve 3.6 Flash için girdi, çıktı ve önbellek ücretsiz katmanda hâlâ bedava. Tek fark, ücretsiz katmanda gönderdiğiniz içeriğin Google tarafından ürünlerini geliştirmek için kullanılması. Bu yüzden müşteri verisiyle çalışan bir ürünü ücretsiz katmanda tutmak doğru bir kaçış yolu değil. Gemini 3.5 Flash-Lite (0,30 $ girdi, 2,50 $ çıktı) ve 3.1 Flash-Lite (0,25 $ girdi, 1,50 $ çıktı) fiyatları da değişmedi.

## Faturaya etkisi: Basit bir hesap

“İki katı” demek kolay, rakamla görmek daha öğretici. TS2’nin verdiği örneği alalım: Önbelleksiz 20 milyon girdi ve 5 milyon çıktı tokenı.

- **Eski fiyatla:** 20 × 0,75 + 5 × 3,75 = 15 + 18,75 = 33,75 dolar
- **Yeni fiyatla:** 20 × 1,50 + 5 × 7,50 = 30 + 37,50 = 67,50 dolar

Burada gözden kaçan bir ayrıntı var: Google düşünme (reasoning) tokenlarını çıktı fiyatından sayıyor ve çıktı fiyatı girdinin beş katı. Yani modeli yüksek düşünme seviyesinde çalıştıran bir ajan, ekranda kısa bir cevap görseniz bile arkada çok sayıda pahalı token harcıyor olabilir. Google da modelin yüksek çaba (effort) seviyelerinde daha çok token kullanabileceğini söylüyor. Bir kodlama ajanı, uzun görevler ya da çok adımlı araç çağrıları çalıştırıyorsanız, asıl artışı faturanın çıktı satırında hissedeceksiniz.

## Asıl mesele: Flash artık Gemini 4 Hydrogen ile aynı fiyatta

Bence bu haberin en ilginç kısmı zammın kendisi değil, yeni fiyatın nereye denk geldiği. Google’ın fiyat sayfasına göre Gemini 4 Hydrogen da 1 milyon token başına 1,50 dolar girdi ve 7,50 dolar çıktı fiyatında. Yani dün Hydrogen’ın yarı fiyatına olan Flash, bugün onunla aynı fiyatta.

Hydrogen, Google’ın 12 Kasım 2026’da çıkardığı Gemini 4 ailesinin hızlı ve ucuz üyesi. DeepLearning.AI’ın The Batch bültenine göre Carbon’dan uyarlanan bu model kodlama ve ajan görevleri için tasarlandı. 1 milyon tokenlık bir bağlam penceresi ve varsayılan 64.000 tokenlık çıktı sınırı var, metin, görsel, ses ve video girdisi alıyor. Artificial Analysis ölçümlerinde en yüksek ayarında saniyede 173 token hızına ulaştığı ve yüksek düşünme seviyesinde zeka endeksinde 51 puan aldığı aktarılıyor.

Gemini 3.8 Flash da kendi alanında zayıf bir model değil. Google, modelin uzun soluklu yazılım mühendisliği testi DeepSWE v1.1’de birçok büyük modeli geride bıraktığını ve HLE-Verified testinde yüzde 54,9 aldığını söylüyor. Ama aynı parayı ödeyecekseniz, daha yeni nesil bir modeli kendi işinizde denemek için ortada çok iyi bir sebep var.

Bir uyarı da ekleyeyim: Gemini 4 modellerinde de bir değişiklik yolda. Fiyat sayfasına göre 12 Ocak 2027’den itibaren tüm Gemini 4 modellerinde önbelleğe yazma işlemi, kullandığınız katmanın temel girdi fiyatının 1,25 katına fiyatlanacak. Önbelleğe yazmayı önceden kapatmak mümkün. Hydrogen’a geçmeyi düşünüyorsanız bu kalemi de hesaba katmak gerekiyor.

## Ocak ayında takvime yazılacak diğer tarihler

Bu ay değişen tek şey Google’ın fiyatları değil. OpenAI’ın model kapatma (deprecations) sayfasına göre ay boyunca birçok model kapanıyor:

- **6 Ocak:** tts-1, tts-1-hd ve gpt-4o-mini-tts kapanıyor. Yerine gpt-realtime-2.1-mini öneriliyor. Sayfaya göre bu model /v1/audio/speech uç noktasında çalışmıyor, Realtime API gerekiyor.
- **14 Ocak:** gpt-4o, gpt-4o-mini, gpt-4.1 ve gpt-4.1-mini kapanıyor. Yerine gpt-6-luna öneriliyor.
- **20 Ocak:** gpt-realtime, gpt-audio ve bunların mini sürümleri kapanıyor. Yerlerine gpt-realtime-2.1 ve gpt-audio-1.5 öneriliyor.

Yani bu ay birçok ekip aynı anda iki işle uğraşacak: Google faturasındaki artış ve OpenAI’daki model geçişleri. İkisinden çıkan ders aynı: Model adı ve fiyat varsayımı kodun derinlerine gömülmemeli.

## Geliştiriciler şimdi ne yapabilir?

Kendi projelerim için çıkardığım kısa liste şu:

1. **Önce ölçün.** Google AI Studio ya da Cloud faturanızdan son bir ayın girdi ve çıktı token sayılarını çıkarın. Çıktı tokenlarının, özellikle de düşünme tokenlarının payı yüksekse, artış sizi ortalamadan daha çok etkiler.
2. **Acil olmayan işleri Batch’e taşıyın.** Batch ve Flex hâlâ Standart fiyatın yarısı. Gece çalışan bir özetleme, sınıflandırma ya da veri zenginleştirme işini Batch’e aldığınızda, pratikte eski Standart fiyatı ödemeye devam ediyorsunuz.
3. **Basit işleri Flash-Lite’a yönlendirin.** Her isteğin en güçlü modele gitmesi gerekmiyor. 3.5 Flash-Lite, yeni fiyatlarla 3.8 Flash’tan girdide 5, çıktıda 3 kat ucuz. Etiketleme, kısa çeviri ve format dönüştürme gibi işler için iyi bir aday.
4. **Hydrogen’ı kendi test setinizle deneyin.** Aynı fiyata daha yeni bir model var. Kendi gerçek isteklerinizden 50-100 örneklik bir set hazırlayıp iki modeli yan yana çalıştırmak, benchmark tablolarından çok daha güvenilir bir cevap verir.
5. **Düşünme seviyesini bilinçli seçin.** Yüksek seviye her iş için gerekli değil. Google da token yükünü azaltmak için düşük seviyeleri öneriyor; basit cevaplarda düşük seviyeye inmek çıktı faturasını doğrudan düşürür.
6. **Model seçimini yapılandırmaya taşıyın.** TypeScript projelerimde model adlarını koda sabitlemek yerine küçük bir yönlendirici kullanmayı tercih ediyorum:

```ts
// Model adları örnek; gerçek ID'leri fiyat sayfasından kontrol edin
type Task = "classify" | "summarize" | "agent";

const MODELS: Record<Task, string> = {
  classify: process.env.MODEL_CLASSIFY ?? "flash-lite-model-id",
  summarize: process.env.MODEL_SUMMARIZE ?? "flash-model-id",
  agent: process.env.MODEL_AGENT ?? "hydrogen-model-id",
};

export const pickModel = (task: Task): string => MODELS[task];
```

Bu sayede bir fiyat değişikliğinde ya da model kapanışında kodu değil, bir ortam değişkenini değiştiriyorsunuz. Rust tarafında aynı fikri bir enum ve bir yapılandırma dosyasıyla kurmak da mümkün.

7. **Bütçe uyarısı kurun.** Fiyat değişiklikleri çoğu zaman önceden duyuruluyor, ama fark etmek genellikle fatura geldiğinde oluyor. Bulut hesabınızda aylık bir bütçe ve eşik uyarısı tanımlamak birkaç dakikalık iş.

## Bu zam ne anlatıyor?

Bence buradan çıkan daha büyük bir ders var. Yapay zeka API’lerinde “tanıtım fiyatı” artık sık görülen bir yöntem: Yeni model düşük fiyatla çıkıyor, geliştiriciler üzerine ürün kuruyor, sonra fiyat asıl seviyesine dönüyor. Google’ın durumunda bu gizli bir hamle değil, ilk günden duyurulmuş bir plan. Ama ürün planlarken bir modelin bugünkü fiyatını değil, tanıtım dönemi bittikten sonraki fiyatını esas almak gerekiyor.

Türkiye’den ürün geliştiren biri için bir boyut daha var: Fiyatlar dolar cinsinden. Kur etkisiyle birleşince bu artış küçük bir ekibin bütçesinde daha da büyük görünebilir. Bu yüzden model seçimini, önbellek kullanımını ve toplu işleri önceden düşünmek küçük ekipler için gerçek para demek.

## Sonuç

1 Ocak 2027 itibarıyla Gemini 3.8 Flash ve 3.6 Flash, ücretli katmanda iki kat pahalı. Ücretsiz katman, Batch indirimi ve Flash-Lite fiyatları yerinde duruyor. En önemlisi, Flash artık Gemini 4 Hydrogen ile aynı fiyatta. Benim önerim basit: Faturanızı ölçün, acil olmayan işleri Batch’e, basit işleri Flash-Lite’a taşıyın ve aynı fiyata gelen Hydrogen’ı kendi işinizde deneyin. Model adını da koddan çıkarıp yapılandırmaya koyun, böylece bir sonraki fiyat değişikliği bir satırlık iş olur.
