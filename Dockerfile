# syntax=docker/dockerfile:1

# ---- build: install exact dependencies, check, and build the static site ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run lint && npm run build
