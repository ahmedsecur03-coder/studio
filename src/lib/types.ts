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
  category: string;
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

export type Category = {
  id?: string;
  name: {
    en: string;
    ar: string;
  };
  description: {
    en: string;
    ar: string;
  };
};
