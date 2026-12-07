# CLAUDE.md · Landing El Faro Digital (INFO8002 · Evaluación 2)

> Lee este archivo COMPLETO antes de cualquier tarea. Si una instrucción del prompt choca con una regla de acá, **detente y avisa** antes de hacer nada.
> Contexto completo de la evaluación: [`docs/CONTEXTO_EVALUACION.md`](docs/CONTEXTO_EVALUACION.md). Arquitectura: [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md). Léelo en la primera sesión y cada vez que la tarea toque CI, CD, Docker, ramas o README.

---

## 1. Qué es este proyecto

Landing page de **El Faro Digital** (diario en línea, ~1M visitas/mes, picos impredecibles por noticias) llevada a producción con **Docker + CI/CD en GitHub Actions**. Es la Evaluación 2 del ramo INFO8002 Computación en la Nube (UTEM), grupo 10, 5 integrantes.

El objetivo NO es una web compleja: es un **pipeline impecable** (PR → CI verde → aprobación → merge → deploy automático con HTTPS → versión visible en el footer) que se pueda demostrar en vivo en menos de 10 minutos.

**Fechas duras:**
- Entrega de enlaces: **mié 9-dic-2026 23:59**. Después de eso, **cero cambios en `main`** hasta la demo.
- Demo: **jue 10-dic-2026**.

---

## 2. Forma de trabajo (Chat ⇄ Claude Code)

- **Chat de Claude (planificador / investigador):** decide qué hacer, investiga, arma los prompts y revisa resultados.
- **Claude Code (ejecutor):** recibe prompts concretos del integrante y ejecuta en este repo.
- **Cada tarea de Claude Code termina con un INFORME** en el formato de la sección 9. Sin informe, la tarea no está terminada.
- Claude Code no toma decisiones de arquitectura, plataforma o stack por su cuenta: si el prompt no lo define, pregunta o lo deja anotado en "Decisiones pendientes" del informe.

---

## 3. Stack (estado: CONFIRMADO 6-dic-2026)

| Pieza | Elección propuesta | Motivo |
|---|---|---|
| Landing | HTML + CSS + JS con **Vite** (sin framework) | Build rápido, salida estática, imagen chica |
| Linter | **ESLint** (flat config `eslint.config.js`) | Exigido por la pauta |
| Tests | **Vitest** + jsdom (mínimo 3 tests) | Rápido, compatible con Vite |
| Auditoría | `npm audit --audit-level=high` | Exigido por la pauta |
| Contenedor | Multi-stage: `node:22-alpine` (build) → `nginxinc/nginx-unprivileged:alpine` (runtime, puerto 8080, no root) | Cumple multi-stage + no root + liviana |
| Local | `docker compose up` | "Un solo comando" |
| CI/CD | GitHub Actions | Exigido |
| Deploy | **Vercel** (Hobby, gratis) vía **Vercel CLI desde GitHub Actions** (`vercel pull` → `vercel build` → `vercel deploy --prebuilt --prod`). Repo **no** conectado a la integración Git de Vercel | Rápido, HTTPS automático, rol de CDN/Edge de la arquitectura. Decisión del grupo: no usar AWS. Ver `docs/ARQUITECTURA.md` |

Cuando el stack se confirme, actualiza esta tabla y la sección 5 (comandos). No metas dependencias que no estén acá sin justificarlo en el informe.

---

## 4. Estructura objetivo del repo

```
faro-digital-landing/
├── CLAUDE.md
├── README.md                  # cómo ejecutar, diagrama pipeline, URL prod, uso de IA, relación Eval 1
├── docs/
│   ├── CONTEXTO_EVALUACION.md # contexto y pauta (no borrar)
│   ├── ARQUITECTURA.md        # arquitectura objetivo, rebanada Eval 2, diferencias (C6)
│   └── informes/              # informes de Claude Code (AAAA-MM-DD_tarea.md)
├── src/                       # código de la landing
├── tests/                     # pruebas (≥3)
├── public/
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── .gitignore
├── eslint.config.js
├── package.json / package-lock.json
└── .github/
    ├── workflows/
    │   ├── ci.yml             # en pull_request a main/develop
    │   └── cd.yml             # en push a main (= merge)
    └── pull_request_template.md
```

---

## 5. Comandos (se completan cuando exista el proyecto)

```bash
npm ci                         # instalar
npm run dev                    # desarrollo local
npm run lint                   # eslint
npm test                       # vitest (≥3 tests)
npm audit --audit-level=high   # auditoría
npm run build                  # build estático
docker compose up --build      # levantar con un solo comando
```

Antes de declarar una tarea terminada, corre **lint + test + build** (y `docker build` si tocaste Dockerfile o dependencias) y reporta el resultado real en el informe.

---

## 6. Reglas DURAS (no negociables)

### Git y ramas
1. **Nunca** hacer push ni commit directo a `main`. Nunca `git push --force` a `main` ni a `develop`.
2. Todo trabajo en `feature/<descripcion-corta>` (o `fix/`, `ci/`, `docs/`) creada desde `develop`. PR hacia `develop` o `main` según indique el prompt.
3. Commits en formato **Conventional Commits** en español: `feat: agrega sección de servicios`, `ci: agrega job de auditoría`, `fix: ...`, `docs: ...`, `test: ...`, `chore: ...`.
4. Commits chicos y atómicos. **No hagas commit en nombre de otra persona** ni cambies `user.name`/`user.email`: cada integrante debe tener sus propios commits (criterio C1).
5. No hagas merge de PRs. La aprobación y el merge los hace un integrante humano.

### Secretos (error más caro de la pauta: pierde todo C4)
6. **Jamás** escribir tokens, claves, contraseñas, IDs sensibles ni URLs con credenciales en ningún archivo del repo, ni en commits, ni en logs, ni en el informe.
7. Secretos solo vía `${{ secrets.NOMBRE }}` en los workflows. Si hace falta un secreto nuevo, el informe dice **cómo se llama** y **dónde lo crea el humano**; tú no lo creas.
8. `.env*` y `.vercel/` siempre en `.gitignore` y `.dockerignore`. Si detectas un secreto ya commiteado, **detente y avisa** de inmediato (hay que rotarlo; borrarlo del archivo no basta).

### CI/CD
9. No desactivar, saltar ni debilitar checks para que algo pase (`continue-on-error`, `|| true`, `--no-audit`, bajar `audit-level`, `it.skip`, borrar tests, etc.). Si algo falla, se arregla la causa.
10. CI corre en cada PR: `npm ci` → lint → tests → `npm audit --audit-level=high` → `docker build` (→ trivy opcional). Cada etapa debe poder **fallar** y bloquear el merge.
11. CD corre solo en push a `main`: build → deploy → **verificación con `curl -f`** a la URL de producción.
12. El pipeline completo debe durar **< 5 min**. Usa caché de npm y de Docker (buildx/GHA cache) cuando ayude.
13. Fija TODAS las actions por **SHA completo de commit (40 caracteres)** con la versión en un comentario (`uses: actions/checkout@<sha40> # v4.x.y`), nunca solo por tag: los tags se pueden reescribir (ataque a trivy-action, marzo 2026). Si no puedes verificar un SHA con certeza, no lo inventes: detente y repórtalo. Permisos mínimos en workflows (`permissions:` explícito, por defecto `contents: read`).
13b. Vercel: el deploy lo hace **solo** `cd.yml`. Credenciales únicamente como `${{ secrets.VERCEL_TOKEN }}`, `${{ secrets.VERCEL_ORG_ID }}`, `${{ secrets.VERCEL_PROJECT_ID }}`. **Nunca** commitear la carpeta `.vercel/` (va en `.gitignore` y `.dockerignore`). Nunca imprimir el token en logs. No usar AWS ni otro proveedor sin que el grupo lo decida.

### Docker (criterio C2: cada práctica que falta baja un nivel)
14. Dockerfile **multi-stage**, runtime con **usuario no root**, imagen final **liviana** (sin node_modules, sin código fuente, solo estáticos + servidor).
15. `.dockerignore` mantenido (node_modules, .git, .env*, tests, docs, etc.).
16. Debe levantar con **un solo comando** (`docker compose up --build`).

### Landing
17. El footer **siempre** muestra la versión desplegada (tag o SHA corto del commit), inyectada en build time (ej. `VITE_APP_VERSION` desde `GITHUB_SHA`). Nunca hardcodeada.
18. Contenido mínimo: nombre, propuesta de valor, servicios, contacto. Accesible y responsive, sin sobreingeniería.
19. Nada de datos falsos presentados como reales (cifras, clientes, testimonios). Usa contenido genérico y coherente con la empresa.

### General
20. Código y comentarios claros, comentarios en **español**. Todo lo que escribas debe poder explicarlo cualquier integrante en la defensa (C7): si algo no es obvio, coméntalo.
21. No agregar dependencias innecesarias. Cada dependencia nueva se justifica en el informe.
22. No tocar `docs/CONTEXTO_EVALUACION.md` salvo que el prompt lo pida.
23. Si algo es ambiguo, riesgoso o irreversible (borrar archivos, reescribir historial, cambiar plataforma), **pregunta antes**.
24. Uso de IA debe quedar **declarado en el README** (sección "Uso de IA"). Mantenla al día si tu tarea aporta algo relevante.
25. Después del **mié 9-dic 23:59**: no proponer ni preparar cambios a `main`. Solo la rama del feature dummy para la demo.

---

## 7. Definition of Done (por tarea)

- [ ] Trabajo en rama propia, nunca en `main`.
- [ ] `npm run lint`, `npm test` y `npm run build` pasan local (y `docker build` si aplica).
- [ ] Sin secretos en el diff (revisa el diff antes de commitear).
- [ ] README / CLAUDE.md actualizados si cambió cómo se ejecuta o se despliega algo.
- [ ] Informe entregado (sección 9) y guardado en `docs/informes/`.

---

## 8. Mapa pauta → dónde se cumple

| Criterio | Pts | Dónde vive en el repo |
|---|---|---|
| C1 Repo y ramas | 10 | Branch protection (GitHub), `develop`, README, commits de todos |
| C2 Docker | 15 | `Dockerfile`, `.dockerignore`, `docker-compose.yml` |
| C3 CI | 20 | `.github/workflows/ci.yml`, `tests/`, `eslint.config.js` + required checks |
| C4 CD | 20 | `.github/workflows/cd.yml`, GitHub Secrets, versión en footer, `curl -f` |
| C5 Demo | 15 | Pipeline rápido + feature dummy en rama |
| C6 Coherencia Eval 1 | 5 | README sección "Arquitectura y relación con Eval 1" |
| C7 Defensa | 15 | Que todos entiendan pipeline y Dockerfile (comentarios + informes) |

---

## 9. FORMATO OBLIGATORIO DEL INFORME (al final de cada tarea)

Entrega el informe en la respuesta **y** guárdalo en `docs/informes/AAAA-MM-DD_<tarea-corta>.md`:

```markdown
# Informe · <título de la tarea>
Fecha: AAAA-MM-DD · Rama: <rama> · Commits: <SHA cortos + mensajes>

## 1. Objetivo
Qué se pidió, en una o dos líneas.

## 2. Qué hice
Lista de cambios concretos, archivo por archivo.

## 3. Archivos creados / modificados / eliminados
| Archivo | Acción | Para qué |

## 4. Explicación técnica (para la defensa C7)
Cómo funciona lo que hice, explicado para que cualquier integrante lo pueda defender.
Si es un workflow o el Dockerfile: explicación paso a paso / línea por línea.

## 5. Verificación
Comandos que corrí y su resultado REAL (lint, test, build, docker build, etc.).
Si algo no lo pude verificar, lo digo explícitamente.

## 6. Criterios de la pauta impactados
C1..C7 y cómo aporta esta tarea.

## 7. Problemas, riesgos y decisiones tomadas
Qué falló, cómo se resolvió, supuestos que hice.

## 8. Acciones manuales pendientes para el humano
Ej.: crear secreto X en GitHub Secrets, activar regla de protección, aprobar PR.

## 9. Decisiones pendientes / preguntas
Lo que necesita definir el grupo o el chat planificador.

## 10. Siguiente paso sugerido
```

No inventes resultados: si un comando no se corrió o falló, el informe lo dice tal cual.
