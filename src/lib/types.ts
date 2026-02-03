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

export type UserProfile = {
  id?: string;
  displayName: string;
  email: string;
  photoURL: string;
  createdAt: string;
};

export type Booking = {
  id?: string;
  userId: string;
  userEmail: string;
  audioWorkId: string;
  audioWorkTitle: {
    en: string;
    ar: string;
  };
  status: 'Pending' | 'Contacted' | 'Completed' | 'Cancelled';
  createdAt: string;
};
