import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { checkRequiredEnv } from './src/config/envCheck'

export default defineConfig(({ command, mode }) => {
  // BUG-070: fail `vite build` (warn in dev) when a required VITE_* var is missing/empty.
  // loadEnv merges .env files with process.env (Docker build args), process.env wins.
  checkRequiredEnv(loadEnv(mode, process.cwd(), 'VITE_'), command)

  return {
    plugins: [react(), tailwindcss()],
    define: {
      global: 'globalThis',
    },
  }
})
