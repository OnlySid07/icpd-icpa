import {
  useEffect,
  useRef,
  useState,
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
} from '@/lib/money'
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
  dragged: DraggedEntry | null
  onAdd: (amount: number) => void
  onRemove: (id: string) => void
  onReset: () => void
  onDragStart: (key: FieldKey, id: string) => void
  onDragEnd: () => void
  onMove: (from: FieldKey, to: FieldKey, id: string) => void
}

export function AmountField({
  companyName,
  field,
  accent,
  entries,
  total,
  dragged,
  onAdd,
  onRemove,
  onReset,
  onDragStart,
  onDragEnd,
  onMove,
}: AmountFieldProps) {
  const [digits, setDigits] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [lastAddedAt, setLastAddedAt] = useState<number | null>(null)
  const [isOver, setIsOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const styles = ACCENT_STYLES[accent]
  const Icon = field.icon
  const currency = field.currency
  const currencyMeta = CURRENCY_META[currency]
  const newestFirst = [...entries].reverse()
  const amount = centsToAmount(digits)
  const isKnownSource = dragged?.key === field.key
  const showDrop = isOver && !isKnownSource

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

  useEffect(() => {
    const input = inputRef.current
    if (!input || document.activeElement !== input) return

    const end = input.value.length
    input.setSelectionRange(end, end)
  }, [digits])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (amount <= 0) {
      setError(
        digits ? 'El monto debe ser mayor que cero.' : 'Escribe un monto.',
      )
      inputRef.current?.focus()
      return
    }

    onAdd(amount)
    setDigits('')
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
    <section
      data-field={field.key}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative rounded-xl border border-neutral-200 bg-white p-4 transition-colors',
        showDrop && styles.drop,
      )}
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
            <h4 className="text-sm font-semibold leading-snug text-neutral-900">
              {field.label}
            </h4>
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
            className="animate-amount-in font-mono text-base font-medium leading-tight tabular-nums text-neutral-950 sm:text-lg"
          >
            {formatMoney(total, currency)}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex items-stretch gap-2">
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-mono text-sm text-muted-foreground">
            {currencyMeta.symbol}
          </span>
          <Input
            ref={inputRef}
            value={digits ? formatNumber(amount) : ''}
            onChange={(event) => {
              const rawDigits = event.target.value.replace(/\D/g, '')
              const normalized = rawDigits
                .replace(/^0+(?=\d)/, '')
                .slice(0, 12)
              setDigits(normalized)
              if (error) setError(null)
            }}
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            placeholder="0.00"
            aria-label={`Monto en ${currencyMeta.name} para ${field.label} de ${companyName}`}
            aria-invalid={error ? true : undefined}
            className={cn(
              'h-10 bg-white font-mono text-base tabular-nums md:text-sm',
              currency === 'USD' ? 'pl-12' : 'pl-9',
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

      {entries.length > 0 && (
        <div className="mt-2.5 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto overscroll-contain pr-1">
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

      <div className="mt-2.5 flex min-h-8 items-center justify-between gap-2 border-t border-dashed border-neutral-200 pt-2">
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

      {showDrop && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/85 p-4">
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
    </section>
  )
}
