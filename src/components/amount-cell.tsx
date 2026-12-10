import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
} from 'react'
import {
  ArrowDownToLine,
  ArrowRightLeft,
  Check,
  CornerDownLeft,
  GripVertical,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react'

import { CurrencyBadge } from '@/components/currency-badge'
import { ExpectedInput } from '@/components/expected-input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  ACCENT_STYLES,
  COMPANIES,
  CURRENCY_META,
  type Accent,
  type FieldConfig,
} from '@/lib/config'
import {
  FIELD_KEYS,
  type DraggedEntry,
  type Entry,
  type FieldKey,
} from '@/lib/entries'
import {
  centsToAmount,
  formatMoney,
  formatNumber,
  parseAmount,
  roundMoney,
} from '@/lib/money'
import { cn } from '@/lib/utils'

const EXPECTED_STATUS_STYLES = {
  none: {
    badge: 'border-neutral-200 bg-neutral-100 text-neutral-500',
    bar: 'bg-neutral-300',
  },
  complete: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    bar: 'bg-emerald-500',
  },
  short: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    bar: 'bg-amber-500',
  },
  over: {
    badge: 'border-rose-200 bg-rose-50 text-rose-800',
    bar: 'bg-rose-500',
  },
} as const

const timeFormatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

type AmountMode = 'cents' | 'decimal'

function countSeparators(value: string) {
  return (value.match(/[.,]/g) ?? []).length
}

/**
 * El usuario escribió un separador (punto o coma) para pasar del modo
 * céntimos al modo decimal. Se comprueba el carácter insertado y, como
 * respaldo, que solo se haya añadido un separador a lo ya mostrado.
 */
function isTypedSeparator(event: ChangeEvent<HTMLInputElement>, display: string) {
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
function sanitizeDecimalDraft(raw: string) {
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

type AmountCellProps = {
  companyName: string
  field: FieldConfig
  accent: Accent
  entries: Entry[]
  total: number
  expected: number
  onExpectedChange: (value: number) => void
  dragged: DraggedEntry | null
  onAdd: (amount: number) => void
  onRemove: (id: string) => void
  onReset: () => void
  onDragStart: (key: FieldKey, id: string) => void
  onDragEnd: () => void
  onMove: (from: FieldKey, to: FieldKey, id: string) => void
  flat?: boolean
  showFieldLabel?: boolean
}

export function AmountCell({
  companyName,
  field,
  accent,
  entries,
  total,
  expected,
  onExpectedChange,
  dragged,
  onAdd,
  onRemove,
  onReset,
  onDragStart,
  onDragEnd,
  onMove,
  flat = false,
  showFieldLabel = false,
}: AmountCellProps) {
  const [digits, setDigits] = useState('')
  const [draft, setDraft] = useState('')
  const [mode, setMode] = useState<AmountMode>('cents')
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [lastAddedAt, setLastAddedAt] = useState<number | null>(null)
  const [isOver, setIsOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const selectionRef = useRef<{ start: number; end: number } | null>(null)
  const styles = ACCENT_STYLES[accent]
  const currency = field.currency
  const currencyMeta = CURRENCY_META[currency]
  const newestFirst = [...entries].reverse()
  const amount =
    mode === 'cents' ? centsToAmount(digits) : (parseAmount(draft) ?? 0)
  const displayValue =
    mode === 'cents'
      ? digits
        ? formatNumber(amount)
        : ''
      : draft
  const isKnownSource = dragged?.key === field.key
  const showDrop = isOver && !isKnownSource
  const diff = roundMoney(expected - total)
  const hasExpected = expected > 0
  const expectedStatus = !hasExpected
    ? 'none'
    : diff === 0
      ? 'complete'
      : diff > 0
        ? 'short'
        : 'over'
  const expectedStyles = EXPECTED_STATUS_STYLES[expectedStatus]
  const expectedPercent = hasExpected
    ? Math.min(100, Math.max(0, (total / expected) * 100))
    : 0
  const expectedBadge =
    expectedStatus === 'complete'
      ? 'Completo'
      : expectedStatus === 'short'
        ? `Falta ${formatMoney(diff, currency)}`
        : expectedStatus === 'over'
          ? `Exceso ${formatMoney(-diff, currency)}`
          : 'Sin esperado'

  useEffect(() => {
    if (lastAddedAt === null) return

    const timer = window.setTimeout(() => setLastAddedAt(null), 1800)
    return () => window.clearTimeout(timer)
  }, [lastAddedAt])

  useEffect(() => {
    if (entries.length === 0) setConfirming(false)
  }, [entries.length])

  useEffect(() => {
    if (isKnownSource) setIsOver(false)
  }, [isKnownSource])

  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || document.activeElement !== input) return

    const selection = selectionRef.current
    if (selection) {
      input.setSelectionRange(selection.start, selection.end)
      selectionRef.current = null
      return
    }

    if (mode === 'cents') {
      const end = input.value.length
      input.setSelectionRange(end, end)
    }
  }, [digits, draft, mode])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    if (error) setError(null)

    if (mode === 'cents') {
      const display = digits ? formatNumber(centsToAmount(digits)) : ''
      const native = event.nativeEvent as InputEvent
      const isDelete = native.inputType?.startsWith('delete')

      // Borrar quita el último dígito, sin quedarse atascado en "0.00".
      if (isDelete && raw.length < display.length) {
        if (!raw) {
          setDigits('')
          return
        }

        setDigits(digits.slice(0, -1))
        return
      }

      // Solo dígitos: se mantiene el modo céntimos (2 = 0.02).
      if (!isTypedSeparator(event, display)) {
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

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData('text')

    // Sin separador, el texto pegado sigue el flujo normal de céntimos.
    if (!text || !/[.,]/.test(text)) return

    const parsed = parseAmount(text)
    if (parsed === null) return

    event.preventDefault()
    if (error) setError(null)

    if (parsed <= 0) {
      setDigits('')
      setDraft('')
      setMode('cents')
      return
    }

    const next = parsed.toFixed(2)
    const start = next.indexOf('.') + 1
    selectionRef.current = { start, end: next.length }
    setDigits('')
    setDraft(next)
    setMode('decimal')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (amount <= 0) {
      setError(
        digits || draft
          ? 'El monto debe ser mayor que cero.'
          : 'Escribe un monto.',
      )
      inputRef.current?.focus()
      return
    }

    onAdd(amount)
    setDigits('')
    setDraft('')
    setMode('cents')
    setError(null)
    setLastAddedAt(Date.now())
    inputRef.current?.focus()
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    const isEntryDrag = event.dataTransfer.types.includes(
      'application/x-icpa-entry',
    )
    if (!isEntryDrag || isKnownSource) return

    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (!isOver) setIsOver(true)
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    const nextTarget = event.relatedTarget as Node | null
    if (!event.currentTarget.contains(nextTarget)) setIsOver(false)
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    setIsOver(false)

    const raw = event.dataTransfer.getData('application/x-icpa-entry')
    onDragEnd()
    if (!raw) return

    try {
      const data = JSON.parse(raw) as { from?: FieldKey; id?: string }
      if (
        data.id &&
        data.from &&
        FIELD_KEYS.includes(data.from) &&
        data.from !== field.key
      ) {
        onMove(data.from, field.key, data.id)
      }
    } catch {
      // Ignora datos de arrastre inválidos.
    }
  }

  return (
    <div
      data-field={field.key}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative flex h-full flex-col transition-colors',
        flat
          ? 'px-4 py-3.5'
          : 'rounded-xl border border-neutral-200 bg-white p-3.5',
        showDrop && (flat ? styles.dropFlat : styles.drop),
      )}
    >
      {showFieldLabel && (
        <p className="mb-2 text-[11px] font-semibold text-neutral-700 md:hidden">
          {field.label}
        </p>
      )}

      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Total
          {entries.length > 0 && (
            <span className="ml-1.5 font-normal normal-case tracking-normal text-neutral-400">
              · {entries.length}{' '}
              {entries.length === 1 ? 'movimiento' : 'movimientos'}
            </span>
          )}
        </p>
        <p
          key={entries.length}
          data-total={total}
          aria-live="polite"
          className="animate-amount-in shrink-0 font-mono text-lg font-medium leading-tight tabular-nums text-neutral-950"
        >
          {formatMoney(total, currency)}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-2.5 flex items-stretch gap-1.5">
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center font-mono text-xs text-muted-foreground">
            {currencyMeta.symbol}
          </span>
          <Input
            ref={inputRef}
            value={displayValue}
            onChange={handleChange}
            onPaste={handlePaste}
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            placeholder="0.00"
            title="Solo dígitos: céntimos (100 = 1.00) · Con punto o coma: decimal (10. = 10.00)"
            aria-label={`Monto en ${currencyMeta.name} para ${field.label} de ${companyName}`}
            aria-invalid={error ? true : undefined}
            className={cn(
              'h-9 bg-white font-mono text-sm tabular-nums',
              currency === 'USD' ? 'pl-11' : 'pl-9',
              styles.focus,
            )}
          />
        </div>
        <Button
          type="submit"
          size="sm"
          className={cn('h-9 shrink-0 px-2.5', styles.button)}
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Agregar
        </Button>
      </form>

      {entries.length > 0 && (
        <div className="mt-2.5 flex max-h-20 flex-wrap gap-1.5 overflow-y-auto overscroll-contain pr-1">
          {newestFirst.map((entry) => {
            const isDragging =
              dragged?.key === field.key && dragged.id === entry.id

            return (
              <span
                key={entry.id}
                data-entry-id={entry.id}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md border px-1.5 py-1 font-mono text-[11px] tabular-nums',
                  styles.chip,
                  isDragging && 'opacity-40',
                )}
              >
                <span
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move'
                    event.dataTransfer.setData(
                      'application/x-icpa-entry',
                      JSON.stringify({ from: field.key, id: entry.id }),
                    )
                    event.dataTransfer.setData(
                      'text/plain',
                      formatMoney(entry.amount, currency),
                    )
                    onDragStart(field.key, entry.id)
                  }}
                  onDragEnd={onDragEnd}
                  title={`Arrastra para mover · Agregado el ${timeFormatter.format(
                    entry.createdAt,
                  )}`}
                  className="inline-flex cursor-grab items-center gap-1 active:cursor-grabbing"
                >
                  <GripVertical
                    className="size-3 opacity-35"
                    aria-hidden="true"
                  />
                  {formatNumber(entry.amount)}
                </span>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Mover ${formatMoney(
                        entry.amount,
                        currency,
                      )} a otro campo`}
                      title="Mover a otro campo"
                      className="rounded-sm p-0.5 opacity-50 outline-none transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-current/30"
                    >
                      <ArrowRightLeft className="size-3" aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuLabel>Mover monto</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {COMPANIES.map((company, index) => (
                      <DropdownMenuGroup key={company.id}>
                        <DropdownMenuLabel className="px-2 pb-1 pt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                          {company.name}
                        </DropdownMenuLabel>
                        {company.fields
                          .filter((target) => target.key !== field.key)
                          .map((target) => (
                            <DropdownMenuItem
                              key={target.key}
                              data-destination={target.key}
                              onSelect={() =>
                                onMove(field.key, target.key, entry.id)
                              }
                            >
                              <CurrencyBadge
                                currency={target.currency}
                                className="h-4 min-w-6 px-1 text-[9px]"
                              />
                              <span>{target.label}</span>
                              <span className="ml-auto text-[10px] text-muted-foreground">
                                {CURRENCY_META[target.currency].name}
                              </span>
                            </DropdownMenuItem>
                          ))}
                        {index < COMPANIES.length - 1 && (
                          <DropdownMenuSeparator />
                        )}
                      </DropdownMenuGroup>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <button
                  type="button"
                  onClick={() => onRemove(entry.id)}
                  aria-label={`Quitar ${formatMoney(entry.amount, currency)}`}
                  title="Quitar monto"
                  className="rounded-sm p-0.5 opacity-45 outline-none transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-current/30"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </span>
            )
          })}
        </div>
      )}

      <div className="mt-auto flex min-h-7 items-end justify-between gap-2 pt-2.5">
        {error ? (
          <p className="text-[11px] font-medium text-destructive">{error}</p>
        ) : lastAddedAt !== null ? (
          <p
            className={cn(
              'inline-flex items-center gap-1 text-[11px] font-medium',
              styles.hint,
            )}
          >
            <Check className="size-3" aria-hidden="true" />
            Monto sumado
          </p>
        ) : (
          <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <CornerDownLeft className="size-3" aria-hidden="true" />
            Enter para sumar
          </p>
        )}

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

      <div
        data-expected-field={field.key}
        data-status={expectedStatus}
        className="mt-2.5 border-t border-dashed border-neutral-200 pt-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <label
            htmlFor={`esperado-${field.key}`}
            className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
          >
            Esperado
          </label>
          <span
            data-difference-status={field.key}
            className={cn(
              'inline-flex h-5 items-center rounded border px-1.5 font-mono text-[10px] font-medium tabular-nums',
              expectedStyles.badge,
            )}
          >
            {expectedBadge}
          </span>
        </div>

        <div className="mt-1.5">
          <ExpectedInput
            id={`esperado-${field.key}`}
            value={expected}
            currency={currency}
            label={`Monto esperado en ${currencyMeta.name} para ${field.label} de ${companyName}`}
            onChange={onExpectedChange}
          />
        </div>

        <div
          role="progressbar"
          aria-label={`Avance del monto esperado para ${field.label} de ${companyName}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={hasExpected ? Math.round(expectedPercent) : 0}
          className="mt-1.5 h-1 overflow-hidden rounded-full bg-neutral-100"
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-300',
              expectedStyles.bar,
            )}
            style={{ width: `${expectedPercent}%` }}
          />
        </div>
      </div>

      {showDrop && (
        <div
          className={cn(
            'pointer-events-none absolute z-10 flex items-center justify-center bg-white/85 p-3',
            flat ? 'inset-1 rounded-lg' : 'inset-0 rounded-xl',
          )}
        >
          <div
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs',
              styles.dropPill,
            )}
          >
            <ArrowDownToLine className="size-3.5" aria-hidden="true" />
            Suelta aquí
          </div>
        </div>
      )}
    </div>
  )
}
