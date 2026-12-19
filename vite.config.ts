import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { checkRequiredEnv } from './src/config/envCheck'
import { replaceSockjsUnload } from './src/config/sockjsPagehide'
import { injectSiteUrl, normalizeSiteUrl } from './src/config/siteUrl'
import { buildRobotsTxt, buildSitemapXml, formatLastmod } from './src/config/seoFiles'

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
      {
        // US-100: build-only; dev server and preview serve nothing extra
        name: 'seo-files',
        apply: 'build',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source: buildSitemapXml(site.url, formatLastmod(new Date())),
          })
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobotsTxt(site.url) })
        },
      },
      // BUG-071
      { name: 'sockjs-pagehide', transform: (code, id) => replaceSockjsUnload(code, id) },
    ],
    define: {
      global: 'globalThis',
    },
  }
})
