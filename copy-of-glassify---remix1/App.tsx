import React, { useReducer, useEffect, useState, useCallback, useRef } from 'react';
import { AppState, AppAction, UserInfo, GalleryItem } from './types';
import ImageUploader from './components/ImageUploader';
import EditorView from './components/EditorView';
import FilterPanel from './components/FilterPanel';
import ActionBar from './components/ActionBar';
import ImageTray from './components/ImageTray';
import ProfileModal from './components/ProfileModal';
import GalleryModal from './components/GalleryModal';
import { applyFilter as applyGeminiFilter } from './services/geminiService';

const GALLERY_STORAGE_LIMIT = 30; // Cap the gallery size to prevent storage quota errors

const defaultUserInfo: UserInfo = {
  name: "Alex Ray",
  avatar: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iY3VycmVudENvbG9yIiBhcmlhLWhpZGRlbj0idHJ1ZSIgY2xhc3M9ImgtMTIgdy0xMiB0ZXh0LWdyYXktNDAwIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xOC42ODUgMTIuOTkyYy0uNTMxLjYyNi0xLjIyNyAxLjA3Ni0yLjA2IDEuMzczLTIuMTI0LjczNC00LjM4Ni43MzQtNi41MSAwLTguMzMtLjMwNy0xLjUzNS0uNzQ3LTIuMDYtMS4zNzJDNC43OTQgMTEuOTM2IDQuMTI2IDEwLjE1MSA0LjEyNiA4LjE5YzAtMi45NjcgMi4wMjItMy40NSAzLjIyMy0zLjQ1YTkuNzQ1IDkuNzQ1IDAgMDExMi4yOTggMEMyMC42NSA0Ljc0IDIxLjg3MyA1LjIyIDIxLjg3MyA4LjE5YzAgMS45Ni0uNjc4IDMuNzQ2LTEuOTI0IDQuNzg3bC4wMzYuMDE1ek0xMiAwaC4wMDFhMTIgMTIgMCAwMTIuMjQ4IDIzLjk5OWwtLjAwMS0uMDAxQTEyIDEyIDAgMDExMiAwem0wIDIuMTYxYTkuODQgOS40CAwIDEwMCAxOS42NzggOS44NCA5Ljg0IDAgMDAwLTE5LjY3OHoiIGNsaXAtcnVsZT0iZXZlb2RkIj48L3BhdGg+PC9zdmc+",
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

const base64ToFile = async (base64: string, filename: string): Promise<File> => {
  const res = await fetch(base64);
  const blob = await res.blob();
  return new File([blob], filename, { type: blob.type });
};


const initialState: AppState = {
  history: [],
  historyIndex: -1,
  inputImages: [],
  status: 'idle',
  errorMessage: null,
  credits: 100,
  userInfo: defaultUserInfo,
  gallery: [],
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'UPLOAD_IMAGE':
    case 'REMIX_IMAGE':
      return {
        ...state,
        history: [action.payload],
        historyIndex: 0,
        inputImages: [action.payload],
        status: 'idle',
        errorMessage: null,
      };
    case 'ADD_INPUT_IMAGE':
      return {
        ...state,
        inputImages: [...state.inputImages, action.payload]
      };
    case 'REMOVE_INPUT_IMAGE': {
      const newImages = state.inputImages.filter((_, index) => index !== action.payload);

      if (newImages.length === 0) {
        return { ...initialState, credits: state.credits, userInfo: state.userInfo, gallery: state.gallery };
      }

      if (action.payload === 0) {
        const newBaseImage = newImages[0];
        return {
          ...state,
          history: [newBaseImage],
          historyIndex: 0,
          inputImages: newImages,
          status: 'idle',
          errorMessage: null,
        };
      }

      return {
        ...state,
        inputImages: newImages,
      };
    }
    case 'REORDER_INPUT_IMAGES': {
      const newBaseImage = action.payload[0];
      if (state.inputImages[0] !== newBaseImage) {
        return {
          ...state,
          history: [newBaseImage],
          historyIndex: 0,
          inputImages: action.payload,
          status: 'idle',
          errorMessage: null,
        };
      }
      return {
        ...state,
        inputImages: action.payload,
      };
    }
    case 'APPLY_FILTER_START':
      return { ...state, status: 'processing', errorMessage: null };
    case 'APPLY_FILTER_SUCCESS': {
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(action.payload);
      return {
        ...state,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        status: 'idle',
        errorMessage: null,
        inputImages: [action.payload],
        credits: state.credits > 0 ? state.credits - 1 : 0,
      };
    }
    case 'APPLY_FILTER_ERROR':
      return { ...state, status: 'error', errorMessage: action.payload };
    case 'UNDO':
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        return {
          ...state,
          historyIndex: newIndex,
          inputImages: [state.history[newIndex]],
          status: 'idle',
          errorMessage: null,
        };
      }
      return state;
    case 'SET_USER_INFO':
      return { ...state, userInfo: action.payload };
    case 'LOAD_GALLERY': {
        const loadedGallery = action.payload;
        // Trim on load to handle users with existing oversized galleries
        if (loadedGallery.length > GALLERY_STORAGE_LIMIT) {
            loadedGallery.length = GALLERY_STORAGE_LIMIT;
        }
        return { ...state, gallery: loadedGallery };
    }
    case 'ADD_TO_GALLERY': {
        const newGallery = [action.payload, ...state.gallery];
        // Keep the gallery size in check
        if (newGallery.length > GALLERY_STORAGE_LIMIT) {
            newGallery.length = GALLERY_STORAGE_LIMIT;
        }
        return { ...state, gallery: newGallery };
    }
    case 'REMOVE_FROM_GALLERY':
      return { ...state, gallery: state.gallery.filter(item => item.id !== action.payload) };
    default:
      return state;
  }
}

const App: React.FC = () => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(null);
  const [myStyles, setMyStyles] = useState<string[]>([]);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const newUploadInputRef = useRef<HTMLInputElement>(null);
  const addImageInputRef = useRef<HTMLInputElement>(null);
  
  const currentImage = state.history[state.historyIndex];
  const previousImage = state.history[state.historyIndex - 1];
  
  // Load from LocalStorage
  useEffect(() => {
    try {
      const storedStyles = localStorage.getItem('myStyles');
      if (storedStyles) setMyStyles(JSON.parse(storedStyles));
      
      const storedUserInfo = localStorage.getItem('userInfo');
      if (storedUserInfo) dispatch({ type: 'SET_USER_INFO', payload: JSON.parse(storedUserInfo) });
      
      const storedGallery = localStorage.getItem('myGallery');
      if (storedGallery) dispatch({ type: 'LOAD_GALLERY', payload: JSON.parse(storedGallery) });

    } catch (error) {
      console.error("Failed to parse data from localStorage", error);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    try {
      if (state.gallery.length > 0) {
        localStorage.setItem('myGallery', JSON.stringify(state.gallery));
      } else {
        // If the gallery is empty, remove it from storage to clean up.
        localStorage.removeItem('myGallery');
      }
    } catch (error) {
      // Gracefully handle storage quota errors to prevent app crashes.
      if (error instanceof DOMException && (error.name === 'QuotaExceededError' || error.code === 22)) {
        console.warn(
          'LocalStorage quota exceeded. Could not save the full gallery. ' +
          'The app has automatically trimmed the gallery to recent items.'
        );
      } else {
        console.error("Failed to save gallery to localStorage", error);
      }
    }
  }, [state.gallery]);

  useEffect(() => {
    if (currentImage) {
      const objectUrl = URL.createObjectURL(currentImage);
      setBgImageUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setBgImageUrl(null);
  }, [currentImage]);

  const handleUpload = (file: File) => {
    dispatch({ type: 'UPLOAD_IMAGE', payload: file });
  };

  const handleInitiateFilter = (prompt: string) => {
    if (state.status !== 'processing') {
      setPendingPrompt(prompt);
    }
  };

  const handleCancelFilter = () => {
    setPendingPrompt(null);
  };

  const handleApplyFilter = useCallback(async (prompt: string) => {
    if (!currentImage || state.status === 'processing' || state.inputImages.length === 0) return;

    if (state.credits <= 0) {
      dispatch({ type: 'APPLY_FILTER_ERROR', payload: 'You have no more generation credits.' });
      setPendingPrompt(null);
      return;
    }
    
    setPendingPrompt(null);
    dispatch({ type: 'APPLY_FILTER_START' });
    try {
      const newImageFile = await applyGeminiFilter(state.inputImages, prompt);
      dispatch({ type: 'APPLY_FILTER_SUCCESS', payload: newImageFile });
      
      const imageBase64 = await fileToBase64(newImageFile);
      const newGalleryItem: GalleryItem = {
        id: `glry-${Date.now()}`,
        image: imageBase64,
        prompt: prompt,
        timestamp: Date.now(),
      };
      dispatch({ type: 'ADD_TO_GALLERY', payload: newGalleryItem });

      if (!myStyles.includes(prompt)) {
        const newMyStyles = [prompt, ...myStyles];
        setMyStyles(newMyStyles);
        localStorage.setItem('myStyles', JSON.stringify(newMyStyles));
      }

    } catch (error) {
      console.error('Filter application failed:', error);
      dispatch({ type: 'APPLY_FILTER_ERROR', payload: error instanceof Error ? error.message : 'An unknown error occurred.' });
    }
  }, [currentImage, state.status, myStyles, state.inputImages, state.credits]);

  const handleUndo = () => {
    if (state.historyIndex > 0) {
      dispatch({ type: 'UNDO' });
    }
  };
  
  const handleNewUpload = () => {
    newUploadInputRef.current?.click();
  };
  
  const handleAddImage = () => {
    addImageInputRef.current?.click();
  };
  
  const handleRemoveImage = (index: number) => {
    dispatch({ type: 'REMOVE_INPUT_IMAGE', payload: index });
  };
  
  const handleReorderImages = (reorderedImages: File[]) => {
    dispatch({ type: 'REORDER_INPUT_IMAGES', payload: reorderedImages });
  };

  const handleNewUploadFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleUpload(event.target.files[0]);
    }
    if(event.target) event.target.value = '';
  };
  
  const handleAddImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      dispatch({ type: 'ADD_INPUT_IMAGE', payload: event.target.files[0] });
    }
    if(event.target) event.target.value = '';
  };
  
  const handleUpdateUserInfo = (newUserInfo: UserInfo) => {
    dispatch({ type: 'SET_USER_INFO', payload: newUserInfo });
    localStorage.setItem('userInfo', JSON.stringify(newUserInfo));
  };
  
  const handleRemoveFromGallery = (id: string) => {
    dispatch({ type: 'REMOVE_FROM_GALLERY', payload: id });
  };

  const handleRemixImage = async (item: GalleryItem) => {
    const imageFile = await base64ToFile(item.image, `remix-${item.id}.png`);
    dispatch({ type: 'REMIX_IMAGE', payload: imageFile });
    setIsGalleryModalOpen(false);
  };


  const handleDownload = () => {
    if (currentImage) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(currentImage);
      link.download = `glassify_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-gray-900 text-white font-sans">
      {bgImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-500 ease-in-out"
          style={{ backgroundImage: `url(${bgImageUrl})` }}
        >
          <div className="absolute inset-0 bg-black/30 backdrop-blur-3xl"></div>
        </div>
      )}

      <main className="relative z-10 flex h-full w-full flex-col p-4 sm:p-6 md:p-8">
        {!currentImage ? (
          <ImageUploader onUpload={handleUpload} />
        ) : (
          <div className="flex h-full w-full flex-col gap-4 pb-24 animate-fade-in-up">
            <EditorView 
              currentImage={currentImage}
              previousImage={previousImage}
              isLoading={state.status === 'processing'} 
              error={state.errorMessage}
              canCompare={state.historyIndex > 0}
              credits={state.credits}
              userInfo={state.userInfo}
              onOpenProfile={() => setIsProfileModalOpen(true)}
              onOpenGallery={() => setIsGalleryModalOpen(true)}
              onAddImage={handleAddImage}
              inputImagesCount={state.inputImages.length}
              pendingPrompt={pendingPrompt}
              onConfirmFilter={handleApplyFilter}
              onCancelFilter={handleCancelFilter}
            />
            {state.inputImages.length > 1 && (
              <ImageTray 
                images={state.inputImages}
                onAddImage={handleAddImage}
                onRemoveImage={handleRemoveImage}
                onReorderImages={handleReorderImages}
                disabled={state.status === 'processing' || !!pendingPrompt}
              />
            )}
            <FilterPanel 
              onInitiateFilter={handleInitiateFilter} 
              disabled={state.status === 'processing' || !!pendingPrompt}
              myStyles={myStyles}
              hasMultipleImages={state.inputImages.length > 1}
            />
            <ActionBar
              onUndo={handleUndo}
              onDownload={handleDownload}
              onNewUpload={handleNewUpload}
              canUndo={state.historyIndex > 0}
            />
          </div>
        )}
      </main>
      
      <ProfileModal 
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userInfo={state.userInfo}
        credits={state.credits}
        onSave={handleUpdateUserInfo}
      />

      <GalleryModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
        galleryItems={state.gallery}
        onDelete={handleRemoveFromGallery}
        onRemix={handleRemixImage}
      />
      
       <input
        type="file"
        ref={newUploadInputRef}
        onChange={handleNewUploadFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      <input
        type="file"
        ref={addImageInputRef}
        onChange={handleAddImageFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
    </div>
  );
};

export default App;