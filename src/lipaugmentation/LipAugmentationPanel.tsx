import { useState } from 'react'
import type { LipAugmentationControls } from './useLipAugmentation'
import type { LipMorphParams } from './lipPresets'

interface LipAugmentationPanelProps {
  controls: LipAugmentationControls
}

const PARAM_CONTROLS: Array<{
  key: keyof LipMorphParams
  label: string
  min: number
  max: number
  step: number
}> = [
  { key: 'size', label: 'LIP SIZE', min: -1, max: 1, step: 0.01 },
  { key: 'height', label: 'LIP HEIGHT', min: -1, max: 1, step: 0.01 },
  { key: 'thickness', label: 'THICKNESS', min: -1, max: 1, step: 0.01 },
  { key: 'mouth_size', label: 'MOUTH SIZE', min: -1, max: 1, step: 0.01 },
  { key: 'smile', label: 'SMILE', min: 0, max: 1, step: 0.01 },
  { key: 'shape', label: 'LIP SHAPE', min: -1, max: 1, step: 0.01 },
  { key: 'sharp', label: 'DEFINITION', min: 0, max: 1, step: 0.01 },
]

export function LipAugmentationPanel({ controls }: LipAugmentationPanelProps) {
  const [saveName, setSaveName] = useState('')

  function handleSave() {
    controls.saveCustomPreset(saveName)
    setSaveName('')
  }

  return (
    <div className="mt-4 flex flex-col gap-4 border-t border-workstation-border px-4 pt-4">
      {/* Introductory note */}
      <p className="text-[11px] leading-relaxed text-workstation-muted">
        Select a preset or adjust individual parameters. Manual changes clear the active preset.
      </p>

      {/* PRESETS section */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] tracking-[0.15em] text-workstation-muted">PRESETS</span>
        <div className="grid grid-cols-2 gap-1">
          {controls.allPresets.map((preset) => {
            const isActive = preset.id === controls.activePresetId
            const isCustom = !preset.isBuiltIn
            return (
              <button
                key={preset.id}
                onClick={() => controls.selectPreset(preset.id)}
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
                      controls.deleteCustomPreset(preset.id)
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
          {controls.isSavingPreset ? (
            <div className="flex gap-1 w-full">
              <input
                type="text"
                placeholder="Preset name"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave()
                  if (e.key === 'Escape') controls.setIsSavingPreset(false)
                }}
                className="flex-1 bg-workstation-bg border border-workstation-border rounded-sm px-2 py-1 text-[11px] text-workstation-text focus:outline-none focus:border-workstation-accent"
                autoFocus
              />
              <button
                onClick={handleSave}
                className="px-2 py-1 text-[11px] border border-workstation-accent text-workstation-accent rounded-sm hover:bg-workstation-accent/10"
              >
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => controls.setIsSavingPreset(true)}
              className="text-[10px] text-workstation-muted hover:text-workstation-text"
            >
              Save as preset…
            </button>
          )}
        </div>
      </div>

      {/* INTENSITY section */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] tracking-[0.15em] text-workstation-muted">INTENSITY</span>
          <span className="text-xs text-workstation-accent">{controls.intensity}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={controls.intensity}
          onChange={(e) => controls.setIntensity(Number(e.target.value))}
          className="accent-workstation-accent"
        />
      </div>

      {/* PARAMETERS section */}
      <div className="flex flex-col gap-3">
        <span className="text-[11px] tracking-[0.15em] text-workstation-muted">PARAMETERS</span>
        {PARAM_CONTROLS.map(({ key, label, min, max, step }) => (
          <div key={key} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] tracking-widest text-workstation-muted">{label}</span>
              <span className="text-xs text-workstation-accent">{controls.params[key].toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={controls.params[key]}
              onChange={(e) => controls.setParam(key, Number(e.target.value))}
              className="accent-workstation-accent"
            />
          </div>
        ))}
      </div>

      {/* RESET button */}
      <button
        onClick={controls.reset}
        className="text-[11px] text-workstation-muted hover:text-workstation-text text-left"
      >
        Reset to neutral
      </button>
    </div>
  )
}
