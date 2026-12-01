import type { LipMorphParams } from './lipPresets'
import type { DeformationZone } from '../simulation/deformFace'
import {
  LIPS,
  UPPER_LIP_BORDER,
  STOMION_UPPER,
  STOMION_LOWER,
  MOUTH_CORNER_RIGHT,
  MOUTH_CORNER_LEFT,
  LOWER_LIP_BOTTOM_CENTER,
} from '../anatomy/landmarkGroups'
import type { Vec3 } from '../types/face'

export const MAX_LIP_AUG_MAGNITUDE = 0.045
export const MAX_MOUTH_MAGNITUDE = 0.055

const DEFAULT_RADIUS = 0.035

export function lipMorphToDeform(
  params: LipMorphParams,
  vertices: Vec3[],
  scaleFactor = 1,
): DeformationZone[] {
  if (vertices.length === 0) return []

  const zones: DeformationZone[] = []
  const radius = DEFAULT_RADIUS * scaleFactor

  if (Math.abs(params.size) > 0.001) {
    const sign = params.size > 0 ? 1 : -1
    zones.push({
      points: LIPS.map((i) => vertices[i]),
      magnitude: Math.abs(params.size) * MAX_LIP_AUG_MAGNITUDE * scaleFactor,
      radius,
      direction: { x: 0, y: 0, z: sign * 1 },
      isPath: false,
      shadowStrength: 0,
    })
  }

  if (Math.abs(params.height) > 0.001) {
    const sign = params.height > 0 ? 1 : -1
    zones.push({
      points: UPPER_LIP_BORDER.map((i) => vertices[i]),
      magnitude: Math.abs(params.height) * MAX_LIP_AUG_MAGNITUDE * scaleFactor,
      radius: 0.04 * scaleFactor,
      direction: { x: 0, y: sign * 1, z: 0.1 },
      isPath: true,
      shadowStrength: 0,
    })
  }

  if (Math.abs(params.thickness) > 0.001) {
    const sign = params.thickness > 0 ? 1 : -1
    zones.push({
      points: [STOMION_UPPER, STOMION_LOWER].map((i) => vertices[i]),
      magnitude: Math.abs(params.thickness) * MAX_LIP_AUG_MAGNITUDE * scaleFactor,
      radius,
      direction: { x: 0, y: 0, z: sign * 1 },
      isPath: false,
      shadowStrength: 0,
    })
  }

  if (Math.abs(params.mouth_size) > 0.001) {
    const mag = Math.abs(params.mouth_size) * MAX_MOUTH_MAGNITUDE * scaleFactor
    const sign = params.mouth_size > 0 ? 1 : -1
    zones.push({
      points: [vertices[MOUTH_CORNER_RIGHT]],
      magnitude: mag,
      radius,
      direction: { x: sign * -1, y: 0, z: 0 },
      isPath: false,
      shadowStrength: 0,
    })
    zones.push({
      points: [vertices[MOUTH_CORNER_LEFT]],
      magnitude: mag,
      radius,
      direction: { x: sign * 1, y: 0, z: 0 },
      isPath: false,
      shadowStrength: 0,
    })
  }

  if (params.smile > 0.001) {
    const mag = params.smile * MAX_MOUTH_MAGNITUDE * scaleFactor
    zones.push({
      points: [vertices[MOUTH_CORNER_RIGHT]],
      magnitude: mag,
      radius,
      direction: { x: -0.3, y: 1, z: 0 },
      isPath: false,
      shadowStrength: 0,
    })
    zones.push({
      points: [vertices[MOUTH_CORNER_LEFT]],
      magnitude: mag,
      radius,
      direction: { x: 0.3, y: 1, z: 0 },
      isPath: false,
      shadowStrength: 0,
    })
  }

  // shape: sin^2 bell curve -- narrower peak than sin, flanks taper faster.
  // radius 0.028 (was 0.04): stays clear of nose base.
  // direction pure y (removed z:0.1): avoids forward-spike when combined with sharp.
  if (Math.abs(params.shape) > 0.001) {
    const n = UPPER_LIP_BORDER.length
    const baseMag = Math.abs(params.shape) * MAX_LIP_AUG_MAGNITUDE * scaleFactor
    const pointMagnitudes = UPPER_LIP_BORDER.map((_, i) => {
      const t = Math.sin(Math.PI * i / (n - 1))
      return t * t * baseMag
    })
    const maxMag = Math.max(...pointMagnitudes)
    const sign = params.shape > 0 ? 1 : -1
    zones.push({
      points: UPPER_LIP_BORDER.map((i) => vertices[i]),
      magnitude: maxMag,
      pointMagnitudes,
      radius: 0.028 * scaleFactor,
      direction: { x: 0, y: sign * 1, z: 0 },
      isPath: true,
      shadowStrength: 0,
    })
  }

  // sharp: pure forward push (z only). multiplier 0.35 (was 0.6), radius 0.018 (was 0.02).
  if (params.sharp > 0.001) {
    const sharpRadius = 0.018 * scaleFactor
    const mag = params.sharp * MAX_LIP_AUG_MAGNITUDE * 0.35 * scaleFactor
    zones.push({
      points: UPPER_LIP_BORDER.map((i) => vertices[i]),
      magnitude: mag,
      radius: sharpRadius,
      direction: { x: 0, y: 0, z: 1 },
      isPath: true,
      shadowStrength: 0,
    })
    zones.push({
      points: [vertices[LOWER_LIP_BOTTOM_CENTER]],
      magnitude: mag,
      radius: sharpRadius,
      direction: { x: 0, y: 0, z: 1 },
      isPath: false,
      shadowStrength: 0,
    })
  }

  return zones
}
