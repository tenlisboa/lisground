import { useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { Data3D } from '../types';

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
  return (
    <Canvas className="h-full w-full">
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />
      <AutoCamera data={data} />

      {showGrid && (
        <Grid
          position={[0, -0.1, 0]}
          args={[50, 50]}
          cellSize={1}
          cellColor="#30363d"
          sectionSize={5}
          sectionColor="#484f58"
          fadeDistance={50}
        />
      )}

      <SurfacePlot data={data} color={color} />

      <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
    </Canvas>
  );
}