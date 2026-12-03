import fs from 'node:fs';
import {createRequire} from 'node:module';
const loadServer=createRequire(import.meta.url);
import { SKILLS } from './types';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        https: process.env.LAN_TLS ? {pfx: fs.readFileSync('.lan/server.pfx'), passphrase: ''} : undefined,
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), {name:'lan-battle', configureServer(vite){ if (!vite.httpServer) return;
        try { loadServer('../lan-game/server/battle.cjs')(vite.httpServer, SKILLS); }
        catch (err) { if (process.env.LAN_TLS || err.code !== 'MODULE_NOT_FOUND') throw err; console.warn('双人联机需要先安装 lan-game/server 依赖'); } }}],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});



