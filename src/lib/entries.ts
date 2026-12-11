export const FIELD_KEYS = [
  'icpaSucursalesPEN',
  'icpaNotasPEN',
  'icpaSucursalesUSD',
  'icpaNotasUSD',
  'icpdSucursalesPEN',
  'icpdNotasPEN',
  'icpdSucursalesUSD',
  'icpdNotasUSD',
] as const

export type FieldKey = (typeof FIELD_KEYS)[number]

export type Currency = 'PEN' | 'USD'

export type Entry = {
  id: string
  amount: number
  createdAt: number
}

export type Entries = Record<FieldKey, Entry[]>

export type DraggedEntry = {
  key: FieldKey
  id: string
}

export type Expectations = Record<FieldKey, number | null>

const STORAGE_KEY = 'icpa-icpd:montos:v2'
const LEGACY_STORAGE_KEY = 'icpa-icpd:montos:v1'
const EXPECTATIONS_STORAGE_KEY = 'icpa-icpd:esperados:v3'
const LEGACY_EXPECTATIONS_STORAGE_KEY = 'icpa-icpd:esperados:v2'

const FIELD_KEY_MAP = Object.fromEntries(
  FIELD_KEYS.map((key) => [key, key]),
) as Record<FieldKey, FieldKey>

const LEGACY_FIELD_MAP: Record<string, FieldKey> = {
  icpaSucursales: 'icpaSucursalesPEN',
  icpaNotas: 'icpaNotasPEN',
  icpdSucursales: 'icpdSucursalesPEN',
  icpdNotas: 'icpdNotasPEN',
}

export function createEmptyEntries(): Entries {
  return {
    icpaSucursalesPEN: [],
    icpaNotasPEN: [],
    icpaSucursalesUSD: [],
    icpaNotasUSD: [],
    icpdSucursalesPEN: [],
    icpdNotasPEN: [],
    icpdSucursalesUSD: [],
    icpdNotasUSD: [],
  }
}

export function createEntry(amount: number): Entry {
  return {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    amount,
    createdAt: Date.now(),
  }
}

function parseEntry(item: unknown): Entry | null {
  if (!item || typeof item !== 'object') return null

  const candidate = item as Record<string, unknown>
  if (
    typeof candidate.amount !== 'number' ||
    !Number.isFinite(candidate.amount)
  ) {
    return null
  }

  return {
    id:
      typeof candidate.id === 'string'
        ? candidate.id
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    amount: Math.round(candidate.amount * 100) / 100,
    createdAt:
      typeof candidate.createdAt === 'number'
        ? candidate.createdAt
        : Date.now(),
  }
}

function applyStoredEntries(
  entries: Entries,
  raw: string | null,
  keyMap: Record<string, FieldKey>,
) {
  if (!raw) return false

  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== 'object') return false

  let found = false

  for (const [storedKey, fieldKey] of Object.entries(keyMap)) {
    const list = (parsed as Record<string, unknown>)[storedKey]
    if (!Array.isArray(list)) continue

    found = true
    entries[fieldKey] = list.flatMap((item) => {
      const entry = parseEntry(item)
      return entry ? [entry] : []
    })
  }

  return found
}

export function loadEntries(): Entries {
  const entries = createEmptyEntries()

  try {
    if (applyStoredEntries(entries, window.localStorage.getItem(STORAGE_KEY), FIELD_KEY_MAP)) {
      return entries
    }
  } catch {
    // Continúa con la migración de datos anteriores.
  }

  try {
    if (
      applyStoredEntries(
        entries,
        window.localStorage.getItem(LEGACY_STORAGE_KEY),
        LEGACY_FIELD_MAP,
      )
    ) {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY)
      saveEntries(entries)
    }
  } catch {
    return createEmptyEntries()
  }

  return entries
}

export function saveEntries(entries: Entries) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // El navegador puede bloquear el almacenamiento; la app sigue funcionando.
  }
}

export function createEmptyExpectations(): Expectations {
  return Object.fromEntries(
    FIELD_KEYS.map((key) => [key, null]),
  ) as Expectations
}

function applyStoredExpectations(
  expectations: Expectations,
  raw: string | null,
  legacy: boolean,
) {
  if (!raw) return false

  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== 'object') return false

  let found = false

  for (const key of FIELD_KEYS) {
    if (!(key in (parsed as Record<string, unknown>))) continue

    const value = (parsed as Record<string, unknown>)[key]

    if (value === null) {
      found = true
      expectations[key] = null
      continue
    }

    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      found = true
      // En el formato anterior, 0 significaba "sin esperado".
      expectations[key] =
        legacy && value === 0 ? null : Math.round(value * 100) / 100
    }
  }

  return found
}

export function loadExpectations(): Expectations {
  const expectations = createEmptyExpectations()

  try {
    if (
      applyStoredExpectations(
        expectations,
        window.localStorage.getItem(EXPECTATIONS_STORAGE_KEY),
        false,
      )
    ) {
      return expectations
    }
  } catch {
    // Continúa con la migración de los esperados anteriores.
  }

  try {
    if (
      applyStoredExpectations(
        expectations,
        window.localStorage.getItem(LEGACY_EXPECTATIONS_STORAGE_KEY),
        true,
      )
    ) {
      window.localStorage.removeItem(LEGACY_EXPECTATIONS_STORAGE_KEY)
      saveExpectations(expectations)
    }
  } catch {
    return createEmptyExpectations()
  }

  return expectations
}

export function saveExpectations(expectations: Expectations) {
  try {
    window.localStorage.setItem(
      EXPECTATIONS_STORAGE_KEY,
      JSON.stringify(expectations),
    )
  } catch {
    // El navegador puede bloquear el almacenamiento; la app sigue funcionando.
  }
}
