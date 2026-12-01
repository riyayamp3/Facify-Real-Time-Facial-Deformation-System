import { useState } from 'react'
import {
  cloneDimpleConfiguration,
  DEFAULT_DIMPLE_CONFIGURATION,
  getPresetConfiguration,
  type DimpleConfiguration,
  type DimpleSideConfig,
} from './dimplePresets'

export function useDimpleCustomization() {
  const [configuration, setConfiguration] = useState<DimpleConfiguration>(() =>
    cloneDimpleConfiguration(DEFAULT_DIMPLE_CONFIGURATION),
  )
  const [activePresetId, setActivePresetId] = useState<string>('classic-bilateral')

  const selectPreset = (id: string) => {
    setConfiguration(getPresetConfiguration(id))
    setActivePresetId(id)
  }

  const updateConfiguration = (updater: (current: DimpleConfiguration) => DimpleConfiguration) => {
    setConfiguration((current) => {
      const next = updater(cloneDimpleConfiguration(current))
      setActivePresetId('custom')
      return next
    })
  }

  const reset = () => {
    setConfiguration(cloneDimpleConfiguration(DEFAULT_DIMPLE_CONFIGURATION))
    setActivePresetId('classic-bilateral')
  }

  const updateSide = (side: 'left' | 'right', updater: (current: DimpleSideConfig) => DimpleSideConfig) => {
    updateConfiguration((current) => {
      const nextSide = updater({ ...current[side] })
      if (current.symmetry) {
        const mirrorKeys = ['enabled', 'positionX', 'positionY', 'size', 'depth', 'darkness'] as const
        const opposite = { ...current[side === 'left' ? 'right' : 'left'] }
        for (const key of mirrorKeys) {
          if (key === 'positionX') {
            opposite[key] = -(nextSide[key] as number)
          } else {
            opposite[key] = nextSide[key] as never
          }
        }
        return {
          ...current,
          [side]: nextSide,
          [side === 'left' ? 'right' : 'left']: opposite,
        }
      }
      return { ...current, [side]: nextSide }
    })
  }

  const applySaved = (saved: DimpleConfiguration) => {
    setConfiguration(cloneDimpleConfiguration(saved))
    setActivePresetId('custom')
  }

  return {
    configuration,
    activePresetId,
    selectPreset,
    updateConfiguration,
    updateSide,
    reset,
    applySaved,
  }
}
