
export interface GalleryItem {
  id: string;
  image: string; // Base64 Data URL
  prompt: string;
  timestamp: number;
}

export interface UserInfo {
  name: string;
  avatar: string; // Base64 Data URL
}

export interface AppState {
  history: File[];
  historyIndex: number;
  inputImages: File[];
  status: 'idle' | 'processing' | 'error';
  errorMessage: string | null;
  credits: number;
  userInfo: UserInfo;
  gallery: GalleryItem[];
}

export type AppAction =
  | { type: 'UPLOAD_IMAGE'; payload: File }
  | { type: 'REMIX_IMAGE'; payload: File }
  | { type: 'ADD_INPUT_IMAGE'; payload: File }
  | { type: 'REMOVE_INPUT_IMAGE'; payload: number } // payload is index
  | { type: 'REORDER_INPUT_IMAGES'; payload: File[] }
  | { type: 'APPLY_FILTER_START' }
  | { type: 'APPLY_FILTER_SUCCESS'; payload: File }
  | { type: 'APPLY_FILTER_ERROR'; payload: string }
  | { type: 'UNDO' }
  | { type: 'SET_USER_INFO'; payload: UserInfo }
  | { type: 'LOAD_GALLERY'; payload: GalleryItem[] }
  | { type: 'ADD_TO_GALLERY'; payload: GalleryItem }
  | { type: 'REMOVE_FROM_GALLERY'; payload: string }; // payload is item id
