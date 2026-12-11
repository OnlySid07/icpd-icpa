import type { ChangeEvent } from 'react'

import { parseAmount } from '@/lib/money'

export type AmountMode = 'cents' | 'decimal'

export function countSeparators(value: string) {
  return (value.match(/[.,]/g) ?? []).length
}

/**
 * El usuario escribió un separador (punto o coma) para pasar del modo
 * céntimos al modo decimal. Se comprueba el carácter insertado y, como
 * respaldo, que solo se haya añadido un separador a lo ya mostrado.
 */
export function isTypedSeparator(
  event: ChangeEvent<HTMLInputElement>,
  display: string,
) {
  const raw = event.target.value
  const data = (event.nativeEvent as InputEvent).data

  if (data === '.' || data === ',') return true

  return (
    raw.length === display.length + 1 &&
    countSeparators(raw) === countSeparators(display) + 1 &&
    raw.replace(/[.,]/g, '') === display.replace(/[.,]/g, '')
  )
}

/**
 * Limpia lo escrito en modo decimal: admite un separador y hasta dos
 * decimales. Si se pega un monto formateado ("10,000.50"), lo normaliza.
 */
export function sanitizeDecimalDraft(raw: string) {
  const cleaned = raw.replace(/[^\d.,]/g, '')
  if (!cleaned) return ''

  const separators = countSeparators(cleaned)

  if (separators > 1) {
    const parsed = parseAmount(cleaned)
    return parsed === null ? '' : parsed.toFixed(2)
  }

  if (separators === 1) {
    const separator = cleaned.includes(',') ? ',' : '.'
    const [whole, decimals = ''] = cleaned.split(/[.,]/)

    if (decimals.length > 2) {
      // Una coma seguida de 3 dígitos suele ser de miles: "10,000".
      if (separator === ',' && decimals.length === 3 && whole.length <= 3) {
        const parsed = parseAmount(cleaned)
        return parsed === null ? '' : parsed.toFixed(2)
      }

      return `${whole}${separator}${decimals.slice(0, 2)}`
    }
  }

  return cleaned
}
