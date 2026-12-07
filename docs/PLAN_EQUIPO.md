# Plan del equipo · Evaluación 2 · Grupo 10

> **Una persona = una tarea grande = un commit/PR propio.** Las 4 tareas son independientes: se hacen **al mismo tiempo y en cualquier orden**, sin esperar a nadie.
> Bastian (Integrante 1) junta todo y completa los puntos finales.

## Tareas

| Integrante | Tarea | Ficha (lo único que tiene que leer) |
|---|---|---|
| **2** | Integración Continua (CI) | `docs/tareas/integrante-2-ci.md` |
| **3** | Despliegue Continuo (CD) | `docs/tareas/integrante-3-cd.md` |
| **4** | Landing final + cambio de la demo | `docs/tareas/integrante-4-landing.md` |
| **5** | README final | `docs/tareas/integrante-5-readme.md` |
| **1 · Bastian** | Integración, producción y entrega | Este documento, sección "Puntos finales" |

Todos los integrantes 2 a 5 siguen además `docs/tareas/COMO_ENTREGAR.md` (preparar el PC, pegar el prompt, revisar, mandar el link).

**Plazo para los integrantes 2-5:** lunes 7-dic a las 18:00, mandar el link de su PR a Bastian.
**Todos:** jueves 10-dic, demo (expone todo el grupo; cada uno explica su tarea).

---

## Puntos finales (Integrante 1 · Bastian)

### F1 · Repartir (domingo en la noche)
- [ ] Mergear el PR con estos documentos.
- [ ] Mandar a cada integrante su ficha + `COMO_ENTREGAR.md` (link del repo o archivo por WhatsApp).
- [ ] Confirmar que los 4 aceptaron la invitación: `gh api repos/bortizp/faro-digital-landing/collaborators --jq '.[].login'`

### F2 · Vercel y secretos ✅ HECHO (dom 6-dic)
- [x] Docker instalado y `docker compose up --build` probado con Docker real (landing en :8080, healthcheck OK).
- [x] Cuenta Vercel Hobby, proyecto `faro-digital-landing` creado con `vercel link`, **sin Git conectado** (Vercel → Settings → Git vacío).
- [x] Secretos en GitHub: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (los dos IDs se cargan leyendo `.vercel/project.json`, nunca a mano).
- [x] Variable `PROD_URL` = `https://faro-digital-landing.vercel.app`.
- [ ] Confirmar en Vercel → proyecto → Domains que ese dominio está asignado al proyecto.
- [ ] El token vence a los 30 días: no hay que renovarlo para la demo.

> Lecciones: (1) en Hobby el único scope es el personal, aunque tenga otro nombre; (2) responder **no** a "Connect Git repository"; (3) nunca pegar valores de ejemplo en `gh secret set`: verificar con `gh variable get` y `gh secret list`.

### F3 · Juntar los PR en `develop` (cuando lleguen los links)
**Orden: el CI primero.**
- [ ] **PR del CI (Int. 2):** revisar → Approve → Merge (*Create a merge commit*).
- [ ] Ruleset `proteger-main` → ✅ *Require status checks to pass* → agregar los 4 checks: `Lint (ESLint)`, `Tests (Vitest)`, `Auditoría (npm audit)`, `Docker build + Trivy` → Save.
- [ ] En cada PR restante, botón **Update branch** para que corra el CI. Esperar ✅.
- [ ] **PR landing (Int. 4):** revisar en el navegador → Approve → Merge.
- [ ] **PR CD (Int. 3):** revisar que no haya ningún valor secreto en el YAML (solo `secrets.*` y `vars.PROD_URL`) → Approve → Merge.
- [ ] **PR README (Int. 5):** Approve → Merge.
- [ ] Pegar los informes de cada PR en el chat planificador si algo se ve raro.

### F4 · Ajustes finales en `develop` (rama `chore/ajustes-finales`)
- [ ] README: confirmar la URL (quitar `<!-- CONFIRMAR URL -->`) y completar los nombres del equipo.
- [ ] Probar con **Docker** (no Podman) `docker compose up --build` → http://localhost:8080 muestra la landing y `Versión: local`.
- [ ] PR → merge a `develop`.

### F5 · Producción
- [ ] `gh pr create --base main --head develop --title "release: primera versión en producción" --body "Integra CI, CD, landing y README."`
- [ ] Esperar los 4 checks en ✅.
- [ ] Pedir a **cualquier integrante** que apruebe (link del PR → Files changed → Review changes → Approve → Submit).
- [ ] Merge (*Create a merge commit*).
- [ ] Actions → workflow CD en ✅ (deploy + verificación).
- [ ] Abrir la URL en **incógnito**: HTTPS, landing correcta, footer con el SHA corto del merge.
  Si pide login de Vercel: Settings → Deployment Protection → desactivar para producción y re-ejecutar el CD.
- [ ] Sincronizar `develop` con `main`:
  ```bash
  git switch main && git pull && git switch develop && git pull && git merge main && git push
  ```
- [ ] Repo → Insights → Contributors: aparecen **los 5**.

### F6 · Entrega (a más tardar martes, límite miércoles 9-dic 23:59)
- [ ] Subir a la plataforma del curso: link del repo + URL de producción.

### F7 · Ensayo (martes, todos, 1 hora en llamada)
- [ ] Cada integrante explica su tarea con su informe (`docs/informes/`).
- [ ] Todos repasan el pipeline y el Dockerfile (cualquiera puede ser preguntado).
- [ ] 1 ensayo completo cronometrado de la demo usando `docs/DEMO_CAMBIO_DUMMY.md` (con otro texto de banner). Después, sincronizar `develop` con `main`.
- [ ] Guardar capturas de una ejecución exitosa de CI y CD (plan B), fuera del repo.
- [ ] Miércoles 23:59: nadie toca `main` hasta la demo.

---

## Guion de la demo (jueves, 10 min)

| Min | Bloque | Quién | Qué |
|---|---|---|---|
| 0-1 | Contexto | Int. 5 | Empresa, URL, diagrama del pipeline (README) |
| 1-2,5 | Repositorio | Int. 1 | Ruleset de `main`, estructura, Dockerfile |
| 2,5-4 | Cambio y PR | Int. 4 | Banner en `develop` + PR a `main` (`docs/DEMO_CAMBIO_DUMMY.md`) |
| 4-6 | CI en vivo | Int. 2 | Explica los 4 checks mientras corren |
| 6-7 | Aprobación y merge | Int. 3 aprueba, Int. 1 mergea | Approve + merge |
| 7-9 | Despliegue | Int. 3 | Workflow CD y URL con el SHA nuevo |
| 9-10 | Cierre | Int. 5 | Costo ($0) y qué mejorarían |

**Plan B:** si GitHub o Vercel fallan por causas externas, mostrar las capturas guardadas.
