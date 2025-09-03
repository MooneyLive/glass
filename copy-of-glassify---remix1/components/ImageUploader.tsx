import React, { useRef, useState, useCallback } from 'react';

interface ImageUploaderProps {
  onUpload: (file: File) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onUpload(event.target.files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);
  
  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  }, [onUpload]);


  return (
    <div className="flex h-full w-full items-center justify-center">
      <div 
        className={`flex flex-col items-center justify-center w-full max-w-md h-72 p-8 border-2 border-dashed rounded-3xl transition-all duration-300 ease-in-out animate-zoom-in ${isDragging ? 'border-fuchsia-500 bg-white/20' : 'border-white/30 bg-white/10'}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <h1 className="text-4xl font-bold mb-2 text-white shadow-lg">Glassify</h1>
        <p className="text-white/80 mb-6 text-center">Your minimalist AI photo editor.</p>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
        />
        <button
          onClick={handleClick}
          className="px-8 py-3 rounded-full text-lg font-semibold text-white bg-gradient-to-r from-fuchsia-600 to-purple-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transform transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-purple-400"
        >
          Upload Photo
        </button>
        <p className="text-white/60 mt-4 text-sm">or drag and drop an image</p>
      </div>
    </div>
  );
};

export default ImageUploader;
