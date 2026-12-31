import { defineConfig } from 'vite'
import { whatsapp } from './src/dados.ts'
import { linkDoZap } from './src/nucleo/zap.ts'

const daVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
// o cartão do WhatsApp só mostra foto com endereço completo. Caminho relativo ele ignora calado
const site = process.env.SITE ?? (daVercel ? `https://${daVercel}` : '')

// RNCWEB
export default defineConfig({
  base: './',
  publicDir: 'publico',
  plugins: [{
    name: 'rncweb-enderecos',
    // o botão do WhatsApp é a página inteira. Sai pronto no HTML para funcionar até se o JavaScript falhar
    transformIndexHtml: (html) => html.replaceAll('{{site}}', site).replace(/\{\{zap:(.+?)\}\}/g, (_, texto: string) => linkDoZap(whatsapp, texto)),
  }],
  build: { target: 'es2022' },
})
