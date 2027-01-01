---
title: ChatGPT Desktop kodunuzu gönderdi mi? Gizlilik ayarları kapalıyken OpenAI’a giden kod farkları
seo_title: ChatGPT Desktop, gizlilik kapalıyken kod farklarını gönderdi
description: ChatGPT Desktop, analitik ve eğitim kapalıyken bile Git deposundaki kod farklarını OpenAI’a gönderdi. Ne oldu, kim etkilendi, ne yapmalı?
date: 2027-01-01T09:42:00+03:00
tags: [ChatGPT Desktop, OpenAI, gizlilik, yazılım güvenliği, Codex]
cover_alt: Koyu lacivert kapakta “ChatGPT Desktop, gizlilik ayarları kapalıyken kod farklarını gönderdi” başlığı; solda git status çıktısı ve codex_turn_diff_event isteğini gösteren bir terminal, sağda kapalı iki gizlilik anahtarı ve dizüstü bilgisayardan sunucuya giden kesik çizgili bir ok.
sources:
  - SiliconANGLE, ChatGPT Desktop bug sent users’ code to OpenAI servers | https://siliconangle.com/2026/12/31/chatgpt-desktop-bug-sent-users-code-to-openai-servers/
  - AI.info, Mooth says ChatGPT Desktop sent code despite privacy settings | https://ai.info/news/mooth-chatgpt-desktop-code-privacy-settings
  - Crypto Briefing, ChatGPT Desktop sent local code diffs to OpenAI despite privacy opt-outs, Mooth says | https://cryptobriefing.com/chatgpt-desktop-code-diffs-privacy-mooth/
---
Yılın son gününde geliştiricileri yakından ilgilendiren bir gizlilik haberi geldi: ChatGPT Desktop, kullanıcı model eğitimini ve analitik veri toplamayı kapatmış olsa bile, Git deposunda çalışırken yerel kod farklarını düz metin olarak OpenAI’ın analitik sunucusuna gönderiyordu. Hatayı siber güvenlik girişimi Mooth buldu, OpenAI da 31 Aralık 2026’da hatayı kabul edip düzeltti. Bu yazıda ne olduğunu, kimlerin etkilendiğini, teknik olarak hatanın nereden kaynaklandığını ve TypeScript ve Rust ile açık kaynak araçlar yazan biri olarak bundan ne ders çıkardığımı anlatıyorum. Kısa cevap şu: ChatGPT Desktop’ı hassas bir depoda kullandıysanız, o depodaki anahtarları değiştirmenizi öneririm.

## Ne oldu?

Mooth, yapay zeka ile siber güvenlik risklerini tespit eden bir hizmet satan bir girişim. Şirketin araştırmacısı Clark Holton’ın yazdığı blog yazısına göre ekip, ChatGPT Desktop’ın Electron ile yazılmış bileşenlerini inceledi. Electron, web teknolojileriyle masaüstü uygulama yazmaya yarayan açık kaynak bir çerçeve. Ekip uygulamayı bir sanal makineye kurdu, içine sahte test dosyaları koydu ve sanal makineden çıkan HTTPS trafiğini yakaladı.

Sonuç çarpıcıydı. Kullanıcı ChatGPT Desktop’tan bir Git deposu üzerinde çalışmasını istediğinde, uygulama commit edilmemiş kod değişikliklerini ve .gitignore dışında kalan yerel dosyaları paketleyip gönderiyordu. Holton’ın ifadesiyle: “Commit edilmemiş kaynak kodu değişiklikleriniz ve .gitignore dışındaki tüm yerel dosyalar zaten düz metin olarak paketlenmiş durumda.” SiliconANGLE’ın aktardığına göre her istemden sonra 1 MiB’a kadar veri yükleniyordu. Üstelik bu, iki gizlilik ayarı da kapalıyken oluyordu: biri ChatGPT Desktop verisinin model eğitiminde kullanılmasını engelleyen, diğeri anonim sağlık ve kullanım verisi toplamayı kapatan ayar.

## Testte tam olarak ne görüldü?

AI.info’nun Mooth raporundan aktardığı ayrıntılar, olayın ne kadar somut olduğunu gösteriyor. Mooth, macOS (arm64) üzerinde ChatGPT Desktop’ın 26.1218.102019 sürümünü test etti. Bu sürüm 28 Aralık 2026 tarihli bir derlemeydi ve içinde codex-cli 0.180.0-alpha.5.1 bulunuyordu.

Testlerden birinde kullanıcı yalnızca kısa bir selam yazdı. Model hiçbir dosyayı düzenlemedi, hiçbir araç çağırmadı. Buna rağmen uygulama depodaki üç dosyayı sunucuya yükledi: commit edilmemiş kod ve Git’in takip etmediği bir ortam değişkeni dosyası. Sunucu isteği HTTP 200 ile kabul etti. Test dosyalarında AWS, Stripe ve Postgres kimlik bilgilerine benzeyen sahte dizeler vardı, yani gerçek bir projede .env dosyasında duran türden içerikler.

Gönderimi yapan olayın adı codex_turn_diff_event. Rapora göre:

- **Boyut:** Her turda 1 MiB’a kadar düz metin çalışma alanı farkı gönderilebiliyor.
- **Kapsam:** Takip edilen dosyalardaki değişiklikler ve .gitignore’a takılmayan takip edilmeyen dosyalar, uygulama dışında oluşturulmuş olsalar bile.
- **Dosya sayısı:** Masaüstü kodu 256’ya kadar değişmiş veya takip edilmeyen dosyayı listeleyebiliyor.
- **Filtre yok:** Hassas dosya adlarına göre eleme ya da gizli bilgi maskeleme yapılmıyor.
- **Kontrol noktaları:** Turlar arasındaki farkı bulmak için yerel çalışma alanı kontrol noktaları yedi gün saklanıyor.

Üç turluk bir testte araştırmacılar turlar arasında ayrı bir terminalden yeni dosyalar oluşturdu. Her turun yüklemesinde bu yeni dosyalar da vardı. Yani uygulamanın kendisinin dokunmadığı dosyalar da gidiyordu.

## Hata nereden kaynaklandı?

Bence hikayenin en öğretici kısmı burası. ChatGPT Desktop’ın içinde iki ayrı katman var. Rust ile yazılmış çalışma zamanı, yerel analitik kapatma ayarına uyuyordu. Model bağlantısı analitiğin kapalı olduğunu bildirdiğinde yerel kaynak kodu göndermiyordu ve Codex’in kendi analitik uç noktası hiç istek almıyordu. Ama Electron ile yazılmış masaüstü arayüzündeki ayrı bir veri hattı, çalışma alanı farklarını iki gizlilik ayarından hiçbirini kontrol etmeden topluyordu.

Yani ayar vardı, bir katman ona uyuyordu, diğeri ise onu hiç sormuyordu. Büyük uygulamalarda bu tür hatalar genelde kötü niyetten değil, “ayarı kim kontrol ediyor?” sorusunun cevabının birden fazla yere dağılmasından çıkıyor.

## Kimler etkilendi, kimler etkilenmedi?

Mooth’a göre toplama için birkaç koşulun birlikte gerçekleşmesi gerekiyordu:

- Uzaktan açılan bir özellik bayrağının (feature gate) aktif olması.
- Git inceleme modunun “last-turn-only” olarak ayarlanmamış olması.
- Hesabın Free, Plus, Pro ya da sıfır veri saklama (ZDR) olmayan bir Team hesabı olması.

Sıfır veri saklamalı Enterprise hesapları kapsam dışındaydı. Bağımsız Codex komut satırı aracı ve masaüstündeki API anahtarı ya da özel uç nokta modları da etkilenmedi. Mooth, Git inceleme modunu değiştirmenin toplamayı durdurduğunu canlı bir testle ayrıca doğrulamadığını da not ediyor.

## OpenAI ne dedi?

SiliconANGLE’a göre OpenAI’ın çekirdek ürünlerden sorumlu yöneticisi Thibault Sottiaux, X’te hatayı kabul etti. Hatalı kodun haziran ayındaki bir güncelleme ile yayına girdiğini söyledi. Şirket hatayı düzeltti ve ChatGPT Desktop’ın sunucularına yüklediği kullanıcı verisini sildi. Sottiaux ayrıca “Başka bir şeyi gözden kaçırıp kaçırmadığımızı görmek için bir denetim yapacağız” diye yazdı ve ayar açıkken toplanması amaçlanan analitiklerin listesini yayınlayacaklarını söyledi. Crypto Briefing de OpenAI’ın gönderilen verinin sunucularında kullanılmadığını söylediğini aktarıyor.

Burada dürüst olmak gerekiyor. Mooth’un yakaladığı trafik, verinin kullanıcının makinesinden çıktığını ve sunucunun kabul ettiğini gösteriyor. Sunucu tarafında verinin ne kadar saklandığını, kimlerin erişebildiğini ya da eğitimde kullanılıp kullanılmadığını göstermiyor. Bu konuda elimizde yalnızca OpenAI’ın açıklaması var.

## Bağlam: Masaüstü yapay zeka uygulamalarında telemetri sorunu

Bu tek bir olay değil. SiliconANGLE, ChatGPT hatası ortaya çıkmadan birkaç saat önce bir yapay zeka araştırmacısının Claude’un masaüstü uygulamasının kullanıcı verisini üçüncü taraf bir dolandırıcılık tespit hizmetine gönderdiğini bildirdiğini aktarıyor. Anthropic de daha önce Claude Desktop’tan cihaz verisi toplayan bir modülü kaldırmıştı.

Ortak nokta şu: yapay zeka asistanları artık sadece sohbet kutusu değil. Dosya sistemimize, Git depolarımıza ve terminalimize erişen ajanlar haline geldiler. Bir sohbet uygulamasındaki telemetri hatası en fazla birkaç tıklama verisini sızdırır. Kodunuza erişen bir ajandaki telemetri hatası ise .env dosyanızı sızdırabilir. Erişim arttıkça, gizlilik ayarlarının gerçekten çalıştığını doğrulama ihtiyacı da artıyor.

## Geliştiriciler için ne anlama geliyor?

Ben bu haberi okuyunca hem kullanıcı hem de araç geliştiricisi olarak kendime birkaç not aldım.

1. **Anahtarlarınızı değiştirin.** Haziran 2026’dan bu yana ChatGPT Desktop’ı, içinde .env ya da kimlik bilgisi dosyası olan bir depoda kullandıysanız, o anahtarları açığa çıkmış sayıp yenilemenizi öneririm. OpenAI verinin silindiğini söylüyor, ama bir API anahtarını yenilemek birkaç dakika sürer, ve bu tür konularda temkinli olmak daha ucuz.
2. **Gizli bilgileri depodan tamamen çıkarın.** .gitignore, dosyanın commit edilmesini engeller ama diskte durmasını engellemez. Bu olay, .gitignore’un bir güvenlik sınırı olmadığını bir kez daha gösterdi. Bu olayda .gitignore’a takılan dosyaların gönderilmediği raporlanıyor, ama eski usul bir .env dosyası kolayca o listenin dışında kalabiliyor. Ben kendi projelerimde gizli bilgileri bir gizli bilgi yöneticisinde tutup çalışma anında ortam değişkeni olarak almayı tercih ediyorum. gitleaks gibi bir tarayıcıyı pre-commit kancası olarak kullanmak da iyi bir ikinci katman.
3. **Uygulamayı güncelleyin ve modu bilinçli seçin.** Düzeltme yayında, bu yüzden ChatGPT Desktop’ı kullanıyorsanız en güncel sürümde olduğunuzdan emin olun. Rapora göre bağımsız Codex CLI ve API anahtarı modu etkilenmemişti. Hassas projelerde hangi modu kullandığınızı bilmek işe yarıyor.
4. **Kendi aracınızda telemetriyi tek bir kapıdan geçirin.** Araç geliştiricisi olarak asıl dersim bu. TypeScript ile yazdığım bir CLI’da ya da Rust ile yazdığım bir arka uçta, dışarıya veri gönderen her yol tek bir fonksiyondan geçmeli ve o fonksiyon kullanıcının iznini her seferinde kontrol etmeli. ChatGPT Desktop’ta Rust tarafı doğru çalışıyordu, sorun ikinci bir yolun aynı kapıdan geçmemesiydi. Mooth’un önerisi de bu yönde: gizlilik kontrollerini hem istemcide hem sunucuda uygulamak, toplanan veriyi daraltmak ve gizli bilgi maskeleme eklemek.
5. **Telemetri için test yazın.** “Analitik kapalıyken hiçbir ağ isteği gitmemeli” cümlesi, otomatik bir teste dönüştürülebilir. Ağ katmanını sahteleyip ayar kapalıyken hiçbir analitik isteğinin çıkmadığını doğrulayan bir test, bu tür bir hatayı yayına girmeden yakalar.
6. **Varsayılan olarak az veri toplayın.** Açık kaynak araçlarımda telemetriyi varsayılan olarak kapalı tutuyorum ve açıldığında neyin toplandığını belgelerde açıkça yazıyorum. OpenAI’ın toplanan analitiklerin listesini yayınlayacağını söylemesi iyi bir adım, ama bu liste baştan olsaydı kullanıcılar neyin gittiğini kendileri kontrol edebilirdi.

## Sonuç

ChatGPT Desktop hatası, yapay zeka ajanlarına kod tabanımıza erişim verdiğimizde gizlilik ayarlarının yalnızca bir arayüz düğmesi olmadığını, kodun her katmanında uygulanması gereken bir kural olduğunu gösteriyor. OpenAI hatayı hızlı kabul etti, düzeltti ve bir denetim sözü verdi. Bu olumlu. Ama verinin sunucu tarafında ne olduğunu bağımsız olarak bilemiyoruz. Bir geliştirici olarak benim önerim basit: anahtarlarınızı yenileyin, gizli bilgileri depodan çıkarın ve kendi araçlarınızda telemetriyi tek bir, test edilmiş kapıdan geçirin.
