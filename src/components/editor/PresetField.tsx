import StylePreview from "./StylePreview";

type PresetOption<T extends string> = {
  value: T;
  label: string;
};

type PresetFieldProps<T extends string> = {
  label: string;
  value: T;
  options: readonly PresetOption<T>[];
  onChange: (value: T) => void;
};

export default function PresetField<T extends string>({ label, value, options, onChange }: PresetFieldProps<T>) {
  return (
    <fieldset className="preset-field">
      <legend>{label}</legend>
      <div className="preset-options">
        {options.map((option) => (
          <button
            className={option.value === value ? "preset-option is-active" : "preset-option"}
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            <StylePreview value={option.value} />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
