import { copyFile } from 'node:fs/promises'

const outDir = process.argv[2] ?? 'dist'

await copyFile(
  new URL(`../${outDir}/index.html`, import.meta.url),
  new URL(`../${outDir}/404.html`, import.meta.url),
)
