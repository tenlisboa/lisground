import { Dimension } from '../types';
import { useFunctionStore } from '../stores/functionStore';

export function DimensionToggle() {
  const { config, setDimension, splitMode } = useFunctionStore();
  const { dimension } = config;

  if (splitMode) {
    return (
      <div className="flex items-center gap-2 select-none">
        <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">
          Dimensão
        </span>
        <div className="flex items-center rounded-lg border border-border bg-surface px-4 py-2 text-xs text-text-muted font-medium">
          2D & 3D (Modo Split Ativo)
        </div>
      </div>
    );
  }

  const options: { value: Dimension; label: string }[] = [
    { value: '2D', label: '2D' },
    { value: '3D', label: '3D' },
  ];

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">
        Dimensão
      </span>
      <div className="flex rounded-lg border border-border bg-surface p-1">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setDimension(opt.value)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
              dimension === opt.value
                ? 'bg-elevated text-text shadow-sm'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

