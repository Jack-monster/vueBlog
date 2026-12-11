import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

// Fail before VuePress SSR, which can otherwise report success after render errors.
const root = new URL('../docs/', import.meta.url)
const errors = []
let count = 0
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const path = join(directory, entry.name)
    if (entry.isDirectory()) await walk(path)
    else if (entry.name.endsWith('.md')) {
      count++
      try {
        const { data } = matter(await readFile(path, 'utf8'))
        if (data.tags !== undefined && (!Array.isArray(data.tags)
          || data.tags.some(tag => typeof tag !== 'string' || !tag.trim()))) {
          errors.push(`${relative(process.cwd(), path)}: tags 必须是非空字符串组成的数组，例如 tags: [Java, Redis]`)
        }
      }
      catch (error) {
        errors.push(`${relative(process.cwd(), path)}: ${error.message}`)
      }
    }
  }
}
await walk(fileURLToPath(root))
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
}
else console.log(`Frontmatter 校验通过：${count} 篇 Markdown。`)
