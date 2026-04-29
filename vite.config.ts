import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const GEMINI_KEY = env.GEMINI_API_KEY || "AIzaSyDbeSkasqsarNNQETI5iUiUT_68IZA46qs";
    
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(GEMINI_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(GEMINI_KEY),
        'process.env.OPENWEATHER_API_KEY': JSON.stringify(env.OPENWEATHER_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
