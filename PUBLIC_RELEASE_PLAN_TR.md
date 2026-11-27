# TORVEX CarPlay Universal — Public Release Plan

## Yayın kararı
- Ürün adı: TORVEX CarPlay Universal
- Model: Free + Premium
- İlk referans aracı: Scania S 2024
- Görsel dil: premium siyah / turkuaz
- Hedef platform: Windows 10/11, ETS2
- TruckersMP: Local Mod uyumluluğu ayrı doğrulama kapısıdır.

## Sürüm kapıları
1. Desktop launcher: temel ekranlar, yerel ayarlar, ETS2 exe algılama/başlatma.
2. Game bridge: ETS2 telemetry okuyucusu ve bağlantı durumu.
3. In-game assets: Scania S kabin materyalleri ve ambient light mod dosyaları.
4. Multiplayer validation: TruckersMP kuralları ve Local Mod testi.
5. Release candidate: temiz Windows kurulumu, kaldırma, antivirüs false-positive kontrolü, performans ve kullanıcı kabul testi.
6. Public release: sürüm notları, destek kanalı, lisans/ödeme sistemi (Premium satılacaksa), gizlilik ve kullanım koşulları.

## 1.9.1 geliştirme paketi kapsamı
- SpeedLock sürüş güvenliği arayüz kilidi eklendi: 50 km/h açma, 45 km/h altı çözme eşiği.
- Telemetri kaybında etkin kilit aynı uygulama oturumu boyunca korunur.
- Gerçek oyun telemetrisi adaptörü olmadığı için SpeedLock henüz gerçek sürüşte doğrulanmadı.

## 1.9.0 geliştirme paketi kapsamı
- Yerel telemetri alıcısı eklendi: `127.0.0.1:17650`, Bearer token koruması ve payload doğrulaması.
- Canlı telemetri paneli veri modeli eklendi (hız, RPM, vites, yakıt).
- Yerel alıcı için otomatik testler eklendi.
- SCS SDK native adapter henüz yok; gerçek ETS2 telemetrisi ve TruckersMP uyumluluğu doğrulanmadı.

## 1.8.0 geliştirme paketi kapsamı
- Yerel sistem tanılama arayüzü eklendi; ETS2 dosyası ve çalışan oyun işlemi kontrol edilir.
- Oyun klasörünü açma kısayolu eklendi.
- ETS2 başlatma akışında hata yakalama iyileştirildi.
- Bu değişiklikler kaynak kod seviyesinde eklendi; Windows üzerinde gerçek çalıştırma testi henüz yapılmadı.

## Şu an doğrulananlar
- Electron tabanlı launcher kaynak yapısı.
- ETS2 exe seçme ve bilinen Steam dizinlerinde algılama mantığı.
- ETS2 başlatma komutu.
- İzin listeli web bağlantıları.
- Yerel tema ve başlangıç modu ayarları.
- Launcher içi ambiyans önizlemesi ve yerel profil saklama.

## Henüz doğrulanmayan / geliştirilmesi gerekenler
- Windows Setup.exe üretimi ve gerçek Windows makinesinde kurulum testi.
- ETS2 telemetri köprüsü.
- Oyun içi kabin LED materyalleri ve gerçek aydınlatma.
- Spotify/Apple Music uygulama içi kontrolü; mevcut bağlantılar web açar.
- Telefon kontrolü.
- TruckersMP Local Mod uyumluluğu.
- Premium lisans/ödeme/hesap altyapısı.
- İmzalı kurulum, otomatik güncelleme ve yayın altyapısı.

Bu liste tamamlanmadan ürün "public release ready" olarak tanıtılmamalıdır.
