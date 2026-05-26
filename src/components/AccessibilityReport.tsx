import React from 'react';
import type { ColorStop } from '../utils/colorUtils';
import { Info } from 'lucide-react';

interface AccessibilityReportProps {
  stops: ColorStop[];
  darkMode: boolean;
}

export const AccessibilityReport: React.FC<AccessibilityReportProps> = ({ stops, darkMode }) => {
  const getRatingBadge = (ratio: number) => {
    if (ratio >= 7.0) {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          AAA (Pass)
        </span>
      );
    }
    if (ratio >= 4.5) {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-400 border border-teal-500/30">
          AA (Pass)
        </span>
      );
    }
    if (ratio >= 3.0) {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
          Large Only
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
        Fail
      </span>
    );
  };

  return (
    <div className="w-full flex flex-col gap-6">
      
      {/* Header Info */}
      <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center transition-all ${
        darkMode ? 'glass-panel border-gray-800/60 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col gap-1">
          <h4 className={`text-base font-bold transition-colors ${darkMode ? 'text-gray-200' : 'text-slate-800'}`}>
            Accessibility Scorecard
          </h4>
          <p className={`text-xs leading-normal transition-colors ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>
            Detailed contrast analysis conforming strictly to **WCAG 2.1 standards** for relative luminance.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className={`flex items-center gap-1.5 text-xs ${darkMode ? 'text-gray-300' : 'text-slate-600'}`}>
            <span className="w-2.5 h-2.5 rounded bg-emerald-400" /> &gt;= 7.0:1 (AAA)
          </div>
          <div className={`flex items-center gap-1.5 text-xs ${darkMode ? 'text-gray-300' : 'text-slate-600'}`}>
            <span className="w-2.5 h-2.5 rounded bg-teal-400" /> &gt;= 4.5:1 (AA)
          </div>
          <div className={`flex items-center gap-1.5 text-xs ${darkMode ? 'text-gray-300' : 'text-slate-600'}`}>
            <span className="w-2.5 h-2.5 rounded bg-amber-400" /> &gt;= 3.0:1 (Large Text)
          </div>
        </div>
      </div>

      {/* Main Scorecard Table */}
      <div className={`rounded-2xl overflow-hidden border transition-all ${
        darkMode ? 'glass-panel border-gray-800/60 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-bold uppercase tracking-wider transition-all ${
                darkMode 
                  ? 'bg-gray-900/60 border-gray-800 text-gray-400' 
                  : 'bg-slate-50/80 border-slate-200 text-slate-500'
              }`}>
                <th className="py-3.5 px-5">Stop</th>
                <th className="py-3.5 px-4">Hex Code</th>
                <th className="py-3.5 px-4 text-center">White Background Ratio</th>
                <th className="py-3.5 px-4 text-center">White Contrast Rating</th>
                <th className="py-3.5 px-4 text-center">Black Background Ratio</th>
                <th className="py-3.5 px-4 text-center">Black Contrast Rating</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${darkMode ? 'divide-gray-850' : 'divide-slate-100'}`}>
              {stops.map((s) => (
                <tr key={s.stop} className={`transition-colors ${
                  darkMode ? 'hover:bg-gray-800/20 text-gray-300' : 'hover:bg-slate-50/60 text-slate-700'
                }`}>
                  {/* Stop detail */}
                  <td className={`py-3.5 px-5 font-bold ${darkMode ? 'text-gray-250' : 'text-slate-800'}`}>
                    <div className="flex items-center gap-2.5">
                      <span className="w-4 h-4 rounded-md border border-white/10" style={{ backgroundColor: s.hex }} />
                      <span>{s.stop}</span>
                    </div>
                  </td>
                  
                  {/* Hex */}
                  <td className={`py-3.5 px-4 font-mono ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>
                    {s.hex.toUpperCase()}
                  </td>

                  {/* Contrast on White */}
                  <td className="py-3.5 px-4 text-center font-semibold">
                    <span className={s.contrastWhite >= 4.5 ? 'text-emerald-500 dark:text-emerald-400' : ''}>
                      {s.contrastWhite.toFixed(2)}:1
                    </span>
                  </td>

                  {/* Rating on White */}
                  <td className="py-3.5 px-4 text-center">
                    {getRatingBadge(s.contrastWhite)}
                  </td>

                  {/* Contrast on Black */}
                  <td className="py-3.5 px-4 text-center font-semibold">
                    <span className={s.contrastBlack >= 4.5 ? 'text-emerald-500 dark:text-emerald-400' : ''}>
                      {s.contrastBlack.toFixed(2)}:1
                    </span>
                  </td>

                  {/* Rating on Black */}
                  <td className="py-3.5 px-4 text-center">
                    {getRatingBadge(s.contrastBlack)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Info Box */}
      <div className={`p-4 rounded-xl border text-xs flex gap-3 leading-relaxed transition-all ${
        darkMode 
          ? 'border-blue-500/20 bg-blue-500/5 text-blue-400/90' 
          : 'border-blue-200 bg-blue-50/40 text-blue-800'
      }`}>
        <Info className="shrink-0 mt-0.5" size={16} />
        <div className="flex flex-col gap-1">
          <span className="font-bold font-outfit">Understanding Readability:</span>
          <span>
            According to WCAG standards, **Normal Text** (less than 18pt or 14pt bold) requires at least **4.5:1** contrast. **Large Text** (18pt+ or 14pt+ bold) requires at least **3.0:1** contrast. Use the **Accessible Mode** generator (in the settings panel) to automatically tune these swatches so they meet these standards natively!
          </span>
        </div>
      </div>

    </div>
  );
};
