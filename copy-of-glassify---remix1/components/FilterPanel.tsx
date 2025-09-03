import React, { useState, useRef, useEffect } from 'react';

interface FilterPanelProps {
  onInitiateFilter: (prompt: string) => void;
  disabled: boolean;
  myStyles: string[];
  hasMultipleImages: boolean;
}

// FIX: Define a common interface for filter items to resolve type errors.
interface FilterItem {
  name: string;
  emoji?: string;
}

type FilterCategory = 'trending' | 'new' | 'myStyles';
type MultiImageMode = 'remix' | 'filters';

// --- Icons ---
const SearchIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const CloseIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const MagicWandIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.998 15.998 0 011.622-3.385m5.043.025a15.998 15.998 0 001.622-3.385m3.388 1.62a15.998 15.998 0 00-1.62-3.385m0 5.044a3 3 0 00-5.78-1.128 2.25 2.25 0 01-2.4-2.245 4.5 4.5 0 008.4 2.245c0 .399-.078.78-.22 1.128zm0 0l-3.182 3.182m0-5.044l3.182-3.182m-3.182 5.044l-3.182-3.182m3.182 5.044l3.182 3.182" />
  </svg>
);


const FilterCategoryButton: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
  disabled: boolean;
}> = ({ label, isActive, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-opacity-50 border transform active:scale-95
      ${isActive
        ? 'bg-white/25 text-white shadow-lg border-white/40'
        : 'bg-white/10 text-white/80 hover:bg-white/20 border-transparent'
      }
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    `}
  >
    {label}
  </button>
);


const PRESET_FILTERS: FilterItem[] = [
    { name: "Anime", emoji: "🌸" },
    { name: "Cyberpunk", emoji: "🌃" },
    { name: "Vintage", emoji: "📜" },
    { name: "Watercolor", emoji: "🎨" },
    { name: "Steampunk", emoji: "⚙️" },
    { name: "Retro Film", emoji: "🎞️" },
    { name: "Pop Art", emoji: "💥" },
    { name: "Gothic", emoji: "🦇" },
    { name: "3D Model", emoji: "🧊" },
    { name: "Impressionism", emoji: "🖌️" },
    { name: "Pixel Art", emoji: "👾" },
    { name: "Art Deco", emoji: "🏛️" },
    { name: "Surrealism", emoji: "🌌" },
    { name: "Graffiti", emoji: "💨" },
    { name: "Sketch", emoji: "✏️" },
    { name: "Oil Painting", emoji: "🖼️" },
    { name: "Comic Book", emoji: "🦸" },
    { name: "Fantasy", emoji: "🐉" },
    { name: "Minimalist", emoji: "⚫" },
];

const PROMPT_BUILDER_DATA: Record<string, {name: string}[]> = {
  Style: PRESET_FILTERS,
  Medium: [
    { name: "Photograph" }, { name: "Oil painting" }, { name: "Pencil sketch" }, { name: "Digital art" }, { name: "Sculpture" }, { name: "Illustration" }, { name: "Charcoal drawing" },
  ],
  Composition: [
    { name: "Close-up shot" }, { name: "Wide shot" }, { name: "Portrait" }, { name: "Landscape" }, { name: "From above" }, { name: "From below" }, { name: "Symmetrical" },
  ],
  Lighting: [
    { name: "Cinematic lighting" }, { name: "Soft light" }, { name: "Neon glow" }, { name: "Dramatic lighting" }, { name: "Studio lighting" }, { name: "Backlight" }, { name: "Golden hour" },
  ],
  Details: [
    { name: "Highly detailed" }, { name: "Intricate details" }, { name: "4K" }, { name: "8K" }, { name: "Sharp focus" }, { name: "Photorealistic" }, { name: "Hyperrealistic" },
  ],
};


const FilterPanel: React.FC<FilterPanelProps> = ({ onInitiateFilter, disabled, myStyles, hasMultipleImages }) => {
  const [prompt, setPrompt] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('trending');
  const [multiImageMode, setMultiImageMode] = useState<MultiImageMode>('remix');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [builderCategory, setBuilderCategory] = useState('Style');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hasMultipleImages) {
      setMultiImageMode('remix');
      setIsBuilderOpen(false);
    }
  }, [hasMultipleImages]);
  
  useEffect(() => {
    if(isSearchActive && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchActive]);


  const handleApplyClick = () => {
    if (prompt.trim()) {
      onInitiateFilter(prompt);
    }
  };

  const handlePresetClick = (presetName: string) => {
    let newPrompt = prompt;
    if (hasMultipleImages && multiImageMode === 'filters' && prompt.trim()) {
      newPrompt = `${prompt}, in the style of ${presetName}`;
    } else {
      newPrompt = presetName;
    }
    setPrompt(newPrompt);
    onInitiateFilter(newPrompt);
  };

  const handleBuilderKeywordClick = (keyword: string) => {
    setPrompt(prev => {
      const prevTrimmed = prev.trim();
      if (prevTrimmed === '') return keyword;
      const keywords = prevTrimmed.split(',').map(k => k.trim().toLowerCase());
      if (keywords.includes(keyword.toLowerCase())) return prev;
      return `${prevTrimmed}, ${keyword}`;
    });
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleApplyClick();
    }
  };
  
  const handleExitSearch = () => {
    setIsSearchActive(false);
    setSearchQuery('');
  };
  
  const myStyleFilters: FilterItem[] = myStyles.map(style => ({ name: style }));
  
  const getDisplayedFilters = (): FilterItem[] => {
    if (isSearchActive) {
      const allFilters: FilterItem[] = [
          ...PRESET_FILTERS, 
          ...myStyleFilters.filter(ms => !PRESET_FILTERS.some(pf => pf.name === ms.name))
      ];
      return allFilters.filter(filter => 
        filter.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    switch(activeFilter) {
      case 'new':
        return PRESET_FILTERS.slice(7, 14);
      case 'myStyles':
        return myStyleFilters;
      case 'trending':
      default:
        return PRESET_FILTERS;
    }
  };
  
  const displayedFilters = getDisplayedFilters();
  const showPresets = !hasMultipleImages || multiImageMode === 'filters';
  const placeholderText = hasMultipleImages 
    ? "Describe how to combine the images..."
    : "Describe the filter you want...";

  return (
    <>
      <div className="w-full flex flex-col gap-3 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
         <div className="flex justify-center gap-2 px-2 py-1.5 bg-black/30 border border-white/20 rounded-full backdrop-blur-xl shadow-lg w-fit mx-auto">
          {hasMultipleImages ? (
            <>
              <FilterCategoryButton label="Remix" isActive={multiImageMode === 'remix'} onClick={() => setMultiImageMode('remix')} disabled={disabled} />
              <FilterCategoryButton label="Filters" isActive={multiImageMode === 'filters'} onClick={() => setMultiImageMode('filters')} disabled={disabled} />
            </>
          ) : null}

          {(!hasMultipleImages || multiImageMode === 'filters') && (
            isSearchActive ? (
               <div className="flex items-center gap-2 px-2 w-52 sm:w-64 animate-fade-in">
                <SearchIcon className="w-4 h-4 text-white/60 flex-shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search styles..."
                  className="flex-grow bg-transparent text-white placeholder-white/50 text-sm focus:outline-none"
                />
                <button onClick={handleExitSearch} className="p-1 rounded-full hover:bg-white/20 -mr-1">
                  <CloseIcon className="w-4 h-4 text-white/80" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 animate-fade-in">
                <FilterCategoryButton label="Trending" isActive={activeFilter === 'trending'} onClick={() => setActiveFilter('trending')} disabled={disabled} />
                <FilterCategoryButton label="New" isActive={activeFilter === 'new'} onClick={() => setActiveFilter('new')} disabled={disabled} />
                <FilterCategoryButton label="My Styles" isActive={activeFilter === 'myStyles'} onClick={() => setActiveFilter('myStyles')} disabled={disabled} />
                 <button 
                    onClick={() => setIsSearchActive(true)} 
                    disabled={disabled}
                    className="p-2 rounded-full text-white/70 hover:bg-white/20 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Search styles"
                  >
                   <SearchIcon className="w-4 h-4" />
                 </button>
              </div>
            )
          )}
        </div>
        
        {showPresets && (
          <div className="relative w-full h-24 flex items-center">
            {displayedFilters.length > 0 ? (
              <div 
                ref={scrollContainerRef}
                className="flex gap-3 overflow-x-auto py-3 -mb-3 no-scrollbar"
                role="toolbar"
                aria-label="Preset filters"
              >
                {displayedFilters.map((filter, index) => (
                  filter.emoji ? (
                    <button
                      key={`${filter.name}-${index}`}
                      onClick={() => handlePresetClick(filter.name)}
                      disabled={disabled}
                      className={`group flex-shrink-0 w-28 h-20 rounded-xl overflow-hidden relative border-2 border-transparent hover:border-fuchsia-500 focus:border-fuchsia-500 focus:outline-none transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-transparent flex flex-col items-center justify-center bg-white/10 hover:bg-white/20 hover:scale-105 active:scale-95 transform animate-cascade-in`}
                      style={{ animationDelay: `${index * 50}ms` }}
                      aria-label={`Apply ${filter.name} filter`}
                    >
                      <span className="text-4xl mb-1 drop-shadow-lg" role="img" aria-hidden="true">{filter.emoji}</span>
                      <span className="text-white text-xs font-semibold text-center truncate px-1">{filter.name}</span>
                    </button>
                  ) : (
                    <button
                      key={`${filter.name}-${index}`}
                      onClick={() => handlePresetClick(filter.name)}
                      disabled={disabled}
                      className="flex-shrink-0 h-20 px-4 flex items-center justify-center bg-white/10 rounded-xl border-2 border-transparent hover:border-fuchsia-500 focus:border-fuchsia-500 focus:outline-none transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-transparent hover:scale-105 active:scale-95 transform animate-cascade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                      aria-label={`Apply ${filter.name} filter`}
                    >
                      <span className="text-white text-sm font-semibold text-center">{filter.name}</span>
                    </button>
                  )
                ))}
              </div>
            ) : (
              <div className="w-full text-center text-white/60 animate-fade-in">
                {isSearchActive ? (
                  <p>No styles found for "{searchQuery}".</p>
                ) : (
                  <>
                    <p>Your saved styles will appear here.</p>
                    <p className="text-sm">Apply a custom filter to save it.</p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
        
        {isBuilderOpen && showPresets && (
          <div className="w-full p-4 bg-black/30 border border-white/20 rounded-2xl backdrop-blur-xl shadow-lg flex flex-col gap-3 animate-fade-in-down">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Prompt Builder</h3>
              <button onClick={() => setIsBuilderOpen(false)} className="p-1 rounded-full text-white/70 hover:bg-white/20 hover:text-white transition-colors">
                <CloseIcon className="w-5 h-5"/>
              </button>
            </div>
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
               {Object.keys(PROMPT_BUILDER_DATA).map(category => (
                  <button 
                    key={category}
                    onClick={() => setBuilderCategory(category)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${builderCategory === category ? 'bg-white/20 text-white' : 'bg-white/5 text-white/70 hover:bg-white/10'}`}
                  >
                    {category}
                  </button>
               ))}
            </div>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {PROMPT_BUILDER_DATA[builderCategory].map((item, index) => (
                    <button 
                      key={`${builderCategory}-${item.name}-${index}`}
                      onClick={() => handleBuilderKeywordClick(item.name)}
                      disabled={disabled}
                      className="px-3 py-1.5 text-sm bg-white/10 text-white/90 rounded-full hover:bg-white/20 transition-colors transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {item.name}
                    </button>
                ))}
            </div>
          </div>
        )}

        <div className="relative">
          <div className="flex items-center w-full bg-black/30 border border-white/20 rounded-full backdrop-blur-xl shadow-lg py-1.5 pr-1.5 pl-2">
            {showPresets && (
               <button
                onClick={() => setIsBuilderOpen(prev => !prev)}
                disabled={disabled}
                className={`p-2.5 rounded-full transition-all duration-300 transform active:scale-90 ${isBuilderOpen ? 'bg-fuchsia-500/80 text-white' : 'text-white/70 hover:bg-white/20 hover:text-white'}`}
                aria-label="Toggle Prompt Builder"
              >
                <MagicWandIcon className="w-5 h-5" />
              </button>
            )}
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholderText}
              disabled={disabled}
              className="flex-grow bg-transparent text-white placeholder-white/50 py-1.5 text-base focus:outline-none pl-4 pr-2"
              aria-label="Custom filter prompt"
            />
            {prompt.trim() && (
                <button
                  onClick={handleApplyClick}
                  disabled={disabled}
                  className="flex-shrink-0 px-6 py-2 rounded-full text-base font-semibold text-white bg-gradient-to-r from-fuchsia-600 to-purple-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transform transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-purple-400 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-lg"
                  aria-label="Apply custom filter"
                >
                  Apply
                </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default FilterPanel;