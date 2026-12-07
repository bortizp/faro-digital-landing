// Lógica de la versión desplegada que se muestra en el footer.
// La versión NUNCA se escribe a mano: llega en build time por la variable
// de entorno VITE_APP_VERSION (en CI/CD será el SHA corto del commit).

/** Valor que se muestra cuando no se definió VITE_APP_VERSION. */
export const VERSION_POR_DEFECTO = 'dev';

/** Marcador que va en index.html y que se reemplaza en el build. */
export const MARCADOR_VERSION = '__APP_VERSION__';

/**
 * Devuelve la versión de la app.
 * @param {Record<string, string | undefined>} [env] Variables de entorno.
 *   En el navegador Vite entrega import.meta.env; en Node (vite.config.js)
 *   import.meta.env no existe, por eso se usa el operador ?. más abajo.
 * @returns {string} VITE_APP_VERSION sin espacios, o "dev" si no viene.
 */
export function getAppVersion(env = import.meta.env) {
  const valor = env?.VITE_APP_VERSION;
  if (typeof valor !== 'string' || valor.trim() === '') {
    return VERSION_POR_DEFECTO;
  }
  return valor.trim();
}

/**
 * Escapa caracteres especiales de HTML para que la versión no pueda
 * inyectar etiquetas en la página (defensa básica, aunque venga de CI).
 * @param {string} texto
 * @returns {string}
 */
export function escaparHtml(texto) {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Reemplaza el marcador de versión dentro del HTML. Lo usa el plugin de
 * vite.config.js para que la versión quede escrita en el index.html final
 * (así `curl` la ve aunque no ejecute JavaScript).
 * @param {string} html
 * @param {string} version
 * @returns {string}
 */
export function inyectarVersionEnHtml(html, version) {
  return html.replaceAll(MARCADOR_VERSION, escaparHtml(version));
}

/**
 * Escribe la versión en el elemento #app-version del footer.
 * @param {Document | Element} raiz Dónde buscar el elemento (document en el navegador).
 * @param {string} [version] Versión a mostrar; por defecto getAppVersion().
 * @returns {boolean} true si encontró el elemento y lo actualizó.
 */
export function renderVersion(raiz = document, version = getAppVersion()) {
  const elemento = raiz.querySelector('#app-version');
  if (!elemento) {
    return false;
  }
  // textContent (y no innerHTML) evita interpretar la versión como HTML.
  elemento.textContent = version;
  return true;
}
