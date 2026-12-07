# Guía de trabajo en equipo con Git y GitHub

> Para todos los integrantes del Grupo 10, especialmente si nunca han trabajado con Git en equipo.
> Repo: **https://github.com/bortizp/faro-digital-landing**
> Lee esta guía completa una vez. Después usa el **machete** del final.

---

## 0. La idea en 1 minuto

- **Git** guarda el historial de cambios del proyecto en tu computador.
- **GitHub** es donde está la copia compartida del proyecto. Todos suben y bajan cambios de ahí.
- Una **rama** (branch) es una copia paralela del proyecto donde trabajas sin molestar a nadie.
- Un **commit** es una "foto" de tus cambios con un mensaje que dice qué hiciste.
- Un **Pull Request (PR)** es pedirle al equipo: "revisen mis cambios y júntenlos con el proyecto".

### Las ramas de este proyecto

```
main      → PRODUCCIÓN. Lo que está acá se publica en internet. NADIE escribe directo acá.
develop   → Integración. Acá se juntan los trabajos de todos antes de ir a main.
tu-rama   → Tu espacio de trabajo (ej. feature/contenido-landing). Sale de develop.
```

El camino de un cambio siempre es:

```
tu-rama  ──PR + aprobación──▶  develop  ──PR + aprobación + checks verdes──▶  main  ──▶  producción
```

> ⚠️ **Por qué importa:** la pauta exige que **cada integrante tenga commits propios** (criterio C1). Si no trabajas con tu propia cuenta, para el profe **no hiciste nada**.

---

## 1. Configuración inicial (se hace UNA sola vez)

### 1.1 Instala las herramientas

| Herramienta | Para qué | Dónde |
|---|---|---|
| Git | Control de versiones | https://git-scm.com/downloads (en Windows instala **Git for Windows**, trae "Git Bash") |
| GitHub CLI (`gh`) | Crear PR desde la terminal y loguearse fácil | https://cli.github.com |
| Node.js 22 | Correr el proyecto, lint y tests | https://nodejs.org (versión 22 LTS) |
| Docker | Levantar la landing en contenedor | Docker Desktop (Windows/Mac) o Docker Engine (Linux) |
| Editor | Editar código | VS Code u otro |

Comprueba que todo quedó instalado (en Windows usa **Git Bash**):

```bash
git --version
gh --version
node -v      # debe decir v22.algo
docker --version
```

### 1.2 Acepta la invitación al repo

Te llegó un correo de GitHub: **"bortizp invited you to collaborate"** → **Accept invitation**.
Si no te llegó, revisa https://github.com/notifications o pídele a Bastian que te reenvíe la invitación.

### 1.3 Dile a Git quién eres (MUY importante)

```bash
git config --global user.name "Tu Nombre Apellido"
git config --global user.email "el-mismo-email-de-tu-cuenta-github@ejemplo.com"
```

El email **tiene que ser uno que esté en tu cuenta de GitHub** (GitHub → foto arriba a la derecha → Settings → Emails).
Si pones otro email, tus commits aparecen como de un desconocido y **no cuentan como tuyos**.

> Si en GitHub tienes activado "Keep my email addresses private", usa el email que GitHub te muestra ahí, del estilo `12345678+tuusuario@users.noreply.github.com`.

Verifica:

```bash
git config --global user.name
git config --global user.email
```

### 1.4 Inicia sesión en GitHub desde la terminal

```bash
gh auth login
```

Responde: **GitHub.com** → **HTTPS** → **Yes** (autenticar Git) → **Login with a web browser**.
Copia el código que aparece, presiona Enter, pégalo en el navegador y autoriza.

### 1.5 Descarga (clona) el proyecto

Ubícate en la carpeta donde quieras tener el proyecto y ejecuta:

```bash
gh repo clone bortizp/faro-digital-landing
cd faro-digital-landing
npm ci
```

`npm ci` instala las dependencias. Si termina sin errores, estás listo.

Comprueba que todo funciona:

```bash
npm run lint
npm test
```

---

## 2. Flujo de trabajo diario (siempre igual)

### Paso 1 · Actualiza `develop` antes de empezar

```bash
git switch develop
git pull
```

> Esto baja lo último que subieron tus compañeros. **Hazlo SIEMPRE antes de crear una rama nueva.**

### Paso 2 · Crea tu rama

```bash
git switch -c feature/nombre-corto-de-tu-tarea
```

Nombres de rama según el tipo de trabajo:

| Prefijo | Cuándo | Ejemplo |
|---|---|---|
| `feature/` | Algo nuevo en la landing | `feature/seccion-servicios` |
| `fix/` | Arreglar un error | `fix/footer-version` |
| `ci/` | Workflows de GitHub Actions | `ci/pipeline-pr` |
| `docs/` | README o documentación | `docs/readme-pipeline` |
| `test/` | Agregar pruebas | `test/contacto` |

Sin espacios, sin tildes, sin ñ, todo en minúsculas y con guiones.

### Paso 3 · Trabaja y revisa tus cambios

Edita los archivos. Cada cierto rato mira qué cambiaste:

```bash
git status        # qué archivos cambiaron
git diff          # qué líneas cambiaron exactamente
```

Antes de hacer commit, comprueba que nada esté roto:

```bash
npm run lint
npm test
```

Si alguno falla, **arréglalo antes de seguir**. En GitHub va a fallar igual y no te van a dejar hacer merge.

### Paso 4 · Haz commit

```bash
git add ruta/del/archivo1 ruta/del/archivo2
git status        # revisa que esté agregado SOLO lo que querías
git commit -m "feat: agrega sección de servicios"
```

> 🛑 **Antes de cada commit revisa `git status`.** Nunca subas archivos `.env`, la carpeta `.vercel/`, tokens, claves ni contraseñas. **Un secreto subido al repo nos baja el criterio C4 completo (hasta 20 puntos).** Si te pasa, avisa al tiro al grupo: no basta con borrarlo, hay que cambiar ese secreto.

#### Cómo escribir el mensaje del commit

Formato: `tipo: qué hiciste` (en minúscula, en español, corto).

| Tipo | Cuándo | Ejemplo |
|---|---|---|
| `feat` | Algo nuevo | `feat: agrega banner de noticias` |
| `fix` | Arreglo | `fix: corrige enlace de contacto` |
| `test` | Pruebas | `test: agrega prueba del footer` |
| `docs` | Documentación | `docs: agrega diagrama del pipeline` |
| `ci` | GitHub Actions | `ci: agrega job de auditoría` |
| `build` | Docker o dependencias | `build: optimiza dockerfile` |
| `chore` | Mantenimiento | `chore: actualiza dependencias` |

Mejor varios commits chicos que uno gigante.

### Paso 5 · Sube tu rama a GitHub

La primera vez:

```bash
git push -u origin feature/nombre-corto-de-tu-tarea
```

Las siguientes veces, basta con:

```bash
git push
```

### Paso 6 · Abre el Pull Request hacia `develop`

```bash
gh pr create --base develop
```

Te va a preguntar el título (usa el mismo formato del commit) y una descripción (qué hiciste y cómo probarlo).

También se puede hacer por la web: entra al repo, aparece un botón amarillo **"Compare & pull request"**.

> ⚠️ **Revisa que diga `base: develop`**, NO `base: main`. Solo el PR final de integración va a `main`.

Después, en la página del PR, a la derecha, en **Reviewers**, elige a un compañero.

### Paso 7 · Espera los checks y la aprobación

- Abajo en el PR aparecen los **checks** (lint, tests, auditoría, Docker). Tienen que quedar en ✅ verde.
- Si alguno queda en ❌ rojo: haz clic en **Details**, lee el error, arréglalo en tu rama, haz commit y `git push`. El PR se actualiza solo.
- Un compañero tiene que **aprobar**.

### Paso 8 · Merge

Cuando tengas checks verdes y aprobación:

1. En el PR, botón verde **Merge pull request** → elige **Create a merge commit**.
2. **Confirm merge**.
3. Botón **Delete branch** (borra tu rama en GitHub, ya no sirve).

Y en tu computador:

```bash
git switch develop
git pull
git branch -d feature/nombre-corto-de-tu-tarea
```

¡Listo! Para la siguiente tarea vuelve al **Paso 1**.

---

## 3. Cómo revisar y aprobar el PR de un compañero

La demo exige que **otro integrante** apruebe el PR. Practíquenlo desde ya.

1. Entra al PR (te llega un correo, o en el repo → pestaña **Pull requests**).
2. Pestaña **Files changed**: lee los cambios. Si algo no se entiende, haz clic en el `+` al lado de la línea y deja un comentario.
3. Botón **Review changes** (arriba a la derecha):
   - **Approve** → si está bien.
   - **Request changes** → si hay que corregir algo (explica qué).
   - **Comment** → solo para preguntar.
4. **Submit review**.

Desde la terminal también se puede:

```bash
gh pr list                 # ver PR abiertos y su número
gh pr checkout 5           # bajar el PR número 5 para probarlo en tu PC
gh pr review 5 --approve   # aprobar el PR número 5
```

> No apruebes a ciegas: en la defensa (C7) el profe puede preguntarte por cualquier parte del pipeline o del Dockerfile.

---

## 4. Situaciones comunes

### "Mientras trabajaba, alguien mergeó cosas a develop"

Trae esos cambios a tu rama:

```bash
git switch develop
git pull
git switch feature/tu-rama
git merge develop
git push
```

### "Me salió un CONFLICTO"

Pasa cuando tú y otra persona cambiaron las mismas líneas. Git te muestra algo así en el archivo:

```
<<<<<<< HEAD
lo que escribiste tú
=======
lo que escribió tu compañero
>>>>>>> develop
```

1. Abre el archivo y deja la versión correcta (puede ser una, la otra o una mezcla).
2. Borra las líneas `<<<<<<<`, `=======` y `>>>>>>>`.
3. Guarda y ejecuta:

```bash
git add archivo-que-arreglaste
git commit -m "fix: resuelve conflicto con develop"
git push
```

Si es en `package-lock.json` o no entiendes el conflicto: **no improvises, pregunta en el grupo.**

### "Hice commit en develop o main por error (y no he hecho push)"

```bash
git switch -c feature/rescate        # crea una rama con tus cambios
git switch develop
git reset --hard origin/develop      # deja develop igual que en GitHub
git switch feature/rescate           # sigue trabajando acá
```

### "Quiero deshacer cambios que todavía no guardo en commit"

```bash
git restore nombre-del-archivo    # vuelve el archivo a como estaba en el último commit
```

### "Me equivoqué en el mensaje del último commit (y no he hecho push)"

```bash
git commit --amend -m "feat: el mensaje correcto"
```

---

## 5. Errores típicos y qué significan

| Mensaje | Qué pasa | Solución |
|---|---|---|
| `GH013: Repository rule violations` / `Changes must be made through a pull request` | Intentaste hacer push a `main` | Es correcto que falle. Trabaja en tu rama y abre un PR |
| `rejected ... (fetch first)` o `non-fast-forward` | En GitHub hay cambios que tú no tienes | `git pull` y después `git push` |
| `Your local changes would be overwritten` | Tienes cambios sin commit y quieres cambiar de rama | Haz commit de tus cambios o usa `git stash` (guarda temporal) y después `git stash pop` |
| `Permission denied` / `403` | No aceptaste la invitación o no hiciste login | Acepta la invitación y ejecuta `gh auth login` |
| `npm ci` falla | Node no es versión 22 o el lockfile cambió | `node -v`; si no es 22, instálalo; después `git pull` y `npm ci` |
| El check **Lint** está en rojo | Hay errores de estilo en el código | Corre `npm run lint` en tu PC y corrige lo que diga |
| El check **Tests** está en rojo | Rompiste algo o un test | Corre `npm test` en tu PC |
| Mis commits salen con un ícono gris y no con mi foto | El email de Git no está en tu cuenta de GitHub | Revisa el paso 1.3 |

---

## 6. Si usas Claude Code

1. Abre Claude Code **dentro de la carpeta del repo** (donde está `CLAUDE.md`). Claude Code lee ese archivo con las reglas del proyecto.
2. Antes de darle la tarea, asegúrate de estar en `develop` actualizado (Paso 1).
3. Pégale el prompt que preparó el chat planificador.
4. Al terminar, **lee el informe completo** (queda en `docs/informes/`). Tienes que poder explicar lo que se hizo: en la defensa no vale decir "lo hizo la IA".
5. Antes del push, revisa tú mismo: `git log --oneline -5` y `git diff develop --stat`.
6. Comprueba que los commits salen a **tu nombre**: `git log -3 --format='%an <%ae>'`.

---

## 7. Las 10 reglas de oro

1. **Nunca** trabajes directo en `main` ni en `develop`. Siempre en tu rama.
2. **Siempre** `git pull` en `develop` antes de crear una rama.
3. **Una tarea = una rama = un PR.**
4. Corre `npm run lint` y `npm test` **antes** de hacer push.
5. **Jamás** subas `.env`, tokens, claves ni contraseñas. Revisa `git status` antes de cada commit.
6. Nunca uses `git push --force` en ramas compartidas.
7. Los PR van a `develop`. A `main` solo va el PR de integración, cuando el grupo lo decida.
8. No hagas merge de tu PR sin la aprobación de un compañero.
9. Si algo se ve raro o no entiendes un error, **pregunta antes de "arreglarlo"**.
10. Después del **miércoles 9-dic a las 23:59** no se toca `main` hasta la demo.

---

## 8. Machete (resumen de comandos)

```bash
# ── Empezar una tarea ──────────────────────────────
git switch develop
git pull
git switch -c feature/mi-tarea

# ── Mientras trabajo ───────────────────────────────
git status
git diff
npm run lint
npm test

# ── Guardar y subir ────────────────────────────────
git add archivo1 archivo2
git status
git commit -m "feat: describe el cambio"
git push -u origin feature/mi-tarea    # la primera vez
git push                               # las siguientes

# ── Pedir revisión ─────────────────────────────────
gh pr create --base develop

# ── Revisar a un compañero ─────────────────────────
gh pr list
gh pr checkout <número>
gh pr review <número> --approve

# ── Después del merge ──────────────────────────────
git switch develop
git pull
git branch -d feature/mi-tarea
```
