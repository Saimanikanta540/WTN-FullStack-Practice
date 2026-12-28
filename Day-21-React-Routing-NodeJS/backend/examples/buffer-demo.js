import { Buffer } from 'node:buffer'

console.log('=== Node.js Buffer Demo ===')

// 1. Buffer.from() with ASCII / UTF-8 text
const studentRecord = 'Student: Arjun Kumar | Dept: CSE | Marks: 92'
const fromStringBuffer = Buffer.from(studentRecord, 'utf8')
console.log('Original string:', studentRecord)
console.log('Buffer hex (first 24 bytes):', fromStringBuffer.subarray(0, 24).toString('hex'))
console.log('Buffer -> String (UTF-8):', fromStringBuffer.toString('utf8'))
console.log('Character count vs Byte length (ASCII):', studentRecord.length, 'chars /', fromStringBuffer.length, 'bytes')

// 2. Unicode comparison (multi-byte UTF-8 characters!)
const unicodeText = 'Priya Sharma — ECE ✓'
const unicodeBuffer = Buffer.from(unicodeText, 'utf8')
console.log('')
console.log('Unicode string:', unicodeText)
console.log('Character count (.length):', unicodeText.length)
console.log('UTF-8 byte length (Buffer.byteLength):', Buffer.byteLength(unicodeText, 'utf8'))
console.log('Decoded back:', unicodeBuffer.toString('utf8'))

// 3. Safe zero-filled allocation with Buffer.alloc() (never Buffer.allocUnsafe)
const allocated = Buffer.alloc(16, 0)
allocated.write('ID:101', 0, 'utf8')
console.log('')
console.log('Buffer.alloc(16, 0) byte length:', allocated.length)
console.log('Allocated content (trimmed nulls):', allocated.toString('utf8').replaceAll('\0', ''))

// 4. Combining buffers with Buffer.concat()
const headerBuf = Buffer.from('[WTN-DAY21] ', 'utf8')
const bodyBuf = Buffer.from('Rahul Varma (CSE: 85)', 'utf8')
const combined = Buffer.concat([headerBuf, bodyBuf])
console.log('')
console.log('Buffer.concat() result:', combined.toString('utf8'))
console.log('Total combined bytes:', combined.length)
