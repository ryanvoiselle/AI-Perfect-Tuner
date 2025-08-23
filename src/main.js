const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const Store = require('electron-store');
const log = require('electron-log');
const { autoUpdater } = require('electron-updater');

const isDev = !app.isPackaged;

// Configure logging
log.transports.file.level = 'info';
log.transports.console.level = 'debug';

// Configure auto-updater
if (!isDev) {
  autoUpdater.logger = log;
}

// Initialize settings store
const store = new Store({
  defaults: {
    lastUsedDirectory: app.getPath('documents'),
    theme: 'dark',
    windowBounds: { width: 1400, height: 900 }
  }
});

let mainWindow = null;
let splashWindow = null;

// Create splash screen
function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 500,
    height: 300,
    frame: false,
    alwaysOnTop: true,
    transparent: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
  
  splashWindow.on('closed', () => {
    splashWindow = null;
  });
}

// Create main application window
function createMainWindow() {
  const bounds = store.get('windowBounds');
  
  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    show: false,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default'
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173').catch((e) => {
        log.error('Failed to load dev URL, falling back to file.', e);
        mainWindow.loadFile(path.join(__dirname, 'index.html'));
    });
  } else {
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
  }

  // Save window bounds on resize/move
  mainWindow.on('resize', () => saveBounds());
  mainWindow.on('move', () => saveBounds());

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    if (splashWindow) {
      setTimeout(() => {
        splashWindow.close();
        mainWindow.show();
      }, 1500);
    } else {
      mainWindow.show();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Create application menu
  createMenu();
}

function saveBounds() {
  if (mainWindow) {
    store.set('windowBounds', mainWindow.getBounds());
  }
}

// Create application menu
function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open Datalog',
          accelerator: 'CmdOrCtrl+O',
          click: () => mainWindow.webContents.send('menu-open-file')
        },
        {
          label: 'Save Report',
          accelerator: 'CmdOrCtrl+S',
          click: () => mainWindow.webContents.send('menu-save-report')
        },
        { type: 'separator' },
        {
          label: 'Settings',
          accelerator: 'CmdOrCtrl+,',
          click: () => mainWindow.webContents.send('menu-open-settings')
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => app.quit()
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Documentation',
          click: () => shell.openExternal('https://github.com/your-repo/docs')
        },
        {
          label: 'Report Issue',
          click: () => shell.openExternal('https://github.com/your-repo/issues')
        },
        { type: 'separator' },
        {
          label: 'About',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About Hondata Tuning Assistant',
              message: 'Hondata Tuning Assistant',
              detail: `Version: ${app.getVersion()}\nAI-powered tuning analysis for Hondata ECU systems.\n\n© 2024 Hondata Tuning Assistant Team`,
              buttons: ['OK']
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// App event handlers
app.whenReady().then(() => {
  log.info('Application starting...');
  if (!isDev) {
    autoUpdater.checkForUpdatesAndNotify().catch(err => {
      log.error('Auto-updater error:', err);
    });
  }
  createSplashWindow();
  setTimeout(createMainWindow, 500);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});

// IPC Handlers

// Settings management
ipcMain.handle('get-settings', () => {
  return {
    theme: store.get('theme'),
    lastUsedDirectory: store.get('lastUsedDirectory')
  };
});

ipcMain.handle('save-settings', async (event, settings) => {
  try {
    Object.keys(settings).forEach(key => {
      store.set(key, settings[key]);
    });
    return { success: true };
  } catch (error) {
    log.error('Failed to save settings:', error);
    return { success: false, error: error.message };
  }
});

// File operations
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Datalog File',
    defaultPath: store.get('lastUsedDirectory'),
    filters: [
      { name: 'CSV Files', extensions: ['csv'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    store.set('lastUsedDirectory', path.dirname(filePath));
    
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return {
        success: true,
        fileName: path.basename(filePath),
        content: content
      };
    } catch (error) {
      log.error('Failed to read file:', error);
      return { success: false, error: error.message };
    }
  }
  
  return { success: false, canceled: true };
});

ipcMain.handle('save-file-dialog', async (event, { content, defaultName }) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Save Tuning Report',
    defaultPath: path.join(store.get('lastUsedDirectory'), defaultName),
    filters: [
      { name: 'Text Files', extensions: ['txt'] },
      { name: 'HTML Files', extensions: ['html'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePath) {
    try {
      await fs.writeFile(result.filePath, content, 'utf-8');
      store.set('lastUsedDirectory', path.dirname(result.filePath));
      return { success: true, filePath: result.filePath };
    } catch (error) {
      log.error('Failed to save file:', error);
      return { success: false, error: error.message };
    }
  }
  
  return { success: false, canceled: true };
});

// AI Analysis
ipcMain.handle('analyze-datalog', async (event, { datalog, engineType, engineDetails }) => {
  try {
    log.info('Starting datalog analysis...');
    
    if (!process.env.API_KEY) {
      log.error('API_KEY environment variable not set.');
      return { 
        success: false, 
        error: 'API_KEY environment variable not set. Please configure it to use AI features.' 
      };
    }

    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
      You are an expert car tuner specializing in Honda ECUs. Analyze the following Hondata datalog CSV content.
      The engine is ${engineType === 'na' ? 'Naturally Aspirated' : 'Boosted (Turbo/Supercharged)'}.
      Engine setup details: ${engineDetails || 'Stock internals'}.
      
      The datalog contains columns like RPM, MAP (Manifold Absolute Pressure), VSS (Vehicle Speed), AFR/Lambda, IGN (Ignition Timing), INJ (Injector ms/duty), etc.
      
      Your task is to provide a comprehensive tuning analysis. Return a JSON object with the following structure:
      1.  "summary": A brief, high-level overview of the tune's health and key findings.
      2.  "fuelAdjustments": An array of objects, where each object details a required fuel change. Include 'rpmRange', 'loadCondition' (e.g., idle, cruise, WOT), 'currentAFR', 'targetAFR', 'suggestion' (e.g., "Add 5% fuel"), and a 'reason'.
      3.  "ignitionAdjustments": An array of objects for ignition timing changes. Include 'rpmRange', 'loadCondition', 'suggestion' (e.g., "Retard timing by 2 degrees"), and a 'reason' (e.g., "To prevent knock under high boost").
      4.  "otherObservations": An array of objects for any other relevant findings. Include an 'observation' (e.g., "Injector duty cycle peaks at 95%") and a 'recommendation' (e.g., "Consider larger injectors for future power increases").

      Focus on safety and performance. Be specific and actionable. If the tune looks good in certain areas, mention that as well.

      Datalog content:
      \`\`\`csv
      ${datalog.substring(0, 30000)} 
      \`\`\`
    `;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: "Overall summary of the tuning analysis." },
        fuelAdjustments: {
          type: Type.ARRAY,
          description: "Suggestions for fuel adjustments.",
          items: {
            type: Type.OBJECT,
            properties: {
              rpmRange: { type: Type.STRING },
              loadCondition: { type: Type.STRING },
              currentAFR: { type: Type.STRING },
              targetAFR: { type: Type.STRING },
              suggestion: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["rpmRange", "loadCondition", "suggestion", "reason"]
          }
        },
        ignitionAdjustments: {
          type: Type.ARRAY,
          description: "Suggestions for ignition timing adjustments.",
          items: {
            type: Type.OBJECT,
            properties: {
              rpmRange: { type: Type.STRING },
              loadCondition: { type: Type.STRING },
              suggestion: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["rpmRange", "loadCondition", "suggestion", "reason"]
          }
        },
        otherObservations: {
          type: Type.ARRAY,
          description: "Other relevant observations and recommendations.",
          items: {
            type: Type.OBJECT,
            properties: {
              observation: { type: Type.STRING },
              recommendation: { type: Type.STRING },
            },
            required: ["observation", "recommendation"]
          }
        }
      },
      required: ["summary", "fuelAdjustments", "ignitionAdjustments", "otherObservations"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const suggestions = JSON.parse(response.text);

    log.info('Analysis successful.');
    return {
      success: true,
      suggestions,
    };
  } catch (error) {
    log.error('Analysis failed:', error);
    return { success: false, error: 'AI analysis failed: ' + error.message };
  }
});

// App info
ipcMain.handle('get-app-info', () => {
  return {
    version: app.getVersion(),
    platform: process.platform,
    userDataPath: app.getPath('userData'),
    logsPath: log.transports.file.getFile().path
  };
});

log.info('Main process initialized');