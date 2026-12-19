import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { checkRequiredEnv } from './src/config/envCheck'
import { replaceSockjsUnload } from './src/config/sockjsPagehide'
import { injectSiteUrl, normalizeSiteUrl } from './src/config/siteUrl'

export default defineConfig(({ command, mode }) => {
  // BUG-070: fail `vite build` (warn in dev) when a required VITE_* var is missing/empty.
  // loadEnv merges .env files with process.env (Docker build args), process.env wins.
  checkRequiredEnv(loadEnv(mode, process.cwd(), 'VITE_'), command)

  // US-98: one normalized origin (SITE_URL, default https://orivo.cloud); invalid/empty warns, never fails.
  const site = normalizeSiteUrl(process.env.SITE_URL ?? loadEnv(mode, process.cwd(), '').SITE_URL)
  if (site.warning) console.warn(`[seo] ${site.warning}`)

  return {
    plugins: [
      react(),
      tailwindcss(),
      { name: 'site-url-html', transformIndexHtml: (html) => injectSiteUrl(html, site.url) },
      // BUG-071
      { name: 'sockjs-pagehide', transform: (code, id) => replaceSockjsUnload(code, id) },
    ],
    define: {
      global: 'globalThis',
    },
  }
})
