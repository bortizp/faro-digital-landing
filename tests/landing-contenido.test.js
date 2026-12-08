// Pruebas de calidad de la landing final: sin formulario, anclas válidas,
// un solo h1 y textos alternativos. Leen el index.html real con DOMParser.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let doc;

beforeAll(() => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  doc = new DOMParser().parseFromString(html, 'text/html');
});

describe('landing final', () => {
  it('no tiene ningún formulario con action mailto: (puede fallar en la demo)', () => {
    expect(doc.querySelectorAll('form[action^="mailto:"]')).toHaveLength(0);
    expect(doc.querySelectorAll('form')).toHaveLength(0);
  });

  it('todos los enlaces internos #ancla apuntan a un id que existe', () => {
    const enlaces = doc.querySelectorAll('a[href^="#"]');
    expect(enlaces.length).toBeGreaterThan(0);
    for (const enlace of enlaces) {
      const id = enlace.getAttribute('href').slice(1);
      expect(doc.getElementById(id), `falta el id #${id}`).not.toBeNull();
    }
  });

  it('tiene un único h1 (jerarquía de títulos correcta)', () => {
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
  });

  it('no hay ids repetidos', () => {
    const ids = [...doc.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('todas las imágenes tienen atributo alt (puede ser vacío si es decorativa)', () => {
    for (const img of doc.querySelectorAll('img')) {
      expect(img.hasAttribute('alt')).toBe(true);
    }
  });

  it('el footer aclara que es un proyecto académico', () => {
    expect(doc.querySelector('footer').textContent).toContain('Proyecto académico');
  });
});
