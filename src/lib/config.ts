import { Building2, ReceiptText, type LucideIcon } from 'lucide-react'
import type { FieldKey } from '@/lib/entries'

export type Accent = 'teal' | 'indigo'

export type FieldConfig = {
  key: FieldKey
  label: string
  icon: LucideIcon
}

export type CompanyConfig = {
  id: 'icpa' | 'icpd'
  name: string
  description: string
  accent: Accent
  fields: FieldConfig[]
}

export const COMPANIES: CompanyConfig[] = [
  {
    id: 'icpa',
    name: 'ICPA',
    description: 'Sucursales y notas pendientes',
    accent: 'teal',
    fields: [
      { key: 'icpaSucursales', label: 'Sucursales', icon: Building2 },
      { key: 'icpaNotas', label: 'Notas pendientes', icon: ReceiptText },
    ],
  },
  {
    id: 'icpd',
    name: 'ICPD',
    description: 'Sucursales y notas pendientes',
    accent: 'indigo',
    fields: [
      { key: 'icpdSucursales', label: 'Sucursales', icon: Building2 },
      { key: 'icpdNotas', label: 'Notas pendientes', icon: ReceiptText },
    ],
  },
]

export const ACCENT_STYLES = {
  teal: {
    topBorder: 'border-t-teal-600',
    mark: 'bg-teal-600',
    dot: 'bg-teal-600',
    icon: 'text-teal-700',
    iconWrap: 'border-teal-100 bg-teal-50',
    button:
      'bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-700/30',
    focus: 'focus-visible:border-teal-600 focus-visible:ring-teal-600/20',
    chip: 'border-teal-100 bg-teal-50/70 text-teal-950',
    hint: 'text-teal-700',
  },
  indigo: {
    topBorder: 'border-t-indigo-600',
    mark: 'bg-indigo-600',
    dot: 'bg-indigo-600',
    icon: 'text-indigo-700',
    iconWrap: 'border-indigo-100 bg-indigo-50',
    button:
      'bg-indigo-700 text-white hover:bg-indigo-800 focus-visible:ring-indigo-700/30',
    focus: 'focus-visible:border-indigo-600 focus-visible:ring-indigo-600/20',
    chip: 'border-indigo-100 bg-indigo-50/70 text-indigo-950',
    hint: 'text-indigo-700',
  },
} as const
