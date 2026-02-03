export type AudioCategory = 'Commercial' | 'Documentary' | 'Storytelling' | 'Religious' | 'Khaleeji' | 'Corporate';

export type AudioWork = {
  id: string;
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
  waveform: number[]; // For a cool visual effect in the player. Values from 0 to 1.
};
