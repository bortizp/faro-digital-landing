// Pruebas del footer: la versión debe quedar escrita en #app-version.
// Corre en jsdom (configurado en vite.config.js), que simula el DOM del navegador.
import { describe, it, expect, beforeEach } from 'vitest';
import { renderVersion } from '../src/version.js';

describe('renderVersion (footer)', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <footer>
        <p>Versión: <span id="app-version">__APP_VERSION__</span></p>
      </footer>`;
  });

  it('muestra la versión recibida en #app-version', () => {
    const actualizado = renderVersion(document, 'f00ba12');

    expect(actualizado).toBe(true);
    expect(document.querySelector('#app-version').textContent).toBe('f00ba12');
    expect(document.querySelector('footer').textContent).toContain('Versión: f00ba12');
  });

  it('trata la versión como texto y no como HTML', () => {
    renderVersion(document, '<b>x</b>');

    const elemento = document.querySelector('#app-version');
    expect(elemento.children).toHaveLength(0);
    expect(elemento.textContent).toBe('<b>x</b>');
  });

  it('devuelve false si no existe #app-version (no lanza error)', () => {
    document.body.innerHTML = '<footer></footer>';
    expect(renderVersion(document, '1.0.0')).toBe(false);
  });
});
