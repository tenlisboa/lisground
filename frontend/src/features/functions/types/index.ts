export type Dimension = '2D' | '3D';

export interface Range2D {
  xMin: number;
  xMax: number;
}

export interface Range3D extends Range2D {
  yMin: number;
  yMax: number;
}

export interface EvaluateRequest {
  expression: string;
  dimension: Dimension;
  x_range: [number, number];
  y_range?: [number, number]; // Optional: only required for 3D
  resolution: number;
}

// Data structures for visualization components
// Null values represent points where the function is undefined (e.g., log of negative)
export interface Data2D {
  x: (number | null)[];
  y: (number | null)[];
}

export interface Data3D {
  x: (number | null)[][];
  y: (number | null)[][];
  z: (number | null)[][];
}

// Backend response structure
export interface EvaluateResponse2D {
  x: (number | null)[];
  y: (number | null)[];
  z: null;
  dimension: '2D';
  expression: string;
}

export interface EvaluateResponse3D {
  x: (number | null)[][];
  y: (number | null)[][];
  z: (number | null)[][];
  dimension: '3D';
  expression: string;
}

export type EvaluateResponse = EvaluateResponse2D | EvaluateResponse3D;

export interface FunctionConfig {
  id: string;
  expression: string;
  dimension: Dimension;
  color: string;
  xRange: [number, number];
  yRange: [number, number];
  resolution: number;
}

export interface Preset {
  label: string;
  expression: string;
  dimension: Dimension;
  category: 'activation' | 'loss' | 'optimization';
  xRange?: [number, number];
  yRange?: [number, number];
  description?: string;
}