import type { Currency } from '@/lib/entries'

const numberFormatter = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  PEN: 'S/',
  USD: 'US$',
}

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function formatMoney(value: number, currency: Currency) {
  return `${CURRENCY_SYMBOLS[currency]}\u00A0${numberFormatter.format(
    roundMoney(value),
  )}`
}

export function formatNumber(value: number) {
  return numberFormatter.format(roundMoney(value))
}

/** Convierte dígitos de céntimos en un monto: "2" → 0.02, "100" → 1.00. */
export function centsToAmount(digits: string) {
  if (!digits) return 0
  return roundMoney(Number(digits) / 100)
}
