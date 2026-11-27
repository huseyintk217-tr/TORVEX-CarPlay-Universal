# TORVEX Windows EXE derlemesi

Bu paket, GitHub Actions üzerinde temiz bir Windows sanal makinesinde NSIS kurulum dosyası üretmek için hazırlandı.

## Derleme iş akışı
`.github/workflows/build-windows.yml`:
1. Windows runner açar.
2. Node.js 22 kurar.
3. npm bağımlılıklarını indirir.
4. `npm test` ile otomatik testleri çalıştırır.
5. `npm run dist` ile `TORVEX-CarPlay-Universal-Setup-1.9.1.exe` üretir.
6. EXE dosyasını 14 gün saklanan Actions artifact'i olarak yükler.

## GitHub üzerinde çalıştırma
1. Bu klasörün içeriğini kendi GitHub repository'sine yükle.
2. Repository'de **Actions** sekmesini aç.
3. **Build TORVEX Windows Installer** iş akışını seç.
4. **Run workflow** düğmesine bas.
5. İşlem başarılı olursa tamamlanan çalışmanın **Artifacts** bölümünden `TORVEX-Setup-...` dosyasını indir.

## Güvenlik / gerçek durum
- Bu workflow bir Windows runner üzerinde gerçek Windows NSIS installer üretmeyi hedefler.
- Bu oturumda GitHub hesabına/repository'ye erişim olmadığı için workflow henüz çalıştırılmadı.
- Üretilen EXE, GitHub Actions başarılı olmadan ve Windows üzerinde kurulum testi yapılmadan doğrulanmış sayılmaz.
- Mevcut ürün kodundaki ETS2 SCS SDK native adapter henüz dahil değildir. Installer üretimi, gerçek ETS2 telemetri entegrasyonunun tamamlandığı anlamına gelmez.
