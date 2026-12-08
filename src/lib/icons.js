import {
  Atom,
  BookOpen,
  Brain,
  Briefcase,
  Calculator,
  Code2,
  Cpu,
  FlaskConical,
  Globe2,
  Heart,
  Landmark,
  Languages,
  Leaf,
  Microscope,
  Music,
  Palette,
  Scale,
} from 'lucide-react'

export const SUBJECT_ICON_MAP = {
  BookOpen,
  Brain,
  Calculator,
  FlaskConical,
  Globe2,
  Landmark,
  Code2,
  Languages,
  Music,
  Palette,
  Microscope,
  Briefcase,
  Atom,
  Cpu,
  Heart,
  Scale,
  Leaf,
}

export function getSubjectIcon(name) {
  return SUBJECT_ICON_MAP[name] || BookOpen
}
