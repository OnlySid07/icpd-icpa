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

/**
 * Acepta montos escritos de forma normal, por ejemplo "5000", "5,000.50",
 * "5000,50" o "5.000,50". Se usa para el monto esperado.
 */
export function parseAmount(raw: string): number | null {
  let value = raw.trim().replace(/[^\d.,-]/g, '')
  if (!value) return null

  const isNegative = value.startsWith('-')
  value = value.replace(/-/g, '')
  if (!value) return null

  const lastComma = value.lastIndexOf(',')
  const lastDot = value.lastIndexOf('.')
  let normalized = value

  if (lastComma !== -1 && lastDot !== -1) {
    const decimalSeparator = lastComma > lastDot ? ',' : '.'
    const thousandsSeparator = decimalSeparator === ',' ? /\./g : /,/g
    normalized = value
      .replace(thousandsSeparator, '')
      .replace(decimalSeparator, '.')
  } else if (lastComma !== -1) {
    const parts = value.split(',')
    if (parts.length === 2) {
      normalized =
        parts[1].length === 3 && parts[0].length <= 3
          ? parts.join('')
          : parts.join('.')
    } else {
      const lastPart = parts.at(-1) ?? ''
      normalized =
        lastPart.length === 3
          ? parts.join('')
          : `${parts.slice(0, -1).join('')}.${lastPart}`
    }
  } else if (lastDot !== -1) {
    const parts = value.split('.')
    if (parts.length > 2) normalized = parts.join('')
  }

  const parsed = Number(normalized)
  if (!Number.isFinite(parsed)) return null

  return roundMoney(isNegative ? -parsed : parsed)
}
