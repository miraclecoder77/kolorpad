import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import type { ColorStop } from '../utils/colorUtils';
import confetti from 'canvas-confetti';

interface PaletteRampProps {
  stops: ColorStop[];
}

export const PaletteRamp: React.FC<PaletteRampProps> = ({ stops }) => {
  const [copiedStop, setCopiedStop] = useState<number | null>(null);

  const handleCopy = (stop: ColorStop) => {
    navigator.clipboard.writeText(stop.hex);
    setCopiedStop(stop.stop);
    
    // Nice micro-confetti on successful copy action
    confetti({
      particleCount: 20,
      spread: 40,
      origin: { y: 0.8 },
      colors: [stop.hex, '#ffffff']
    });

    setTimeout(() => {
      setCopiedStop(null);
    }, 2000);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-200 flex items-center gap-2">
          <span>Generated Swatches</span>
          <span className="text-xs font-normal text-gray-400 bg-gray-800 px-2 py-0.5 rounded-md">11 Stops</span>
        </h3>
        <span className="text-xs text-gray-500">Click any stop to copy hex code</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-11 gap-2.5">
        {stops.map((item) => {
          const isDark = item.lightness < 0.45;
          const textContrastClass = isDark ? 'text-white' : 'text-gray-900';
          const badgeContrastClass = isDark ? 'bg-white/10 text-white/95' : 'bg-black/10 text-gray-900/95';

          return (
            <div
              key={item.stop}
              onClick={() => handleCopy(item)}
              className="group relative flex flex-col items-center justify-between rounded-2xl overflow-hidden shadow-md cursor-pointer transform hover:-translate-y-1.5 transition-all duration-300 border border-white/5 active:scale-95"
              style={{ 
                backgroundColor: item.hex,
                aspectRatio: '1/1.6',
                minHeight: '160px'
              }}
            >
              {/* Copy Notification Toast overlay */}
              {copiedStop === item.stop && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center animate-fade-in z-20">
                  <Check size={28} className="text-emerald-400 animate-scale-up" />
                  <span className="text-[10px] font-bold text-emerald-400 tracking-widest uppercase mt-1">Copied!</span>
                </div>
              )}

              {/* Top Details (Stop Value & Color Name) */}
              <div className="w-full p-3.5 flex flex-col items-start gap-1">
                <span className={`text-xl font-black ${textContrastClass}`}>
                  {item.stop}
                </span>
                <span className={`text-[10px] font-medium tracking-tight opacity-75 truncate max-w-full ${textContrastClass}`}>
                  {item.name}
                </span>
              </div>

              {/* Middle Hover Copy Indicator */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                <div className={`p-2.5 rounded-full ${badgeContrastClass} backdrop-blur-xs shadow-lg`}>
                  <Copy size={16} />
                </div>
              </div>

              {/* Bottom Access / Details Panel */}
              <div className="w-full p-2.5 bg-black/10 backdrop-blur-xxs flex flex-col gap-1 border-t border-white/5">
                <div className={`flex items-center justify-between text-[10px] font-mono ${textContrastClass} opacity-90`}>
                  <span>{item.hex.toUpperCase()}</span>
                </div>
                
                {/* Contrast ratings */}
                <div className="flex flex-col gap-0.5 pt-1 border-t border-white/5">
                  <div className="flex items-center justify-between text-[9px] font-semibold">
                    <span className={`${textContrastClass} opacity-60`}>W (White)</span>
                    <span className={`px-1 rounded ${
                      item.isAccessibleOnWhite 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : 'bg-rose-500/10 text-rose-400/80'
                    }`}>
                      {item.contrastWhite.toFixed(1)}:1
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] font-semibold">
                    <span className={`${textContrastClass} opacity-60`}>B (Black)</span>
                    <span className={`px-1 rounded ${
                      item.isAccessibleOnBlack 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : 'bg-rose-500/10 text-rose-400/80'
                    }`}>
                      {item.contrastBlack.toFixed(1)}:1
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
