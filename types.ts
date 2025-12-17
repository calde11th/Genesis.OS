export enum ModuleType {
  DASHBOARD = 'DASHBOARD',
  STRATEGY = 'STRATEGY',
  NEURO_SCORING = 'NEURO_SCORING',
  LUXE_VISUAL = 'LUXE_VISUAL',
  CINE_AI = 'CINE_AI'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface StrategyFoundation {
  why: string;
  forWhat: string;
  valueCanvas: {
    audience: string;
    competition: string;
    proposal: string;
  };
  fourPs: {
    character: string;
    product: string;
    positioning: string;
    personality: string;
  };
}

export interface StrategyItem {
  day: number;
  title: string;
  format: string;
  hook: string;
  script_outline: string;
}

export interface Task extends StrategyItem {
  id: string;
  completed: boolean;
  oracleScript?: string;
}

export interface Project {
  id: string;
  name: string;
  niche: string;
  goal: string;
  tasks: Task[];
  foundation?: StrategyFoundation;
  createdAt: number;
}

export interface Client {
  id: string;
  name: string;
  projects: Project[];
  createdAt: number;
}

// Complex Neuro Analysis Types
export interface NeuroAnalysis {
  score: number;
  neuromap: {
    pain: string;
    claims: string;
    gain: string;
  };
  scores: {
    pain: number;
    claims: number;
    gain: number;
    neuro_scoring: number; // P,T,C,M,V,E
    catalysts: number;
    elements: number;
  };
  biases_detected: string[];
  recommendations: string[];
  improvedVersion?: string;
}

// Luxe Studio Types
export interface LuxeSpec {
  meta: {
    image_quality: string;
    image_type: string;
  };
  global_context: {
    lighting: { source: string; direction: string; quality: string; color_temp: string };
    scene_description: string;
  };
  objects: { label: string; visual_attributes: any }[];
  color_palette: { dominant_hex_estimates: string[] };
}

// Cine AI Types
export interface CineScene {
  time: string;
  voiceover: string;
  image_prompt: string; // Midjourney Omnilook
  animation_prompt: string; // Veo LipSync
}

export interface GeneratedImage {
  url: string;
  prompt: string;
}

export interface UserContext {
  name: string;
  brandVoice: string;
  niche: string;
}