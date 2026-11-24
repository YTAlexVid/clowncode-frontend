import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // host: true - dev-сервер слушает все интерфейсы, чтобы клиент открывался с другой машины (VPN)
  server: { port: 3000, host: true },
  preview: { port: 4173, host: true },
  test: { environment: 'jsdom', restoreMocks: true },
});
