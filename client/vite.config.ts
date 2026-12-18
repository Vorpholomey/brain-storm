import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  // Загружаем переменные из корневого .env проекта (общий для клиента и сервера)
  const env = loadEnv(mode, path.resolve(__dirname, '..'), '');
  const serverPort = env.SERVER_PORT || '3000';
  const serverTarget = `http://localhost:${serverPort}`;

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@shared': path.resolve(__dirname, '../shared'),
      },
    },
    server: {
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: serverTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
        '/ws': {
          target: serverTarget,
          ws: true,
          changeOrigin: true,
        },
      },
    },
  };
});