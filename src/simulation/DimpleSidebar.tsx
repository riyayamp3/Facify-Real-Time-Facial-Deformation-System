import { useEffect, useState } from 'react'
import type { ProcedureControls } from './useProcedureControls'
import { DIMPLE_PRESETS, type DimpleShape } from './dimplePresets'
import { deleteSavedDimplePreset, loadSavedDimplePresets, saveDimplePreset, type SavedDimplePreset } from './dimplePresetsStore'

interface DimpleSidebarProps {
  controls: ProcedureControls
}

export function DimpleSidebar({ controls }: DimpleSidebarProps) {
  const { dimpleCustomization } = controls
  const { configuration, activePresetId, selectPreset, updateConfiguration, updateSide, reset, applySaved } = dimpleCustomization
  const [saved, setSaved] = useState<SavedDimplePreset[]>(() => loadSavedDimplePresets())
  const [saveName, setSaveName] = useState('')

  useEffect(() => {
    setSaved(loadSavedDimplePresets())
  }, [])

  const save = () => {
    if (!saveName.trim()) return
    setSaved(saveDimplePreset(saveName, configuration))
    setSaveName('')
  }

  const remove = (id: string) => setSaved(deleteSavedDimplePreset(id))

  return (
    <div className="mt-4 flex flex-col gap-4 border-t border-workstation-border px-4 pt-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium tracking-[0.15em] text-workstation-text">
          {activePresetId === 'custom' ? 'CUSTOM' : 'DIMPLE PRESET'}
        </span>
        <button onClick={reset} className="text-[10px] text-workstation-muted hover:text-workstation-text">Reset</button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {DIMPLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => selectPreset(preset.id)}
            title={preset.description}
            className={
              'rounded-sm border px-2 py-2 text-left text-[10px] leading-snug transition-colors ' +
              (activePresetId === preset.id
                ? 'border-workstation-accent bg-workstation-accent/10 text-workstation-accent'
                : 'border-workstation-border text-workstation-muted hover:border-workstation-accent/60')
            }
          >
            {preset.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-[11px] text-workstation-muted">
          <span>Intensity</span><span className="text-workstation-accent">{configuration.intensity}%</span>
        </div>
        <input type="range" min={0} max={100} value={configuration.intensity}
          onChange={(e) => updateConfiguration((c) => ({ ...c, intensity: Number(e.target.value) }))}
          className="accent-workstation-accent" />
      </div>

      <label className="flex items-center justify-between text-[11px] text-workstation-muted">
        Symmetry
        <input type="checkbox" checked={configuration.symmetry}
          onChange={(e) => updateConfiguration((c) => ({ ...c, symmetry: e.target.checked }))}
          className="accent-workstation-accent" />
      </label>

      {(['left', 'right'] as const).map((side) => {
        const value = configuration[side]
        return (
          <div key={side} className="flex flex-col gap-2 border-t border-workstation-border/60 pt-3">
            <label className="flex items-center justify-between text-[11px] font-medium tracking-[0.12em] text-workstation-text">
              {side.toUpperCase()} DIMPLE
              <input type="checkbox" checked={value.enabled}
                onChange={(e) => updateSide(side, (c) => ({ ...c, enabled: e.target.checked }))}
                className="accent-workstation-accent" />
            </label>
            {[
              ['Size', 'size', 10, 100],
              ['Depth', 'depth', 0, 100],
              ['Position X', 'positionX', -40, 40],
              ['Position Y', 'positionY', -40, 40],
              ['Darkness', 'darkness', 0, 100],
            ].map(([label, key, min, max]) => (
              <div key={key as string} className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] text-workstation-muted">
                  <span>{label as string}</span><span className="text-workstation-text">{value[key as keyof typeof value] as number}</span>
                </div>
                <input type="range" min={min as number} max={max as number} value={value[key as keyof typeof value] as number}
                  disabled={!value.enabled}
                  onChange={(e) => updateSide(side, (c) => ({ ...c, [key]: Number(e.target.value) }))}
                  className="accent-workstation-accent disabled:opacity-30" />
              </div>
            ))}
          </div>
        )
      })}

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-[11px] text-workstation-muted"><span>Shape</span><span>{configuration.shape}</span></div>
        <div className="grid grid-cols-3 gap-1">
          {(['round', 'oval', 'soft'] as DimpleShape[]).map((shape) => (
            <button key={shape} onClick={() => updateConfiguration((c) => ({ ...c, shape }))}
              className={'border px-1 py-1 text-[9px] capitalize ' + (configuration.shape === shape ? 'border-workstation-accent text-workstation-accent' : 'border-workstation-border text-workstation-muted')}>
              {shape}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-1 text-[10px] text-workstation-muted">
        Definition
        <input type="range" min={0} max={100} value={configuration.definition}
          onChange={(e) => updateConfiguration((c) => ({ ...c, definition: Number(e.target.value) }))}
          className="accent-workstation-accent" />
      </label>

      <div className="flex flex-col gap-2 border-t border-workstation-border/60 pt-3">
        <span className="text-[11px] text-workstation-muted">Saved presets</span>
        <div className="flex gap-1">
          <input value={saveName} onChange={(e) => setSaveName(e.target.value)} placeholder="Preset name"
            className="min-w-0 flex-1 border border-workstation-border bg-workstation-bg px-2 py-1 text-[10px]" />
          <button onClick={save} disabled={!saveName.trim()} className="border border-workstation-border px-2 text-[10px] text-workstation-accent disabled:opacity-30">Save</button>
        </div>
        {saved.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2">
            <button onClick={() => applySaved(item.configuration)} className="min-w-0 flex-1 truncate text-left text-[10px] text-workstation-muted hover:text-workstation-text">{item.name}</button>
            <button onClick={() => remove(item.id)} className="text-[10px] text-workstation-muted hover:text-red-400">Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}
