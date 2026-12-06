# El Faro Digital · Landing

Landing page de **El Faro Digital**, diario en línea, llevada a producción con **Docker** y **CI/CD en GitHub Actions**.

Proyecto de la Evaluación 2 de **INFO8002 Computación en la Nube** (UTEM), Grupo 10.

- Landing estática hecha con **Vite** (HTML + CSS + JavaScript, sin framework).
- El footer muestra la **versión desplegada** (`Versión: <sha>`), inyectada en tiempo de build desde la variable `VITE_APP_VERSION`. Si no se define, muestra `dev`.
- Calidad: **ESLint**, **Vitest** (con jsdom) y `npm audit`.
- Contenedor **multi-stage**: compila con Node 22 y sirve solo los estáticos con **nginx sin root** en el puerto 8080.

---

## Requisitos

| Herramienta | Versión |
|---|---|
| Node.js | 22 o superior (`engines` en `package.json`) |
| npm | el que trae Node 22 (se usa `package-lock.json`) |
| Docker + Docker Compose v2 | para levantar la imagen local |

---

## Cómo ejecutar

### Opción 1: con Docker (un solo comando)

```bash
docker compose up --build
```

Abre <http://localhost:8080>. El footer mostrará `Versión: local`.

Para mostrar otra versión:

```bash
VITE_APP_VERSION=mi-version docker compose up --build
```

Sin Compose, con Docker directo:

```bash
docker build -t faro-landing --build-arg VITE_APP_VERSION=prueba .
docker run --rm -p 8080:8080 faro-landing
```

### Opción 2: con npm (desarrollo)

```bash
npm ci        # instala dependencias exactas del lockfile
npm run dev   # servidor de desarrollo con recarga en caliente
```

---

## Scripts disponibles

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run build` | Genera los estáticos en `dist/` (usa `VITE_APP_VERSION` si existe) |
| `npm run preview` | Sirve `dist/` localmente para revisarlo |
| `npm run lint` | ESLint; falla con cualquier error o warning |
| `npm test` | Ejecuta las pruebas una vez (`vitest run`) |
| `npm run test:watch` | Pruebas en modo observador |
| `npm run audit` | `npm audit --audit-level=high`: falla con vulnerabilidades altas o críticas |

Verificación completa local:

```bash
npm ci && npm run lint && npm test && npm run audit && npm run build
```

---

## Estructura

```
├── index.html            # landing: #inicio, #servicios, #contacto y footer con #app-version
├── src/
│   ├── main.js           # punto de entrada: carga estilos y escribe la versión
│   ├── version.js        # lógica de versión (getAppVersion, renderVersion, ...)
│   └── style.css
├── public/favicon.svg
├── tests/                # pruebas Vitest
├── vite.config.js        # build + plugin que inyecta la versión en el HTML + config de Vitest
├── eslint.config.js
├── Dockerfile            # multi-stage: node:22-alpine → nginx-unprivileged (no root)
├── .dockerignore
├── docker-compose.yml
└── docs/                 # contexto de la evaluación, arquitectura e informes
```

### Cómo llega la versión al footer

1. Se define `VITE_APP_VERSION` (en CI/CD será el SHA corto del commit; en Docker llega como `--build-arg`).
2. Durante `npm run build`, un plugin de `vite.config.js` reemplaza el marcador `__APP_VERSION__` de `index.html` por esa versión. Así queda escrita en el HTML y se puede verificar con `curl`, sin ejecutar JavaScript.
3. En el navegador, `src/main.js` llama a `renderVersion()`, que vuelve a escribir la misma versión desde `import.meta.env`.

---

## Pipeline CI/CD

> **Pendiente (Paso 3).** Acá irá el diagrama y la explicación de los workflows `ci.yml` (en cada PR: `npm ci` → lint → tests → audit → docker build) y `cd.yml` (en push a `main`: deploy a Vercel → verificación con `curl -f`).

---

## URL de producción

> **Pendiente.** Se completará cuando el CD despliegue en Vercel: `https://<proyecto>.vercel.app`

---

## Arquitectura y relación con la Evaluación 1

> **Pendiente de completar.** Resumen y justificación de diferencias en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

---

## Uso de IA

Este proyecto usa **Claude** (Anthropic) como herramienta de apoyo, siempre **supervisado por el equipo**:

- **Chat de Claude**: planificación, investigación y redacción de las instrucciones de cada tarea.
- **Claude Code**: implementación de tareas concretas en el repositorio (por ejemplo, el esqueleto base: landing, pruebas, ESLint y Docker).

Cada tarea de Claude Code queda documentada con un informe en [`docs/informes/`](docs/informes/). El equipo revisa todos los cambios mediante Pull Requests antes de integrarlos, y todos los integrantes deben poder explicar el pipeline y el Dockerfile.
