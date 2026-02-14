
export type ContentType = 'pdf' | 'text' | 'url' | 'video' | 'audio' | 'image_gen' | 'none';

export interface Source {
  title: string;
  uri: string;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  sources?: Source[];
  flashcards?: Flashcard[];
  isSummary?: boolean;
  imageUrl?: string;
  audioData?: string;
}

export interface StudyContext {
  type: ContentType;
  content: string; // Base64 or plain text
  fileName?: string;
  mimeType?: string;
}

export interface AppState {
  context: StudyContext | null;
  messages: ChatMessage[];
  isProcessing: boolean;
  error: string | null;
}
