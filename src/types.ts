export type Role = 'user' | 'model';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: number;
  imageAttachment?: {
    dataUrl: string;
    mimeType: string;
  };
  groundingSources?: GroundingSource[];
  isStreaming?: boolean;
  isError?: boolean;
  modelUsed?: string;
  audioUrl?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  model: string;
  systemInstruction?: string;
  enableSearch?: boolean;
  pinned?: boolean;
}

export interface Persona {
  id: string;
  title: string;
  description: string;
  iconName: string;
  systemInstruction: string;
  category: 'general' | 'coding' | 'writing' | 'learning' | 'urdu';
  samplePrompts: string[];
}

export interface ImageGenResult {
  id: string;
  prompt: string;
  imageUrl: string;
  timestamp: number;
  aspectRatio: string;
}
