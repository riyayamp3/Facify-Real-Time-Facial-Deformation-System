import type { RegionSide } from '../anatomy/regions'

export type DimpleShape = 'round' | 'oval' | 'soft'
export type DimpleSideConfig = {
  enabled: boolean
  positionX: number
  positionY: number
  size: number
  depth: number
  darkness: number
}

export type DimpleConfiguration = {
  left: DimpleSideConfig
  right: DimpleSideConfig
  shape: DimpleShape
  definition: number
  intensity: number
  symmetry: boolean
  smileResponsiveness: number
}

export type DimplePreset = {
  id: string
  name: string
  description: string
  configuration: DimpleConfiguration
}

const bilateral = (
  id: string,
  name: string,
  description: string,
  values: Partial<DimpleSideConfig>,
  extras: Partial<DimpleConfiguration> = {},
): DimplePreset => ({
  id,
  name,
  description,
  configuration: {
    left: { enabled: true, positionX: 0, positionY: 0, size: 50, depth: 50, darkness: 50, ...values },
    right: { enabled: true, positionX: 0, positionY: 0, size: 50, depth: 50, darkness: 50, ...values },
    shape: 'round',
    definition: 55,
    intensity: 70,
    symmetry: true,
    smileResponsiveness: 70,
    ...extras,
  },
})

export const DIMPLE_PRESETS: DimplePreset[] = [
  bilateral('natural', 'Natural Dimples', 'Small, soft indentations that preserve the natural cheek.', {
    size: 38, depth: 38, darkness: 38,
  }),
  bilateral('classic-bilateral', 'Classic Bilateral', 'Balanced, traditional dimples on both cheeks.', {
    size: 52, depth: 52, darkness: 48,
  }),
  {
    id: 'single-left',
    name: 'Single Left Dimple',
    description: 'A natural left-cheek dimple with the right cheek unchanged.',
    configuration: {
      left: { enabled: true, positionX: 0, positionY: 0, size: 50, depth: 52, darkness: 48 },
      right: { enabled: false, positionX: 0, positionY: 0, size: 50, depth: 0, darkness: 48 },
      shape: 'oval', definition: 52, intensity: 70, symmetry: false, smileResponsiveness: 65,
    },
  },
  {
    id: 'single-right',
    name: 'Single Right Dimple',
    description: 'A natural right-cheek dimple with the left cheek unchanged.',
    configuration: {
      left: { enabled: false, positionX: 0, positionY: 0, size: 50, depth: 0, darkness: 48 },
      right: { enabled: true, positionX: 0, positionY: 0, size: 50, depth: 52, darkness: 48 },
      shape: 'oval', definition: 52, intensity: 70, symmetry: false, smileResponsiveness: 65,
    },
  },
  bilateral('deep', 'Deep Dimples', 'Pronounced, soft-edged bilateral cheek indentations.', {
    size: 64, depth: 78, darkness: 64,
  }, { shape: 'oval', definition: 68, intensity: 82 }),
  bilateral('subtle-smile', 'Subtle Smile Dimples', 'Quiet at rest and more visible while smiling.', {
    size: 42, depth: 62, darkness: 42,
  }, { shape: 'soft', definition: 38, smileResponsiveness: 100 }),
  bilateral('high-cheek', 'High-Cheek Dimples', 'Bilaterally placed higher on the cheeks.', {
    positionY: 18, size: 48, depth: 54, darkness: 48,
  }, { shape: 'round', definition: 58 }),
  bilateral('low-cheek', 'Low-Cheek Dimples', 'Controlled dimples placed lower on the cheek.', {
    positionY: -18, size: 48, depth: 50, darkness: 46,
  }, { shape: 'oval', definition: 50 }),
  {
    id: 'soft-asymmetrical',
    name: 'Soft Asymmetrical',
    description: 'A subtle, natural difference between the two cheeks.',
    configuration: {
      left: { enabled: true, positionX: 3, positionY: 2, size: 48, depth: 48, darkness: 42 },
      right: { enabled: true, positionX: -4, positionY: -1, size: 54, depth: 54, darkness: 46 },
      shape: 'soft', definition: 42, intensity: 68, symmetry: false, smileResponsiveness: 68,
    },
  },
  bilateral('defined-glam', 'Defined Glam', 'Clearly visible bilateral dimples with a more defined edge.', {
    size: 58, depth: 72, darkness: 58,
  }, { shape: 'oval', definition: 82, intensity: 84, smileResponsiveness: 78 }),
]

export const DEFAULT_DIMPLE_CONFIGURATION: DimpleConfiguration = bilateral(
  'classic-bilateral',
  'Classic Bilateral',
  '',
  { size: 52, depth: 52, darkness: 48 },
).configuration

export function cloneDimpleConfiguration(configuration: DimpleConfiguration): DimpleConfiguration {
  return {
    ...configuration,
    left: { ...configuration.left },
    right: { ...configuration.right },
  }
}

export function clampDimpleConfiguration(value: DimpleConfiguration): DimpleConfiguration {
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
  const side = (s: DimpleSideConfig): DimpleSideConfig => ({
    enabled: !!s.enabled,
    positionX: clamp(Number(s.positionX) || 0, -40, 40),
    positionY: clamp(Number(s.positionY) || 0, -40, 40),
    size: clamp(Number(s.size) || 0, 10, 100),
    depth: clamp(Number(s.depth) || 0, 0, 100),
    darkness: clamp(Number(s.darkness) || 0, 0, 100),
  })
  return {
    left: side(value.left),
    right: side(value.right),
    shape: ['round', 'oval', 'soft'].includes(value.shape) ? value.shape : 'round',
    definition: clamp(Number(value.definition) || 0, 0, 100),
    intensity: clamp(Number(value.intensity) || 0, 0, 100),
    symmetry: !!value.symmetry,
    smileResponsiveness: clamp(Number(value.smileResponsiveness) || 0, 0, 100),
  }
}

export function getPresetConfiguration(id: string): DimpleConfiguration {
  return cloneDimpleConfiguration(
    DIMPLE_PRESETS.find((preset) => preset.id === id)?.configuration ?? DEFAULT_DIMPLE_CONFIGURATION,
  )
}

export function isRegionSide(value: string): value is RegionSide {
  return value === 'left' || value === 'right'
}
