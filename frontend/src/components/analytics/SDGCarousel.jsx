import React, { useRef, useState, useEffect } from 'react';

/**
 * SDGCarousel Component
 * Netflix-style horizontal scrolling carousel for SDG cards
 * Author: Nishitha Thatha Anil
 */
const SDGCarousel = ({ sdgs = [], selectedSDG, onSelectSDG }) => {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    checkScrollButtons();
  }, [sdgs]);

  const checkScrollButtons = () => {
    if (trackRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = trackRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction) => {
    if (trackRef.current) {
      const scrollAmount = 800;
      trackRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkScrollButtons, 300);
    }
  };

  return (
    <div className="relative mb-8">
      {/* Left scroll button */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full shadow-lg transition-all"
          aria-label="Scroll left"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
      )}

      {/* Right scroll button */}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full shadow-lg transition-all"
          aria-label="Scroll right"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* Carousel track */}
      <div
        ref={trackRef}
        onScroll={checkScrollButtons}
        className="flex gap-4 overflow-x-auto scrollbar-hide px-12 py-4"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {sdgs.map((sdg) => {
          const isSelected = selectedSDG?.id === sdg.id;

          return (
            <div
              key={sdg.id}
              onClick={() => onSelectSDG(sdg)}
              className={`
                flex-shrink-0 w-64 h-40 rounded-lg cursor-pointer
                transition-all duration-300 ease-out
                ${
                  isSelected
                    ? 'scale-110 shadow-2xl ring-4 ring-white ring-opacity-60'
                    : 'scale-100 hover:scale-105 shadow-lg hover:shadow-xl'
                }
              `}
              style={{
                backgroundColor: sdg.color || '#3B82F6',
                backgroundImage: `linear-gradient(135deg, ${sdg.color || '#3B82F6'} 0%, ${adjustColor(sdg.color || '#3B82F6', -20)} 100%)`,
              }}
            >
              <div className="p-6 h-full flex flex-col justify-between relative overflow-hidden">
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -mr-16 -mt-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full -ml-12 -mb-12"></div>
                </div>

                {/* Content */}
                <div className="relative z-10">
                  <h2 className="text-6xl font-bold text-white opacity-40 leading-none">
                    {sdg.sdgNumber}
                  </h2>
                  <h3 className="text-xl font-bold text-white mt-2 leading-tight">{sdg.name}</h3>
                </div>

                {/* Stats bar */}
                <div className="relative z-10 flex gap-4 text-white text-sm">
                  <div>
                    <span className="opacity-70">Challenges:</span>
                    <span className="font-bold ml-1">{sdg.totalChallenges || 0}</span>
                  </div>
                  <div>
                    <span className="opacity-70">Completions:</span>
                    <span className="font-bold ml-1">{sdg.totalCompletions || 0}</span>
                  </div>
                </div>

                {/* Selected indicator */}
                {isSelected && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-white"></div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom styles to hide scrollbar */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

// Helper function to darken/lighten color
const adjustColor = (color, amount) => {
  const clamp = (num) => Math.min(Math.max(num, 0), 255);

  // Convert hex to RGB
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Adjust
  const newR = clamp(r + amount);
  const newG = clamp(g + amount);
  const newB = clamp(b + amount);

  // Convert back to hex
  return `#${((1 << 24) + (newR << 16) + (newG << 8) + newB).toString(16).slice(1)}`;
};

export default SDGCarousel;
