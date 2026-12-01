import { clampDimpleConfiguration, type DimpleConfiguration } from './dimplePresets'

export type SavedDimplePreset = {
  id: string
  name: string
  configuration: DimpleConfiguration
  savedAt: number
}

const STORAGE_KEY = 'facify:dimple-presets:v1'

export function loadSavedDimplePresets(): SavedDimplePreset[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && item.configuration)
      .map((item) => ({
        id: item.id,
        name: item.name.slice(0, 40),
        configuration: clampDimpleConfiguration(item.configuration),
        savedAt: typeof item.savedAt === 'number' ? item.savedAt : 0,
      }))
  } catch {
    return []
  }
}

export function saveDimplePreset(name: string, configuration: DimpleConfiguration): SavedDimplePreset[] {
  const saved = loadSavedDimplePresets()
  const next = [
    ...saved,
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim().slice(0, 40),
      configuration: clampDimpleConfiguration(configuration),
      savedAt: Date.now(),
    },
  ]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}

export function deleteSavedDimplePreset(id: string): SavedDimplePreset[] {
  const next = loadSavedDimplePresets().filter((item) => item.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}
