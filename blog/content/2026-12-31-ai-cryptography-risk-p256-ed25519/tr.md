---
title: Yapay zeka şifrelemeyi sarstı: ABD, P-256 ve Ed25519’dan hızla çıkılmasını istiyor
description: Yapay zeka laboratuvarlarının bulgularından sonra ABD ajansları DSA, eski Diffie-Hellman ve P-256/Ed25519 için uyarı verdi. Geliştiriciler ne yapmalı?
date: 2026-12-31T03:42:00+03:00
tags: [yapay zeka, kriptografi, siber güvenlik, post-kuantum, geliştirici]
cover_alt: Çatlak bir asma kilit çizimi ve “P-256 & Ed25519 risk listesinde” yazısı, koyu lacivert arka planda onaltılık kod satırları.
sources:
  - Nextgov/FCW, US officials detail cryptography most at risk from recent AI labs’ discoveries | https://nextgov.com/cybersecurity/2026/12/us-officials-detail-cryptography-most-risk-recent-ai-labs-discoveries/418028
  - SiliconANGLE, US agencies name the cryptographic algorithms most at risk from AI lab discoveries | https://siliconangle.com/2026/12/30/us-agencies-name-the-cryptographic-algorithms-most-at-risk-from-ai-lab-discoveries/
  - The Next Web, NSA names encryption at risk from AI | https://thenextweb.com/news/nsa-encryption-list-ai-p-256-nist-2027
---
Yapay zeka ve şifreleme ilk kez bu kadar somut bir başlıkta buluştu. 30 Aralık’ta NSA, CISA, NIST, ODNI ve ONCD ortak bir açıklama yaptı. Açıklamada, ABD’li öncü yapay zeka laboratuvarlarının matematiksel bulgularından sonra en çok risk altında olan açık anahtarlı şifreleme yöntemleri ilk kez tek tek sayıldı.

## Hangi algoritmalar risk listesinde?

Ajanslar üç grubu “hemen” ele alınacaklar olarak öne çıkardı:

- **DSA:** Elektronik kayıtları imzalamak için kullanılan imza algoritması.
- **Eski Diffie-Hellman grupları:** IPsec VPN’lerde anahtar kurmak için kullanılan, 2017’de kullanımdan kaldırılmış IKE grupları 22, 23 ve 24.
- **Pairing tabanlı kriptografi:** Bazı blokzincir imza şemalarında ve sıfır bilgi ispatı sistemlerinde kullanılıyor.

İkinci sırada ise P-384 ve P-521 dışındaki asal alan eliptik eğrileri var. Örnek olarak P-256 üzerinde ECDH ve ECDSA ile Ed25519 verildi. P-256, HTTPS trafiğinin büyük kısmını koruyor; Ed25519 ise yeni OpenSSH anahtarlarının varsayılanı. RSA, P-384 ve P-521 listede yok.

## Bulgular nereden geldi?

OpenAI ve Anthropic araştırmacıları, henüz yayınlanmamış modelleri test ederken bu matematiğin zayıf noktalarını birbirinden bağımsız olarak buldu ve sorumlu şekilde bildirdi. Bir üst düzey yetkili bunu “görece düşük kaynaklı bir saldırı” olarak tanımladı. Yine de ajanslar, 2 Aralık’taki ilk açıklamadan bu yana risk değerlendirmelerinin değişmediğini ve o zaman da “acil, yaygın bir tehdit” görmediklerini söylüyor. Saldırının ne kadar pratik olduğu ve başka ülkelerin bu bulguları tekrarlayıp tekrarlayamayacağı açıklanmadı.

NIST de aynı gün zaman çizelgesini güncelledi: 31 Aralık 2027’den sonra P-256, Ed25519 ve diğer küçük eğriler yeni kullanım için onaylanmayacak.

## Geliştiriciler için ne anlama geliyor?

TypeScript ve Rust ile açık kaynak araçlar yazan biri olarak bu haberi doğrudan kendi koduma bakarak okuyorum. JWT’lerde ES256 ve EdDSA, WebCrypto’da ECDSA P-256, Rust tarafında Ed25519 imzaları, SSH anahtarlarım... Hepsi bu listenin içinde.

Bence yapılacaklar sırası şöyle:

1. **Envanter çıkar:** Kodda ve bağımlılıklarda hangi algoritmaların kullanıldığını listele. DSA ya da eski DH görürsen hemen değiştir.
2. **Algoritmayı soyutla:** İmza ve anahtar değişimini tek bir modülün arkasına koy, böylece algoritmayı değiştirmek bir yapılandırma işine dönüşsün.
3. **Post-kuantum’a hazırlan:** NIST’in 2024’te onayladığı kuantuma dayanıklı standartları ve hibrit yaklaşımları şimdiden dene.

Panik gerekmiyor, ama “sonra bakarız” demenin de zamanı geçti. Kriptografik çeviklik artık bir lüks değil.
