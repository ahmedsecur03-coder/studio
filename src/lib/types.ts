export type AudioCategory = 'Commercial' | 'Documentary' | 'Storytelling' | 'Religious' | 'Khaleeji' | 'Corporate';

export type AudioWork = {
  id?: string;
  title: {
    en: string;
    ar: string;
  };
  description: {
    en: string;
    ar: string;
  };
  category: AudioCategory;
  language: 'Arabic' | 'English' | 'Both';
  style: string;
  audioSrc: string;
  waveform: number[];
  aiGeneratedScriptId?: string;
  originalScript?: {
    en: string;
    ar: string;
  };
};
