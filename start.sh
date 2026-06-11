#!/bin/bash

# LisGround - Start Script
# Roda backend e frontend em paralelo

set -e

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ROOT_DIR="$(dirname "$0")"
cd "$ROOT_DIR"

echo -e "${BLUE}🚀 Starting LisGround...${NC}"

# Verificar se Python está disponível
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 não encontrado. Instale o Python 3."
    exit 1
fi

# Verificar se Node está disponível
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Instale o Node.js."
    exit 1
fi

# Backend setup
echo -e "${YELLOW}📦 Setting up Backend...${NC}"
cd backend

# Criar venv se não existir
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Ativar venv
source venv/bin/activate

# Instalar dependências se necessário
if [ ! -f ".deps_installed" ] || [ "requirements.txt" -nt ".deps_installed" ]; then
    echo "Installing Python dependencies..."
    pip install -r requirements.txt
    touch .deps_installed
fi

echo -e "${GREEN}✅ Backend ready${NC}"

# Frontend setup
echo -e "${YELLOW}📦 Setting up Frontend...${NC}"
cd ../frontend

if [ ! -d "node_modules" ]; then
    echo "Installing Node dependencies..."
    npm install
fi

echo -e "${GREEN}✅ Frontend ready${NC}"
cd ..

# Rodar ambos em paralelo
echo -e "${BLUE}🚀 Starting servers...${NC}"
echo -e "${BLUE}   Backend: http://localhost:8000${NC}"
echo -e "${BLUE}   Frontend: http://localhost:5173${NC}"
echo ""
echo "Press Ctrl+C para parar ambos"
echo ""

# Trap para matar processos ao sair
trap 'kill $(jobs -p) 2>/dev/null; exit' EXIT INT TERM

# Rodar backend em background
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!

cd ../frontend
npm run dev &
FRONTEND_PID=$!

# Aguardar ambos
wait $BACKEND_PID $FRONTEND_PID
