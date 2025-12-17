import React, { useState, useEffect } from 'react';
import { generateUGCStrategy, generateOracleScript } from '../services/geminiService';
import { Client, Project, Task, StrategyFoundation } from '../types';

const FoundationCard = ({ title, children, colorClass = "text-gray-200" }: { title: string, children?: React.ReactNode, colorClass?: string }) => (
    <div className="bg-black border border-nexus-border p-5 rounded-lg h-full">
        <h3 className="text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-3 border-b border-gray-900 pb-2">{title}</h3>
        <div className={`text-xs font-mono whitespace-pre-wrap leading-relaxed ${colorClass}`}>
            {children}
        </div>
    </div>
);

const StrategyBoard: React.FC = () => {
  // Data State
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'CALENDAR' | 'STRATEGY_DECK' | 'AVATAR_SYSTEMS'>('CALENDAR');
  const [isCreatingClient, setIsCreatingClient] = useState(false);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  
  // Project Creation Inputs
  const [newProjectData, setNewProjectData] = useState({ name: '', why: '', forWhat: '' });
  
  const [duration, setDuration] = useState<15 | 30>(15);
  const [loading, setLoading] = useState(false);
  const [generatingScriptId, setGeneratingScriptId] = useState<string | null>(null);
  const [viewScriptId, setViewScriptId] = useState<string | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('nexus_db');
    if (saved) {
      try {
        setClients(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load DB", e);
      }
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (clients.length > 0) {
      localStorage.setItem('nexus_db', JSON.stringify(clients));
    }
  }, [clients]);

  // Derived State
  const selectedClient = clients.find(c => c.id === selectedClientId);
  const selectedProject = selectedClient?.projects.find(p => p.id === selectedProjectId);

  // Actions
  const createClient = () => {
    if (!newClientName.trim()) return;
    const newClient: Client = {
      id: Date.now().toString(),
      name: newClientName,
      projects: [],
      createdAt: Date.now()
    };
    setClients([...clients, newClient]);
    setNewClientName('');
    setIsCreatingClient(false);
    setSelectedClientId(newClient.id);
  };

  const createProject = () => {
    if (!selectedClientId || !newProjectData.name.trim()) return;
    const newProject: Project = {
      id: Date.now().toString(),
      name: newProjectData.name,
      niche: "UGC Society",
      goal: newProjectData.forWhat,
      tasks: [],
      createdAt: Date.now()
    };

    setClients(clients.map(c => {
      if (c.id === selectedClientId) {
        return { ...c, projects: [...c.projects, newProject] };
      }
      return c;
    }));
    
    setIsCreatingProject(false);
    setSelectedProjectId(newProject.id);
  };

  const generateTasksForProject = async () => {
    if (!selectedProject) return;
    
    const whyInput = newProjectData.why || "To build a personal brand";
    const forWhatInput = newProjectData.forWhat || "To sell high ticket coaching";

    setLoading(true);
    try {
      const data = await generateUGCStrategy(whyInput, forWhatInput, duration);
      
      if (!data || !data.calendar || !Array.isArray(data.calendar)) {
        alert("Avatar Architect returned incomplete data.");
        return;
      }

      const newTasks: Task[] = data.calendar.map(s => ({
        ...s,
        id: Math.random().toString(36).substr(2, 9),
        title: `Day ${s.day}: ${s.format}`,
        script_outline: s.content_plan,
        completed: false
      }));

      updateProject(selectedProject.id, {
        tasks: [...selectedProject.tasks, ...newTasks],
        foundation: data.foundation,
        goal: data.foundation.forWhat
      });
      
      setActiveTab('STRATEGY_DECK');

    } catch (e) {
      console.error(e);
      alert("Error generating strategy.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateOracleScript = async (task: Task) => {
    if (!selectedProject || !selectedProject.foundation) return;
    setGeneratingScriptId(task.id);
    try {
        const script = await generateOracleScript(task, selectedProject.foundation);
        const updatedTasks = selectedProject.tasks.map(t => 
            t.id === task.id ? { ...t, oracleScript: script } : t
        );
        updateProject(selectedProject.id, { tasks: updatedTasks });
        setViewScriptId(task.id);
    } catch (e) {
        console.error("Script gen failed", e);
    } finally {
        setGeneratingScriptId(null);
    }
  };

  const updateProject = (projectId: string, updates: Partial<Project>) => {
    if (!selectedClientId) return;
    setClients(clients.map(c => {
      if (c.id === selectedClientId) {
        return {
          ...c,
          projects: c.projects.map(p => p.id === projectId ? { ...p, ...updates } : p)
        };
      }
      return c;
    }));
  };

  const toggleTask = (taskId: string) => {
    if (!selectedProject) return;
    const updatedTasks = selectedProject.tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    updateProject(selectedProject.id, { tasks: updatedTasks });
  };

  const deleteTask = (taskId: string) => {
    if (!selectedProject) return;
    const updatedTasks = selectedProject.tasks.filter(t => t.id !== taskId);
    updateProject(selectedProject.id, { tasks: updatedTasks });
  };

  return (
    <div className="h-full flex gap-6 relative">
      {/* SCRIPT MODAL */}
      {viewScriptId && selectedProject && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-12">
              <div className="bg-nexus-panel border border-nexus-gold w-full max-w-4xl h-full flex flex-col rounded-lg shadow-2xl shadow-nexus-gold/10">
                  <div className="p-4 border-b border-nexus-border flex justify-between items-center bg-black/40">
                      <div className="flex items-center gap-3">
                          <span className="text-nexus-gold text-lg">✦</span>
                          <h2 className="font-mono text-white text-sm uppercase tracking-widest">The Oracle Script</h2>
                      </div>
                      <button onClick={() => setViewScriptId(null)} className="text-gray-500 hover:text-white">CLOSE</button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-8 font-mono text-sm leading-relaxed text-gray-300 whitespace-pre-wrap selection:bg-nexus-gold selection:text-black">
                      {selectedProject.tasks.find(t => t.id === viewScriptId)?.oracleScript}
                  </div>
                  <div className="p-4 border-t border-nexus-border bg-black/40 flex justify-end">
                      <button 
                        onClick={() => {
                            navigator.clipboard.writeText(selectedProject.tasks.find(t => t.id === viewScriptId)?.oracleScript || '');
                            setViewScriptId(null);
                        }}
                        className="px-6 py-2 bg-nexus-gold text-black font-bold font-mono text-xs uppercase hover:bg-white"
                      >
                          COPY TO CLIPBOARD
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* LEFT PANEL: DATABASE EXPLORER */}
      <div className="w-72 flex flex-col gap-4">
        {/* Client List */}
        <div className="bg-nexus-panel border border-nexus-border rounded-lg flex flex-col h-1/2 overflow-hidden">
          <div className="p-4 border-b border-nexus-border flex justify-between items-center bg-black/20">
            <h2 className="font-mono text-gray-400 text-xs uppercase tracking-wider">Clients</h2>
            <button onClick={() => setIsCreatingClient(true)} className="text-nexus-gold hover:text-white text-lg leading-none">+</button>
          </div>
          
          {isCreatingClient && (
             <div className="p-2 border-b border-nexus-border bg-black/40">
                <input 
                  autoFocus
                  className="w-full bg-transparent border border-nexus-border p-1 text-xs text-white font-mono focus:border-nexus-gold outline-none"
                  placeholder="Client Name..."
                  value={newClientName}
                  onChange={e => setNewClientName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && createClient()}
                  onBlur={() => !newClientName && setIsCreatingClient(false)}
                />
             </div>
          )}

          <div className="flex-1 overflow-y-auto">
             {clients.map(client => (
               <div 
                 key={client.id}
                 onClick={() => { setSelectedClientId(client.id); setSelectedProjectId(null); }}
                 className={`p-3 text-sm cursor-pointer border-l-2 font-mono hover:bg-white/5 transition-colors flex justify-between group
                    ${selectedClientId === client.id ? 'border-nexus-gold text-white bg-white/5' : 'border-transparent text-gray-500'}`}
               >
                  <span>{client.name}</span>
                  <span className="opacity-0 group-hover:opacity-100 text-[10px] bg-nexus-border px-1 rounded text-gray-400">{client.projects.length}</span>
               </div>
             ))}
          </div>
        </div>

        {/* Project List */}
        <div className="bg-nexus-panel border border-nexus-border rounded-lg flex flex-col h-1/2 overflow-hidden">
          <div className="p-4 border-b border-nexus-border flex justify-between items-center bg-black/20">
            <h2 className="font-mono text-gray-400 text-xs uppercase tracking-wider">UGC Campaigns</h2>
            {selectedClientId && <button onClick={() => setIsCreatingProject(true)} className="text-nexus-neon hover:text-white text-lg leading-none">+</button>}
          </div>

          {!selectedClientId ? (
            <div className="flex-1 flex items-center justify-center text-gray-700 font-mono text-xs">Select a Client</div>
          ) : (
            <>
              {isCreatingProject && (
                 <div className="p-3 border-b border-nexus-border bg-black/40 space-y-2">
                    <input 
                      autoFocus
                      className="w-full bg-transparent border border-nexus-border p-1 text-xs text-white font-mono focus:border-nexus-neon outline-none"
                      placeholder="Campaign Name..."
                      value={newProjectData.name}
                      onChange={e => setNewProjectData({...newProjectData, name: e.target.value})}
                    />
                     <button onClick={createProject} className="w-full bg-nexus-neon/20 text-nexus-neon text-xs py-1 font-mono hover:bg-nexus-neon hover:text-black">CREATE CAMPAIGN</button>
                 </div>
              )}

              <div className="flex-1 overflow-y-auto">
                {selectedClient.projects.map(project => (
                  <div 
                    key={project.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`p-3 text-sm cursor-pointer border-l-2 font-mono hover:bg-white/5 transition-colors flex flex-col gap-1
                       ${selectedProjectId === project.id ? 'border-nexus-neon text-white bg-white/5' : 'border-transparent text-gray-500'}`}
                  >
                     <div className="flex justify-between items-center">
                       <span className="font-bold">{project.name}</span>
                       <span className="text-[9px] text-gray-600">{project.tasks.length}</span>
                     </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: UGC SOCIETY BOARD */}
      <div className="flex-1 bg-nexus-panel border border-nexus-border rounded-lg flex flex-col overflow-hidden relative">
        {!selectedProject ? (
          <div className="absolute inset-0 flex items-center justify-center flex-col text-gray-700">
             <div className="text-4xl mb-4 opacity-20">⚡</div>
             <p className="font-mono text-sm uppercase tracking-widest">Select a Campaign</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-6 border-b border-nexus-border bg-black/20 flex justify-between items-center">
              <div className="flex flex-col gap-1">
                 <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-3">
                     {selectedProject.name}
                     {selectedProject.foundation && <span className="text-[10px] bg-nexus-gold/20 text-nexus-gold border border-nexus-gold/50 px-2 py-0.5 rounded">UGC SOCIETY ACTIVE</span>}
                 </h1>
              </div>
              
              <div className="flex items-center gap-4">
                  <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
                      {(['CALENDAR', 'STRATEGY_DECK', 'AVATAR_SYSTEMS'] as const).map(tab => (
                          <button
                              key={tab}
                              onClick={() => setActiveTab(tab)}
                              className={`px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider rounded transition-all ${
                                  activeTab === tab ? 'bg-white/10 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                              }`}
                          >
                              {tab.replace('_', ' ')}
                          </button>
                      ))}
                  </div>
                  {!selectedProject.foundation ? (
                      <div className="flex items-center gap-2">
                          <select 
                              className="bg-black border border-nexus-border text-xs text-gray-400 p-1.5 rounded font-mono"
                              value={duration}
                              onChange={(e) => setDuration(Number(e.target.value) as 15|30)}
                          >
                              <option value={15}>15 DAYS</option>
                              <option value={30}>30 DAYS</option>
                          </select>
                          <button 
                              onClick={generateTasksForProject}
                              disabled={loading}
                              className="bg-nexus-gold/20 border border-nexus-gold text-nexus-gold text-[10px] font-bold px-4 py-2 rounded uppercase hover:bg-nexus-gold hover:text-black transition-colors"
                          >
                              {loading ? 'INITIALIZING...' : 'INITIALIZE STRATEGY'}
                          </button>
                      </div>
                  ) : (
                       <div className="text-[10px] text-gray-500 font-mono uppercase border border-white/10 px-3 py-1 rounded">
                           Campaign Active
                       </div>
                  )}
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-black/10">
                {activeTab === 'CALENDAR' && (
                    <div className="space-y-4">
                        {selectedProject.tasks.length === 0 ? (
                             <div className="text-center py-20 opacity-30">
                                 <div className="text-4xl mb-2">🗓</div>
                                 <p className="font-mono text-xs uppercase">No Calendar Generated</p>
                             </div>
                        ) : (
                            selectedProject.tasks.map(task => (
                                <div key={task.id} className="bg-black/40 border border-white/5 p-4 rounded-lg flex gap-4 group hover:border-nexus-border transition-colors">
                                    <div className="flex flex-col items-center gap-2 pt-1">
                                        <button 
                                            onClick={() => toggleTask(task.id)}
                                            className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${task.completed ? 'bg-nexus-success border-nexus-success' : 'border-gray-600 hover:border-nexus-success'}`}
                                        >
                                            {task.completed && <span className="text-black text-[10px]">✓</span>}
                                        </button>
                                        <span className="text-[9px] font-mono text-gray-600">D{task.day}</span>
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex justify-between items-start">
                                            <h3 className={`font-mono text-xs text-gray-200 ${task.completed ? 'line-through opacity-50' : ''}`}>
                                                <span className="text-nexus-gold mr-2">[{task.format}]</span>
                                                {task.hook}
                                            </h3>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleGenerateOracleScript(task)} className="text-[10px] text-nexus-neon border border-nexus-neon/30 px-2 py-1 rounded hover:bg-nexus-neon hover:text-black">
                                                    {generatingScriptId === task.id ? 'WRITING...' : task.oracleScript ? 'VIEW SCRIPT' : 'GENERATE SCRIPT'}
                                                </button>
                                                <button onClick={() => deleteTask(task.id)} className="text-gray-600 hover:text-red-500">×</button>
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-400 font-mono leading-relaxed pl-2 border-l border-white/10">{task.script_outline}</p>
                                        <div className="flex gap-2">
                                            <span className="text-[9px] bg-white/5 text-gray-500 px-2 py-0.5 rounded font-mono border border-white/5">
                                                SEO: {task.seo_hacks}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'STRATEGY_DECK' && selectedProject.foundation && (
                    <div className="grid grid-cols-2 gap-4 h-full">
                        <div className="col-span-2">
                            <FoundationCard title="OFFER STATEMENT & MISSION" colorClass="text-nexus-gold">
                                {selectedProject.foundation.offerStatement}
                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div><span className="block text-gray-500 text-[9px]">WHY</span>{selectedProject.foundation.why}</div>
                                    <div><span className="block text-gray-500 text-[9px]">FOR WHAT (GOAL)</span>{selectedProject.foundation.forWhat}</div>
                                </div>
                            </FoundationCard>
                        </div>
                        <FoundationCard title="AUDIENCE & PROPOSAL">
                            <span className="block text-nexus-neon mb-1">AUDIENCE:</span> {selectedProject.foundation.valueCanvas.audience}
                            <span className="block text-nexus-neon mt-3 mb-1">PROPOSAL:</span> {selectedProject.foundation.valueCanvas.proposal}
                            <span className="block text-gray-500 mt-3 mb-1">COMPETITION GAP:</span> {selectedProject.foundation.valueCanvas.competition}
                        </FoundationCard>
                        <FoundationCard title="THE 4 Ps">
                            <ul className="space-y-2">
                                <li><span className="text-gray-500">CHARACTER:</span> {selectedProject.foundation.fourPs.character}</li>
                                <li><span className="text-gray-500">PRODUCT:</span> {selectedProject.foundation.fourPs.product}</li>
                                <li><span className="text-gray-500">POSITIONING:</span> {selectedProject.foundation.fourPs.positioning}</li>
                                <li><span className="text-gray-500">PERSONALITY:</span> {selectedProject.foundation.fourPs.personality}</li>
                            </ul>
                        </FoundationCard>
                    </div>
                )}
                
                {activeTab === 'STRATEGY_DECK' && !selectedProject.foundation && (
                     <div className="text-center py-20 opacity-30">Strategy Not Initialized</div>
                )}

                {activeTab === 'AVATAR_SYSTEMS' && selectedProject.foundation && (
                    <div className="space-y-4">
                        <FoundationCard title="AVATAR ENGINEERING (PSYCHOGRAPHICS)">
                            {selectedProject.foundation.avatarEngineering.description}
                        </FoundationCard>
                         <FoundationCard title="MASTER PROMPT (CONSISTENCY SEED)">
                            <div className="bg-black p-3 rounded border border-white/10 font-mono text-[10px] text-gray-400">
                                {selectedProject.foundation.avatarEngineering.masterPrompt}
                            </div>
                        </FoundationCard>
                         <FoundationCard title="LEAD MAGNET STRATEGY">
                            <span className="text-nexus-gold block mb-2">{selectedProject.foundation.leadStrategy.magnetProposal}</span>
                            <div className="text-gray-400">{selectedProject.foundation.leadStrategy.dmFlow}</div>
                        </FoundationCard>
                    </div>
                )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StrategyBoard;