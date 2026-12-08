# syntax=docker/dockerfile:1
# Dockerfile multi-stage de la landing de El Faro Digital.
# Etapa 1 (build): compila la landing con Node.
# Etapa 2 (runtime): sirve solo los archivos estáticos con nginx, sin root.

# ---------------------------------------------------------------------------
# Etapa 1: build
# ---------------------------------------------------------------------------
# Imagen oficial de Node 22 sobre Alpine (liviana). "AS build" le da nombre
# a la etapa para copiar desde ella más abajo.
FROM node:22-alpine AS build

# Carpeta de trabajo dentro del contenedor; los comandos siguientes corren acá.
WORKDIR /app

# Se copian SOLO los manifiestos de dependencias primero. Así Docker reutiliza
# la capa cacheada de "npm ci" mientras package*.json no cambie.
COPY package.json package-lock.json ./

# Instala exactamente lo que dice package-lock.json (instalación reproducible).
RUN npm ci

# Se copia lo mínimo necesario para compilar (el resto lo filtra .dockerignore).
COPY index.html vite.config.js ./
COPY src ./src
COPY public ./public

# Versión a mostrar en el footer. Se recibe con --build-arg (en CI será el SHA
# del commit); si no se entrega, vale "dev". Se declara DESPUÉS de npm ci para
# que cambiar la versión no invalide la caché de dependencias.
ARG VITE_APP_VERSION=dev

# Se pasa el ARG como variable de entorno para que Vite la lea durante el build.
ENV VITE_APP_VERSION=${VITE_APP_VERSION}

# Genera los estáticos optimizados en /app/dist.
RUN npm run build

# ---------------------------------------------------------------------------
# Etapa 2: runtime
# ---------------------------------------------------------------------------
# nginx oficial en variante "unprivileged": corre como usuario no root (uid 101)
# y escucha en el puerto 8080 (los puertos < 1024 requieren root).
# Esta etapa NO tiene Node, node_modules ni código fuente: solo nginx + dist.
FROM nginxinc/nginx-unprivileged:alpine AS runtime

# Parches de seguridad del sistema operativo. La imagen base puede quedar
# atrasada respecto de los paquetes corregidos de Alpine (Trivy detectó
# vulnerabilidades HIGH/CRITICAL corregibles en brotli, busybox, curl, openssl,
# expat, libxml2, libxslt, musl y zlib). "apk upgrade" instala esas versiones
# corregidas. Instalar paquetes requiere root, así que se sube a root SOLO
# para este paso y más abajo se vuelve al usuario no root (USER 101).
# --no-cache: no deja el índice de paquetes dentro de la imagen (más liviana).
USER root
RUN apk upgrade --no-cache

# Copia desde la etapa "build" únicamente el resultado compilado a la carpeta
# que nginx sirve por defecto. Los archivos quedan de root y solo lectura
# para el usuario de nginx (no los puede modificar en ejecución).
COPY --from=build /app/dist /usr/share/nginx/html

# Se fija explícitamente el usuario no root (101 = nginx en esta imagen),
# para que quede visible en el Dockerfile y no dependa de la imagen base.
USER 101

# Documenta el puerto en el que escucha nginx dentro del contenedor.
EXPOSE 8080

# Chequeo de salud: cada 30 s pide la página con wget (incluido en Alpine).
# Si falla 3 veces seguidas, Docker marca el contenedor como "unhealthy".
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1

# No se define CMD: se hereda el de la imagen base (nginx -g 'daemon off;').
