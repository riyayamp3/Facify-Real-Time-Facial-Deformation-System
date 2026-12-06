import { useState } from 'react'
import {
  type HairlineParams,
  type CustomHairlinePreset,
  type AnyHairlinePreset,
  NEUTRAL_HAIRLINE_PARAMS,
  HAIRLINE_PRESETS,
  loadCustomHairlinePresets,
  saveCustomHairlinePresets,
} from './hairlinePresets'

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function blendParams(preset: HairlineParams, intensity: number): HairlineParams {
  const t = Math.max(0, Math.min(100, intensity)) / 100
  return {
    'hairline-central': lerp(0, preset['hairline-central'], t),
    'hairline-temporal-right': lerp(0, preset['hairline-temporal-right'], t),
    'hairline-temporal-left': lerp(0, preset['hairline-temporal-left'], t),
  }
}

export function useHairlinePresets() {
  const [params, setParams] = useState<HairlineParams>(NEUTRAL_HAIRLINE_PARAMS)
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  const [intensity, setIntensityState] = useState(100)
  const [customPresets, setCustomPresets] = useState<CustomHairlinePreset[]>(() =>
    loadCustomHairlinePresets(),
  )
  const [isSavingPreset, setIsSavingPreset] = useState(false)

  const allPresets: AnyHairlinePreset[] = [...HAIRLINE_PRESETS, ...customPresets]

  function selectPreset(id: string): void {
    const preset = allPresets.find((p) => p.id === id)
    if (!preset) return
    setActivePresetId(id)
    setParams(blendParams(preset.params, intensity))
  }

  function setIntensity(value: number): void {
    setIntensityState(value)
    if (activePresetId !== null) {
      const preset = allPresets.find((p) => p.id === activePresetId)
      if (preset) setParams(blendParams(preset.params, value))
    }
  }

  function setRegionParam(key: keyof HairlineParams, value: number): void {
    setParams((prev) => ({ ...prev, [key]: value }))
    setActivePresetId(null)
  }

  function reset(): void {
    setParams(NEUTRAL_HAIRLINE_PARAMS)
    setIntensityState(100)
    setActivePresetId(null)
  }

  function saveCustomPreset(label: string): void {
    const id = crypto.randomUUID()
    const newPreset: CustomHairlinePreset = {
      id,
      label: label.trim() || 'Custom',
      description: 'User-saved preset',
      params: { ...params },
      isBuiltIn: false,
    }
    const updated = [...customPresets, newPreset]
    setCustomPresets(updated)
    saveCustomHairlinePresets(updated)
    setActivePresetId(id)
    setIsSavingPreset(false)
  }

  function deleteCustomPreset(id: string): void {
    const updated = customPresets.filter((p) => p.id !== id)
    setCustomPresets(updated)
    saveCustomHairlinePresets(updated)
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

export type HairlinePresetControls = ReturnType<typeof useHairlinePresets>
