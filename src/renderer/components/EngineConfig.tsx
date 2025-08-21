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
            name="engineType"
            value="na"
            checked={engineType === 'na'}
            onChange={() => onEngineTypeChange('na')}
            aria-label="Naturally Aspirated"
          />
          Naturally Aspirated
        </label>
        <label>
          <input
            type="radio"
            name="engineType"
            value="boosted"
            checked={engineType === 'boosted'}
            onChange={() => onEngineTypeChange('boosted')}
            aria-label="Boosted"
          />
          Boosted (Turbo/Supercharged)
        </label>
      </div>
      
      <textarea
        placeholder="Describe your engine setup (e.g., B18C1, stock internals, BC cams, 1000cc injectors...)"
        value={engineDetails}
        onChange={(e) => onEngineDetailsChange(e.target.value)}
        rows={4}
        aria-label="Engine details"
      />
    </div>
  );
};
