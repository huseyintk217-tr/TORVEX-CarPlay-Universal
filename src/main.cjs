const { app, BrowserWindow, ipcMain, dialog, shell, net } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile, spawn } = require('child_process');
const crypto = require('crypto');
const { createTelemetryBridge } = require('./telemetry-bridge.cjs');
const { createSpeedLock } = require('./speed-lock.cjs');

let win;
let telemetryBridge;
let telemetryAgent;
const speedLock = createSpeedLock({ engageAt: 50, releaseBelow: 45 });
const configPath = () => path.join(app.getPath('userData'), 'settings.json');
function readConfig() {
  const defaults = { gamePath: '', theme: 'cyan', wallpaper: 'midnight', startFullscreen: false };
  let saved = {};
  let shouldPersist = false;
  try {
    const parsed = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid settings');
    saved = parsed;
  } catch {
    shouldPersist = true;
  }
  const config = { ...defaults, ...saved };
  if (typeof config.telemetryToken !== 'string' || config.telemetryToken.length < 32) {
    config.telemetryToken = crypto.randomBytes(32).toString('hex');
    shouldPersist = true;
  }
  if (shouldPersist) {
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), JSON.stringify(config, null, 2));
  }
  return config;
}
function writeConfig(data) {
  const current = readConfig();
  const next = { ...current, ...data };
  if (!next.telemetryToken) next.telemetryToken = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(path.dirname(configPath()), { recursive: true });
  fs.writeFileSync(configPath(), JSON.stringify(next, null, 2));
  return next;
}
function candidates() {
  const home = os.homedir();
  return [
    'C:\\\\Program Files (x86)\\\\Steam\\\\steamapps\\\\common\\\\Euro Truck Simulator 2\\\\bin\\\\win_x64\\\\eurotrucks2.exe',
    'C:\\\\Program Files\\\\Steam\\\\steamapps\\\\common\\\\Euro Truck Simulator 2\\\\bin\\\\win_x64\\\\eurotrucks2.exe',
    path.join(home, 'Games', 'Euro Truck Simulator 2', 'bin', 'win_x64', 'eurotrucks2.exe')
  ];
}
function detectGame() {
  const saved = readConfig().gamePath;
  if (saved && fs.existsSync(saved)) return saved;
  const found = candidates().find(p => fs.existsSync(p));
  return found || '';
}

async function isGameRunning() {
  if (process.platform !== 'win32') return false;
  try {
    const { stdout } = await new Promise((resolve, reject) => {
      execFile('tasklist', ['/FI', 'IMAGENAME eq eurotrucks2.exe', '/FO', 'CSV', '/NH'], { windowsHide: true }, (err, stdout) => err ? reject(err) : resolve({ stdout }));
    });
    return /eurotrucks2\.exe/i.test(stdout);
  } catch { return false; }
}

function startTelemetryAgent(token) {
  if (process.platform !== 'win32') return;
  const agentPath = app.isPackaged
    ? path.join(process.resourcesPath, 'telemetry', 'torvex-telemetry-agent.exe')
    : path.join(__dirname, 'telemetry-agent', 'dist', 'torvex-telemetry-agent.exe');
  if (!fs.existsSync(agentPath)) {
    console.warn('TORVEX telemetry agent executable not found:', agentPath);
    return;
  }
  telemetryAgent = spawn(agentPath, [], {
    windowsHide: true,
    stdio: 'ignore',
    env: {
      ...process.env,
      TORVEX_TELEMETRY_TOKEN: token,
      TORVEX_TELEMETRY_URL: 'http://127.0.0.1:17650/api/v1/telemetry'
    }
  });
  telemetryAgent.once('error', err => console.error('TORVEX telemetry agent failed:', err.message));
}

async function installTelemetryPlugin() {
  const gamePath = detectGame();
  if (!gamePath || !fs.existsSync(gamePath)) {
    return { ok: false, message: 'Önce eurotrucks2.exe konumunu seç.' };
  }
  if (await isGameRunning()) {
    return { ok: false, message: 'Eklentiyi kurmadan önce Euro Truck Simulator 2 oyununu tamamen kapat.' };
  }

  const url = 'https://github.com/ETS2LA/telemetry/releases/download/v1.0.2/ets2la_telemetry.dll';
  const expectedSha256 = '53660ae6c1d85146e1bfa037de2a0aeefc215280d1170340152bc623b8225bab';
  const pluginDirectory = path.join(path.dirname(gamePath), 'plugins');
  const destination = path.join(pluginDirectory, 'ets2la_telemetry.dll');

  let existingHash = '';
  if (fs.existsSync(destination)) {
    existingHash = crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex');
    if (existingHash === expectedSha256) {
      return { ok: true, message: 'Telemetri eklentisi zaten kurulu. Oyunu yeniden başlatarak deneyebilirsin.' };
    }
  }

  const consent = await dialog.showMessageBox(win, {
    type: 'warning',
    title: 'Üçüncü taraf telemetri eklentisi',
    message: 'ETS2LA telemetri eklentisi kurulsun mu?',
    detail: 'Bu açık kaynak eklenti ETS2LA projesine aittir ve GPL-3.0 lisanslıdır. TORVEX eklentiyi doğrudan resmi ETS2LA GitHub sürümünden indirir ve SHA-256 bütünlüğünü doğrular. Kaynak kod ve lisans: https://github.com/ETS2LA/telemetry/tree/v1.0.2',
    buttons: ['İptal', 'Lisansı kabul et ve kur'],
    defaultId: 0,
    cancelId: 0,
    noLink: true
  });
  if (consent.response !== 1) return { ok: false, message: 'Telemetri eklentisi kurulmadı.' };

  try {
    const response = await net.fetch(url, { redirect: 'follow' });
    if (!response.ok) throw new Error('Resmî eklenti indirilemedi (HTTP ' + response.status + ').');
    const buffer = Buffer.from(await response.arrayBuffer());
    const actualSha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    if (actualSha256 !== expectedSha256) throw new Error('İndirilen DLL dosyasının SHA-256 doğrulaması başarısız.');

    fs.mkdirSync(pluginDirectory, { recursive: true });
    if (fs.existsSync(destination)) {
      const backup = destination + '.torvex-backup-' + Date.now();
      fs.copyFileSync(destination, backup);
    }
    fs.writeFileSync(destination, buffer);
    return { ok: true, message: 'Telemetri eklentisi kuruldu. ETS2’yi yeniden başlatınca TORVEX bağlantıyı aramaya başlayacak.' };
  } catch (err) {
    return { ok: false, message: 'Telemetri eklentisi kurulamadı: ' + err.message + ' Oyun klasörü yazma iznini kontrol et.' };
  }
}

function createWindow() {
  const cfg = readConfig();
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 980, minHeight: 650,
    backgroundColor: '#070b10',
    autoHideMenuBar: true,
    fullscreen: !!cfg.startFullscreen,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(async () => {
  const initialConfig = readConfig();
  if (!initialConfig.telemetryToken) writeConfig({ telemetryToken: crypto.randomBytes(32).toString('hex') });
  telemetryBridge = createTelemetryBridge({
    token: readConfig().telemetryToken,
    port: 17650,
    onTelemetry: data => {
      const speed = data?.truck?.speedKmh;
      const lockState = speedLock.update(speed);
      if (win && !win.isDestroyed()) {
        win.webContents.send('torvex:telemetry', data);
        win.webContents.send('torvex:speed-lock', lockState);
      }
    }
  });
  try { await telemetryBridge.start(); }
  catch (err) { console.error('TORVEX telemetry bridge could not start:', err.message); }
  startTelemetryAgent(readConfig().telemetryToken);
  ipcMain.handle('torvex:get-state', () => ({ config: readConfig(), gamePath: detectGame(), platform: process.platform, telemetry: telemetryBridge?.getState() || null }));
  ipcMain.handle('torvex:save', (_e, data) => writeConfig(data));
  ipcMain.handle('torvex:pick-game', async () => {
    const result = await dialog.showOpenDialog(win, {
      title: 'ETS2 oyun dosyasını seç',
      properties: ['openFile'],
      filters: [{ name: 'Euro Truck Simulator 2', extensions: ['exe'] }]
    });
    if (result.canceled || !result.filePaths[0]) return '';
    const p = result.filePaths[0];
    if (path.basename(p).toLowerCase() !== 'eurotrucks2.exe') {
      dialog.showMessageBox(win, { type: 'warning', message: 'Lütfen eurotrucks2.exe dosyasını seç.' });
      return '';
    }
    writeConfig({ gamePath: p });
    return p;
  });
  ipcMain.handle('torvex:launch-game', async () => {
    const p = detectGame();
    if (!p) return { ok: false, message: 'ETS2 bulunamadı. Ayarlardan eurotrucks2.exe konumunu seç.' };
    if (process.platform !== 'win32') return { ok: false, message: 'ETS2 başlatma bu sürümde Windows için hazırlanmıştır.' };
    try {
      const child = spawn(p, [], { cwd: path.dirname(p), detached: true, stdio: 'ignore' });
      child.once('error', err => {
        if (win && !win.isDestroyed()) win.webContents.send('torvex:notice', 'ETS2 başlatılamadı: ' + err.message);
      });
      child.unref();
      return { ok: true, message: 'ETS2 başlatıldı. Oyun açılmazsa Steam ve oyun dosyalarını kontrol et.' };
    } catch (err) {
      return { ok: false, message: 'ETS2 başlatılamadı: ' + err.message };
    }
  });
  ipcMain.handle('torvex:diagnostics', async () => {
    const gamePath = detectGame();
    const exists = !!gamePath && fs.existsSync(gamePath);
    const config = readConfig();
    let gameRunning = false;
    if (process.platform === 'win32') {
      try {
        const { stdout } = await new Promise((resolve, reject) => {
          execFile('tasklist', ['/FI', 'IMAGENAME eq eurotrucks2.exe', '/FO', 'CSV', '/NH'], { windowsHide: true }, (err, stdout) => err ? reject(err) : resolve({ stdout }));
        });
        gameRunning = /eurotrucks2\.exe/i.test(stdout);
      } catch {}
    }
    return {
      appVersion: app.getVersion(),
      platform: process.platform,
      gamePath,
      gameFound: exists,
      gameRunning,
      configSaved: !!config,
      telemetry: telemetryBridge?.getState() || { listening: false, connected: false },
      telemetryPluginInstalled: !!gamePath && fs.existsSync(path.join(path.dirname(gamePath), 'plugins', 'ets2la_telemetry.dll')),
      truckersmp: 'not_verified'
    };
  });
  ipcMain.handle('torvex:get-telemetry', () => telemetryBridge?.getState() || { listening: false, connected: false, lastTelemetry: null });
  ipcMain.handle('torvex:install-telemetry-plugin', () => installTelemetryPlugin());
  ipcMain.handle('torvex:get-speed-lock', () => speedLock.snapshot());
  ipcMain.handle('torvex:open-game-folder', async () => {
    const p = detectGame();
    if (!p) return false;
    await shell.openPath(path.dirname(p));
    return true;
  });
  ipcMain.handle('torvex:fullscreen', () => {
    if (!win) return false;
    win.setFullScreen(!win.isFullScreen());
    return win.isFullScreen();
  });
  ipcMain.handle('torvex:open-url', async (_e, url) => {
    const allowed = ['https://open.spotify.com', 'https://music.apple.com', 'https://www.youtube.com', 'https://www.google.com/maps'];
    if (!allowed.includes(url)) return false;
    await shell.openExternal(url); return true;
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('before-quit', () => { telemetryAgent?.kill(); telemetryBridge?.stop().catch(() => {}); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });