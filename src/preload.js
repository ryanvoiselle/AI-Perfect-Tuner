const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process
// to communicate with the main process without exposing
// the entire Electron API

contextBridge.exposeInMainWorld('electronAPI', {
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  
  // File operations
  openFile: () => ipcRenderer.invoke('open-file-dialog'),
  saveFile: (options) => ipcRenderer.invoke('save-file-dialog', options),
  
  // Analysis
  analyzeDatalog: (params) => ipcRenderer.invoke('analyze-datalog', params),
  
  // App info
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),
  
  // Menu events
  onMenuAction: (callback) => {
    ipcRenderer.on('menu-open-file', (event) => callback(event, 'menu-open-file'));
    ipcRenderer.on('menu-save-report', (event) => callback(event, 'menu-save-report'));
    ipcRenderer.on('menu-open-settings', (event) => callback(event, 'menu-open-settings'));
  },
  
  // Remove menu listeners
  removeMenuListeners: () => {
    ipcRenderer.removeAllListeners('menu-open-file');
    ipcRenderer.removeAllListeners('menu-save-report');
    ipcRenderer.removeAllListeners('menu-open-settings');
  }
});

console.log('Preload script loaded successfully');