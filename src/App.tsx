import { useEffect, useMemo, useState } from 'react'
import { Database, Keyboard, Trash2 } from 'lucide-react'

import { CurrencyTable } from '@/components/currency-table'
import { Button } from '@/components/ui/button'
import { CURRENCIES } from '@/lib/config'
import {
  createEmptyEntries,
  createEntry,
  FIELD_KEYS,
  loadEntries,
  loadExpectations,
  saveEntries,
  saveExpectations,
  type DraggedEntry,
  type Entries,
  type Expectations,
  type FieldKey,
} from '@/lib/entries'

export default function App() {
  const [entries, setEntries] = useState<Entries>(loadEntries)
  const [expectations, setExpectations] =
    useState<Expectations>(loadExpectations)
  const [confirmingAll, setConfirmingAll] = useState(false)
  const [dragged, setDragged] = useState<DraggedEntry | null>(null)

  useEffect(() => {
    saveEntries(entries)
  }, [entries])

  useEffect(() => {
    saveExpectations(expectations)
  }, [expectations])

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

  function updateExpectation(key: FieldKey, value: number) {
    setExpectations((previous) => ({ ...previous, [key]: value }))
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
                Dólares y soles · Sucursales y notas pendientes
              </p>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-muted-foreground sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Guardado local
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-14 pt-7 sm:px-6 sm:pt-9">
        <div className="mb-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Resumen por moneda
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-neutral-950">
            Control de montos
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Registra sucursales y notas pendientes por empresa. Cada uno de los
            8 campos tiene su propio monto esperado para cuadrar.
          </p>

          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
            <Keyboard
              className="mt-0.5 size-3.5 shrink-0 text-neutral-500"
              aria-hidden="true"
            />
            <p>
              Escribe y presiona{' '}
              <kbd className="rounded border border-neutral-200 bg-neutral-50 px-1 py-0.5 font-mono text-[10px] font-medium text-neutral-600">
                Enter
              </kbd>
              : solo dígitos se toman como céntimos ({' '}
              <span className="font-mono text-neutral-700">2 = 0.02</span>,{' '}
              <span className="font-mono text-neutral-700">100 = 1.00</span>).
              Con punto o coma se interpreta decimal:{' '}
              <span className="font-mono text-neutral-700">10. = 10.00</span> y{' '}
              <span className="font-mono text-neutral-700">
                10000. = 10,000.00
              </span>
              . Arrastra un monto, o usa su botón de mover, para pasarlo a
              cualquier otro campo. El monto esperado también se completa solo:{' '}
              <span className="font-mono text-neutral-700">5000</span> o{' '}
              <span className="font-mono text-neutral-700">5000.</span> se
              convierten en 5,000.00.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {CURRENCIES.map((currency) => (
            <CurrencyTable
              key={currency}
              currency={currency}
              entries={entries}
              totals={totals}
              expectations={expectations}
              dragged={dragged}
              onAdd={addEntry}
              onRemove={removeEntry}
              onReset={resetField}
              onDragStart={(key, id) => setDragged({ key, id })}
              onDragEnd={() => setDragged(null)}
              onMove={moveEntry}
              onExpectationChange={updateExpectation}
            />
          ))}
        </div>

        <footer className="mt-8 flex flex-col gap-3 border-t border-neutral-200 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5">
            <Database className="size-3.5 shrink-0" aria-hidden="true" />
            Los montos y los esperados se guardan automáticamente en este
            navegador.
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
