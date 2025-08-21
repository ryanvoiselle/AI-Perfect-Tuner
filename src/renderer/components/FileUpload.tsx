import React, { useRef } from 'react';

interface Props {
  onFileSelect: (file: File) => void;
  currentFile?: string;
}

export const FileUpload: React.FC<Props> = ({ onFileSelect, currentFile }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="file-upload">
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        onChange={handleChange}
        style={{ display: 'none' }}
      />
      <button onClick={() => inputRef.current?.click()}>
        {currentFile ? `Change File (${currentFile})` : 'Select Datalog'}
      </button>
    </div>
  );
};