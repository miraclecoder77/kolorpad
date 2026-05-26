import React, { useState } from 'react';
import { Bookmark, Trash2, FolderOpen } from 'lucide-react';
import type { Palette } from '../utils/colorUtils';

interface SavedPalettesProps {
  palettes: Palette[];
  currentPaletteId: string;
  onSave: (name: string) => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
  darkMode: boolean;
}

export const SavedPalettes: React.FC<SavedPalettesProps> = ({
  palettes,
  currentPaletteId,
  onSave,
  onLoad,
  onDelete,
  darkMode
}) => {
  const [newPaletteName, setNewPaletteName] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPaletteName.trim()) return;
    onSave(newPaletteName.trim());
    setNewPaletteName('');
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Save current palette form */}
      <form onSubmit={handleSave} className="flex flex-col gap-2">
        <label 
          htmlFor="save-palette-input" 
          className={`text-sm font-semibold transition-colors ${
            darkMode ? 'text-gray-300' : 'text-slate-700'
          }`}
        >
          Save Current Configuration
        </label>
        <div className="flex gap-2">
          <input
            id="save-palette-input"
            type="text"
            value={newPaletteName}
            onChange={(e) => setNewPaletteName(e.target.value)}
            placeholder="e.g. Sapphire Primary"
            className={`flex-1 px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${
              darkMode 
                ? 'bg-gray-900/60 border-gray-700/60 text-white focus:border-blue-500/50' 
                : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500/50'
            }`}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 transition duration-150 shrink-0 hover:shadow-lg active:scale-95 cursor-pointer font-outfit"
          >
            <Bookmark size={15} /> Save
          </button>
        </div>
      </form>

      {/* List saved palettes */}
      <div className="flex flex-col gap-3">
        <span className={`text-xs font-semibold uppercase tracking-wider ${
          darkMode ? 'text-gray-400' : 'text-slate-400'
        }`}>
          Your Library ({palettes.length})
        </span>
        
        {palettes.length === 0 ? (
          <div className={`p-6 rounded-xl border border-dashed text-center flex flex-col items-center justify-center gap-2 ${
            darkMode ? 'border-gray-800' : 'border-slate-300'
          }`}>
            <FolderOpen size={24} className={darkMode ? 'text-gray-600' : 'text-slate-400'} />
            <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-slate-400'}`}>No saved palettes yet</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
            {palettes.map((p) => {
              const baseColorStop500 = p.stops.find(s => s.stop === 500)?.hex || p.baseColor;
              const isSelected = p.id === currentPaletteId;

              return (
                <div
                  key={p.id}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-200 ${
                    isSelected 
                      ? darkMode 
                        ? 'bg-blue-500/10 border-blue-500/40' 
                        : 'bg-blue-500/5 border-blue-500/40'
                      : darkMode 
                        ? 'bg-gray-900/40 border-gray-800 hover:border-gray-700' 
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                  }`}
                >
                  <div 
                    onClick={() => onLoad(p.id)}
                    className="flex-1 flex items-center gap-3 cursor-pointer select-none"
                  >
                    {/* Circle preview */}
                    <span 
                      className={`w-5 h-5 rounded-full border shadow-inner shrink-0 ${
                        darkMode ? 'border-white/20' : 'border-slate-200'
                      }`} 
                      style={{ backgroundColor: baseColorStop500 }}
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className={`text-xs font-bold ${
                        isSelected 
                          ? 'text-blue-500 dark:text-blue-400' 
                          : darkMode 
                            ? 'text-gray-200' 
                            : 'text-slate-800'
                      }`}>
                        {p.name}
                      </span>
                      <span className={`text-[10px] font-mono flex items-center gap-1 capitalize ${
                        darkMode ? 'text-gray-500' : 'text-slate-400'
                      }`}>
                        {p.baseColor} • {p.generationMode}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onDelete(p.id)}
                    aria-label={`Delete palette ${p.name}`}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      darkMode 
                        ? 'text-gray-500 hover:text-rose-400 hover:bg-rose-500/10' 
                        : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50'
                    }`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
