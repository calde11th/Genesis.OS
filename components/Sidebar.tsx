import React from 'react';
import { ModuleType } from '../types';

interface SidebarProps {
  currentModule: ModuleType;
  setModule: (m: ModuleType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentModule, setModule }) => {
  const items = [
    { id: ModuleType.DASHBOARD, label: 'NEXUS HUB', icon: '◈' },
    { id: ModuleType.STRATEGY, label: 'STRATEGY GRID', icon: '▤' },
    { id: ModuleType.NEURO_SCORING, label: 'NEURO AUDIT', icon: '◎' },
    { id: ModuleType.LUXE_VISUAL, label: 'LUXE STUDIO', icon: '✦' },
    { id: ModuleType.CINE_AI, label: 'CINE SCRIPT', icon: '▷' },
  ];

  return (
    <div className="w-64 border-r border-nexus-border bg-nexus-black flex flex-col h-full fixed left-0 top-0 z-20">
      <div className="p-6 border-b border-nexus-border">
        <h1 className="text-xl font-bold tracking-widest text-white font-mono">
          GENESIS<span className="text-nexus-gold">.OS</span>
        </h1>
        <p className="text-xs text-gray-500 mt-1 font-mono">SYSTEM ONLINE</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setModule(item.id)}
                className={`w-full flex items-center px-6 py-3 text-sm font-mono tracking-wide transition-all duration-200 border-l-2
                  ${currentModule === item.id 
                    ? 'border-nexus-gold text-nexus-gold bg-nexus-gold/5' 
                    : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                <span className="mr-3 text-lg opacity-80">{item.icon}</span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-6 border-t border-nexus-border">
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 rounded-full bg-nexus-success animate-pulse"></div>
          <span className="text-xs text-nexus-success font-mono">API CONNECTED</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;