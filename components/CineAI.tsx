import React, { useState } from 'react';
import { generateCineTable } from '../services/geminiService';
import { CineScene } from '../types';

const CineAI: React.FC = () => {
  const [inputs, setInputs] = useState({ script: '', masterBlock: '' });
  const [scenes, setScenes] = useState<CineScene[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!inputs.script || !inputs.masterBlock) return;
    setLoading(true);
    try {
      const result = await generateCineTable(inputs.script, inputs.masterBlock);
      setScenes(result);
    } catch (e) {
      console.error(e);
      alert('Failed to generate production table');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Input Section */}
      <div className="bg-nexus-panel border border-nexus-border p-6 rounded-lg grid grid-cols-2 gap-6">
        <div className="space-y-2">
            <label className="text-xs text-nexus-neon font-mono uppercase">Raw Script</label>
            <textarea
                className="w-full h-32 bg-black/40 border border-nexus-border text-gray-300 p-3 font-mono text-xs focus:border-nexus-neon outline-none rounded resize-none"
                placeholder="Paste the dialogue or action script here..."
                value={inputs.script}
                onChange={e => setInputs({...inputs, script: e.target.value})}
            />
        </div>
        <div className="space-y-2">
            <label className="text-xs text-nexus-gold font-mono uppercase">Master Character Block (Omnilook)</label>
            <textarea
                className="w-full h-32 bg-black/40 border border-nexus-border text-gray-300 p-3 font-mono text-xs focus:border-nexus-gold outline-none rounded resize-none"
                placeholder="Define Age, Ethnicity, Skin Texture, Hair, Exact Outfit..."
                value={inputs.masterBlock}
                onChange={e => setInputs({...inputs, masterBlock: e.target.value})}
            />
        </div>
        <div className="col-span-2 flex justify-end">
            <button 
                onClick={handleGenerate}
                disabled={loading}
                className="px-8 py-2 bg-nexus-neon/10 border border-nexus-neon text-nexus-neon font-mono text-xs uppercase hover:bg-nexus-neon hover:text-black transition-colors"
            >
                {loading ? 'GENERATING PRODUCTION TABLE...' : 'GENERATE TECH TABLE (VEO/MIDJOURNEY)'}
            </button>
        </div>
      </div>

      {/* Output Table */}
      <div className="flex-1 bg-nexus-panel border border-nexus-border rounded-lg overflow-hidden flex flex-col">
         <div className="p-4 bg-black/40 border-b border-nexus-border flex justify-between">
            <h2 className="text-xs font-mono text-gray-400 uppercase">Production Grid</h2>
            {scenes.length > 0 && <span className="text-xs text-nexus-success font-mono uppercase">READY FOR EXPORT</span>}
         </div>
         
         <div className="flex-1 overflow-auto">
             <table className="w-full text-left border-collapse">
                 <thead>
                     <tr className="border-b border-nexus-border bg-white/5 text-[10px] text-gray-500 font-mono uppercase tracking-wider">
                         <th className="p-4 w-20">Time</th>
                         <th className="p-4 w-48">Voiceover (LipSync)</th>
                         <th className="p-4">Visual Prompt (Midjourney V6)</th>
                         <th className="p-4">Animation Prompt (Veo/Gen-3)</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-nexus-border">
                     {scenes.map((scene, idx) => (
                         <tr key={idx} className="hover:bg-white/5 transition-colors group">
                             <td className="p-4 text-xs font-mono text-nexus-neon align-top">{scene.time}</td>
                             <td className="p-4 text-xs font-mono text-gray-300 align-top italic">"{scene.voiceover}"</td>
                             <td className="p-4 text-[10px] font-mono text-gray-400 align-top leading-relaxed relative">
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100">
                                    <button className="text-[9px] border border-nexus-gold text-nexus-gold px-1 rounded uppercase hover:bg-nexus-gold hover:text-black">Copy</button>
                                </div>
                                {scene.image_prompt}
                             </td>
                             <td className="p-4 text-[10px] font-mono text-gray-400 align-top leading-relaxed relative">
                                 <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100">
                                    <button className="text-[9px] border border-nexus-neon text-nexus-neon px-1 rounded uppercase hover:bg-nexus-neon hover:text-black">Copy</button>
                                </div>
                                {scene.animation_prompt}
                             </td>
                         </tr>
                     ))}
                     {scenes.length === 0 && !loading && (
                         <tr>
                             <td colSpan={4} className="p-12 text-center text-gray-600 font-mono text-xs">NO SCENES GENERATED</td>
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