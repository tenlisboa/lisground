import { useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { Data3D } from '../types';
import { useFunctionStore } from '../stores/functionStore';
import { DownloadIcon } from '../../../shared/icons';

/** Compute min/max efficiently without spreading large arrays. */
function computeBounds(values: (number | null)[][]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    for (let j = 0; j < values[i].length; j++) {
      const v = values[i][j];
      if (v !== null && v !== undefined && isFinite(v)) {
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
  }
  if (!isFinite(min)) min = -10;
  if (!isFinite(max)) max = 10;
  return { min, max };
}

interface SurfacePlotProps {
  data: Data3D;
  color: string;
}

function SurfacePlot({ data, color }: SurfacePlotProps) {
  const geometry = useMemo(() => {
    const { x, y, z } = data;
    const rows = x.length;
    const cols = x[0].length;

    const positions: number[] = [];
    const indices: number[] = [];

    // Track which vertices are valid (non-null coordinates)
    const validVertex = new Uint8Array(rows * cols);

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const xv = x[i]?.[j];
        const yv = y[i]?.[j];
        const zv = z[i]?.[j];

        // Skip vertices with null/undefined/NaN values
        if (xv != null && yv != null && zv != null &&
            isFinite(xv) && isFinite(yv) && isFinite(zv)) {
          validVertex[i * cols + j] = 1;
          positions.push(xv, zv, yv); // Y is up in Three.js
        } else {
          validVertex[i * cols + j] = 0;
          positions.push(0, 0, 0); // placeholder, won't be rendered
        }
      }
    }

    // Only create triangles where all three vertices are valid
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < cols - 1; j++) {
        const a = i * cols + j;
        const b = i * cols + j + 1;
        const c = (i + 1) * cols + j;
        const d = (i + 1) * cols + j + 1;

        // Triangle 1: a, b, d
        if (validVertex[a] && validVertex[b] && validVertex[d]) {
          indices.push(a, b, d);
        }
        // Triangle 2: a, d, c
        if (validVertex[a] && validVertex[d] && validVertex[c]) {
          indices.push(a, d, c);
        }
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    return geom;
  }, [data]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={color}
        metalness={0.2}
        roughness={0.6}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

interface AutoCameraProps {
  data: Data3D;
}

function AutoCamera({ data }: AutoCameraProps) {
  const { camera } = useThree();

  useMemo(() => {
    const xBounds = computeBounds(data.x);
    const yBounds = computeBounds(data.y);
    const zBounds = computeBounds(data.z);

    const centerX = (xBounds.min + xBounds.max) / 2;
    const centerY = (yBounds.min + yBounds.max) / 2;
    const centerZ = (zBounds.min + zBounds.max) / 2;

    const maxRange = Math.max(
      xBounds.max - xBounds.min,
      yBounds.max - yBounds.min,
      zBounds.max - zBounds.min,
      1 // Minimum range to prevent degenerate camera
    );
    const distance = maxRange * 1.5;

    camera.position.set(centerX + distance, centerZ + distance, centerY + distance);
    camera.lookAt(centerX, centerZ, centerY);
  }, [data, camera]);

  return null;
}

interface Viewport3DProps {
  data: Data3D;
  color: string;
  showGrid: boolean;
}

export function Viewport3D({ data, color, showGrid }: Viewport3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = useFunctionStore((state) => state.theme);

  const handleScreenshot = () => {
    if (containerRef.current) {
      const canvas = containerRef.current.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `lisground-3d-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    }
  };

  // Theme-aware colors
  const gridCellColor = theme === 'dark' ? '#30363d' : '#d0d7de';
  const gridSectionColor = theme === 'dark' ? '#484f58' : '#8b949e';
  const canvasBg = theme === 'dark' ? '#161b22' : '#ffffff';

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {/* Floating Header */}
      <div className="absolute top-3 left-3 z-10 rounded-md bg-surface/80 backdrop-blur-sm border border-border px-2.5 py-1 text-xs font-semibold text-text select-none">
        Visualização 3D
      </div>

      {/* Floating Controls */}
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <button
          onClick={handleScreenshot}
          className="rounded-md border border-border bg-surface/80 hover:bg-surface-hover backdrop-blur-sm p-1.5 text-text-secondary hover:text-text transition-colors shadow-sm focus:outline-none"
          title="Capturar Gráfico 3D"
        >
          <DownloadIcon size={16} />
        </button>
      </div>

      <Canvas className="h-full w-full" gl={{ preserveDrawingBuffer: true }}>
        <color attach="background" args={[canvasBg]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={0.8} />
        <AutoCamera data={data} />

        {showGrid && (
          <Grid
            position={[0, -0.1, 0]}
            args={[50, 50]}
            cellSize={1}
            cellColor={gridCellColor}
            sectionSize={5}
            sectionColor={gridSectionColor}
            fadeDistance={50}
          />
        )}

        <SurfacePlot data={data} color={color} />

        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
      </Canvas>
    </div>
  );
}