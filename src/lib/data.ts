import type { AudioWork, AudioCategory } from '@/lib/types';

const generateWaveform = () => Array.from({ length: 100 }, () => Math.random());

export const audioWorks: AudioWork[] = [
  {
    id: '1',
    title: {
      en: 'National Day Anthem',
      ar: 'نشيد اليوم الوطني',
    },
    description: {
      en: 'A powerful and patriotic piece for the UAE National Day celebrations. Featuring a full orchestral arrangement.',
      ar: 'عمل وطني قوي احتفالاً باليوم الوطني لدولة الإمارات العربية المتحدة. يتميز بتوزيع أوركسترالي كامل.',
    },
    category: 'Commercial',
    language: 'Arabic',
    style: 'Patriotic',
    audioSrc: '/audio/sample1.mp3',
    waveform: generateWaveform(),
  },
  {
    id: '2',
    title: {
      en: 'Desert Documentary',
      ar: 'وثائقي الصحراء',
    },
    description: {
      en: 'Narration for a documentary exploring the unique ecosystem of the Arabian desert. A calm and informative tone.',
      ar: 'تعليق صوتي لفيلم وثائقي يستكشف النظام البيئي الفريد للصحراء العربية. نبرة هادئة وغنية بالمعلومات.',
    },
    category: 'Documentary',
    language: 'Arabic',
    style: 'Informative',
    audioSrc: '/audio/sample2.mp3',
    waveform: generateWaveform(),
  },
  {
    id: '3',
    title: {
      en: 'Luxury Real Estate Ad',
      ar: 'إعلان عقارات فاخرة',
    },
    description: {
      en: 'A sophisticated and aspirational voice-over for a high-end property development in Dubai.',
      ar: 'تعليق صوتي راقٍ وطموح لمشروع عقاري فاخر في دبي.',
    },
    category: 'Khaleeji',
    language: 'Arabic',
    style: 'Luxurious',
    audioSrc: '/audio/sample3.mp3',
    waveform: generateWaveform(),
  },
  {
    id: '4',
    title: {
      en: 'Tech Startup Explainer',
      ar: 'فيديو توضيحي لشركة ناشئة',
    },
    description: {
      en: 'An energetic and clear voice-over for an international tech startup. Delivered in both English and Arabic.',
      ar: 'تعليق صوتي واضح ومفعم بالحيوية لشركة تكنولوجيا عالمية ناشئة. تم تقديمه باللغتين العربية والإنجليزية.',
    },
    category: 'Corporate',
    language: 'Both',
    style: 'Energetic',
    audioSrc: '/audio/sample1.mp3',
    waveform: generateWaveform(),
  },
    {
    id: '5',
    title: {
      en: 'Audiobook: Tales of Arabia',
      ar: 'كتاب صوتي: حكايات من جزيرة العرب',
    },
    description: {
      en: 'Character-driven narration for a collection of classic Arabian folk tales. Multiple voices and accents.',
      ar: 'سرد قصصي يعتمد على الشخصيات لمجموعة من الحكايات الشعبية العربية الكلاسيكية. أصوات ولهجات متعددة.',
    },
    category: 'Storytelling',
    language: 'Arabic',
    style: 'Narrative',
    audioSrc: '/audio/sample2.mp3',
    waveform: generateWaveform(),
  },
  {
    id: '6',
    title: {
      en: 'Ramadan Reflections',
      ar: 'تأملات رمضانية',
    },
    description: {
      en: 'A series of short, inspirational religious reminders for the holy month of Ramadan. A respectful and serene tone.',
      ar: 'سلسلة من الخواطر الدينية القصيرة والملهمة لشهر رمضان المبارك. بلهجة محترمة وهادئة.',
    },
    category: 'Religious',
    language: 'Arabic',
    style: 'Inspirational',
    audioSrc: '/audio/sample3.mp3',
    waveform: generateWaveform(),
  },
];
