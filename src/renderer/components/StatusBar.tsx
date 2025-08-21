import React from 'react';

interface Props {
  datalogName?: string;
  statusText: string;
}

export const StatusBar: React.FC<Props> = ({ datalogName, statusText }) => {
  return (
    <div className="status-bar">
      <span className="status-item">
        {datalogName ? `File: ${datalogName}` : 'No file loaded'}
      </span>
      <span className="status-item status-message">
        {statusText}
      </span>
    </div>
  );
};
