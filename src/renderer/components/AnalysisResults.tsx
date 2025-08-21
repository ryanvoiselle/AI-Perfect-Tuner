import React from 'react';

export interface FuelAdjustment {
  rpmRange: string;
  loadCondition: string;
  currentAFR?: string;
  targetAFR?: string;
  suggestion: string;
  reason: string;
}

export interface IgnitionAdjustment {
  rpmRange: string;
  loadCondition: string;
  suggestion: string;
  reason: string;
}

export interface OtherObservation {
    observation: string;
    recommendation: string;
}

export interface AnalysisSuggestion {
  summary: string;
  fuelAdjustments: FuelAdjustment[];
  ignitionAdjustments: IgnitionAdjustment[];
  otherObservations: OtherObservation[];
}

interface Props {
  results: AnalysisSuggestion;
  engineType: 'na' | 'boosted';
  onExport: () => void;
}

export const AnalysisResults: React.FC<Props> = ({ results, onExport }) => {
  return (
    <div className="results">
      <div className="results-header">
        <h2>AI Tuning Analysis</h2>
        <button onClick={onExport} className="export-button">Export Report</button>
      </div>

      <div className="summary-card">
        <h3>Analysis Summary</h3>
        <p>{results.summary}</p>
      </div>

      {results.fuelAdjustments?.length > 0 && (
        <div className="adjustments">
          <h3>Fuel Adjustments</h3>
          {results.fuelAdjustments.map((adj, i) => (
            <div key={`fuel-${i}`} className="adjustment-card">
              <h4>{adj.rpmRange} ({adj.loadCondition})</h4>
              {adj.currentAFR && <p><strong>Current AFR:</strong> {adj.currentAFR}</p>}
              {adj.targetAFR && <p><strong>Target AFR:</strong> {adj.targetAFR}</p>}
              <p><strong>Suggestion:</strong> <span className="suggestion-text">{adj.suggestion}</span></p>
              <p><strong>Reason:</strong> {adj.reason}</p>
            </div>
          ))}
        </div>
      )}

      {results.ignitionAdjustments?.length > 0 && (
        <div className="adjustments">
          <h3>Ignition Adjustments</h3>
          {results.ignitionAdjustments.map((adj, i) => (
            <div key={`ign-${i}`} className="adjustment-card">
              <h4>{adj.rpmRange} ({adj.loadCondition})</h4>
              <p><strong>Suggestion:</strong> <span className="suggestion-text">{adj.suggestion}</span></p>
              <p><strong>Reason:</strong> {adj.reason}</p>
            </div>
          ))}
        </div>
      )}

      {results.otherObservations?.length > 0 && (
        <div className="adjustments">
          <h3>Other Observations</h3>
          {results.otherObservations.map((obs, i) => (
            <div key={`obs-${i}`} className="adjustment-card">
               <p><strong>Observation:</strong> {obs.observation}</p>
               <p><strong>Recommendation:</strong> <span className="suggestion-text">{obs.recommendation}</span></p>
            </div>
          ))}
        </div>
       )}
    </div>
  );
};
