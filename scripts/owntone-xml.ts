#!/usr/bin/env bun
/**
 * Generate an OwnTone-oriented iTunes/Music.app XML copy.
 *
 * Install: bun add @xmldom/xmldom
 * Usage:
 *   bun owntone-xml.ts --xml '/path/to/export.xml' \
 *     --source "$HOME/Music/iTunes/iTunes Media/Music" \
 *     --dest /home/pi/music --out ./Library.xml
 *
 * Does not modify the source XML or audio files.
 */
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { resolve, relative, join, dirname, extname, basename, isAbsolute, sep } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
function option(name: string): string {
  const i = args.indexOf(name);
  if (i < 0 || !args[i + 1]) throw new Error(`Required: ${name} VALUE`);
  return args[i + 1];
}
const xmlPath = resolve(option('--xml'));
const sourceRoot = resolve(option('--source'));
const destRoot = resolve(option('--dest'));
const outPath = resolve(option('--out'));
if (xmlPath === outPath) throw new Error('Input and output XML paths must differ');

const text = await readFile(xmlPath, 'utf8');
const parserErrors: string[] = [];
const doc = new DOMParser({
  onError: (level, message) => {
    if (level !== 'warning') parserErrors.push(`${level}: ${message}`);
    else console.warn(`XML warning: ${message}`);
  },
}).parseFromString(text, 'application/xml');
if (parserErrors.length || doc.getElementsByTagName('parsererror').length) {
  throw new Error(`Malformed XML: ${parserErrors.join('; ') || 'parse error'}`);
}

// Helpers for Apple's XML property-list <dict><key>name</key><value> format.
function elementAfter(node: Node): Element | null {
  for (let n = node.nextSibling; n; n = n.nextSibling) {
    if (n.nodeType === 1) return n as Element;
  }
  return null;
}
function dictValue(dict: Element, key: string): Element | null {
  for (let n = dict.firstChild; n; n = n.nextSibling) {
    if (n.nodeType !== 1 || (n as Element).tagName !== 'key') continue;
    if (n.textContent === key) return elementAfter(n);
  }
  return null;
}
function removeDictEntry(dict: Element, key: string): void {
  for (let n = dict.firstChild; n; n = n.nextSibling) {
    if (n.nodeType !== 1 || (n as Element).tagName !== 'key') continue;
    if (n.textContent !== key) continue;
    const value = elementAfter(n);
    if (value) dict.removeChild(value);
    dict.removeChild(n);
    return;
  }
}
function childElements(node: Element, tagName: string): Element[] {
  const result: Element[] = [];
  for (let n = node.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1 && (n as Element).tagName === tagName) result.push(n as Element);
  }
  return result;
}
const root = doc.documentElement;
const rootDict = root && childElements(root, 'dict')[0];
const tracks = rootDict && dictValue(rootDict, 'Tracks');
if (!tracks || tracks.tagName !== 'dict') throw new Error('No Tracks dictionary in XML');

// Validate all FLAC files, including those not referenced by the exported XML.
// The pairing contract is exact basename matching (case-sensitive stem), with
// case-insensitive .mp3/.flac extensions.
const flacFiles = new Map<string, Map<string, string>>();
const errors: string[] = [];
async function albumFlacs(albumDir: string): Promise<Map<string, string>> {
  const cached = flacFiles.get(albumDir);
  if (cached) return cached;
  const files = new Map<string, string>();
  let entries;
  try {
    entries = await readdir(join(albumDir, 'flac'), { withFileTypes: true });
  } catch (error: any) {
    if (error.code !== 'ENOENT') throw error;
    flacFiles.set(albumDir, files);
    return files;
  }
  const parentNames = new Set(
    (await readdir(albumDir, { withFileTypes: true }))
      .filter(x => x.isFile() && /\.mp3$/i.test(x.name))
      .map(x => x.name.replace(/\.mp3$/i, '').normalize('NFC'))
  );
  for (const entry of entries) {
    if (!entry.isFile() || !/\.flac$/i.test(entry.name)) continue;
    const stem = entry.name.replace(/\.flac$/i, '').normalize('NFC');
    if (!parentNames.has(stem)) {
      errors.push(`Orphan FLAC (no matching MP3): ${join(albumDir, 'flac', entry.name)}`);
    }
    if (files.has(stem)) {
      errors.push(`Ambiguous FLAC files for ${join(albumDir, stem)}`);
    }
    files.set(stem, entry.name);
  }
  flacFiles.set(albumDir, files);
  return files;
}

// Unlike the old album-level validation, an MP3 without FLAC is valid.
// Check the full music tree so orphan FLACs cannot be hidden by missing
// entries in the Music.app XML export.
for (const artist of await readdir(sourceRoot, { withFileTypes: true })) {
  if (!artist.isDirectory()) continue;
  const artistDir = join(sourceRoot, artist.name);
  for (const album of await readdir(artistDir, { withFileTypes: true })) {
    if (album.isDirectory()) await albumFlacs(join(artistDir, album.name));
  }
}

let replacements = 0;
let mp3s = 0;
let skipped = 0;
const sample: string[] = [];
for (const track of childElements(tracks, 'dict')) {
  if (dictValue(track, 'Track Type')?.textContent !== 'File') continue;
  const locationNode = dictValue(track, 'Location');
  if (!locationNode || locationNode.tagName !== 'string' || !locationNode.textContent) continue;
  const location = locationNode.textContent;
  let localPath: string;
  try {
    const uri = new URL(location);
    if (uri.protocol !== 'file:') { skipped++; continue; }
    localPath = fileURLToPath(uri);
  } catch {
    skipped++;
    continue;
  }
  const rel = relative(sourceRoot, localPath);
  if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) {
    skipped++;
    continue;
  }
  if (extname(localPath).toLowerCase() !== '.mp3') {
    skipped++;
    continue;
  }
  const albumDir = dirname(localPath);
  const flacs = await albumFlacs(albumDir);
  const stem = basename(
    localPath,
    extname(localPath)
  ).normalize('NFC');
  let targetRel = rel;
  // Check that the MP3 exists regardless of whether a FLAC replaces it.
  try {
    if (!(await stat(localPath)).isFile()) throw new Error('not a regular file');
  } catch {
    errors.push(`Missing MP3 source: ${localPath}`);
    continue;
  }
  const flacName = flacs.get(stem);
  if (flacName) {
    targetRel = join(dirname(rel), flacName);
    // Keep OwnTone's scanned FLAC technical metadata, not MP3 encoding details.
    for (const key of ['Total Time', 'Bit Rate', 'Sample Rate']) {
      removeDictEntry(track, key);
    }
    replacements++;
    if (sample.length < 8) sample.push(`${rel} -> ${targetRel}`);
  } else {
    mp3s++;
  }
  locationNode.textContent = pathToFileURL(join(destRoot, targetRel).normalize('NFC')).href;
}
if (errors.length) {
  for (const message of errors.slice(0, 30)) console.error(`ERROR: ${message}`);
  if (errors.length > 30) console.error(`...and ${errors.length - 30} more`);
  throw new Error(`${errors.length} file(s) violate the per-track FLAC sync rules. XML not written.`);
}
await writeFile(outPath, new XMLSerializer().serializeToString(doc), 'utf8');
console.log(`Wrote ${outPath}`);
console.log(`FLAC substitutions: ${replacements}; MP3 mappings: ${mp3s}; other/unmapped source locations untouched: ${skipped}`);
//if (sample.length) console.log('Examples:\n' + sample.join('\n'));
