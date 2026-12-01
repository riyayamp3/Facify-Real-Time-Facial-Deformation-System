/**
 * Lip Augmentation — preset definitions and shared types.
 *
 * Ranges:
 *   size, height, thickness, mouth_size, shape  →  bipolar  [−1, 1]
 *   smile, sharp                                →  unipolar [0, 1]
 */

export interface LipMorphParams {
  /** Overall lip volume; bipolar [-1, 1] */
  size: number
  /** Upper lip border vertical position; bipolar [-1, 1] */
  height: number
  /** Inner lip edge thickness; bipolar [-1, 1] */
  thickness: number
  /** Mouth corner horizontal span; bipolar [-1, 1] */
  mouth_size: number
  /** Mouth corner lift (smile); unipolar [0, 1] */
  smile: number
  /** Cupid's bow curvature emphasis; bipolar [-1, 1] */
  shape: number
  /** Vermilion definition forward push; unipolar [0, 1] */
  sharp: number
}

export const NEUTRAL_LIP_PARAMS: LipMorphParams = {
  size: 0,
  height: 0,
  thickness: 0,
  mouth_size: 0,
  smile: 0,
  shape: 0,
  sharp: 0,
}

export interface LipPreset {
  id: string
  label: string
  params: LipMorphParams
  isBuiltIn: true
}

export interface CustomLipPreset {
  id: string
  label: string
  params: LipMorphParams
  isBuiltIn: false
}

export type AnyLipPreset = LipPreset | CustomLipPreset

export const LIP_PRESETS: LipPreset[] = [
  {
    id: 'natural',
    label: 'Natural Enhancement',
    isBuiltIn: true,
    params: { size: 0.1, height: 0.05, thickness: 0.1, mouth_size: 0.0, smile: 0.0, shape: 0.05, sharp: 0.05 },
  },
  {
    id: 'soft-volume',
    label: 'Soft Volume',
    isBuiltIn: true,
    params: { size: 0.2, height: 0.0, thickness: 0.25, mouth_size: 0.05, smile: 0.0, shape: 0.1, sharp: 0.0 },
  },
  {
    id: 'cupids-bow',
    label: "Cupid's Bow",
    isBuiltIn: true,
    params: { size: 0.05, height: 0.05, thickness: 0.05, mouth_size: 0.0, smile: 0.0, shape: 0.5, sharp: 0.3 },
  },
  {
    id: 'plush',
    label: 'Plush Lips',
    isBuiltIn: true,
    params: { size: 0.25, height: 0.0, thickness: 0.35, mouth_size: 0.05, smile: 0.05, shape: 0.1, sharp: 0.0 },
  },
  {
    id: 'classic-filler',
    label: 'Classic Filler',
    isBuiltIn: true,
    params: { size: 0.3, height: 0.05, thickness: 0.4, mouth_size: 0.1, smile: 0.05, shape: 0.15, sharp: 0.1 },
  },
  {
    id: 'full-volume',
    label: 'Full Volume',
    isBuiltIn: true,
    params: { size: 0.4, height: 0.0, thickness: 0.5, mouth_size: 0.15, smile: 0.0, shape: 0.1, sharp: 0.05 },
  },
  {
    id: 'wide-smile',
    label: 'Wide Smile',
    isBuiltIn: true,
    params: { size: 0.1, height: 0.0, thickness: 0.1, mouth_size: 0.4, smile: 0.4, shape: 0.05, sharp: 0.0 },
  },
  {
    id: 'defined-contour',
    label: 'Defined Contour',
    isBuiltIn: true,
    params: { size: 0.1, height: 0.05, thickness: 0.15, mouth_size: 0.0, smile: 0.0, shape: 0.4, sharp: 0.5 },
  },
  {
    id: 'balanced',
    label: 'Balanced Proportion',
    isBuiltIn: true,
    params: { size: 0.2, height: 0.1, thickness: 0.2, mouth_size: 0.1, smile: 0.05, shape: 0.2, sharp: 0.1 },
  },
  {
    id: 'glam',
    label: 'Glam',
    isBuiltIn: true,
    params: { size: 0.5, height: 0.05, thickness: 0.55, mouth_size: 0.15, smile: 0.1, shape: 0.3, sharp: 0.3 },
  },
]
