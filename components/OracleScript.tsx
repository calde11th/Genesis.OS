import React, { useState } from 'react';
import { generateOracleAsset } from '../services/geminiService';
import { Language } from '../types';

interface OracleScriptProps {
    language: Language;
}

const OracleScript: React.FC<OracleScriptProps> = ({ language }) => {
    const [theme, setTheme] = useState('');
    const [format, setFormat] = useState('Cinematic Reel');
    const [script, setScript] = useState('');
    const [loading, setLoading] = useState(false);

    const labels = {
        title: language === 'ES' ? 'THE ORACLE LUXE AGENCY' : 'THE ORACLE LUXE AGENCY',
        subtitle: language === 'ES' ? 'DIRECTOR CREATIVO DE ÉLITE (MAISON DIRECTOR)' : 'ELITE CREATIVE DIRECTOR (MAISON DIRECTOR)',
        theme: language === 'ES' ? 'Tema Central' : 'Theme / Topic',
        themePH: language === 'ES' ? 'Ej. Por qué el minimalismo vende más...' : 'e.g. Why minimalism sells more...',
        format: language === 'ES' ? 'Formato de Cámara' : 'Camera Format',
        btn: language === 'ES' ? 'ESCRIBIR GUION VELVET ROPE' : 'WRITE VELVET ROPE SCRIPT',
        loading: language === 'ES' ? 'CONSULTANDO AL ORÁCULO...' : 'CONSULTING THE ORACLE...',
        outputTitle: language === 'ES' ? 'CINEMATIC ASSET SCRIPT' : 'CINEMATIC ASSET SCRIPT',
        copy: language === 'ES' ? 'COPIAR GUION' : 'COPY SCRIPT'
    };

    const handleGenerate = async () => {
        if (!theme) {
            alert("Theme is required");
            return;
        }
        setLoading(true);
        try {
            const result = await generateOracleAsset(theme, format, language);
            setScript(result);
        } catch (e) {
            console.error(e);
            alert("Oracle generation failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-full flex gap-8">
            {/* LEFT PANEL: CONFIG */}
            <div className="w-[400px] flex flex-col gap-6">
                <div className="bg-white/5 backdrop-blur-xl border border-nexus-gold/20 p-8 rounded-2xl flex flex-col h-full shadow-2xl relative overflow-hidden">
                    {/* Decorative */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-nexus-gold/5 rounded-full blur-[60px] pointer-events-none"></div>

                    <div className="border-b border-nexus-gold/20 pb-6 mb-6">
                         <h2 className="font-mono text-nexus-gold text-lg tracking-[0.2em] mb-2 flex items-center gap-2">
                             <span>✦</span> {labels.title}
                        </h2>
                        <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
                            {labels.subtitle}
                        </p>
                    </div>

                    <div className="space-y-6 flex-1">
                        <div className="space-y-2">
                            <label className="text-[11px] text-gray-400 font-mono uppercase tracking-wider">{labels.theme}</label>
                            <textarea 
                                className="w-full h-32 bg-black/40 border border-nexus-gold/10 text-gray-200 text-sm p-4 focus:border-nexus-gold focus:bg-black/60 outline-none rounded-lg font-mono resize-none transition-all placeholder:text-gray-700"
                                placeholder={labels.themePH}
                                value={theme}
                                onChange={e => setTheme(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] text-gray-400 font-mono uppercase tracking-wider">{labels.format}</label>
                            <select 
                                className="w-full bg-black/40 border border-nexus-gold/10 text-gray-200 text-sm p-4 focus:border-nexus-gold focus:bg-black/60 outline-none rounded-lg font-mono transition-all appearance-none"
                                value={format}
                                onChange={e => setFormat(e.target.value)}
                            >
                                <option value="Cinematic Reel">Cinematic Reel (B-Roll Heavy)</option>
                                <option value="Vlog Style">Vlog Style (Handheld)</option>
                                <option value="Selfie Talk">Selfie Talk (Direct Camera)</option>
                                <option value="Voiceover Only">Voiceover Only (Mysterious)</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className={`w-full py-4 mt-6 bg-nexus-gold text-black font-mono text-xs font-bold uppercase tracking-[0.2em] hover:bg-white transition-all duration-500 rounded-lg shadow-[0_0_20px_rgba(251,191,36,0.2)] ${loading ? 'opacity-50 cursor-wait' : ''}`}
                    >
                         {loading ? labels.loading : labels.btn}
                    </button>
                </div>
            </div>

            {/* RIGHT PANEL: SCRIPT OUTPUT */}
            <div className="flex-1 bg-white/[0.02] backdrop-blur-md border border-white/5 rounded-2xl flex flex-col overflow-hidden relative shadow-2xl">
                 <div className="p-5 border-b border-white/5 bg-white/5 flex justify-between items-center backdrop-blur-xl">
                    <h2 className="font-mono text-gray-400 text-xs uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-nexus-gold"></span> {labels.outputTitle}
                    </h2>
                    {script && (
                        <button 
                            onClick={() => navigator.clipboard.writeText(script)}
                            className="text-[10px] text-nexus-gold border border-nexus-gold px-4 py-1.5 rounded-full hover:bg-nexus-gold hover:text-black uppercase font-mono transition-all"
                        >
                            {labels.copy}
                        </button>
                    )}
                 </div>

                 <div className="flex-1 overflow-y-auto p-12 bg-[#050505]">
                    {script ? (
                        <div className="font-mono whitespace-pre-wrap leading-relaxed text-gray-300 text-sm selection:bg-nexus-gold selection:text-black">
                            {/* Display raw text but trimmed to avoid top whitespace */}
                            {script.trim()}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-700 space-y-6">
                            <div className="text-6xl opacity-20 font-serif">❝</div>
                            <p className="font-mono text-xs uppercase tracking-[0.3em] opacity-40">
                                {language === 'ES' ? 'EL SILENCIO ES CONFIADO' : 'SILENCE IS CONFIDENT'}
                            </p>
                        </div>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default OracleScript;