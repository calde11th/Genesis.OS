import React, { useState, useEffect } from 'react';
import { generateUGCStrategy, generateOracleScript } from '../services/geminiService';
import { Client, Project, Task, StrategyFoundation } from '../types';

const StrategyBoard: React.FC = () => {
  // Data State
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'CALENDAR' | 'STRATEGY_DECK'>('CALENDAR');
  const [isCreatingClient, setIsCreatingClient] = useState(false);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newProjectData, setNewProjectData] = useState({ name: '', niche: '', goal: '' });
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
      niche: newProjectData.niche,
      goal: newProjectData.goal,
      tasks: [],
      createdAt: Date.now()
    };

    setClients(clients.map(c => {
      if (c.id === selectedClientId) {
        return { ...c, projects: [...c.projects, newProject] };
      }
      return c;
    }));

    setNewProjectData({ name: '', niche: '', goal: '' });
    setIsCreatingProject(false);
    setSelectedProjectId(newProject.id);
  };

  const generateTasksForProject = async () => {
    if (!selectedProject) return;
    setLoading(true);
    try {
      // Return { foundation, calendar }
      const data = await generateUGCStrategy(selectedProject.niche, selectedProject.goal, duration);
      
      if (!data || !data.calendar || !Array.isArray(data.calendar)) {
        console.error("Invalid data format received from AI", data);
        alert("The Strategy Agent returned incomplete data. Please try again.");
        return;
      }

      const newTasks: Task[] = data.calendar.map(s => ({
        ...s,
        id: Math.random().toString(36).substr(2, 9),
        completed: false
      }));

      updateProject(selectedProject.id, {
        tasks: [...selectedProject.tasks, ...newTasks],
        foundation: data.foundation
      });
      
      // Auto-switch to deck to show the foundation
      setActiveTab('STRATEGY_DECK');

    } catch (e) {
      console.error(e);
      alert("Error generating strategy. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateOracleScript = async (task: Task) => {
    if (!selectedProject || !selectedProject.foundation) return;
    setGeneratingScriptId(task.id);
    try {
        const script = await generateOracleScript(task, selectedProject.foundation);
        
        // Update task with script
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

  const FoundationCard = ({ title, children, colorClass = "text-gray-200" }: { title: string, children: React.ReactNode, colorClass?: string }) => (
      <div className="bg-black border border-nexus-border p-5 rounded-lg">
          <h3 className="text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-3 border-b border-gray-900 pb-2">{title}</h3>
          <div className={`text-xs font-mono whitespace-pre-wrap leading-relaxed ${colorClass}`}>
              {children}
          </div>
      </div>
  );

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
            <button 
              onClick={() => setIsCreatingClient(true)}
              className="text-nexus-gold hover:text-white text-lg leading-none"
            >
              +
            </button>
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
                    ${selectedClientId === client.id 
                      ? 'border-nexus-gold text-white bg-white/5' 
                      : 'border-transparent text-gray-500'}`}
               >
                  <span>{client.name}</span>
                  <span className="opacity-0 group-hover:opacity-100 text-[10px] bg-nexus-border px-1 rounded text-gray-400">
                    {client.projects.length}
                  </span>
               </div>
             ))}
          </div>
        </div>

        {/* Project List */}
        <div className="bg-nexus-panel border border-nexus-border rounded-lg flex flex-col h-1/2 overflow-hidden">
          <div className="p-4 border-b border-nexus-border flex justify-between items-center bg-black/20">
            <h2 className="font-mono text-gray-400 text-xs uppercase tracking-wider">
              {selectedClient ? `${selectedClient.name} / Projects` : 'Projects'}
            </h2>
            {selectedClientId && (
              <button 
                onClick={() => setIsCreatingProject(true)}
                className="text-nexus-neon hover:text-white text-lg leading-none"
              >
                +
              </button>
            )}
          </div>

          {!selectedClientId ? (
            <div className="flex-1 flex items-center justify-center text-gray-700 font-mono text-xs">
              Select a Client
            </div>
          ) : (
            <>
              {isCreatingProject && (
                 <div className="p-3 border-b border-nexus-border bg-black/40 space-y-2">
                    <input 
                      autoFocus
                      className="w-full bg-transparent border border-nexus-border p-1 text-xs text-white font-mono focus:border-nexus-neon outline-none"
                      placeholder="Project Name..."
                      value={newProjectData.name}
                      onChange={e => setNewProjectData({...newProjectData, name: e.target.value})}
                    />
                    <input 
                      className="w-full bg-transparent border border-nexus-border p-1 text-xs text-white font-mono focus:border-nexus-neon outline-none"
                      placeholder="Niche..."
                      value={newProjectData.niche}
                      onChange={e => setNewProjectData({...newProjectData, niche: e.target.value})}
                    />
                     <input 
                      className="w-full bg-transparent border border-nexus-border p-1 text-xs text-white font-mono focus:border-nexus-neon outline-none"
                      placeholder="Goal..."
                      value={newProjectData.goal}
                      onChange={e => setNewProjectData({...newProjectData, goal: e.target.value})}
                      onKeyDown={e => e.key === 'Enter' && createProject()}
                    />
                    <button onClick={createProject} className="w-full bg-nexus-neon/20 text-nexus-neon text-xs py-1 font-mono hover:bg-nexus-neon hover:text-black">
                      CREATE
                    </button>
                 </div>
              )}

              <div className="flex-1 overflow-y-auto">
                {selectedClient.projects.map(project => (
                  <div 
                    key={project.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`p-3 text-sm cursor-pointer border-l-2 font-mono hover:bg-white/5 transition-colors flex flex-col gap-1
                       ${selectedProjectId === project.id 
                         ? 'border-nexus-neon text-white bg-white/5' 
                         : 'border-transparent text-gray-500'}`}
                  >
                     <div className="flex justify-between items-center">
                       <span className="font-bold">{project.name}</span>
                       <span className="text-[9px] text-gray-600">{project.tasks.length} tasks</span>
                     </div>
                     <span className="text-[10px] truncate opacity-60">{project.goal}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: TASK BOARD */}
      <div className="flex-1 bg-nexus-panel border border-nexus-border rounded-lg flex flex-col overflow-hidden relative">
        {!selectedProject ? (
          <div className="absolute inset-0 flex items-center justify-center flex-col text-gray-700">
             <div className="text-4xl mb-4 opacity-20">▤</div>
             <p className="font-mono text-sm uppercase tracking-widest">Select a Project to Initialize</p>
          </div>
        ) : (
          <>
            {/* Project Header */}
            <div className="p-6 border-b border-nexus-border bg-black/20 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-1">
                   <h1 className="text-2xl font-bold text-white font-mono">{selectedProject.name}</h1>
                   <span className="px-2 py-0.5 rounded bg-nexus-neon/10 text-nexus-neon text-[10px] font-mono border border-nexus-neon/20 uppercase">
                     {selectedProject.niche}
                   </span>
                </div>
                <p className="text-gray-500 font-mono text-xs">OBJECTIVE: {selectedProject.goal}</p>
              </div>
              
              <div className="flex items-center gap-4">
                  {/* TABS */}
                  <div className="flex bg-black border border-nexus-border rounded overflow-hidden">
                      <button 
                        onClick={() => setActiveTab('CALENDAR')}
                        className={`px-3 py-1 text-xs font-mono uppercase transition-colors ${activeTab === 'CALENDAR' ? 'bg-white text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                      >
                          Calendar
                      </button>
                      <button 
                        onClick={() => setActiveTab('STRATEGY_DECK')}
                        className={`px-3 py-1 text-xs font-mono uppercase transition-colors ${activeTab === 'STRATEGY_DECK' ? 'bg-nexus-gold text-black font-bold' : 'text-gray-500 hover:text-nexus-gold'}`}
                      >
                          Strategy Deck
                      </button>
                  </div>

                  <div className="w-px h-6 bg-gray-800"></div>

                  <div className="flex items-center gap-2">
                      <select 
                        value={duration} 
                        onChange={(e) => setDuration(Number(e.target.value) as 15 | 30)}
                        className="bg-black border border-nexus-border text-xs text-white p-1 font-mono outline-none focus:border-nexus-neon"
                      >
                          <option value={15}>15 Days</option>
                          <option value={30}>30 Days</option>
                      </select>
                  </div>
                  <button 
                    onClick={generateTasksForProject}
                    disabled={loading}
                    className="px-6 py-2 bg-nexus-neon text-black font-bold font-mono text-xs uppercase hover:bg-white transition-colors flex items-center gap-2"
                  >
                    {loading ? (
                    <>
                        <span className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                        UGC AGENT ACTIVE...
                    </>
                    ) : (
                    <>
                        <span>+</span> GENERATE STRATEGY
                    </>
                    )}
                  </button>
              </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 overflow-y-auto p-6 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px]">
               
               {/* --- STRATEGY DECK VIEW --- */}
               {activeTab === 'STRATEGY_DECK' && (
                   <div className="max-w-4xl mx-auto space-y-8">
                       {selectedProject.foundation ? (
                           <>
                             {/* SECTION 1: CORE MOTIVATION */}
                             <div className="grid grid-cols-2 gap-4">
                                 <FoundationCard title="THE WHY (MOTIVATION)">{selectedProject.foundation.why}</FoundationCard>
                                 <FoundationCard title="THE FOR WHAT (GOAL)">{selectedProject.foundation.forWhat}</FoundationCard>
                             </div>

                             {/* SECTION 2: VALUE CANVAS */}
                             <div className="bg-nexus-panel border border-nexus-border rounded-lg p-6">
                                 <h2 className="text-nexus-neon font-mono text-sm uppercase mb-4 flex items-center gap-2">
                                     <span className="text-lg">◈</span> Value Canvas
                                 </h2>
                                 <div className="grid grid-cols-3 gap-4">
                                     <FoundationCard title="AUDIENCE" colorClass="text-gray-400">{selectedProject.foundation.valueCanvas.audience}</FoundationCard>
                                     <FoundationCard title="COMPETITION" colorClass="text-gray-400">{selectedProject.foundation.valueCanvas.competition}</FoundationCard>
                                     <FoundationCard title="PROPOSAL" colorClass="text-white font-bold">{selectedProject.foundation.valueCanvas.proposal}</FoundationCard>
                                 </div>
                             </div>

                             {/* SECTION 3: THE 4Ps */}
                             <div className="bg-nexus-panel border border-nexus-border rounded-lg p-6">
                                 <h2 className="text-nexus-gold font-mono text-sm uppercase mb-4 flex items-center gap-2">
                                     <span className="text-lg">❖</span> The 4Ps Architecture
                                 </h2>
                                 <div className="grid grid-cols-2 gap-4">
                                     <FoundationCard title="PERSONAJE (CHARACTER)">{selectedProject.foundation.fourPs.character}</FoundationCard>
                                     <FoundationCard title="PRODUCTO (PRODUCT)">{selectedProject.foundation.fourPs.product}</FoundationCard>
                                     <FoundationCard title="POSICIONAMIENTO (POSITIONING)">{selectedProject.foundation.fourPs.positioning}</FoundationCard>
                                     <FoundationCard title="PERSONALIDAD (PERSONALITY)">{selectedProject.foundation.fourPs.personality}</FoundationCard>
                                 </div>
                             </div>
                           </>
                       ) : (
                           <div className="flex flex-col items-center justify-center h-64 text-gray-600">
                               <p className="font-mono text-xs">NO STRATEGY DECK GENERATED YET</p>
                               <p className="font-mono text-[10px] mt-2 opacity-60">Click "Generate Strategy" to build the foundation.</p>
                           </div>
                       )}
                   </div>
               )}

               {/* --- CALENDAR VIEW --- */}
               {activeTab === 'CALENDAR' && (
                    <>
                    {selectedProject.tasks.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-4">
                            <p className="font-mono text-xs">NO STRATEGY DATA</p>
                            <button onClick={generateTasksForProject} className="text-nexus-neon hover:underline font-mono text-xs">
                            Initiate UGC Society Agent
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                            {selectedProject.tasks.map(task => (
                            <div 
                                key={task.id} 
                                className={`bg-black border p-4 rounded group transition-all duration-300 relative flex flex-col h-[320px]
                                ${task.completed ? 'border-nexus-success/30 opacity-60' : 'border-nexus-border hover:border-nexus-gold/50'}`}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-[10px] font-mono text-gray-500 uppercase border border-gray-800 px-1 rounded">
                                    Day {task.day} • {task.format}
                                    </span>
                                    <button 
                                    onClick={() => deleteTask(task.id)}
                                    className="text-gray-700 hover:text-nexus-error opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                    ×
                                    </button>
                                </div>
                                
                                <h3 className={`text-sm font-bold mb-2 leading-tight ${task.completed ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
                                {task.title}
                                </h3>
                                
                                <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin">
                                    <p className="text-[10px] text-nexus-gold/80 font-mono mb-2 uppercase">HOOK: "{task.hook}"</p>
                                    <p className="text-[10px] text-gray-500 font-mono whitespace-pre-wrap leading-relaxed">{task.script_outline}</p>
                                </div>

                                <div className="mt-3 pt-3 border-t border-gray-900 space-y-3">
                                    {/* ORACLE SCRIPT BUTTON */}
                                    {task.oracleScript ? (
                                        <button 
                                            onClick={() => setViewScriptId(task.id)}
                                            className="w-full py-1.5 border border-nexus-gold/50 text-nexus-gold text-[10px] font-mono uppercase hover:bg-nexus-gold hover:text-black transition-colors"
                                        >
                                            👁 VIEW ORACLE SCRIPT
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => handleGenerateOracleScript(task)}
                                            disabled={generatingScriptId === task.id || !selectedProject.foundation}
                                            className="w-full py-1.5 bg-white/5 border border-transparent text-gray-400 text-[10px] font-mono uppercase hover:border-white/20 hover:text-white transition-colors disabled:opacity-50"
                                        >
                                            {generatingScriptId === task.id ? 'GENERATING...' : '✦ GENERATE ORACLE SCRIPT'}
                                        </button>
                                    )}

                                    <div className="flex items-center gap-2">
                                        <input 
                                            type="checkbox" 
                                            checked={task.completed}
                                            onChange={() => toggleTask(task.id)}
                                            className="w-4 h-4 rounded border-gray-700 bg-black checked:bg-nexus-success checked:border-nexus-success focus:ring-0 cursor-pointer accent-nexus-success"
                                        />
                                        <span className={`text-[10px] font-mono uppercase ${task.completed ? 'text-nexus-success' : 'text-gray-600'}`}>
                                            {task.completed ? 'PUBLISHED' : 'SCHEDULED'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            ))}
                        </div>
                    )}
                    </>
               )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StrategyBoard;