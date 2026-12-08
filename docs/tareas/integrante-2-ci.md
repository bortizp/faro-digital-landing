# Tarea Integrante 2 · Integración Continua (CI)

**Rama:** `ci/pipeline-pr` · **Archivo principal:** `.github/workflows/ci.yml` · **Puntaje que cubre:** C3 (20 pts, el criterio más pesado)
**Cómo trabajar y entregar:** `docs/tareas/COMO_ENTREGAR.md`

## Objetivo general
Que cada vez que alguien proponga un cambio (Pull Request), GitHub revise el proyecto automáticamente y **bloquee** el cambio si algo está mal.

## Objetivos específicos
1. Revisar el estilo del código (linter) en cada PR.
2. Ejecutar las pruebas automáticas (mínimo 3; ya hay 16) en cada PR.
3. Auditar las dependencias y fallar si hay vulnerabilidades altas o críticas.
4. Construir la imagen Docker, comprobar que arranca y escanearla con Trivy.
5. Que cada revisión aparezca como un "check" separado y que tarde menos de 5 minutos.

## Contexto (en simple)
- **CI = un robot de GitHub** que, en cada PR, descarga el proyecto y corre revisiones. Si alguna falla, el PR queda con una ❌ y no se puede juntar con `main`.
- El robot se programa con un archivo `.yml` dentro de `.github/workflows/`. Ese archivo lo escribe Claude Code.
- **Detalle de seguridad:** en marzo de 2026 hackearon la herramienta Trivy en GitHub y la usaron para robar contraseñas. Por eso el prompt obliga a "fijar" cada herramienta por un código único (SHA) y no por su nombre de versión. Esto es un buen punto para la defensa.

## Lo que se entrega
- `.github/workflows/ci.yml`
- `docs/informes/2026-12-07_ci.md` (informe)
- Un Pull Request hacia `develop`.

## Pruebas que tienes que hacer
1. Abre el link de tu PR en el navegador. Abajo deben aparecer **4 checks**: `Lint (ESLint)`, `Tests (Vitest)`, `Auditoría (npm audit)`, `Docker build + Trivy`, todos con ✅ verde.
2. En el informe, sección "Verificación", deben aparecer links a ejecuciones donde el CI **falló a propósito** (lint roto y test roto) y luego volvió a verde.
3. Pestaña **Actions** del repo → abre la última ejecución → revisa que el total sea **menos de 5 minutos**.
4. `git log -3 --format='%an <%ae>  %s'` muestra tu nombre.

## Qué tienes que saber explicar en la presentación
Qué hace cada uno de los 4 checks, qué lo hace fallar, por qué un check rojo bloquea el merge y por qué las actions están fijadas por SHA.

## PROMPT (copiar completo en Claude Code)

```text
Lee CLAUDE.md completo, docs/CONTEXTO_EVALUACION.md y docs/ARQUITECTURA.md antes de empezar. Respeta todas las reglas duras.

0. Ejecuta `git config user.name` y `git config user.email`. Si alguno está vacío, DETENTE y dime que lo configure. Repórtalos al inicio del informe. NO los modifiques.

TAREA: crear el workflow de Integración Continua (.github/workflows/ci.yml). NO crear el workflow de CD. NO modificar README.md, código de la landing ni Docker.

1. Rama: desde `develop` actualizado (git pull), crea `ci/pipeline-pr`.

2. Disparadores: `pull_request` hacia `main` y `develop`, y `workflow_dispatch`.
   - `permissions: contents: read` a nivel de workflow.
   - `concurrency` por rama con `cancel-in-progress: true`.
   - Sin secretos.

3. Jobs SEPARADOS y en paralelo, con estos ids y nombres EXACTOS (otros documentos dependen de ellos):
   - `lint`   → name: "Lint (ESLint)"
   - `test`   → name: "Tests (Vitest)"
   - `audit`  → name: "Auditoría (npm audit)"
   - `docker` → name: "Docker build + Trivy"
   Cada job de Node: checkout, setup-node con Node 22 y cache npm, `npm ci`, y su comando (`npm run lint` / `npm test` / `npm run audit`).

4. Job docker:
   - Versión corta (7 caracteres) de github.event.pull_request.head.sha, o de github.sha si es workflow_dispatch.
   - docker/setup-buildx-action + docker/build-push-action: push: false, load: true, tag faro-landing:ci, build-arg VITE_APP_VERSION=<versión corta>, caché type=gha.
   - Verifica que la imagen arranca: docker run -d -p 8080:8080, espera con reintentos y límite de tiempo, `curl -f http://localhost:8080` y comprueba que el HTML contiene la versión corta. Detén el contenedor.
   - Trivy sobre faro-landing:ci: severidades HIGH,CRITICAL, ignore-unfixed: true, exit-code 1.

5. SEGURIDAD DE LA CADENA DE SUMINISTRO (obligatorio):
   - TODAS las actions fijadas por SHA COMPLETO de commit con comentario de versión (ej. `uses: actions/checkout@<sha40> # v4.x.y`).
   - Trivy: en marzo de 2026 aquasecurity/trivy-action sufrió un ataque que reescribió sus tags con malware (GHSA-69fq-xp46-6x23 / CVE-2026-33634). Investiga en la fuente oficial (advisory de GitHub y releases de aquasecurity) la versión segura vigente de trivy-action y del binario trivy; fija la action por SHA y fija la versión del binario (NO "latest"). Documenta de dónde sacaste cada SHA.
   - Si no puedes verificar un SHA con certeza, NO lo inventes: detente y repórtalo.

6. Valida el YAML con actionlint (instálalo si no está) y corrige lo que reporte.

7. Objetivo: CI completo en menos de 5 minutos.

8. Commits atómicos con Conventional Commits en español. Push de la rama y abre PR hacia `develop` con `gh pr create` (título "ci: agrega workflow de integración continua"). NO hagas merge.

9. Prueba que el CI FALLA cuando debe: con commits temporales en la rama, rompe a propósito (a) una regla de lint y (b) un test; confirma que cada job queda en rojo; luego revierte con `git revert` (NO force push) y confirma que todo vuelve a verde. Guarda los links de esas ejecuciones.

10. INFORME (formato sección 9 de CLAUDE.md) en docs/informes/2026-12-07_ci.md (commit y push), con: explicación del ci.yml línea por línea en lenguaje simple (lo debe entender alguien que no programa), tiempo real de cada job, links de las ejecuciones fallidas y exitosas, y la lista EXACTA de nombres de los checks como aparecen en GitHub.

11. Al terminar, muéstrame: el link del PR, el estado de los 4 checks y un resumen de 5 líneas de lo que hiciste.
```
