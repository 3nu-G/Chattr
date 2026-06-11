export interface Attachment {
  name: string;
  mimeType: string;
  data: string; // base64 data URI
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  attachments?: Attachment[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

export interface WebDAVSettings {
  url: string;
  username: string;
  password: string;
}

export interface AppSettings {
  apiKey: string;
  chatModel: string;
  ttsModel: string;
  thinkingMode: boolean;
  systemPrompt: string;
  memory: string;
  theme: 'light' | 'dark' | 'system';
  webdav: WebDAVSettings;
}

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  chatModel: 'gemini-2.5-flash',
  ttsModel: 'v1/audio', // Placeholder for potential TTS service
  thinkingMode: false,
  systemPrompt: 'You are a helpful, respectful, and honest AI assistant. Always answer as helpfully as possible, while being concise. You are acting through an interface similar to OpenWebUI.',
  memory: '',
  theme: 'dark',
  webdav: {
    url: '',
    username: '',
    password: ''
  }
};
