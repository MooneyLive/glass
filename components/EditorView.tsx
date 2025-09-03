import React, { useEffect, useState, useRef, useCallback } from 'react';
import Spinner from './Spinner';
import ProfileMenu from './ProfileMenu';
import { UserInfo } from '../types';


interface EditorViewProps {
  currentImage: File;
  previousImage?: File;
  isLoading: boolean;
  error: string | null;
  canCompare: boolean;
  credits: number;
  userInfo: UserInfo;
  onOpenProfile: () => void;
  onOpenGallery: () => void;
  onAddImage: () => void;
  inputImagesCount: number;
  pendingPrompt: string | null;
  onConfirmFilter: (prompt: string) => void;
  onCancelFilter: () => void;
}

const LOADING_MESSAGES = [
  "Summoning creative spirits...",
  "Polishing pixels to perfection...",
  "Teaching the AI about art history...",
  "Unleashing neural networks...",
  "Mixing digital paints...",
  "Composing brilliance...",
  "Generating a masterpiece...",
  "Reticulating splines...",
];

const CompareIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m0 0l6.75-6.75M12 19.5l-6.75-6.75" />
    <path d="M3.75 9h16.5" transform="rotate(90 12 12)" />
  </svg>
);

const HamburgerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </svg>
);

const AddIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);


const EditorView: React.FC<EditorViewProps> = ({ currentImage, previousImage, isLoading, error, canCompare, credits, userInfo, onOpenProfile, onOpenGallery, onAddImage, inputImagesCount, pendingPrompt, onConfirmFilter, onCancelFilter }) => {
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [previousImageUrl, setPreviousImageUrl] = useState('');
  const [isImageVisible, setIsImageVisible] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  
  const [isComparing, setIsComparing] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!currentImage) return;
    setIsImageVisible(false);
    const objectUrl = URL.createObjectURL(currentImage);
    setCurrentImageUrl(objectUrl);
    
    // Fade in new image
    const timer = setTimeout(() => setIsImageVisible(true), 100);

    return () => {
      URL.revokeObjectURL(objectUrl);
      clearTimeout(timer);
    };
  }, [currentImage]);
  
  useEffect(() => {
    if (previousImage) {
      const objectUrl = URL.createObjectURL(previousImage);
      setPreviousImageUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [previousImage]);

  useEffect(() => {
    if (isLoading) {
      setIsComparing(false); // Exit comparison mode when loading starts
      let currentIndex = Math.floor(Math.random() * LOADING_MESSAGES.length);
      setLoadingMessage(LOADING_MESSAGES[currentIndex]);

      const intervalId = setInterval(() => {
        currentIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
        setLoadingMessage(LOADING_MESSAGES[currentIndex]);
      }, 2500);

      return () => clearInterval(intervalId);
    }
  }, [isLoading]);
  
  // Effect to close menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleSliderMove = useCallback((clientX: number) => {
    if (!isDragging || !imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percent);
  }, [isDragging]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    handleSliderMove(e.clientX);
  }, [handleSliderMove]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    handleSliderMove(e.touches[0].clientX);
  }, [handleSliderMove]);
  
  const stopDragging = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', stopDragging);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', stopDragging);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopDragging);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', stopDragging);
    };
  }, [isDragging, handleMouseMove, stopDragging, handleTouchMove]);
  
  const handleToggleCompare = () => {
    if (canCompare) {
      setIsComparing(prev => !prev);
    }
  };

  return (
    <div className="flex-grow w-full relative overflow-hidden rounded-3xl shadow-2xl border border-white/20 bg-black/20">
      <div ref={imageContainerRef} className={`w-full h-full select-none relative transition-opacity duration-500 ease-in-out ${isImageVisible ? 'opacity-100' : 'opacity-0'}`}>
         {isComparing && previousImageUrl ? (
          <>
            <img src={previousImageUrl} alt="Previous version" className="w-full h-full object-contain" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
              <img src={currentImageUrl} alt="Current version" className="w-full h-full object-contain" />
            </div>
            <div
              className="absolute top-0 bottom-0 w-1 bg-white/50 cursor-ew-resize"
              style={{ left: `calc(${sliderPosition}% - 2px)` }}
              onMouseDown={(e) => { e.preventDefault(); setIsDragging(true); }}
              onTouchStart={(e) => { e.preventDefault(); setIsDragging(true); }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -left-3 bg-white/80 rounded-full p-1.5 backdrop-blur-sm shadow-lg">
                <svg className="w-5 h-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                </svg>
              </div>
            </div>
          </>
        ) : (
          <img src={currentImageUrl} alt="Current version" className="w-full h-full object-contain" />
        )}
      </div>

      {inputImagesCount <= 1 && !isLoading && !pendingPrompt && (
        <div className="absolute bottom-3 left-3 z-20">
          <div className="flex items-center gap-2 p-1 bg-black/40 border border-white/20 rounded-full backdrop-blur-xl shadow-2xl">
            <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-white/30">
              <img src={currentImageUrl} alt="Base image" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20"></div>
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-t-sm">BASE</span>
            </div>
            <button
              onClick={onAddImage}
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white/70 hover:bg-white/20 hover:text-white transition-all transform active:scale-90"
              aria-label="Add another image"
            >
              <AddIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}


       {canCompare && !isLoading && !pendingPrompt && (
         <button
          onClick={handleToggleCompare}
          className={`absolute top-3 left-3 z-20 p-2 rounded-full transition-all duration-300 transform active:scale-90 ${isComparing ? 'bg-fuchsia-500 text-white' : 'bg-black/40 text-white/80 hover:bg-white/20 hover:text-white'}`}
          aria-label="Compare with previous image"
        >
          <CompareIcon className="w-6 h-6" />
        </button>
       )}
       
       {!isLoading && !pendingPrompt && (
        <>
         <button
          ref={menuButtonRef}
          onClick={() => setIsMenuOpen(prev => !prev)}
          className={`absolute top-3 right-3 z-30 p-2 rounded-full transition-all duration-300 transform active:scale-90 ${isMenuOpen ? 'bg-fuchsia-500 text-white' : 'bg-black/40 text-white/80 hover:bg-white/20 hover:text-white'}`}
          aria-label="Open profile menu"
          aria-haspopup="true"
          aria-expanded={isMenuOpen}
         >
           <HamburgerIcon className="w-6 h-6" />
         </button>
         {isMenuOpen && (
           <div ref={menuRef}>
            <ProfileMenu 
              userInfo={userInfo}
              credits={credits}
              onClose={() => setIsMenuOpen(false)}
              onProfileClick={onOpenProfile}
              onGalleryClick={onOpenGallery}
            />
           </div>
         )}
        </>
       )}

      {pendingPrompt && !isLoading && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-fade-in z-20">
          <div className="w-full max-w-sm bg-black/30 border border-white/20 rounded-2xl p-6 shadow-2xl text-center animate-zoom-in">
            <h3 className="text-xl font-bold mb-2 text-white">Confirm Generation</h3>
            <p className="text-white/80 mb-4">Apply the following style?</p>
            
            <div className="bg-white/10 p-3 rounded-lg mb-4 text-left">
              <p className="font-mono text-base text-fuchsia-300 truncate" title={pendingPrompt}>{pendingPrompt}</p>
            </div>

            <div className="text-sm text-white/70 mb-6">
              This will use <span className="font-bold text-white">1 credit</span>. You will have {credits > 0 ? credits - 1 : 0} left.
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onCancelFilter}
                className="w-full px-4 py-2.5 rounded-lg font-semibold text-white bg-white/20 hover:bg-white/30 transition-colors transform active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={() => onConfirmFilter(pendingPrompt)}
                className="w-full px-4 py-2.5 rounded-lg font-semibold text-white bg-gradient-to-r from-fuchsia-600 to-purple-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transform transition-all"
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}


      {(isLoading || error) && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-md flex flex-col items-center justify-center text-center p-4 animate-fade-in z-20">
          {isLoading && (
            <>
              <Spinner />
              <p className="mt-4 text-lg font-medium text-white/90 animate-fade-in-up" key={loadingMessage}>
                {loadingMessage}
              </p>
            </>
          )}
          {error && (
            <div className="text-red-400 bg-red-900/50 p-4 rounded-xl">
              <p className="font-semibold">Oh no! Something went wrong.</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EditorView;