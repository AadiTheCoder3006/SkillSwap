import React from 'react';

const Logo = ({ size = 48, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`logo-svg-icon ${className}`}
    >
      <defs>
        {/* Purple/Indigo gradient for the left/top loop */}
        <linearGradient id="purpleLoopGrad" x1="20" y1="70" x2="60" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" /> {/* Vibrant purple */}
          <stop offset="60%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#6366f1" /> {/* Indigo */}
        </linearGradient>
        
        {/* Blue/Indigo gradient for the right/bottom loop */}
        <linearGradient id="blueLoopGrad" x1="80" y1="30" x2="40" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" /> {/* Electric blue */}
          <stop offset="60%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>

        {/* Glow filters for premium visual appeal */}
        <filter id="logoGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Shadow/Glow copy of paths underneath for depth */}
      <g filter="url(#logoGlow)" opacity="0.6">
        {/* Left Loop Glow */}
        <path
          d="M 25 70 C 12 50 20 22 45 25 C 65 27 75 42 62 48 C 55 51 45 42 42 40"
          stroke="url(#purpleLoopGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />
        {/* Right Loop Glow */}
        <path
          d="M 75 30 C 88 50 80 78 55 75 C 35 73 25 58 38 52 C 45 49 55 58 58 60"
          stroke="url(#blueLoopGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Main Left Loop */}
      <path
        d="M 25 70 C 12 50 20 22 45 25 C 65 27 75 42 62 48 C 55 51 45 42 42 40"
        stroke="url(#purpleLoopGrad)"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />

      {/* Main Right Loop */}
      <path
        d="M 75 30 C 88 50 80 78 55 75 C 35 73 25 58 38 52 C 45 49 55 58 58 60"
        stroke="url(#blueLoopGrad)"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />

      {/* Left Loop Nodes/Dots */}
      <circle cx="25" cy="70" r="6" fill="#a855f7" />
      <circle cx="42" cy="40" r="4.5" fill="#6366f1" />

      {/* Right Loop Nodes/Dots */}
      <circle cx="75" cy="30" r="6" fill="#3b82f6" />
      <circle cx="58" cy="60" r="4.5" fill="#a855f7" />
    </svg>
  );
};

export default Logo;
