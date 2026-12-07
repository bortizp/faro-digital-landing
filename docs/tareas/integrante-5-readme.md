# Tarea Integrante 5 · README final (documentación del proyecto)

**Rama:** `docs/readme-final` · **Archivo principal:** `README.md` · **Puntaje que cubre:** C1 (README completo) y C6 (relación con Eval 1)
**Cómo trabajar y entregar:** `docs/tareas/COMO_ENTREGAR.md`

## Objetivo general
Escribir el **README**, la portada del repositorio que lee el profesor, con todo lo que pide la pauta.

## Objetivos específicos
1. Explicar cómo ejecutar el proyecto (con Docker y con npm).
2. Mostrar un **diagrama del pipeline** CI/CD.
3. Poner la **URL de producción**.
4. **Declarar el uso de IA** (obligatorio, si no, hay descuento).
5. Explicar la **relación con la arquitectura de la Evaluación 1** y justificar las diferencias (criterio C6).
6. Explicar el costo de la solución y qué se mejoraría.

## Contexto (en simple)
- El README es lo primero que ve el profe al abrir el repo. Si le falta un elemento, el criterio C1 baja.
- Los diagramas se hacen en **Mermaid**, un formato de texto que GitHub convierte en dibujo automáticamente.
- Tu tarea se puede hacer **al mismo tiempo** que las de los demás: el prompt ya trae el diseño del CI y del CD. Bastian ajusta los detalles al final si algo cambió.

## Lo que se entrega
- `README.md`
- `docs/informes/2026-12-07_readme.md` (informe)
- Un Pull Request hacia `develop`.

## Pruebas que tienes que hacer
1. Abre tu PR en el navegador → pestaña **Files changed** → en `README.md` presiona **"..." → View file**. Revisa que:
   - los **diagramas se vean como dibujos** (no como texto),
   - estén todas las secciones de la lista del prompt,
   - los enlaces a otros documentos funcionen (haz clic en algunos).
2. El informe trae un checklist de la pauta: todo debe estar marcado.
3. `git log -3 --format='%an <%ae>  %s'` muestra tu nombre.

## Qué tienes que saber explicar en la presentación
Tú abres y cierras la demo: presentas la empresa, la URL y el diagrama del pipeline (minuto 0-1), y al final el costo y qué mejorarían (minuto 9-10). Lee también `docs/ARQUITECTURA.md`.

## PROMPT (copiar completo en Claude Code)

```text
Lee CLAUDE.md completo, docs/CONTEXTO_EVALUACION.md, docs/ARQUITECTURA.md, Dockerfile, docker-compose.yml, package.json y los informes de docs/informes/ antes de empezar. Si en `develop` ya existen .github/workflows/ci.yml, .github/workflows/cd.yml o vercel.json, léelos y úsalos como fuente de verdad. Respeta todas las reglas duras.

0. Ejecuta `git config user.name` y `git config user.email`. Si alguno está vacío, DETENTE y dime que lo configure. Repórtalos al inicio del informe. NO los modifiques.

TAREA: escribir el README.md FINAL. NO modificar código, workflows, Docker ni otros docs.

DISEÑO DEL PIPELINE (úsalo si los workflows aún no están en develop):
- CI (`.github/workflows/ci.yml`), en cada pull_request a main y develop, 4 jobs en paralelo: "Lint (ESLint)" (npm run lint), "Tests (Vitest)" (npm test), "Auditoría (npm audit)" (npm audit --audit-level=high), "Docker build + Trivy" (build de la imagen con la versión del commit, arranque y curl -f al contenedor, escaneo Trivy HIGH/CRITICAL). Actions fijadas por SHA. Los 4 son checks requeridos en main: uno en rojo bloquea el merge.
- CD (`.github/workflows/cd.yml`), en push a main: vercel pull → vercel build con VITE_APP_VERSION = SHA corto → vercel deploy --prebuilt --prod → verificación con curl -fsS a la URL de producción comprobando que el HTML trae el SHA. Secretos: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID. Variable: PROD_URL.
- main protegida por ruleset: sin push directo, PR obligatorio, 1 aprobación, checks requeridos. Trabajo en develop y feature/*.

1. Rama: desde `develop` actualizado (git pull), crea `docs/readme-final`.

2. README.md en español, claro y escaneable, con ESTAS secciones en este orden:
   1. Título, descripción en 2-3 líneas y badges de GitHub Actions de los workflows CI y CD del repo bortizp/faro-digital-landing.
   2. URL de producción: https://faro-digital-landing.vercel.app con un comentario HTML <!-- CONFIRMAR URL --> al lado.
   3. La empresa: El Faro Digital, diario en línea, ~1M visitas/mes, picos impredecibles, presupuesto mensual 1.000.
   4. Cómo ejecutar: con Docker (`docker compose up --build` → http://localhost:8080) y con npm (dev, build, preview). Requisitos.
   5. Scripts disponibles (tabla).
   6. Pipeline CI/CD: diagrama mermaid del flujo completo (rama → PR → CI con sus 4 jobs → aprobación → merge a main → CD → verificación → producción) y tabla de cada job/etapa: qué hace y qué lo hace fallar.
   7. Flujo de ramas y protección de main. Enlace a docs/GUIA_EQUIPO_GIT.md.
   8. Contenedor Docker: las 5 buenas prácticas y cómo se cumplen (multi-stage, no root, .dockerignore, imagen liviana con su tamaño real según los informes, un solo comando).
   9. Versión visible: cómo llega el SHA del commit al footer.
   10. Secretos: nombres de secretos y variables (NUNCA valores) y dónde viven.
   11. Arquitectura y relación con la Evaluación 1 (C6): resumen de docs/ARQUITECTURA.md, diagrama mermaid simplificado, tabla de diferencias con justificación (costo, tiempo, alcance) y por qué Vercel.
   12. Costo: actual $0 (Vercel Hobby + GitHub Actions en repo público). NO inventes cifras de escalamiento: si las mencionas, di que deben validarse con la calculadora oficial del proveedor.
   13. Qué mejoraríamos (docs/ARQUITECTURA.md §5).
   14. Uso de IA (obligatorio): se usó Claude (chat como planificador/investigador y Claude Code como implementador), supervisado por el equipo; cada integrante revisó su parte y puede explicarla; los informes están en docs/informes/.
   15. Equipo: tabla Integrante 1 a 5 con rol (1: integración y repositorio, 2: CI, 3: CD, 4: landing, 5: documentación) y placeholders <!-- COMPLETAR NOMBRE -->.
   16. Estructura del repositorio (árbol).

3. Verifica que los enlaces internos apunten a archivos existentes y que los diagramas mermaid tengan sintaxis válida.

4. Commits con Conventional Commits en español. Push y abre PR hacia `develop` con `gh pr create` (título "docs: readme final del proyecto"). NO hagas merge.

5. INFORME (formato sección 9 de CLAUDE.md) en docs/informes/2026-12-07_readme.md (commit y push), con un checklist de cómo el README cumple lo que pide la pauta (cómo ejecutar, diagrama del pipeline, URL de producción, declaración de uso de IA, relación con Eval 1).

6. Al terminar, muéstrame: el link del PR y la lista de secciones del README.
```
