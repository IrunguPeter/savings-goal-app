export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'KSH' | 'NGN' | 'ZAR' | 'INR' | 'JPY' | 'CNY' | 'AUD' | 'CAD' | 'CHF';

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  decimalDigits: number;
}

export const CURRENCIES: Record<CurrencyCode, Currency> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US', decimalDigits: 2 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE', decimalDigits: 2 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB', decimalDigits: 2 },
  KSH: { code: 'KSH', symbol: 'KSh', name: 'Kenyan Shilling', locale: 'sw-KE', decimalDigits: 2 },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', locale: 'en-NG', decimalDigits: 2 },
  ZAR: { code: 'ZAR', symbol: 'R', name: 'South African Rand', locale: 'en-ZA', decimalDigits: 2 },
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN', decimalDigits: 2 },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP', decimalDigits: 0 },
  CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN', decimalDigits: 2 },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU', decimalDigits: 2 },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA', decimalDigits: 2 },
  CHF: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH', decimalDigits: 2 },
};

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // ISO date string
  completed: boolean;
  completedAt?: string;
  order: number;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  currency: CurrencyCode;
  startDate: string;
  targetDate: string;
  color: string;
  icon: string;
  milestones: Milestone[];
  createdAt: string;
  updatedAt: string;
  completed: boolean;
  completedAt?: string;
}

export interface GoalFormData {
  name: string;
  description: string;
  targetAmount: number;
  currency: CurrencyCode;
  targetDate: string;
  color: string;
  icon: string;
  milestones: Omit<Milestone, 'id' | 'goalId' | 'currentAmount' | 'completed' | 'completedAt' | 'createdAt' | 'order'>[];
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: 'light' | 'dark' | 'system';
  reducedMotion: boolean;
  compactMode: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'USD',
  theme: 'system',
  reducedMotion: false,
  compactMode: false,
};

export const GOAL_COLORS = [
  '#12483b', // Deep Forest Green
  '#1b6351', // Forest Teal
  '#003026', // Darker Green
  '#835500', // Warm Amber
  '#e09f3e', // Gold
  '#003025', // Muted Teal
  '#0d1b2e', // Navy
  '#5a00c6', // Purple
  '#c62828', // Red
  '#2e7d32', // Green
];

export const GOAL_ICONS = [
  'target',
  'home',
  'car',
  'plane',
  'graduation-cap',
  'heart',
  'gift',
  'briefcase',
  'shopping-bag',
  'piggy-bank',
  'landmark',
  'camera',
  'gamepad-2',
  'music',
  'book-open',
  'dumbbell',
  'anchor',
  'rocket',
  'star',
  'sparkles',
];