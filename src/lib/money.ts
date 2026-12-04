const moneyFormatter = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const numberFormatter = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function formatMoney(value: number) {
  return moneyFormatter.format(roundMoney(value))
}

export function formatNumber(value: number) {
  return numberFormatter.format(roundMoney(value))
}

/**
 * Acepta montos como "1500", "1,500.50", "1500,50" o "1.500,50".
 * Devuelve null cuando el texto no representa un número.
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
