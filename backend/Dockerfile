# Image de base légère — Python 3.12 slim réduit la taille de l'image
FROM python:3.12-slim

# Répertoire de travail dans le conteneur
WORKDIR /app

# On copie les dépendances EN PREMIER — avant le code source
# Avantage : Docker met en cache cette couche si requirements.txt ne change pas
# Le rebuild ne réinstalle pas tout à chaque modification du code
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# On copie le code source ensuite
COPY app/ ./app/

# Port exposé — documentation uniquement (le vrai mapping est dans docker-compose)
EXPOSE 8000

# Commande de démarrage
# --host 0.0.0.0 : écoute sur toutes les interfaces (obligatoire en Docker)
# --reload retiré volontairement : inutile en prod, instable en conteneur
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]