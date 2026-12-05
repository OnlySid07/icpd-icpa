import { useEffect, useRef, useState } from 'react'

import { Input } from '@/components/ui/input'
import { CURRENCY_META } from '@/lib/config'
import type { Currency } from '@/lib/entries'
import { formatNumber, parseAmount } from '@/lib/money'
import { cn } from '@/lib/utils'

type ExpectedInputProps = {
  id: string
  value: number
  currency: Currency
  label: string
  onChange: (value: number) => void
}

export function ExpectedInput({
  id,
  value,
  currency,
  label,
  onChange,
}: ExpectedInputProps) {
  const [draft, setDraft] = useState(
    value > 0 ? formatNumber(value) : '',
  )
  const [focused, setFocused] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (focused) return

    setDraft(value > 0 ? formatNumber(value) : '')
    setInvalid(false)
  }, [value, focused])

  function commit() {
    const trimmed = draft.trim()

    if (!trimmed) {
      onChange(0)
      setDraft('')
      setInvalid(false)
      return
    }

    const parsed = parseAmount(trimmed)
    if (parsed === null || parsed < 0) {
      setInvalid(true)
      return
    }

    onChange(parsed)
    setDraft(parsed > 0 ? formatNumber(parsed) : '')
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
        value={draft}
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        placeholder="0.00"
        aria-label={label}
        aria-invalid={invalid || undefined}
        title={invalid ? 'Escribe un monto válido' : undefined}
        onFocus={(event) => {
          setFocused(true)
          setInvalid(false)
          event.currentTarget.select()
        }}
        onBlur={() => {
          setFocused(false)
          commit()
        }}
        onChange={(event) => {
          setDraft(event.target.value)
          if (invalid) setInvalid(false)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setDraft(value > 0 ? formatNumber(value) : '')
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
