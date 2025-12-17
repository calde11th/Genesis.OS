export enum ModuleType {
  DASHBOARD = 'DASHBOARD',
  STRATEGY = 'STRATEGY', // UGC Society (Calendar/4Ps/Avatar/Leads)
  ALPHA_MAGNET = 'ALPHA_MAGNET', // Lead Magnet Architect
  ORACLE_SCRIPT = 'ORACLE_SCRIPT', // The Oracle Luxe Agency
  NEURO_SCORING = 'NEURO_SCORING',
  LUXE_VISUAL = 'LUXE_VISUAL',
  CINE_AI = 'CINE_AI'
}

export type Language = 'ES' | 'EN';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface StrategyFoundation {
  offerStatement: string; // "Ayudo a X a solucionar Y con Z"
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
  avatarEngineering: {
    description: string;
    masterPrompt: string; // Consistency Seed
  };
  leadStrategy: {
    magnetProposal: string;
    creationPrompt: string;
    dmFlow: string;
  };
}

export interface StrategyItem {
  day: number;
  format: string; // Primary format (Reel, etc)
  hook: string;
  content_plan: string; // Summary of the 5 ideas or main script
  seo_hacks: string; // Algorithmic hacking codes
}

export interface Task extends StrategyItem {
  id: string;
  title: string; // UI compatibility (can be same as format/hook)
  completed: boolean;
  script_outline: string; // UI compatibility (maps to content_plan)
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

// Luxe Prompt Studio Types (v4.1)
export interface LuxeObject {
  id: string;
  label: string;
  category: string;
  location: string;
  prominence: string;
  visual_attributes: {
    color: string;
    texture: string;
    material: string;
    state: string;
    dimensions_relative: string;
  };
  micro_details: string[];
  pose_or_orientation: string;
  text_content: string | null;
}

export interface LuxeSpec {
  meta: {
    image_quality: string;
    image_type: string;
  };
  global_context: {
    scene_description: string;
    time_of_day: string;
    weather_atmosphere: string;
    lighting: {
      source: string;
      direction: string;
      quality: string;
      color_temp: string;
    };
  };
  color_palette: {
    dominant_hex_estimates: string[];
    accent_colors: string[];
    contrast_level: string;
  };
  composition: {
    camera_angle: string;
    framing: string;
    depth_of_field: string;
    focal_point: string;
  };
  objects: LuxeObject[];
  text_ocr: {
    present: boolean;
    content: string[];
  };
  semantic_relationships: string[];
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