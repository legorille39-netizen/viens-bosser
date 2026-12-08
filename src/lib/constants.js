export const APP_NAME = 'Viens bosser'
export const APP_VERSION = '1.0.0'
export const BACKUP_FORMAT = 'viens-bosser-backup'
export const BACKUP_VERSION = 1

// Modèle Flash gratuit recommandé au moment de la création de l'app.
// Il peut être remplacé à tout moment dans Paramètres → Clé API Gemini.
export const DEFAULT_MODEL = 'gemini-3.8-flash'

export const MODEL_SUGGESTIONS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
]

export const DEFAULT_SETTINGS = {
  name: '',
  email: '',
  apiKey: '',
  model: DEFAULT_MODEL,
  appearance: 'violet',
  notifications: false,
  reducedMotion: false,
  dailyGoal: 20,
  onboarded: false,
}

export const SUBJECT_COLORS = [
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Rose', value: '#f472b6' },
  { name: 'Jaune', value: '#fbbf24' },
  { name: 'Vert', value: '#34d399' },
  { name: 'Bleu', value: '#60a5fa' },
  { name: 'Orange', value: '#fb923c' },
]

export const SUBJECT_ICONS = [
  'BookOpen',
  'Brain',
  'Calculator',
  'FlaskConical',
  'Globe2',
  'Landmark',
  'Code2',
  'Languages',
  'Music',
  'Palette',
  'Microscope',
  'Briefcase',
  'Atom',
  'Cpu',
  'Heart',
  'Scale',
  'Leaf',
]

export const APPEARANCES = [
  { id: 'violet', label: 'Nuit violette', description: 'Le thème signature' },
  { id: 'noir', label: 'Noir profond', description: 'Pour économiser l’écran' },
  { id: 'prune', label: 'Prune douce', description: 'Un peu plus chaleureux' },
]

export const RATING_LABELS = {
  again: 'À revoir',
  good: 'Bien',
  easy: 'Facile',
}
