import { useState } from 'react'
import {
  type BrowLiftParams,
  type CustomBrowLiftPreset,
  type AnyBrowLiftPreset,
  NEUTRAL_BROW_PARAMS,
  BROW_LIFT_PRESETS,
  loadCustomBrowPresets,
  saveCustomBrowPresets,
} from './browLiftPresets'

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function blendParams(preset: BrowLiftParams, intensity: number): BrowLiftParams {
  const t = Math.max(0, Math.min(100, intensity)) / 100
  return {
    'brow-lateral-right': lerp(0, preset['brow-lateral-right'], t),
    'brow-medial-right': lerp(0, preset['brow-medial-right'], t),
    'brow-lateral-left': lerp(0, preset['brow-lateral-left'], t),
    'brow-medial-left': lerp(0, preset['brow-medial-left'], t),
  }
}

export function useBrowLiftPresets() {
  const [params, setParams] = useState<BrowLiftParams>(NEUTRAL_BROW_PARAMS)
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  const [intensity, setIntensityState] = useState(100)
  const [customPresets, setCustomPresets] = useState<CustomBrowLiftPreset[]>(() =>
    loadCustomBrowPresets(),
  )
  const [isSavingPreset, setIsSavingPreset] = useState(false)

  const allPresets: AnyBrowLiftPreset[] = [...BROW_LIFT_PRESETS, ...customPresets]

  function selectPreset(id: string): void {
    const preset = allPresets.find((p) => p.id === id)
    if (!preset) return
    const targetIntensity = 'defaultIntensity' in preset ? preset.defaultIntensity : intensity
    setIntensityState(targetIntensity)
    setActivePresetId(id)
    setParams(blendParams(preset.params, targetIntensity))
  }

  function setIntensity(value: number): void {
    setIntensityState(value)
    if (activePresetId !== null) {
      const preset = allPresets.find((p) => p.id === activePresetId)
      if (preset) setParams(blendParams(preset.params, value))
    }
  }

  function setRegionParam(key: keyof BrowLiftParams, value: number): void {
    setParams((prev) => ({ ...prev, [key]: value }))
    setActivePresetId(null)
  }

  function reset(): void {
    setParams(NEUTRAL_BROW_PARAMS)
    setIntensityState(100)
    setActivePresetId(null)
  }

  function saveCustomPreset(label: string): void {
    const id = crypto.randomUUID()
    const newPreset: CustomBrowLiftPreset = {
      id,
      label: label.trim() || 'Custom',
      description: 'User-saved preset',
      params: { ...params },
      isBuiltIn: false,
    }
    const updated = [...customPresets, newPreset]
    setCustomPresets(updated)
    saveCustomBrowPresets(updated)
    setActivePresetId(id)
    setIsSavingPreset(false)
  }

  function deleteCustomPreset(id: string): void {
    const updated = customPresets.filter((p) => p.id !== id)
    setCustomPresets(updated)
    saveCustomBrowPresets(updated)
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
    setRegionParam,
    reset,
    saveCustomPreset,
    deleteCustomPreset,
  }
}

export type BrowLiftPresetControls = ReturnType<typeof useBrowLiftPresets>
