const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cude', {
  openFolder: () => ipcRenderer.invoke('folder:open'),
  listTree: (root) => ipcRenderer.invoke('tree:list', root),
  readFile: (root, file) => ipcRenderer.invoke('file:read', root, file),
  writeFile: (root, file, content) => ipcRenderer.invoke('file:write', root, file, content),
  museStatus: () => ipcRenderer.invoke('muse:status'),
  runCude: (options) => ipcRenderer.invoke('cude:run', options),
  stopCude: () => ipcRenderer.invoke('cude:stop'),
  runShell: (root, command) => ipcRenderer.invoke('shell:run', root, command),
  gitInfo: (root) => ipcRenderer.invoke('git:info', root),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  pickVaultFolder: (kind) => ipcRenderer.invoke('vault:pickFolder', kind),
  pickVaultZip: () => ipcRenderer.invoke('vault:pickZip'),
  syncVaultNow: () => ipcRenderer.invoke('vault:syncNow'),
  vaultStatus: () => ipcRenderer.invoke('vault:status'),
  onVaultSyncStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('vault:syncStatus', listener);
    return () => ipcRenderer.removeListener('vault:syncStatus', listener);
  },
  onCudeOutput: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('cude:output', listener);
    return () => ipcRenderer.removeListener('cude:output', listener);
  }
});
