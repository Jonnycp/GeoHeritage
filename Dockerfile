# Build unico del monorepo (types + backend + frontend), poi due immagini finali:
#   docker build --target api -t geoheritage-api .
#   docker build --target web -t geoheritage-web .
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY types/package.json types/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci
COPY types types
COPY backend backend
COPY frontend frontend
# URL pubblico dell'app (link dei QR stampati) e flag di test: passali con --build-arg
ARG VITE_ALLOW_BROWSER=false
ENV VITE_ALLOW_BROWSER=$VITE_ALLOW_BROWSER
RUN npm run build -w @geoheritage/backend && npm run build -w frontend

FROM node:22-alpine AS api
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY types/package.json types/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --omit=dev -w @geoheritage/backend --include-workspace-root=false
COPY --from=build /app/backend/dist backend/dist
WORKDIR /app/backend
RUN mkdir -p /data/media
ENV MEDIA_DIR=/data/media PORT=3000
EXPOSE 3000
CMD ["node", "dist/main.js"]

FROM nginx:1.27-alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
