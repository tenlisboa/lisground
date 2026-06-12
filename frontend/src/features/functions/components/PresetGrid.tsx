import { PRESETS } from '../constants';
import { useFunctionStore } from '../stores/functionStore';
import { Preset } from '../types';

export function PresetGrid() {
  const { loadPreset, config, history, clearHistory, setExpression } = useFunctionStore();
  const { dimension } = config;

  const filteredPresets = PRESETS.filter((p) => p.dimension === dimension);

  // Group presets by category
  const grouped = filteredPresets.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {} as Record<Preset['category'], Preset[]>);

  const categoryLabels: Record<Preset['category'], string> = {
    activation: 'Funções de Ativação',
    loss: 'Funções de Perda (Loss)',
    optimization: 'Landscapes de Otimização',
  };

  const categoryColors: Record<Preset['category'], string> = {
    activation: 'border-accent/20 text-accent bg-accent/5',
    loss: 'border-indigo-500/20 text-indigo-400 bg-indigo-500/5',
    optimization: 'border-amber-500/20 text-amber-400 bg-amber-500/5',
  };

  const categories = Object.keys(categoryLabels) as Preset['category'][];

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <span className="text-xs font-medium uppercase tracking-wider text-text-secondary block">
          Estudos Disponíveis
        </span>
        <div className="grid gap-3 md:grid-cols-3">
          {categories.map((cat) => {
            const items = grouped[cat] || [];
            if (items.length === 0) return null;

            return (
              <div
                key={cat}
                className="flex flex-col gap-2 rounded-lg border border-border bg-bg/30 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-full px-2 py-0.5 text-2xs font-bold uppercase tracking-wide border ${categoryColors[cat]}`}>
                    {categoryLabels[cat]}
                  </span>
                  <span className="text-2xs text-text-muted">{items.length} itens</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {items.map((preset) => {
                    const isActive = preset.expression === config.expression;
                    return (
                      <button
                        key={preset.label}
                        onClick={() => loadPreset(preset.expression, preset.dimension, preset.xRange, preset.yRange)}
                        title={`${preset.expression}\n\n${preset.description || ''}`}
                        className={`rounded-md bg-surface hover:bg-surface-hover border px-2.5 py-1 text-xs transition-all font-medium active:scale-95 text-left ${
                          isActive
                            ? 'border-accent text-accent font-semibold'
                            : 'border-border text-text-secondary hover:border-accent hover:text-accent'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expression History Section */}
      {history && history.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-bg/30 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Histórico Recente
            </span>
            <button
              onClick={clearHistory}
              className="text-xs text-danger hover:underline focus:outline-none"
            >
              Limpar Histórico
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {history.map((expr) => {
              const isActive = expr === config.expression;
              return (
                <button
                  key={expr}
                  onClick={() => setExpression(expr)}
                  title={expr}
                  className={`rounded-md bg-surface hover:bg-surface-hover border px-2.5 py-1 text-xs transition-all font-medium active:scale-95 text-left truncate max-w-[220px] ${
                    isActive
                      ? 'border-accent text-accent font-semibold'
                      : 'border-border text-text-secondary hover:border-accent hover:text-accent'
                  }`}
                >
                  {expr}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

