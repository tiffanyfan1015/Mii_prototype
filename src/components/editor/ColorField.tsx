type ColorFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export default function ColorField({ id, label, value, onChange }: ColorFieldProps) {
  return (
    <label className="color-field" htmlFor={id}>
      <span>{label}</span>
      <span className="color-value">
        <input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value)} />
        <output htmlFor={id}>{value.toUpperCase()}</output>
      </span>
    </label>
  );
}
