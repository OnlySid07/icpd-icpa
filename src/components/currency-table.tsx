import { Building2, ReceiptText } from 'lucide-react'

import { AmountCell } from '@/components/amount-cell'
import { Card } from '@/components/ui/card'
import { ACCENT_STYLES, COMPANIES, CURRENCY_META } from '@/lib/config'
import type {
  Currency,
  DraggedEntry,
  Entries,
  Expectations,
  FieldKey,
} from '@/lib/entries'
import { formatMoney, roundMoney } from '@/lib/money'
import { cn } from '@/lib/utils'

const GRID_COLUMNS =
  'md:grid-cols-[minmax(9.5rem,0.65fr)_minmax(0,1fr)_minmax(0,1fr)]'

type CurrencyTableProps = {
  currency: Currency
  entries: Entries
  totals: Record<FieldKey, number>
  expectations: Expectations
  dragged: DraggedEntry | null
  onAdd: (key: FieldKey, amount: number) => void
  onRemove: (key: FieldKey, id: string) => void
  onReset: (key: FieldKey) => void
  onDragStart: (key: FieldKey, id: string) => void
  onDragEnd: () => void
  onMove: (from: FieldKey, to: FieldKey, id: string) => void
  onExpectationChange: (key: FieldKey, value: number) => void
}

export function CurrencyTable({
  currency,
  entries,
  totals,
  expectations,
  dragged,
  onAdd,
  onRemove,
  onReset,
  onDragStart,
  onDragEnd,
  onMove,
  onExpectationChange,
}: CurrencyTableProps) {
  const meta = CURRENCY_META[currency]

  const rows = COMPANIES.map((company) => {
    const fields = company.fields.filter(
      (field) => field.currency === currency,
    )
    const total = roundMoney(
      fields.reduce((sum, field) => sum + totals[field.key], 0),
    )

    return { company, fields, total }
  })

  const currencyTotal = roundMoney(
    rows.reduce((sum, row) => sum + row.total, 0),
  )
  const entryCount = rows.reduce(
    (sum, row) =>
      sum +
      row.fields.reduce(
        (fieldSum, field) => fieldSum + entries[field.key].length,
        0,
      ),
    0,
  )

  return (
    <Card
      data-currency-table={currency}
      className="gap-0 overflow-hidden rounded-2xl border-neutral-200 py-0 shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-neutral-200 bg-neutral-50 font-mono text-[11px] font-semibold tracking-tight text-neutral-800">
            {meta.symbol}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-neutral-950">
              {meta.name}
            </h2>
            <p className="text-xs text-muted-foreground">
              2 empresas · 4 campos
              {entryCount > 0 &&
                ` · ${entryCount} ${
                  entryCount === 1 ? 'registro' : 'registros'
                }`}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Total en {meta.plural}
          </p>
          <p
            data-currency-total={currency}
            className="mt-0.5 font-mono text-xl font-medium tabular-nums tracking-tight text-neutral-950 sm:text-2xl"
          >
            {formatMoney(currencyTotal, currency)}
          </p>
        </div>
      </header>

      <div
        className={cn(
          'hidden border-b border-neutral-200 bg-neutral-50/70 md:grid',
          GRID_COLUMNS,
        )}
      >
        <div className="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Empresa
        </div>
        <div className="flex items-center gap-1.5 border-l border-neutral-200 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <Building2 className="size-3" aria-hidden="true" />
          Sucursales
        </div>
        <div className="flex items-center gap-1.5 border-l border-neutral-200 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <ReceiptText className="size-3" aria-hidden="true" />
          Notas pendientes
        </div>
      </div>

      <div className="divide-y divide-neutral-200">
        {rows.map(({ company, fields, total }) => {
          const styles = ACCENT_STYLES[company.accent]

          return (
            <div
              key={company.id}
              data-company-row={company.id}
              className={cn('grid grid-cols-1', GRID_COLUMNS)}
            >
              <div className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/40 px-4 py-3 md:flex-col md:items-start md:justify-center md:border-b-0 md:border-r md:bg-transparent md:py-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      'grid size-8 shrink-0 place-items-center rounded-lg text-[11px] font-semibold text-white',
                      styles.mark,
                    )}
                  >
                    {company.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-tight text-neutral-950">
                      {company.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Sucursales y notas
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right md:mt-3 md:text-left">
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Total
                  </p>
                  <p
                    data-company-total={company.id}
                    className="font-mono text-sm font-medium tabular-nums text-neutral-950"
                  >
                    {formatMoney(total, currency)}
                  </p>
                </div>
              </div>

              {fields.map((field, index) => (
                <div
                  key={field.key}
                  className={cn(
                    'min-w-0',
                    index === 0 &&
                      'border-b border-neutral-200 md:border-b-0 md:border-r',
                  )}
                >
                  <AmountCell
                    companyName={company.name}
                    field={field}
                    accent={company.accent}
                    entries={entries[field.key]}
                    total={totals[field.key]}
                    expected={expectations[field.key]}
                    onExpectedChange={(value) =>
                      onExpectationChange(field.key, value)
                    }
                    dragged={dragged}
                    onAdd={(amount) => onAdd(field.key, amount)}
                    onRemove={(id) => onRemove(field.key, id)}
                    onReset={() => onReset(field.key)}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                    onMove={onMove}
                    flat
                    showFieldLabel
                  />
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
