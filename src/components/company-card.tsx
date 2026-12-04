import { AmountField } from '@/components/amount-field'
import { Card, CardContent } from '@/components/ui/card'
import {
  ACCENT_STYLES,
  type CompanyConfig,
} from '@/lib/config'
import type { Entries, FieldKey } from '@/lib/entries'
import { formatMoney } from '@/lib/money'
import { cn } from '@/lib/utils'

type CompanyCardProps = {
  company: CompanyConfig
  entries: Entries
  totals: Record<FieldKey, number>
  onAdd: (key: FieldKey, amount: number) => void
  onRemove: (key: FieldKey, id: string) => void
  onReset: (key: FieldKey) => void
}

export function CompanyCard({
  company,
  entries,
  totals,
  onAdd,
  onRemove,
  onReset,
}: CompanyCardProps) {
  const styles = ACCENT_STYLES[company.accent]
  const companyTotal = company.fields.reduce(
    (sum, field) => sum + totals[field.key],
    0,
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
            <p className="truncate text-xs text-muted-foreground">
              {company.description}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Subtotal
          </p>
          <p className="font-mono text-xl font-medium leading-tight tabular-nums text-neutral-950">
            {formatMoney(companyTotal)}
          </p>
        </div>
      </div>

      <CardContent className="space-y-3.5 p-4 sm:p-5">
        {company.fields.map((field) => (
          <AmountField
            key={field.key}
            companyName={company.name}
            field={field}
            accent={company.accent}
            entries={entries[field.key]}
            total={totals[field.key]}
            onAdd={(amount) => onAdd(field.key, amount)}
            onRemove={(id) => onRemove(field.key, id)}
            onReset={() => onReset(field.key)}
          />
        ))}
      </CardContent>
    </Card>
  )
}
