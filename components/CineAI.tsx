import React, { useState } from 'react';
import { generateCineTable } from '../services/geminiService';
import { CineScene } from '../types';

const CineAI: React.FC = () => {
  const [inputs, setInputs] = useState({ script: '', masterBlock: '' });
  const [scenes, setScenes] = useState<CineScene[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!inputs.script || !inputs.masterBlock) {
        alert("Omnilook Error: Script and Master Block are mandatory.");
        return;
    }
    setLoading(true);
    try {
      const result = await generateCineTable(inputs.script, inputs.masterBlock);
      setScenes(result);
    } catch (e) {
      console.error(e);
      alert('Failed to generate production table. Ensure Master Block is defined.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Input Section */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl grid grid-cols-2 gap-8 shadow-2xl relative overflow-hidden group">
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-nexus-neon/5 rounded-full blur-[40px] pointer-events-none"></div>

        <div className="space-y-3">
            <label className="text-xs text-nexus-neon font-mono uppercase tracking-widest flex items-center gap-2">
                <span>📄</span> Raw Script (Dialogue/Action)
            </label>
            <textarea
                className="w-full h-40 bg-black/20 border border-white/10 text-gray-300 p-4 font-mono text-xs focus:border-nexus-neon/50 focus:bg-black/40 outline-none rounded-lg resize-none transition-all duration-300 placeholder:text-gray-600"
                placeholder={`e.g.\n00:00 [VO]: Welcome to the future of content.\n00:05 [Action]: Hero walks into the neon light.`}
                value={inputs.script}
                onChange={e => setInputs({...inputs, script: e.target.value})}
            />
        </div>
        <div className="space-y-3 relative">
            <label className="text-xs text-nexus-gold font-mono uppercase tracking-widest flex items-center gap-2">
                <span>🔒</span> Master Block (Omnilook Core)
            </label>
            <div className="absolute top-0 right-0 text-[9px] text-gray-500 font-mono uppercase">MUST BE STATIC & DETAILED</div>
            <textarea
                className="w-full h-40 bg-black/20 border border-nexus-gold/20 text-gray-300 p-4 font-mono text-xs focus:border-nexus-gold/50 focus:bg-black/40 outline-none rounded-lg resize-none transition-all duration-300 placeholder:text-gray-600"
                placeholder={`[AGE, ETHNICITY, SKIN TEXTURE, HAIR, EXACT OUTFIT]\ne.g. 25yo woman, Japanese-Brazilian, hyper-realistic skin texture, platinum bob cut, wearing a structured matte black blazer...`}
                value={inputs.masterBlock}
                onChange={e => setInputs({...inputs, masterBlock: e.target.value})}
            />
        </div>
        <div className="col-span-2 flex justify-end pt-2">
            <button 
                onClick={handleGenerate}
                disabled={loading}
                className="px-10 py-3 bg-nexus-neon/10 border border-nexus-neon/40 text-nexus-neon font-mono text-xs uppercase tracking-[0.2em] hover:bg-nexus-neon hover:text-black hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all duration-300 rounded-lg group/btn relative overflow-hidden"
            >
                <span className="relative z-10">{loading ? 'DIRECTING SCENES...' : 'GENERATE PRODUCTION TABLE (VEO 3.1)'}</span>
                {loading && <div className="absolute inset-0 bg-white/10 animate-pulse"></div>}
            </button>
        </div>
      </div>

      {/* Output Table */}
      <div className="flex-1 bg-white/[0.02] backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
         <div className="p-5 bg-white/5 border-b border-white/10 flex justify-between items-center backdrop-blur-xl">
            <h2 className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-nexus-neon"></span> Production Grid
            </h2>
            {scenes.length > 0 && (
                <span className="text-[10px] text-nexus-success bg-nexus-success/10 border border-nexus-success/20 px-2 py-1 rounded font-mono uppercase tracking-wider">
                    Ready for Export
                </span>
            )}
         </div>
         
         <div className="flex-1 overflow-auto custom-scrollbar">
             <table className="w-full text-left border-collapse">
                 <thead className="sticky top-0 z-10 bg-[#0a0a0a] shadow-lg">
                     <tr className="border-b border-white/10 text-[10px] text-gray-500 font-mono uppercase tracking-wider">
                         <th className="p-4 w-24 bg-[#0a0a0a]">Time</th>
                         <th className="p-4 w-64 bg-[#0a0a0a]">Voiceover (Guion)</th>
                         <th className="p-4 bg-[#0a0a0a]">Image Prompt (Midjourney v6 - Omnilook)</th>
                         <th className="p-4 bg-[#0a0a0a]">Animation Prompt (Veo - LipSync)</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-white/5">
                     {scenes.map((scene, idx) => (
                         <tr key={idx} className="hover:bg-white/5 transition-colors group">
                             <td className="p-4 text-xs font-mono text-nexus-neon align-top pt-6">{scene.time}</td>
                             <td className="p-4 text-xs font-mono text-gray-300 align-top italic pt-6 leading-relaxed max-w-xs">
                                "{scene.voiceover}"
                             </td>
                             <td className="p-4 text-[10px] font-mono text-gray-400 align-top leading-relaxed relative max-w-md pt-6">
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => navigator.clipboard.writeText(scene.image_prompt)}
                                        className="text-[9px] border border-nexus-gold text-nexus-gold px-2 py-1 rounded uppercase hover:bg-nexus-gold hover:text-black transition-colors"
                                    >
                                        Copy MJ
                                    </button>
                                </div>
                                <span className="text-nexus-gold/60">{scene.image_prompt.split(' ').slice(0, 5).join(' ')}...</span>
                                {scene.image_prompt}
                             </td>
                             <td className="p-4 text-[10px] font-mono text-gray-400 align-top leading-relaxed relative max-w-md pt-6">
                                 <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => navigator.clipboard.writeText(scene.animation_prompt)}
                                        className="text-[9px] border border-nexus-neon text-nexus-neon px-2 py-1 rounded uppercase hover:bg-nexus-neon hover:text-black transition-colors"
                                    >
                                        Copy Veo
                                    </button>
                                </div>
                                <span className="text-nexus-neon/60 block mb-1">
                                    {scene.animation_prompt.includes('speaks the line') ? '[LIP-SYNC ACTIVE]' : ''}
                                </span>
                                {scene.animation_prompt}
                             </td>
                         </tr>
                     ))}
                     {scenes.length === 0 && !loading && (
                         <tr>
                             <td colSpan={4} className="p-20 text-center text-gray-600 font-mono text-xs uppercase tracking-widest">
                                 Awaiting Director Input...
                             </td>
                         </tr>
                     )}
                 </tbody>
             </table>
         </div>
      </div>
    </div>
  );
};

export default CineAI;