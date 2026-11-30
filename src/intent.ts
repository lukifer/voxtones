// import Shuffler from "shuffle-array";

import baseConfig     from "./config";
// import { mqtt }   from "./players/mqtt";
// import SFX        from "./sfx";
// import { player } from "../index";

export type IntentResponse = Promise<OwnToneAction | void>
export type Config = typeof baseConfig;

let config: Config;

import {
  scrubArtistName,
  scrubTrackName,
} from "./scrub"

import {
  queryPlaylist,
  queryRandomAlbumByArtist,
  queryTracksByArtist,
  queryTracksByName,
  queryTracksByArtistAlbumNumber,
  queryTracksByAlbum,
  queryTracksByGenre,
  // queryTracksByPlaylist,
  queryTracksByYear,
  trackLocations,
  AlbumTracks,
  Tracks,
} from "./query";

import {
  arrayWrap,
  between,
  execp,
  ffprobeTags,
  locationUriToPath,
  readJson,
  removeNth,
  rnd,
  wait,
  writeCache,
} from "./utils";

import {
  PlayOptions,
  MessageBase,
  Message,
  MessageIntent,
  MessagePlayAlbum,
  MessagePlayArtist,
  MessagePlayArtistAlbumByNumber,
  MessagePlayRandomAlbumByArtist,
  MessagePlayGenre,
  MessagePlayTrack,
  MessagePlayYear,
  MessageStartPlaylist,
  MessageJumpToTrack,
  NumberMap,
  OwnToneAction,
  PlayStateCache,
  StringTuple,
} from "./types";

const ord = readJson(`${__dirname}/../data/ordinalWords.json`);
const ordinalToNum: NumberMap =
  ord.reduce((acc: NumberMap, x: StringTuple) => ({
    ...acc,
    [x[1]]: parseInt(x[0]) - 1,
  }), {} as NumberMap);

const playNow = (playAction: string, pos = 0) => playAction === "queue" ? [
  "&playback=start",
] : [
  "&clear=true",
  "&playback=start",
  `&playback_from_position=${pos}`,
];

const apiAddTracks = (
  tracks: Tracks,
  playAction: string,
  extra?: string[],
  pos?: number
) => ({
  method: "POST",
  apiUrl: [
    "/api/queue/items/add",
    `?uris=${tracks.map(x => x.uri).join(",")}`,
    ...(extra ?? []),
    ...playNow(playAction, pos),
  ].join(""),
  tracks: trackLocations(tracks),
});

const apiAddAlbumTracks = (
  albumTracks: AlbumTracks,
  playAction: string,
  extra?: string[],
  pos?: number
) => ({
  method: "POST",
  apiUrl: [
    "/api/queue/items/add",
    `?uris=${albumUrisString(albumTracks)}`,
    ...(extra ?? []),
    ...playNow(playAction, pos),
  ].join(""),
  tracks: trackLocations(albumTracks),
});

const albumUrisString = (albumTracks: AlbumTracks) => (
  albumTracks.find(x => x.albumUri)?.albumUri
  ?? albumTracks.map(x => x.uri).join(",")
);


let cachedIntents: {[text: string]: Message} = {};
export async function textToIntent(text: string, allowedIntents?: MessageIntent[]): Promise<Message | null> {
  const { VOICE2JSON_BIN, VOICE2JSON_PROFILE } = config;
  if(!cachedIntents[text]) {
    const flags = `--text-input --replace-numbers ${allowedIntents ? `-f ${allowedIntents.join(',')}` : ''}`;
    const cmds = [
      `echo '${text}'`,
      `${VOICE2JSON_BIN} --profile ${VOICE2JSON_PROFILE} recognize-intent ${flags}`,
    ];
    const { stdout } = await execp(cmds.join(" | "));

    try {
      cachedIntents[text] = JSON.parse(stdout) as Message;
      return cachedIntents[text];
    } catch(err: any) {
      return null;
    }
  } else {
    return cachedIntents[text] as Message;
  }
}

async function doPlayArtist(msg: MessagePlayArtist, best = false): IntentResponse {
  const { MIN_RATING_BEST, MIN_RATING } = config;
  const { slots } = msg;
  if(!slots?.artist) return err("no artist", msg);
  const minRating = best ? MIN_RATING_BEST : MIN_RATING;
  const artistTracks = await queryTracksByArtist(msg, minRating);
  if(!artistTracks?.length) {
    return err("no tracks", msg);
  }

  return apiAddTracks(
    artistTracks,
    slots.playaction,
    ["&shuffle=true"]
  );
}

async function doPlayRandomAlbumByArtist(msg: MessagePlayRandomAlbumByArtist): IntentResponse {
  const { slots } = msg;
  if(!slots?.artist) return err("no albums for artist", msg);
  const albumTracks = await queryRandomAlbumByArtist(msg);
  if(!albumTracks?.length) {
    return err("no tracks", msg);
  }

  return apiAddAlbumTracks(
    albumTracks,
    slots.playaction
  );
}

async function doPlayArtistAlbumByNumber(msg: MessagePlayArtistAlbumByNumber): IntentResponse {
  const { slots } = msg;
  if(!slots?.albumnum || !slots?.artist) return err("no artist or album number", msg);
  const albumNumTracks = await queryTracksByArtistAlbumNumber(msg);
  if(!albumNumTracks?.length) {
    return err(`no tracks found for ${slots.artist} ${slots.albumnum} album`, msg);
  }

  return apiAddAlbumTracks(
    albumNumTracks,
    slots.playaction
  );
}

export async function doPlayAlbum(msg: MessagePlayAlbum): IntentResponse {
  const { slots } = msg;
  const albumTracks = await queryTracksByAlbum(msg);
  if(!albumTracks?.length) {
    return err(`no tracks found for album ${slots.album}`, msg);
  }

  if (slots.tracknumword && !slots.tracknum) {
    slots.tracknum = ordinalToNum[slots.tracknumword];
  }

  return apiAddAlbumTracks(
    albumTracks,
    slots.playaction,
    [],
    slots.tracknum ?? 0,
  );
}

export async function doPlayGenre(msg: MessagePlayGenre, best: boolean = false): IntentResponse {
  const { MIN_RATING_BEST, MIN_RATING } = config;
  const { slots } = msg;
  if(!slots?.genre) return err("no genre", msg);
  const minRating = best ? MIN_RATING_BEST : MIN_RATING;
  const genreTracks = await queryTracksByGenre(msg, minRating);
  if(!genreTracks?.length) {
    return err(`no tracks found for genre ${slots.genre}`, msg);
  }

  return apiAddTracks(
    genreTracks,
    slots.playaction,
    ["&shuffle=true"]
  );
}

export async function doStartPlaylist(msg: MessageStartPlaylist): IntentResponse {
  const { slots } = msg;
  const { playlistaction } = slots;
  if(!slots?.playlist) return err("no playlist", msg);

  // const playlistTracks = await queryTracksByPlaylist(msg, MAX_QUEUED_TRACKS);
  const playlist = await queryPlaylist(msg);
  
  const apiUrl = [
    "/api/queue/items/add",
    `?uris=${playlist?.uri}`,
    `&shuffle=${playlistaction === "shuffle"}`,
    ...playNow(`${playlistaction}`),
  ];

  return ({
    method: "POST",
    apiUrl: apiUrl.join(""),
  });
  // const playlistTracks = await queryTracksByPlaylist(msg, MAX_QUEUED_TRACKS);
  // if(!playlistTracks?.length) {
  //   return err(`no tracks found for playlist ${slots.playlist}`, msg);
  // } else {
  //   const shuffle = (playlistaction === "shuffle");
  //   await playTracks(trackLocations(playlistTracks), { shuffle, queue: false });
  // }
}

export async function doPlayTrack(msg: MessagePlayTrack): IntentResponse {
  const { slots } = msg;
  if(!slots?.track) return err("no track", msg);
  const tracks = await queryTracksByName(msg);
  if(!tracks?.length) {
    return err(`no tracks found for ${slots.track}`, msg);
  }

  return apiAddTracks(
    tracks,
    slots.playaction,
    ["&shuffle=true"]
  );
}

export async function doPlayYear(msg: MessagePlayYear, best = false) {
  const { MIN_RATING_BEST, MIN_RATING } = config;
  const { slots } = msg;
  const { decade, year } = slots;
  if(!year && !decade) return err("no year", msg);
  const minRating = best ? MIN_RATING_BEST : MIN_RATING;
  const yearTracks = await queryTracksByYear(msg, minRating);
  if(!yearTracks?.length) {
    return err("no tracks", msg);
  }

  return apiAddTracks(
    yearTracks,
    slots.playaction,
    ["&shuffle=true"]
  );
}

export async function doJumpToTrack(msg: Pick<MessageJumpToTrack, "slots">) {
  // const { slots } = msg;
  // if(!slots?.tracknum && !slots?.tracknumword) return err("no track", msg);
  // const num = slots?.tracknum || (ordinalToNum[slots.tracknumword!] + 1);

  // // const currentTracks = await player.getTracks();
  // // const i = await player.currentTrackIndex();
  // if (!currentTracks || !currentTracks[i])
  //   return err("current track not found", msg)

  // const file = locationUriToPath(currentTracks[i].uri);
  // const current = await ffprobeTags(file, ["album", "track"]);

  // const trackNum = parseInt(current?.track)
  // const diff = num - trackNum;
  // if (trackNum && diff) {
  //   // await player.pause();
  //   // if (diff > 0) for (let i = 0; i < diff; i++) await player.next();
  //   // if (diff < 0) for (let i = 0; i > diff; i--) await player.previous();
  //   // await player.play();
  // }
}

export async function doIntent(raw: MessageBase, extraConf?: Partial<Config>): IntentResponse {
  config = { ...baseConfig, ...(extraConf ?? {}) };
  // console.log('doIntent', raw)
  if(!raw?.text || !raw?.intent?.name || !raw.slots) {
    // SFX.unrecognized();
    return err("no intent", raw);
  }
  // const msg: Message = { ...raw, intentName: raw.intent.name }; // FIXME
  const msg = { ...raw, intentName: raw.intent.name } as Message;
  switch(msg.intentName) {
    case "PlayAlbum":               return await doPlayAlbum(msg);
    case "PlayArtist":              return await doPlayArtist(msg);
    case "PlayArtistBest":          return await doPlayArtist(msg, true);
    case "PlayArtistAlbumByNumber": return await doPlayArtistAlbumByNumber(msg);
    case "PlayGenre":               return await doPlayGenre(msg);
    case "PlayGenreBest":           return await doPlayGenre(msg, true);
    case "PlayRandomAlbumByArtist": return await doPlayRandomAlbumByArtist(msg);
    case "StartPlaylist":           return await doStartPlaylist(msg);
    case "PlayTrack":               return await doPlayTrack(msg);
    case "PlayYear":                return await doPlayYear(msg);
    case "PlayYearBest":            return await doPlayYear(msg, true);
    case "JumpToTrack":             return await doJumpToTrack(msg);

    case "NextTrack":     return await nextTrack();
    case "PreviousTrack": return await previousTrack();

    // case "Resume": return await player.play();
    // case "Stop":   return await player.pause();

    // case "Nevermind": return await SFX.ok();

    case "Alias":
      const { text } = msg;
      if(!config.ALIAS[text]) return err("no alias", msg);
      const aliasedIntent = await textToIntent(config.ALIAS[text]);
      if(aliasedIntent) {
        await doIntent(aliasedIntent);
      } else {
        // SFX.error();
      }
      break;

    case "MusicVolumeSet":
      if(!msg?.slots?.volume) return err("no volume", msg);
      // setVol(between(0, msg?.slots.volume, 100));
      break;

    case "MusicVolumeChange":
      if(!msg?.slots?.direction) return err("no direction", msg);
      const {direction} = msg.slots;
      //      if(direction ===   "up") changeVol( 10);
      // else if(direction === "down") changeVol(-10);
      break;

    case "WhatIsPlaying":
      // const currentTracks = await player.getTracks();
      // const i = await player.currentTrackIndex();
//       const file = locationUriToPath(currentTracks[i].uri);
//       const tags = await ffprobeTags(file, ["artist", "title"]);
// 
//       SFX.speak(`${scrubTrackName(tags.title)} by ${scrubArtistName(tags.artist)}`);
      break;

    case "WhatIsTime":
      const { stdout } = await execp([
        `if [ $(date +%M) != "00" ]`,
        `then date '+%-H %M %p'`,
        `else echo -n $(date +%-H)`,
        `echo -n " oh clock "`,
        `date +%p`,
        `fi`
      ].join(";"));
      // SFX.speak(stdout.replace("\n", "").replace(/([a|p])m/, "$1 m"));
      break;

    // case "ReadLog":
    //   const log = await execp(`tail -n 1 ${__dirname}/log.txt`);
    //   console.log(log.stdout);
    //   SFX.speak(log.stdout);
    //   break;

    // case "Retrain":
    //   await train();
    //   break;
    //
    // case "Restart":
    //   if(ALLOW_SHUTDOWN) {
    //     SFX.ok();
    //     exec("sudo reboot now");
    //   } else {
    //     SFX.error();
    //     LED.flashErr();
    //   }
    //   break;
    //
    // case "Shutdown":
    //   if(ALLOW_SHUTDOWN) {
    //     SFX.ok();
    //     exec("sudo shutdown now");
    //   } else {
    //     SFX.error();
    //     LED.flashErr();
    //   }
    //   break;

    default:
      // if(MQTT_PASSTHROUGH_INTENTS.includes((msg as any).intentName as string)) {
      //   mqtt(MQTT_IP).publish("voice2json", JSON.stringify(msg));
      // } else {
      //   LED.flashErr();
      //   return err("command unrecognized", msg);
      // }
  }
}

export async function previousTrack() {
  // const pos = await player.getTimePosition();
  // const idx = await player.currentTrackIndex();
  // if(pos < PREV_TRACK_MS && idx > 0) {
  //   await player.previous();
  // } else {
  //   await player.seek(0);
  // }
}

export async function nextTrack() {
  // await player.next();
}

function err(msg: string, also: unknown): Awaited<IntentResponse> {
  console.log(`err: ${msg}`, also);
  return ({ error: msg });
  // LED.flashErr();
  // SFX.error();
}
