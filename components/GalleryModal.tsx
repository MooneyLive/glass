import React, { useState } from 'react';
import { GalleryItem } from '../types';

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  galleryItems: GalleryItem[];
  onDelete: (id: string) => void;
  onRemix: (item: GalleryItem) => void;
}

const CloseIcon: React.FC<{className?: string}> = ({className}) => (
 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const RemixIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-4.991-2.695v4.992h-4.992m0 0l-3.181-3.183a8.25 8.25 0 0111.664 0l3.181 3.183" />
    </svg>
);

const DownloadIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);

const DeleteIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
);

// FIX: Define GalleryIcon component to resolve 'Cannot find name' error.
const GalleryIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
    </svg>
);

const GalleryModal: React.FC<GalleryModalProps> = ({ isOpen, onClose, galleryItems, onDelete, onRemix }) => {
    const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

    if (!isOpen) return null;
    
    const handleDownload = (item: GalleryItem) => {
        const link = document.createElement('a');
        link.href = item.image;
        link.download = `glassify_gallery_${item.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handleDelete = (id: string) => {
        if (window.confirm("Are you sure you want to delete this image? This action cannot be undone.")) {
            onDelete(id);
            setSelectedItem(null);
        }
    };
    
    const handleRemix = (item: GalleryItem) => {
        onRemix(item);
        setSelectedItem(null);
    }
    
    const sortedItems = [...galleryItems].sort((a, b) => b.timestamp - a.timestamp);

    return (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-lg animate-fade-in" role="dialog" aria-modal="true">
            <div className="relative w-full h-full flex flex-col p-4 sm:p-6 md:p-8">
                 <header className="flex-shrink-0 flex items-center justify-between mb-4 animate-fade-in-down">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">My Gallery</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full text-white/70 hover:bg-white/20 hover:text-white transition-colors"
                        aria-label="Close gallery"
                    >
                        <CloseIcon className="w-7 h-7" />
                    </button>
                </header>
                
                {sortedItems.length > 0 ? (
                <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        {sortedItems.map((item, index) => (
                            <div 
                                key={item.id} 
                                className="aspect-square rounded-2xl overflow-hidden cursor-pointer group relative shadow-lg transform transition-transform hover:scale-105 active:scale-95 animate-cascade-in"
                                style={{ animationDelay: `${index * 30}ms` }}
                                onClick={() => setSelectedItem(item)}
                            >
                                <img src={item.image} alt={`Generated image from prompt: ${item.prompt}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <p className="absolute bottom-2 left-2 right-2 text-white text-xs font-medium truncate opacity-0 group-hover:opacity-100 transition-opacity duration-300">{item.prompt}</p>
                            </div>
                        ))}
                    </div>
                </div>
                ) : (
                    <div className="flex-grow flex flex-col items-center justify-center text-center text-white/60 animate-zoom-in">
                        <GalleryIcon className="w-16 h-16 mb-4"/>
                        <h3 className="text-xl font-semibold">Your gallery is empty.</h3>
                        <p>Start creating to see your masterpieces here!</p>
                    </div>
                )}
            </div>

            {selectedItem && (
                <div 
                    className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
                    onClick={() => setSelectedItem(null)}
                >
                    <div 
                        className="relative w-full max-w-4xl max-h-[90vh] bg-black/30 border border-white/20 rounded-3xl backdrop-blur-2xl shadow-2xl flex flex-col sm:flex-row gap-4 p-4 animate-zoom-in"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex-grow h-[50vh] sm:h-auto rounded-2xl overflow-hidden">
                           <img src={selectedItem.image} alt={selectedItem.prompt} className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-shrink-0 sm:w-64 flex flex-col gap-4">
                           <div>
                            <h4 className="text-sm font-bold uppercase text-white/50 mb-1">Prompt</h4>
                            <p className="text-base font-medium text-white bg-white/10 p-3 rounded-lg max-h-48 overflow-y-auto">{selectedItem.prompt}</p>
                           </div>
                           <div className="flex-grow flex flex-col justify-end gap-2">
                             <button onClick={() => handleRemix(selectedItem)} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-white bg-gradient-to-r from-fuchsia-600 to-purple-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transform transition-all">
                                <RemixIcon className="w-5 h-5"/>
                                <span>Remix this style</span>
                             </button>
                             <div className="grid grid-cols-2 gap-2">
                                <button onClick={() => handleDownload(selectedItem)} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold text-white/90 bg-white/10 hover:bg-white/20 transition-colors">
                                    <DownloadIcon className="w-5 h-5"/>
                                    <span>Download</span>
                                </button>
                                <button onClick={() => handleDelete(selectedItem.id)} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold text-red-400 bg-red-900/20 hover:bg-red-900/40 transition-colors">
                                    <DeleteIcon className="w-5 h-5"/>
                                    <span>Delete</span>
                                </button>
                             </div>
                           </div>
                        </div>
                        <button onClick={() => setSelectedItem(null)} className="absolute top-2 right-2 p-2 rounded-full text-white/70 hover:bg-white/20 hover:text-white transition-colors">
                            <CloseIcon className="w-6 h-6"/>
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default GalleryModal;
