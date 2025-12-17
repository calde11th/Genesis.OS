import { GoogleGenAI, Type } from "@google/genai";
import { NeuroAnalysis, StrategyItem, LuxeSpec, CineScene, StrategyFoundation } from "../types";
import { PROMPTS } from "./systemPrompts";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// --- LUXE STUDIO ---
export const generateLuxeSpec = async (subject: string, vibe: string, lighting: string): Promise<LuxeSpec> => {
  try {
    const prompt = `Input: Subject="${subject}", Vibe="${vibe}", Lighting="${lighting}".
    Apply the 5 Layers of Organic Physics. Generate the JSON Specification.`;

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
    // Construct a dense prompt from the JSON spec for the image model
    const prompt = `Photorealistic, Cinematic. 
    Scene: ${spec.global_context.scene_description}. 
    Lighting: ${spec.global_context.lighting.quality}, ${spec.global_context.lighting.direction}.
    Objects: ${spec.objects.map(o => `${o.label} (${o.visual_attributes.texture}, ${o.visual_attributes.material})`).join(', ')}.
    Quality: ${spec.meta.image_quality}. 8k, raw photo.`;

    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Using flash-image for speed/cost in this demo, switch to Imagen 3 in prod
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
export const generateUGCStrategy = async (niche: string, goal: string, duration: number): Promise<{foundation: StrategyFoundation, calendar: StrategyItem[]}> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Niche: ${niche}. Goal: ${goal}. Duration: ${duration} days.
            First, analyze the Strategy Foundation (Why, For What, Value Canvas, 4Ps).
            Then, generate the content calendar.`,
            config: {
                systemInstruction: PROMPTS.UGC_SOCIETY,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        foundation: {
                            type: Type.OBJECT,
                            properties: {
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
                                }
                            },
                            required: ["why", "forWhat", "valueCanvas", "fourPs"]
                        },
                        calendar: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    day: { type: Type.INTEGER },
                                    title: { type: Type.STRING },
                                    format: { type: Type.STRING },
                                    hook: { type: Type.STRING },
                                    script_outline: { type: Type.STRING }
                                },
                                required: ["day", "title", "format", "hook", "script_outline"]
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