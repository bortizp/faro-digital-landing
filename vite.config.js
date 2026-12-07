// Configuración de Vite (build) y Vitest (pruebas).
import { defineConfig, loadEnv } from 'vite';
import { getAppVersion, inyectarVersionEnHtml } from './src/version.js';

export default defineConfig(({ mode }) => {
  // loadEnv lee los archivos .env* y también las variables del proceso con
  // prefijo VITE_ (por ejemplo, el ARG/ENV del Dockerfile o el SHA en CI).
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const version = getAppVersion(env);

  return {
    plugins: [
      {
        // Plugin mínimo: escribe la versión dentro del index.html generado,
        // para que sea visible incluso sin JavaScript (y la vea `curl -f`).
        name: 'faro-inyectar-version',
        transformIndexHtml: (html) => inyectarVersionEnHtml(html, version),
      },
    ],
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.js'],
    },
  };
});
