# TORVEX Telemetry Bridge — Protokol v1

## Amaç
ETS2 SCS Telemetry SDK adaptörünün TORVEX masaüstü uygulamasına güvenli şekilde veri aktarması için yerel HTTP sözleşmesi.

## Yerel uç noktalar
- Bind: `127.0.0.1` (LAN / internet arayüzüne açılmaz)
- Port: `17650`
- Sağlık: `GET http://127.0.0.1:17650/health`
- Veri: `POST http://127.0.0.1:17650/api/v1/telemetry`
- Kimlik doğrulama: `Authorization: Bearer <TORVEX_LOCAL_TOKEN>`
- Content-Type: `application/json`
- Maksimum gövde: 64 KiB

Token uygulama ilk açılışında kriptografik rastgele oluşturulur ve Windows kullanıcı profilinin Electron userData ayarlarında saklanır. Token kaynak koduna veya genel dokümana gömülmez.

## Örnek paket
```json
{
  "schemaVersion": 1,
  "source": "torvex-scs-sdk-adapter",
  "game": "ets2",
  "gameVersion": "adapter-reported-version",
  "truck": {
    "speedKmh": 82.4,
    "rpm": 1450,
    "gear": 12,
    "fuelPercent": 67.2,
    "fuelLiters": 540.0,
    "engineOn": true,
    "cruiseControlOn": true
  },
  "navigation": {
    "speedLimitKmh": 90,
    "distanceMeters": 12500
  },
  "gameState": {
    "paused": false
  }
}
```

## Yanıtlar
- `202`: paket kabul edildi.
- `400`: JSON veya şema hatalı.
- `401`: Bearer token hatalı/eksik.
- `404`: bilinmeyen yol veya HTTP metodu.
- `413`: gövde 64 KiB sınırını aştı.

`/health` bağlantıyı son 3 saniye içinde geçerli telemetri paketi alınıp alınmadığına göre raporlar. Launcher da son paketi aynı eşikle canlı olarak gösterir.

## Native adapter için kurallar
1. SCS SDK callback'leri içinde uzun süren ağ işlemi yapma; veriyi kısa bir thread-safe kuyruğa aktar.
2. HTTP gönderimini ayrı worker thread üzerinden yap ve hata halinde sınırlı aralıklarla tekrar dene.
3. Oyun kapanınca gönderimi durdur; launcher alıcısı bağlantıyı otomatik olarak stale sayar.
4. SDK sürümünü ve oyun sürümünü adapter loglarında kaydet; desteklenmeyen sürümde uydurma veri üretme.
5. DLL kurulumunu sadece ETS2 `bin/win_x64/plugins` altına, kullanıcı onayıyla ve geri alınabilir şekilde yap.
6. TruckersMP uyumluluğunu ayrıca doğrula; telemetri DLL'si TMP ile uyumlu kabul edilmemelidir.

## Gerçekleşme durumu
Bu protokol, yerel alıcı ve UI veri modeli uygulanmıştır. SCS SDK'ya bağlanan native DLL/adapter, gerçek ETS2 veri akışı ve TruckersMP testleri sonraki aşamalardır.
