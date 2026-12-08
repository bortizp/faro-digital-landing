# Tarea Integrante 3 · Despliegue Continuo (CD)

**Rama:** `ci/deploy-vercel` · **Archivos principales:** `.github/workflows/cd.yml` y `vercel.json` · **Puntaje que cubre:** C4 (20 pts)
**Cómo trabajar y entregar:** `docs/tareas/COMO_ENTREGAR.md`

## Objetivo general
Que cada vez que se junte un cambio en `main`, la página se publique **sola** en internet (Vercel), con HTTPS, y que GitHub compruebe que quedó funcionando.

## Objetivos específicos
1. Publicar automáticamente en Vercel al hacer merge en `main`, sin pasos manuales.
2. Mostrar en el pie de página la versión publicada (código corto del commit).
3. Usar las contraseñas (secretos) **solo** desde GitHub Secrets, nunca escritas en archivos.
4. Verificar después de publicar que la página responde y muestra la versión nueva.
5. Configurar Vercel para que no publique por su cuenta ni guarde en caché la página principal.

## Contexto (en simple)
- **CD = otro robot de GitHub** que se activa cuando algo llega a `main` y sube la página a **Vercel** (un servicio gratis que la publica en internet con HTTPS).
- Para entrar a Vercel el robot necesita un **token** (una contraseña). Bastian ya lo guardó en **GitHub Secrets**, que es una caja fuerte del repo. **Tú no lo necesitas ni lo vas a ver.** El archivo solo dice "usa el secreto VERCEL_TOKEN".
- Un token escrito en el repo nos baja el criterio C4 completo. Por eso la prueba 2 es obligatoria.
- Este robot **no se puede probar hasta que llegue a `main`**; lo prueba Bastian al final. Por eso Claude Code lo valida con `actionlint`.

## Lo que se entrega
- `.github/workflows/cd.yml`
- `vercel.json`
- `docs/informes/2026-12-07_cd.md` (informe)
- Un Pull Request hacia `develop`.

## Pruebas que tienes que hacer
1. En el informe debe decir que **actionlint pasó sin errores**.
2. **Búsqueda de secretos:** en la terminal ejecuta
   ```bash
   git diff develop --stat
   git grep -n -i -E "token|secret|password" -- .github vercel.json
   ```
   Lo único que puede aparecer es `secrets.VERCEL_TOKEN`, `secrets.VERCEL_ORG_ID`, `secrets.VERCEL_PROJECT_ID` (nombres, nunca valores raros largos).
3. En tu PR deben aparecer los checks en ✅ (si el CI de Integrante 2 ya está en `develop`).
4. `git log -3 --format='%an <%ae>  %s'` muestra tu nombre.

## Qué tienes que saber explicar en la presentación
Qué pasa cuando se hace merge en `main`, dónde están los secretos y por qué ahí, cómo llega la versión al pie de página y qué comprueba la verificación final con `curl`.

## PROMPT (copiar completo en Claude Code)

```text
Lee CLAUDE.md completo, docs/CONTEXTO_EVALUACION.md y docs/ARQUITECTURA.md antes de empezar. Respeta todas las reglas duras, en especial las de secretos.

0. Ejecuta `git config user.name` y `git config user.email`. Si alguno está vacío, DETENTE y dime que lo configure. Repórtalos al inicio del informe. NO los modifiques.

TAREA: crear el Despliegue Continuo a Vercel (.github/workflows/cd.yml y vercel.json). NO modificar ci.yml, README.md, código de la landing ni Docker.

YA CONFIGURADO POR EL DUEÑO DEL REPO (no lo crees, no lo pidas, no intentes leer sus valores):
- GitHub Secrets: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID.
- GitHub Variable: PROD_URL (URL pública de producción).
- Proyecto de Vercel NO conectado a la integración Git de Vercel.

1. Rama: desde `develop` actualizado (git pull), crea `ci/deploy-vercel`.

2. vercel.json en la raíz:
   - Desactiva los despliegues automáticos de la integración Git de Vercel (git.deploymentEnabled: false): el ÚNICO camino a producción es GitHub Actions.
   - Framework Vite, salida `dist`.
   - Cabeceras: /assets/* con caché larga e immutable; index.html sin caché; seguridad básica (X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, X-Frame-Options: DENY).
   - Verifica cada clave contra la documentación oficial de Vercel; no inventes claves.

3. .github/workflows/cd.yml:
   - Disparadores: `push` a `main` y `workflow_dispatch`.
   - `permissions: contents: read`.
   - `concurrency: group: produccion, cancel-in-progress: false`.
   - Un job con name "Deploy a producción (Vercel)", `environment` llamado `production` con url = vars.PROD_URL.
   - env del job: VERCEL_ORG_ID y VERCEL_PROJECT_ID desde secrets.
   - Pasos:
     a) checkout y setup-node (Node 22, cache npm).
     b) CLI de Vercel con versión FIJA (npm i -g vercel@<versión exacta>), no "latest".
     c) Versión corta: primeros 7 caracteres de github.sha.
     d) vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}
     e) vercel build --prod --token=... con VITE_APP_VERSION=<versión corta> como variable de entorno de ese paso.
     f) vercel deploy --prebuilt --prod --token=...
     g) Verificación: con reintentos (cada 5 s, máximo ~90 s), `curl -fsS` a vars.PROD_URL (NO a la URL única del deployment, que puede estar protegida) y comprobar que el HTML contiene la versión corta. Si no aparece a tiempo, el job FALLA.
     h) Escribir en $GITHUB_STEP_SUMMARY la URL de producción y la versión desplegada.
   - Nunca imprimir el token (sin `set -x`, sin echo de secrets).
   - TODAS las actions fijadas por SHA COMPLETO con comentario de versión. Si no puedes verificar un SHA, no lo inventes: repórtalo.

4. Valida con actionlint (instálalo si no está) y corrige. Verifica localmente que `VITE_APP_VERSION=abc1234 npm run build` deja "abc1234" en dist/index.html.

5. Este workflow no se puede ejecutar hasta que llegue a main: revisa dos veces la sintaxis y explica en el informe qué debe pasar en la primera ejecución y qué revisar si falla.

6. Antes de cada commit revisa el diff: ningún token, ID ni URL con credenciales en archivos. Solo `${{ secrets.* }}` y `${{ vars.PROD_URL }}`.

7. Commits atómicos con Conventional Commits en español. Push y abre PR hacia `develop` con `gh pr create` (título "ci: agrega despliegue continuo a vercel"). NO hagas merge.

8. INFORME (formato sección 9 de CLAUDE.md) en docs/informes/2026-12-07_cd.md (commit y push), con: explicación de cd.yml y vercel.json línea por línea en lenguaje simple (lo debe entender alguien que no programa), por qué el SHA del footer en producción será el del commit de merge en main, secretos/variables usados SIN valores, y checklist de la primera ejecución real.

9. Al terminar, muéstrame: el link del PR, el resultado de actionlint y un resumen de 5 líneas de lo que hiciste.
```
