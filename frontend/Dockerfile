# Node 20 LTS sur Alpine — image très légère
FROM node:20-alpine

WORKDIR /app

# Copie des fichiers de dépendances en premier (cache Docker)
COPY package*.json ./
RUN npm install

# Copie du reste du code source
COPY . .

# Port du serveur Vite
EXPOSE 5173

# Vite dev server — host 0.0.0.0 déjà configuré dans vite.config.js
CMD ["npm", "run", "dev"]