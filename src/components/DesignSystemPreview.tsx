import React from 'react';
import type { ColorStop } from '../utils/colorUtils';
import { Layout, Bell, ShieldAlert, Sparkles, ArrowRight, User } from 'lucide-react';

interface DesignSystemPreviewProps {
  stops: ColorStop[];
  darkMode: boolean;
}

export const DesignSystemPreview: React.FC<DesignSystemPreviewProps> = ({ stops, darkMode }) => {
  // Find appropriate stops for design tokens
  const s50 = stops.find(s => s.stop === 50)?.hex || '#eff6ff';
  const s100 = stops.find(s => s.stop === 100)?.hex || '#dbeafe';
  const s200 = stops.find(s => s.stop === 200)?.hex || '#bfdbfe';
  const s500 = stops.find(s => s.stop === 500)?.hex || '#3b82f6';
  const s600 = stops.find(s => s.stop === 600)?.hex || '#2563eb';
  const s700 = stops.find(s => s.stop === 700)?.hex || '#1d4ed8';
  const s800 = stops.find(s => s.stop === 800)?.hex || '#1e40af';
  const s950 = stops.find(s => s.stop === 950)?.hex || '#172554';

  // Determine text color for 600 button
  const contrast600White = stops.find(s => s.stop === 600)?.contrastWhite || 4.5;
  const btn600Text = contrast600White >= 4.5 ? '#ffffff' : '#0f172a';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Interactive UI components showcase */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'glass-panel border-gray-800/60 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div>
          <h4 className={`text-base font-bold transition-colors ${darkMode ? 'text-gray-200' : 'text-slate-800'}`}>
            Interactive Components
          </h4>
          <p className={`text-xs mt-1 transition-colors ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>
            Live demonstration of buttons, alerts, and badges mapped to generated stops.
          </p>
        </div>

        {/* Buttons Section */}
        <div className="flex flex-col gap-3 mt-6">
          <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-slate-400'}`}>
            Buttons & Hover States
          </span>
          <div className="flex flex-wrap gap-3">
            {/* Primary Action */}
            <button 
              className="px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-lg focus:outline-none focus:ring-2 cursor-pointer font-outfit"
              style={{ 
                backgroundColor: s600, 
                color: btn600Text,
                boxShadow: `0 4px 12px ${s600}30`,
                outlineColor: s200
              }}
            >
              Primary Action
            </button>

            {/* Outlined Action */}
            <button 
              className={`px-4 py-2.5 rounded-xl font-medium text-sm border transition-all duration-200 active:scale-98 focus:outline-none cursor-pointer font-outfit ${
                darkMode ? 'hover:bg-gray-800/40' : 'hover:bg-slate-50'
              }`}
              style={{ 
                borderColor: s500, 
                color: s500 
              }}
            >
              Secondary Outline
            </button>

            {/* Light/Ghost Action */}
            <button 
              className="px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 hover:opacity-90 active:scale-98 cursor-pointer font-outfit"
              style={{ 
                backgroundColor: s100, 
                color: s800 
              }}
            >
              Ghost Light
            </button>
          </div>
        </div>

        {/* Alerts Section */}
        <div className="flex flex-col gap-3 mt-6">
          <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-slate-400'}`}>
            Alerts & Messaging
          </span>
          
          <div 
            className="p-4 rounded-xl border flex gap-3 items-start transition-colors"
            style={{ 
              backgroundColor: darkMode ? `${s50}12` : `${s50}30`, 
              borderColor: `${s500}35`, 
              color: darkMode ? s100 : s800
            }}
          >
            <ShieldAlert className="shrink-0 mt-0.5 animate-pulse" size={18} style={{ color: s500 }} />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold font-outfit" style={{ color: darkMode ? s200 : s700 }}>
                Action Required
              </span>
              <span className={`text-xs leading-normal ${darkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                This component uses <code className={`font-mono px-1 py-0.5 rounded text-[10px] ${darkMode ? 'bg-black/30' : 'bg-slate-100'}`}>{s500}</code> as borders and <code className={`font-mono px-1 py-0.5 rounded text-[10px] ${darkMode ? 'bg-black/30' : 'bg-slate-100'}`}>{s100}</code> for readability.
              </span>
            </div>
          </div>
        </div>

        {/* Badges Section */}
        <div className="flex flex-col gap-3 mt-6">
          <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-slate-400'}`}>
            Status Badges
          </span>
          <div className="flex flex-wrap gap-2">
            <span 
              className="px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 font-outfit"
              style={{ 
                backgroundColor: `${s500}15`, 
                color: darkMode ? s200 : s600, 
                borderColor: `${s500}30` 
              }}
            >
              <Sparkles size={11} /> Featured Stop
            </span>
            
            <span 
              className="px-2.5 py-1 rounded-full text-xs font-semibold border font-outfit"
              style={{ 
                backgroundColor: s50, 
                color: s950, 
                borderColor: s200 
              }}
            >
              Access AA
            </span>

            <span 
              className="px-2.5 py-1 rounded-full text-xs font-semibold font-outfit"
              style={{ 
                backgroundColor: s800, 
                color: '#ffffff'
              }}
            >
              High Contrast
            </span>
          </div>
        </div>
      </div>

      {/* Modern Dashboard Mockup */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'glass-panel border-gray-800/60 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div>
          <h4 className={`text-base font-bold transition-colors ${darkMode ? 'text-gray-200' : 'text-slate-800'}`}>
            Production Layout Preview
          </h4>
          <p className={`text-xs mt-1 transition-colors ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>
            Simulating a modern software dashboard using the generated color scheme.
          </p>
        </div>

        {/* Mini Layout Shell */}
        <div className={`w-full rounded-xl overflow-hidden flex flex-col shadow-2xl mt-6 border ${
          darkMode ? 'bg-gray-950/80 border-gray-800' : 'bg-slate-100 border-slate-250'
        }`}>
          {/* Header */}
          <div className={`px-4 py-3 border-b flex items-center justify-between transition-colors ${
            darkMode ? 'bg-gray-900/60 border-gray-800' : 'bg-white border-slate-250'
          }`}>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full animate-bounce" style={{ backgroundColor: s500 }} />
              <span className={`text-xs font-bold tracking-wide font-outfit ${darkMode ? 'text-gray-200' : 'text-slate-700'}`}>
                KolorBoard
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Bell size={12} className={darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-slate-400 hover:text-slate-600'} />
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                darkMode ? 'bg-gray-800 border-gray-700' : 'bg-slate-100 border-slate-300'
              }`} style={{ borderColor: s500 }}>
                <User size={10} className={darkMode ? 'text-gray-300' : 'text-slate-600'} />
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="flex h-44">
            {/* Sidebar */}
            <div className={`w-1/4 border-r p-2 flex flex-col gap-1.5 transition-colors ${
              darkMode ? 'border-gray-800 bg-gray-900/10' : 'border-slate-250 bg-slate-50/50'
            }`}>
              <div className="px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 font-outfit" style={{ backgroundColor: `${s500}15`, color: darkMode ? s200 : s600 }}>
                <Layout size={10} /> Overview
              </div>
              <div className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                darkMode ? 'text-gray-400 hover:bg-gray-850' : 'text-slate-500 hover:bg-slate-200/50'
              }`}>
                Analytics
              </div>
              <div className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                darkMode ? 'text-gray-400 hover:bg-gray-850' : 'text-slate-500 hover:bg-slate-200/50'
              }`}>
                Campaigns
              </div>
            </div>

            {/* Content area */}
            <div className={`flex-1 p-3 flex flex-col gap-3 overflow-y-auto transition-colors ${
              darkMode ? 'bg-transparent' : 'bg-white'
            }`}>
              {/* Top Metric Cards */}
              <div className="grid grid-cols-2 gap-2">
                <div className={`p-2.5 rounded-lg border flex flex-col gap-1 ${
                  darkMode ? 'border-gray-800 bg-gray-900/40' : 'border-slate-200 bg-slate-50/50'
                }`}>
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider font-outfit">Conversion</span>
                  <span className={`text-sm font-black flex items-center gap-1 font-outfit ${darkMode ? 'text-gray-100' : 'text-slate-800'}`}>
                    24.8% <span className="text-[10px] text-emerald-500 font-normal">+1.2%</span>
                  </span>
                  <div className={`w-full h-1 rounded-full overflow-hidden mt-1 ${darkMode ? 'bg-gray-800' : 'bg-slate-200'}`}>
                    <div className="h-full rounded-full" style={{ width: '75%', backgroundColor: s500 }} />
                  </div>
                </div>

                <div className={`p-2.5 rounded-lg border flex flex-col gap-1 ${
                  darkMode ? 'border-gray-800 bg-gray-900/40' : 'border-slate-200 bg-slate-50/50'
                }`}>
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider font-outfit">Revenue Rate</span>
                  <span className={`text-sm font-black font-outfit ${darkMode ? 'text-gray-100' : 'text-slate-800'}`}>
                    $14.2k
                  </span>
                  <div className={`w-full h-1 rounded-full overflow-hidden mt-1 ${darkMode ? 'bg-gray-800' : 'bg-slate-200'}`}>
                    <div className="h-full rounded-full" style={{ width: '50%', backgroundColor: s700 }} />
                  </div>
                </div>
              </div>

              {/* Promo Banner inside content */}
              <div 
                className="p-3 rounded-lg flex items-center justify-between cursor-pointer group transition-all"
                style={{ 
                  backgroundColor: s950, 
                  border: `1px solid ${s800}30` 
                }}
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-black text-white font-outfit">Upgrade Workspace</span>
                  <span className="text-[8px] text-white/70">Access unlimited accessible configurations</span>
                </div>
                <ArrowRight size={12} className="text-white transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
