export type Language = 'en' | 'ar';
export type ThemeMode = 'dark' | 'light';
export type MobileSection = 'home' | 'about' | 'projects' | 'forecast' | 'contact' | 'help' | 'ask' | 'account';
export type ProjectId = 'nac' | 'zayed' | 'alamein';
export type AboutFocus = 'all' | 'telecom' | 'realestate';

export interface BilingualText {
  en: string;
  ar: string;
}

export interface CompletedProject {
  id: ProjectId;
  imageSrc: string;
  name: BilingualText;
  corridor: BilingualText;
  areaKm2: number;
  accuracyPct: number;
  periodMonths: number;
  telecomImpact: BilingualText;
  realEstateImpact: BilingualText;
}

export interface HelpFaqItem {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export interface MenuCategory {
  id: MobileSection;
  label: BilingualText;
  description: BilingualText;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface IntroChapter {
  id: string;
  startSec: number;
  endSec: number;
  label: BilingualText;
  caption: BilingualText;
}
