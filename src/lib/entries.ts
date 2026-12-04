export const FIELD_KEYS = [
  'icpaSucursales',
  'icpaNotas',
  'icpdSucursales',
  'icpdNotas',
] as const

export type FieldKey = (typeof FIELD_KEYS)[number]

export type Entry = {
  id: string
  amount: number
  createdAt: number
}

export type Entries = Record<FieldKey, Entry[]>

const STORAGE_KEY = 'icpa-icpd:montos:v1'

export function createEmptyEntries(): Entries {
  return {
    icpaSucursales: [],
    icpaNotas: [],
    icpdSucursales: [],
    icpdNotas: [],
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

export function loadEntries(): Entries {
  const entries = createEmptyEntries()

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return entries

    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return entries

    for (const key of FIELD_KEYS) {
      const list = (parsed as Record<string, unknown>)[key]
      if (!Array.isArray(list)) continue

      entries[key] = list.flatMap((item) => {
        if (!item || typeof item !== 'object') return []

        const candidate = item as Record<string, unknown>
        if (
          typeof candidate.amount !== 'number' ||
          !Number.isFinite(candidate.amount)
        ) {
          return []
        }

        return [
          {
            id:
              typeof candidate.id === 'string'
                ? candidate.id
                : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            amount: Math.round(candidate.amount * 100) / 100,
            createdAt:
              typeof candidate.createdAt === 'number'
                ? candidate.createdAt
                : Date.now(),
          },
        ]
      })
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
