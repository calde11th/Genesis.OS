import React, { useState } from 'react';
import { generateLeadMagnet, translateText } from '../services/geminiService';
import { Language } from '../types';

interface AlphaMagnetProps {
    language: Language;
}

const AlphaMagnet: React.FC<AlphaMagnetProps> = ({ language }) => {
    const [inputs, setInputs] = useState({
        offer: '',
        avatar: '',
        format: 'Ebook / PDF Guide',
        methodology: ''
    });
    const [result, setResult] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [translating, setTranslating] = useState(false);

    const labels = {
        title: language === 'ES' ? 'Arquitecto Alpha Magnet' : 'Alpha Magnet Architect',
        subtitle: language === 'ES' ? 'GENERADOR DE LEAD MAGNETS HIGH-TICKET' : 'HIGH-TICKET LEAD MAGNET GENERATOR',
        offer: language === 'ES' ? '1. Oferta Backend (High Ticket)' : '1. Backend Offer (High Ticket)',
        offerPH: language === 'ES' ? 'Ej. Mentoría de $3,000 para dueños de agencia...' : 'e.g. A $3,000 mentorship program for agency owners...',
        avatar: language === 'ES' ? '2. Avatar (Audiencia)' : '2. Avatar (Target Audience)',
        avatarPH: language === 'ES' ? 'Ej. Diseñadores gráficos agotados que quieren escalar...' : 'e.g. Burned out graphic designers wanting to scale...',
        format: language === 'ES' ? '3. Formato Deseado' : '3. Desired Format',
        method: language === 'ES' ? '4. Metodología / UGS' : '4. UGS / Methodology Details',
        methodPH: language === 'ES' ? 'Puntos únicos de venta, pasos del mecanismo...' : 'Specific mechanism names, steps, or unique selling points...',
        btnGenerate: language === 'ES' ? 'GENERAR ACTIVO' : 'GENERATE ASSET',
        btnGenerating: language === 'ES' ? 'ARQUITECTANDO...' : 'ARCHITECTING...',
        generatedTitle: language === 'ES' ? 'Activo Generado' : 'Generated Asset',
        copy: language === 'ES' ? 'Copiar' : 'Copy',
        translate: language === 'ES' ? 'Traducir al Inglés' : 'Translate to Spanish',
        translating: language === 'ES' ? 'Traduciendo...' : 'Translating...'
    };

    const handleGenerate = async () => {
        if (!inputs.offer || !inputs.avatar) {
            alert("Please fill in the Offer and Avatar fields.");
            return;
        }
        setLoading(true);
        try {
            const text = await generateLeadMagnet(inputs, language);
            setResult(text);
        } catch (e) {
            console.error(e);
            alert("Alpha Magnet generation failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleTranslate = async () => {
        if(!result) return;
        setTranslating(true);
        const targetLang = language === 'ES' ? 'EN' : 'ES';
        try {
            const translated = await translateText(result, targetLang);
            setResult(translated);
        } catch (e) {
            console.error(e);
        } finally {
            setTranslating(false);
        }
    }

    return (
        <div className="h-full flex gap-8">
            {/* INPUT PANEL - ELEGANT DARK GLASS */}
            <div className="w-[420px] flex flex-col gap-4">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl flex-col flex h-full shadow-2xl relative overflow-hidden group">
                    
                    {/* Decorative Gradient Blob */}
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-nexus-neon/10 rounded-full blur-[50px] pointer-events-none group-hover:bg-nexus-neon/20 transition-colors duration-700"></div>

                    <div className="border-b border-white/10 pb-6 mb-6">
                        <h2 className="font-mono text-white text-base uppercase tracking-[0.15em] mb-2 flex items-center gap-2">
                             <span className="text-nexus-neon">⚡</span> {labels.title}
                        </h2>
                        <p className="text-[10px] text-gray-500 font-mono tracking-widest">
                            {labels.subtitle}
                        </p>
                    </div>

                    <div className="space-y-6 flex-1 overflow-y-auto pr-2 scrollbar-hide">
                        <div className="space-y-2 group/input">
                            <label className="text-[11px] text-nexus-gold/80 font-mono uppercase tracking-wider group-focus-within/input:text-nexus-gold transition-colors">{labels.offer}</label>
                            <textarea 
                                className="w-full bg-black/20 border border-white/10 text-gray-200 text-xs p-4 focus:border-nexus-gold/50 focus:bg-black/40 outline-none rounded-lg font-mono resize-none h-24 transition-all duration-300 placeholder:text-gray-700"
                                placeholder={labels.offerPH}
                                value={inputs.offer}
                                onChange={e => setInputs({...inputs, offer: e.target.value})}
                            />
                        </div>

                        <div className="space-y-2 group/input">
                            <label className="text-[11px] text-gray-400 font-mono uppercase tracking-wider group-focus-within/input:text-white transition-colors">{labels.avatar}</label>
                            <textarea 
                                className="w-full bg-black/20 border border-white/10 text-gray-200 text-xs p-4 focus:border-nexus-neon/50 focus:bg-black/40 outline-none rounded-lg font-mono resize-none h-24 transition-all duration-300 placeholder:text-gray-700"
                                placeholder={labels.avatarPH}
                                value={inputs.avatar}
                                onChange={e => setInputs({...inputs, avatar: e.target.value})}
                            />
                        </div>

                        <div className="space-y-2 group/input">
                            <label className="text-[11px] text-gray-400 font-mono uppercase tracking-wider group-focus-within/input:text-white transition-colors">{labels.format}</label>
                            <div className="relative">
                                <select 
                                    className="w-full bg-black/20 border border-white/10 text-gray-200 text-xs p-4 appearance-none focus:border-nexus-neon/50 focus:bg-black/40 outline-none rounded-lg font-mono transition-all duration-300"
                                    value={inputs.format}
                                    onChange={e => setInputs({...inputs, format: e.target.value})}
                                >
                                    <option value="Ebook / PDF Guide">Ebook / PDF Guide</option>
                                    <option value="Checklist / Cheat Sheet">Checklist / Cheat Sheet</option>
                                    <option value="Mini-Course Script">Mini-Course Script</option>
                                    <option value="Case Study Breakdown">Case Study Breakdown</option>
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none text-[10px]">▼</div>
                            </div>
                        </div>

                        <div className="space-y-2 group/input">
                            <label className="text-[11px] text-gray-400 font-mono uppercase tracking-wider group-focus-within/input:text-white transition-colors">{labels.method}</label>
                            <textarea 
                                className="w-full bg-black/20 border border-white/10 text-gray-200 text-xs p-4 focus:border-nexus-neon/50 focus:bg-black/40 outline-none rounded-lg font-mono resize-none h-28 transition-all duration-300 placeholder:text-gray-700"
                                placeholder={labels.methodPH}
                                value={inputs.methodology}
                                onChange={e => setInputs({...inputs, methodology: e.target.value})}
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className={`w-full py-4 mt-6 bg-white/5 border border-nexus-neon/30 text-nexus-neon font-mono text-xs uppercase tracking-[0.2em] hover:bg-nexus-neon hover:text-black hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all duration-300 rounded-lg relative overflow-hidden group/btn ${loading ? 'opacity-50 cursor-wait' : ''}`}
                    >
                         <span className="relative z-10">{loading ? labels.btnGenerating : labels.btnGenerate}</span>
                         {loading && <div className="absolute inset-0 bg-white/10 animate-pulse"></div>}
                    </button>
                </div>
            </div>

            {/* OUTPUT PANEL - CLEAN & READABLE */}
            <div className="flex-1 bg-white/[0.02] backdrop-blur-md border border-white/10 rounded-2xl flex flex-col overflow-hidden relative shadow-2xl">
                 <div className="p-5 border-b border-white/5 bg-white/5 flex justify-between items-center backdrop-blur-xl">
                    <h2 className="font-mono text-gray-400 text-xs uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-nexus-success"></span> {labels.generatedTitle}
                    </h2>
                    <div className="flex gap-3">
                        {result && (
                            <>
                                <button 
                                    onClick={handleTranslate}
                                    disabled={translating}
                                    className="text-[10px] text-gray-400 border border-white/10 px-3 py-1.5 rounded hover:bg-white/10 hover:text-white uppercase font-mono transition-colors"
                                >
                                    {translating ? labels.translating : labels.translate}
                                </button>
                                <button 
                                    onClick={() => navigator.clipboard.writeText(result)}
                                    className="text-[10px] text-nexus-gold border border-nexus-gold/30 px-3 py-1.5 rounded hover:bg-nexus-gold hover:text-black uppercase font-mono transition-all shadow-[0_0_10px_rgba(251,191,36,0.0)] hover:shadow-[0_0_10px_rgba(251,191,36,0.2)]"
                                >
                                    {labels.copy}
                                </button>
                            </>
                        )}
                    </div>
                 </div>

                 <div className="flex-1 overflow-y-auto p-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent">
                    {result ? (
                        <div className="prose prose-invert prose-sm max-w-3xl mx-auto font-mono whitespace-pre-wrap leading-loose text-gray-300 selection:bg-nexus-neon selection:text-black">
                            {result}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-6">
                            <div className="relative">
                                <div className="text-6xl opacity-10 animate-pulse">⚡</div>
                                <div className="absolute inset-0 text-6xl opacity-10 blur-xl text-nexus-neon">⚡</div>
                            </div>
                            <p className="font-mono text-xs uppercase tracking-[0.3em] opacity-40">{language === 'ES' ? 'ESPERANDO DATOS...' : 'AWAITING DATA STREAM...'}</p>
                        </div>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default AlphaMagnet;