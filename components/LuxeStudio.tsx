import React, { useState } from 'react';
import { generateLuxeSpec, generateImageFromSpec } from '../services/geminiService';
import { LuxeSpec } from '../types';

const LuxeStudio: React.FC = () => {
  const [config, setConfig] = useState({ subject: '', vibe: '', lighting: '' });
  const [spec, setSpec] = useState<LuxeSpec | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'IDLE' | 'GENERATING_SPEC' | 'RENDERING'>('IDLE');

  const handleGenerate = async () => {
    if (!config.subject) return;
    setLoading(true);
    setStep('GENERATING_SPEC');
    setImage(null);
    setSpec(null);
    
    try {
      const generatedSpec = await generateLuxeSpec(config.subject, config.vibe, config.lighting);
      setSpec(generatedSpec);
      
      setStep('RENDERING');
      const url = await generateImageFromSpec(generatedSpec);
      setImage(url);
    } catch (e) {
      console.error(e);
      alert('Generation failed.');
    } finally {
      setLoading(false);
      setStep('IDLE');
    }
  };

  return (
    <div className="h-full flex gap-6">
      {/* Controls */}
      <div className="w-80 flex flex-col gap-4">
        <div className="bg-nexus-panel border border-nexus-border p-6 rounded-lg space-y-6">
          <h2 className="font-mono text-nexus-gold text-sm uppercase tracking-wider mb-4 border-b border-white/5 pb-2">
            Luxe Parameters
          </h2>
          
          <div className="space-y-2">
            <label className="text-xs text-gray-500 font-mono uppercase">Subject</label>
            <input 
              type="text" 
              className="w-full bg-black/40 border border-nexus-border text-gray-200 text-sm p-2 focus:border-nexus-gold outline-none rounded-sm font-mono"
              placeholder="e.g. Matte black perfume bottle"
              value={config.subject}
              onChange={e => setConfig({...config, subject: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs text-gray-500 font-mono uppercase">Atmosphere / Vibe</label>
            <input 
              type="text" 
              className="w-full bg-black/40 border border-nexus-border text-gray-200 text-sm p-2 focus:border-nexus-gold outline-none rounded-sm font-mono"
              placeholder="e.g. Minimalist luxury, ethereal"
              value={config.vibe}
              onChange={e => setConfig({...config, vibe: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs text-gray-500 font-mono uppercase">Lighting</label>
            <input 
              type="text" 
              className="w-full bg-black/40 border border-nexus-border text-gray-200 text-sm p-2 focus:border-nexus-gold outline-none rounded-sm font-mono"
              placeholder="e.g. Soft cinematic, rim light"
              value={config.lighting}
              onChange={e => setConfig({...config, lighting: e.target.value})}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !config.subject}
            className={`w-full py-3 mt-4 bg-nexus-gold/10 border border-nexus-gold text-nexus-gold font-mono text-xs uppercase tracking-widest hover:bg-nexus-gold hover:text-black transition-all ${loading ? 'opacity-50' : ''}`}
          >
            {step === 'IDLE' ? 'INITIATE VISUAL CORE' : step === 'GENERATING_SPEC' ? 'CALCULATING PHYSICS...' : 'RENDERING 8K...'}
          </button>
        </div>

        {/* JSON Spec Display */}
        {spec && (
             <div className="bg-nexus-panel border border-nexus-border p-4 rounded-lg flex-1 overflow-auto">
                <h3 className="text-xs text-nexus-neon font-mono uppercase mb-2">Organic Physics Spec</h3>
                <div className="space-y-2 text-[10px] font-mono text-gray-400">
                    <div>
                        <span className="text-gray-600 block">LIGHTING RIG:</span>
                        {spec.global_context.lighting.quality}, {spec.global_context.lighting.direction}
                    </div>
                    <div>
                        <span className="text-gray-600 block">PALETTE:</span>
                        <div className="flex gap-1 mt-1">
                            {spec.color_palette.dominant_hex_estimates.map(color => (
                                <div key={color} className="w-3 h-3 rounded-full" style={{backgroundColor: color}}></div>
                            ))}
                        </div>
                    </div>
                     <div>
                        <span className="text-gray-600 block">OBJECTS:</span>
                        {spec.objects.map((o, i) => (
                            <div key={i} className="pl-2 border-l border-gray-800 my-1">
                                {o.label} <br/>
                                <span className="text-gray-600">{o.visual_attributes.material} | {o.visual_attributes.texture}</span>
                            </div>
                        ))}
                    </div>
                </div>
             </div>
        )}
      </div>

      {/* Output Canvas */}
      <div className="flex-1 bg-black border border-nexus-border rounded-lg flex items-center justify-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-900/20 to-transparent pointer-events-none"></div>
        
        {image ? (
          <img src={image} alt="Generated" className="max-w-full max-h-full object-contain shadow-2xl shadow-nexus-gold/10" />
        ) : (
          <div className="text-center opacity-30">
            <div className="text-6xl mb-4 font-thin text-gray-700">❖</div>
            <p className="font-mono text-xs text-gray-500 tracking-[0.2em]">{step === 'GENERATING_SPEC' ? 'COMPUTING LAYERS...' : 'NO SIGNAL'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LuxeStudio;