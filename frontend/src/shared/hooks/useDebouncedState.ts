import { useState, useEffect } from 'react';
import { useDebouncedCallback } from 'use-debounce';

/**
 * A hook that maintains a local state for immediate responsiveness (e.g. slider movement, typing)
 * but updates an external state / runs a callback only after a debounce delay.
 * 
 * @param externalValue The value synced from parent component / global store.
 * @param onChange Callback to invoke with the debounced value.
 * @param delay Time in milliseconds to delay the callback (default: 300ms).
 */
export function useDebouncedState<T>(
  externalValue: T,
  onChange: (value: T) => void,
  delay: number = 300
) {
  const [localValue, setLocalValue] = useState<T>(externalValue);

  // Debounced callback that updates the parent/store state
  const debouncedOnChange = useDebouncedCallback((val: T) => {
    onChange(val);
  }, delay);

  // If the external value changes (e.g. presets, external reset, history clicks),
  // sync local value and cancel any pending debounced triggers.
  useEffect(() => {
    setLocalValue(externalValue);
    debouncedOnChange.cancel();
  }, [externalValue, debouncedOnChange]);

  const updateValue = (newValue: T) => {
    setLocalValue(newValue);
    debouncedOnChange(newValue);
  };

  return [localValue, updateValue, debouncedOnChange.cancel] as const;
}
