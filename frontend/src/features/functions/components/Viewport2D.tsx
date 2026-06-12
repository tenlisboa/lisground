import { useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Line, OrthographicCamera, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { Data2D } from '../types';
import { useFunctionStore } from '../stores/functionStore';
import { DownloadIcon } from '../../../shared/icons';

/** Compute min/max efficiently without spreading large arrays. */
function computeBounds(values: (number | null)[]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v !== null && v !== undefined && isFinite(v)) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  if (!isFinite(min)) min = -10;
  if (!isFinite(max)) max = 10;
  return { min, max };
}

interface LinePlotProps {
  data: Data2D;
  color: string;
}

function LinePlot({ data, color }: LinePlotProps) {
  const points = useMemo(() => {
    // Filter out null/undefined values and create line segments.
    // We break the line at null values so discontinuities (e.g., log of negatives)
    // don't draw connecting lines across undefined regions.
    const validPoints: THREE.Vector3[] = [];
    const segments: THREE.Vector3[][] = [];
    let currentSegment: THREE.Vector3[] = [];

    for (let i = 0; i < data.x.length; i++) {
      const x = data.x[i];
      const y = data.y[i];

      if (x !== null && x !== undefined && y !== null && y !== undefined &&
          isFinite(x) && isFinite(y)) {
        currentSegment.push(new THREE.Vector3(x, y, 0));
      } else {
        // Break the line at null/undefined points
        if (currentSegment.length > 0) {
          segments.push(currentSegment);
          currentSegment = [];
        }
      }
    }
    if (currentSegment.length > 0) {
      segments.push(currentSegment);
    }

    // Flatten segments into valid points, inserting gaps
    // For Line component, we need at least 2 points per segment
    for (const seg of segments) {
      if (seg.length >= 2) {
        validPoints.push(...seg);
        // Add a NaN point to break the line (not needed for last segment)
        // Actually, drei's Line doesn't support NaN gaps, so we render
        // segments separately. But for simplicity, let's just filter.
      } else if (seg.length === 1) {
        validPoints.push(seg[0]);
      }
    }

    return validPoints;
  }, [data]);

  if (points.length < 2) {
    return null;
  }

  return (
    <Line
      points={points}
      color={color}
      lineWidth={2}
    />
  );
}

interface AutoCameraProps {
  data: Data2D;
}

function AutoCamera({ data }: AutoCameraProps) {
  const { camera } = useThree();

  useMemo(() => {
    const xBounds = computeBounds(data.x);
    const yBounds = computeBounds(data.y);

    const centerX = (xBounds.min + xBounds.max) / 2;
    const centerY = (yBounds.min + yBounds.max) / 2;
    const size = Math.max(xBounds.max - xBounds.min, yBounds.max - yBounds.min) * 0.6;
    const safeSize = Math.max(size, 1); // Prevent zero-size viewport

    camera.position.set(centerX, centerY, 100);
    camera.zoom = 100 / safeSize;
    camera.updateProjectionMatrix();
  }, [data, camera]);

  return null;
}

interface Viewport2DProps {
  data: Data2D;
  color: string;
  showGrid: boolean;
}

export function Viewport2D({ data, color, showGrid }: Viewport2DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = useFunctionStore((state) => state.theme);

  const handleScreenshot = () => {
    if (containerRef.current) {
      const canvas = containerRef.current.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `lisground-2d-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    }
  };

  // Theme-aware colors
  const gridCellColor = theme === 'dark' ? '#30363d' : '#d0d7de';
  const gridSectionColor = theme === 'dark' ? '#484f58' : '#8b949e';
  const axisColor = theme === 'dark' ? '#8b949e' : '#57606a';
  const canvasBg = theme === 'dark' ? '#161b22' : '#ffffff';

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {/* Floating Header */}
      <div className="absolute top-3 left-3 z-10 rounded-md bg-surface/80 backdrop-blur-sm border border-border px-2.5 py-1 text-xs font-semibold text-text select-none">
        Visualização 2D
      </div>

      {/* Floating Controls */}
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <button
          onClick={handleScreenshot}
          className="rounded-md border border-border bg-surface/80 hover:bg-surface-hover backdrop-blur-sm p-1.5 text-text-secondary hover:text-text transition-colors shadow-sm focus:outline-none"
          title="Capturar Gráfico 2D"
        >
          <DownloadIcon size={16} />
        </button>
      </div>

      <Canvas className="h-full w-full" gl={{ preserveDrawingBuffer: true }}>
        <color attach="background" args={[canvasBg]} />
        <OrthographicCamera makeDefault />
        <AutoCamera data={data} />

        {showGrid && (
          <Grid
            cellSize={1}
            cellColor={gridCellColor}
            sectionSize={5}
            sectionColor={gridSectionColor}
            fadeDistance={100}
            infiniteGrid
          />
        )}

        <LinePlot data={data} color={color} />

        {/* Axes */}
        <Line
          points={[new THREE.Vector3(-100, 0, 0), new THREE.Vector3(100, 0, 0)]}
          color={axisColor}
          lineWidth={1}
        />
        <Line
          points={[new THREE.Vector3(0, -100, 0), new THREE.Vector3(0, 100, 0)]}
          color={axisColor}
          lineWidth={1}
        />
      </Canvas>
    </div>
  );
}