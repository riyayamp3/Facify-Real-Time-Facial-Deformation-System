import { useMemo, useState } from 'react'
import { getKbcPoint, type RegionSide } from '../anatomy/regions'
import type { Vec3 } from '../types/face'
import { useLipAugmentation } from '../lipaugmentation/useLipAugmentation'
import { useBuccalFatPresets } from './useBuccalFatPresets'
import { useBrowLiftPresets } from './useBrowLiftPresets'
import { useHairlinePresets } from './useHairlinePresets'
import {
  BROW_DEFAULT_RADIUS,
  DEFAULT_RADIUS,
  DIMPLE_DEFAULT_RADIUS,
  HAIRLINE_DEFAULT_RADIUS,
  LIP_DEFAULT_RADIUS,
  UI_MAX_CC,
  clamp,
  deformFace,
  getActiveRegions,
  type ProcedureParams,
  BUCCAL_OFFSET_Y_DEFAULT,
  BUCCAL_DEPTH_BIAS_DEFAULT,
  BUCCAL_SPREAD_BIAS_DEFAULT,
  BROW_PEAK_OFFSET_X_DEFAULT,
  BROW_PEAK_OFFSET_Y_DEFAULT,
  BROW_TILT_Z_DEFAULT,
  HAIRLINE_MAG_SCALE_DEFAULT,
  HAIRLINE_TEMPORAL_RADIUS_SCALE_DEFAULT,
  HAIRLINE_TILT_Y_DEFAULT,
} from './deformFace'
import { BUCCAL_REGIONS } from '../anatomy/regions'
import { useDimpleCustomization } from './dimpleCustomization'

/**
 * All procedure slider/state — shared by the 3D Playground (static scanned
 * mesh) and Live AR (live tracked face), so both offer identical controls
 * and neither can drift out of sync with the other.
 */
export function useProcedureControls(baseVertices: Vec3[]) {
  const [selectedProcedure, setSelectedProcedure] = useState('buccal-fat-removal')
  const [extractedCc, setExtractedCc] = useState<Record<string, number>>({})
  const [radius, setRadius] = useState(DEFAULT_RADIUS)
  const [liftPercent, setLiftPercent] = useState<Record<string, number>>({})
  const [lipRadius, setLipRadius] = useState(LIP_DEFAULT_RADIUS)
  // Defaults to the Khoo Boo-Chai point (traditional dimple placement
  // reference: outer-eye-corner vertical x mouth-corner horizontal) —
  // clicking on the face overrides it per side, matching how real
  // consultations adjust from that reference for face shape/preference.
  const [dimplePositions, setDimplePositions] = useState<Partial<Record<RegionSide, Vec3>>>(() =>
    baseVertices.length > 0
      ? { right: getKbcPoint(baseVertices, 'right'), left: getKbcPoint(baseVertices, 'left') }
      : {},
  )
  const [dimpleDepth, setDimpleDepth] = useState<Record<string, number>>({})
  const [dimpleRadius, setDimpleRadius] = useState(DIMPLE_DEFAULT_RADIUS)
  const dimpleCustomization = useDimpleCustomization()
  const dimpleConfiguration = dimpleCustomization.configuration
  const dimpleIntensity = dimpleConfiguration.intensity / 100
  const dimpleShape = dimpleConfiguration.shape
  const dimpleDefinition = dimpleConfiguration.definition
  const [browRadius, setBrowRadius] = useState(BROW_DEFAULT_RADIUS)
  const [hairlineRadius, setHairlineRadius] = useState(HAIRLINE_DEFAULT_RADIUS)

  // ── Buccal fine-tune ──
  const [buccalOffsetY, setBuccalOffsetY] = useState(BUCCAL_OFFSET_Y_DEFAULT)
  const [buccalDepthBias, setBuccalDepthBias] = useState(BUCCAL_DEPTH_BIAS_DEFAULT)
  const [buccalSpreadBias, setBuccalSpreadBias] = useState(BUCCAL_SPREAD_BIAS_DEFAULT)

  // ── Brow fine-tune ──
  const [browPeakOffsetX, setBrowPeakOffsetX] = useState(BROW_PEAK_OFFSET_X_DEFAULT)
  const [browPeakOffsetY, setBrowPeakOffsetY] = useState(BROW_PEAK_OFFSET_Y_DEFAULT)
  const [browTiltZ, setBrowTiltZ] = useState(BROW_TILT_Z_DEFAULT)

  // ── Hairline fine-tune ──
  const [hairlineMagScale, setHairlineMagScale] = useState(HAIRLINE_MAG_SCALE_DEFAULT)
  const [hairlineTemporalRadiusScale, setHairlineTemporalRadiusScale] = useState(HAIRLINE_TEMPORAL_RADIUS_SCALE_DEFAULT)
  const [hairlineTiltY, setHairlineTiltY] = useState(HAIRLINE_TILT_Y_DEFAULT)

  const lipAugmentation = useLipAugmentation()
  const buccalFatPresets = useBuccalFatPresets()
  const browLiftPresets = useBrowLiftPresets()
  const hairlinePresets = useHairlinePresets()

  const isBuccal = selectedProcedure === 'buccal-fat-removal'
  const isLipLift = selectedProcedure === 'lip-lift'
  const isDimple = selectedProcedure === 'dimpleplasty'
  const isBrow = selectedProcedure === 'brow-lift'
  const isHairline = selectedProcedure === 'hairline-lowering'
  const activeRegions = getActiveRegions(selectedProcedure)

  const regionAnchorGroups = useMemo(
    () =>
      baseVertices.length === 0
        ? []
        : activeRegions.map((region) => ({ region, anchors: region.getAnchors(baseVertices) })),
    [baseVertices, activeRegions],
  )

  // The 50% rule caps TOTAL volume removed per side (main body + buccal
  // extension combined), not each control independently — otherwise two
  // sliders could each hit the cap and remove the whole pad between them.
  const sideTotal = (side: RegionSide, cc: Record<string, number>) =>
    BUCCAL_REGIONS.filter((r) => r.side === side).reduce((sum, r) => sum + (cc[r.id] ?? 0), 0)

  const setRegionCc = (regionId: string, desired: number) => {
    setExtractedCc((prev) => {
      const region = BUCCAL_REGIONS.find((r) => r.id === regionId)!
      const others = sideTotal(region.side!, prev) - (prev[regionId] ?? 0)
      const maxAllowed = Math.max(0, UI_MAX_CC - others)
      const clamped = clamp(desired, 0, maxAllowed)
      // Keep the preset params mirror in sync so the preset hook reflects
      // any manual slider override (clears the active preset).
      buccalFatPresets.setRegionParam(regionId as Parameters<typeof buccalFatPresets.setRegionParam>[0], clamped)
      return { ...prev, [regionId]: clamped }
    })
  }

  const setRegionLift = (regionId: string, desired: number) => {
    const clamped = clamp(desired, 0, 100)
    setLiftPercent((prev) => ({ ...prev, [regionId]: clamped }))
    // Keep brow/hairline preset hooks in sync — clears active preset on
    // manual slider interaction, matching the buccal/lip pattern.
    if (regionId.startsWith('brow-')) {
      browLiftPresets.setRegionParam(
        regionId as Parameters<typeof browLiftPresets.setRegionParam>[0],
        clamped,
      )
    } else if (regionId.startsWith('hairline-')) {
      hairlinePresets.setRegionParam(
        regionId as Parameters<typeof hairlinePresets.setRegionParam>[0],
        clamped,
      )
    }
  }

  /**
   * Apply a brow lift preset — syncs both the preset hook and liftPercent.
   */
  const selectBrowPreset = (presetId: string, intensityOverride?: number) => {
    browLiftPresets.selectPreset(presetId)
    const preset = browLiftPresets.allPresets.find((p) => p.id === presetId)
    if (!preset) return
    const effectiveIntensity =
      intensityOverride ??
      ('defaultIntensity' in preset ? preset.defaultIntensity : browLiftPresets.intensity)
    const t = Math.max(0, Math.min(100, effectiveIntensity)) / 100
    const scale = (v: number) => clamp(v * t, 0, 100)
    const p = preset.params
    setLiftPercent((prev) => ({
      ...prev,
      'brow-lateral-right': scale(p['brow-lateral-right']),
      'brow-medial-right': scale(p['brow-medial-right']),
      'brow-lateral-left': scale(p['brow-lateral-left']),
      'brow-medial-left': scale(p['brow-medial-left']),
    }))
  }

  /** Reset brow lift — clears preset state and sliders. */
  const resetBrow = () => {
    browLiftPresets.reset()
    setLiftPercent((prev) => ({
      ...prev,
      'brow-lateral-right': 0,
      'brow-medial-right': 0,
      'brow-lateral-left': 0,
      'brow-medial-left': 0,
    }))
    setBrowPeakOffsetX(BROW_PEAK_OFFSET_X_DEFAULT)
    setBrowPeakOffsetY(BROW_PEAK_OFFSET_Y_DEFAULT)
    setBrowTiltZ(BROW_TILT_Z_DEFAULT)
  }

  /**
   * Apply a hairline preset — syncs both the preset hook and liftPercent.
   */
  const selectHairlinePreset = (presetId: string) => {
    hairlinePresets.selectPreset(presetId)
    const preset = hairlinePresets.allPresets.find((p) => p.id === presetId)
    if (!preset) return
    const t = Math.max(0, Math.min(100, hairlinePresets.intensity)) / 100
    const scale = (v: number) => clamp(v * t, 0, 100)
    const p = preset.params
    setLiftPercent((prev) => ({
      ...prev,
      'hairline-central': scale(p['hairline-central']),
      'hairline-temporal-right': scale(p['hairline-temporal-right']),
      'hairline-temporal-left': scale(p['hairline-temporal-left']),
    }))
  }

  /** Reset hairline — clears preset state and sliders. */
  const resetHairline = () => {
    hairlinePresets.reset()
    setLiftPercent((prev) => ({
      ...prev,
      'hairline-central': 0,
      'hairline-temporal-right': 0,
      'hairline-temporal-left': 0,
    }))
    setHairlineMagScale(HAIRLINE_MAG_SCALE_DEFAULT)
    setHairlineTemporalRadiusScale(HAIRLINE_TEMPORAL_RADIUS_SCALE_DEFAULT)
    setHairlineTiltY(HAIRLINE_TILT_Y_DEFAULT)
  }

  /**
   * Apply a buccal fat preset — syncs both the preset hook's internal state
   * and the extractedCc record that deformFace reads from.  Caps values to
   * the per-side 50% rule so no preset can exceed the clinical ceiling.
   */
  const selectBuccalPreset = (presetId: string, intensityOverride?: number) => {
    buccalFatPresets.selectPreset(presetId)
    const preset = buccalFatPresets.allPresets.find((p) => p.id === presetId)
    if (!preset) return
    const p = preset.params
    // Determine effective intensity: explicit override (from slider drag) >
    // preset's own defaultIntensity (built-in) > current hook intensity.
    const effectiveIntensity =
      intensityOverride ??
      ('defaultIntensity' in preset ? preset.defaultIntensity : buccalFatPresets.intensity)
    const t = Math.max(0, Math.min(100, effectiveIntensity)) / 100
    const scale = (v: number) => Math.min(clamp(v * t, 0, UI_MAX_CC), UI_MAX_CC)
    const capSide = (main: number, ext: number) => {
      const total = main + ext
      if (total <= UI_MAX_CC) return { main, ext }
      const ratio = UI_MAX_CC / total
      return { main: main * ratio, ext: ext * ratio }
    }
    const right = capSide(scale(p['buccal-main-right']), scale(p['buccal-extension-right']))
    const left = capSide(scale(p['buccal-main-left']), scale(p['buccal-extension-left']))
    setExtractedCc({
      'buccal-main-right': right.main,
      'buccal-extension-right': right.ext,
      'buccal-main-left': left.main,
      'buccal-extension-left': left.ext,
    })
  }

  /**
   * Reset buccal fat removal — clears both preset state and sliders.
   */
  const resetBuccal = () => {
    buccalFatPresets.reset()
    setExtractedCc({})
    setBuccalOffsetY(BUCCAL_OFFSET_Y_DEFAULT)
    setBuccalDepthBias(BUCCAL_DEPTH_BIAS_DEFAULT)
    setBuccalSpreadBias(BUCCAL_SPREAD_BIAS_DEFAULT)
  }

  const params: ProcedureParams = {
    selectedProcedure,
    extractedCc,
    radius,
    liftPercent,
    lipRadius,
    lipMorphParams: lipAugmentation.params,
    dimplePositions,
    dimpleDepth,
    dimpleRadius,
    dimpleIntensity,
    dimpleShape,
    dimpleDefinition,
    dimpleConfiguration,
    browRadius,
    hairlineRadius,
    buccalOffsetY,
    buccalDepthBias,
    buccalSpreadBias,
    browPeakOffsetX,
    browPeakOffsetY,
    browTiltZ,
    hairlineMagScale,
    hairlineTemporalRadiusScale,
    hairlineTiltY,
  }

  // Convenience for static callers (3D Playground) — Live AR instead calls
  // deformFace(...) itself every frame with live vertices, bypassing this.
  const deformedVertices = useMemo(() => deformFace(baseVertices, params), [baseVertices, params])

  return {
    selectedProcedure,
    setSelectedProcedure,
    extractedCc,
    radius,
    setRadius,
    liftPercent,
    lipRadius,
    setLipRadius,
    dimplePositions,
    setDimplePositions,
    dimpleDepth,
    setDimpleDepth,
    dimpleRadius,
    setDimpleRadius,
    dimpleCustomization,
    browRadius,
    setBrowRadius,
    hairlineRadius,
    setHairlineRadius,
    // ── fine-tune ──
    buccalOffsetY, setBuccalOffsetY,
    buccalDepthBias, setBuccalDepthBias,
    buccalSpreadBias, setBuccalSpreadBias,
    browPeakOffsetX, setBrowPeakOffsetX,
    browPeakOffsetY, setBrowPeakOffsetY,
    browTiltZ, setBrowTiltZ,
    hairlineMagScale, setHairlineMagScale,
    hairlineTemporalRadiusScale, setHairlineTemporalRadiusScale,
    hairlineTiltY, setHairlineTiltY,
    isBuccal,
    isLipLift,
    isDimple,
    isBrow,
    isHairline,
    activeRegions,
    regionAnchorGroups,
    sideTotal,
    setRegionCc,
    setRegionLift,
    selectBuccalPreset,
    resetBuccal,
    selectBrowPreset,
    resetBrow,
    selectHairlinePreset,
    resetHairline,
    params,
    deformedVertices,
    lipAugmentation,
    buccalFatPresets,
    browLiftPresets,
    hairlinePresets,
  }
}

export type ProcedureControls = ReturnType<typeof useProcedureControls>
