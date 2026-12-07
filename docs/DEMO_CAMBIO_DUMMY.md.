# Cambio de la demo: banner "edición especial"

Este documento es para copiar y pegar el día de la demo (jueves 10-dic-2026). No necesitas saber programar.
El estilo del banner (`.banner-demo`) ya está en `src/style.css`; solo falta pegar el banner en `index.html`.

## 1. El texto exacto que se pega

```html
    <div class="banner-demo" role="status">
      Edición especial: ¡esta versión llegó a producción de forma automática!
    </div>
```

## 2. Dónde se pega

Abre `index.html` y busca la línea:

```html
  <body>
```

Pega el bloque del paso 1 **justo debajo de esa línea** (antes del comentario `<!-- Enlace para saltar la navegación ... -->`). Guarda el archivo.

## 3. Comandos (en este orden)

```bash
git switch develop
git pull
# --- aquí pegas el banner en index.html y guardas ---
git add index.html
git commit -m "feat: agrega banner de edición especial"
git push
gh pr create --base main --head develop --title "feat: agrega banner de edición especial" --body "Cambio de la demo"
```

## 4. Después del comando

1. En GitHub, el PR muestra los checks (lint, tests, auditoría, Docker). Esperar que estén en verde.
2. Otro integrante aprueba el PR.
3. Se hace **Merge pull request** → **Create a merge commit**.
4. Se despliega solo. Al recargar la URL pública se ve el banner amarillo arriba y la **nueva versión** en el pie de página.

## 5. Si algo sale mal

- Si `git push` dice `rejected`: ejecutar `git pull` y repetir `git push`.
- Si un check queda rojo: abrir **Details**, leer el error y avisar al grupo.
- El banner **no debe estar pegado antes de la demo**: `index.html` en `develop` no contiene `banner-demo`.
