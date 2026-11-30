import * as fs from "fs";

import { dbExecScript } from "../src/db";
import { execp } from "../src/utils";

import {
  queryRandomAlbumByArtist,
  queryTracksByName,
  queryTracksByAlbum,
  queryTracksByArtist,
  queryTracksByArtistAlbumNumber,
  queryTracksByGenre,
  // queryTracksByPlaylist,
  queryTracksByYear,
  trackLocations,
  AlbumTracks,
  Tracks,
} from "../src/query";

import { type IntentResponse } from "../src/intent";

import {
  allegaeonConcertoEp,
  bannedOnVulcan,
  danseFiles,
} from "./mockData";

import {
  acesHigh,
  acesHighByIronMaiden,
  acesHighBySteveAndSeagulls,
  albumBannedOnVulcan,
  artistPowerGlove,
  bestOfAllegaeon,
  bestOfSixtyFive,
  bestProgRockAughtThree,
  fiftiesSwing,
  genreBlues,
  junoReactorAlbum,
  progRockSeventySix,
  queueAha,
  startPlaylistDanse,
} from "./mockIntents";

import latestAlbumByNirvana    from "./mockIntents/latestAlbumByNirvana.json";
import seventhAlbumByAllegaeon from "./mockIntents/seventhAlbumByAllegaeon.json";

import {
  MessagePlayAlbum,
  MessagePlayArtist,
  MessagePlayArtistAlbumByNumber,
  MessagePlayGenre,
  MessagePlayRandomAlbumByArtist,
  MessagePlayTrack,
  MessagePlayYear,
  MessageStartPlaylist,
  OwnToneAction,
} from "../src/types";

const testDbSql = fs.readFileSync(`${__dirname}/testDb.sql`, {encoding: "utf-8"})

function expectTrackLocations(tracks: Tracks | null, locations: string[]) {
  expect(trackLocations(tracks)).toEqual(locations);
}

async function cliTest(jsonFile: string, flags?: "-t") {
  const cmds = [
    `cat tests/mockIntents/${jsonFile}`,
    `bun scripts/cli.ts ${flags ?? ''} -c '{ "PATH_DATABASE": "tests/testDb.sql" }'`
  ];
  // console.log(cmds.join(" | "));
  const result = await execp(cmds.join(" | "));
  // console.log(result.stdout.trim());
  if (flags === "-t") {
    return JSON.parse(result.stdout.trim()) as AlbumTracks;
  } else {
    try {
      JSON.parse(result.stdout.trim())
    } catch(err) {
      console.log(err);
      return {} as IntentResponse;
    }
    return JSON.parse(result.stdout.trim()) as IntentResponse;
  }
}

jest.mock("../src/config", () => {
  const { mockConfig } = require("./configMock");
  return mockConfig();
});

beforeEach(async () => {
  await dbExecScript(testDbSql);
  global.Math.random = () => 0.38;
});

const escSpace = (str: string) => str.replace(/\s/g, '%20')

test("handles a 'queue by artist' intent", async () => {
  const tracks = await queryTracksByArtist(queueAha as MessagePlayArtist, 80);
  const expected = [
    `A-Ha/Hunting High and Low/01 Take on Me.mp3`
  ].map(escSpace);
  expectTrackLocations(tracks, expected);
});

test("handles a 'play best by artist' intent", async () => {
  const tracks = await queryTracksByArtist(bestOfAllegaeon as MessagePlayArtist, 100);
  expect(trackLocations(tracks).includes(allegaeonConcertoEp[0])).toBeTruthy();
  expect(trackLocations(tracks).includes(allegaeonConcertoEp[1])).toBeFalsy();
});

test("handles a 'play nth album by artist' intent", async () => {
  const intent = { ...seventhAlbumByAllegaeon, intentName: seventhAlbumByAllegaeon.intent.name }
  const tracks = await queryTracksByArtistAlbumNumber(intent as MessagePlayArtistAlbumByNumber);

  expectTrackLocations(tracks, allegaeonConcertoEp);

  const cliTracks = await cliTest('seventhAlbumByAllegaeon.json', '-t') as AlbumTracks;
  expect(cliTracks[0].uri).toBe("library:track:62");
  expect(cliTracks[0].albumUri).toBe("library:album:7575408904798802216");

  const cliResponse = await cliTest('seventhAlbumByAllegaeon.json') as OwnToneAction;
  expect(cliResponse.apiUrl).toMatchInlineSnapshot(`"/api/queue/items/add?uris=library:album:7575408904798802216&playback=start&playback_from_position=0"`);
});

test("handles a 'play latest album by artist' intent", async () => {
  const intent = { ...latestAlbumByNirvana, intentName: latestAlbumByNirvana.intent.name }
  const tracks = await queryTracksByArtistAlbumNumber(intent as MessagePlayArtistAlbumByNumber);

  const expected = [
    `Nirvana/Unplugged In New York/01 About A Girl.mp3`
  ].map(escSpace);
  expectTrackLocations((tracks ?? []).slice(0, 1), expected);

  const cliTracks = await cliTest('latestAlbumByNirvana.json', '-t') as AlbumTracks;
  expectTrackLocations(cliTracks.slice(0, 1), expected);
  expect(cliTracks[0].uri).toBe("library:track:5");
  expect(cliTracks[0].albumUri).toBe("library:album:6813529232236168725");

  const cliResponse = await cliTest('latestAlbumByNirvana.json') as OwnToneAction;
  expect(cliResponse.apiUrl).toMatchInlineSnapshot(`"/api/queue/items/add?uris=library:album:6813529232236168725&playback=start&playback_from_position=0"`);
});

test("handles a 'play random album by artist' intent", async () => {
  const tracks = await queryRandomAlbumByArtist(junoReactorAlbum as MessagePlayRandomAlbumByArtist);
  const testFiles = [
    `01 Conga Fury.mp3`,
    `02 Magnetic (Robert Liener Remix).mp3`,
    `03 Feel The Universe (Kox Box Remix).mp3`,
  ].map(mp3 => `Juno Reactor/Conga Fury (EP)/${mp3}`).map(escSpace);
  expectTrackLocations(tracks, testFiles);
});

test("parses a 'play album' intent", async () => {
  const tracks = await queryTracksByAlbum(albumBannedOnVulcan as MessagePlayAlbum);
  expectTrackLocations(tracks, bannedOnVulcan);
});

test("handles a 'start playlist' intent", async () => {
  // const tracks = await queryTracksByPlaylist(startPlaylistDanse as MessageStartPlaylist);
  // expectTrackLocations(tracks, danseFiles);
});

test("handles a 'play track' intent", async () => {
  const intents = [
    acesHigh,
    acesHighBySteveAndSeagulls,
    acesHighByIronMaiden,
  ] as MessagePlayTrack[];
  const testFiles = {
    "":                   escSpace("Iron Maiden/Powerslave/01 Aces High.mp3"),
    "iron maiden":        escSpace("Iron Maiden/Powerslave/01 Aces High.mp3"),
    "steve and seagulls": escSpace("Steve 'n' Seagulls/Brothers In Farms/01 Aces High.mp3"),
  }
  Object.entries(testFiles).forEach(async ([artist, file], idx) => {
    const tracks = await queryTracksByName(intents.find(x =>
      x.text === `play track aces high${artist ? ` by ${artist}` : ""}`)!
    );
    expectTrackLocations(tracks, idx === 0 ? Object.values(testFiles).slice(1) : [file])
  })
});

test("handles a 'play genre' intent", async () => {
  const tracks = await queryTracksByGenre(genreBlues as MessagePlayGenre, 80);
  const expected = [
    `The Blues Brothers/The Definitive Collection/18 Shake Your Tailfeather [feat. Ray Charles].mp3`
  ].map(escSpace);
  expectTrackLocations(tracks, expected);
});

test("handles a 'play some progressive rock from nineteen seventy six' intent", async () => {
  const tracks = await queryTracksByGenre(progRockSeventySix as MessagePlayGenre, 80);
  expectTrackLocations(tracks, [`Rush/2112/02 A Passage To Bangkok.mp3`].map(escSpace));
});

test("handles a 'play the best progressive rock from two thousand and three' intent", async () => {
  const tracks = await queryTracksByGenre(bestProgRockAughtThree as MessagePlayGenre, 80);
  const expected = [
    `The Mars Volta/Unknown Album/Inertiatic ESP.mp3`,
    `The Mars Volta/Unknown Album/This Apparatus Must Be Unearthed.mp3`,
  ].map(escSpace);
  expectTrackLocations(tracks, expected);
});

test("handles a 'play some swing from the fifties' intent", async () => {
  const tracks = await queryTracksByGenre(fiftiesSwing as MessagePlayGenre, 80);
  expectTrackLocations(tracks, [`Dean Martin/Unknown Album/How D'ya Like Your Eggs.mp3`].map(escSpace));
});

test("handles a 'play best of nineteen sixty five' intent", async () => {
  const tracks = await queryTracksByYear(bestOfSixtyFive as MessagePlayYear, 100);
  expectTrackLocations(tracks, [`Compilations/Pulp Fiction/13 Flowers On The Wall.mp3`].map(escSpace));
});

test("matches an artist with different spelling but the same pronounciation", async () => {
  const tracks = await queryTracksByArtist(artistPowerGlove as MessagePlayArtist, 80);
  const expected = [
    `Power Glove/EP I/01 Streets of 2043.mp3`,
    `Powerglove/Saturday Morning Apocalypse/06 Transformers.mp3`,
  ].map(escSpace);
  expectTrackLocations(tracks, expected);
});
