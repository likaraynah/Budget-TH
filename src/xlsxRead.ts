export type SheetTable = {
  name: string
  rows: Array<Array<string | number | null>>
}

const decoder = new TextDecoder('utf-8')

function readU16(view: DataView, offset: number): number {
  return view.getUint16(offset, true)
}

function readU32(view: DataView, offset: number): number {
  return view.getUint32(offset, true)
}

function findEocd(bytes: Uint8Array): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const min = Math.max(0, bytes.length - 22 - 65535)
  for (let offset = bytes.length - 22; offset >= min; offset -= 1) {
    if (readU32(view, offset) === 0x06054b50) return offset
  }
  throw new Error('invalid-zip')
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') throw new Error('inflate-unavailable')
  const stream = new Blob([new Uint8Array(data)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

async function unzip(bytes: Uint8Array): Promise<Map<string, Uint8Array>> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const eocd = findEocd(bytes)
  const entryCount = readU16(view, eocd + 10)
  let offset = readU32(view, eocd + 16)
  const files = new Map<string, Uint8Array>()

  for (let index = 0; index < entryCount; index += 1) {
    if (readU32(view, offset) !== 0x02014b50) throw new Error('invalid-zip')
    const method = readU16(view, offset + 10)
    const compressedSize = readU32(view, offset + 20)
    const nameLength = readU16(view, offset + 28)
    const extraLength = readU16(view, offset + 30)
    const commentLength = readU16(view, offset + 32)
    const localOffset = readU32(view, offset + 42)
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength))

    if (readU32(view, localOffset) !== 0x04034b50) throw new Error('invalid-zip')
    const localNameLength = readU16(view, localOffset + 26)
    const localExtraLength = readU16(view, localOffset + 28)
    const dataStart = localOffset + 30 + localNameLength + localExtraLength
    const compressed = bytes.subarray(dataStart, dataStart + compressedSize)

    let data: Uint8Array
    if (method === 0) data = compressed
    else if (method === 8) data = await inflateRaw(compressed)
    else throw new Error('unsupported-compression')

    files.set(name.replace(/^\//, ''), data)
    offset += 46 + nameLength + extraLength + commentLength
  }

  return files
}

function xmlDoc(bytes: Uint8Array): Document {
  const text = decoder.decode(bytes)
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.querySelector('parsererror')) throw new Error('invalid-xml')
  return doc
}

function localName(node: Element): string {
  return node.localName || node.nodeName.replace(/^.*:/, '')
}

function children(node: Element, name: string): Element[] {
  return [...node.children].filter((child) => localName(child) === name)
}

function textContent(node: Element | null): string {
  return node?.textContent ?? ''
}

function columnIndex(ref: string): number {
  const letters = ref.replace(/[^A-Za-z]/g, '').toUpperCase()
  let index = 0
  for (const letter of letters) index = index * 26 + (letter.charCodeAt(0) - 64)
  return index - 1
}

function resolvePath(base: string, target: string): string {
  if (target.startsWith('/')) return target.slice(1)
  const parts = `${base}/${target}`.split('/')
  const resolved: string[] = []
  for (const part of parts) {
    if (!part || part === '.') continue
    if (part === '..') resolved.pop()
    else resolved.push(part)
  }
  return resolved.join('/')
}

function readSharedStrings(files: Map<string, Uint8Array>): string[] {
  const raw = files.get('xl/sharedStrings.xml')
  if (!raw) return []
  const doc = xmlDoc(raw)
  return [...doc.getElementsByTagName('*')]
    .filter((node) => localName(node) === 'si')
    .map((item) =>
      [...item.getElementsByTagName('*')]
        .filter((node) => localName(node) === 't')
        .map((node) => node.textContent ?? '')
        .join(''),
    )
}

function cellValue(cell: Element, shared: string[]): string | number | null {
  const type = cell.getAttribute('t')
  if (type === 'inlineStr') {
    const texts = [...cell.getElementsByTagName('*')].filter((node) => localName(node) === 't')
    return texts.map((node) => node.textContent ?? '').join('')
  }
  if (type === 's') {
    const index = Number(textContent(children(cell, 'v')[0] ?? null))
    return shared[index] ?? ''
  }
  if (type === 'str' || type === 'b') {
    return textContent(children(cell, 'v')[0] ?? null)
  }
  if (type === 'd') {
    return textContent(children(cell, 'v')[0] ?? null)
  }

  const raw = textContent(children(cell, 'v')[0] ?? null).trim()
  if (!raw) return null
  const numeric = Number(raw)
  return Number.isFinite(numeric) ? numeric : raw
}

function readSheet(files: Map<string, Uint8Array>, path: string, shared: string[]): Array<Array<string | number | null>> {
  const raw = files.get(path)
  if (!raw) throw new Error('missing-sheet')
  const doc = xmlDoc(raw)
  const rows: Array<Array<string | number | null>> = []

  for (const row of [...doc.getElementsByTagName('*')].filter((node) => localName(node) === 'row')) {
    const values: Array<string | number | null> = []
    for (const cell of children(row, 'c')) {
      const ref = cell.getAttribute('r') ?? ''
      const index = ref ? columnIndex(ref) : values.length
      while (values.length < index) values.push(null)
      values[index] = cellValue(cell, shared)
    }
    rows.push(values)
  }

  return rows
}

export async function readXlsx(buffer: ArrayBuffer): Promise<SheetTable[]> {
  const files = await unzip(new Uint8Array(buffer))
  const workbookBytes = files.get('xl/workbook.xml')
  const relsBytes = files.get('xl/_rels/workbook.xml.rels')
  if (!workbookBytes || !relsBytes) throw new Error('invalid-xlsx')

  const workbook = xmlDoc(workbookBytes)
  const rels = xmlDoc(relsBytes)
  const relMap = new Map<string, string>()
  for (const rel of [...rels.getElementsByTagName('*')].filter((node) => localName(node) === 'Relationship')) {
    const id = rel.getAttribute('Id')
    const target = rel.getAttribute('Target')
    if (id && target) relMap.set(id, resolvePath('xl', target))
  }

  const shared = readSharedStrings(files)
  const sheets: SheetTable[] = []
  for (const sheet of [...workbook.getElementsByTagName('*')].filter((node) => localName(node) === 'sheet')) {
    const name = sheet.getAttribute('name') ?? ''
    const relId =
      sheet.getAttribute('r:id') ??
      sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') ??
      ''
    const path = relMap.get(relId)
    if (!name || !path) continue
    sheets.push({ name, rows: readSheet(files, path, shared) })
  }

  if (sheets.length === 0) throw new Error('invalid-xlsx')
  return sheets
}
