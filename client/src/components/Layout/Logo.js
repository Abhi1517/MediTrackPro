/**
 * Meditrack Logo Component
 * Modern hospital logo with heartbeat animation
 */
import React from 'react';

const Logo = ({ size = 'md', variant = 'full' }) => {
  const sizes = {
    sm: { width: 32, height: 32, textSize: 'text-lg' },
    md: { width: 40, height: 40, textSize: 'text-xl' },
    lg: { width: 48, height: 48, textSize: 'text-2xl' },
  };

  const currentSize = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-2">
      {/* Medical Cross + Heartbeat Icon */}
      <svg
        width={currentSize.width}
        height={currentSize.height}
        viewBox="0 0 100 100"
        className="text-blue-600 drop-shadow-md"
      >
        {/* Medical Cross Background */}
        <rect x="25" y="10" width="15" height="80" fill="currentColor" rx="3" />
        <rect x="10" y="35" width="80" height="15" fill="currentColor" rx="3" />

        {/* Heartbeat Line */}
        <g stroke="currentColor" strokeWidth="3" fill="none">
          {/* Starting line */}
          <line x1="10" y1="60" x2="20" y2="60" />

          {/* First peak */}
          <polyline points="20,60 25,50 30,60 35,45 40,60" strokeLinecap="round" strokeLinejoin="round" />

          {/* Ending line */}
          <line x1="40" y1="60" x2="90" y2="60" />
        </g>
      </svg>

      {/* Text Logo */}
      {variant === 'full' && (
        <div className="flex flex-col">
          <span className={`font-bold text-blue-600 ${currentSize.textSize} leading-none`}>
            Meditrack
          </span>
          <span className="text-xs text-gray-600">Hospital Management</span>
        </div>
      )}
    </div>
  );
};

export default Logo;
