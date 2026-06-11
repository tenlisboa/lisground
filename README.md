# LisGround

Playground interativo para visualização de funções matemáticas em 2D e 3D.

## Arquitetura

- **Backend**: FastAPI + SymPy para parsing/eval de funções
- **Frontend**: React + TypeScript + Three.js (react-three-fiber)
- **Design**: Chakra UI dark theme com ícones SVG

## Rodar com 1 Comando

### Opção 1: Script (Recomendado)

```bash
cd /home/lisboa/Projects/lisground
./start.sh
```

O script vai:
1. Criar venv Python (se não existir)
2. Instalar dependências (se necessário)
3. Rodar backend em http://localhost:8000
4. Rodar frontend em http://localhost:5173

### Opção 2: Manual (2 terminais)

```bash
# Terminal 1 - Backend
cd backend
source venv/bin/activate  # ou: venv\Scripts\activate (Windows)
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

### Opção 3: Docker Compose

```bash
docker-compose up --build
```

Acesse: http://localhost:5173

## Estrutura

```
lisground/
├── backend/           # FastAPI
├── frontend/          # React + Vite
└── start.sh          # Script único
```

## Features

- Visualização 2D (line plot) e 3D (surface)
- Parsing de expressões matemáticas com SymPy
- Presets de funções (Parábola, Seno, Onda, etc)
- Controles de range e resolução
- Preview em tempo real
- Sidebar extensível para futuras features
