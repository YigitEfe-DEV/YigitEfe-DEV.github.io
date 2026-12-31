---
title: SpaceX Grok’u Claude ile mi eğitti? Yapay zekada model damıtma tartışması
description: NYT’ye göre SpaceX mühendisleri Grok’u Claude çıktılarıyla eğitti. Model damıtma nedir, Musk ne dedi, geliştiriciler için ne anlama geliyor?
date: 2026-12-31T09:42:00+03:00
tags: [yapay zeka, model damıtma, Grok, Claude, API kullanım şartları]
cover_alt: İki model kutusu arasında “distillation” yazan bir ok ve yanında kullanım şartları uyarı işareti; başlık: AI Distillation.
sources:
  - The Next Web, Musk disputes report on SpaceX’s use of Claude to train Grok | https://thenextweb.com/news/spacex-grok-training-claude-anthropic-distillation
  - Gizmodo, Elon Musk’s SpaceX Secretly Used Claude to Train Grok: Report | https://gizmodo.com/elon-musks-spacex-secretly-used-claude-to-train-grok-report-2000859014
---
SpaceX’in Grok’u Claude ile eğittiği iddiası 30 Aralık’ta yapay zeka dünyasının en çok konuşulan konusu oldu. New York Times’ın haberine göre SpaceX mühendisleri, bir yıldan uzun süre Anthropic’in Claude modellerinin çıktılarını Grok’u geliştirmek için kullandı. Bu tekniğin adı **model damıtma** (distillation): güçlü bir modelin cevaplarını toplayıp başka bir modeli onlarla eğitmek.

## Haberde ne var?

Times, bir düzineden fazla mevcut ve eski SpaceX çalışanıyla konuştuğunu yazıyor. Habere göre:

- Bir proje, Claude’un kodlama görevlerini adım adım çözdüğü bir milyon örnek toplamayı hedefledi ve yaklaşık 100.000 örnekte durduruldu.
- Şirket erişimi kesildiğinde bazı mühendisler kişisel hesaplar, ardından başka şirketlerin modellerini sunan üçüncü taraf servisler kullandı.
- Anthropic geçen ay şikâyet etti, SpaceX de bu projeleri kapattı.

Anthropic’in kullanım şartları, yazılı izin olmadan servisi rakip model eğitmek için kullanmayı yasaklıyor. Anthropic ve SpaceX habere resmi bir yorum yapmadı.

## Musk ne dedi?

Musk X’te “Onlar bizi kesmedi, ben onları kestim” diye yazdı. Claude çıktılarının kullanıldığını reddetmedi, ama miktarı “mikroskobik” olarak niteledi ve Grok’un yaklaşık 130 trilyon token ile eğitildiğini söyledi. Asıl meselenin veri sahipliği olduğunu savundu ve Tesla’nın geçen hafta Anthropic ile uzun vadeli bir anlaşma imzaladığını ekledi. Bu anlaşmanın ayrıntıları henüz açıklanmadı.

## Geliştirici olarak benim yorumum

TypeScript ve Rust ile açık kaynak araçlar yazarken ben de sık sık LLM API’leri kullanıyorum. Bu haber bana üç şey hatırlatıyor:

1. **Çıktılar senin, ama kullanım alanı sınırlı.** Birçok sağlayıcı çıktının sahipliğini sana veriyor, ama rakip model eğitimini yasaklıyor. Bir veri seti oluşturmadan önce şartları okumak gerekiyor.
2. **Sağlayıcılar damıtmayı izliyor.** API tarafında sınıflandırıcılarla kaçak damıtmayı yakalamaya çalışıyorlar. Büyük ölçekli otomatik sorgular hesabın kapanmasına yol açabilir.
3. **Açık lisanslı modeller daha güvenli bir yol.** Kendi küçük modelini eğiteceksen, Apache-2.0 gibi lisansla gelen açık ağırlıklı modellerden veri üretmek hukuken daha temiz.

Kısacası damıtma güçlü bir teknik, ama kimin modelinden öğrendiğin artık teknik değil hukuki bir soru.
