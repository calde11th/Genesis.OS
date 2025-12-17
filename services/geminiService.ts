import { GoogleGenAI, Type } from "@google/genai";
import { NeuroAnalysis, StrategyItem, LuxeSpec, CineScene, StrategyFoundation, Language } from "../types";
import { PROMPTS } from "./systemPrompts";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// --- UTILS ---
const getLanguageInstruction = (lang: Language) => {
    return lang === 'ES' 
        ? "IMPORTANTE: Responde ÚNICAMENTE en ESPAÑOL (Spanish)." 
        : "IMPORTANT: Respond ONLY in ENGLISH.";
};

// --- LUXE PROMPT STUDIO ---
export const generateLuxeSpec = async (subject: string, vibe: string, lighting: string): Promise<LuxeSpec> => {
  try {
    const prompt = `INPUTS:
    Subject/Focus: "${subject}"
    Atmosphere/Vibe: "${vibe}"
    Lighting Preference: "${lighting}"

    Execute the protocol: Apply 5 Layers of Organic Physics. Generate the Hyper-Realist JSON Specification.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: PROMPTS.LUXE_DIRECTOR,
        responseMimeType: 'application/json',
      }
    });

    if (response.text) return JSON.parse(response.text) as LuxeSpec;
    throw new Error("Failed to generate Luxe Spec");
  } catch (error) {
    console.error("Luxe Spec Error:", error);
    throw error;
  }
};

export const generateImageFromSpec = async (spec: LuxeSpec): Promise<string> => {
    // Construct a dense, hyper-detailed prompt from the v4.1 JSON spec
    // This allows the "Camera" to understand the "Director's" complex instructions
    
    const objectsPrompt = spec.objects.map(o => 
        `${o.prominence} ${o.label} (${o.visual_attributes.material}, ${o.visual_attributes.texture}, ${o.visual_attributes.state}). Micro-details: ${o.micro_details.join(', ')}. Action/Pose: ${o.pose_or_orientation}`
    ).join(' | ');

    const prompt = `
        HYPER-REALISTIC CINEMATIC SHOT. 8k, Raw Photo.
        
        CONTEXT: ${spec.global_context.scene_description}. ${spec.global_context.time_of_day}, ${spec.global_context.weather_atmosphere}.
        
        COMPOSITION: ${spec.composition.framing}, ${spec.composition.camera_angle}. Focal Point: ${spec.composition.focal_point}. Depth of field: ${spec.composition.depth_of_field}.
        
        SUBJECTS & OBJECTS (ORGANIC PHYSICS APPLIED): ${objectsPrompt}.
        
        LIGHTING RIG: ${spec.global_context.lighting.quality} light from ${spec.global_context.lighting.direction}. Source: ${spec.global_context.lighting.source}. Color Temp: ${spec.global_context.lighting.color_temp}.
        
        PALETTE: ${spec.color_palette.dominant_hex_estimates.join(', ')}. Contrast: ${spec.color_palette.contrast_level}.
        
        OPTICAL QUALITY: ${spec.meta.image_quality}. ${spec.meta.image_type}.
        
        NO CGI, NO ARTIFICIAL SMOOTHNESS. IMPERFECT, ORGANIC, TACTILE.
    `;

    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "16:9" } }
    });

    for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    throw new Error("No image generated");
};

// --- NEURO SCORER ---
export const analyzeNeuroCopy = async (text: string): Promise<NeuroAnalysis> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this content: "${text}"`,
      config: {
        systemInstruction: PROMPTS.NEURO_GPT,
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                score: { type: Type.INTEGER },
                neuromap: { 
                    type: Type.OBJECT, 
                    properties: { pain: {type: Type.STRING}, claims: {type: Type.STRING}, gain: {type: Type.STRING} },
                    required: ["pain", "claims", "gain"]
                },
                scores: {
                    type: Type.OBJECT,
                    properties: {
                        pain: { type: Type.INTEGER }, claims: { type: Type.INTEGER }, gain: { type: Type.INTEGER },
                        neuro_scoring: { type: Type.INTEGER }, catalysts: { type: Type.INTEGER }, elements: { type: Type.INTEGER }
                    },
                    required: ["pain", "claims", "gain", "neuro_scoring", "catalysts", "elements"]
                },
                biases_detected: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvedVersion: { type: Type.STRING }
            },
            required: ["score", "neuromap", "scores", "biases_detected", "recommendations"]
        }
      }
    });

    if (response.text) return JSON.parse(response.text) as NeuroAnalysis;
    throw new Error("Analysis Failed");
  } catch (error) {
    console.error("Neuro Error", error);
    throw error;
  }
};

// --- STRATEGY / UGC SOCIETY ---
export const generateUGCStrategy = async (why: string, forWhat: string, duration: number): Promise<{foundation: StrategyFoundation, calendar: StrategyItem[]}> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `INPUTS: 
            TU POR QUÉ (Motivación): ${why}. 
            TU PARA QUÉ (Negocio): ${forWhat}. 
            DURACIÓN: ${duration} días.
            
            Generate the "Pack de Lanzamiento Maestro" (Foundation + Calendar) according to UGC Society standards.`,
            config: {
                systemInstruction: PROMPTS.UGC_SOCIETY,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        foundation: {
                            type: Type.OBJECT,
                            properties: {
                                offerStatement: { type: Type.STRING },
                                why: { type: Type.STRING },
                                forWhat: { type: Type.STRING },
                                valueCanvas: {
                                    type: Type.OBJECT,
                                    properties: {
                                        audience: { type: Type.STRING },
                                        competition: { type: Type.STRING },
                                        proposal: { type: Type.STRING }
                                    },
                                    required: ["audience", "competition", "proposal"]
                                },
                                fourPs: {
                                    type: Type.OBJECT,
                                    properties: {
                                        character: { type: Type.STRING },
                                        product: { type: Type.STRING },
                                        positioning: { type: Type.STRING },
                                        personality: { type: Type.STRING }
                                    },
                                    required: ["character", "product", "positioning", "personality"]
                                },
                                avatarEngineering: {
                                    type: Type.OBJECT,
                                    properties: {
                                        description: { type: Type.STRING },
                                        masterPrompt: { type: Type.STRING }
                                    }
                                },
                                leadStrategy: {
                                    type: Type.OBJECT,
                                    properties: {
                                        magnetProposal: { type: Type.STRING },
                                        creationPrompt: { type: Type.STRING },
                                        dmFlow: { type: Type.STRING }
                                    }
                                }
                            },
                            required: ["why", "forWhat", "valueCanvas", "fourPs", "avatarEngineering", "leadStrategy"]
                        },
                        calendar: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    day: { type: Type.INTEGER },
                                    format: { type: Type.STRING },
                                    hook: { type: Type.STRING },
                                    content_plan: { type: Type.STRING },
                                    seo_hacks: { type: Type.STRING }
                                },
                                required: ["day", "format", "hook", "content_plan", "seo_hacks"]
                            }
                        }
                    },
                    required: ["foundation", "calendar"]
                }
            }
        });
        
        if (!response.text) {
            throw new Error("Empty response from AI");
        }
        
        return JSON.parse(response.text) as {foundation: StrategyFoundation, calendar: StrategyItem[]};
    } catch (e) {
        console.error("Strategy Generation Failed:", e);
        throw e;
    }
}

// --- ALPHA MAGNET ARCHITECT ---
export const generateLeadMagnet = async (inputs: {
    offer: string;
    avatar: string;
    format: string;
    methodology: string;
}, language: Language): Promise<string> => {
    try {
        const langInstruction = getLanguageInstruction(language);
        const prompt = `
            ${langInstruction}
            
            SOLICITUD DE LEAD MAGNET:
            1. Oferta Principal (Backend): ${inputs.offer}
            2. Avatar (Cliente ideal): ${inputs.avatar}
            3. Formato deseado: ${inputs.format}
            4. Detalles Metodología UGS: ${inputs.methodology}
            
            OUTPUT LANGUAGE: ${language === 'ES' ? 'SPANISH' : 'ENGLISH'}.
            Procede a generar el documento completo siguiendo la ESTRUCTURA OBLIGATORIA (Portada, Intro, Cambio de Paradigma, Contenido Carnoso, Transición, Oferta CTA).
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: PROMPTS.ALPHA_MAGNET_ARCHITECT
            }
        });

        return response.text || "Lead Magnet generation failed.";

    } catch (e) {
        console.error("Alpha Magnet Error", e);
        throw e;
    }
}

// --- ORACLE LUXE AGENCY ---
export const generateOracleAsset = async (theme: string, format: string, language: Language): Promise<string> => {
    try {
        const langInstruction = getLanguageInstruction(language);
        const prompt = `
            ${langInstruction}
            
            TEMA CENTRAL: ${theme}
            FORMATO DE PRODUCCIÓN (CÁMARA): ${format}
            
            Genera un Guion Cinematic Asset (Video Vertical) siguiendo estrictamente la estructura VELVET ROPE (Antihook > Build Up > Value > CTA).
            Formato de salida: Tabla Markdown de 2 Columnas (Visual/Audio | Diálogo/Titular).
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: PROMPTS.ORACLE_LUXE
            }
        });

        return response.text || "Oracle Script Generation Failed.";
    } catch (e) {
        console.error("Oracle Error", e);
        throw e;
    }
}


export const translateText = async (text: string, targetLang: Language): Promise<string> => {
    try {
        const prompt = `
            Translate the following text professionally to ${targetLang === 'ES' ? 'Spanish' : 'English'}.
            Maintain the formatting (Markdown), tone (Persuasive, High Status), and structure exactly.
            
            TEXT TO TRANSLATE:
            ${text}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });

        return response.text || text;
    } catch (e) {
        console.error("Translation Error", e);
        return text;
    }
};

export const generateOracleScript = async (
    task: { title: string, hook: string, format: string, script_outline: string },
    foundation: StrategyFoundation
): Promise<string> => {
    try {
        const prompt = `
            CONTEXT:
            Character: ${foundation.fourPs.character}
            Tone/Personality: ${foundation.fourPs.personality}
            Goal: ${foundation.forWhat}
            
            TASK:
            Title: ${task.title}
            Hook: ${task.hook}
            Format: ${task.format}
            Outline: ${task.script_outline}

            Generate a full "Cinematic Asset" script using The Oracle structure (Antihook > Build Up > Value > CTA).
            Format it as a 2-column script (Visual/Audio | Dialogue/Text).
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: PROMPTS.ORACLE_LUXE
            }
        });

        return response.text || "Script generation failed.";
    } catch (e) {
        console.error("Oracle Script Error", e);
        return "Error generating script.";
    }
}

// --- CINE AI DIRECTOR ---
export const generateCineTable = async (script: string, characterDescription: string): Promise<CineScene[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Script: "${script}". Character Master Block: "${characterDescription}"`,
            config: {
                systemInstruction: PROMPTS.CINE_AI_DIRECTOR,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            time: { type: Type.STRING },
                            voiceover: { type: Type.STRING },
                            image_prompt: { type: Type.STRING },
                            animation_prompt: { type: Type.STRING }
                        }
                    }
                }
            }
        });
        if (response.text) return JSON.parse(response.text) as CineScene[];
        throw new Error("Cine AI Failed");
    } catch (e) {
        console.error(e);
        throw e;
    }
}

/**
 * THE ARCHITECT: Chatbot for general orchestration.
 */
export const chatWithArchitect = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: history,
        config: {
            systemInstruction: "You are 'The Architect'. Use the knowledge of Luxe Studio, UGC Society, and NeuroMap to advise the user."
        }
    });

    const result = await chat.sendMessage({ message });
    return result.text;
}