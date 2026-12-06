import { useState } from 'react'
import { BUCCAL_FAT_PAD } from '../anatomy/buccalFatData'
import { BROW_LIFT_REGIONS } from '../anatomy/browRegions'
import { HAIRLINE_REGIONS } from '../anatomy/hairlineRegions'
import { BUCCAL_REGIONS } from '../anatomy/regions'
import {
  BROW_MAX_RADIUS,
  BROW_MIN_RADIUS,
  HAIRLINE_MAX_RADIUS,
  HAIRLINE_MIN_RADIUS,
  MAX_RADIUS,
  MIN_RADIUS,
  SIDES,
  UI_MAX_CC,
} from './deformFace'
import { PROCEDURES } from './procedures'
import type { ProcedureControls } from './useProcedureControls'
import { LipAugmentationPanel } from '../lipaugmentation/LipAugmentationPanel'
import { DimpleSidebar } from './DimpleSidebar'

export type ViewMode = 'original' | 'simulated' | 'difference'

interface ProcedureSidebarProps {
  controls: ProcedureControls
  /** Omit the Original/Simulated/Difference toggle — Live AR has no static
   * base mesh to compare against, it's always showing the live effect. */
  viewMode?: ViewMode
  onViewModeChange?: (mode: ViewMode) => void
  /** False in Live AR — there's no 3D scene to drag a marker on there. */
  showDragHints?: boolean
}

export function ProcedureSidebar({ controls, viewMode, onViewModeChange, showDragHints = true }: ProcedureSidebarProps) {
  const [buccalSaveName, setBuccalSaveName] = useState('')
  const [browSaveName, setBrowSaveName] = useState('')
  const [hairlineSaveName, setHairlineSaveName] = useState('')

  const {
    selectedProcedure,
    setSelectedProcedure,
    extractedCc,
    radius,
    setRadius,
    liftPercent,
    browRadius,
    setBrowRadius,
    hairlineRadius,
    setHairlineRadius,
    isBuccal,
    isLipLift,
    isDimple,
    isBrow,
    isHairline,
    sideTotal,
    setRegionCc,
    setRegionLift,
    buccalOffsetY, setBuccalOffsetY,
    buccalDepthBias, setBuccalDepthBias,
    buccalSpreadBias, setBuccalSpreadBias,
    browPeakOffsetX, setBrowPeakOffsetX,
    browPeakOffsetY, setBrowPeakOffsetY,
    browTiltZ, setBrowTiltZ,
    hairlineMagScale, setHairlineMagScale,
    hairlineTemporalRadiusScale, setHairlineTemporalRadiusScale,
    hairlineTiltY, setHairlineTiltY,
    lipAugmentation,
    buccalFatPresets,
    selectBuccalPreset,
    resetBuccal,
    browLiftPresets,
    selectBrowPreset,
    resetBrow,
    hairlinePresets,
    selectHairlinePreset,
    resetHairline,
  } = controls

  return (
    <aside className="flex w-64 flex-col gap-0.5 overflow-y-auto border-l border-workstation-border bg-workstation-panel py-3">
      <span className="px-4 pb-2 text-[11px] font-medium tracking-[0.2em] text-workstation-muted">
        PROCEDURES
      </span>
      {PROCEDURES.map((proc) => {
        const active = proc.id === selectedProcedure
        const disabled = proc.status === 'coming-soon'
        return (
          <button
            key={proc.id}
            disabled={disabled}
            onClick={() => setSelectedProcedure(proc.id)}
            className={
              'flex items-center justify-between border-l-2 px-4 py-2.5 text-left text-xs transition-colors ' +
              (disabled
                ? 'cursor-not-allowed border-transparent text-workstation-muted/40'
                : active
                  ? 'border-workstation-accent text-workstation-accent'
                  : 'border-transparent text-workstation-muted hover:text-workstation-text')
            }
          >
            {proc.label}
            {disabled && <span className="text-[9px] tracking-wide">SOON</span>}
          </button>
        )
      })}

      {isBuccal && (
        <div className="mt-4 flex flex-col gap-4 border-t border-workstation-border px-4 pt-4">
          <p className="text-[11px] leading-relaxed text-workstation-muted">
            Full pad ≈ {BUCCAL_FAT_PAD.averageTotalVolumeCc}cc per side. Conservative removal is{' '}
            {BUCCAL_FAT_PAD.typicalRemovedMinCc}–{BUCCAL_FAT_PAD.typicalRemovedMaxCc}cc — each side caps
            at {UI_MAX_CC.toFixed(1)}cc total ({BUCCAL_FAT_PAD.conservativeMaxFraction * 100}% of the pad)
            across both controls combined, to avoid a hollowed look.
          </p>

          {/* PRESETS */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">PRESETS</span>
            <div className="grid grid-cols-2 gap-1">
              {buccalFatPresets.allPresets.map((preset) => {
                const isActive = preset.id === buccalFatPresets.activePresetId
                const isCustom = !preset.isBuiltIn
                return (
                  <button
                    key={preset.id}
                    onClick={() => selectBuccalPreset(preset.id)}
                    title={'description' in preset ? preset.description : ''}
                    className={
                      'relative rounded-sm px-2 py-2 text-left text-[10px] leading-tight transition-colors ' +
                      (isActive
                        ? 'border border-workstation-accent text-workstation-accent bg-workstation-bg'
                        : 'border border-workstation-border text-workstation-muted hover:text-workstation-text hover:border-workstation-accent/50')
                    }
                  >
                    <span className="truncate block">{preset.label}</span>
                    {isCustom && (
                      <span
                        role="button"
                        aria-label={`Delete ${preset.label}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          buccalFatPresets.deleteCustomPreset(preset.id)
                        }}
                        className="absolute right-1 top-1 text-[9px] text-workstation-muted hover:text-workstation-text cursor-pointer"
                      >
                        ×
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Save custom preset */}
            <div className="flex justify-end">
              {buccalFatPresets.isSavingPreset ? (
                <div className="flex gap-1 w-full">
                  <input
                    type="text"
                    placeholder="Preset name"
                    value={buccalSaveName}
                    onChange={(e) => setBuccalSaveName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        buccalFatPresets.saveCustomPreset(buccalSaveName)
                        setBuccalSaveName('')
                      }
                      if (e.key === 'Escape') buccalFatPresets.setIsSavingPreset(false)
                    }}
                    className="flex-1 bg-workstation-bg border border-workstation-border rounded-sm px-2 py-1 text-[11px] text-workstation-text focus:outline-none focus:border-workstation-accent"
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      buccalFatPresets.saveCustomPreset(buccalSaveName)
                      setBuccalSaveName('')
                    }}
                    className="px-2 py-1 text-[11px] border border-workstation-accent text-workstation-accent rounded-sm hover:bg-workstation-accent/10"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => buccalFatPresets.setIsSavingPreset(true)}
                  className="text-[10px] text-workstation-muted hover:text-workstation-text"
                >
                  Save as preset…
                </button>
              )}
            </div>
          </div>

          {/* INTENSITY */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] tracking-[0.15em] text-workstation-muted">INTENSITY</span>
              <span className="text-xs text-workstation-accent">{buccalFatPresets.intensity}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={buccalFatPresets.intensity}
              onChange={(e) => {
                buccalFatPresets.setIntensity(Number(e.target.value))
                // Re-apply the active preset at the new intensity to keep
                // extractedCc in sync.
                if (buccalFatPresets.activePresetId) {
                  selectBuccalPreset(buccalFatPresets.activePresetId)
                }
              }}
              className="accent-workstation-accent"
            />
          </div>

          {/* PER-REGION SLIDERS */}
          {SIDES.map((side) => {
            const total = sideTotal(side, extractedCc)
            return (
              <div key={side} className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between border-b border-workstation-border/60 pb-1">
                  <span className="text-[11px] font-medium tracking-[0.15em] text-workstation-text">
                    {side.toUpperCase()} CHEEK
                  </span>
                  <span className="text-[11px] text-workstation-muted">
                    {total.toFixed(1)} / {UI_MAX_CC.toFixed(1)}cc
                  </span>
                </div>
                {BUCCAL_REGIONS.filter((r) => r.side === side).map((region) => (
                  <div key={region.id} className="flex flex-col gap-1.5 pl-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] tracking-widest text-workstation-muted">{region.label}</span>
                      <span className="text-xs text-workstation-accent">
                        {(extractedCc[region.id] ?? 0).toFixed(1)}cc
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={UI_MAX_CC}
                      step={0.1}
                      value={extractedCc[region.id] ?? 0}
                      onChange={(e) => setRegionCc(region.id, Number(e.target.value))}
                      className="accent-workstation-accent"
                    />
                  </div>
                ))}
              </div>
            )
          })}

          <p className="text-[11px] text-workstation-muted">
            Δ between sides:{' '}
            <span className="text-workstation-text">
              {Math.abs(sideTotal('right', extractedCc) - sideTotal('left', extractedCc)).toFixed(1)}cc
            </span>{' '}
            — surgeons balance contour between sides rather than target an exact volume.
          </p>

          <div className="flex flex-col gap-2">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">AREA</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(((radius - MIN_RADIUS) / (MAX_RADIUS - MIN_RADIUS)) * 100)}
              onChange={(e) => setRadius(MIN_RADIUS + (Number(e.target.value) / 100) * (MAX_RADIUS - MIN_RADIUS))}
              className="accent-workstation-accent"
            />
            <span className="text-xs text-workstation-muted">
              Confined to the accessible pocket — upper cheeks, nose and jawline stay untouched even at
              max area.
            </span>
            {showDragHints && (
              <span className="text-xs text-workstation-muted">Drag a marker on the face, or use the sliders.</span>
            )}
          </div>

          {/* FINE-TUNE */}
          <div className="flex flex-col gap-3 border-t border-workstation-border/60 pt-3">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">FINE-TUNE</span>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Pocket Height</span>
                <span className="text-xs text-workstation-accent">{buccalOffsetY > 0 ? '+' : ''}{buccalOffsetY.toFixed(2)}</span>
              </div>
              <input type="range" min={-1} max={1} step={0.01} value={buccalOffsetY}
                onChange={(e) => setBuccalOffsetY(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">Shifts the removal zone up (+) toward the cheekbone or down (−) toward the jaw.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Lateral Spread</span>
                <span className="text-xs text-workstation-accent">{buccalSpreadBias > 0 ? '+' : ''}{buccalSpreadBias.toFixed(2)}</span>
              </div>
              <input type="range" min={-1} max={1} step={0.01} value={buccalSpreadBias}
                onChange={(e) => setBuccalSpreadBias(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">+ widens the pocket outward; − tightens it toward the nasolabial fold.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Depth Bias</span>
                <span className="text-xs text-workstation-accent">{buccalDepthBias > 0 ? '+' : ''}{buccalDepthBias.toFixed(2)}</span>
              </div>
              <input type="range" min={-1} max={1} step={0.01} value={buccalDepthBias}
                onChange={(e) => setBuccalDepthBias(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">+ tilts toward the skin surface (more superficial); − goes deeper/more inward.</span>
            </div>
          </div>

          {/* RESET */}
          <button
            onClick={resetBuccal}
            className="text-[11px] text-workstation-muted hover:text-workstation-text text-left"
          >
            Reset to neutral
          </button>
        </div>
      )}

      {isLipLift && <LipAugmentationPanel controls={lipAugmentation} />}

      {isDimple && (
        <DimpleSidebar controls={controls} />
      )}

      {isBrow && (
        <div className="mt-4 flex flex-col gap-4 border-t border-workstation-border px-4 pt-4">
          <p className="text-[11px] leading-relaxed text-workstation-muted">
            Two zones per side — Lateral addresses brow/lid hooding (the far more common concern),
            Medial raises the inner brow and softens glabellar tension. No clinical mm reference was
            given, so this is a 0–100% preview, not a calibrated measurement.
          </p>

          {/* PRESETS */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">PRESETS</span>
            <div className="grid grid-cols-2 gap-1">
              {browLiftPresets.allPresets.map((preset) => {
                const isActive = preset.id === browLiftPresets.activePresetId
                const isCustom = !preset.isBuiltIn
                return (
                  <button
                    key={preset.id}
                    onClick={() => selectBrowPreset(preset.id)}
                    title={'description' in preset ? preset.description : ''}
                    className={
                      'relative rounded-sm px-2 py-2 text-left text-[10px] leading-tight transition-colors ' +
                      (isActive
                        ? 'border border-workstation-accent text-workstation-accent bg-workstation-bg'
                        : 'border border-workstation-border text-workstation-muted hover:text-workstation-text hover:border-workstation-accent/50')
                    }
                  >
                    <span className="truncate block">{preset.label}</span>
                    {isCustom && (
                      <span
                        role="button"
                        aria-label={`Delete ${preset.label}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          browLiftPresets.deleteCustomPreset(preset.id)
                        }}
                        className="absolute right-1 top-1 text-[9px] text-workstation-muted hover:text-workstation-text cursor-pointer"
                      >
                        ×
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex justify-end">
              {browLiftPresets.isSavingPreset ? (
                <div className="flex gap-1 w-full">
                  <input
                    type="text"
                    placeholder="Preset name"
                    value={browSaveName}
                    onChange={(e) => setBrowSaveName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        browLiftPresets.saveCustomPreset(browSaveName)
                        setBrowSaveName('')
                      }
                      if (e.key === 'Escape') browLiftPresets.setIsSavingPreset(false)
                    }}
                    className="flex-1 bg-workstation-bg border border-workstation-border rounded-sm px-2 py-1 text-[11px] text-workstation-text focus:outline-none focus:border-workstation-accent"
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      browLiftPresets.saveCustomPreset(browSaveName)
                      setBrowSaveName('')
                    }}
                    className="px-2 py-1 text-[11px] border border-workstation-accent text-workstation-accent rounded-sm hover:bg-workstation-accent/10"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => browLiftPresets.setIsSavingPreset(true)}
                  className="text-[10px] text-workstation-muted hover:text-workstation-text"
                >
                  Save as preset…
                </button>
              )}
            </div>
          </div>

          {/* INTENSITY */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] tracking-[0.15em] text-workstation-muted">INTENSITY</span>
              <span className="text-xs text-workstation-accent">{browLiftPresets.intensity}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={browLiftPresets.intensity}
              onChange={(e) => {
                browLiftPresets.setIntensity(Number(e.target.value))
                if (browLiftPresets.activePresetId) selectBrowPreset(browLiftPresets.activePresetId)
              }}
              className="accent-workstation-accent"
            />
          </div>

          {/* PER-REGION SLIDERS */}
          {SIDES.map((side) => (
            <div key={side} className="flex flex-col gap-3">
              <span className="border-b border-workstation-border/60 pb-1 text-[11px] font-medium tracking-[0.15em] text-workstation-text">
                {side.toUpperCase()} BROW
              </span>
              {BROW_LIFT_REGIONS.filter((r) => r.side === side).map((region) => (
                <div key={region.id} className="flex flex-col gap-1.5 pl-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] tracking-widest text-workstation-muted">{region.label}</span>
                    <span className="text-xs text-workstation-accent">
                      {Math.round(liftPercent[region.id] ?? 0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={liftPercent[region.id] ?? 0}
                    onChange={(e) => setRegionLift(region.id, Number(e.target.value))}
                    className="accent-workstation-accent"
                  />
                </div>
              ))}
            </div>
          ))}

          <div className="flex flex-col gap-2">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">AREA</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(((browRadius - BROW_MIN_RADIUS) / (BROW_MAX_RADIUS - BROW_MIN_RADIUS)) * 100)}
              onChange={(e) =>
                setBrowRadius(BROW_MIN_RADIUS + (Number(e.target.value) / 100) * (BROW_MAX_RADIUS - BROW_MIN_RADIUS))
              }
              className="accent-workstation-accent"
            />
            <span className="text-xs text-workstation-muted">Confined well clear of the eyelid even at max area.</span>
            {showDragHints && (
              <span className="text-xs text-workstation-muted">Drag a marker on the brow, or use the sliders.</span>
            )}
          </div>

          {/* FINE-TUNE */}
          <div className="flex flex-col gap-3 border-t border-workstation-border/60 pt-3">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">FINE-TUNE</span>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Peak Offset X</span>
                <span className="text-xs text-workstation-accent">{browPeakOffsetX > 0 ? '+' : ''}{browPeakOffsetX.toFixed(2)}</span>
              </div>
              <input type="range" min={-1} max={1} step={0.01} value={browPeakOffsetX}
                onChange={(e) => setBrowPeakOffsetX(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">Shifts the lift zone outward (+) or inward (−) along the brow.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Peak Offset Y</span>
                <span className="text-xs text-workstation-accent">{browPeakOffsetY > 0 ? '+' : ''}{browPeakOffsetY.toFixed(2)}</span>
              </div>
              <input type="range" min={-1} max={1} step={0.01} value={browPeakOffsetY}
                onChange={(e) => setBrowPeakOffsetY(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">Raises (+) or lowers (−) the starting point of the lift.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Forward Tilt</span>
                <span className="text-xs text-workstation-accent">{browTiltZ > 0 ? '+' : ''}{browTiltZ.toFixed(2)}</span>
              </div>
              <input type="range" min={-1} max={1} step={0.01} value={browTiltZ}
                onChange={(e) => setBrowTiltZ(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">+ tilts the lift more forward (rolls brow outward); − lifts more vertically.</span>
            </div>
          </div>

          <button
            onClick={resetBrow}
            className="text-[11px] text-workstation-muted hover:text-workstation-text text-left"
          >
            Reset to neutral
          </button>
        </div>
      )}

      {isHairline && (
        <div className="mt-4 flex flex-col gap-4 border-t border-workstation-border px-4 pt-4">
          <p className="text-[11px] leading-relaxed text-workstation-muted">
            MediaPipe doesn't track hair — this approximates the surgical effect (advancing the
            forehead-skin boundary) rather than rendering hair itself. Central lowers mid-forehead
            height; Temporal fills in a receded corner per side. No clinical cm reference was given, so
            this is a 0–100% preview, not a calibrated measurement.
          </p>

          {/* PRESETS */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">PRESETS</span>
            <div className="grid grid-cols-2 gap-1">
              {hairlinePresets.allPresets.map((preset) => {
                const isActive = preset.id === hairlinePresets.activePresetId
                const isCustom = !preset.isBuiltIn
                return (
                  <button
                    key={preset.id}
                    onClick={() => selectHairlinePreset(preset.id)}
                    title={'description' in preset ? preset.description : ''}
                    className={
                      'relative rounded-sm px-2 py-2 text-left text-[10px] leading-tight transition-colors ' +
                      (isActive
                        ? 'border border-workstation-accent text-workstation-accent bg-workstation-bg'
                        : 'border border-workstation-border text-workstation-muted hover:text-workstation-text hover:border-workstation-accent/50')
                    }
                  >
                    <span className="truncate block">{preset.label}</span>
                    {isCustom && (
                      <span
                        role="button"
                        aria-label={`Delete ${preset.label}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          hairlinePresets.deleteCustomPreset(preset.id)
                        }}
                        className="absolute right-1 top-1 text-[9px] text-workstation-muted hover:text-workstation-text cursor-pointer"
                      >
                        ×
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex justify-end">
              {hairlinePresets.isSavingPreset ? (
                <div className="flex gap-1 w-full">
                  <input
                    type="text"
                    placeholder="Preset name"
                    value={hairlineSaveName}
                    onChange={(e) => setHairlineSaveName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        hairlinePresets.saveCustomPreset(hairlineSaveName)
                        setHairlineSaveName('')
                      }
                      if (e.key === 'Escape') hairlinePresets.setIsSavingPreset(false)
                    }}
                    className="flex-1 bg-workstation-bg border border-workstation-border rounded-sm px-2 py-1 text-[11px] text-workstation-text focus:outline-none focus:border-workstation-accent"
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      hairlinePresets.saveCustomPreset(hairlineSaveName)
                      setHairlineSaveName('')
                    }}
                    className="px-2 py-1 text-[11px] border border-workstation-accent text-workstation-accent rounded-sm hover:bg-workstation-accent/10"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => hairlinePresets.setIsSavingPreset(true)}
                  className="text-[10px] text-workstation-muted hover:text-workstation-text"
                >
                  Save as preset…
                </button>
              )}
            </div>
          </div>

          {/* INTENSITY */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] tracking-[0.15em] text-workstation-muted">INTENSITY</span>
              <span className="text-xs text-workstation-accent">{hairlinePresets.intensity}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={hairlinePresets.intensity}
              onChange={(e) => {
                hairlinePresets.setIntensity(Number(e.target.value))
                if (hairlinePresets.activePresetId) selectHairlinePreset(hairlinePresets.activePresetId)
              }}
              className="accent-workstation-accent"
            />
          </div>

          {/* PER-REGION SLIDERS */}
          {HAIRLINE_REGIONS.map((region) => (
            <div key={region.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] tracking-widest text-workstation-muted">
                  {region.side ? `${region.side.toUpperCase()} ` : ''}
                  {region.label}
                </span>
                <span className="text-xs text-workstation-accent">{Math.round(liftPercent[region.id] ?? 0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={liftPercent[region.id] ?? 0}
                onChange={(e) => setRegionLift(region.id, Number(e.target.value))}
                className="accent-workstation-accent"
              />
            </div>
          ))}

          <div className="flex flex-col gap-2">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">AREA</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(
                ((hairlineRadius - HAIRLINE_MIN_RADIUS) / (HAIRLINE_MAX_RADIUS - HAIRLINE_MIN_RADIUS)) * 100,
              )}
              onChange={(e) =>
                setHairlineRadius(
                  HAIRLINE_MIN_RADIUS + (Number(e.target.value) / 100) * (HAIRLINE_MAX_RADIUS - HAIRLINE_MIN_RADIUS),
                )
              }
              className="accent-workstation-accent"
            />
            {showDragHints && (
              <span className="text-xs text-workstation-muted">Drag a marker on the forehead, or use the sliders.</span>
            )}
          </div>

          {/* FINE-TUNE */}
          <div className="flex flex-col gap-3 border-t border-workstation-border/60 pt-3">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">FINE-TUNE</span>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Advancement Strength</span>
                <span className="text-xs text-workstation-accent">{hairlineMagScale.toFixed(2)}×</span>
              </div>
              <input type="range" min={0.2} max={2.0} step={0.05} value={hairlineMagScale}
                onChange={(e) => setHairlineMagScale(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">Scales how far the skin boundary advances without changing the region sliders.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Temporal Spread</span>
                <span className="text-xs text-workstation-accent">{hairlineTemporalRadiusScale.toFixed(2)}×</span>
              </div>
              <input type="range" min={0.5} max={1.5} step={0.05} value={hairlineTemporalRadiusScale}
                onChange={(e) => setHairlineTemporalRadiusScale(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">Widens the temporal fill zone without affecting the central band.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-workstation-muted">Advancement Angle</span>
                <span className="text-xs text-workstation-accent">{hairlineTiltY > 0 ? '+' : ''}{hairlineTiltY.toFixed(2)}</span>
              </div>
              <input type="range" min={-1} max={1} step={0.01} value={hairlineTiltY}
                onChange={(e) => setHairlineTiltY(Number(e.target.value))}
                className="accent-workstation-accent" />
              <span className="text-[10px] text-workstation-muted/70">+ steepens the downward angle; − makes it more horizontal (wider, shallower fill).</span>
            </div>
          </div>

          <button
            onClick={resetHairline}
            className="text-[11px] text-workstation-muted hover:text-workstation-text text-left"
          >
            Reset to neutral
          </button>
        </div>
      )}

      {viewMode && onViewModeChange && (
        <div className="flex flex-col gap-4 px-4 pt-2">
          <div className="flex flex-col gap-2">
            <span className="text-[11px] tracking-[0.15em] text-workstation-muted">VIEW</span>
            <div className="flex gap-1">
              {(['original', 'simulated', 'difference'] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => onViewModeChange(mode)}
                  className={
                    'flex-1 rounded-sm border px-2 py-1.5 text-[11px] capitalize transition-colors ' +
                    (viewMode === mode
                      ? 'border-workstation-accent text-workstation-accent'
                      : 'border-workstation-border text-workstation-muted hover:text-workstation-text')
                  }
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-workstation-muted">
            Visualization only — not a prediction of surgical outcome.
          </p>
        </div>
      )}
    </aside>
  )
}
