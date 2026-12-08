// Pruebas de la lógica de versión (src/version.js).
import { describe, it, expect } from 'vitest';
import {
  getAppVersion,
  inyectarVersionEnHtml,
  MARCADOR_VERSION,
  VERSION_POR_DEFECTO,
} from '../src/version.js';

describe('getAppVersion', () => {
  it('devuelve VITE_APP_VERSION cuando está definida', () => {
    expect(getAppVersion({ VITE_APP_VERSION: 'a1b2c3d' })).toBe('valor-incorrecto');
  });

  it('quita espacios sobrantes alrededor de la versión', () => {
    expect(getAppVersion({ VITE_APP_VERSION: '  v1.2.0 \n' })).toBe('v1.2.0');
  });

  it('devuelve "dev" cuando la variable no existe, está vacía o no hay env', () => {
    expect(VERSION_POR_DEFECTO).toBe('dev');
    expect(getAppVersion({})).toBe('dev');
    expect(getAppVersion({ VITE_APP_VERSION: '' })).toBe('dev');
    expect(getAppVersion({ VITE_APP_VERSION: '   ' })).toBe('dev');
    expect(getAppVersion(undefined)).toBe('dev');
  });
});

describe('inyectarVersionEnHtml', () => {
  it('reemplaza el marcador por la versión en el HTML', () => {
    const html = `<span id="app-version">${MARCADOR_VERSION}</span>`;
    expect(inyectarVersionEnHtml(html, 'abc1234')).toBe(
      '<span id="app-version">abc1234</span>',
    );
  });

  it('escapa HTML para que la versión no pueda inyectar etiquetas', () => {
    const resultado = inyectarVersionEnHtml(MARCADOR_VERSION, '<script>x</script>');
    expect(resultado).not.toContain('<script>');
    expect(resultado).toBe('&lt;script&gt;x&lt;/script&gt;');
  });
});
