#!/usr/bin/env bun
/**
 * Generate a standalone voice-command SQLite database from an indexed OwnTone
 * library. Does not modify OwnTone's database or its code.
 *
 * Place beside scrub.ts and config.ts used by the existing itunes.ts.
 *
 * Usage:
 *   bun owntone.ts --owntone-db /var/cache/owntone/songs3.db \
 *     --out vox.sqlite3 --url http://127.0.0.1:3689
 *
 * IMPORTANT: complete OwnTone's library scan before running this script.
 */

import { Database } from "bun:sqlite";
import { existsSync, renameSync, statSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  filterAlbums,
  filterArtists,
  filterGenres,
  filterPlaylists,
  filterTracks,
  scrubAlbumName,
  scrubArtistName,
  scrubGenre,
  scrubTrackName,
  substitutions,
} from "../src/scrub";
import config from "../src/config";

const {
  EXCLUDE_GENRES = [],
  EXCLUDE_UNKNOWN_ALBUMS,
  MIN_RATING = 80,
  FILE_EXTENSIONS = [".mp3", ".m4a"],
  SENTENCE_BLOCKLIST = [],
} = config;

type Row = Record<string, unknown>;
type Track = {
  track_id: number;
  name: string | null;
  artist: string | null;
  album_artist: string | null;
  album: string | null;
  genre: string | null;
  rating: number;
  compilation: number;
  year: number | null;
  track_number: number | null;
  disc_number: number | null;
  path: string;
  location: string;
  uri: string;
};
type Entity = { id: string | number; uri: string };
type Album = Entity & { name: string; artist: string; track_count?: number };
type Artist = Entity & { name: string };
type Playlist = Entity & { name: string; path?: string; folder?: boolean };
type LibraryStatus = { songs?: number; updating?: boolean; updated_at?: string };

type Args = { db: string; out: string; url: string; pageSize: number; minTracks: number };
function options(): Args {
  const args: Args = {
    db: "/var/cache/owntone/songs3.db",
    out: "vox.sqlite3",
    url: "http://127.0.0.1:3689",
    pageSize: 500,
    minTracks: 1,
  };
  const mapping: Record<string, keyof Args> = {
    "--owntone-db": "db", "--out": "out", "--url": "url",
    "--page-size": "pageSize", "--min-tracks": "minTracks",
  };
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === "--help" || arg === "-h") {
      console.log("Usage: bun owntone.ts [--owntone-db PATH] [--out PATH] [--url URL] [--page-size N] [--min-tracks N]");
      process.exit(0);
    }
    const key = mapping[arg];
    if (!key || !process.argv[i + 1]) throw new Error(`Unknown/missing option: ${arg}`);
    const raw = process.argv[++i];
    if (key === "pageSize" || key === "minTracks") (args as any)[key] = Number(raw);
    else (args as any)[key] = raw;
  }
  if (!Number.isInteger(args.pageSize) || args.pageSize < 1 || args.pageSize > 5000)
    throw new Error("--page-size must be an integer from 1 to 5000");
  if (!Number.isInteger(args.minTracks) || args.minTracks < 1)
    throw new Error("--min-tracks must be a positive integer");
  return args;
}

const norm = (x: unknown) => String(x ?? "").normalize("NFC").trim().toLocaleLowerCase();
const str = (x: unknown): string | null => x === null || x === undefined ? null : String(x);
const num = (x: unknown, fallback = 0): number => x === null || x === undefined ? fallback : Number(x);
const canonicalId = (x: string | number): string => String(x); // 64-bit API IDs must stay strings
const keyOf = (...parts: unknown[]) => JSON.stringify(parts.map(norm));
const blocked = (sentence: string) => SENTENCE_BLOCKLIST.includes(sentence);
const isUnknownAlbum = (name: unknown) => !EXCLUDE_UNKNOWN_ALBUMS || norm(name) === "unknown album";
const albumValue = (name: unknown): string | null => isUnknownAlbum(name) ? "" : str(name);

async function api<T>(base: string, endpoint: string): Promise<T> {
  const url = new URL(endpoint, base.endsWith("/") ? base : base + "/");
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

async function listAll<T extends Entity>(base: string, endpoint: string, limit: number): Promise<T[]> {
  const all: T[] = [];
  let total: number | undefined;
  while (true) {
    const sep = endpoint.includes("?") ? "&" : "?";
    const page = await api<{ items: T[]; total: number }>(
      base, `${endpoint}${sep}offset=${all.length}&limit=${limit}`
    );
    if (!Array.isArray(page.items) || !Number.isInteger(page.total))
      throw new Error(`Unexpected paginated API response for ${endpoint}`);
    total ??= page.total;
    if (page.total !== total) throw new Error(`${endpoint} changed during pagination; retry after scan`);
    if (!page.items.length && all.length < total) throw new Error(`${endpoint} returned an empty page`);
    all.push(...page.items);
    if (all.length >= total) {
      if (all.length !== total) throw new Error(`${endpoint}: incorrect pagination count`);
      return all;
    }
  }
}

function readTracks(source: Database): Track[] {
  const columns = new Set((source.query("PRAGMA table_info(files)").all() as Row[]).map(x => String(x.name)));
  const required = ["id", "path", "title", "artist", "album_artist", "album", "genre", "rating", "compilation", "year", "track", "disc"];
  const missing = required.filter(k => !columns.has(k));
  if (missing.length) throw new Error(`Unsupported OwnTone files schema; missing: ${missing.join(", ")}`);
  // No text-based ORDER BY / GROUP BY here: OwnTone registers its own DAAP collation.
  const rows = source.query(`SELECT ${required.map(x => `"${x}"`).join(", ")} FROM files`).all() as Row[];
  const allowed = FILE_EXTENSIONS.map((x: string) => x.toLowerCase());
  return rows.flatMap(r => {
    const path = str(r.path);
    if (!path || !path.startsWith("/") || !allowed.some((ext: string) => path.toLowerCase().endsWith(ext))) return [];
    const id = num(r.id, NaN);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error(`Invalid OwnTone track ID: ${r.id}`);
    return [{
      track_id: id, path, location: pathToFileURL(path).href, uri: `library:track:${id}`,
      name: str(r.title), artist: str(r.artist), album_artist: str(r.album_artist),
      album: albumValue(r.album), genre: str(r.genre), rating: num(r.rating),
      compilation: num(r.compilation), year: r.year == null ? null : num(r.year),
      track_number: r.track == null ? null : num(r.track),
      disc_number: r.disc == null ? null : num(r.disc),
    } satisfies Track];
  });
}

const schema = `
PRAGMA foreign_keys = ON;
CREATE TABLE tracks (
 track_id INTEGER PRIMARY KEY, name TEXT, artist TEXT, album_artist TEXT,
 album TEXT, genre TEXT, rating INTEGER, compilation INTEGER, year INTEGER,
 track_number INTEGER, disc_number INTEGER, location TEXT, path TEXT NOT NULL UNIQUE,
 uri TEXT NOT NULL UNIQUE
);
CREATE TABLE playlists (
 playlist_id INTEGER PRIMARY KEY, name TEXT NOT NULL, path TEXT, uri TEXT NOT NULL UNIQUE,
 distinguished_kind INTEGER, folder INTEGER
);
CREATE TABLE albums (
 album_id TEXT PRIMARY KEY, name TEXT NOT NULL, artist TEXT NOT NULL,
 uri TEXT NOT NULL UNIQUE, track_count INTEGER
);
CREATE TABLE artists (
 artist_id TEXT PRIMARY KEY, name TEXT NOT NULL, uri TEXT NOT NULL UNIQUE
);
CREATE TABLE vox_albums (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, album TEXT NOT NULL,
 artist TEXT, album_id TEXT, uri TEXT,
 FOREIGN KEY(album_id) REFERENCES albums(album_id)
);
CREATE TABLE vox_artists (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, artist TEXT NOT NULL,
 artist_id TEXT, uri TEXT,
 FOREIGN KEY(artist_id) REFERENCES artists(artist_id)
);
CREATE TABLE vox_genres (id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, genre TEXT NOT NULL);
CREATE TABLE vox_playlists (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, playlist_id INTEGER NOT NULL,
 FOREIGN KEY(playlist_id) REFERENCES playlists(playlist_id)
);
CREATE TABLE vox_tracks (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, track_id INTEGER NOT NULL,
 FOREIGN KEY(track_id) REFERENCES tracks(track_id)
);
CREATE TABLE sync_info (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE INDEX idx_tracks_album ON tracks(album, album_artist);
CREATE INDEX idx_tracks_artist ON tracks(artist);
CREATE INDEX idx_vox_albums_sentence ON vox_albums(sentence);
CREATE INDEX idx_vox_artists_sentence ON vox_artists(sentence);
CREATE INDEX idx_vox_genres_sentence ON vox_genres(sentence);
CREATE INDEX idx_vox_playlists_sentence ON vox_playlists(sentence);
CREATE INDEX idx_vox_tracks_sentence ON vox_tracks(sentence);
`;

async function main() {
  const args = options();
  const input = resolve(args.db);
  const output = resolve(args.out);
  if (input === output) throw new Error("Output must not be OwnTone's database");
  if (!existsSync(input)) throw new Error(`OwnTone database not found: ${input}`);

  const status = await api<LibraryStatus>(args.url, "/api/library");
  if (status.updating !== false || (status.songs ?? 0) < args.minTracks) {
    throw new Error(`OwnTone library scan incomplete or empty (${JSON.stringify(status)}). Scan before running.`);
  }
  console.log(`OwnTone reports ${status.songs} tracks; loading entity lists...`);
  const [apiAlbums, apiArtists, apiPlaylists] = await Promise.all([
    listAll<Album>(args.url, "/api/library/albums", args.pageSize),
    listAll<Artist>(args.url, "/api/library/artists", args.pageSize),
    listAll<Playlist>(args.url, "/api/library/playlists", args.pageSize),
  ]);
  const source = new Database(input, { readonly: true });
  let tracks: Track[];
  try { tracks = readTracks(source); }
  finally { source.close(); }
  if (tracks.length < args.minTracks)
    throw new Error(`Only ${tracks.length} eligible tracks in OwnTone DB; refusing to publish empty cache`);
  if (MIN_RATING > 0 && !tracks.some(t => t.rating >= MIN_RATING))
    throw new Error(`No tracks have rating >= ${MIN_RATING}; check the Music.app XML import and itunes_overrides before generating voice commands`);
  // Check source has not entered an update while we were reading its database.
  const after = await api<LibraryStatus>(args.url, "/api/library");
  if (after.updating !== false || after.updated_at !== status.updated_at || after.songs !== status.songs)
    throw new Error("OwnTone library changed during export; run again after the scan completes");

  console.log(`Read ${tracks.length} compatible tracks, ${apiAlbums.length} albums, ` +
    `${apiArtists.length} artists, ${apiPlaylists.length} playlists`);
  if (!apiPlaylists.length) console.warn("No playlists returned by OwnTone; verify XML playlist import if this is unexpected");

  const tmp = `${output}.tmp-${process.pid}`;
  if (existsSync(tmp)) unlinkSync(tmp);
  const db = new Database(tmp, { create: true });
  try {
    db.exec(schema);
    const insertTrack = db.prepare(`INSERT INTO tracks
      (track_id,name,artist,album_artist,album,genre,rating,compilation,year,track_number,disc_number,location,path,uri)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const insertPlaylist = db.prepare("INSERT INTO playlists (playlist_id,name,path,uri) VALUES (?,?,?,?)");
    const insertAlbum = db.prepare("INSERT INTO albums (album_id,name,artist,uri,track_count) VALUES (?,?,?,?,?)");
    const insertArtist = db.prepare("INSERT INTO artists (artist_id,name,uri) VALUES (?,?,?)");
    const voxAlbum = db.prepare("INSERT INTO vox_albums (sentence,album,artist,album_id,uri) VALUES (?,?,?,?,?)");
    const voxArtist = db.prepare("INSERT INTO vox_artists (sentence,artist,artist_id,uri) VALUES (?,?,?,?)");
    const voxGenre = db.prepare("INSERT INTO vox_genres (sentence,genre) VALUES (?,?)");
    const voxPlaylist = db.prepare("INSERT INTO vox_playlists (sentence,playlist_id) VALUES (?,?)");
    const voxTrack = db.prepare("INSERT INTO vox_tracks (sentence,track_id) VALUES (?,?)");
    const info = db.prepare("INSERT INTO sync_info (key,value) VALUES (?,?)");

    const result = db.transaction(() => {
      for (const t of tracks) {
        insertTrack.run(t.track_id, t.name, t.artist, t.album_artist, t.album, t.genre,
          t.rating, t.compilation, t.year, t.track_number, t.disc_number, t.location, t.path, t.uri);
      }
      for (const p of apiPlaylists) {
        if (p.folder) continue;
        if (!Number.isSafeInteger(Number(p.id)) || Number(p.id) <= 0) continue;
        insertPlaylist.run(Number(p.id), p.name, p.path ?? null, p.uri);
      }
      for (const a of apiAlbums) {
        if (isUnknownAlbum(a.name)) continue;
        insertAlbum.run(canonicalId(a.id), a.name, a.artist, a.uri, a.track_count ?? null);
      }
      for (const a of apiArtists) insertArtist.run(canonicalId(a.id), a.name, a.uri);

      const albumMap = new Map<string, Album[]>();
      const albumsByName = new Map<string, Album[]>();
      for (const a of apiAlbums) {
        if (isUnknownAlbum(a.name)) continue;
        const key = keyOf(a.name, a.artist);
        albumMap.set(key, [...(albumMap.get(key) ?? []), a]);
        const nameKey = norm(a.name);
        albumsByName.set(nameKey, [...(albumsByName.get(nameKey) ?? []), a]);
      }
      const artistMap = new Map<string, Artist[]>();
      for (const a of apiArtists) artistMap.set(norm(a.name), [...(artistMap.get(norm(a.name)) ?? []), a]);

      // Preserve old 'doAlbums' eligibility and phrase behavior, with deterministic grouping.
      const albumGroups = new Map<string, { album: string; artist: string | null; compilation: boolean; maxRating: number }>();
      for (const t of tracks) {
        if (!t.album || t.track_number == null) continue;
        const derived = t.album_artist || t.artist || "";
        const key = keyOf(t.album, derived);
        const prev = albumGroups.get(key);
        if (!prev) albumGroups.set(key, { album: t.album, artist: derived || null,
          compilation: t.compilation === 1, maxRating: t.rating });
        else { prev.maxRating = Math.max(prev.maxRating, t.rating); prev.compilation ||= t.compilation === 1; }
      }
      let ambiguousAlbums = 0;
      for (const g of albumGroups.values()) {
        if (g.maxRating < MIN_RATING || !filterAlbums(g.album)) continue;
        const sentence = scrubAlbumName(g.album);
        if (!sentence) continue;
        let matches = albumMap.get(keyOf(g.album, g.artist)) ?? [];
        if (!matches.length) {
          const sameTitle = albumsByName.get(norm(g.album)) ?? [];
          console.log(`sameTitle ${g.album}`);
          if (sameTitle.length === 1) matches = sameTitle;
        }
        if (matches.length !== 1) { ambiguousAlbums++; continue; }
        const match = matches[0];
        voxAlbum.run(sentence, g.album, null, canonicalId(match.id), match.uri);
        if (!g.compilation && g.artist) {
          const byArtist = scrubArtistName(g.artist);
          if (byArtist) voxAlbum.run(`${sentence} by ${byArtist}`, g.album, g.artist,
            canonicalId(match.id), match.uri);
        }
      }

      const maxArtistRating = new Map<string, { artist: string; rating: number }>();
      const genres = new Map<string, string>();
      for (const t of tracks) {
        if (t.artist) {
          const key = norm(t.artist);
          const prev = maxArtistRating.get(key);
          if (!prev || prev.rating < t.rating) maxArtistRating.set(key, { artist: t.artist, rating: t.rating });
        }
        if (t.genre) genres.set(norm(t.genre), t.genre);
      }
      for (const { artist, rating } of maxArtistRating.values()) {
        if (rating < MIN_RATING || !filterArtists(artist)) continue;
        const sentence = scrubArtistName(artist);
        if (!sentence || blocked(sentence)) continue;
        const matches = artistMap.get(norm(artist)) ?? [];
        const match = matches.length === 1 ? matches[0] : null;
        // Track artists may differ from OwnTone album artists; retain the phrase.
        voxArtist.run(sentence, artist, match ? canonicalId(match.id) : null, match?.uri ?? null);
      }
      for (const genre of genres.values()) {
        if (!genre.trim() || !filterGenres(genre)) continue;
        const sentence = scrubGenre(genre.toLowerCase());
        if (sentence && !blocked(sentence)) voxGenre.run(sentence, genre);
      }
      for (const playlist of apiPlaylists) {
        if (playlist.folder || !filterPlaylists(playlist.name)) continue;
        const sentence = (substitutions.playlists[playlist.name] || playlist.name).toLowerCase();
        if (sentence && sentence !== "," && !blocked(sentence))
          voxPlaylist.run(sentence, Number(playlist.id));
      }
      const excluded = new Set(((EXCLUDE_GENRES ?? []) as string[]).map(norm));
      for (const t of tracks) {
        if (!t.name || t.rating < MIN_RATING || !filterTracks(t.name) || t.name === "something") continue;
        // Old SQL: when EXCLUDE_GENRES is nonempty, NULL genres don't match NOT IN.
        if (excluded.size && (!t.genre || excluded.has(norm(t.genre)))) continue;
        const sentence = scrubTrackName(t.name);
        const byArtist = `${sentence} by ${scrubArtistName(t.artist ?? "")}`;
        for (const s of [sentence, byArtist]) if (s && !blocked(s)) voxTrack.run(s, t.track_id);
      }
      info.run("generated_at", new Date().toISOString());
      info.run("owntone_db", input);
      info.run("owntone_updated_at", status.updated_at ?? "");
      info.run("owntone_db_mtime_ms", String(statSync(input).mtimeMs));
      info.run("owntone_song_count", String(status.songs));
      info.run("eligible_track_count", String(tracks.length));
      return { ambiguousAlbums };
    }).immediate();

    const problems = db.query("PRAGMA foreign_key_check").all();
    if (problems.length) throw new Error(`Foreign key violations: ${JSON.stringify(problems.slice(0, 5))}`);
    const count = (table: string) => (db.query(`SELECT count(*) as n FROM ${table}`).get() as {n:number}).n;
    console.log("Voice rows:", Object.fromEntries([
      "vox_albums", "vox_artists", "vox_genres", "vox_playlists", "vox_tracks"
    ].map(t => [t, count(t)])));
    if (result.ambiguousAlbums) console.warn(`Skipped ${result.ambiguousAlbums} ambiguous/unmatched album groups`);
    db.close();
    renameSync(tmp, output);
    console.log(`Published ${output}`);
  } catch (error) {
    db.close();
    if (existsSync(tmp)) unlinkSync(tmp);
    throw error;
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
