import { useState, useEffect } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { Input } from '../../../shared/components/ui/Input';
import { useFunctionStore } from '../stores/functionStore';

export function ExpressionInput() {
  const { config, setExpression, addToHistory, autoUpdate, toggleAutoUpdate } = useFunctionStore();
  const [localValue, setLocalValue] = useState(config.expression);

  // Debounce the store update when typing
  const debouncedSetExpression = useDebouncedCallback((val: string) => {
    if (val !== config.expression) {
      setExpression(val);
      if (val.trim()) {
        addToHistory(val);
      }
    }
  }, 500);

  // Update input value when config.expression changes (e.g., from presets)
  // and cancel any pending user typing debounce
  useEffect(() => {
    setLocalValue(config.expression);
    debouncedSetExpression.cancel();
  }, [config.expression, debouncedSetExpression]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalValue(val);
    if (autoUpdate) {
      debouncedSetExpression(val);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Cancel any pending debounced updates and apply immediately
    debouncedSetExpression.cancel();
    if (localValue.trim()) {
      setExpression(localValue);
      addToHistory(localValue);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1">
      <div className="relative">
        <div className="mb-2 flex items-center justify-between">
          <label className="text-xs font-medium uppercase tracking-wider text-text-secondary">
            Expressão Matemática
          </label>
          <label className="flex items-center gap-1.5 text-xs text-text-muted cursor-pointer hover:text-text select-none">
            <input
              type="checkbox"
              checked={autoUpdate}
              onChange={toggleAutoUpdate}
              className="rounded border-border bg-surface text-accent focus:ring-accent focus:ring-offset-bg h-3.5 w-3.5 cursor-pointer"
            />
            Atualizar Ao Digitar
          </label>
        </div>
        <div className="flex gap-2">
          <Input
            type="text"
            value={localValue}
            onChange={handleChange}
            placeholder="sigmoid(x) ou relu(x + y)"
            className="flex-1 font-mono text-base"
          />
          <button
            type="submit"
            className="rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-bg transition-colors hover:bg-accent-hover active:scale-95"
          >
            Render
          </button>
        </div>
        <p className="mt-2 text-xs text-text-muted">
          Use x para 2D, x e y para 3D. Suporta operadores padrão, constantes (E, pi), funções básicas (sin, cos, exp, log) e funções de ML (sigmoid, relu, leaky_relu, gelu, mish, softplus, huber, etc.).
        </p>
      </div>
    </form>
  );
}

