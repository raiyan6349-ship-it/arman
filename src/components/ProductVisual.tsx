import React, { useEffect, useState } from 'react';
import { getImageForKey } from '../data/catalog';

interface ProductVisualProps {
  name: string;
  imageKey: string;
  accentHex: string;
  monogram: string;
  aspectClass?: string;
  compact?: boolean;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  name,
  imageKey,
  accentHex,
  monogram,
  aspectClass = 'aspect-[4/3]',
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = getImageForKey(imageKey);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const renderBadgeContent = () => {
    const iconClass = compact ? 'w-4 h-4' : 'w-5 h-5';
    switch (monogram.toUpperCase()) {
      case 'YT':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="currentColor" aria-hidden="true">
            <path d="M9.2 7.4L17.4 12l-8.2 4.6V7.4z" />
          </svg>
        );
      case 'SP':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M5.5 9.2c4.1-1.3 9-1.1 13 .8" />
            <path d="M6.8 12.8c3.3-1 7.2-.8 10.4.7" />
            <path d="M8.1 16.2c2.5-.7 5.5-.6 8 .5" />
          </svg>
        );
      case 'CV':
        return (
          <span className="font-display italic font-bold text-base leading-none" aria-hidden="true">
            C
          </span>
        );
      case 'CC':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4.5 7.5L19.5 16.5" />
            <path d="M4.5 16.5L19.5 7.5" />
            <path d="M4.5 7.5l2.8-1.5h5.2" />
            <path d="M4.5 16.5l2.8 1.5h5.2" />
          </svg>
        );
      case 'LS':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="currentColor" aria-hidden="true">
            <path d="M19.5 4.5c-5.2.8-10.3 4.8-12.6 10.2l-2.1 4.1 1.4.7 1.8-3.4c4.9-.9 9.5-5.3 11.5-11.6zm-8.9 9.4l4.8-4.9-3.9 5.9-.9-1z" />
          </svg>
        );
      case 'GM':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="currentColor" aria-hidden="true">
            <path d="M12 3.5c.8 4.4 4.1 7.7 8.5 8.5-4.4.8-7.7 4.1-8.5 8.5-.8-4.4-4.1-7.7-8.5-8.5 4.4-.8 7.7-4.1 8.5-8.5z" />
          </svg>
        );
      case 'CL':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
            <path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7" />
          </svg>
        );
      case 'GR':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18.5 8.5A7.5 7.5 0 1 0 19.3 14H14" />
            <path d="M14 14l2.5-2.5" />
          </svg>
        );
      case 'M3':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <polygon points="12,3.5 19.5,7.8 19.5,16.2 12,20.5 4.5,16.2 4.5,7.8" />
            <circle cx="12" cy="12" r="2.8" />
          </svg>
        );
      case 'G1':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4.5L19.5 17.5h-15L12 4.5z" />
            <path d="M8.5 14h7" />
          </svg>
        );
      case 'DT':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
            <path d="M16.75 13.5v6.5M13.5 16.75h6.5" />
          </svg>
        );
      default:
        return monogram;
    }
  };

  const isCustomDigitalToolsTile = imageKey === 'prodDigitalTools';

  return (
    <div
      className={`relative ${aspectClass} w-full overflow-hidden bg-[#0B1020] select-none`}
    >
      {isCustomDigitalToolsTile ? (
        <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#070B16] via-[#0F172A] to-[#1E1438]">
          {/* Soft ambient purple/indigo studio glow */}
          <div className="pointer-events-none absolute -top-8 -left-6 w-40 h-40 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -right-6 w-44 h-44 rounded-full bg-violet-600/30 blur-3xl" />
          {/* Pedestal floor reflection */}
          <div className="pointer-events-none absolute bottom-0 inset-x-0 h-[28%] bg-gradient-to-t from-[#050811] via-[#0E1428]/90 to-transparent border-t border-white/10" />
          {/* 3D glass app-store tile */}
          <div className="relative z-10 flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-translate-y-1">
            <div
              className={`${
                compact ? 'w-14 h-14 rounded-2xl' : 'w-28 h-28 sm:w-32 sm:h-32 rounded-[26px]'
              } bg-gradient-to-br from-white/20 via-indigo-400/15 to-violet-700/35 border border-white/30 backdrop-blur-xl shadow-[0_24px_50px_-12px_rgba(109,40,217,0.65)] flex items-center justify-center`}
            >
              <svg
                viewBox="0 0 64 64"
                className={compact ? 'w-8 h-8' : 'w-16 h-16 sm:w-[72px] sm:h-[72px]'}
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="dtBlue" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="100%" stopColor="#6366F1" />
                  </linearGradient>
                  <linearGradient id="dtViolet" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#C084FC" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                  <linearGradient id="dtTeal" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#06B6D4" />
                  </linearGradient>
                </defs>
                <rect x="8" y="8" width="21" height="21" rx="6" fill="url(#dtBlue)" />
                <rect x="35" y="8" width="21" height="21" rx="6" fill="url(#dtViolet)" />
                <rect x="8" y="35" width="21" height="21" rx="6" fill="url(#dtTeal)" />
                <rect
                  x="35"
                  y="35"
                  width="21"
                  height="21"
                  rx="6"
                  fill="rgba(255,255,255,0.16)"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="2"
                />
                <path
                  d="M45.5 40.5v10M40.5 45.5h10"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          {!compact && (
            <span className="pointer-events-none absolute bottom-3.5 right-4 z-10 text-[11px] font-medium tracking-wide text-slate-300/90">
              Digital Store
            </span>
          )}
        </div>
      ) : !imgFailed ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div
          className="w-full h-full"
          style={{
            background: `linear-gradient(135deg, ${accentHex} 0%, #0B1020 100%)`,
          }}
        />
      )}

      {/* Subtle bottom scrim so corner mark reads cleanly without dimming the central logo */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#070B16]/70 to-transparent" />

      {/* Minimal architectural icon / monogram mark */}
      <div
        className={`absolute ${
          compact ? 'bottom-2 left-2 w-7 h-7 text-[10px]' : 'bottom-3 left-3 w-10 h-10 text-xs'
        } rounded-xl text-white font-display font-bold tracking-tight flex items-center justify-center shadow-lg border border-white/25 backdrop-blur-sm`}
        style={{ backgroundColor: `${accentHex}E6` }}
      >
        {renderBadgeContent()}
      </div>
    </div>
  );
};
