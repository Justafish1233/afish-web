import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

function stripStaticFallbackPlugin(): Plugin {
  return {
    name: 'strip-gh-pages-static-fallback',
    transformIndexHtml(html) {
      return html.replace(
        /\s*<!-- gh-pages-static-fallback:start -->[\s\S]*?<!-- gh-pages-static-fallback:end -->\s*/g,
        '\n',
      )
    },
  }
}

export default defineConfig({
  base: '/afish-web/',
  plugins: [
    stripStaticFallbackPlugin(),
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
})
