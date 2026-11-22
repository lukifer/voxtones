import { sql } from "@databases/sqlite";

import {
  dbQuery,
  dbRawValue,
} from "./db";

import {
  PlaylistEntity,
  TrackEntity,
} from "./generated/dbTypes";

import {
  readJson,
  rnd,
} from "./utils";

import config from "./config";
type Config = typeof config;

import {
  Message,
  MessageBase,
  MessagePlayAlbum,
  MessagePlayArtist,
  MessagePlayArtistAlbumByNumber,
  MessagePlayRandomAlbumByArtist,
  MessagePlayGenre,
  MessagePlayTrack,
  MessagePlayYear,
  MessageStartPlaylist,
  NumberMap,
  StringTuple,
} from "./types";

export type Tracks = Array<Pick<TrackEntity, 'location' | 'uri'>>
export type AlbumTracks = Array<Pick<TrackEntity, 'location' | 'uri'> & { albumUri: string }>
export type ArtistTracks = Array<Pick<TrackEntity, 'artist' | 'location' | 'uri'>>
export type ArtistAlbumTracks = Array<Pick<TrackEntity, 'artist' | 'location' | 'uri'> & { albumUri: string }>
export type Playlist = Pick<PlaylistEntity, 'uri'>

const {log} = console;
function err(msg: string, also?: unknown) {
  log(`err: ${msg}`, also);
  return null;
}

const years   = readJson(`${__dirname}/../data/years.json`);
const decades = readJson(`${__dirname}/../data/decades.json`);

const ord = readJson(`${__dirname}/../data/ordinalWords.json`);
const ordinalToNum: NumberMap =
  ord.reduce((acc: NumberMap, x: StringTuple) => ({
    ...acc,
    [x[1]]: parseInt(x[0]) - 1,
  }), {} as NumberMap);

export function trackLocations(
  files: Tracks | null,
  split = "/iTunes%20Media/Music/"
) {
  return files?.map(f => (f.location ?? '').split(split)[1] || "") ?? [];
}

export const whereYear = (year: number, range?: number) =>
  range
  ? sql`AND t.year >= ${year} AND t.year <= ${year+range}`
  : sql`AND t.year = ${year}`;

export async function queryTracksByArtist(msg: MessagePlayArtist, minRating: number): Promise<Tracks | null> {
  const { slots } = msg;
  if(!slots?.artist) return err("no artist", msg);

  const artistTracks = await dbQuery(sql`
    SELECT t.location, t.uri
    FROM vox_artists va
    INNER JOIN tracks t ON va.artist = t.artist
    WHERE va.sentence = ${slots.artist} AND t.rating >= ${minRating}
  `) as Tracks;

  if(!artistTracks?.length) {
    return err(`no tracks for ${slots.artist}`, msg);
  } else {
    return artistTracks;
  }
}

export async function queryRandomAlbumByArtist(msg: MessagePlayRandomAlbumByArtist): Promise<AlbumTracks | null> {
  const { slots } = msg;
  if(!slots?.artist) return err("no albums for artist", msg);

  const [{ count }] = await dbQuery(sql`
    SELECT COUNT(DISTINCT t.album) as count
    FROM vox_artists va
    INNER JOIN tracks t ON va.artist = IFNULL(t.album_artist, t.artist)
    WHERE va.sentence = ${slots.artist} AND album IS NOT NULL AND album != "" AND year IS NOT NULL
    GROUP BY va.sentence
  `) as Array<{count: number}>;

  if (!count) {
    return err(`no albums for ${slots.artist}`, msg);
  } else {
    return queryTracksByArtistAlbumNumber({
      ...msg,
      intentName: "PlayArtistAlbumByNumber",
      slots: {
        playaction: msg.slots.playaction,
        artist: slots.artist,
        albumnum: ord[rnd(count)]?.[1] || "first",
      },
    })
  }
}

export async function queryTracksByArtistAlbumNumber(msg: MessagePlayArtistAlbumByNumber): Promise<AlbumTracks | null> {
  const { slots } = msg;
  if(!slots?.albumnum || !slots?.artist) return err("no artist or album number", msg);
  const albumIndex = ordinalToNum[slots.albumnum] || 0;
  const direction = dbRawValue(slots.albumnum === "latest" ? "DESC" : "ASC");
  const albumNumTracks = await dbQuery(sql`
    SELECT tracks.location, tracks.uri, al.uri as albumUri
    FROM tracks
    INNER JOIN (
      SELECT t.album, IFNULL(t.album_artist, t.artist) as album_artist
      FROM vox_artists va
      INNER JOIN tracks t ON va.artist = IFNULL(t.album_artist, t.artist)
      WHERE va.sentence = ${slots.artist}
        AND t.album IS NOT NULL
        AND t.album != ""
        AND t.year IS NOT NULL
        AND (t.compilation IS NULL OR t.compilation = 0)
      GROUP BY t.album, t.year
      ORDER BY t.year ${direction}
      LIMIT 1 OFFSET ${albumIndex}
    ) as a ON a.album = tracks.album AND a.album_artist = IFNULL(tracks.album_artist, tracks.artist)
    LEFT JOIN albums al ON al.name = tracks.album AND al.artist = a.album_artist
    ORDER BY tracks.disc_number ASC, tracks.track_number ASC
  `) as AlbumTracks;

  if(!albumNumTracks?.length) {
    // return err(`no tracks found for ${slots.artist} album #${albumIndex}`, msg);
    return err(`no tracks found for ${slots.artist} album #${albumIndex}`);
  } else {
    return albumNumTracks;
  }
}

export async function queryTracksByAlbum(msg: MessagePlayAlbum): Promise<ArtistAlbumTracks | null> {
  const { slots } = msg;
  const albumTracks = await dbQuery(sql`
    SELECT t.location, t.artist, t.uri, al.uri as albumUri
    FROM vox_albums va
    INNER JOIN tracks t ON va.album = t.album AND (va.artist IS NULL OR va.artist = IFNULL(t.album_artist, t.artist))
    LEFT JOIN albums al ON al.artist = IFNULL(t.album_artist, t.artist) AND al.name = t.album
    WHERE va.sentence = ${slots.album}
    GROUP BY t.track_id
    ORDER BY t.disc_number ASC, t.track_number ASC
  `) as ArtistAlbumTracks;

  // FIXME: handle multiple albums with the same name

  if (!albumTracks?.length) {
    return err(`no tracks found for album ${slots.album}`, msg);
  } else {
    return albumTracks;
  }
}

export async function queryTracksByGenre(msg: MessagePlayGenre, minRating: number): Promise<Tracks | null> {
  const { slots } = msg;
  if(!slots?.genre) return err("no genre", msg);
  const { decade, genre, year } = slots;
  const genreTracks = await dbQuery(sql`
    SELECT t.location, t.uri
    FROM vox_genres vg
    INNER JOIN tracks t ON vg.genre = t.genre
    WHERE vg.sentence = ${genre}
      AND t.rating >= ${minRating}
      ${year   ? whereYear(years[year])        : sql``}
      ${decade ? whereYear(decades[decade], 9) : sql``}
  `) as Tracks;

  if (!genreTracks?.length) {
    return err(`no tracks found for genre ${genre}`, msg);
  } else {
    return genreTracks;
  }
}

export async function queryPlaylist(msg: MessageStartPlaylist): Promise<Playlist | null> {
  const { slots } = msg;
  if(!slots?.playlist) return err("no playlist", msg);

  const playlistTracks = await dbQuery(sql`
    SELECT p.uri
    FROM vox_playlists vp
    INNER JOIN playlists p ON vp.playlist_id = p.playlist_id
    WHERE vp.sentence = ${slots.playlist}
    LIMIT 1
  `) as Array<Playlist>;

  if(!playlistTracks?.length) {
    return err(`no tracks found for playlist ${slots.playlist}`, msg);
  } else {
    return playlistTracks[0];
  }
}

// export async function queryTracksByPlaylist(msg: MessageStartPlaylist, maxTracks?: number): Promise<Tracks | null> {
//   const { slots } = msg;
//   const { playlistaction } = slots;
//   if(!slots?.playlist) return err("no playlist", msg);
//   const shuffle = (playlistaction === "shuffle");
//   const orderBy = shuffle
//     ? dbRawValue("ORDER BY RANDOM()")
//     : sql`ORDER BY ${sql.ident("pi", "pos")}`;

//   const playlistTracks = await dbQuery(sql`
//     SELECT t.location, t.persistent_id
//     FROM vox_playlists vp
//     INNER JOIN playlist_items pi ON vp.playlist_id = pi.playlist_id
//     INNER JOIN tracks t ON pi.track_id = t.track_id
//     WHERE vp.sentence = ${slots.playlist}
//     ${orderBy}
//     LIMIT ${maxTracks || 99999}
//   `) as Tracks;

//   if(!playlistTracks?.length) {
//     return err(`no tracks found for playlist ${slots.playlist}`, msg);
//   } else {
//     return playlistTracks;
//   }
// }

export async function queryTracksByName(msg: MessagePlayTrack): Promise<Tracks | null> {
  const { slots } = msg;
  if(!slots?.track) return err("no track", msg);
  const tracks = await dbQuery(sql`
    SELECT t.location, t.uri
    FROM vox_tracks vt
    INNER JOIN tracks t ON vt.track_id = t.track_id
    WHERE vt.sentence = ${slots.track}
  `) as Tracks;

  if(!tracks?.length) {
    return err(`no tracks found for ${slots.track}`, msg);
  } else {
    return tracks;
  }
}

export async function queryTracksByYear(msg: MessagePlayYear, minRating: number): Promise<Tracks | null> {
  const { slots } = msg;
  const { decade, year } = slots;
  if(!year && !decade) return err("no year", msg);
  const yearTracks = await dbQuery(sql`
    SELECT t.location, t.uri
    FROM tracks t
    WHERE t.rating >= ${minRating}
    ${year   ? whereYear(years[year])        : sql``}
    ${decade ? whereYear(decades[decade], 9) : sql``}
  `) as Tracks;

  if(!yearTracks?.length) {
    return err("no tracks", msg);
  } else {
    return yearTracks;
  }
}

export async function queryTracks(raw: MessageBase, conf: Config = config) {
  const msg = { ...raw, intentName: raw.intent.name } as Message;
  const { MIN_RATING, MIN_RATING_BEST } = conf;
  switch(msg.intentName) {
    case "PlayAlbum":               return await queryTracksByAlbum(msg);
    case "PlayArtist":              return await queryTracksByArtist(msg, MIN_RATING);
    case "PlayArtistBest":          return await queryTracksByArtist(msg, MIN_RATING_BEST);
    case "PlayArtistAlbumByNumber": return await queryTracksByArtistAlbumNumber(msg);
    case "PlayGenre":               return await queryTracksByGenre(msg, MIN_RATING);
    case "PlayGenreBest":           return await queryTracksByGenre(msg, MIN_RATING_BEST);
    case "PlayRandomAlbumByArtist": return await queryRandomAlbumByArtist(msg);
    // case "StartPlaylist":           return await queryTracksByPlaylist(msg);
    case "PlayTrack":               return await queryTracksByName(msg);
    case "PlayYear":                return await queryTracksByYear(msg, MIN_RATING);
    case "PlayYearBest":            return await queryTracksByYear(msg, MIN_RATING_BEST);
  }
  return [];
}