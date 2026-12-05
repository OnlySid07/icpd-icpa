import { Building2, ReceiptText, type LucideIcon } from 'lucide-react'
import type { Currency, FieldKey } from '@/lib/entries'

export type Accent = 'teal' | 'indigo'

export type FieldConfig = {
  key: FieldKey
  label: string
  currency: Currency
  icon: LucideIcon
}

export type CompanyConfig = {
  id: 'icpa' | 'icpd'
  name: string
  description: string
  accent: Accent
  fields: FieldConfig[]
}

export const CURRENCIES: Currency[] = ['USD', 'PEN']

export const CURRENCY_META: Record<
  Currency,
  { name: string; plural: string; symbol: string }
> = {
  PEN: { name: 'Soles', plural: 'soles', symbol: 'S/' },
  USD: { name: 'Dólares', plural: 'dólares', symbol: 'US$' },
}

export const COMPANIES: CompanyConfig[] = [
  {
    id: 'icpd',
    name: 'ICPD',
    description: 'Sucursales y notas pendientes',
    accent: 'indigo',
    fields: [
      {
        key: 'icpdSucursalesPEN',
        label: 'Sucursales',
        currency: 'PEN',
        icon: Building2,
      },
      {
        key: 'icpdNotasPEN',
        label: 'Notas pendientes',
        currency: 'PEN',
        icon: ReceiptText,
      },
      {
        key: 'icpdSucursalesUSD',
        label: 'Sucursales',
        currency: 'USD',
        icon: Building2,
      },
      {
        key: 'icpdNotasUSD',
        label: 'Notas pendientes',
        currency: 'USD',
        icon: ReceiptText,
      },
    ],
  },
  {
    id: 'icpa',
    name: 'ICPA',
    description: 'Sucursales y notas pendientes',
    accent: 'teal',
    fields: [
      {
        key: 'icpaSucursalesPEN',
        label: 'Sucursales',
        currency: 'PEN',
        icon: Building2,
      },
      {
        key: 'icpaNotasPEN',
        label: 'Notas pendientes',
        currency: 'PEN',
        icon: ReceiptText,
      },
      {
        key: 'icpaSucursalesUSD',
        label: 'Sucursales',
        currency: 'USD',
        icon: Building2,
      },
      {
        key: 'icpaNotasUSD',
        label: 'Notas pendientes',
        currency: 'USD',
        icon: ReceiptText,
      },
    ],
  },
]

export const FIELD_CURRENCIES = Object.fromEntries(
  COMPANIES.flatMap((company) =>
    company.fields.map((field) => [field.key, field.currency]),
  ),
) as Record<FieldKey, Currency>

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
    drop: 'border-teal-500 ring-2 ring-teal-600/15',
    dropFlat: 'bg-teal-50/70 ring-2 ring-inset ring-teal-600/40',
    dropPill: 'border-teal-200 bg-teal-50 text-teal-800',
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
    drop: 'border-indigo-500 ring-2 ring-indigo-600/15',
    dropFlat: 'bg-indigo-50/70 ring-2 ring-inset ring-indigo-600/40',
    dropPill: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
} as const
