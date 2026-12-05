import { useEffect, useMemo, useState } from 'react'
import { Database, Trash2 } from 'lucide-react'

import { CompanyCard } from '@/components/company-card'
import { CurrencyBadge } from '@/components/currency-badge'
import { Button } from '@/components/ui/button'
import {
  COMPANIES,
  CURRENCIES,
  CURRENCY_META,
  FIELD_CURRENCIES,
} from '@/lib/config'
import {
  createEmptyEntries,
  createEntry,
  FIELD_KEYS,
  loadEntries,
  saveEntries,
  type Currency,
  type DraggedEntry,
  type Entries,
  type FieldKey,
} from '@/lib/entries'
import { formatMoney, formatNumber } from '@/lib/money'
import { cn } from '@/lib/utils'

export default function App() {
  const [entries, setEntries] = useState<Entries>(loadEntries)
  const [confirmingAll, setConfirmingAll] = useState(false)
  const [dragged, setDragged] = useState<DraggedEntry | null>(null)

  useEffect(() => {
    saveEntries(entries)
  }, [entries])

  const totals = useMemo(() => {
    return FIELD_KEYS.reduce(
      (accumulator, key) => {
        const total = entries[key].reduce(
          (sum, entry) => sum + entry.amount,
          0,
        )
        accumulator[key] = Math.round((total + Number.EPSILON) * 100) / 100
        return accumulator
      },
      {} as Record<FieldKey, number>,
    )
  }, [entries])

  const totalCount = FIELD_KEYS.reduce(
    (sum, key) => sum + entries[key].length,
    0,
  )

  const currencyTotals = useMemo(() => {
    return FIELD_KEYS.reduce(
      (accumulator, key) => {
        accumulator[FIELD_CURRENCIES[key]] += totals[key]
        return accumulator
      },
      { PEN: 0, USD: 0 } as Record<Currency, number>,
    )
  }, [totals])

  const currencyCounts = useMemo(() => {
    return FIELD_KEYS.reduce(
      (accumulator, key) => {
        accumulator[FIELD_CURRENCIES[key]] += entries[key].length
        return accumulator
      },
      { PEN: 0, USD: 0 } as Record<Currency, number>,
    )
  }, [entries])

  function addEntry(key: FieldKey, amount: number) {
    setEntries((previous) => ({
      ...previous,
      [key]: [...previous[key], createEntry(amount)],
    }))
  }

  function removeEntry(key: FieldKey, id: string) {
    setEntries((previous) => ({
      ...previous,
      [key]: previous[key].filter((entry) => entry.id !== id),
    }))
  }

  function resetField(key: FieldKey) {
    setEntries((previous) => ({ ...previous, [key]: [] }))
  }

  function resetAll() {
    setEntries(createEmptyEntries())
    setConfirmingAll(false)
    setDragged(null)
  }

  function moveEntry(from: FieldKey, to: FieldKey, id: string) {
    if (from === to) return

    setEntries((previous) => {
      const entry = previous[from].find((item) => item.id === id)
      if (!entry) return previous

      return {
        ...previous,
        [from]: previous[from].filter((item) => item.id !== id),
        [to]: [...previous[to], entry],
      }
    })
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-neutral-900 text-sm font-semibold tracking-tight text-white">
              M
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold tracking-tight text-neutral-950">
                Montos ICPA · ICPD
              </p>
              <p className="truncate text-xs text-muted-foreground">
                Soles y dólares · Sucursales y notas pendientes
              </p>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-muted-foreground sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Guardado local
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-14 pt-8 sm:px-6 sm:pt-10">
        <section className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Resumen general
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {CURRENCIES.map((currency) => (
                <div
                  key={currency}
                  className="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CurrencyBadge currency={currency} />
                      <span className="text-xs font-medium text-muted-foreground">
                        {CURRENCY_META[currency].name}
                      </span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {currencyCounts[currency]}{' '}
                      {currencyCounts[currency] === 1
                        ? 'registro'
                        : 'registros'}
                    </span>
                  </div>
                  <p
                    data-currency-total={currency}
                    className="mt-2 truncate font-mono text-2xl font-medium tabular-nums tracking-tight text-neutral-950 sm:text-3xl"
                    title={formatMoney(currencyTotals[currency], currency)}
                  >
                    {formatMoney(currencyTotals[currency], currency)}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Escribe en céntimos y presiona{' '}
              <kbd className="inline-flex items-center rounded border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-600 shadow-xs">
                Enter
              </kbd>
              . Ejemplo:{' '}
              <span className="font-medium text-neutral-700">2 = 0.02</span> y{' '}
              <span className="font-medium text-neutral-700">100 = 1.00</span>.
              También puedes arrastrar los montos o usar su botón de mover para
              pasarlos a otro campo.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 xl:w-[22rem]">
            {COMPANIES.map((company) => {
              const companyTotals = CURRENCIES.reduce(
                (accumulator, currency) => {
                  accumulator[currency] = company.fields
                    .filter((field) => field.currency === currency)
                    .reduce((sum, field) => sum + totals[field.key], 0)
                  return accumulator
                },
                {} as Record<Currency, number>,
              )

              return (
                <div
                  key={company.id}
                  className="rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'size-2 rounded-full',
                        company.accent === 'teal'
                          ? 'bg-teal-600'
                          : 'bg-indigo-600',
                      )}
                    />
                    <span className="text-xs font-medium text-muted-foreground">
                      {company.name}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {CURRENCIES.map((currency) => (
                      <div
                        key={currency}
                        className="flex items-baseline gap-1.5"
                      >
                        <span className="w-7 shrink-0 font-mono text-[9px] text-muted-foreground">
                          {CURRENCY_META[currency].symbol}
                        </span>
                        <span
                          className="truncate font-mono text-sm font-medium tabular-nums text-neutral-950"
                          title={formatMoney(
                            companyTotals[currency],
                            currency,
                          )}
                        >
                          {formatNumber(companyTotals[currency])}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {COMPANIES.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              entries={entries}
              totals={totals}
              dragged={dragged}
              onAdd={addEntry}
              onRemove={removeEntry}
              onReset={resetField}
              onDragStart={(key, id) => setDragged({ key, id })}
              onDragEnd={() => setDragged(null)}
              onMove={moveEntry}
            />
          ))}
        </div>

        <footer className="mt-8 flex flex-col gap-3 border-t border-neutral-200 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5">
            <Database className="size-3.5 shrink-0" aria-hidden="true" />
            Los montos se guardan automáticamente en este navegador.
          </p>

          {totalCount > 0 &&
            (confirmingAll ? (
              <div className="flex flex-wrap items-center gap-2">
                <span>¿Borrar los {totalCount} registros?</span>
                <Button size="xs" variant="destructive" onClick={resetAll}>
                  Sí, borrar
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => setConfirmingAll(false)}
                >
                  Cancelar
                </Button>
              </div>
            ) : (
              <Button
                size="xs"
                variant="ghost"
                onClick={() => setConfirmingAll(true)}
                className="self-start text-muted-foreground hover:text-destructive sm:self-auto"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Borrar todos los registros
              </Button>
            ))}
        </footer>
      </main>
    </div>
  )
}
