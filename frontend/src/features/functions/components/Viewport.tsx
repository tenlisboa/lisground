import { useMemo } from 'react';
import { Viewport2D } from './Viewport2D';
import { Viewport3D } from './Viewport3D';
import { useFunctionStore } from '../stores/functionStore';
import { useEvaluate } from '../api/useEvaluate';
import { EvaluateRequest, Data2D, Data3D } from '../types';
import { Card } from '../../../shared/components/ui/Card';

export function Viewport() {
  const { config, showGrid, splitMode } = useFunctionStore();
  const { expression, dimension, xRange, yRange, resolution, color } = config;

  // Build request for 2D: only if splitMode is true OR active dimension is 2D
  const request2D = useMemo((): EvaluateRequest | null => {
    if (!expression.trim()) return null;
    if (!splitMode && dimension !== '2D') return null;
    return {
      expression,
      dimension: '2D',
      x_range: xRange,
      resolution,
    };
  }, [expression, dimension, xRange, resolution, splitMode]);

  // Build request for 3D: only if splitMode is true OR active dimension is 3D
  const request3D = useMemo((): EvaluateRequest | null => {
    if (!expression.trim()) return null;
    if (!splitMode && dimension !== '3D') return null;
    return {
      expression,
      dimension: '3D',
      x_range: xRange,
      y_range: yRange,
      resolution,
    };
  }, [expression, dimension, xRange, yRange, resolution, splitMode]);

  const query2D = useEvaluate(request2D);
  const query3D = useEvaluate(request3D);

  const isExpressionEmpty = !expression.trim();

  if (isExpressionEmpty) {
    return (
      <Card className="flex h-full flex-1 items-center justify-center">
        <div className="text-text-secondary">Digite uma expressão matemática para renderizar</div>
      </Card>
    );
  }

  // Helper to format/parse coordinate data
  const get2DData = (data: any): Data2D | null => {
    if (!data || !data.x) return null;
    return {
      x: data.x as (number | null)[],
      y: data.y as (number | null)[],
    };
  };

  const get3DData = (data: any): Data3D | null => {
    if (!data || !data.x) return null;
    return {
      x: data.x as (number | null)[][],
      y: data.y as (number | null)[][],
      z: data.z as (number | null)[][],
    };
  };

  // 1. RENDER SPLIT MODE (Side by Side)
  if (splitMode) {
    const data2D = get2DData(query2D.data);
    const data3D = get3DData(query3D.data);

    const is2DErrorY = query2D.error && query2D.error.message.includes("y");

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 h-full w-full min-h-[450px]">
        {/* Left: 2D Viewport */}
        <Card className="relative overflow-hidden flex-1 h-full flex flex-col justify-center min-h-[350px]">
          {query2D.isLoading ? (
            <div className="text-center text-text-secondary">Avaliando 2D...</div>
          ) : is2DErrorY ? (
            <div className="p-6 text-center">
              <div className="mb-2 text-warning font-semibold">Gráfico 2D Indisponível</div>
              <div className="text-sm text-text-muted">A variável 'y' é suportada apenas em visualizações 3D.</div>
            </div>
          ) : query2D.error ? (
            <div className="p-6 text-center">
              <div className="mb-1 text-danger font-semibold">Erro no Gráfico 2D</div>
              <div className="text-xs text-text-muted">{query2D.error.message}</div>
            </div>
          ) : data2D ? (
            <Viewport2D data={data2D} color={color} showGrid={showGrid} />
          ) : (
            <div className="text-center text-text-secondary">Sem dados 2D</div>
          )}
        </Card>

        {/* Right: 3D Viewport */}
        <Card className="relative overflow-hidden flex-1 h-full flex flex-col justify-center min-h-[350px]">
          {query3D.isLoading ? (
            <div className="text-center text-text-secondary">Avaliando 3D...</div>
          ) : query3D.error ? (
            <div className="p-6 text-center">
              <div className="mb-1 text-danger font-semibold">Erro no Gráfico 3D</div>
              <div className="text-xs text-text-muted">{query3D.error.message}</div>
            </div>
          ) : data3D ? (
            <Viewport3D data={data3D} color={color} showGrid={showGrid} />
          ) : (
            <div className="text-center text-text-secondary">Sem dados 3D</div>
          )}
        </Card>
      </div>
    );
  }

  // 2. RENDER SINGLE MODE (2D or 3D)
  const activeQuery = dimension === '2D' ? query2D : query3D;

  if (activeQuery.isLoading) {
    return (
      <Card className="flex h-full flex-1 items-center justify-center">
        <div className="text-text-secondary">Avaliando função...</div>
      </Card>
    );
  }

  if (activeQuery.error) {
    return (
      <Card className="flex h-full flex-1 items-center justify-center">
        <div className="text-center p-6">
          <div className="mb-2 text-danger font-semibold">Erro ao avaliar a função</div>
          <div className="text-sm text-text-muted">{activeQuery.error.message}</div>
        </div>
      </Card>
    );
  }

  const data2d = dimension === '2D' ? get2DData(query2D.data) : null;
  const data3d = dimension === '3D' ? get3DData(query3D.data) : null;

  return (
    <Card className="relative flex-1 overflow-hidden h-full flex flex-col justify-center min-h-[400px]">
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
      ) : (
        <div className="text-center text-text-secondary">Sem dados para exibir</div>
      )}
    </Card>
  );
}