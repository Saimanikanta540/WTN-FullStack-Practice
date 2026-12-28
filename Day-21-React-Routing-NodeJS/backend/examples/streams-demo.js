import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const sourceFile = path.join(__dirname, '..', 'src', 'data', 'students.json')
const runtimeDir = path.join(__dirname, '..', '.runtime')
const outputFile = path.join(runtimeDir, 'students-stream-copy.json')

console.log('=== Node.js Streams Demo ===')

await mkdir(runtimeDir, { recursive: true })

// 1. Inspect chunks with a Readable stream
let chunkCount = 0
let byteCount = 0
const inspectStream = createReadStream(sourceFile, { encoding: 'utf8', highWaterMark: 128 })

await new Promise((resolve, reject) => {
  inspectStream.on('data', (chunk) => {
    chunkCount += 1
    byteCount += Buffer.byteLength(chunk, 'utf8')
    console.log(`  Chunk #${chunkCount}: ${Buffer.byteLength(chunk, 'utf8')} bytes`)
  })
  inspectStream.on('end', resolve)
  inspectStream.on('error', reject)
})

console.log(`Total chunks read (highWaterMark=128): ${chunkCount}, total bytes: ${byteCount}`)

// 2. Copy file efficiently using stream pipeline (does NOT overwrite source!)
try {
  await pipeline(createReadStream(sourceFile), createWriteStream(outputFile))
  const [originalContent, copiedContent] = await Promise.all([
    readFile(sourceFile, 'utf8'),
    readFile(outputFile, 'utf8'),
  ])
  const matches = originalContent === copiedContent
  console.log(`Pipeline copy complete: ${path.relative(path.join(__dirname, '..'), outputFile)}`)
  console.log(`Content matches original byte-for-byte: ${matches}`)
  console.log('Note: Streams process data chunk-by-chunk, keeping memory usage low for large files.')
} catch (error) {
  console.error('Stream pipeline failed:', error.message)
  process.exitCode = 1
}
