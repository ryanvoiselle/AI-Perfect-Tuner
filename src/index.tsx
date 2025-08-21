// ===== src/renderer/index.tsx =====
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Create root element and render app
const container = document.getElementById('root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

// ===== src/renderer/index.html =====
// Save this as a separate file: src/renderer/index.html
/*
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'">
  <title>Hondata Tuning Assistant</title>
</head>
<body>
  <div id="root"></div>
</body>
</html>
*/

// ===== Additional Component Examples =====

// src/renderer/components/EngineConfig.tsx
export const EngineConfigComponent = `
import React from 'react';

interface Props {
  engineType: 'na' | 'boosted';
  onEngineTypeChange: (type: 'na' | 'boosted') => void;
  engineDetails: string;
  onEngineDetailsChange: (details: string) => void;
}

export const EngineConfig: React.FC<Props> = ({
  engineType,
  onEngineTypeChange,
  engineDetails,
  onEngineDetailsChange
}) => {
  return (
    <div className="engine-config">
      <div className="radio-group">
        <label>
          <input
            type="radio"
            value="na"
            checked={engineType === 'na'}
            onChange={() => onEngineTypeChange('na')}
          />
          Naturally Aspirated
        </label>
        <label>
          <input
            type="radio"
            value="boosted"
            checked={engineType === 'boosted'}
            onChange={() => onEngineTypeChange('boosted')}
          />
          Boosted (Turbo/Supercharged)
        </label>
      </div>
      
      <textarea
        placeholder="Describe your engine setup (e.g., B18C1, stock internals, BC cams...)"
        value={engineDetails}
        onChange={(e) => onEngineDetailsChange(e.target.value)}
        rows={4}
      />
    </div>
  );
};
`;

// src/renderer/components/Settings.tsx
export const SettingsComponent = `
import React, { useState } from 'react';

interface Props {
  settings: {
    geminiApiKey: string;
    theme: string;
  };
  onSave: (settings: any) => void;
  onCancel: () => void;
}

export const Settings: React.FC<Props> = ({ settings, onSave, onCancel }) => {
  const [apiKey, setApiKey] = useState(settings.geminiApiKey);
  const [theme, setTheme] = useState(settings.theme);

  const handleSave = () => {
    onSave({ geminiApiKey: apiKey, theme });
  };

  return (
    <div className="settings">
      <h2>Settings</h2>
      
      <div className="setting-group">
        <label>Gemini API Key</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter your Gemini API key"
        />
        <small>Get a free key at https://makersuite.google.com/app/apikey</small>
      </div>

      <div className="setting-group">
        <label>Theme</label>
        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </div>

      <div className="button-group">
        <button onClick={handleSave}>Save Settings</button>
        <button onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
};
`;

// src/renderer/components/AnalysisResults.tsx
export const AnalysisResultsComponent = `
import React from 'react';

interface Props {
  results: any;
  engineType: 'na' | 'boosted';
  onExport: () => void;
}

export const AnalysisResults: React.FC<Props> = ({ results, engineType, onExport }) => {
  return (
    <div className="results">
      <div className="results-header">
        <h2>Analysis Results</h2>
        <button onClick={onExport}>Export Report</button>
      </div>

      <div className="summary">
        <h3>Summary</h3>
        <p>{results.summary}</p>
      </div>

      {results.fuelAdjustments?.length > 0 && (
        <div className="adjustments">
          <h3>Fuel Adjustments</h3>
          {results.fuelAdjustments.map((adj: any, i: number) => (
            <div key={i} className="adjustment-card">
              <h4>{adj.rpmRange}</h4>
              <p><strong>Current AFR:</strong> {adj.currentAFR}</p>
              <p><strong>Target AFR:</strong> {adj.targetAFR}</p>
              <p><strong>Suggestion:</strong> {adj.suggestion}</p>
              <p><strong>Reason:</strong> {adj.reason}</p>
            </div>
          ))}
        </div>
      )}

      {results.ignitionAdjustments?.length > 0 && (
        <div className="adjustments">
          <h3>Ignition Adjustments</h3>
          {results.ignitionAdjustments.map((adj: any, i: number) => (
            <div key={i} className="adjustment-card">
              <h4>{adj.rpmRange}</h4>
              <p><strong>Suggestion:</strong> {adj.suggestion}</p>
              <p><strong>Reason:</strong> {adj.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
`;

// src/renderer/components/StatusBar.tsx
export const StatusBarComponent = `
import React from 'react';

interface Props {
  datalogName?: string;
  hasApiKey: boolean;
}

export const StatusBar: React.FC<Props> = ({ datalogName, hasApiKey }) => {
  return (
    <div className="status-bar">
      <span>
        {datalogName ? \`File: \${datalogName}\` : 'No file loaded'}
      </span>
      <span>
        API: {hasApiKey ? '✅ Configured' : '❌ Not configured'}
      </span>
    </div>
  );
};
`;