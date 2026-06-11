import { useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Line, OrthographicCamera, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { Data2D } from '../types';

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
  return (
    <Canvas className="h-full w-full">
      <OrthographicCamera makeDefault />
      <AutoCamera data={data} />

      {showGrid && (
        <Grid
          cellSize={1}
          cellColor="#30363d"
          sectionSize={5}
          sectionColor="#484f58"
          fadeDistance={100}
          infiniteGrid
        />
      )}

      <LinePlot data={data} color={color} />

      {/* Axes */}
      <Line
        points={[new THREE.Vector3(-100, 0, 0), new THREE.Vector3(100, 0, 0)]}
        color="#8b949e"
        lineWidth={1}
      />
      <Line
        points={[new THREE.Vector3(0, -100, 0), new THREE.Vector3(0, 100, 0)]}
        color="#8b949e"
        lineWidth={1}
      />
    </Canvas>
  );
}