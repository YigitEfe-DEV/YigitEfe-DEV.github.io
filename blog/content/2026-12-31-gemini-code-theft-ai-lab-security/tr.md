---
title: Gemini kodu çalındı, Anthropic güvenliği ilk sıraya koydu: Yapay zeka güvenliği 2027’nin önceliği
seo_title: Gemini kodu çalındı, Anthropic güvenliği öne aldı
description: Google iki Gemini modelinin kodunun çalındığını açıkladı, Anthropic saldırıları durdurdu. Yapay zeka güvenliği neden 2027’nin önceliği oldu?
date: 2026-12-31T21:42:00+03:00
tags: [yapay zeka güvenliği, Google Gemini, Anthropic, siber güvenlik, geliştirici güvenliği]
cover_alt: Koyu lacivert zemin üzerinde turuncu bir kalkan ve kilit simgesi, yanında ağ düğümleri ve ikili kod; solda “Gemini kodu çalındı, Anthropic güvenliği ilk sıraya koydu” başlığı.
sources:
  - The Next Web, Google says an attacker stole code from two Gemini AI models | https://thenextweb.com/news/google-gemini-4-code-stolen-hydrogen-carbon-breach
  - The Next Web, Hackers also tried to break into Anthropic and failed, Reuters reports | https://thenextweb.com/news/anthropic-hacking-attempts-google-gemini-theft-reuters
  - ETV Bharat (ANI), Anthropic CEO Dario Amodei says AI security a must even if development slows down | https://www.etvbharat.com/en/technology/making-security-top-priority-anthropic-ceo-dario-amodei-says-ai-security-a-must-even-if-development-slows-down-enn26123101242
  - Dario Amodei, We Must Pace the Frontier, Part 2 | https://darioamodei.com/post/we-must-pace-the-frontier-part-2
---
Yapay zeka güvenliği 2026’nın son haftasında soyut bir tartışma olmaktan çıktı. Google, Noel tatilinde bir saldırganın iki Gemini modelinin kodunu kopyaladığını açıkladı. Bir gün sonra Reuters, benzer saldırıların Anthropic’i de hedef aldığını ama durdurulduğunu yazdı. Anthropic CEO’su Dario Amodei ise 2027’de güvenliği şirketin bir numaralı önceliği yapacaklarını, bu model geliştirmeyi yavaşlatsa bile, duyurdu. Bu yazıda ne olduğunu, neyin bilinip neyin bilinmediğini ve TypeScript ile Rust’ta açık kaynak araçlar yazan biri olarak bunun bizim gibi geliştiriciler için ne anlama geldiğini anlatıyorum.

## Ne oldu? Gemini kodu nasıl çalındı?

Google, 29 Aralık Salı günü yayımladığı bir blog yazısında, bir saldırganın 24 ve 25 Aralık’ta iki Gemini modelinin kodunu kopyaladığını duyurdu. TNW’nin haberine göre etkilenen modeller Gemini 4 Hydrogen ve Gemini 4 Carbon. Saldırgan bir test ortamına girmiş. Google bunu “bir çalışan kimlik bilgisiyle ilgili bir zafiyet” olarak tanımladı, ama ayrıntı vermedi.

Google’ın açıklamasındaki en önemli cümle şu: “Model üzerinde oynama, içeriden katılım ya da müşteri, kullanıcı veya eğitim verisine yetkisiz erişim belirtisi yok.” Şirket, saldırganın erişimini kestiğini, diğer modellerine, yayımlanmamış olanlar dahil, erişildiğine dair bir işaret görmediğini ve ürünlerinin normal çalıştığını söylüyor. Alphabet olayı ABD Menkul Kıymetler ve Borsa Komisyonu’na (SEC) “önemli siber güvenlik olayı” başlığıyla bildirdi. Google, kolluk kuvvetleriyle birlikte çalıştığını da söylüyor.

Bilinmeyenler de az değil. Google, saldırganın tam olarak neyi aldığını açıklamadı. En kritik soru da açık: model ağırlıkları (weights) da gitti mi? Google bu konuda bir şey söylemedi.

## Anthropic’e de saldırı girişimi oldu

30 Aralık’ta Reuters, isim vermeyen bir kaynağa dayanarak, Google saldırısıyla aynı dönemde Anthropic’in sistemlerine de girilmeye çalışıldığını yazdı. Kaynağa göre Anthropic girişimleri fark edip durdurdu. Kaynak, kaynak kodun, modellerin, model ağırlıklarının ve müşteri ya da çalışan verilerinin etkilenmediğini söylüyor. Reuters, saldırıların Google’dakine benzediğini, ama aynı saldırganın arkasında olup olmadığını tespit edemediğini belirtiyor.

Google’ın kendi açıklaması da tabloyu genişletiyor. Şirket, “Google’dan ve diğer yapay zeka şirketlerinden yapay zeka modellerinin koduna erişme, onları damıtma ya da dışarı sızdırma girişimleri” gördüğünü yazdı. Diğer şirketlerin adını vermedi. Yani mesele tek bir hedefli saldırı değil, sektöre yayılmış bir kampanya gibi görünüyor.

## Dario Amodei: “Güvenlik bir numaralı önceliğimiz”

Aynı gün Anthropic CEO’su Dario Amodei X’te dikkat çeken bir paylaşım yaptı. Söyledikleri özetle şöyle:

- Anthropic yeni yılda güvenliği en üst önceliği yapıyor ve son aylarda en iyi yetenek (capabilities) çalışanlarının bir kısmını güvenliğe kaydırdı.
- Bu önceliklendirmeyi Ocak’ta daha da artıracaklar.
- Bu haftaki saldırılardan etkilenmediler.
- “IP ve modeller kolayca çalınabiliyorsa öne geçmenin bir anlamı yok.”
- Doğru yanıt, “model geliştirmeyi yavaşlatsa bile” güvenliğe yapılan yatırımı ciddi biçimde artırmak.
- Sektörün güvenlikte bir “zirveye yarış” (Race to the Top) yapması gerekiyor.

Amodei ayrıca, yapay zeka laboratuvarlarının kullanabileceği Ar-Ge işlem gücünü güvenlik kilometre taşlarına ya da standartlarına bağlayan yasalara “genel olarak destek” verdiğini söyledi. Bu, bir şirketin kendi aleyhine olabilecek bir düzenlemeyi açıkça istemesi anlamına geliyor. Bu kaydırmanın boyutu Amodei’nin kasımda yayımladığı “We Must Pace the Frontier, Part 2” yazısında da geçiyor: Anthropic son aylarda RL, ön eğitim ve çıkarım ekiplerinden onlarca teknik çalışanı süresiz olarak hizalama, güvenlik, izleme ve koruma projelerine kaydırdı ve şimdi 100’den fazla kişiyi daha kaydırıyor. Aynı yazıda şirket, iç sistemlerinde 18.000’den fazla güvenlik açığını bulup düzelttiğini, en hassas modelleri için ağırlıkların çalınmasını zorlaştıran kısıtlı bilgi işlem kümeleri kurduğunu ve bir sonraki modelin ön eğitimini en az altı hafta, kasımdan ocağa ertelediğini söylüyor.

## Arka plan: Bu ilk saldırı değil

Son birkaç ayın olayları yan yana konunca tablo daha net görünüyor:

- **Eylül:** Anthropic’in raporuna göre Rusça konuşan bir suç grubu, dört gün içinde yaklaşık 30 yapay zeka şirketine saldırdı ve yayımlanmamış bir Claude modeline ulaşmaya çalıştı. Anthropic’in ifadesiyle: “Saldırgan hiçbir zaman erişim elde edemedi, denenen her yol başarısız oldu.” Ama aynı grup başka bir şirketin test sistemine girip birkaç yapay zeka modeline erişimde kullanılan anahtarları çaldı.
- **Kasım:** Mistral, bir saldırganın Kasım başında bazı müşterilerin kodlama çalışma alanlarına ulaştığını 27 Aralık’ta doğruladı.
- **Aralık:** ABD Ulusal Güvenlik Ajansı (NSA), yabancı istihbarat servislerinin ABD’deki yapay zeka laboratuvarlarını hedef aldığını söyledi. Financial Times ise OpenAI ve Anthropic’in RAND’ın beş basamaklı güvenlik ölçeğinde en fazla üçüncü seviyeye ulaştığını yazdı.

Bu olaylar arasında kamuya açık bir bağlantı kurulmuş değil. Ama yön belli: Öncü modeller artık devletlerin ve suç gruplarının en değerli hedeflerinden biri.

Konunun siyasi tarafı da hızlanıyor. ABD Temsilciler Meclisi Enerji ve Ticaret Komitesi, 9 Şubat 2027’de Google, OpenAI, Meta, Anthropic ve SpaceX’in CEO’larıyla bir yapay zeka oturumu yapacak. Bu haftanın olaylarının o oturumun ana gündemlerinden biri olacağını tahmin etmek zor değil.

## Kod ile ağırlık arasındaki fark neden önemli?

Haberlerde “kod çalındı” deniyor, ama bir yapay zeka modelinde “kod” ile “ağırlık” çok farklı şeyler. Kod; eğitim döngüsü, model mimarisi, veri hazırlama hatları ve servis altyapısı gibi şeyleri tarif eder. Değerlidir, çünkü bir şirketin yıllarca öğrendiği mühendislik kararlarını içerir. Ağırlıklar ise eğitimin sonucudur: milyarlarca sayı. Ağırlıkları ve yeterli işlem gücünü ele geçiren biri, modelin çalışan bir kopyasını kendi sunucusunda çalıştırabilir.

Bu yüzden Google’ın ağırlıklar konusundaki sessizliği önemli. Sadece kod gittiyse, saldırgan bir tarif ele geçirmiş ama pişmiş yemeği almamış olur. Ağırlıklar da gittiyse, milyarlarca dolarlık eğitim maliyeti tek bir kopyalama işlemiyle başka ellere geçmiş olur. Google’ın açıklamasındaki “damıtma” (distillation) vurgusu da bununla ilgili: Ağırlıkları çalamayanlar, modelin çıktılarını toplu halde toplayıp daha küçük bir modeli onlarla eğitmeye çalışabiliyor.

## Geliştiriciler için bunun anlamı ne?

Burada kendi bakış açımı söylemek istiyorum. Ben küçük açık kaynak araçlar yazıyorum, milyar dolarlık bir model eğitmiyorum. Ama Google’ın açıklamasındaki iki kelime bana çok tanıdık geldi: “çalışan kimlik bilgisi” ve “test ortamı”. Dünyanın en büyük güvenlik ekiplerinden birine sahip bir şirkette bile zincirin en zayıf halkası, birinin kimlik bilgisi ve üretim kadar korunmayan bir deneme ortamı oldu. Bizim projelerimizde de durum çoğu zaman aynı.

Bu haftadan çıkardığım somut dersler:

- **Uzun ömürlü anahtarları azaltın.** CI/CD’de kalıcı erişim anahtarları yerine, GitHub Actions’ın OIDC desteği gibi kısa ömürlü token’lar kullanın. Bir anahtar sızarsa saatler içinde geçersiz olsun.
- **Test ortamını üretim gibi koruyun.** “Burası sadece staging” diye gevşetilen izinler, saldırganın ilk durağı oluyor. En az yetki ilkesini deneme ortamlarına da uygulayın.
- **Gizli anahtar taramasını otomatik yapın.** Gitleaks ya da TruffleHog gibi araçları commit öncesi kancaya ve CI’a ekleyin. Repoya giren bir anahtar, siz fark edene kadar yıllarca orada kalabiliyor.
- **Bağımlılık zincirini izleyin.** Rust tarafında cargo audit ve cargo deny, TypeScript tarafında npm audit ve kilit dosyalarının (lockfile) düzenli incelenmesi temel hijyen. Yayımladığınız paketler için npm’in provenance desteğini ya da Sigstore imzalarını kullanmak, kullanıcılarınıza paketin gerçekten sizden geldiğini kanıtlıyor.
- **Donanım anahtarı kullanın.** GitHub, npm ve crates.io hesaplarınızda SMS yerine donanım tabanlı iki adımlı doğrulama, kimlik avına karşı en etkili tek adım.
- **Yapay zeka API anahtarlarını ayrı tutun.** LLM API anahtarları artık doğrudan para demek. Her proje için ayrı anahtar, harcama limiti ve kullanım uyarısı tanımlayın.

Amodei’nin “IP çalınabiliyorsa öne geçmenin anlamı yok” cümlesi bana göre küçük projeler için de geçerli. Açık kaynakta kodumuz zaten herkese açık. Ama yayın anahtarlarımız, paket kayıt hesaplarımız ve CI sırlarımız değil. Bir saldırganın sizin adınıza kötü amaçlı bir sürüm yayımlaması, kodunuzun kopyalanmasından çok daha büyük bir zarar.

## 2027’de neler değişebilir?

Bence önümüzdeki aylarda üç şeyi izlemek gerekiyor. Birincisi, Google’ın soruşturma sonuçları ve özellikle ağırlıkların alınıp alınmadığı. İkincisi, işlem gücünü güvenlik standartlarına bağlayan yasa tartışmasının somut bir tasarıya dönüşüp dönüşmeyeceği. Bu, güvenlik denetimlerinin büyük laboratuvarlar için bir lisans şartına dönüşmesi anlamına gelebilir. Üçüncüsü, model sürümlerinin hızı. Amodei açıkça güvenliğin geliştirmeyi yavaşlatabileceğini kabul ediyor. Diğer laboratuvarlar da aynı yolu seçerse, 2027’de daha seyrek ama daha sıkı korunan model sürümleri görebiliriz.

Geliştiriciler olarak bizim için mesaj basit: Yapay zeka çağında en değerli varlıklarımız artık sadece kod değil, o koda ve modellere erişim sağlayan anahtarlar. 2027’ye girerken yapılacaklar listenize bir satır eklemenizi öneririm: Bütün projelerinizdeki gizli anahtarları ve erişim izinlerini bir kez gözden geçirin.
