export interface Chapter {
  id: number;
  revelation_place: string;
  revelation_order: number;
  bismillah_pre: boolean;
  name_simple: string;
  name_complex: string;
  name_arabic: string;
  verses_count: number;
  translated_name: {
    language_name: string;
    name: string;
  };
}

export interface Verse {
  id: number;
  verse_key: string;
  text_uthmani: string;
  translations: {
    id: number;
    resource_id: number;
    text: string;
  }[];
}

export interface TafsirResponse {
  text: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  isLoading?: boolean;
}

export enum AppView {
  HOME = 'HOME',
  SURAH = 'SURAH',
  SEARCH = 'SEARCH',
  AI_CHAT = 'AI_CHAT'
}

export enum AppLanguage {
  AR = 'AR',
  ENG = 'ENG',
  HIN = 'HIN',
  BANG = 'BANG'
}

export enum AppTheme {
  EMERALD = 'EMERALD',
  ROYAL_OUD = 'ROYAL_OUD',
  MIDNIGHT = 'MIDNIGHT',
  IVORY = 'IVORY',
  CUSTOM = 'CUSTOM'
}

export interface CustomThemeConfig {
  accent: string;
  bgMode: 'light' | 'warm' | 'dark';
}

