// Pruebas de contenido de index.html: secciones obligatorias, contacto y footer.
// Se lee el archivo real y se analiza con DOMParser (disponible gracias a jsdom).
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MARCADOR_VERSION } from '../src/version.js';

// Ruta desde la raíz del proyecto: `npm test` siempre corre en la carpeta
// del package.json (en el entorno jsdom, import.meta.url no es file://).
const rutaIndex = resolve(process.cwd(), 'index.html');
let doc;

beforeAll(() => {
  const html = readFileSync(rutaIndex, 'utf-8');
  doc = new DOMParser().parseFromString(html, 'text/html');
});

describe('index.html', () => {
  it('está en español', () => {
    expect(doc.documentElement.getAttribute('lang')).toBe('es');
  });

  it.each(['inicio', 'servicios', 'contacto'])(
    'contiene la sección obligatoria #%s',
    (id) => {
      const seccion = doc.getElementById(id);
      expect(seccion).not.toBeNull();
      expect(seccion.tagName).toBe('SECTION');
    },
  );

  it('muestra el nombre de la empresa en el h1 de #inicio', () => {
    expect(doc.querySelector('#inicio h1').textContent).toContain('El Faro Digital');
  });

  it('lista entre 3 y 4 servicios', () => {
    const servicios = doc.querySelectorAll('#servicios .tarjeta');
    expect(servicios.length).toBeGreaterThanOrEqual(3);
    expect(servicios.length).toBeLessThanOrEqual(4);
  });

  it('tiene un enlace de contacto mailto con un email válido', () => {
    const enlace = doc.querySelector('#contacto a[href^="mailto:"]');
    expect(enlace).not.toBeNull();

    const email = enlace.getAttribute('href').replace('mailto:', '');
    expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i);
    // El texto visible coincide con el destino del enlace.
    expect(enlace.textContent.trim()).toBe(email);
  });

  it('tiene un footer con #app-version y la versión NO está escrita a mano', () => {
    const version = doc.querySelector('footer #app-version');
    expect(version).not.toBeNull();
    // En el código fuente solo debe estar el marcador que reemplaza el build.
    expect(version.textContent).toBe(MARCADOR_VERSION);
  });
});
