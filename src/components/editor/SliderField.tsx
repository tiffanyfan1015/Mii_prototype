import type { SliderControl } from "@/lib/avatarControls";

type SliderFieldProps = SliderControl & {
  id: string;
  value: number;
  onChange: (value: number) => void;
};

export default function SliderField({ id, label, min, max, step, unit, value, onChange }: SliderFieldProps) {
  const displayValue = unit === "°" ? Math.round(value) : value.toFixed(2);

  return (
    <div className="control-field">
      <div className="control-label">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{displayValue}{unit}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
