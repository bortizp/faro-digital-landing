# Tarea Integrante 4 · Landing final y cambio de la demo

**Rama:** `feature/contenido-landing` · **Archivos principales:** `index.html`, `src/style.css`, `tests/` · **Puntaje que cubre:** requisito 1 de la pauta, C5 (demo)
**Cómo trabajar y entregar:** `docs/tareas/COMO_ENTREGAR.md`

## Objetivo general
Dejar la página de **El Faro Digital** en su versión final, clara y presentable, y dejar listo el cambio pequeño que se va a publicar en vivo el día de la demo.

## Objetivos específicos
1. Mejorar los textos de inicio, servicios y contacto para que suenen a un diario en línea real (sin inventar cifras ni clientes).
2. Sacar el formulario de contacto, que puede fallar en la demo, y dejar solo el enlace de correo.
3. Que se vea bien en celular y computador, y sea accesible.
4. Agregar al menos 2 pruebas automáticas nuevas.
5. Dejar escrito, paso a paso, el "cambio dummy" (un banner) que se agrega en vivo en la demo.

## Contexto (en simple)
- La página ya existe (la hizo Bastian). Tú la terminas.
- El pie de página muestra la "versión" (código del commit publicado). **No se toca:** hay pruebas que lo revisan.
- En la demo, el grupo agrega un banner en vivo y muestra cómo llega solo a internet. Tú dejas preparado **exactamente qué pegar y qué comandos usar**, para que ese día sea copiar y pegar.

## Lo que se entrega
- `index.html`, `src/style.css` y tests nuevos en `tests/`
- `docs/DEMO_CAMBIO_DUMMY.md`
- `docs/informes/2026-12-07_landing.md` (informe)
- Un Pull Request hacia `develop`.

## Pruebas que tienes que hacer
1. Mira la página en tu PC:
   ```bash
   npm run dev
   ```
   Abre el link que aparece (http://localhost:5173). Revisa que se vea bien, que no haya formulario y que el enlace de correo funcione. Detén con `Ctrl + C`.
2. Mírala en modo celular: en el navegador presiona `F12` → ícono de celular (o `Ctrl + Shift + M`). Que nada se salga de la pantalla.
3. En el informe deben salir en verde: `npm run lint`, `npm test` (más pruebas que antes), `npm run build`.
4. Abre `docs/DEMO_CAMBIO_DUMMY.md` y comprueba que se entiende sin saber programar.
5. `git log -3 --format='%an <%ae>  %s'` muestra tu nombre.

## Qué tienes que saber explicar en la presentación
Qué contiene la landing, qué revisan las pruebas nuevas y cómo se hace el cambio de la demo (tú lo ejecutas en vivo).

## PROMPT (copiar completo en Claude Code)

```text
Lee CLAUDE.md completo, docs/CONTEXTO_EVALUACION.md y docs/ARQUITECTURA.md antes de empezar. Respeta todas las reglas duras.

0. Ejecuta `git config user.name` y `git config user.email`. Si alguno está vacío, DETENTE y dime que lo configure. Repórtalos al inicio del informe. NO los modifiques.

TAREA: dejar la landing de El Faro Digital en su versión final y preparar el cambio dummy de la demo. NO tocar Dockerfile, .dockerignore, docker-compose.yml, vite.config.js, .github/ ni README.md.

1. Rama: desde `develop` actualizado (git pull), crea `feature/contenido-landing`.

2. Contenido (index.html, src/style.css):
   - Mantener los ids #inicio, #servicios, #contacto y #app-version y el marcador __APP_VERSION__ (hay tests y el pipeline dependen de ellos).
   - ELIMINAR el formulario con action mailto:. Dejar solo el enlace mailto de contacto y, si aporta, un canal o horario genérico.
   - Mejorar propuesta de valor y servicios, coherentes con un diario en línea con ~1M visitas/mes y picos por noticias (ej. cobertura en tiempo real, newsletter, alertas, archivo). Textos breves y claros.
   - Diseño sobrio y profesional, responsive (móvil primero), accesible (contraste, foco visible, jerarquía de títulos, textos alternativos).
   - Sin datos falsos presentados como reales: nada de cifras, clientes, premios ni testimonios inventados. El footer sigue aclarando que es un proyecto académico.
   - Sin librerías nuevas. Sin imágenes pesadas (SVG inline o CSS).

3. Cambio dummy de la demo, SIN activarlo:
   - Agregar en src/style.css una clase `.banner-demo` (banner destacado arriba de la página).
   - Crear docs/DEMO_CAMBIO_DUMMY.md, escrito para alguien que NO programa, con: el snippet HTML EXACTO del banner, dónde pegarlo en index.html (después de qué línea), el mensaje de commit ("feat: agrega banner de edición especial") y los comandos exactos: git switch develop, git pull, editar, git add index.html, git commit, git push, gh pr create --base main --head develop --title "feat: agrega banner de edición especial" --body "Cambio de la demo".
   - Verificar que con el snippet pegado lint, tests y build pasan, y después QUITARLO (el banner no queda activo).

4. Tests (tests/): al menos 2 pruebas nuevas significativas (ej. que no exista ningún <form> con action mailto, que todos los enlaces internos #ancla apunten a ids existentes, que el h1 sea único). Las existentes deben seguir pasando.

5. Verificación con resultado REAL: npm ci && npm run lint && npm test && npm run audit && npm run build. Si hay Docker o Podman: build de la imagen y curl -f al contenedor.

6. Commits atómicos con Conventional Commits en español. Push y abre PR hacia `develop` con `gh pr create` (título "feat: contenido final de la landing"). NO hagas merge.

7. INFORME (formato sección 9 de CLAUDE.md) en docs/informes/2026-12-07_landing.md (commit y push), con cada cambio y cada test nuevo explicados en lenguaje simple.

8. Al terminar, muéstrame: el link del PR, cuántas pruebas pasan ahora y un resumen de 5 líneas de lo que hiciste.
```
