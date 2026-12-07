# Informe · Esqueleto base del proyecto (landing + calidad + Docker)
Fecha: 2026-12-06 · Rama: `feature/esqueleto-base` (creada desde `develop` @ `b3e6a63`) · Commits:

| SHA | Mensaje |
|---|---|
| `bb284ab` | chore: inicializa proyecto vite con node 22 |
| `e03d1a1` | feat: agrega landing de El Faro Digital con versión en el footer |
| `c4fa675` | chore: configura eslint con flat config |
| `6aff57c` | test: agrega pruebas de versión, footer y secciones de la landing |
| `d2a4218` | build: agrega dockerfile multi-stage no root y docker compose |
| `eb33fae` | docs: agrega readme inicial |
| (último commit de la rama) | docs: agrega informe del esqueleto base |

## 1. Objetivo
Crear el esqueleto del proyecto: landing de El Faro Digital con Vite (vanilla JS), versión inyectada en el footer, ESLint, Vitest (≥3 pruebas), Dockerfile multi-stage no root, `.dockerignore`, `docker-compose.yml` y README inicial. **Sin** workflows de GitHub Actions (Paso 3).

## 2. Qué hice
- **package.json**: proyecto ESM, `engines.node >=22`, scripts `dev`, `build`, `preview`, `lint`, `test`, `test:watch`, `audit`. Solo dependencias de desarrollo (cero dependencias de runtime). Lockfile generado con npm.
- **index.html**: landing en español con `#inicio` (nombre + propuesta de valor), `#servicios` (4 servicios), `#contacto` (mailto a `contacto@elfarodigital.cl` + formulario visual sin backend que abre el cliente de correo) y footer con `Versión: <span id="app-version">__APP_VERSION__</span>`. Incluye enlace "Saltar al contenido", `lang="es"`, `aria-labelledby` en secciones, labels en el formulario y foco visible. El footer aclara que es un proyecto académico (sin cifras, clientes ni testimonios inventados).
- **src/version.js**: funciones exportables y testeables: `getAppVersion(env)`, `renderVersion(raiz, version)`, `inyectarVersionEnHtml(html, version)` y `escaparHtml(texto)`.
- **src/main.js**: carga estilos y llama a `renderVersion(document)`.
- **src/style.css**: estilos mobile-first (grid responsive, respeta `prefers-reduced-motion`).
- **public/favicon.svg**: ícono simple de faro.
- **vite.config.js**: plugin mínimo que reemplaza `__APP_VERSION__` en el HTML en build time + configuración de Vitest (`jsdom`, `tests/**/*.test.js`).
- **eslint.config.js**: flat config con `@eslint/js` recomendado, globals de navegador para `src/`, de Node para `*.config.js` y de Node + navegador + Vitest para `tests/`; reglas extra `no-var`, `prefer-const`, `eqeqeq`, `no-unused-vars`. `npm run lint` usa `--max-warnings=0` (un warning también falla).
- **tests/**: 3 archivos, 16 pruebas (detalle en la sección 4).
- **Dockerfile**, **.dockerignore**, **docker-compose.yml** (detalle en la sección 4).
- **README.md**: descripción, requisitos, cómo ejecutar (Docker y npm), scripts, estructura, cómo llega la versión al footer, placeholders de Pipeline CI/CD, URL de producción y Arquitectura/Eval 1, y sección "Uso de IA".
- **.gitignore**: no se modificó; ya contenía `node_modules/`, `dist/`, `coverage/`, `.env`, `.env.*` y `.vercel/`.

## 3. Archivos creados / modificados / eliminados
| Archivo | Acción | Para qué |
|---|---|---|
| `package.json` | Creado | Scripts, engines, devDependencies |
| `package-lock.json` | Creado | Instalación reproducible con `npm ci` |
| `index.html` | Creado | Landing (secciones + footer con marcador de versión) |
| `src/version.js` | Creado | Lógica de versión, testeable |
| `src/main.js` | Creado | Punto de entrada del navegador |
| `src/style.css` | Creado | Estilos responsive |
| `public/favicon.svg` | Creado | Ícono |
| `vite.config.js` | Creado | Build, inyección de versión en HTML, config de Vitest |
| `eslint.config.js` | Creado | Linter (flat config) |
| `tests/version.test.js` | Creado | Pruebas de `getAppVersion` e inyección en HTML |
| `tests/footer.test.js` | Creado | Pruebas de `renderVersion` sobre el DOM (jsdom) |
| `tests/index-html.test.js` | Creado | Pruebas de contenido de `index.html` |
| `Dockerfile` | Creado | Imagen multi-stage, no root, con HEALTHCHECK |
| `.dockerignore` | Creado | Contexto de build mínimo y sin secretos |
| `docker-compose.yml` | Creado | Levantar con un solo comando |
| `README.md` | Creado | Documentación inicial |
| `docs/informes/2026-12-06_esqueleto-base.md` | Creado | Este informe |

**Dependencias nuevas (todas `devDependencies`, ninguna llega a la imagen final):**

| Paquete | Versión | Justificación |
|---|---|---|
| `vite` | 8.4.1 | Build de la landing (stack confirmado) |
| `vitest` | 5.1.2 | Pruebas (stack confirmado) |
| `jsdom` | 31.0.1 | Simula el DOM en las pruebas (stack confirmado) |
| `eslint` | 10.16.0 | Linter exigido por la pauta |
| `@eslint/js` | 10.0.1 | Reglas `recommended` oficiales para el flat config |
| `globals` | 17.15.0 | Listas de variables globales (navegador / Node / Vitest) para el flat config |

## 4. Explicación técnica (para la defensa C7)

### 4.1 Cómo llega la versión al footer (regla 17)
1. Alguien define `VITE_APP_VERSION` (en Docker vía `--build-arg`; en CI/CD será el SHA corto del commit).
2. En `vite.config.js`, `loadEnv` lee las variables con prefijo `VITE_` (de archivos `.env*` y del entorno del proceso) y `getAppVersion(env)` devuelve el valor sin espacios, o `"dev"` si no existe o está vacío.
3. El plugin `faro-inyectar-version` usa el hook `transformIndexHtml` para reemplazar `__APP_VERSION__` en `index.html` por la versión (escapando HTML). **Por qué:** `curl` no ejecuta JavaScript; si la versión solo se escribiera con JS, la verificación `curl -f` + "el HTML contiene el SHA" del CD no podría verla.
4. En el navegador, `main.js` llama a `renderVersion(document)`, que escribe `import.meta.env.VITE_APP_VERSION` (o `"dev"`) en `#app-version` usando `textContent` (no `innerHTML`, para no interpretar HTML). Ambas fuentes vienen de la misma variable, así que coinciden.
5. En el código fuente solo existe el marcador: la versión **nunca** está escrita a mano (hay un test que lo comprueba).

### 4.2 Pruebas (16 en 3 archivos)
- `version.test.js` (5): devuelve `VITE_APP_VERSION` si existe; recorta espacios; devuelve `"dev"` si falta, está vacía, son solo espacios o no hay env; reemplaza el marcador en el HTML; escapa `<script>`.
- `footer.test.js` (3, en jsdom): `renderVersion` escribe la versión en `#app-version` y el footer dice "Versión: …"; la versión se trata como texto (no crea elementos); devuelve `false` sin lanzar error si no existe el elemento.
- `index-html.test.js` (8): lee el `index.html` real y lo analiza con `DOMParser`: `lang="es"`; existen `#inicio`, `#servicios`, `#contacto` como `<section>` (3 pruebas con `it.each`); el `h1` dice "El Faro Digital"; hay entre 3 y 4 servicios; el enlace `mailto:` del contacto tiene un email válido y coincide con su texto; el footer tiene `#app-version` y su contenido es el marcador (no una versión hardcodeada).

Comprobé que las pruebas **pueden fallar**: cambiando temporalmente `id="servicios"` y escribiendo `v9.9.9` a mano en el footer, fallaron 3 pruebas; luego restauré el archivo desde git.

### 4.3 Dockerfile línea por línea
```dockerfile
# syntax=docker/dockerfile:1
```
Le indica a BuildKit que use la sintaxis estable más reciente del Dockerfile.

**Etapa 1: build**
```dockerfile
FROM node:22-alpine AS build
```
Imagen base oficial de Node 22 sobre Alpine Linux (pequeña). `AS build` nombra la etapa para poder copiar desde ella después.
```dockerfile
WORKDIR /app
```
Crea y se ubica en `/app`; todos los comandos siguientes corren ahí.
```dockerfile
COPY package.json package-lock.json ./
```
Copia **solo** los manifiestos de dependencias. Truco de caché: Docker guarda cada instrucción como una capa; si estos dos archivos no cambian, la capa siguiente (`npm ci`) se reutiliza y el build es mucho más rápido.
```dockerfile
RUN npm ci
```
Instala exactamente las versiones del `package-lock.json` (reproducible). Incluye las devDependencies porque Vite se necesita para compilar; no importa, porque esta etapa se descarta.
```dockerfile
COPY index.html vite.config.js ./
COPY src ./src
COPY public ./public
```
Copia solo lo necesario para compilar. Además, `.dockerignore` impide que entren `node_modules`, `.git`, `.env*`, tests, docs, etc.
```dockerfile
ARG VITE_APP_VERSION=dev
```
Argumento de build: la versión que se mostrará en el footer. Se entrega con `--build-arg VITE_APP_VERSION=...`; si no, vale `dev`. Va **después** de `npm ci` para que cambiar la versión (cada commit) no invalide la caché de dependencias.
```dockerfile
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
```
Convierte el ARG en variable de entorno, para que el proceso `npm run build` (Vite) la pueda leer.
```dockerfile
RUN npm run build
```
Compila la landing; el resultado queda en `/app/dist` (HTML, CSS y JS minificados, con la versión ya escrita en el HTML).

**Etapa 2: runtime**
```dockerfile
FROM nginxinc/nginx-unprivileged:alpine AS runtime
```
Empieza una imagen **nueva y limpia** (esto es lo que hace multi-stage): nginx oficial variante *unprivileged*, que corre como usuario no root (uid 101) y escucha en el **8080** (un usuario no root no puede abrir puertos menores a 1024). Esta imagen no tiene Node, ni `node_modules`, ni código fuente.
```dockerfile
COPY --from=build /app/dist /usr/share/nginx/html
```
Trae desde la etapa `build` **solo** la carpeta compilada `dist` a la carpeta que nginx sirve por defecto. Los archivos quedan con dueño root y permisos de solo lectura para nginx: el proceso del servidor no puede modificar la página.
```dockerfile
USER 101
```
Fija explícitamente el usuario no root (101 = `nginx` en esta imagen). La imagen base ya lo trae, pero dejarlo escrito lo hace visible y no depende de la base. Se usa el número porque herramientas como Kubernetes (`runAsNonRoot`) lo pueden verificar.
```dockerfile
EXPOSE 8080
```
Documenta el puerto en que escucha el contenedor (no lo publica; eso lo hace `-p 8080:8080` o `ports:` en Compose).
```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
```
Cada 30 s, Docker pide la página dentro del contenedor con `wget` (viene en Alpine, no hubo que instalar nada). `--spider` solo comprueba que responde, sin descargar. Si falla 3 veces seguidas (tras 5 s de gracia al arrancar), el contenedor queda `unhealthy`. El `|| exit 1` asegura que el código de salida sea 1 ante cualquier fallo, que es lo que Docker interpreta como "no sano".

No hay `CMD`: se hereda el de la imagen base (`nginx -g 'daemon off;'`).

**Las 5 buenas prácticas de C2:** multi-stage (2 `FROM`), no root (`USER 101`, puerto 8080), `.dockerignore`, imagen liviana (62,2 MB, igual a la base: solo se suman ~10 KB de estáticos) y un solo comando (`docker compose up --build`).

### 4.4 `.dockerignore`
Excluye del contexto de build: `node_modules`, `dist`, `coverage`, `.git`, `.gitignore`, `.github`, `.env`, `.env.*`, `.vercel`, `tests`, `docs`, `*.md`, `eslint.config.js`, los propios archivos de Docker, carpetas de editor y logs. Efecto: el contexto es mínimo (build rápido) y es imposible que un `.env` o `.vercel/` termine dentro de una imagen.

### 4.5 `docker-compose.yml`
Un servicio `landing` que construye desde el `Dockerfile` pasando `VITE_APP_VERSION` como build arg (`${VITE_APP_VERSION:-local}`: usa la variable del entorno o `local` por defecto), etiqueta la imagen como `faro-landing:local`, publica `8080:8080` y se reinicia salvo que se detenga a mano.

## 5. Verificación
Entorno: Node v22.23.1, npm 10.9.8. **Docker no está instalado en esta máquina**; las pruebas de imagen se hicieron con **Podman 6.2.1** (rootless), que construye el mismo Dockerfile. Se usó `--format docker` para que Podman conserve el `HEALTHCHECK`.

| Comando | Resultado real |
|---|---|
| `rm -rf node_modules dist && npm ci` | OK: 143 paquetes, `found 0 vulnerabilities` |
| `npm run lint` | OK: 0 errores, 0 warnings (exit 0) |
| `npm test` | OK: 3 archivos, **16/16 pruebas pasan** |
| `npm run audit` | OK: `found 0 vulnerabilities` |
| `npm run build` | OK: `dist/index.html` 5,29 kB, CSS 3,10 kB, JS 0,93 kB |
| `VITE_APP_VERSION=abc1234 npm run build` | El HTML de `dist/` contiene `Versión: <span id="app-version">abc1234` y el JS también |
| `podman build --format docker -t faro-landing:test --build-arg VITE_APP_VERSION=test .` | OK (equivalente a `docker build`). El primer intento falló porque Podman exige nombres de registro completos sin TTY; se resolvió haciendo `podman pull docker.io/nginxinc/nginx-unprivileged:alpine`, **sin cambiar el Dockerfile** |
| `podman images faro-landing:test` | **62,2 MB** (base `nginx-unprivileged:alpine`: 62,2 MB) |
| `podman image inspect` | `User=101`, puerto `8080/tcp`, HEALTHCHECK presente |
| Dentro de la imagen: `id`, `ls`, `which node npm` | `uid=101(nginx)`; solo `index.html`, `favicon.svg`, `assets/` (+ `50x.html` de nginx); **no existen `node` ni `npm`** |
| `podman run -d -p 127.0.0.1:8080:8080 faro-landing:test` | Contenedor `healthy` |
| `curl -f http://localhost:8080` | **exit 0**, el HTML contiene `Versión: <span id="app-version">test</span>` |
| `curl -f .../favicon.svg` y `/no-existe` | 200 y 404 respectivamente |
| Build sin `--build-arg` | El footer muestra `dev` (default del ARG funciona); imagen temporal eliminada |
| Contenedor de prueba | Detenido y eliminado |

**No verificado:**
- **`docker compose up --build` no se pudo ejecutar**: no hay Docker ni proveedor de Compose (`docker-compose` / `podman-compose`) instalado. Solo verifiqué que el YAML es válido y que el build/run equivalente funciona. Debe probarlo un integrante con Docker.
- Con Podman rootless, publicar el puerto como `-p 8080:8080` y llamar a `localhost` dio `Connection reset` (problema de la red `pasta` de Podman con IPv6); publicando en `127.0.0.1:8080:8080` funcionó. Con Docker no debería ocurrir, pero no lo pude comprobar.
- No probé la landing en un navegador real (accesibilidad y responsive se revisaron solo por código).

## 6. Criterios de la pauta impactados
- **C1**: README inicial con cómo ejecutar, scripts, estructura y Uso de IA; trabajo en rama `feature/` desde `develop` con Conventional Commits.
- **C2**: cumple las 5 prácticas (multi-stage, no root, `.dockerignore`, liviana, un comando) + HEALTHCHECK.
- **C3**: deja listas las piezas que el CI va a ejecutar: `npm ci`, `npm run lint`, `npm test` (16 pruebas, ≥3), `npm run audit`, `docker build`.
- **C4**: versión inyectada en build time y escrita en el HTML (verificable con `curl`), lista para recibir el SHA en el CD.
- **C7**: Dockerfile comentado línea por línea en español y explicado en este informe.

## 7. Problemas, riesgos y decisiones tomadas
- **Versión escrita en el HTML (decisión mía, fuera de lo pedido literalmente):** además de `renderVersion()` en JS, agregué un plugin de Vite que escribe la versión en el HTML. Sin esto, `curl` (que no ejecuta JS) vería el marcador y no la versión, y el paso 9 y la verificación del CD fallarían.
- **Fallo de test por `import.meta.url` en jsdom**: en el entorno jsdom de Vitest, `import.meta.url` no es `file://`. Se resolvió leyendo `index.html` con `resolve(process.cwd(), 'index.html')` (npm siempre ejecuta desde la carpeta del `package.json`).
- **Imágenes base con etiqueta móvil** (`node:22-alpine`, `nginx-unprivileged:alpine`): se usaron tal como define el stack. Riesgo: un build futuro puede traer otra versión de la base. Mitigación posible: fijar por digest (`@sha256:...`).
- **Formulario de contacto**: `action="mailto:"` con `enctype="text/plain"` abre el cliente de correo; el comportamiento varía según navegador y sistema. El enlace `mailto:` directo siempre funciona.
- **Email `contacto@elfarodigital.cl`**: es el genérico pedido en el prompt; no sé si ese dominio existe o tiene dueño.
- **Herramientas locales**: verificación de imagen con Podman en lugar de Docker (ver sección 5).

## 8. Acciones manuales pendientes para el humano
1. **Probar `docker compose up --build`** en una máquina con Docker y abrir <http://localhost:8080> (debe decir `Versión: local`).
2. Revisar la landing en el navegador (móvil y escritorio).
3. **Abrir el PR `feature/esqueleto-base` → `develop`** (no lo abrí: el prompt pidió solo push) y que lo apruebe otro integrante.
4. Recordar que todos los commits de esta rama quedan a nombre de quien ejecutó Claude Code (`bortizp`): los demás integrantes necesitan sus propios commits/PR (C1).

## 9. Decisiones pendientes / preguntas
- ¿Fijar las imágenes base por digest (más reproducible) o mantener las etiquetas del stack?
- ¿Se mantiene el formulario `mailto:` o se deja solo el enlace de contacto?
- Para el Paso 3/4: en el CD con Vercel, `vercel build` debe recibir `VITE_APP_VERSION` (SHA corto) como variable de entorno del step, o la versión saldrá `dev`.
- ¿Agregar Trivy en CI (opcional, suma buena práctica)?

## 10. Siguiente paso sugerido
Paso 3: crear `.github/workflows/ci.yml` (en `pull_request` a `main`/`develop`: `npm ci` → lint → test → audit → `docker build` con caché de buildx, opcionalmente Trivy) y configurar la protección de `main` con esos checks como requeridos.
