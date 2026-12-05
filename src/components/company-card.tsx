import { AmountField } from '@/components/amount-field'
import { CurrencyBadge } from '@/components/currency-badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  ACCENT_STYLES,
  CURRENCIES,
  CURRENCY_META,
  type CompanyConfig,
} from '@/lib/config'
import type {
  Currency,
  DraggedEntry,
  Entries,
  FieldKey,
} from '@/lib/entries'
import { formatMoney } from '@/lib/money'
import { cn } from '@/lib/utils'

type CompanyCardProps = {
  company: CompanyConfig
  entries: Entries
  totals: Record<FieldKey, number>
  dragged: DraggedEntry | null
  onAdd: (key: FieldKey, amount: number) => void
  onRemove: (key: FieldKey, id: string) => void
  onReset: (key: FieldKey) => void
  onDragStart: (key: FieldKey, id: string) => void
  onDragEnd: () => void
  onMove: (from: FieldKey, to: FieldKey, id: string) => void
}

export function CompanyCard({
  company,
  entries,
  totals,
  dragged,
  onAdd,
  onRemove,
  onReset,
  onDragStart,
  onDragEnd,
  onMove,
}: CompanyCardProps) {
  const styles = ACCENT_STYLES[company.accent]

  const totalsByCurrency = CURRENCIES.reduce(
    (accumulator, currency) => {
      accumulator[currency] = company.fields
        .filter((field) => field.currency === currency)
        .reduce((sum, field) => sum + totals[field.key], 0)
      return accumulator
    },
    {} as Record<Currency, number>,
  )

  return (
    <Card
      className={cn(
        'gap-0 overflow-hidden rounded-2xl border-neutral-200 py-0 shadow-sm',
        'border-t-[3px]',
        styles.topBorder,
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50/60 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-xl text-sm font-semibold text-white shadow-xs',
              styles.mark,
            )}
          >
            {company.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-neutral-950">
              {company.name}
            </h2>
            <p className="hidden text-xs text-muted-foreground sm:block">
              {company.description}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Subtotal
          </p>
          <div className="mt-0.5 space-y-0.5">
            {CURRENCIES.map((currency) => (
              <p
                key={currency}
                title={formatMoney(totalsByCurrency[currency], currency)}
                className="font-mono text-sm font-medium leading-tight tabular-nums text-neutral-950"
              >
                {formatMoney(totalsByCurrency[currency], currency)}
              </p>
            ))}
          </div>
        </div>
      </div>

      <CardContent className="space-y-4 p-4 sm:p-5">
        {CURRENCIES.map((currency, index) => {
          const fields = company.fields.filter(
            (field) => field.currency === currency,
          )

          return (
            <section
              key={currency}
              className={cn(
                'space-y-3',
                index > 0 &&
                  'border-t border-dashed border-neutral-200 pt-4',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CurrencyBadge currency={currency} />
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                    {CURRENCY_META[currency].name}
                  </h3>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {formatMoney(totalsByCurrency[currency], currency)}
                </span>
              </div>

              <div className="space-y-3">
                {fields.map((field) => (
                  <AmountField
                    key={field.key}
                    companyName={company.name}
                    field={field}
                    accent={company.accent}
                    entries={entries[field.key]}
                    total={totals[field.key]}
                    dragged={dragged}
                    onAdd={(amount) => onAdd(field.key, amount)}
                    onRemove={(id) => onRemove(field.key, id)}
                    onReset={() => onReset(field.key)}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                    onMove={onMove}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </CardContent>
    </Card>
  )
}
