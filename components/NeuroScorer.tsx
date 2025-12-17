import React, { useState } from 'react';
import { analyzeNeuroCopy } from '../services/geminiService';
import { NeuroAnalysis } from '../types';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const NeuroScorer: React.FC = () => {
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<NeuroAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const result = await analyzeNeuroCopy(text);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full gap-6">
      {/* Editor Section */}
      <div className="flex-1 flex flex-col bg-nexus-panel border border-nexus-border rounded-lg overflow-hidden">
        <div className="p-4 border-b border-nexus-border flex justify-between items-center bg-black/20">
          <h2 className="font-mono text-nexus-neon text-sm uppercase tracking-wider">NeuroGPT Input</h2>
          <button 
            onClick={handleAnalyze}
            disabled={loading}
            className={`px-4 py-1.5 text-xs font-mono uppercase tracking-widest border border-nexus-gold text-nexus-gold hover:bg-nexus-gold hover:text-black transition-colors ${loading ? 'opacity-50 cursor-wait' : ''}`}
          >
            {loading ? 'RUNNING NEUROMAP...' : 'ANALYZE'}
          </button>
        </div>
        <textarea
          className="flex-1 bg-transparent p-6 text-gray-300 font-mono text-sm focus:outline-none resize-none leading-relaxed"
          placeholder="// Paste copy here for Pain/Claim/Gain analysis..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      {/* Analysis Sidebar */}
      <div className="w-[500px] bg-nexus-panel border border-nexus-border rounded-lg flex flex-col overflow-hidden">
        <div className="p-4 border-b border-nexus-border flex justify-between">
          <h2 className="font-mono text-gray-400 text-sm uppercase tracking-wider">Diagnostic Report</h2>
           {analysis && <span className="text-nexus-gold font-mono text-sm font-bold">{analysis.score}/490</span>}
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {analysis ? (
            <>
              {/* Score Chart */}
              <div className="grid grid-cols-2 gap-4">
                  <div className="h-32 w-full relative">
                     <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart 
                          innerRadius="70%" 
                          outerRadius="100%" 
                          barSize={8} 
                          data={[{ name: 'Score', value: (analysis.score / 490) * 100, fill: analysis.score > 350 ? '#10b981' : '#fbbf24' }]} 
                          startAngle={180} 
                          endAngle={0}
                        >
                          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                          <RadialBar background dataKey="value" cornerRadius={30} />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pt-6">
                        <span className="text-2xl font-bold text-white font-mono">{analysis.score}</span>
                        <span className="text-[10px] text-gray-500 font-mono uppercase">Total Points</span>
                      </div>
                  </div>
                  
                  <div className="space-y-2 text-[10px] font-mono">
                      <div className="flex justify-between text-gray-400"><span>PAIN</span> <span className="text-white">{analysis.scores.pain}/40</span></div>
                      <div className="flex justify-between text-gray-400"><span>CLAIMS</span> <span className="text-white">{analysis.scores.claims}/40</span></div>
                      <div className="flex justify-between text-gray-400"><span>GAIN</span> <span className="text-white">{analysis.scores.gain}/40</span></div>
                      <div className="w-full h-px bg-gray-800 my-1"></div>
                      <div className="flex justify-between text-nexus-neon"><span>NEURO SCORING</span> <span>{analysis.scores.neuro_scoring}/240</span></div>
                  </div>
              </div>

              {/* NEUROMAP */}
              <div className="space-y-4">
                <h3 className="text-xs text-nexus-gold font-mono uppercase border-b border-gray-800 pb-1">NeuroMap Breakdown</h3>
                <div className="grid grid-cols-1 gap-3">
                    <div className="bg-black/40 p-3 rounded border-l-2 border-red-500">
                        <span className="text-[9px] text-red-500 uppercase block mb-1">PAIN DETECTED</span>
                        <p className="text-xs text-gray-300 font-mono leading-tight">{analysis.neuromap.pain}</p>
                    </div>
                    <div className="bg-black/40 p-3 rounded border-l-2 border-blue-500">
                        <span className="text-[9px] text-blue-500 uppercase block mb-1">CLAIMS</span>
                        <p className="text-xs text-gray-300 font-mono leading-tight">{analysis.neuromap.claims}</p>
                    </div>
                    <div className="bg-black/40 p-3 rounded border-l-2 border-green-500">
                        <span className="text-[9px] text-green-500 uppercase block mb-1">GAIN (Value - Cost)</span>
                        <p className="text-xs text-gray-300 font-mono leading-tight">{analysis.neuromap.gain}</p>
                    </div>
                </div>
              </div>

              {/* Biases */}
              <div>
                <h3 className="text-xs text-nexus-gold font-mono uppercase mb-2">Cognitive Biases Active</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.biases_detected.map((b, i) => (
                    <span key={i} className="px-2 py-1 bg-white/5 text-[10px] text-gray-400 font-mono rounded border border-white/10">
                        {b}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h3 className="text-xs text-nexus-gold font-mono uppercase mb-2">Tactical Upgrades</h3>
                <ul className="space-y-2">
                  {analysis.recommendations.map((s, i) => (
                    <li key={i} className="text-xs text-gray-400 border-l border-nexus-border pl-2 hover:border-nexus-gold transition-colors">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Improved Version */}
              {analysis.improvedVersion && (
                <div className="pt-4 border-t border-nexus-border">
                  <h3 className="text-xs text-nexus-success font-mono uppercase mb-2">Neuro-Optimized Rewrite</h3>
                  <div className="text-xs text-gray-300 bg-black/40 p-4 rounded border border-nexus-success/20 font-mono whitespace-pre-wrap">
                    {analysis.improvedVersion}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-600 font-mono text-xs text-center">
              AWAITING INPUT DATA...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NeuroScorer;