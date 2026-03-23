// @author Nishitha Thatha Anil
// Individual sub-card inside a DevCard.
// Navigates internally (path) or opens a new tab (href).

import React from 'react';
import { useNavigate } from 'react-router-dom';

const statusColors = {
  online: 'bg-green-400',
  offline: 'bg-red-400',
  loading: 'bg-gray-300 animate-pulse',
};

const DevSubCard = ({ icon, label, description, href, path, statusKey, status }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (href) window.open(href, '_blank', 'noopener,noreferrer');
    else if (path) navigate(path);
  };

  const dotState = statusKey ? (status?.[statusKey] ?? 'loading') : null;

  return (
    <button
      onClick={handleClick}
      className="flex flex-col items-start text-left p-3 w-full
                 bg-white hover:bg-gray-50
                 rounded-xl border border-gray-100 hover:border-gray-200
                 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm
                 cursor-pointer"
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-base leading-none">{icon}</span>
        {dotState && (
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusColors[dotState]}`} />
        )}
      </div>
      <span className="text-sm font-semibold text-gray-800 leading-tight">{label}</span>
      <span className="text-xs text-gray-400 mt-0.5 leading-snug">{description}</span>
    </button>
  );
};

export default DevSubCard;
