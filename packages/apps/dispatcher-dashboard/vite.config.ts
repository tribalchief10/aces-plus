import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../..');

/** Prefixes so we can read GOOGLE_MAPS_* from .env and mirror into VITE_GOOGLE_MAPS_API_KEY for the browser. */
const ENV_PREFIXES = ['VITE_', 'GOOGLE_MAPS_'] as unknown as string;

export default defineConfig(({ mode }) => {
  const merged = {
    ...loadEnv(mode, rootDir, ENV_PREFIXES),
    ...loadEnv(mode, __dirname, ENV_PREFIXES),
  };
  const mapsKey = (merged.VITE_GOOGLE_MAPS_API_KEY || merged.GOOGLE_MAPS_API_KEY || '').trim();

  const viteDefine: Record<string, string> = Object.fromEntries(
    Object.entries(merged)
      .filter(([k]) => k.startsWith('VITE_'))
      .map(([k, v]) => [`import.meta.env.${k}`, JSON.stringify(v ?? '')]),
  );
  viteDefine['import.meta.env.VITE_GOOGLE_MAPS_API_KEY'] = JSON.stringify(mapsKey);

  return {
    plugins: [react()],
    define: viteDefine,
    server: {
      port: 3000,
      strictPort: true,
      host: '127.0.0.1',
    },
  };
});
