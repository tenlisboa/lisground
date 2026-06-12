import { useFunctionStore } from '../stores/functionStore';
import { useDebouncedState } from '../../../shared/hooks/useDebouncedState';


interface DualRangeSliderProps {
  label: string;
  value: [number, number];
  onChange: (range: [number, number]) => void;
  min: number;
  max: number;
  step?: number;
}

function DualRangeSlider({ label, value, onChange, min, max, step = 0.5 }: DualRangeSliderProps) {
  const [localValue, setLocalValue] = useDebouncedState<[number, number]>(value, onChange, 300);
  const [minVal, maxVal] = localValue;

  const range = max - min;
  const minPercent = ((minVal - min) / range) * 100;
  const maxPercent = ((maxVal - min) / range) * 100;

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const clickValue = min + (clickPercent / 100) * range;
    const clampedValue = Math.round(clickValue / step) * step;
    
    // Click closer to min or max?
    if (Math.abs(clampedValue - minVal) < Math.abs(clampedValue - maxVal)) {
      const newMin = Math.min(clampedValue, maxVal - step);
      setLocalValue([newMin, maxVal]);
    } else {
      const newMax = Math.max(clampedValue, minVal + step);
      setLocalValue([minVal, newMax]);
    }
  };

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMin = Math.min(Number(e.target.value), maxVal - step);
    setLocalValue([newMin, maxVal]);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMax = Math.max(Number(e.target.value), minVal + step);
    setLocalValue([minVal, newMax]);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">
          {label}
        </span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={minVal}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (!isNaN(val)) setLocalValue([val, maxVal]);
            }}
            className="w-16 rounded border border-border bg-bg px-2 py-1 text-right font-mono text-xs text-text focus:border-accent focus:outline-none"
            step={step}
          />
          <span className="text-text-muted">-</span>
          <input
            type="number"
            value={maxVal}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (!isNaN(val)) setLocalValue([minVal, val]);
            }}
            className="w-16 rounded border border-border bg-bg px-2 py-1 text-right font-mono text-xs text-text focus:border-accent focus:outline-none"
            step={step}
          />
        </div>
      </div>
      
      {/* Custom dual slider */}
      <div className="relative h-6 select-none">
        {/* Track */}
        <div 
          className="absolute top-2 h-2 w-full rounded-full bg-surface cursor-pointer"
          onClick={handleTrackClick}
        />
        
        {/* Active range */}
        <div
          className="absolute top-2 h-2 rounded-full bg-accent cursor-pointer"
          style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
          onClick={handleTrackClick}
        />
        
        {/* Min thumb */}
        <div
          className="absolute top-1 h-4 w-4 cursor-grab rounded-full bg-accent shadow-lg hover:scale-110 active:cursor-grabbing active:scale-95"
          style={{ left: `${minPercent}%`, transform: 'translateX(-50%)' }}
        >
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={minVal}
            onChange={handleMinChange}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
            style={{ width: '200%', transform: 'translateX(-25%)' }}
          />
        </div>
        
        {/* Max thumb */}
        <div
          className="absolute top-1 h-4 w-4 cursor-grab rounded-full bg-accent shadow-lg hover:scale-110 active:cursor-grabbing active:scale-95"
          style={{ left: `${maxPercent}%`, transform: 'translateX(-50%)' }}
        >
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={maxVal}
            onChange={handleMaxChange}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
            style={{ width: '200%', transform: 'translateX(-25%)' }}
          />
        </div>
      </div>
    </div>
  );
}

export function RangeControls() {
  const { config, setXRange, setYRange, setResolution } = useFunctionStore();
  const { dimension, xRange, yRange, resolution } = config;

  const [localResolution, setLocalResolution] = useDebouncedState<number>(resolution, setResolution, 300);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <DualRangeSlider
        label="X Range"
        value={xRange}
        onChange={setXRange}
        min={-20}
        max={20}
        step={0.5}
      />
      {dimension === '3D' && (
        <DualRangeSlider
          label="Y Range"
          value={yRange}
          onChange={setYRange}
          min={-20}
          max={20}
          step={0.5}
        />
      )}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">
            Resolution
          </span>
          <span className="font-mono text-xs font-semibold text-accent">{localResolution}</span>
        </div>
        <input
          type="range"
          min={10}
          max={1000}
          step={10}
          value={localResolution}
          onChange={(e) => setLocalResolution(Number(e.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface accent-accent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent"
        />
        <div className="flex justify-between text-xs text-text-muted">
          <span>Fast (10)</span>
          <span>Detailed (1000)</span>
        </div>
      </div>
    </div>
  );
}
