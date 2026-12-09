import { useId } from 'react'

const LIGHTING_OPTIONS = [
  ['chapter', 'Follow chapters'],
  ['warm', 'Warm'],
  ['cool', 'Cool'],
] as const

export type Lighting = typeof LIGHTING_OPTIONS[number][0]

export type DeskControlsProps = {
  lighting: Lighting
  onLighting: (lighting: Lighting) => void
  paused: boolean
  systemReduced: boolean
  onPaused: (paused: boolean) => void
  customCursor: boolean
  onCustomCursor: (enabled: boolean) => void
}

export default function DeskControls({
  lighting, onLighting, paused, systemReduced, onPaused, customCursor, onCustomCursor,
}: DeskControlsProps) {
  const id = useId()

  return (
    <div className="desk-controls">
      <fieldset className="desk-lighting">
        <legend>Desk lighting</legend>
        <div className="desk-light-options">
          {LIGHTING_OPTIONS.map(([value, label]) => (
            <label key={value} data-lighting={value}>
              <input type="radio" name={id + '-lighting'} value={value} checked={lighting === value}
                onChange={() => onLighting(value)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="desk-preferences">
        <label>
          <input type="checkbox" checked={paused || systemReduced} disabled={systemReduced}
            aria-describedby={systemReduced ? id + '-motion' : undefined}
            onChange={(event) => onPaused(event.currentTarget.checked)} />
          Pause motion
        </label>
        <label className="desk-cursor-setting">
          <input type="checkbox" checked={customCursor} onChange={(event) => onCustomCursor(event.currentTarget.checked)} />
          Custom cursor
        </label>
        {systemReduced && <p id={id + '-motion'}>Motion is paused by your device preference.</p>}
      </div>
    </div>
  )
}
