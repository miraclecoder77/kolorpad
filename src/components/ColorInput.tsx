import React, { useState, useEffect } from 'react';
import { Hash, AlertCircle } from 'lucide-react';
import { detectColorFormat, normalizeToHex } from '../utils/colorUtils';

interface ColorInputProps {
  value: string;
  onChange: (newValue: string) => void;
  darkMode: boolean;
}

export const ColorInput: React.FC<ColorInputProps> = ({ value, onChange, darkMode }) => {
  const [localInput, setLocalInput] = useState(value);
  const [format, setFormat] = useState<'hex' | 'rgb' | 'hsl' | 'invalid'>('hex');
  const [normalizedHex, setNormalizedHex] = useState(normalizeToHex(value));

  useEffect(() => {
    setLocalInput(value);
    const fmt = detectColorFormat(value);
    setFormat(fmt);
    if (fmt !== 'invalid') {
      setNormalizedHex(normalizeToHex(value));
    }
  }, [value]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalInput(val);
    const fmt = detectColorFormat(val);
    setFormat(fmt);
    
    if (fmt !== 'invalid') {
      onChange(val);
      setNormalizedHex(normalizeToHex(val));
    }
  };

  const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHex = e.target.value;
    setLocalInput(newHex);
    setFormat('hex');
    setNormalizedHex(newHex);
    onChange(newHex);
  };

  const getFormatBadge = () => {
    switch (format) {
      case 'hex':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1"><Hash size={10} /> HEX</span>;
      case 'rgb':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">RGB</span>;
      case 'hsl':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center gap-1">HSL</span>;
      case 'invalid':
      default:
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1"><AlertCircle size={10} /> Invalid</span>;
    }
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <label 
        htmlFor="base-color-input" 
        className={`text-sm font-medium flex items-center justify-between transition-colors ${
          darkMode ? 'text-gray-300' : 'text-slate-700'
        }`}
      >
        <span>Base Theme Color</span>
        <span className={darkMode ? 'text-gray-500' : 'text-slate-400'}>Supports #HEX, RGB, HSL</span>
      </label>
      
      <div className="relative flex items-center">
        {/* Color picker box */}
        <div className={`absolute left-3 w-8 h-8 rounded-lg overflow-hidden border shadow-inner flex items-center justify-center transition hover:scale-105 ${
          darkMode ? 'border-gray-700/60' : 'border-slate-300'
        }`}>
          <input 
            type="color" 
            value={normalizedHex} 
            onChange={handlePickerChange}
            aria-label="Color picker input"
            className="absolute inset-0 w-[150%] h-[150%] -translate-x-[15%] -translate-y-[15%] cursor-pointer border-0 bg-transparent"
          />
        </div>
        
        {/* Text Input */}
        <input
          id="base-color-input"
          type="text"
          value={localInput}
          onChange={handleTextChange}
          placeholder="e.g. #3B82F6 or rgb(59, 130, 246)"
          className={`w-full pl-14 pr-24 py-3 border rounded-xl font-mono text-sm tracking-wide focus:outline-none transition-all duration-200 ${
            darkMode 
              ? 'bg-gray-900/60 text-white focus:ring-2 focus:ring-blue-500/20' 
              : 'bg-white text-slate-900 focus:ring-2 focus:ring-blue-500/10'
          } ${
            format === 'invalid' 
              ? 'border-rose-500/50 focus:border-rose-500' 
              : darkMode 
                ? 'border-gray-700/60 focus:border-blue-500/60' 
                : 'border-slate-300 focus:border-blue-500/60'
          }`}
        />
        
        {/* Badge details */}
        <div className="absolute right-3 flex items-center gap-1.5">
          {getFormatBadge()}
        </div>
      </div>
    </div>
  );
};
