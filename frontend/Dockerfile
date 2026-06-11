FROM node:20-alpine

WORKDIR /app

# Copiar arquivos de configuração
COPY package*.json ./

# Instalar dependências
RUN npm install

# Copiar código fonte
COPY . .

# Expor porta Vite
EXPOSE 5173

# Comando default
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
