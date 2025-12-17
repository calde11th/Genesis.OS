import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ArchitectChat from './components/ArchitectChat';
import NeuroScorer from './components/NeuroScorer';
import LuxeStudio from './components/LuxeStudio';
import StrategyBoard from './components/StrategyBoard';
import CineAI from './components/CineAI';
import { ModuleType } from './types';

const DashboardHome = () => (
  <div className="h-full flex items-center justify-center flex-col text-center space-y-6">
    <div className="relative">
      <div className="absolute inset-0 bg-nexus-neon blur-[100px] opacity-10 rounded-full"></div>
      <h1 className="text-6xl font-bold font-mono text-white relative z-10 tracking-tighter">
        GENESIS<span className="text-nexus-gold">.NEXUS</span>
      </h1>
    </div>
    <p className="max-w-md text-gray-500 font-mono text-sm leading-relaxed">
      ORCHESTRATING HIGH-DIMENSIONAL CONTENT WORKFLOWS.
      <br />
      SELECT A MODULE TO BEGIN INITIALIZATION.
    </p>
    <div className="grid grid-cols-3 gap-4 mt-8">
        <div className="p-4 border border-white/10 rounded bg-black/40 backdrop-blur">
            <div className="text-2xl text-nexus-gold mb-2">3.5</div>
            <div className="text-[10px] text-gray-500 uppercase">Pro Model Latency</div>
        </div>
        <div className="p-4 border border-white/10 rounded bg-black/40 backdrop-blur">
            <div className="text-2xl text-nexus-neon mb-2">ACTIVE</div>
            <div className="text-[10px] text-gray-500 uppercase">Neural Engine</div>
        </div>
        <div className="p-4 border border-white/10 rounded bg-black/40 backdrop-blur">
            <div className="text-2xl text-nexus-success mb-2">SECURE</div>
            <div className="text-[10px] text-gray-500 uppercase">Data Layer</div>
        </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentModule, setCurrentModule] = useState<ModuleType>(ModuleType.DASHBOARD);

  const renderModule = () => {
    switch (currentModule) {
      case ModuleType.NEURO_SCORING:
        return <NeuroScorer />;
      case ModuleType.LUXE_VISUAL:
        return <LuxeStudio />;
      case ModuleType.STRATEGY:
        return <StrategyBoard />;
      case ModuleType.CINE_AI:
        return <CineAI />;
      case ModuleType.DASHBOARD:
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="min-h-screen bg-nexus-black text-white font-sans flex overflow-hidden">
      <Sidebar currentModule={currentModule} setModule={setCurrentModule} />
      
      <main className="flex-1 ml-64 mr-80 p-8 h-screen overflow-hidden relative">
        {/* Background Grid for aesthetics */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
        
        {/* Module Container */}
        <div className="relative z-10 h-full">
           {renderModule()}
        </div>
      </main>

      <ArchitectChat />
    </div>
  );
};

export default App;