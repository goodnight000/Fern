import * as React from 'react';

interface LogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export function FernLogo({ size = 32, className, ...props }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Fern logo"
      role="img"
      {...props}
    >
      <circle cx="16" cy="16" r="14" fill="url(#fern-gradient)" />
      <path
        d="M16 8c0 4-2 7-5 9 3 0 5 2 5 5 0-3 2-5 5-5-3-2-5-5-5-9z"
        fill="white"
        fillOpacity="0.9"
      />
      <defs>
        <linearGradient id="fern-gradient" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--accent-primary, #8B7CF6)" />
          <stop offset="1" stopColor="var(--accent-secondary, #D4A574)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
