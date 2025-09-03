import React from 'react';
import { UserInfo } from '../types';

interface ProfileMenuProps {
  userInfo: UserInfo;
  credits: number;
  onClose: () => void;
  onProfileClick: () => void;
  onGalleryClick: () => void;
}

const ProfileIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
);

const GalleryIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
    </svg>
);

const CreditIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 3a9 9 0 00-18 0z" />
    </svg>
);


const ProfileMenu: React.FC<ProfileMenuProps> = ({ userInfo, credits, onClose, onProfileClick, onGalleryClick }) => {
  const handleProfileClick = () => {
    onProfileClick();
    onClose();
  };

  const handleGalleryClick = () => {
    onGalleryClick();
    onClose();
  };

  return (
    <div 
      className="absolute top-16 right-3 z-20 w-64 rounded-2xl bg-black/30 border border-white/20 backdrop-blur-xl shadow-2xl p-4 flex flex-col gap-2 origin-top-right animate-fade-in-down"
      role="menu"
      aria-orientation="vertical"
      aria-labelledby="menu-button"
    >
      <div className="flex items-center gap-3 border-b border-white/10 pb-3 mb-1">
        <img src={userInfo.avatar} alt="User Avatar" className="w-10 h-10 rounded-full bg-white/20 object-cover" />
        <span className="font-semibold text-white truncate">{userInfo.name}</span>
      </div>

      <div className="flex items-center justify-between px-2 py-1.5 bg-white/5 rounded-lg">
        <div className="flex items-center gap-2 text-sm text-white/80">
          <CreditIcon className="w-5 h-5" />
          <span>Credits remaining</span>
        </div>
        <span className="font-bold text-white">{credits}</span>
      </div>

      <button 
        onClick={handleProfileClick}
        className="w-full flex items-center gap-3 px-2 py-2 text-left text-sm text-white/90 rounded-lg hover:bg-white/10 transition-colors"
        role="menuitem"
      >
        <ProfileIcon className="w-5 h-5" />
        <span>My Profile</span>
      </button>

      <button 
        onClick={handleGalleryClick}
        className="w-full flex items-center gap-3 px-2 py-2 text-left text-sm text-white/90 rounded-lg hover:bg-white/10 transition-colors"
        role="menuitem"
      >
        <GalleryIcon className="w-5 h-5" />
        <span>My Gallery</span>
      </button>
    </div>
  );
};

export default ProfileMenu;
