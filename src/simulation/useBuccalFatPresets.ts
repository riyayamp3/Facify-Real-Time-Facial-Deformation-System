/**
 * Hook that manages buccal fat removal presets — mirrors the pattern used
 * by useLipAugmentation (built-in presets + custom saves + intensity
 * scaling + per-param overrides).
 */
import { useState } from 'react'
import {
  type BuccalFatParams,
  type CustomBuccalFatPreset,
  type AnyBuccalFatPreset,
  NEUTRAL_BUCCAL_PARAMS,
  BUCCAL_FAT_PRESETS,
  loadCustomBuccalPresets,
  saveCustomBuccalPresets,
} from './buccalFatPresets'

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function blendParams(preset: BuccalFatParams, intensity: number): BuccalFatParams {
  const t = Math.max(0, Math.min(100, intensity)) / 100
  return {
    'buccal-main-right': lerp(0, preset['buccal-main-right'], t),
    'buccal-extension-right': lerp(0, preset['buccal-extension-right'], t),
    'buccal-main-left': lerp(0, preset['buccal-main-left'], t),
    'buccal-extension-left': lerp(0, preset['buccal-extension-left'], t),
  }
}

export function useBuccalFatPresets() {
  const [params, setParams] = useState<BuccalFatParams>(NEUTRAL_BUCCAL_PARAMS)
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  // Default 50 — preset cc values are already low, applying them at 100%
  // looks overcorrected. 50% gives a natural starting point; the user
  // can push the slider higher if they want more visible contouring.
  const [intensity, setIntensityState] = useState(50)
  const [customPresets, setCustomPresets] = useState<CustomBuccalFatPreset[]>(() =>
    loadCustomBuccalPresets(),
  )
  const [isSavingPreset, setIsSavingPreset] = useState(false)

  const allPresets: AnyBuccalFatPreset[] = [...BUCCAL_FAT_PRESETS, ...customPresets]

  function selectPreset(id: string): void {
    const preset = allPresets.find((p) => p.id === id)
    if (!preset) return
    // Snap intensity to the preset's recommended value (built-in) or keep
    // the current value (custom presets have no defaultIntensity).
    const targetIntensity = 'defaultIntensity' in preset ? preset.defaultIntensity : intensity
    setIntensityState(targetIntensity)
    setActivePresetId(id)
    setParams(blendParams(preset.params, targetIntensity))
  }

  function setIntensity(value: number): void {
    setIntensityState(value)
    if (activePresetId !== null) {
      const preset = allPresets.find((p) => p.id === activePresetId)
      if (preset) {
        setParams(blendParams(preset.params, value))
      }
    }
  }

  /**
   * Override a single region's cc value directly (slider interaction).
   * Clears the active preset so the UI reflects "custom" state.
   */
  function setRegionParam(key: keyof BuccalFatParams, value: number): void {
    setParams((prev) => ({ ...prev, [key]: value }))
    setActivePresetId(null)
  }

  function reset(): void {
    setParams(NEUTRAL_BUCCAL_PARAMS)
    setIntensityState(50)
    setActivePresetId(null)
  }

  function saveCustomPreset(label: string): void {
    const id = crypto.randomUUID()
    const newPreset: CustomBuccalFatPreset = {
      id,
      label: label.trim() || 'Custom',
      description: 'User-saved preset',
      params: { ...params },
      isBuiltIn: false,
    }
    const updated = [...customPresets, newPreset]
    setCustomPresets(updated)
    saveCustomBuccalPresets(updated)
    setActivePresetId(id)
    setIsSavingPreset(false)
  }

  function deleteCustomPreset(id: string): void {
    const updated = customPresets.filter((p) => p.id !== id)
    setCustomPresets(updated)
    saveCustomBuccalPresets(updated)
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

export type BuccalFatPresetControls = ReturnType<typeof useBuccalFatPresets>
