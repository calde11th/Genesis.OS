import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ArchitectChat from './components/ArchitectChat';
import NeuroScorer from './components/NeuroScorer';
import LuxeStudio from './components/LuxeStudio';
import StrategyBoard from './components/StrategyBoard';
import CineAI from './components/CineAI';
import AlphaMagnet from './components/AlphaMagnet';
import OracleScript from './components/OracleScript';
import { ModuleType, Language } from './types';

interface DashboardProps {
  setModule: (m: ModuleType) => void;
}

const DashboardHome: React.FC<DashboardProps> = ({ setModule }) => {
  const modules = [
    { 
      id: ModuleType.STRATEGY, 
      label: 'UGC SOCIETY', 
      sub: 'Avatar Strategy Architect',
      img: 'http://studioboom.online/wp-content/uploads/2025/09/UGC-men.avif' 
    },
    { 
      id: ModuleType.LUXE_VISUAL, 
      label: 'LUXE PROMPT STUDIO', 
      sub: 'Hyper-Realist Visuals',
      img: 'http://studioboom.online/wp-content/uploads/2025/09/UGC-prompt-woman.avif' 
    },
    { 
      id: ModuleType.ORACLE_SCRIPT, 
      label: 'ORACLE LUXE AGENCY', 
      sub: 'Velvet Rope Scripting',
      img: 'http://studioboom.online/wp-content/uploads/2025/09/Agency-Men-business.avif' 
    },
    { 
      id: ModuleType.NEURO_SCORING, 
      label: 'NEURO SCORING', 
      sub: 'Psychographic Analysis',
      img: 'http://studioboom.online/wp-content/uploads/2025/12/Neuro-score.avif' 
    },
    { 
      id: ModuleType.CINE_AI, 
      label: 'CINE AI DIRECTOR', 
      sub: 'Midjourney & Veo Workflow',
      img: 'http://studioboom.online/wp-content/uploads/2025/12/Cine-ai-director.avif' 
    },
    { 
      id: ModuleType.ALPHA_MAGNET, 
      label: 'ALPHA CONTENT', 
      sub: 'High-Ticket Lead Magnets',
      img: 'http://studioboom.online/wp-content/uploads/2025/12/calde11th_A_calm_grounded_man_in_natural_surroundings_soft_da_8f00816a-b5cb-443b-a6d8-cf0a808652bf_2.avif' 
    },
  ];

  return (
    <div className="h-full flex flex-col items-center justify-start pt-10 space-y-8 animate-fade-in overflow-y-auto custom-scrollbar pb-20">
      <div className="relative group cursor-default text-center">
        <div className="absolute inset-0 bg-nexus-neon blur-[120px] opacity-10 rounded-full group-hover:opacity-20 transition-opacity duration-1000"></div>
        <h1 className="text-5xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 relative z-10 tracking-tighter drop-shadow-2xl mb-2">
          THE SILENT<span className="text-nexus-gold">.STUDIO</span>
        </h1>
        <p className="text-gray-500 font-mono text-xs tracking-[0.3em] uppercase opacity-70">
          Neural Content Orchestration System
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl px-8">
        {modules.map((mod) => (
          <div 
            key={mod.id} 
            onClick={() => setModule(mod.id)}
            className="group relative h-64 rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-nexus-gold/40 transition-all duration-500 shadow-lg hover:shadow-nexus-gold/10"
          >
             {/* Image Layer */}
             <div className="absolute inset-0 bg-gray-900">
               <img 
                 src={mod.img} 
                 alt={mod.label}
                 className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 filter grayscale group-hover:grayscale-0"
               />
             </div>
             
             {/* Gradient Overlay */}
             <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90 group-hover:opacity-70 transition-opacity duration-500" />
             
             {/* Content */}
             <div className="absolute bottom-0 left-0 p-6 w-full transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                <div className="h-0.5 w-8 bg-nexus-gold mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100"></div>
                <h3 className="text-white font-mono text-lg tracking-wider font-bold mb-1 group-hover:text-nexus-gold transition-colors">
                  {mod.label}
                </h3>
                <p className="text-gray-400 font-mono text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-75">
                  {mod.sub}
                </p>
             </div>

             {/* Hover Border Glow */}
             <div className="absolute inset-0 border border-white/0 group-hover:border-white/10 rounded-2xl pointer-events-none transition-colors duration-500"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [currentModule, setCurrentModule] = useState<ModuleType>(ModuleType.DASHBOARD);
  const [language, setLanguage] = useState<Language>('ES');

  const renderModule = () => {
    switch (currentModule) {
      case ModuleType.NEURO_SCORING:
        return <NeuroScorer />;
      case ModuleType.LUXE_VISUAL:
        return <LuxeStudio />;
      case ModuleType.STRATEGY:
        return <StrategyBoard />;
      case ModuleType.ALPHA_MAGNET:
        return <AlphaMagnet language={language} />;
      case ModuleType.ORACLE_SCRIPT:
        return <OracleScript language={language} />;
      case ModuleType.CINE_AI:
        return <CineAI />;
      case ModuleType.DASHBOARD:
      default:
        return <DashboardHome setModule={setCurrentModule} />;
    }
  };

  return (
    <div className="min-h-screen bg-nexus-black text-white font-sans flex overflow-hidden selection:bg-nexus-neon selection:text-black">
      <Sidebar 
        currentModule={currentModule} 
        setModule={setCurrentModule} 
        language={language}
        setLanguage={setLanguage}
      />
      
      <main className="flex-1 ml-72 mr-80 p-8 h-screen overflow-hidden relative">
        {/* Background Grid for aesthetics */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff05_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,#000000_100%)] pointer-events-none"></div>
        
        {/* Module Container */}
        <div className="relative z-10 h-full animate-fade-in-up">
           {renderModule()}
        </div>
      </main>

      <ArchitectChat />
    </div>
  );
};

export default App;