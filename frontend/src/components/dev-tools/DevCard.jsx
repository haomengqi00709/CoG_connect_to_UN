// @author Nishitha Thatha Anil
// Parent card with a gradient header and a 2×2 grid of DevSubCards.

import React from 'react';
import DevSubCard from './DevSubCard';

const DevCard = ({
  icon,
  title,
  description,
  gradient,
  hoverShadow,
  badge,
  badgeColor,
  subCards,
  status,
}) => (
  <div
    className={`
    flex-1 min-w-[260px] bg-white rounded-2xl overflow-hidden
    shadow-md hover:shadow-xl ${hoverShadow}
    border border-gray-100
    transition-all duration-200
  `}
  >
    {/* Gradient header */}
    <div className={`bg-gradient-to-br ${gradient} px-5 py-4`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-2xl leading-none">{icon}</span>
          <div>
            <h3 className="text-white font-bold text-base leading-tight">{title}</h3>
            <p className="text-white/70 text-xs mt-0.5 leading-snug">{description}</p>
          </div>
        </div>
        {badge && (
          <span
            className={`
            flex-shrink-0 text-white/90 bg-white/20 backdrop-blur-sm
            px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap
            ${badgeColor || ''}
          `}
          >
            {badge}
          </span>
        )}
      </div>
    </div>

    {/* Sub-cards 2×2 grid */}
    <div className="p-3 grid grid-cols-2 gap-2">
      {subCards.map(({ key, ...subProps }) => (
        <DevSubCard key={key} {...subProps} status={status} />
      ))}
    </div>
  </div>
);

export default DevCard;
