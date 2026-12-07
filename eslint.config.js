// Configuración de ESLint en formato "flat config" (ESLint 9+).
import js from '@eslint/js';
import globals from 'globals';

export default [
  // Carpetas generadas o de terceros: no se analizan.
  {
    ignores: ['dist/', 'coverage/', 'node_modules/'],
  },

  // Reglas recomendadas oficiales de ESLint para todo el JavaScript.
  js.configs.recommended,

  // Código de la landing: corre en el navegador.
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
  },

  // Archivos de configuración: corren en Node (vite.config.js, este archivo).
  {
    files: ['*.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },

  // Pruebas: corren en Node con Vitest y jsdom (simula el navegador).
  {
    files: ['tests/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser, ...globals.vitest },
    },
  },

  // Reglas extra, simples y fáciles de defender.
  {
    rules: {
      'no-unused-vars': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
];
