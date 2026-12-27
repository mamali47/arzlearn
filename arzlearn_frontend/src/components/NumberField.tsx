interface Props {
  label: string
  value: string
  onChange: (value: string) => void
}

export default function NumberField({ label, value, onChange }: Props) {
  return (
    <label className="market-field">
      {label}
      <input className="market-select" type="number" min="0" step="any" dir="ltr" value={value}
        onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}
