import { writeFileSync } from 'fs'
import path from 'path'

export function createTestImage(): string {
  const filePath = path.resolve(__dirname, 'test-photo.png')
  const base64 = 'iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAAAXNSR0IArs4c6QAAAARzQklUCAgICHwIZIgAAAAhSURBVHic7cEBDQAAAMKg909tDwcUAAAAAAAAAAAAAD8GJSAAAdPmFEQAAAAASUVORK5CYII='
  writeFileSync(filePath, Buffer.from(base64, 'base64'))
  return filePath
}

