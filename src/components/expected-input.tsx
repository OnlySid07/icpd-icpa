import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'

import { Input } from '@/components/ui/input'
import {
  isTypedSeparator,
  sanitizeDecimalDraft,
  type AmountMode,
} from '@/lib/amount-input'
import { CURRENCY_META } from '@/lib/config'
import type { Currency } from '@/lib/entries'
import { centsToAmount, formatNumber, parseAmount } from '@/lib/money'
import { cn } from '@/lib/utils'

type ExpectedInputProps = {
  id: string
  value: number | null
  currency: Currency
  label: string
  onChange: (value: number | null) => void
}

export function ExpectedInput({
  id,
  value,
  currency,
  label,
  onChange,
}: ExpectedInputProps) {
  const [draft, setDraft] = useState(
    value !== null ? formatNumber(value) : '',
  )
  const [digits, setDigits] = useState('')
  const [mode, setMode] = useState<AmountMode>('cents')
  const [focused, setFocused] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const selectionRef = useRef<{ start: number; end: number } | null>(null)

  const displayValue = dirty
    ? mode === 'cents'
      ? digits
      : draft
    : draft

  useEffect(() => {
    if (focused) return

    setDraft(value !== null ? formatNumber(value) : '')
    setDigits('')
    setMode('cents')
    setDirty(false)
    setInvalid(false)
  }, [value, focused])

  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || document.activeElement !== input) return

    const selection = selectionRef.current
    if (selection) {
      input.setSelectionRange(selection.start, selection.end)
      selectionRef.current = null
      return
    }

    if (dirty && mode === 'cents') {
      const end = input.value.length
      input.setSelectionRange(end, end)
    }
  }, [draft, digits, mode, dirty])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    const wasDirty = dirty

    if (invalid) setInvalid(false)
    if (!wasDirty) setDirty(true)

    if (mode === 'cents') {
      const native = event.nativeEvent as InputEvent
      const isDelete = native.inputType?.startsWith('delete')

      // Borrar quita el último dígito, sin quedarse atascado en "0.00".
      if (isDelete && raw.length < displayValue.length) {
        if (!raw) {
          setDigits('')
          setDraft('')
          return
        }

        setDigits(digits.slice(0, -1))
        return
      }

      // Solo dígitos: se mantiene el modo céntimos (40 = 0.40).
      if (!isTypedSeparator(event, displayValue)) {
        const rawDigits = raw.replace(/\D/g, '')
        const normalized = rawDigits
          .replace(/^0+(?=\d)/, '')
          .slice(0, 12)
        setDigits(normalized)
        return
      }

      // Punto o coma: se pasa a decimal usando los dígitos como enteros.
      const separator = raw.includes(',') ? ',' : '.'
      const whole = digits.replace(/^0+(?=\d)/, '') || '0'
      const next = `${whole}${separator}00`
      const start = whole.length + 1
      selectionRef.current = { start, end: start + 2 }
      setDigits('')
      setDraft(next)
      setMode('decimal')
      return
    }

    if (!raw) {
      setDraft('')
      setMode('cents')
      return
    }

    // Al escribir "10000." se completan los ceros y quedan seleccionados
    // para poder escribir otros decimales encima si hace falta.
    if (raw.length > draft.length && /^\d+[.,]$/.test(raw)) {
      const start = raw.length
      selectionRef.current = { start, end: start + 2 }
      setDraft(`${raw}00`)
      return
    }

    const next = sanitizeDecimalDraft(raw)
    if (!next) {
      setDraft('')
      setMode('cents')
      return
    }

    setDraft(next)
  }

  function commit() {
    if (!dirty) {
      setDraft(value !== null ? formatNumber(value) : '')
      setInvalid(false)
      return
    }

    if (mode === 'cents') {
      if (!digits) {
        onChange(null)
        setDraft('')
        setDigits('')
        setMode('cents')
        setDirty(false)
        setInvalid(false)
        return
      }

      const amount = centsToAmount(digits)
      onChange(amount)
      setDraft(formatNumber(amount))
      setDigits('')
      setMode('cents')
      setDirty(false)
      setInvalid(false)
      return
    }

    const trimmed = draft.trim()

    if (!trimmed) {
      onChange(null)
      setDraft('')
      setDirty(false)
      setInvalid(false)
      return
    }

    const parsed = parseAmount(trimmed)
    if (parsed === null || parsed < 0) {
      setInvalid(true)
      return
    }

    onChange(parsed)
    setDraft(formatNumber(parsed))
    setDigits('')
    setMode('cents')
    setDirty(false)
    setInvalid(false)
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center font-mono text-[11px] text-muted-foreground">
        {CURRENCY_META[currency].symbol}
      </span>
      <Input
        id={id}
        ref={inputRef}
        value={displayValue}
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        placeholder="0.00"
        aria-label={label}
        aria-invalid={invalid || undefined}
        title={
          invalid
            ? 'Escribe un monto válido'
            : 'Solo dígitos: céntimos (40 = 0.40) · Con punto o coma: decimal (40. = 40.00)'
        }
        onFocus={(event) => {
          setFocused(true)
          setDirty(false)
          setDigits('')
          setMode('cents')
          setInvalid(false)
          setDraft(value !== null ? formatNumber(value) : '')
          event.currentTarget.select()
        }}
        onBlur={() => {
          setFocused(false)
          commit()
        }}
        onChange={handleChange}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setDraft(value !== null ? formatNumber(value) : '')
            setDigits('')
            setMode('cents')
            setDirty(false)
            setInvalid(false)
            event.currentTarget.blur()
            return
          }

          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
            inputRef.current?.select()
          }
        }}
        className={cn(
          'h-9 bg-white pl-10 font-mono text-sm tabular-nums',
          currency === 'USD' && 'pl-11',
        )}
      />
    </div>
  )
}
