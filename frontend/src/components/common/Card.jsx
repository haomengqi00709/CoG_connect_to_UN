// @author Nishitha Thatha Anil
import React from 'react';

/**
 * Reusable Card Component
 */
const Card = ({ children, className = '', onClick, hover = false }) => {
  const hoverClass = hover
    ? 'hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer'
    : '';

  return (
    <div
      className={`bg-white rounded-lg shadow-md p-6 ${hoverClass} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;
