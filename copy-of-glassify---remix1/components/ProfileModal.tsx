import React, { useState, useEffect, useRef } from 'react';
import { UserInfo } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userInfo: UserInfo;
  credits: number;
  onSave: (newUserInfo: UserInfo) => void;
}

const CloseIcon: React.FC<{className?: string}> = ({className}) => (
 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const EditIcon: React.FC<{className?: string}> = ({className}) => (
 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
 </svg>
);


const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, userInfo, credits, onSave }) => {
  const [localName, setLocalName] = useState(userInfo.name);
  const [localAvatar, setLocalAvatar] = useState(userInfo.avatar);
  const [isEditingName, setIsEditingName] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (userInfo) {
      setLocalName(userInfo.name);
      setLocalAvatar(userInfo.avatar);
    }
  }, [userInfo]);
  
  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [isEditingName]);

  if (!isOpen) return null;

  const handleAvatarClick = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = () => {
    onSave({ name: localName, avatar: localAvatar });
    setIsEditingName(false);
    onClose();
  };
  
  const hasChanges = localName !== userInfo.name || localAvatar !== userInfo.avatar;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-lg animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="relative w-full max-w-md m-4 bg-black/30 border border-white/20 rounded-3xl backdrop-blur-2xl shadow-2xl p-6 sm:p-8 flex flex-col items-center text-white animate-zoom-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-white/70 hover:bg-white/20 hover:text-white transition-all transform active:scale-90"
          aria-label="Close profile settings"
        >
          <CloseIcon className="w-6 h-6" />
        </button>

        <h2 id="profile-modal-title" className="text-2xl font-bold mb-6">My Profile</h2>

        <div className="relative group mb-4">
          <img src={localAvatar} alt="User Avatar" className="w-28 h-28 rounded-full object-cover border-2 border-white/30" />
          <button
            onClick={handleAvatarClick}
            className="absolute inset-0 w-full h-full bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Change avatar"
          >
            <EditIcon className="w-8 h-8" />
          </button>
          <input
            type="file"
            ref={avatarInputRef}
            onChange={handleAvatarChange}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
          />
        </div>

        <div className="flex items-center justify-center gap-2 mb-6 w-full">
            {isEditingName ? (
                <input
                    ref={nameInputRef}
                    type="text"
                    value={localName}
                    onChange={(e) => setLocalName(e.target.value)}
                    onBlur={() => setIsEditingName(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                    className="text-3xl font-bold bg-white/10 rounded-lg text-center p-1 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                />
            ) : (
                <h3 className="text-3xl font-bold truncate max-w-xs">{localName}</h3>
            )}
            <button onClick={() => setIsEditingName(true)} aria-label="Edit name">
                <EditIcon className={`w-6 h-6 text-white/60 hover:text-white transition-colors ${isEditingName ? 'hidden' : 'block'}`}/>
            </button>
        </div>
        
        <div className="w-full bg-white/10 rounded-xl p-4 flex flex-col gap-3 mb-6">
            <div className="flex justify-between items-center">
                <span className="text-white/80">Credits Remaining</span>
                <span className="text-2xl font-bold text-fuchsia-400">{credits}</span>
            </div>
             <button className="w-full px-4 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-fuchsia-600 to-purple-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transform transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-purple-400">
                Buy More Credits
            </button>
        </div>


        <div className="w-full flex flex-col sm:flex-row gap-3">
             <button
                onClick={handleSaveChanges}
                disabled={!hasChanges}
                className="w-full px-4 py-2.5 rounded-lg font-semibold text-white bg-white/20 hover:bg-white/30 transition-colors disabled:bg-white/10 disabled:text-white/40 disabled:cursor-not-allowed transform active:scale-95"
            >
                Save Changes
            </button>
             <button className="w-full sm:w-auto px-4 py-2.5 rounded-lg font-semibold text-white/80 bg-transparent hover:bg-white/10 transition-colors">
                Log Out
            </button>
        </div>

      </div>
    </div>
  );
};

export default ProfileModal;
