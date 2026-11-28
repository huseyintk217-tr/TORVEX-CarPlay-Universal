# TORVEX — ETS2 1.62 Telemetri Entegrasyon Planı

## Referans donanım / oyun
- Oyun sürümü: Kullanıcının gönderdiği kokpit görüntüsü sürüm numarasını göstermiyor; tam ETS2 patch sürümü ayrıca teyit edilmeli.
- İlk kabin: kullanıcının paylaştığı Scania S kokpit görüntüsü
- Mevcut desktop uygulaması: TORVEX 1.9.1
- Mevcut yerel HTTP alıcısı: 127.0.0.1:17650
- Endpoint: POST /api/v1/telemetry
- Kimlik doğrulama: Electron userData/settings.json içindeki telemetryToken ile Bearer token
- SpeedLock: 50 km/h kilitleme, 45 km/h altı açma

## Araştırma sonucu
ETS2LA telemetry projesi ETS2/ATS için SCS SDK verisini memory-mapped shared memory üzerinden yayımlayan açık kaynak bir DLL sunuyor. Proje Windows derlemesi için CMake 3.15+ ve MSVC (Visual Studio 2019+) gerektiriyor. README, DLL'nin oyunun bin/win_x64/plugins klasörüne konacağını ve Python istemcisinin pip install ./python ile kurulacağını belirtiyor.

ETS2LA'nın 26 Kasım 2026 tarihli v2026.11.5309 duyurusu, ETS2 1.62 için ETS2LA C# sürümü olarak 2026.11.5257 veya üstünü öneriyor. Bu bilgi, ayrı ets2la_telemetry DLL v1.0.2'nin ETS2 1.62.3.3s üzerinde TORVEX ile çalıştığını tek başına kanıtlamaz. DLL sürümü, plugin ABI ve shared-memory şeması ayrıca sabitlenip gerçek oyunda test edilmelidir.

Kaynaklar:
- https://github.com/ETS2LA/telemetry
- https://github.com/ETS2LA/ETS2LA/releases

## Yapılacak işler
1. ETS2LA telemetry repo sürümünü/commit'ini sabitle ve GPL-3.0 yükümlülüklerini dağıtım planına dahil et.
2. Windows MSVC/CMake job'u ile x64 DLL üret.
3. TORVEX için küçük bir reader/adapter oluştur: shared-memory okuyucusundan hız, RPM, vites, yakıt, motor durumu ve oyun sürümünü al.
4. Adapter, Electron userData içindeki TORVEX token'ını okuyup sadece 127.0.0.1:17650 adresine Bearer token'lı JSON POST göndermeli. Token kaynak koduna gömülmemeli.
5. Hız birimini SDK değerinin m/s olma ihtimaline göre açıkça dönüştür ve testle doğrula: km/h = m/s * 3.6.
6. Telemetri kaybolursa UI veriyi stale olarak göstermeli; SpeedLock aktifken telemetry kaybı kilidi çözmemeli.
7. Temiz ETS2 1.62.3.3s Single Player'da test et. Oyun açılışı, FPS etkisi, oyun kapanışı ve eklenti kaldırma senaryolarını doğrula.
8. TruckersMP uyumluluğunu ayrı doğrulama kapısı olarak bırak; doğrulanmadan "uyumlu" denmemeli.

## Önemli sınır
SCS telemetry DLL'inin mevcut TORVEX HTTP endpoint'ine doğrudan JSON gönderdiği varsayılmamalı. Arada TORVEX adapter yazılımı gereklidir. Bu doküman sadece entegrasyon planıdır; çalışan entegrasyonun kanıtı değildir.


## TORVEX tarafında eklenen köprü
- Ayrı Python sidecar: src/telemetry-agent/agent.py
- Bağımlılık: ETS2LA telemetry Python client v1.0.2
- Sidecar, paylaşımlı bellekten hız (m/s -> km/h), RPM, gösterilen vites, yakıt yüzdesi/litre, motor ve cruise-control durumunu okur.
- Sidecar, sadece 127.0.0.1:17650 adresine, kurulum başına üretilen Bearer token ile veri gönderir.
- TORVEX arayüzüne "Telemetri eklentisini kur" düğmesi eklendi. Düğme oyunun kapalı olmasını ister, resmi upstream DLL dosyasını indirir, SHA-256 değerini doğrular ve plugins klasörüne kopyalar.
- Windows Actions iş akışı Python sidecar'ı PyInstaller ile derleyip installer içine ekleyecek. Üçüncü taraf DLL, installer içine gömülmez; kullanıcı düğmeye bastığında upstream kaynaktan alınır.
- Henüz gerçek oyun verisi ve 1.62.3.3s üzerinde çalıştığı doğrulanmış değildir. Bu aşama entegrasyon adayıdır, tamamlanmış/test edilmiş entegrasyon değildir.
