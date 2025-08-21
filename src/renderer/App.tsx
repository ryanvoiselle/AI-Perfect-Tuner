import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { EngineConfig } from './components/EngineConfig';
import { AnalysisResults, AnalysisSuggestion } from './components/AnalysisResults';
import { Settings } from './components/Settings';
import { StatusBar } from './components/StatusBar';

type EngineType = 'na' | 'boosted';

// Type definitions for Electron API exposed via preload script
interface IElectronAPI {
  getSettings: () => Promise<{ theme: string; [key: string]: any; }>;
  saveSettings: (settings: { theme: string; }) => Promise<{ success: boolean; error?: string; }>;
  openFile: () => Promise<{ success: boolean; canceled?: boolean; fileName?: string; content?: string; error?: string; }>;
  saveFile: (options: { content: string; defaultName: string; }) => Promise<{ success: boolean; canceled?: boolean; filePath?: string; error?: string; }>;
  analyzeDatalog: (params: { datalog: string; engineType: EngineType; engineDetails: string; }) => Promise<{ success: boolean; suggestions?: AnalysisSuggestion; error?: string; }>;
  getAppInfo: () => Promise<any>;
  onMenuAction: (callback: (event: any, action: string) => void) => void;
  removeMenuListeners: () => void;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}

type ViewMode = 'main' | 'settings';

interface DatalogFile {
  name: string;
  content: string;
}

interface AppSettings {
  theme: string;
}

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('main');
  const [datalog, setDatalog] = useState<DatalogFile | null>(null);
  const [engineType, setEngineType] = useState<EngineType>('na');
  const [engineDetails, setEngineDetails] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusText, setStatusText] = useState('Ready');
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark'
  });

  useEffect(() => {
    loadSettings();
    const handleMenuAction = (_event: any, action: string) => {
      switch (action) {
        case 'menu-open-file': handleOpenFile(); break;
        case 'menu-save-report': if (analysisResults) handleSaveReport(); break;
        case 'menu-open-settings': setView('settings'); break;
      }
    };
    
    window.electronAPI.onMenuAction(handleMenuAction);
    return () => window.electronAPI.removeMenuListeners();
  }, [analysisResults]);

  useEffect(() => {
    document.body.className = settings.theme;
  }, [settings.theme]);

  const loadSettings = async () => {
    try {
      const savedSettings = await window.electronAPI.getSettings();
      setSettings({ theme: savedSettings.theme || 'dark' });
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  const handleOpenFile = async () => {
    try {
      const result = await window.electronAPI.openFile();
      if (result.success && !result.canceled) {
        setDatalog({ name: result.fileName, content: result.content });
        setError(null);
        setAnalysisResults(null);
        setStatusText('File loaded');
      }
    } catch (err) {
      setError('Failed to open file');
      console.error(err);
    }
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setDatalog({ name: file.name, content: e.target?.result as string });
      setError(null);
      setAnalysisResults(null);
      setStatusText('File loaded');
    };
    reader.onerror = () => setError('Failed to read file');
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!datalog) {
      setError('Please upload a datalog file first.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResults(null);
    setStatusText('Analyzing with AI...');

    try {
      const result = await window.electronAPI.analyzeDatalog({
        datalog: datalog.content,
        engineType,
        engineDetails
      });

      if (result.success) {
        setAnalysisResults(result.suggestions);
        setStatusText('Analysis complete');
      } else {
        setError(result.error || 'An unknown error occurred during analysis.');
        setStatusText('Analysis failed');
      }
    } catch (err) {
      const errorMessage = (err as Error).message;
      setError(`Analysis failed: ${errorMessage}`);
      setStatusText('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveReport = async () => {
    if (!analysisResults) return;

    const reportContent = generateReport();
    const fileName = `tuning-report-${datalog?.name.replace('.csv', '') || 'file'}.txt`;

    try {
      await window.electronAPI.saveFile({ content: reportContent, defaultName: fileName });
    } catch (err) {
      setError('Failed to save report');
    }
  };

  const generateReport = () => {
    if (!analysisResults) return '';
    let report = `HONDATA TUNING ANALYSIS REPORT\n============================\n`;
    report += `Datalog File: ${datalog?.name}\n`;
    report += `Generated: ${new Date().toLocaleString()}\n`;
    report += `Engine Type: ${engineType === 'na' ? 'Naturally Aspirated' : 'Boosted'}\n`;
    report += `Engine Details: ${engineDetails || 'Not provided'}\n\n`;
    report += `--- SUMMARY ---\n${analysisResults.summary}\n\n`;

    if (analysisResults.fuelAdjustments?.length > 0) {
      report += `--- FUEL ADJUSTMENTS ---\n`;
      analysisResults.fuelAdjustments.forEach(adj => {
        report += `• ${adj.rpmRange} (${adj.loadCondition}): ${adj.suggestion}\n`;
        report += `  Reason: ${adj.reason}\n\n`;
      });
    }

    if (analysisResults.ignitionAdjustments?.length > 0) {
      report += `--- IGNITION ADJUSTMENTS ---\n`;
      analysisResults.ignitionAdjustments.forEach(adj => {
        report += `• ${adj.rpmRange} (${adj.loadCondition}): ${adj.suggestion}\n`;
        report += `  Reason: ${adj.reason}\n\n`;
      });
    }
    
    if (analysisResults.otherObservations?.length > 0) {
        report += `--- OTHER OBSERVATIONS ---\n`;
        analysisResults.otherObservations.forEach(obs => {
          report += `• Observation: ${obs.observation}\n`;
          report += `  Recommendation: ${obs.recommendation}\n\n`;
        });
      }

    return report;
  };

  const handleSaveSettings = async (newSettings: AppSettings) => {
    try {
      const result = await window.electronAPI.saveSettings(newSettings);
      if (result.success) {
        setSettings(newSettings);
        setView('main');
      } else {
        setError('Failed to save settings');
      }
    } catch (err) {
      setError('Failed to save settings');
    }
  };

  if (view === 'settings') {
    return (
      <Settings
        settings={settings}
        onSave={handleSaveSettings}
        onCancel={() => setView('main')}
      />
    );
  }

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <div className="sidebar">
          <section className="section">
            <h2>1. Upload Datalog</h2>
            <FileUpload onFileSelect={handleFileUpload} currentFile={datalog?.name} />
          </section>

          <section className="section">
            <h2>2. Engine Configuration</h2>
            <EngineConfig
              engineType={engineType}
              onEngineTypeChange={setEngineType}
              engineDetails={engineDetails}
              onEngineDetailsChange={setEngineDetails}
            />
          </section>

          <section className="section">
            <button className="analyze-button" onClick={handleAnalyze} disabled={!datalog || isAnalyzing}>
              {isAnalyzing ? 'Analyzing...' : 'Analyze Datalog'}
            </button>
          </section>
        </div>

        <div className="content">
          {error && <div className="error-message">{error}</div>}

          {isAnalyzing && (
            <div className="loading">
              <div className="spinner"></div>
              <p>AI is analyzing your datalog...</p>
              <p className="loading-subtitle">This may take a few moments.</p>
            </div>
          )}

          {analysisResults && !isAnalyzing && (
            <AnalysisResults results={analysisResults} engineType={engineType} onExport={handleSaveReport} />
          )}

          {!analysisResults && !isAnalyzing && !error && (
            <div className="empty-state">
              <h3>Ready to Analyze</h3>
              <p>Upload a Hondata datalog file, describe your engine, and let AI provide tuning suggestions.</p>
            </div>
          )}
        </div>
      </main>

      <StatusBar datalogName={datalog?.name} statusText={statusText} />
    </div>
  );
};

export default App;