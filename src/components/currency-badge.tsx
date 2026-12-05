import { CURRENCY_META } from '@/lib/config'
import type { Currency } from '@/lib/entries'
import { cn } from '@/lib/utils'

type CurrencyBadgeProps = {
  currency: Currency
  className?: string
}

export function CurrencyBadge({ currency, className }: CurrencyBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 min-w-7 items-center justify-center rounded border border-neutral-200 bg-neutral-100 px-1.5 font-mono text-[10px] font-semibold leading-none text-neutral-700',
        className,
      )}
    >
      {CURRENCY_META[currency].symbol}
    </span>
  )
}
