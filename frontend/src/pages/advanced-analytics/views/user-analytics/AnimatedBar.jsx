// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';

/**
 * AnimatedBar — a width-animated progress bar.
 *
 * Props:
 *   pct    {number}  0–100 fill percentage
 *   color  {string}  Tailwind bg-* class for the fill
 *   height {string}  Tailwind h-* class
 */
const AnimatedBar = ({
  pct,
  color = 'bg-gradient-to-r from-green-400 to-blue-500',
  height = 'h-2.5',
}) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 150);
    return () => clearTimeout(t);
  }, [pct]);

  return (
    <div className={`w-full ${height} rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden`}>
      <div
        className={`${height} rounded-full ${color} transition-all duration-1000 ease-out`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
};

export default AnimatedBar;
