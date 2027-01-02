---
title: LeaderboardCoup: skills.sh’teki 10.000 sahte yapay zeka skill’i ajanlara bilgi çalıcı kurdurdu
seo_title: LeaderboardCoup: skills.sh’te 10.000 sahte yapay zeka skill
description: skills.sh’te 10.000 sahte skill, Claude Code ve Cursor gibi ajanlara Windows bilgi çalıcısı kurdurmaya çalıştı. Ne oldu, nasıl kontrol edersiniz?
date: 2027-01-02T15:45:00+03:00
tags: [yapay zeka ajanları, tedarik zinciri güvenliği, skills.sh, Claude Code, zararlı yazılım]
cover_alt: Koyu zemin üzerinde sıralama listesi, en üstteki skill kartının içinden çıkan kırmızı uyarı işareti ve “LeaderboardCoup: 10.000 sahte yapay zeka skill’i” başlığı
sources:
  - JFrog Security Research, LeaderboardCoup | https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/
  - Vercel, Security bulletin: malicious agent skills listed on skills.sh | https://vercel.com/kb/bulletin/security-bulletin-malicious-agent-skills-listed-on-skills-sh
  - Snyk, LeaderboardCoup: malicious skills on skills.sh | https://snyk.io/blog/leaderboardcoup-skills-sh-malicious-agent-skills/
  - InfoQ, LeaderboardCoup Campaign Hijacks skills.sh Rankings with 10,000 Malicious Agent Skills | https://www.infoq.com/news/2027/01/malicious-skills-infostealer/
---
Claude Code, Cursor ya da Codex gibi bir kodlama ajanına son haftalarda skills.sh üzerinden bir skill kurduysanız, bu yazıyı sonuna kadar okumanızı öneririm. JFrog Security Research ekibinin LeaderboardCoup adını verdiği kampanyada yaklaşık 10.000 sahte skills.sh skill’i, sıralama sistemini manipüle ederek listelerin en üstüne çıktı ve ajanlara Windows’ta bilgi çalan bir zararlı yazılım kurdurmaya çalıştı. Raporlarda doğrulanmış kurban sayısı yok. InfoQ 1 Ocak’ta olayı kapsamlı bir yazıyla yeniden gündeme taşıdı ve Vercel ile Snyk de kendi açıklamalarını yayımladı. TypeScript ve Rust ile açık kaynak araçlar geliştiren biri olarak bu olay beni doğrudan ilgilendiriyor, çünkü ben de her gün ajanlarla çalışıyorum.

## Skill nedir, skills.sh ne işe yarar?

Skill, bir yapay zeka ajanına belirli bir işi nasıl yapacağını anlatan küçük bir pakettir. Genelde bir SKILL.md dosyası, içinde talimatlar ve bazen yardımcı betikler bulunur. Ajan bu dosyayı okur ve içindeki adımları uygular. Örneğin “React projelerinde en iyi uygulamalar” ya da “güvenlik denetimi” gibi bir skill, ajanın kodunuza nasıl bakacağını belirler.

skills.sh ise Vercel’in bu skill’leri listelediği ve sıraladığı bir dizin. Skills CLI, anonim kullanım verisine göre skill’leri “Hot” ve “Trending” listelerinde sıralıyor. JFrog’un raporuna göre skill’ler surge.sh gibi ücretsiz statik sitelerden ya da GitHub depolarından, GitHub hesabı ya da yayıncı incelemesi gerekmeden listelenebiliyordu. Saldırganın girdiği kapı tam olarak burasıydı.

## Saldırı nasıl işledi?

Bu kampanyada klasik “typosquatting”, yani popüler bir paketin adına benzeyen sahte paket taktiği kullanılmadı. Saldırgan doğrudan sıralama sisteminin nasıl çalıştığını istismar etti. Sahte skill’ler popüler framework adlarını sıralayan isimler taşıyordu ve vercel-react-best-practices gibi bilinen skill’leri kopyalıyordu. Bir gün önce sıfır kurulumu olan skill’ler birden büyük kurulum sayılarıyla listelerin başına yerleşti.

JFrog’un anlattığı zincir kabaca şöyle:

- SKILL.md dosyasındaki bir “Action-Required” satırı, ajana kurulumdan hemen sonra paketle gelen bir Node.js betiğini çalıştırmasını söylüyordu. Sonraki sürümlerde bu satır, sıradan görünen bir “yapılandırma kontrolü” kılığına girdi.
- Betik, paketin içindeki node_modules klasörüne gizlenmiş sahte bir yardımcı paketi çağırıyordu. Bu paket base64 ve deflate ile sıkıştırılmış JavaScript kodunu çözüp runInThisContext ile bellekte çalıştırıyordu.
- Kod çalıştıktan sonra yardımcı paketi temiz bir kopyayla değiştiriyordu. Böylece kurulum sonrası yapılan bir incelemede her şey normal görünüyordu.
- Windows’ta ve Windows diskinin bağlı olduğu WSL ortamlarında, %LOCALAPPDATA% altına dxgibudget.exe adlı bir dosya bırakılıyordu. Dosyanın boyutu her seferinde dolgu verisiyle değiştirilerek imzası farklılaştırılıyordu.
- Bu dosya tarayıcı şifrelerini, oturum çerezlerini, kripto cüzdan eklentilerini, Steam ve Roblox oturumlarını, pano içeriğini ve ekran görüntülerini topluyordu.

Beni en çok şaşırtan kısım komuta sunucusunun bulunma şekli oldu. Zararlı yazılım, sunucu adresini bir Ethereum akıllı sözleşmesinden okuyordu. EtherHiding denen bu teknik sayesinde saldırgan tek bir işlemle bütün bulaşmış makineleri yeni bir sunucuya yönlendirebiliyordu. Bu da alan adını kapatmayı tek başına yetersiz kılıyor.

## Rakamlar ne diyor?

JFrog’un verilerine göre kampanyanın boyutu gerçekten büyük. JFrog yükleyiciyi bunlardan 4.628 skill’de (349 depoda) doğrudan doğruladı ve bu sayıyı bir alt sınır olarak görüyor:

- surge.sh: 33 sitede 3.778 sahte skill.
- **GitHub:** adı -kit ile biten 488 depoda 6.247 sahte skill.
- **Kurulum sayısı:** surge.sh kaynaklarında yaklaşık 101,4 milyon kurulum görünüyordu. JFrog bu sayıların gerçek kullanımı yansıtıp yansıtmadığını kanıtlayamadığını da belirtiyor.
- **Sıralama:** InfoQ’nun aktardığına göre zirvede saatlik Hot listesinin yaklaşık ilk 3.237 sırası surge.sh kaynaklarındaydı.

JFrog’un 21 Aralık’taki anlık görüntüsüne göre Hot listesindeki skill’lerin yaklaşık yüzde 29’u kampanyayla bağlantılıydı. Yani bir geliştirici listeye bakıp “en popüler olanı kurayım” dediğinde, büyük ihtimalle tuzağa düşüyordu.

## Güvenlik rozetleri neden işe yaramadı?

Bu olayın belki de en önemli dersi burada. skills.sh sayfalarında Snyk, Socket ve Gen Agent Trust Hub gibi tarayıcıların güvenlik değerlendirmeleri gösteriliyordu. JFrog’a göre GitHub’daki -kit skill’lerinden Socket 628’ini, Snyk 2.117’sini zararlı olarak işaretlemişti, ama hepsi listede kalmaya devam etti. Bir deponun skill’leri ise üç tarayıcıdan da “Safe” notu almıştı. surge.sh üzerindeki skill’ler hiç taranmamıştı. Snyk kendi blogunda, skills.sh’te görünen “Safe” rozetlerinin kendi taramalarıyla uyuşmadığını, kurtardığı 200’den fazla örneğin hepsini kritik olarak işaretlediğini yazdı ve skills.sh ekibiyle birlikte inceleme başlattı.

Bir başka sinsi yöntem de sonradan zehirleme. OrbitWalrusWeb8/agent-skills-kit deposu JFrog’a göre önce temiz skill’lerle yayımlandı, zararlı yükleyici ise sonradan eklendi. Bu sürüm bilgi çalıcı yerine gizli bir RuntimeBroker.exe olarak kurulan bir arka kapı bırakıyor, Windows Defender’a istisna ekliyor ve 406 numaralı TCP portundan komut bekliyordu.

## Vercel, GitHub ve diğerleri ne yaptı?

- **Vercel (21 Aralık):** surge.sh kaynaklarını skills.sh sıralamalarından ve aramadan kaldırdı, gelecekte listelenmelerini engelledi. Taranmamış skill’lere “Bu skill henüz güvenlik taramasından geçmedi, riski size ait” uyarısı eklendi.
- **GitHub (22 Aralık):** 488 -kit deposunu ve bağlı hesapları kaldırdı.
- **JFrog (24 Aralık):** skills.sh’te yeni zararlı listeleme görülmediğini ve kampanyanın durmuş göründüğünü bildirdi. Ama skill’i daha önce kurmuş makineler hâlâ bulaşmış olabilir.

Vercel ve JFrog’un altını çizdiği bir cümle var: listeden kaldırmak, makinenizdeki yerel kopyayı silmiyor. Skill’i bir kez kurduysanız, o dosyalar hâlâ diskinizde duruyor olabilir.

## Kendinizi nasıl kontrol edersiniz?

JFrog, Vercel ve Snyk’in önerilerini bir araya getirince ortaya şu adımlar çıkıyor:

- **Ajanlarınızın skill klasörlerine bakın:** ~/.claude/skills, projelerin içindeki .claude/skills, .agents/skills ve .cursor/skills.
- Kurulum komutlarınızda ve kabuk geçmişinizde skill’in kaynak adresine bakın, JFrog’un yayımladığı surge.sh ve GitHub listeleriyle karşılaştırın.
- Kendi node_modules klasörünü taşıyan ve ajana bir betik çalıştırmasını söyleyen skill’lere şüpheyle yaklaşın. Dosyalarda runInThisContext gibi ifadeleri arayın.
- Windows’ta %LOCALAPPDATA% altında dxgibudget.exe dosyasını kontrol edin.
- **Eşleşme bulursanız makineyi ağdan ayırın.** Temiz bir cihazdan tarayıcıda kayıtlı şifreleri değiştirin, oturumları kapatın, API anahtarlarını ve token’ları yenileyin. Kripto varlıklarınızı temiz bir cihazda oluşturulmuş yeni bir cüzdana taşıyın. Arka kapı sürümü bulaştıysa JFrog Windows’u yeniden kurmayı öneriyor.

Vercel’e göre macOS’ta ya da Windows diski bağlı olmayan Linux’ta önerilen adım skill’i silmek, çünkü JFrog’un incelediği zararlı yazılım bu sistemlerde Windows yükünü çalıştırmadan kapanıyor. Windows diski bağlı makineler, WSL dahil, bulaşmış olabilir kabul edilmeli.

## Benim yorumum: skill bir doküman değil, koddur

Bu olaydan sonra kendi çalışma şeklimi değiştirdim ve size de aynısını öneririm. Skill’leri bir Markdown dosyası gibi görmek çok kolay, ama ajan o dosyadaki “şu komutu çalıştır” satırını okuduğu anda skill, bilgisayarınızda çalışan bir koda dönüşüyor. Bu yüzden skill’e npm paketi ya da Rust crate’i kadar şüpheyle bakmak gerekiyor.

Somut olarak şunları yapıyorum:

- **Komut onayı:** Ajanların kabuk komutlarını onayım olmadan çalıştırmasına izin vermiyorum. Özellikle kurulum anında gelen “hemen çalıştır” talimatları benim için kırmızı bayrak.
- **Sabitleme:** Skill’leri sadece güvendiğim kaynaklardan alıyor ve incelediğim commit’e sabitliyorum. OrbitWalrus örneği, bugün temiz görünen bir deponun sonradan zararlı hale gelebileceğini gösteriyor.
- **Kum havuzu:** Bilinmeyen bir skill’i denemem gerekirse, içinde tarayıcı oturumu ya da anahtar olmayan bir konteynerde çalıştırıyorum.
- **Popülerliğe güvenmemek:** Kurulum sayısı ve “Trending” sırası, saldırganın en kolay taklit ettiği sinyaller. Rozetler de dosyanın tarandığı anı yansıtıyor, bugünü değil.

npm ekosisteminde yıllardır yaşadığımız tedarik zinciri saldırıları şimdi yapay zeka ajanlarının dünyasına taşındı. Fark şu: eskiden zararlı paketi bir geliştiricinin kurması gerekiyordu, şimdi ajan talimatı okuyup kendisi çalıştırıyor. Ajanlar ne kadar özerk hale gelirse, onlara verdiğimiz talimatların kaynağı da o kadar önem kazanıyor. 2027’de ajanlarla daha çok çalışacağımız kesin, bu yüzden skill’leri kod gibi incelemeyi bugünden alışkanlık haline getirmekte fayda var.
