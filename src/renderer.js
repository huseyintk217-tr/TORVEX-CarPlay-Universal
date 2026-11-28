const $ = s => document.querySelector(s);
let config = {};
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function setGame(path){$('#gameStatus').textContent=path?'ETS2 bulundu: '+path:'ETS2 bulunamadı. Ayarlardan oyun dosyasını seç.';$('#pathText').textContent=path||'Henüz seçilmedi';$('#etsStatus').textContent=path?'● DETECTED':'○ NOT FOUND';$('#etsStatus').className=path?'good':'pending'}
function applyAmbient(a={}) {
  const color=a.color||'#35e0d2', intensity=Number(a.intensity??70), effect=a.effect||'steady';
  document.documentElement.style.setProperty('--light-color',color);
  $('#ambientColor').value=color; $('#ambientHex').textContent=color.toUpperCase();
  $('#ambientIntensity').value=intensity; $('#intensityValue').textContent=intensity+'%';
  $('#cabPreview').dataset.effect=effect;
  document.querySelectorAll('[data-effect]').forEach(b=>b.classList.toggle('selected',b.dataset.effect===effect));
  document.querySelectorAll('[data-zone]').forEach(b=>b.checked=(a.zones||['dashboard','doors','footwell']).includes(b.dataset.zone));
  document.querySelectorAll('.cab-strip').forEach(el=>{
    const zone=el.classList.contains('strip-top')?'dashboard':el.classList.contains('strip-door')?'doors':'footwell';
    el.style.display=(a.zones||['dashboard','doors','footwell']).includes(zone)?'block':'none';
    el.style.opacity=String(Math.max(.12,intensity/100));
  });
  window.torvex.save({ambient:{color,intensity,effect,zones:a.zones||['dashboard','doors','footwell']}});
}
function currentAmbient(){
  return {color:$('#ambientColor').value,intensity:Number($('#ambientIntensity').value),
    effect:document.querySelector('[data-effect].selected')?.dataset.effect||'steady',
    zones:[...document.querySelectorAll('[data-zone]:checked')].map(x=>x.dataset.zone)};
}
function applyTheme(theme){const colors={cyan:'#35e0d2',violet:'#a28bff',amber:'#ffbd65',green:'#8bdc8b'};document.documentElement.style.setProperty('--accent',colors[theme]||colors.cyan);document.querySelectorAll('[data-theme]').forEach(b=>b.classList.toggle('selected',b.dataset.theme===theme));config.theme=theme;window.torvex.save({theme})}
async function init(){const state=await window.torvex.getState();config=state.config||{};setGame(state.gamePath);applyTheme(config.theme||'cyan'); $('#startFullscreen').checked=!!config.startFullscreen;applyAmbient(config.ambient||{});}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.nav').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#'+b.dataset.view).classList.add('active')}));
document.querySelectorAll('[data-url]').forEach(b=>b.addEventListener('click',()=>window.torvex.openUrl(b.dataset.url)));
$('#launch').addEventListener('click',async()=>{const r=await window.torvex.launchGame();toast(r.message)});
async function pick(){const p=await window.torvex.pickGame();if(p){setGame(p);toast('ETS2 konumu kaydedildi.')}}$('#locate').addEventListener('click',pick);$('#locate2').addEventListener('click',pick);
$('#fullscreen').addEventListener('click',()=>window.torvex.fullscreen());
$('#startFullscreen').addEventListener('change',e=>{config.startFullscreen=e.target.checked;window.torvex.save({startFullscreen:e.target.checked})});
document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.theme)));
function tick(){$('#clock').textContent=new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}tick();setInterval(tick,15000);
window.torvex.onNotice(toast);init();
$('#ambientColor').addEventListener('input',()=>{const a=currentAmbient();applyAmbient(a)});
$('#ambientIntensity').addEventListener('input',()=>{const a=currentAmbient();applyAmbient(a)});
document.querySelectorAll('[data-light]').forEach(b=>b.addEventListener('click',()=>{const a=currentAmbient();a.color=b.dataset.light;applyAmbient(a)}));
document.querySelectorAll('[data-zone]').forEach(b=>b.addEventListener('change',()=>applyAmbient(currentAmbient())));
document.querySelectorAll('[data-effect]').forEach(b=>b.addEventListener('click',()=>{const a=currentAmbient();a.effect=b.dataset.effect;applyAmbient(a)}));
$('#saveAmbient').addEventListener('click',async()=>{await window.torvex.save({ambient:currentAmbient()});toast('Ambiyans profili bu bilgisayara kaydedildi.')});

// Sistem tanılama: yalnızca yerel durumları raporlar; telemetri/TMP desteği varmış gibi göstermez.
async function refreshDiagnostics(){
  const d = await window.torvex.diagnostics();
  const el = $('#diagnosticsText');
  if (!el) return;
  el.innerHTML = `
    <div><span>Launcher</span><b class="good">v${d.appVersion}</b></div>
    <div><span>ETS2 dosyası</span><b class="${d.gameFound?'good':'pending'}">${d.gameFound?'BULUNDU':'BULUNAMADI'}</b></div>
    <div><span>ETS2 işlemi</span><b class="${d.gameRunning?'good':'pending'}">${d.gameRunning?'ÇALIŞIYOR':'KAPALI'}</b></div>
    <div><span>Telemetri eklentisi</span><b class="${d.telemetryPluginInstalled?'good':'pending'}">${d.telemetryPluginInstalled?'KURULU':'KURULU DEĞİL'}</b></div>
    <div><span>Telemetri veri akışı</span><b class="${d.telemetry?.connected?'good':'pending'}">${d.telemetry?.connected?'CANLI':'BEKLENİYOR'}</b></div>
    <div><span>TruckersMP uyumluluğu</span><b class="pending">DOĞRULANMADI</b></div>`;
}
$('#refreshDiagnostics')?.addEventListener('click', async()=>{await refreshDiagnostics();toast('Sistem kontrolü tamamlandı.')});
$('#openGameFolder')?.addEventListener('click',()=>window.torvex.openGameFolder());
refreshDiagnostics();

function renderTelemetry(state) {
  const connected = !!state?.connected;
  const t = state?.lastTelemetry;
  const status = $('#telemetryConnection');
  if (status) {
    status.textContent = connected ? '● CANLI VERİ' : '○ SDK BEKLENİYOR';
    status.className = connected ? 'good' : 'pending';
  }
  const bridgeStatus = $('#telemetryBridgeStatus');
  if (bridgeStatus) {
    bridgeStatus.textContent = connected ? '● CANLI VERİ' : '○ BAĞLANTI BEKLENİYOR';
    bridgeStatus.className = connected ? 'good' : 'pending';
  }
  const put = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  put('#telemetrySpeed', t?.truck?.speedKmh == null ? '--' : Math.round(t.truck.speedKmh));
  put('#telemetryRpm', t?.truck?.rpm == null ? '--' : Math.round(t.truck.rpm));
  put('#telemetryGear', t?.truck?.gear == null ? '--' : (t.truck.gear < 0 ? 'R' : (t.truck.gear === 0 ? 'N' : t.truck.gear)));
  put('#telemetryFuel', t?.truck?.fuelPercent == null ? '--' : Math.round(t.truck.fuelPercent));
  put('#telemetryTruck', t?.truck?.truckName || t?.truck?.brandId || 'Scania bağlantısı bekleniyor');
  put('#telemetryHint', connected
    ? 'ETS2 telemetri paketi alınıyor. Kaynak: ' + (t.source || 'bilinmiyor')
    : 'Yerel bağlantı hazır. Gerçek oyun verisi için SCS SDK eklentisi henüz bağlanmadı.');
}
async function pollTelemetry() {
  try { renderTelemetry(await window.torvex.getTelemetry()); }
  catch { renderTelemetry(null); }
}
window.torvex.onTelemetry(data => renderTelemetry({connected:true,lastTelemetry:data}));
pollTelemetry();
setInterval(pollTelemetry, 1000);

$('#installTelemetryPlugin')?.addEventListener('click', async()=>{
  const result = await window.torvex.installTelemetryPlugin();
  toast(result.message);
  await refreshDiagnostics();
  await pollTelemetry();
});

// SpeedLock: hysteresis 50 km/h ON, below 45 km/h OFF.
// Once engaged, a stale/missing telemetry feed does not unlock the interface.
let torvexSpeedLocked = false;
function applySpeedLock(state) {
  if (typeof state?.locked === 'boolean') torvexSpeedLocked = state.locked;
  const overlay = $('#speedLockOverlay');
  if (!overlay) return;
  overlay.hidden = !torvexSpeedLocked;
  document.body.classList.toggle('speed-locked', torvexSpeedLocked);
  const speed = state?.speedKmh;
  if (typeof speed === 'number') $('#speedLockSpeed').textContent = Math.round(speed);
  $('#speedLockMessage').textContent = torvexSpeedLocked
    ? 'Araç 50 km/h sınırına ulaştı. TORVEX kontrolleri güvenlik için kilitlendi.'
    : '';
}
window.torvex.onSpeedLock(state => applySpeedLock(state));
window.torvex.getSpeedLock().then(state => applySpeedLock(state)).catch(() => {});
// Block interaction with launcher controls while locked; overlay remains informational only.
const blockedEvents = ['click','dblclick','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','contextmenu'];
for (const eventName of blockedEvents) {
  document.addEventListener(eventName, event => {
    if (!torvexSpeedLocked) return;
    if (event.target?.closest?.('#speedLockOverlay')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}
document.addEventListener('keydown', event => {
  if (!torvexSpeedLocked) return;
  if (['Tab','Enter',' ','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
