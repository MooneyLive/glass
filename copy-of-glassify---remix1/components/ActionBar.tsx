import React from 'react';

interface ActionBarProps {
  onUndo: () => void;
  onDownload: () => void;
  onNewUpload: () => void;
  canUndo: boolean;
}

const UndoIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
    </svg>
);

const NewUploadIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
);

const DownloadIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);


const ActionBar: React.FC<ActionBarProps> = ({ onUndo, onDownload, onNewUpload, canUndo }) => {
  return (
    <div className="absolute bottom-4 inset-x-0 flex justify-center animate-fade-in-up" style={{ animationDelay: '400ms' }}>
      <div className="flex items-center justify-center gap-4 px-4 py-3 bg-black/30 border border-white/20 rounded-full backdrop-blur-xl shadow-2xl">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="p-3 text-white rounded-full transition-all duration-200 hover:bg-white/20 active:scale-90 transform disabled:text-white/40 disabled:hover:bg-transparent disabled:cursor-not-allowed"
          aria-label="Undo"
        >
          <UndoIcon className="w-7 h-7" />
        </button>

        <button
          onClick={onNewUpload}
          className="p-3 text-white rounded-full transition-all duration-200 hover:bg-white/20 active:scale-90 transform"
          aria-label="Upload new image"
        >
          <NewUploadIcon className="w-7 h-7" />
        </button>
        
        <button
          onClick={onDownload}
          className="p-3 text-white rounded-full transition-all duration-200 hover:bg-white/20 active:scale-90 transform"
          aria-label="Download image"
        >
          <DownloadIcon className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
};

export default ActionBar;