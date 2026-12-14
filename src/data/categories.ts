import { ElementCategory, LocalizedText } from '../types';

export interface CategoryMeta {
  id: ElementCategory;
  name: LocalizedText;
  bg: string;
  border: string;
  text: string;
  badgeBg: string;
  dot: string;
}

export const CATEGORY_META: Record<ElementCategory, CategoryMeta> = {
  'nonmetal': {
    id: 'nonmetal',
    name: { ca: 'No-metalls', es: 'No metales', en: 'Nonmetals' },
    bg: 'bg-emerald-100 hover:bg-emerald-200',
    border: 'border-emerald-400',
    text: 'text-emerald-950',
    badgeBg: 'bg-emerald-500',
    dot: '#10b981',
  },
  'noble-gas': {
    id: 'noble-gas',
    name: { ca: 'Gasos nobles', es: 'Gases nobles', en: 'Noble gases' },
    bg: 'bg-sky-100 hover:bg-sky-200',
    border: 'border-sky-400',
    text: 'text-sky-950',
    badgeBg: 'bg-sky-500',
    dot: '#0ea5e9',
  },
  'alkali-metal': {
    id: 'alkali-metal',
    name: { ca: 'Metalls alcalins', es: 'Metales alcalinos', en: 'Alkali metals' },
    bg: 'bg-rose-100 hover:bg-rose-200',
    border: 'border-rose-400',
    text: 'text-rose-950',
    badgeBg: 'bg-rose-500',
    dot: '#f43f5e',
  },
  'alkaline-earth': {
    id: 'alkaline-earth',
    name: { ca: 'Alcalinoterris', es: 'Alcalinotérreos', en: 'Alkaline earth metals' },
    bg: 'bg-amber-100 hover:bg-amber-200',
    border: 'border-amber-400',
    text: 'text-amber-950',
    badgeBg: 'bg-amber-500',
    dot: '#f59e0b',
  },
  'metalloid': {
    id: 'metalloid',
    name: { ca: 'Metal·loides', es: 'Metaloides', en: 'Metalloids' },
    bg: 'bg-teal-100 hover:bg-teal-200',
    border: 'border-teal-400',
    text: 'text-teal-950',
    badgeBg: 'bg-teal-500',
    dot: '#14b8a6',
  },
  'halogen': {
    id: 'halogen',
    name: { ca: 'Halògens', es: 'Halógenos', en: 'Halogens' },
    bg: 'bg-indigo-100 hover:bg-indigo-200',
    border: 'border-indigo-400',
    text: 'text-indigo-950',
    badgeBg: 'bg-indigo-500',
    dot: '#6366f1',
  },
  'post-transition': {
    id: 'post-transition',
    name: { ca: 'Altres metalls', es: 'Otros metales', en: 'Post-transition metals' },
    bg: 'bg-cyan-100 hover:bg-cyan-200',
    border: 'border-cyan-400',
    text: 'text-cyan-950',
    badgeBg: 'bg-cyan-600',
    dot: '#0891b2',
  },
  'transition-metal': {
    id: 'transition-metal',
    name: { ca: 'Metalls de transició', es: 'Metales de transición', en: 'Transition metals' },
    bg: 'bg-orange-100 hover:bg-orange-200',
    border: 'border-orange-300',
    text: 'text-orange-950',
    badgeBg: 'bg-orange-500',
    dot: '#f97316',
  },
  'lanthanide': {
    id: 'lanthanide',
    name: { ca: 'Lantànids', es: 'Lantánidos', en: 'Lanthanides' },
    bg: 'bg-purple-100 hover:bg-purple-200',
    border: 'border-purple-400',
    text: 'text-purple-950',
    badgeBg: 'bg-purple-500',
    dot: '#a855f7',
  },
  'actinide': {
    id: 'actinide',
    name: { ca: 'Actínids', es: 'Actínidos', en: 'Actinides' },
    bg: 'bg-fuchsia-100 hover:bg-fuchsia-200',
    border: 'border-fuchsia-400',
    text: 'text-fuchsia-950',
    badgeBg: 'bg-fuchsia-500',
    dot: '#d946ef',
  },
};

export const ALL_CATEGORIES: ElementCategory[] = [
  'alkali-metal',
  'alkaline-earth',
  'transition-metal',
  'post-transition',
  'metalloid',
  'nonmetal',
  'halogen',
  'noble-gas',
  'lanthanide',
  'actinide',
];
