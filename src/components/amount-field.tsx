import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, CornerDownLeft, Plus, RotateCcw, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ACCENT_STYLES,
  type Accent,
  type FieldConfig,
} from '@/lib/config'
import type { Entry } from '@/lib/entries'
import { formatMoney, formatNumber, parseAmount } from '@/lib/money'
import { cn } from '@/lib/utils'

const timeFormatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

type AmountFieldProps = {
  companyName: string
  field: FieldConfig
  accent: Accent
  entries: Entry[]
  total: number
  onAdd: (amount: number) => void
  onRemove: (id: string) => void
  onReset: () => void
}

export function AmountField({
  companyName,
  field,
  accent,
  entries,
  total,
  onAdd,
  onRemove,
  onReset,
}: AmountFieldProps) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [lastAddedAt, setLastAddedAt] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const styles = ACCENT_STYLES[accent]
  const Icon = field.icon
  const newestFirst = [...entries].reverse()

  useEffect(() => {
    if (lastAddedAt === null) return

    const timer = window.setTimeout(() => setLastAddedAt(null), 1800)
    return () => window.clearTimeout(timer)
  }, [lastAddedAt])

  useEffect(() => {
    if (entries.length === 0) setConfirming(false)
  }, [entries.length])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const amount = parseAmount(value)

    if (amount === null) {
      setError('Escribe un monto válido.')
      inputRef.current?.focus()
      return
    }

    if (amount <= 0) {
      setError('El monto debe ser mayor que cero.')
      inputRef.current?.focus()
      return
    }

    onAdd(amount)
    setValue('')
    setError(null)
    setLastAddedAt(Date.now())
    inputRef.current?.focus()
  }

  return (
    <section
      data-field={field.key}
      className="rounded-xl border border-neutral-200 bg-white p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-lg border',
              styles.iconWrap,
            )}
          >
            <Icon className={cn('size-4', styles.icon)} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-neutral-900">
              {field.label}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {entries.length === 0
                ? 'Sin movimientos'
                : `${entries.length} ${
                    entries.length === 1 ? 'movimiento' : 'movimientos'
                  }`}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Total
          </p>
          <p
            key={entries.length}
            data-total={total}
            aria-live="polite"
            className="animate-amount-in font-mono text-lg font-medium leading-tight tabular-nums text-neutral-950"
          >
            {formatMoney(total)}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex items-stretch gap-2">
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-mono text-sm text-muted-foreground">
            S/
          </span>
          <Input
            ref={inputRef}
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              if (error) setError(null)
            }}
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            placeholder="0.00"
            aria-label={`Monto para ${field.label} de ${companyName}`}
            aria-invalid={error ? true : undefined}
            className={cn(
              'h-10 bg-white pl-9 font-mono text-base tabular-nums md:text-sm',
              styles.focus,
            )}
          />
        </div>
        <Button
          type="submit"
          className={cn('h-10 shrink-0 px-3.5', styles.button)}
        >
          <Plus className="size-4" aria-hidden="true" />
          Agregar
        </Button>
      </form>

      <div className="mt-1.5 flex min-h-5 items-center">
        {error ? (
          <p className="text-xs font-medium text-destructive">{error}</p>
        ) : lastAddedAt !== null ? (
          <p
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium',
              styles.hint,
            )}
          >
            <Check className="size-3.5" aria-hidden="true" />
            Monto sumado
          </p>
        ) : (
          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <CornerDownLeft className="size-3" aria-hidden="true" />
            Presiona Enter para sumar
          </p>
        )}
      </div>

      {entries.length > 0 && (
        <div className="mt-2.5 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto overscroll-contain pr-1">
          {newestFirst.map((entry) => (
            <span
              key={entry.id}
              title={`Agregado el ${timeFormatter.format(entry.createdAt)}`}
              className={cn(
                'inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums',
                styles.chip,
              )}
            >
              {formatNumber(entry.amount)}
              <button
                type="button"
                onClick={() => onRemove(entry.id)}
                aria-label={`Quitar ${formatMoney(entry.amount)}`}
                className="ml-0.5 rounded-sm opacity-45 outline-none transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-current/30"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex min-h-8 items-center justify-between gap-2 border-t border-dashed border-neutral-200 pt-2.5">
        <p className="text-[11px] text-muted-foreground">
          {entries.length === 0
            ? 'Los montos que agregues aparecerán aquí.'
            : 'Puedes quitar un monto con la ×.'}
        </p>

        {entries.length > 0 &&
          (confirming ? (
            <div className="flex shrink-0 items-center gap-1">
              <span className="text-[11px] text-muted-foreground">
                ¿Borrar {entries.length}?
              </span>
              <Button
                type="button"
                size="xs"
                variant="destructive"
                onClick={() => {
                  onReset()
                  setConfirming(false)
                }}
              >
                Sí
              </Button>
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => setConfirming(false)}
              >
                No
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => setConfirming(true)}
              className="shrink-0 text-muted-foreground hover:text-destructive"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Reiniciar
            </Button>
          ))}
      </div>
    </section>
  )
}
