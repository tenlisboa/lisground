import { useMemo } from 'react';
import { Viewport2D } from './Viewport2D';
import { Viewport3D } from './Viewport3D';
import { useFunctionStore } from '../stores/functionStore';
import { useEvaluate } from '../api/useEvaluate';
import { EvaluateRequest, Data2D, Data3D } from '../types';
import { Card } from '../../../shared/components/ui/Card';

export function Viewport() {
  const { config, showGrid } = useFunctionStore();
  const { expression, dimension, xRange, yRange, resolution, color } = config;

  // Build request conditionally: y_range only sent for 3D
  const request = useMemo((): EvaluateRequest | null => {
    if (!expression.trim()) return null;
    const base: EvaluateRequest = {
      expression,
      dimension,
      x_range: xRange,
      resolution,
    };
    if (dimension === '3D') {
      base.y_range = yRange;
    }
    return base;
  }, [expression, dimension, xRange, yRange, resolution]);

  const { data, isLoading, error } = useEvaluate(request);

  if (isLoading) {
    return (
      <Card className="flex h-full flex-1 items-center justify-center">
        <div className="text-text-secondary">Evaluating...</div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="flex h-full flex-1 items-center justify-center">
        <div className="text-center">
          <div className="mb-2 text-error">Error evaluating function</div>
          <div className="text-sm text-text-muted">{error.message}</div>
        </div>
      </Card>
    );
  }

  // Check if data exists
  if (!data || !data.x) {
    return (
      <Card className="flex h-full flex-1 items-center justify-center">
        <div className="text-text-secondary">Enter an expression to render</div>
      </Card>
    );
  }

  // Narrow the union type based on dimension
  const data2d: Data2D | null = dimension === '2D'
    ? { x: data.x as (number | null)[], y: data.y as (number | null)[] }
    : null;
  const data3d: Data3D | null = dimension === '3D'
    ? { x: data.x as (number | null)[][], y: data.y as (number | null)[][], z: (data as any).z as (number | null)[][] }
    : null;

  return (
    <Card className="relative flex-1 overflow-hidden">
      {data2d ? (
        <Viewport2D
          data={data2d}
          color={color}
          showGrid={showGrid}
        />
      ) : data3d ? (
        <Viewport3D
          data={data3d}
          color={color}
          showGrid={showGrid}
        />
      ) : null}
    </Card>
  );
}