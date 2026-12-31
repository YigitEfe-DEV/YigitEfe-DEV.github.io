---
title: Yapay zeka şifrelemeyi sarstı: ABD, P-256 ve Ed25519’dan hızla çıkılmasını istiyor
seo_title: Yapay zeka sonrası P-256 ve Ed25519 risk listesinde
description: Yapay zeka laboratuvarlarının bulgularından sonra ABD ajansları DSA, eski Diffie-Hellman ve P-256/Ed25519 için uyarı verdi. Geliştiriciler ne yapmalı?
date: 2026-12-31T03:42:00+03:00
updated: 2026-12-31T16:00:00+03:00
tags: [yapay zeka, kriptografi, siber güvenlik, post-kuantum, geliştirici]
cover_alt: Çatlak bir asma kilit çizimi ve “P-256 & Ed25519 risk listesinde” yazısı, koyu lacivert arka planda onaltılık kod satırları.
sources:
  - Nextgov/FCW, US officials detail cryptography most at risk from recent AI labs’ discoveries | https://nextgov.com/cybersecurity/2026/12/us-officials-detail-cryptography-most-risk-recent-ai-labs-discoveries/418028
  - SiliconANGLE, US agencies name the cryptographic algorithms most at risk from AI lab discoveries | https://siliconangle.com/2026/12/30/us-agencies-name-the-cryptographic-algorithms-most-at-risk-from-ai-lab-discoveries/
  - The Next Web, NSA names encryption at risk from AI | https://thenextweb.com/news/nsa-encryption-list-ai-p-256-nist-2027
---
Yapay zeka ve şifreleme ilk kez bu kadar somut bir başlıkta buluştu. 30 Aralık’ta NSA, CISA, NIST, ODNI ve ONCD ortak bir açıklama yaptı. Açıklamada, ABD’li öncü yapay zeka laboratuvarlarının matematiksel bulgularından sonra en çok risk altında olan açık anahtarlı şifreleme yöntemleri ilk kez tek tek sayıldı.

Bu, 2 Aralık’taki ilk açıklamanın devamı. O açıklama bulgulardan söz etmiş ama hiçbir yöntemin adını vermemişti. Dört hafta boyunca kriptograflar neyin etkilendiğini sadece tahmin edebildi. Şimdi elimizde bir liste, bir öncelik sırası ve NIST’ten gelen bir tarih var.

## Kısa bir hatırlatma: açık anahtarlı şifreleme neden çalışıyor?

Açık anahtarlı şifreleme **tuzak kapılı fonksiyonlara** dayanıyor: bir yönde hesaplaması kolay, gizli bilgi olmadan tersine çevirmesi pratikte imkânsız işlemler. İki büyük asal sayıyı çarpmak kolay, sonucu tekrar çarpanlarına ayırmak zor; RSA buna dayanıyor. Eliptik eğri kriptografisi ise farklı bir zor probleme dayanıyor: eliptik eğri ayrık logaritması. Yani eğri üzerindeki bir nokta olan açık anahtardan, onu üreten gizli sayıyı bulmak.

Yetkililere göre yapay zeka laboratuvarları, bazı algoritmaların açık parçalarından gizli anahtarı çıkarmayı ciddi şekilde hızlandırabilecek matematiksel teknikler gösterdi. Bütün mesele bu. Gizli anahtar bulunabilirse saldırgan, anahtar değişimiyle korunan trafiği okuyabilir ya da dijital imza taklit edebilir; bankacılığın, web’de gezinmenin ve güvenli mesajlaşmanın temeli bu imzalar. Önemli bir not: yetkililer bunun için kuantum bilgisayar gerekmeyebileceğini söylüyor.

## Hangi algoritmalar risk listesinde?

Ajanslar üç grubu “hemen” ele alınacaklar olarak öne çıkardı:

- **DSA:** Elektronik kayıtları imzalamak için kullanılan imza algoritması. NIST 2023’te yeni imzalar için onayını kaldırmıştı, ama yetkililer bazı kritik altyapı işletmecilerinin hâlâ ona güvendiğini düşünüyor.
- **Eski Diffie-Hellman grupları:** IPsec VPN’lerde anahtar kurmak için kullanılan, 2017’de kullanımdan kaldırılmış IKE grupları 22, 23 ve 24.
- **Pairing tabanlı kriptografi:** Eliptik eğri kriptografisinin özel bir türü; Ethereum gibi bazı blokzincirlerin imza şemalarında ve sıfır bilgi ispatı sistemlerinde kullanılıyor.

İkinci sırada ise P-384 ve P-521 dışındaki asal alan eliptik eğrileri var. Örnek olarak P-256 üzerinde ECDH ve ECDSA ile Ed25519 verildi. P-256, HTTPS trafiğinin büyük kısmını koruyor; Ed25519 ise yeni OpenSSH anahtarlarının varsayılanı ve kod imzalamada da yaygın. RSA, P-384 ve P-521 listede yok; üst düzey bir yetkili hükümetin büyük eğrilere güvenmeye devam ettiğini söyledi.

## Bulgular nereden geldi?

OpenAI ve Anthropic araştırmacıları, henüz yayınlanmamış modelleri test ederken bu matematiğin zayıf noktalarını birbirinden bağımsız olarak buldu ve sorumlu şekilde bildirdi. Bir üst düzey yetkili bunu “görece düşük kaynaklı bir saldırı” olarak tanımladı. Yine de ajanslar, 2 Aralık’tan bu yana risk değerlendirmelerinin değişmediğini ve o zaman da “acil, yaygın bir tehdit” görmediklerini söylüyor. Yeni açıklamanın amacı, kaynağı kısıtlı olan savunuculara nereden başlayacaklarını göstermek.

Yetkililerin söylemediği çok şey var. Teknikleri anlatmadılar, saldırının ne kadar pratik olduğunu açıklamadılar ve Çin ya da başka bir rakibin bu bulguları tekrarlayıp tekrarlamadığını söylemediler. New York Times’a göre Anthropic araştırmacıları eliptik eğri kriptografisini kırmanın maliyetini yüz milyonlarca ile milyarlarca dolar arasında tahmin etti; bu bir meraklı için çok pahalı, bir devlet için ise karşılanabilir bir rakam. Kriptograf Filippo Valsorda daha 2 Aralık’ta P-256 ve Curve25519 ailesi dahil 256 bitlik eğrilerin muhtemelen kırıldığını ya da sanıldığından çok daha zayıf olduğunu savunmuştu. O zaman bu bir tahmindi; yeni liste ise ikisinin de adını veriyor.

## Yeni zaman çizelgesi

NIST de aynı gün zaman çizelgesini güncelledi:

- **31 Aralık 2027’den sonra:** P-256, Ed25519 ve diğer küçük eğriler yeni kullanım için onaylanmayacak.
- **2028’den sonra:** NIST, RSA ve büyük eğrilerin kullanılmamasını önerecek.
- **2032’den sonra:** Kuantum bilgisayarın kırabileceği bu türdeki tüm açık anahtarlı yöntemlerin onayı sona erecek.

NIST kuralları ABD devlet kurumlarını bağlıyor; birçok şirket de müşterileri ve denetçileri bunu beklediği için gönüllü olarak uyuyor. AB’nin yol haritası kritik altyapıya 2030 sonuna kadar süre veriyor. Büyük kurumlar bu geçişin ne kadar yavaş olduğunu zaten biliyor: JPMorgan’ın geçişini 1 Temmuz’a kadar bitirmeyi hedeflediği, ama bu tarihe yetişmeyi beklemediği bildiriliyor.

## Bu algoritmalar sıradan bir web projesinde nerede saklanıyor?

“P-256” yazısını görüp bunun başkasının sorunu olduğunu düşünmek kolay. Oysa modern bir uygulamanın dokunduğu hemen her yerde var:

- **HTTPS:** Web’deki TLS sertifikalarının çoğu ECDSA P-256 ya da RSA kullanıyor; anahtar değişiminde de genellikle P-256 ya da X25519 var.
- **Giriş:** Passkey ve WebAuthn varsayılan olarak ES256, yani P-256 üzerinde ECDSA kullanıyor.
- **Token’lar:** ES256 ya da EdDSA, yani Ed25519 ile imzalanmış JWT’ler.
- **Altyapı:** SSH sunucu ve kullanıcı anahtarları, Git commit imzaları, paket ve sürüm imzaları.
- **Kripto cüzdanlar:** Bitcoin ve Ethereum hesap anahtarları, yine 256 bitlik bir asal alan eğrisi olan secp256k1 kullanıyor; Ethereum’un konsensüs katmanı ise pairing tabanlı BLS imzaları kullanıyor.

Açıklama P-256 ve Ed25519’u tam liste olarak değil örnek olarak veriyor. Bu yüzden kullandığın her eğriyi, yayınlandıkça resmi rehberle karşılaştır.

## Geliştiriciler için ne anlama geliyor?

TypeScript ve Rust ile açık kaynak araçlar yazan biri olarak bu haberi doğrudan kendi koduma bakarak okuyorum. JWT’lerde ES256 ve EdDSA, WebCrypto’da ECDSA P-256, Rust tarafında Ed25519 imzaları, SSH anahtarlarım... Hepsi bu listenin içinde.

Bence yapılacaklar sırası şöyle:

1. **Envanter çıkar:** Kodda ve bağımlılıklarda hangi algoritmaların kullanıldığını listele; sertifikalar, token’lar, SSH anahtarları ve CI’daki imza anahtarları da dahil. DSA ya da eski DH görürsen hemen değiştir.
2. **Algoritmayı soyutla:** İmza ve anahtar değişimini tek bir modülün arkasına koy, böylece algoritmayı değiştirmek bir yapılandırma işine dönüşsün. Her anahtarın ve imzanın yanında algoritma adını da sakla.
3. **Onaylı bir ara çözüm kullan:** P-384 hâlâ onaylı ve neredeyse her yerde destekleniyor. WebCrypto’da `namedCurve: "P-384"`, JWT’de ES384, Rust tarafında RustCrypto’nun `p384` paketi var. SSH için 384 bitlik ECDSA ya da büyük bir RSA anahtarı, şimdilik küçük eğrilerden uzak durmanı sağlar.
4. **Post-kuantum’a hazırlan:** NIST 2024’te kuantuma dayanıklı standartları onayladı: anahtar değişimi için ML-KEM, imzalar için ML-DSA ve SLH-DSA. Klasik bir yöntemle ML-KEM’i birleştiren hibrit anahtar değişimi büyük tarayıcılarda ve güncel OpenSSH sürümlerinde zaten var; açabildiğin yerde aç.
5. **Sadece güncelleme, anahtarları da değiştir:** Zayıf bir anahtarla atılmış imzalar taklit edilebilir olarak kalır. Sadece yeni anahtarların varsayılanını değiştirmek yetmez; uzun ömürlü dosyaları yeniden imzalamayı ve uzun ömürlü anahtarları yenilemeyi planla.

CISA ve NIST, post-kuantum geçişiyle ilgili yeni rehberlerin birkaç gün içinde geleceğini söyledi; yani bu listenin ardından somut öneriler bekleniyor.

Panik gerekmiyor, ama “sonra bakarız” demenin de zamanı geçti. Kriptografik çeviklik artık bir lüks değil.
