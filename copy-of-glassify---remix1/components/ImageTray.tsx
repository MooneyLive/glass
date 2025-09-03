import React, { useState, useEffect } from 'react';

interface ImageTrayProps {
  images: File[];
  onAddImage: () => void;
  onRemoveImage: (index: number) => void;
  onReorderImages: (reorderedImages: File[]) => void;
  disabled: boolean;
}

const AddIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

const CloseIcon: React.FC<{className?: string}> = ({className}) => (
 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// A new component to safely manage image URLs and prevent memory leaks.
const TrayImage: React.FC<{ imageFile: File; altText: string }> = ({ imageFile, altText }) => {
    const [imageUrl, setImageUrl] = useState('');

    useEffect(() => {
        if (!imageFile) return;
        const url = URL.createObjectURL(imageFile);
        setImageUrl(url);

        // Cleanup function to revoke the URL when the component unmounts or the file changes.
        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    return <img src={imageUrl} alt={altText} className="w-full h-full object-cover" />;
};


const ImageTray: React.FC<ImageTrayProps> = ({ images, onAddImage, onRemoveImage, onReorderImages, disabled }) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    if (disabled) return;
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || disabled) return;
    if (draggedIndex === targetIndex) {
        setDraggedIndex(null);
        return;
    }

    const reorderedImages = [...images];
    const [removed] = reorderedImages.splice(draggedIndex, 1);
    reorderedImages.splice(targetIndex, 0, removed);
    
    onReorderImages(reorderedImages);
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="flex items-center gap-3 w-full bg-black/20 border border-white/20 rounded-2xl backdrop-blur-xl shadow-lg p-2 h-24">
      <div className="flex-grow flex items-center gap-3 overflow-x-auto h-full no-scrollbar">
        {images.map((image, index) => (
            <div 
              key={`${image.name}-${index}`}
              draggable={!disabled}
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`relative flex-shrink-0 w-20 h-full rounded-lg overflow-hidden group transition-opacity duration-300 ${!disabled ? 'cursor-move' : ''} ${draggedIndex === index ? 'opacity-30' : 'opacity-100'}`}
            >
              <TrayImage imageFile={image} altText={`Input ${index + 1}`} />
              <div className="absolute inset-0 bg-black/20"></div>
              {index === 0 && (
                 <span className="absolute bottom-0 left-0 bg-black/50 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-tr-md">BASE</span>
              )}
              <button
                onClick={() => onRemoveImage(index)}
                disabled={disabled}
                className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 disabled:opacity-20"
                aria-label={`Remove image ${index + 1}`}
              >
                <CloseIcon className="w-3 h-3"/>
              </button>
            </div>
          )
        )}
      </div>
      <button
        onClick={onAddImage}
        disabled={disabled}
        className="flex-shrink-0 w-16 h-full bg-white/10 rounded-lg flex flex-col items-center justify-center text-white/70 hover:bg-white/20 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Add another image"
      >
        <AddIcon className="w-7 h-7" />
        <span className="text-xs mt-1">Add Image</span>
      </button>
    </div>
  );
};

export default ImageTray;