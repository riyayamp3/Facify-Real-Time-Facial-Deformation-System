import { useState } from 'react'
import {
  type LipMorphParams,
  type CustomLipPreset,
  type AnyLipPreset,
  NEUTRAL_LIP_PARAMS,
  LIP_PRESETS,
} from './lipPresets'

const STORAGE_KEY = 'facify-lip-custom-presets'

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function blendParams(preset: LipMorphParams, intensity: number): LipMorphParams {
  const t = Math.max(0, Math.min(100, intensity)) / 100
  return {
    size: lerp(0, preset.size, t),
    height: lerp(0, preset.height, t),
    thickness: lerp(0, preset.thickness, t),
    mouth_size: lerp(0, preset.mouth_size, t),
    smile: lerp(0, preset.smile, t),
    shape: lerp(0, preset.shape, t),
    sharp: lerp(0, preset.sharp, t),
  }
}

function loadCustomPresets(): CustomLipPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as CustomLipPreset[]
  } catch {
    return []
  }
}

function saveCustomPresetsToStorage(presets: CustomLipPreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
  } catch { /* quota exceeded etc */ }
}

export function useLipAugmentation() {
  const [params, setParams] = useState<LipMorphParams>(NEUTRAL_LIP_PARAMS)
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  const [intensity, setIntensityState] = useState(100)
  const [customPresets, setCustomPresets] = useState<CustomLipPreset[]>(() => loadCustomPresets())
  const [isSavingPreset, setIsSavingPreset] = useState(false)

  const allPresets: AnyLipPreset[] = [...LIP_PRESETS, ...customPresets]

  function selectPreset(id: string): void {
    const preset = allPresets.find(p => p.id === id)
    if (!preset) return
    setActivePresetId(id)
    setParams(blendParams(preset.params, intensity))
  }

  function setIntensity(value: number): void {
    setIntensityState(value)
    if (activePresetId !== null) {
      const preset = allPresets.find(p => p.id === activePresetId)
      if (preset) {
        setParams(blendParams(preset.params, value))
      }
    }
  }

  function setParam(key: keyof LipMorphParams, value: number): void {
    setParams(prev => ({ ...prev, [key]: value }))
    setActivePresetId(null)
  }

  function reset(): void {
    setParams(NEUTRAL_LIP_PARAMS)
    setIntensityState(100)
    setActivePresetId(null)
  }

  function saveCustomPreset(label: string): void {
    const id = crypto.randomUUID()
    const newPreset: CustomLipPreset = {
      id,
      label: label.trim() || 'Custom',
      params: { ...params },
      isBuiltIn: false,
    }
    const updated = [...customPresets, newPreset]
    setCustomPresets(updated)
    saveCustomPresetsToStorage(updated)
    setActivePresetId(id)
    setIsSavingPreset(false)
  }

  function deleteCustomPreset(id: string): void {
    const updated = customPresets.filter(p => p.id !== id)
    setCustomPresets(updated)
    saveCustomPresetsToStorage(updated)
    if (activePresetId === id) setActivePresetId(null)
  }

  return {
    params,
    activePresetId,
    intensity,
    customPresets,
    allPresets,
    isSavingPreset,
    setIsSavingPreset,
    selectPreset,
    setIntensity,
    setParam,
    reset,
    saveCustomPreset,
    deleteCustomPreset,
  }
}

export type LipAugmentationControls = ReturnType<typeof useLipAugmentation>
