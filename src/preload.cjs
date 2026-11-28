const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('torvex', {
  getState: () => ipcRenderer.invoke('torvex:get-state'),
  save: data => ipcRenderer.invoke('torvex:save', data),
  pickGame: () => ipcRenderer.invoke('torvex:pick-game'),
  launchGame: () => ipcRenderer.invoke('torvex:launch-game'),
  diagnostics: () => ipcRenderer.invoke('torvex:diagnostics'),
  getTelemetry: () => ipcRenderer.invoke('torvex:get-telemetry'),
  installTelemetryPlugin: () => ipcRenderer.invoke('torvex:install-telemetry-plugin'),
  getSpeedLock: () => ipcRenderer.invoke('torvex:get-speed-lock'),
  onSpeedLock: callback => ipcRenderer.on('torvex:speed-lock', (_event, state) => callback(state)),
  onTelemetry: callback => ipcRenderer.on('torvex:telemetry', (_event, data) => callback(data)),
  openGameFolder: () => ipcRenderer.invoke('torvex:open-game-folder'),
  fullscreen: () => ipcRenderer.invoke('torvex:fullscreen'),
  openUrl: url => ipcRenderer.invoke('torvex:open-url', url),
  onNotice: callback => ipcRenderer.on('torvex:notice', (_event, message) => callback(message))
});