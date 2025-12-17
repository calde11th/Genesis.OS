import React from 'react';
import { ModuleType, Language } from '../types';

interface SidebarProps {
  currentModule: ModuleType;
  setModule: (m: ModuleType) => void;
  language: Language;
  setLanguage: (l: Language) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentModule, setModule, language, setLanguage }) => {
  const items = [
    { id: ModuleType.DASHBOARD, label: language === 'ES' ? 'STUDIO HUB' : 'STUDIO HUB', icon: '◈' },
    { id: ModuleType.STRATEGY, label: language === 'ES' ? 'ESTRATEGIA ALPHA' : 'ALPHA STRATEGY', icon: '▤' },
    { id: ModuleType.ALPHA_MAGNET, label: language === 'ES' ? 'ALPHA MAGNET' : 'ALPHA MAGNET', icon: '⚡' },
    { id: ModuleType.ORACLE_SCRIPT, label: language === 'ES' ? 'THE ORACLE' : 'THE ORACLE', icon: '✦' },
    { id: ModuleType.NEURO_SCORING, label: language === 'ES' ? 'NEURO GPT' : 'NEURO GPT', icon: '◎' },
    { id: ModuleType.LUXE_VISUAL, label: language === 'ES' ? 'LUXE VISUAL' : 'LUXE VISUAL', icon: '❖' },
    { id: ModuleType.CINE_AI, label: language === 'ES' ? 'CINE DIRECTOR' : 'CINE DIRECTOR', icon: '▷' },
  ];

  return (
    <div className="w-72 border-r border-white/5 bg-nexus-black/90 backdrop-blur-xl flex flex-col h-full fixed left-0 top-0 z-20 shadow-2xl">
      <div className="p-8 border-b border-white/5 flex flex-col gap-2">
        <h1 className="text-xl font-bold tracking-[0.2em] text-white font-mono">
          THE SILENT<span className="text-nexus-gold">.</span>
        </h1>
        <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-nexus-success animate-pulse"></span>
            <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
                v2.1 SYSTEM ONLINE
            </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {items.map((item) => (
            <button
            key={item.id}
            onClick={() => setModule(item.id)}
            className={`w-full flex items-center px-4 py-3.5 text-xs font-mono tracking-wider transition-all duration-300 rounded-lg group relative overflow-hidden
                ${currentModule === item.id 
                ? 'text-white bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.05)]' 
                : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
            >
            {/* Active Indicator */}
            {currentModule === item.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-nexus-gold"></div>
            )}
            
            <span className={`mr-4 text-lg transition-transform duration-300 ${currentModule === item.id ? 'text-nexus-gold scale-110' : 'opacity-50 group-hover:opacity-100 group-hover:scale-110'}`}>
                {item.icon}
            </span>
            <span className="relative z-10">{item.label}</span>
            </button>
        ))}
      </nav>

      {/* FOOTER & LANGUAGE SWITCHER */}
      <div className="p-6 border-t border-white/5 bg-black/20">
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] text-gray-500 font-mono uppercase pl-2">Language</span>
                <div className="flex gap-1">
                    <button 
                        onClick={() => setLanguage('EN')}
                        className={`px-3 py-1 text-[10px] font-mono rounded transition-colors ${language === 'EN' ? 'bg-nexus-neon text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                    >
                        EN
                    </button>
                    <button 
                        onClick={() => setLanguage('ES')}
                        className={`px-3 py-1 text-[10px] font-mono rounded transition-colors ${language === 'ES' ? 'bg-nexus-gold text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                    >
                        ES
                    </button>
                </div>
            </div>
            
            <div className="text-[9px] text-center text-gray-700 font-mono uppercase tracking-widest">
                Protected by Nexus
            </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;