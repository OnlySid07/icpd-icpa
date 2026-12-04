import { useEffect, useMemo, useState } from 'react'
import { Database, Trash2 } from 'lucide-react'

import { CompanyCard } from '@/components/company-card'
import { Button } from '@/components/ui/button'
import { COMPANIES } from '@/lib/config'
import {
  createEmptyEntries,
  createEntry,
  FIELD_KEYS,
  loadEntries,
  saveEntries,
  type Entries,
  type FieldKey,
} from '@/lib/entries'
import { formatMoney } from '@/lib/money'
import { cn } from '@/lib/utils'

export default function App() {
  const [entries, setEntries] = useState<Entries>(loadEntries)
  const [confirmingAll, setConfirmingAll] = useState(false)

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
  const totalGeneral = FIELD_KEYS.reduce(
    (sum, key) => sum + totals[key],
    0,
  )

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
                Sucursales y notas pendientes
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
        <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Total general
            </p>
            <p className="mt-2 font-mono text-3xl font-medium tracking-tight tabular-nums text-neutral-950 sm:text-5xl">
              {formatMoney(totalGeneral)}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              {totalCount === 0
                ? 'Aún no hay montos registrados.'
                : `${totalCount} ${
                    totalCount === 1 ? 'registro' : 'registros'
                  } en 4 campos.`}{' '}
              Escribe un monto y presiona{' '}
              <kbd className="inline-flex items-center rounded border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-600 shadow-xs">
                Enter
              </kbd>{' '}
              para sumarlo al campo.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {COMPANIES.map((company) => {
              const companyTotal = company.fields.reduce(
                (sum, field) => sum + totals[field.key],
                0,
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
                  <p
                    className="mt-1 truncate font-mono text-base font-medium tabular-nums text-neutral-950 sm:text-lg"
                    title={formatMoney(companyTotal)}
                  >
                    {formatMoney(companyTotal)}
                  </p>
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
              onAdd={addEntry}
              onRemove={removeEntry}
              onReset={resetField}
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
                <span>
                  ¿Borrar los {totalCount} registros?
                </span>
                <Button
                  size="xs"
                  variant="destructive"
                  onClick={resetAll}
                >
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
