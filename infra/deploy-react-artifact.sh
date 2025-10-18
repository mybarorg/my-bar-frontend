#!/bin/bash
set -e  # stop script on error

# === CONFIGURATION ===
PROJECT_ID="mybar-472412"
REGION="europe-west1"
REPO_NAME="my-bar-frontend-dev"
IMAGE_NAME="my-bar-frontend-dev"
TAG="latest"

# === Authentification Docker pour Artifact Registry ===
echo "Authentification Docker..."
gcloud auth configure-docker ${REGION}-docker.pkg.dev

# === Créer le dépôt Artifact Registry si inexistant ou déjà existant ===
echo "Création du dépôt Artifact Registry : $REPO_NAME (si nécessaire)"
gcloud artifacts repositories create $REPO_NAME \
    --repository-format=docker \
    --location=$REGION \
    --description="Repository for React frontend" || echo "Le dépôt existe déjà, création ignorée."


# === Build de l'image Docker ===
echo "Build de l'image Docker..."
docker build -t ${REGION}-docker.pkg.dev/$PROJECT_ID/$REPO_NAME/$IMAGE_NAME:$TAG .

# === Push de l'image vers Artifact Registry ===
echo "Push de l'image vers Artifact Registry..."
docker push ${REGION}-docker.pkg.dev/$PROJECT_ID/$REPO_NAME/$IMAGE_NAME:$TAG

echo "✅ Image $IMAGE_NAME:$TAG prête dans Artifact Registry !"
