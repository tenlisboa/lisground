# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LisGround is an interactive math function visualizer. The backend parses expressions with SymPy, evaluates them over coordinate grids with NumPy, and returns coordinate arrays. The frontend renders 2D line plots and 3D surface meshes using Three.js (react-three-fiber). The README and UI text are in Portuguese.

## Commands

```bash
# Start both backend + frontend (recommended)
./start.sh

# Backend only (from project root)
cd backend && source venv/bin/activate && uvicorn app.main:app --reload --port 8000

# Frontend only (from project root)
cd frontend && npm run dev

# Docker
docker-compose up --build

# Standalone CLI tool (Plotly, separate from web app)
python main.py "x**2" --dim 2D --limit 10

# Production build (frontend only)
cd frontend && npm run build

# Install Python deps (backend)
cd backend && pip install -r requirements.txt

# Install Node deps
cd frontend && npm install
```

No test framework is configured. No linting commands exist beyond `tsc` type-checking (run via `npm run build`).

## Architecture

### Two Separate Python Environments
- **Root `.venv`**: Serves the standalone `main.py` CLI tool (Plotly-based). Managed by `uv` with `pyproject.toml`.
- **`backend/venv`**: Serves the FastAPI web app. Managed by `pip` with `requirements.txt`.

Do not confuse the two — they have different dependency sets.

### Backend (FastAPI)
- **Entry**: `backend/app/main.py` — CORS middleware (allows localhost:5173/3000), mounts router at `/api/v1`
- **API**: Single endpoint `POST /api/v1/functions/evaluate` — accepts expression string + dimension/ranges/resolution, returns coordinate arrays. Null values represent undefined points (e.g., log of negatives).
- **Models**: `backend/app/models/schemas.py` — Pydantic v2 models with field validators (non-empty expression, range ordering). Resolution range: 10–1000.
- **Service**: `backend/app/services/math_engine.py` — SymPy parsing → NumPy evaluation pipeline. Key safety features:
  - `_validate_expression_safety()` — Rejects dangerous patterns (`__`, `import`, `open`, `eval`, `exec`, attribute access, indexing, lambdas, dict literals). Uses `r"\.[a-zA-Z_]"` for attribute access validation to allow math expressions with floating point numbers (e.g. `leaky_relu(x, 0.1)`).
  - Custom ML functions mapping: `_ML_FUNCTIONS` dictionary defines SymPy equivalent lambdas for `sigmoid`, `relu`, `leaky_relu`, `elu`, `selu`, `gelu`, `silu`, `swish`, `mish`, `softplus`, `step`, and `huber` which are loaded as safe locals in SymPy.
  - Case mapping: `abs` is mapped to `sp.Abs` and `ceil` to `sp.ceiling` to fix SymPy name case mismatch issues.
  - `_validate_variables()` — Ensures 2D expressions don't use `y` variable.
  - `_clean_expression()` — Strips `y=` and `f(x)=` prefixes only (not arbitrary `=` signs).
  - `_sanitize_values()` — Replaces NaN and Inf with `null` for safe JSON serialization.

### Frontend (React + TypeScript + Vite)
- **Entry**: `frontend/src/main.tsx` → `App.tsx` (BrowserRouter + React Query + routes). The landing page `/` routes directly to `FunctionsFeature`.
- **State**: Zustand store at `features/functions/stores/functionStore.ts` — persists history to localStorage, holds config + UI toggles. The `loadPreset` action updates the active expression, dimension, and optional recommended `xRange`/`yRange` bounds.
- **Data flow**: Expression input → Zustand store → React Query `useEvaluate` hook → POST to backend → render. `ExpressionInput.tsx` uses `useDebouncedCallback` to debounce user typing updates, and ignores debouncing during preset loading via `.cancel()` to prevent race conditions.
- **Types**: `features/functions/types/index.ts` — Coordinate arrays use `(number | null)[]` and `(number | null)[][]` to represent undefined points. `Preset` includes `category`, `xRange`, `yRange`, and `description`.
- **2D**: `Viewport2D.tsx` — Three.js orthographic camera, `Line` from drei. Breaks line segments at null values for clean discontinuity rendering (e.g., `log(x)` on negative domain). Uses `computeBounds()` instead of `Math.min(...spread)` to avoid stack overflow.
- **3D**: `Viewport3D.tsx` — Three.js `BufferGeometry` mesh with `OrbitControls`. Skips triangles with null vertices. Uses `computeBounds()` for camera.
- **UI**: Custom components in `shared/components/ui/` (Button, Card, Input). Icons in `shared/icons/`. PresetGrid displays categorized presets.
- **Sidebar**: Simplified to show only one nav item ("Playground") pointing to `/`.

### Known Gaps
- **Theme toggle non-functional**: Sidebar renders `SunIcon` but no dark/light switching logic exists — app is hardcoded dark.
- **Unused store state**: `splitMode` is in the Zustand store but not consumed by any component. `SplitIcon` and several other icons (`VectorIcon`, `FractalIcon`, `MoonIcon`, `LockIcon`) are defined but unused.

## Key Conventions

- Path alias `@/` maps to `frontend/src/` (configured in both `vite.config.ts` and `tsconfig.json`)
- Feature-based organization under `frontend/src/features/` — each feature has `api/`, `stores/`, `components/`, `types/`, `constants.ts`
- Backend follows a layered pattern: `api/` (routes) → `services/` (business logic) → `models/` (schemas), all under `backend/app/`
- Tailwind color palette defined in `frontend/tailwind.config.ts` — uses `bg`, `surface`, `accent` (teal `#2dd4bf`), `text` semantic tokens
- Backend error responses use `{ detail: { message, error, suggestion } }` format with context-specific suggestions (e.g., "Switch to 3D mode to use expressions with both x and y variables")
- Frontend `useEvaluate` hook handles both custom error format and Pydantic 422 validation errors