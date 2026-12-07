# Cómo hacer y entregar tu tarea (para todos, sepas o no programar)

Tu tarea la escribe **Claude Code** (la IA). Tú solo: preparas tu PC una vez, le pegas el prompt de tu ficha, revisas que todo salga bien y mandas el link a Bastian. **Nada más.**

## A. Preparar tu PC (una sola vez, 20 min)

1. Instala: **Git** (https://git-scm.com), **GitHub CLI** (https://cli.github.com), **Node.js 22** (https://nodejs.org) y **Claude Code**.
   En Windows, usa siempre la terminal **Git Bash**.
2. Acepta la invitación al repo que te llegó por correo de GitHub.
3. Dile a Git quién eres. **El email TIENE que ser el de tu cuenta de GitHub** (GitHub → Settings → Emails), si no, tu trabajo no cuenta como tuyo:
   ```bash
   git config --global user.name "Tu Nombre Apellido"
   git config --global user.email "tu-email-de-github@ejemplo.com"
   ```
4. Inicia sesión en GitHub:
   ```bash
   gh auth login
   ```
   Responde: GitHub.com → HTTPS → Yes → Login with a web browser.
5. Descarga el proyecto:
   ```bash
   gh repo clone bortizp/faro-digital-landing
   cd faro-digital-landing
   npm ci
   npm test
   ```
   Si al final dice que los tests pasan (`passed`), estás listo.

## B. Hacer tu tarea (30-60 min)

1. Abre la terminal **dentro de la carpeta `faro-digital-landing`** y actualiza:
   ```bash
   git switch develop
   git pull
   ```
2. Abre Claude Code en esa misma carpeta:
   ```bash
   claude
   ```
3. Abre **tu ficha** (`docs/tareas/integrante-X-....md`), copia el bloque **PROMPT** completo y pégalo en Claude Code.
4. Si Claude Code te pide permiso para ejecutar comandos, acepta (lee lo que va a hacer; si ves algo como borrar cosas fuera del proyecto, di que no y avisa a Bastian).
5. Espera a que termine. Al final te muestra:
   - un **informe** (también queda guardado en `docs/informes/`),
   - el **link de tu Pull Request**.

## C. Revisar antes de entregar (5 min)

Haz las pruebas de la sección **"Pruebas que tienes que hacer"** de tu ficha. Además, siempre:

```bash
git log -3 --format='%an <%ae>  %s'
```
Tiene que salir **tu nombre y tu email de GitHub**. Si sale otro, avisa a Bastian antes de seguir.

## D. Entregar

Manda por WhatsApp a Bastian: **"Listo, mi PR: <link>"**.

**Ahí terminaste.** Bastian revisa, aprueba y junta todo. Solo tienes que:
- leer tu informe para poder explicar tu parte en la presentación,
- estar disponible el día de la demo (jueves 10-dic), porque **expone todo el grupo**.

## Reglas que no se pueden romper

- No trabajes en el PC de otra persona (tu commit quedaría a su nombre).
- No subas nunca contraseñas, tokens ni archivos `.env`.
- No hagas merge tú mismo: eso lo hace Bastian.
- Si algo falla y no entiendes el error, **no improvises**: copia el error y mándaselo a Bastian.
