# TORVEX CarPlay Universal — Desktop Launcher 1.9.1

Bu paket, TORVEX'in Windows masaüstü uygulaması için ilk Electron tabanlı launcher geliştirme yapısıdır.

## İçerik
- Windows masaüstü penceresi (Electron)
- Siyah/turkuaz premium arayüz
- Ana kokpit, medya, navigasyon, kişisel garaj ve ayarlar ekranları
- ETS2 `eurotrucks2.exe` için yaygın Steam dizinlerinde otomatik arama
- Dosya seçerek ETS2 yolunu kaydetme
- ETS2 başlatma komutu
- Spotify, Apple Music, YouTube ve Google Maps'i varsayılan tarayıcıda açma
- Tema tercihi ve tam ekran başlangıç ayarını yerel olarak saklama
- Ambiyans stüdyosu: renk, parlaklık, bölgeler ve animasyon önizlemesi
- Ambiyans profilini yerel ayarlara kaydetme
- Yerel sistem tanılama ekranı: launcher sürümü, ETS2 dosya yolu ve oyun işlemi kontrolü
- 127.0.0.1 üzerinde çalışan, token korumalı TORVEX Telemetry Bridge HTTP alıcısı
- Canlı telemetri paneli için hız, RPM, vites ve yakıt alanları
- Telemetri alıcısı için otomatik testler (`npm test`)
- SpeedLock: 50 km/h ve üzerinde arayüz etkileşimini kilitler; 45 km/h altına inince yeniden açar
- Telemetri bağlantısı kesildikten sonra etkinleşmiş SpeedLock kilidini korur
- ETS2 kurulum klasörünü launcher içinden açma
- ETS2 başlatma akışında Windows hata yakalama iyileştirmesi
- Free + Premium ürün ayrımı için yayın kararı ve ürün kapsamı
- NSIS kurulum dosyası üretme yapılandırması

## Gereksinimler
- Windows 10/11 64-bit
- Node.js LTS (ilk derleme için)
- İnternet bağlantısı (Electron bağımlılıklarını indirmek için)

## İlk çalıştırma
1. ZIP'i bir klasöre çıkar.
2. `RUN_TORVEX.bat` dosyasını çalıştır.
3. İlk açılışta bağımlılıklar kurulacaktır; işlem internet hızına göre birkaç dakika sürebilir.

## Kurulum dosyası üretme
`BUILD_INSTALLER.bat` dosyasını çalıştır. Başarılı derlemeden sonra kurulum dosyası `release` klasöründe oluşur.

## ETS2 ayarı
Ana ekrandaki **OYUN KONUMUNU SEÇ** düğmesine basıp `eurotrucks2.exe` dosyasını seç. Ardından **EURO TRUCK SIMULATOR 2'Yİ BAŞLAT** düğmesiyle oyunu başlatabilirsin.

## Şu anki teknik sınırlar
Bu 1.9.1 paketi çalışan bir masaüstü launcher temelidir; ETS2 telemetri köprüsü, oyun içi kabin ekranı, gerçek iPhone kontrolü, Spotify/Apple Music uygulama içi kontrolü ve TruckersMP Local Mod kurulumu bu sürümde henüz uygulanmış veya doğrulanmış değildir. Sistem monitöründeki bu öğeler açıkça beklemede gösterilir. Local Mod desteği sonraki aşamada ayrı bir kurulum/uyumluluk modülü olarak geliştirilecektir.

## Güvenlik
Uygulama `contextIsolation` ve `sandbox` kullanır; renderer tarafında Node.js erişimi açılmaz. Harici bağlantılar yalnızca izin verilen servis adreslerine yönlendirilir.

## Yayın modeli
- **Free:** temel launcher, medya bağlantıları, navigasyon erişimi ve temel kişiselleştirme.
- **Premium:** gelişmiş ambiyans profilleri, geniş tema/garaj özelleştirmeleri ve AI yardımcı özellikleri (bu ticari özellikler henüz uygulanmış değildir).
Lisans, ödeme, hesap ve güncelleme sunucusu kurulmadan ücretli sürüm satışı başlatılmamalıdır.

## Ambiyans stüdyosu sınırı
1.9.0 içindeki ambiyans stüdyosu launcher'da çalışan bir görsel önizleme ve yerel profil ayarıdır. ETS2'nin Scania kabin materyallerini değiştirmez ve oyun içine ışık göndermez. Gerçek kabin desteği için lisanslı/uygun kamyon model varlıkları, ETS2 mod paketi, materyal testleri ve oyun içi doğrulama gerekir.

## Telemetry Bridge (1.9.0)
Launcher açıldığında yerel alıcı `127.0.0.1:17650` adresinde başlatılır.
- `GET /health`: alıcının sağlık ve bağlantı durumunu döndürür.
- `POST /api/v1/telemetry`: Bearer token ile doğrulanan telemetri JSON paketini kabul eder.
- Desteklenen ilk alanlar: `truck.speedKmh`, `truck.rpm`, `truck.gear`, `truck.fuelPercent`, `truck.fuelLiters`, `truck.engineOn`, `truck.cruiseControlOn`, `navigation.speedLimitKmh`, `navigation.distanceMeters`, `gameState.paused`.
- Paket şeması `schemaVersion: 1` olmalıdır.
- Token yerel uygulama ayarlarında otomatik üretilir; dış ağa port açılmaz.

**Önemli:** Bu sürüm alıcı/arayüz altyapısını ve testlerini içerir. SCS SDK'dan veriyi okuyup bu alıcıya gönderen native ETS2 eklentisi henüz pakete dahil değildir. Bu nedenle canlı telemetri, gerçek oyunla test edilene kadar "hazır" kabul edilmez.

## SpeedLock sürüş güvenliği
SpeedLock tüm kullanıcılar için ücretsiz temel güvenlik özelliğidir. Telemetri hızı 50 km/h veya üstüne çıktığında launcher arayüzünün fare/dokunma etkileşimleri engellenir. Hız 45 km/h altına indiğinde kilit açılır (histerezis). Kilit etkinleştikten sonra telemetri akışı kesilirse, uygulama aynı oturumda kilitli kalır; bağlantı kaybı kilidi devre dışı bırakmaz.

Bu, launcher penceresindeki etkileşimi sınırlayan yazılımsal bir güvenlik önlemidir; gerçek araç kontrollerini yönetmez ve sürüş sırasında ekran kullanmayı güvenli hale getirmez. Sürücü, cihazı hareket halindeyken kullanmamalı; gerekli işlemleri güvenli bir yerde durduktan sonra yapmalıdır. SpeedLock gerçek ETS2 telemetri adaptörü bağlanıp oyun içinde test edilmeden tamamlanmış kabul edilmez.


## Windows kurulum dosyası
Windows üzerinde GitHub Actions derlemesi için `WINDOWS_BUILD_GITHUB_TR.md` dosyasını ve `.github/workflows/build-windows.yml` iş akışını kullan. Başarılı Actions çalışması `release` klasöründeki NSIS `.exe` dosyasını artifact olarak yayınlar.
