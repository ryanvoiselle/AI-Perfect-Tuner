import React, { useState } from 'react';

interface Props {
  settings: {
    theme: string;
  };
  onSave: (settings: { theme: string; }) => void;
  onCancel: () => void;
}

export const Settings: React.FC<Props> = ({ settings, onSave, onCancel }) => {
  const [theme, setTheme] = useState(settings.theme);

  const handleSave = () => {
    onSave({ theme });
  };

  return (
    <div className="settings-page">
      <div className="settings-container">
        <h2>Settings</h2>
        
        <div className="setting-group">
          <label htmlFor="theme-select">Theme</label>
          <select id="theme-select" value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>

        <div className="button-group">
          <button onClick={handleSave} className="save-button">Save</button>
          <button onClick={onCancel} className="cancel-button">Cancel</button>
        </div>
      </div>
    </div>
  );
};
