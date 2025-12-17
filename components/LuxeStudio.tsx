import React, { useState } from 'react';
import { generateLuxeSpec, generateImageFromSpec } from '../services/geminiService';
import { LuxeSpec } from '../types';

const LuxeStudio: React.FC = () => {
  const [config, setConfig] = useState({ subject: '', vibe: '', lighting: '' });
  const [spec, setSpec] = useState<LuxeSpec | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'IDLE' | 'DIRECTOR_MODE' | 'CAMERA_MODE'>('IDLE');

  const handleGenerateSpec = async () => {
    if (!config.subject) return;
    setLoading(true);
    setStep('DIRECTOR_MODE');
    setSpec(null);
    setImage(null);
    
    try {
      const generatedSpec = await generateLuxeSpec(config.subject, config.vibe, config.lighting);
      setSpec(generatedSpec);
    } catch (e) {
      console.error(e);
      alert('Director failed to generate spec.');
    } finally {
      setLoading(false);
    }
  };

  const handleRenderImage = async () => {
      if(!spec) return;
      setLoading(true);
      setStep('CAMERA_MODE');
      try {
          const url = await generateImageFromSpec(spec);
          setImage(url);
      } catch (e) {
          console.error(e);
          alert('Camera failed to capture scene.');
      } finally {
          setLoading(false);
          setStep('IDLE');
      }
  }

  return (
    <div className="h-full flex gap-6">
      {/* Controls */}
      <div className="w-[340px] flex flex-col gap-4">
        <div className="bg-nexus-panel border border-nexus-border p-6 rounded-lg space-y-6 flex flex-col h-full shadow-2xl relative overflow-hidden">
          {/* Decorative */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-nexus-gold/5 rounded-full blur-[50px] pointer-events-none"></div>

          <div className="border-b border-nexus-gold/20 pb-4">
              <h2 className="font-mono text-white text-base uppercase tracking-[0.15em] mb-1 flex items-center gap-2">
                  <span className="text-nexus-gold">❖</span> LUXE PROMPT STUDIO
              </h2>
              <p className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">
                  Hyper-Realist Director v4.1
              </p>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Subject / Focus</label>
              <input 
                type="text" 
                className="w-full bg-black/40 border border-nexus-border text-gray-200 text-xs p-3 focus:border-nexus-gold outline-none rounded-lg font-mono transition-colors"
                placeholder="e.g. Matte black perfume bottle"
                value={config.subject}
                onChange={e => setConfig({...config, subject: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Atmosphere / Vibe</label>
              <textarea 
                className="w-full bg-black/40 border border-nexus-border text-gray-200 text-xs p-3 focus:border-nexus-gold outline-none rounded-lg font-mono resize-none h-20 transition-colors"
                placeholder="e.g. Minimalist luxury, ethereal, quiet wealth"
                value={config.vibe}
                onChange={e => setConfig({...config, vibe: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Lighting Preference</label>
              <input 
                type="text" 
                className="w-full bg-black/40 border border-nexus-border text-gray-200 text-xs p-3 focus:border-nexus-gold outline-none rounded-lg font-mono transition-colors"
                placeholder="e.g. Soft cinematic, rim light, chiaroscuro"
                value={config.lighting}
                onChange={e => setConfig({...config, lighting: e.target.value})}
              />
            </div>
          </div>

          <div className="mt-auto space-y-3">
              <button
                onClick={handleGenerateSpec}
                disabled={loading || !config.subject}
                className={`w-full py-4 bg-nexus-gold text-black font-mono text-xs font-bold uppercase tracking-[0.2em] hover:bg-white transition-all duration-300 rounded-lg shadow-[0_0_15px_rgba(251,191,36,0.3)] ${loading ? 'opacity-50 cursor-wait' : ''}`}
              >
                {step === 'DIRECTOR_MODE' ? 'APPLYING ORGANIC PHYSICS...' : 'GENERATE SPEC (JSON)'}
              </button>
              
              {spec && (
                  <button
                    onClick={handleRenderImage}
                    disabled={loading}
                    className="w-full py-3 bg-black border border-white/20 text-gray-300 font-mono text-xs uppercase tracking-widest hover:border-nexus-gold hover:text-nexus-gold transition-all rounded-lg"
                  >
                    {step === 'CAMERA_MODE' ? 'RENDERING 8K RAW...' : 'SIMULATE SHOT (RENDER)'}
                  </button>
              )}
          </div>
        </div>
      </div>

      {/* Output Panel - Split View */}
      <div className="flex-1 flex gap-6 overflow-hidden">
          
          {/* JSON Spec View */}
          <div className="flex-1 bg-white/[0.02] backdrop-blur-md border border-white/5 rounded-2xl flex flex-col overflow-hidden relative shadow-2xl">
              <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
                  <h3 className="text-[10px] text-nexus-neon font-mono uppercase tracking-widest">
                      Director's Log (JSON Spec)
                  </h3>
                  {spec && <span className="text-[9px] bg-nexus-neon/10 text-nexus-neon border border-nexus-neon/20 px-2 py-0.5 rounded font-mono">v4.1 ACTIVE</span>}
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 font-mono text-xs text-gray-400 space-y-6 scrollbar-thin scrollbar-thumb-gray-800">
                  {spec ? (
                      <>
                        <div className="space-y-1">
                            <h4 className="text-nexus-gold text-[9px] uppercase mb-2 border-b border-gray-800 pb-1">Meta & Context</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <div><span className="text-gray-600">QUALITY:</span> {spec.meta.image_quality}</div>
                                <div><span className="text-gray-600">TYPE:</span> {spec.meta.image_type}</div>
                                <div className="col-span-2 text-gray-300 italic">"{spec.global_context.scene_description}"</div>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <h4 className="text-nexus-gold text-[9px] uppercase mb-2 border-b border-gray-800 pb-1">Composition & Physics</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <div><span className="text-gray-600">ANGLE:</span> {spec.composition.camera_angle}</div>
                                <div><span className="text-gray-600">FRAMING:</span> {spec.composition.framing}</div>
                                <div><span className="text-gray-600">LIGHT:</span> {spec.global_context.lighting.quality}</div>
                                <div><span className="text-gray-600">TEMP:</span> {spec.global_context.lighting.color_temp}</div>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <h4 className="text-nexus-gold text-[9px] uppercase mb-2 border-b border-gray-800 pb-1">Organic Objects</h4>
                            <div className="space-y-3">
                                {spec.objects.map((obj, i) => (
                                    <div key={i} className="bg-black/30 p-2 rounded border-l border-gray-700">
                                        <div className="text-gray-200 font-bold">{obj.label} <span className="text-gray-600 font-normal">({obj.category})</span></div>
                                        <div className="text-[9px] text-gray-500 mt-1">
                                            {obj.visual_attributes.material} | {obj.visual_attributes.texture} | {obj.visual_attributes.state}
                                        </div>
                                        <div className="mt-2 pl-2 border-l border-nexus-neon/30">
                                            <span className="text-[8px] text-nexus-neon uppercase block mb-0.5">Micro-Details (Entropy)</span>
                                            <ul className="list-none">
                                                {obj.micro_details.map((d, j) => <li key={j} className="text-gray-400">- {d}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <h4 className="text-nexus-gold text-[9px] uppercase mb-2 border-b border-gray-800 pb-1">Palette</h4>
                            <div className="flex gap-2">
                                {spec.color_palette.dominant_hex_estimates.map((hex, i) => (
                                    <div key={i} className="flex flex-col items-center gap-1">
                                        <div className="w-6 h-6 rounded-full border border-white/10" style={{backgroundColor: hex}}></div>
                                        <span className="text-[8px]">{hex}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                      </>
                  ) : (
                      <div className="h-full flex flex-col items-center justify-center opacity-30">
                          <div className="text-4xl mb-2">⏣</div>
                          <p>WAITING FOR DIRECTIVE</p>
                      </div>
                  )}
              </div>
          </div>

          {/* Render Preview */}
          <div className="w-[300px] bg-black border border-nexus-border rounded-lg flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-900/20 to-transparent pointer-events-none"></div>
            
            {image ? (
              <img src={image} alt="Generated" className="max-w-full max-h-full object-contain shadow-2xl" />
            ) : (
              <div className="text-center opacity-20 p-6">
                <div className="text-4xl mb-4 font-thin text-gray-700">👁</div>
                <p className="font-mono text-[9px] text-gray-500 tracking-[0.2em] leading-loose">
                  OPTICAL SENSOR<br/>OFFLINE
                </p>
              </div>
            )}
          </div>

      </div>
    </div>
  );
};

export default LuxeStudio;