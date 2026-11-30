import * as fs from "fs";
import os      from "os";

import { dbExecScript } from "../src/db";
import { doIntent }     from "../src/intent";

import {
  acesHigh,
  acesHighByIronMaiden,
  acesHighBySteveAndSeagulls,
  albumBannedOnVulcan,
  albumBannedOnVulcanTrack2,
  artistPowerGlove,
  bestOfAllegaeon,
  bestOfSixtyFive,
  bestProgRockAughtThree,
  fiftiesSwing,
  genreBlues,
  jumpToTrackThree,
  junoReactorAlbum,
  latestAlbumByNirvana,
  previousTrack,
  progRockSeventySix,
  queueAha,
  shufflePlaylistDanse,
  startPlaylistDanse,
  seventhAlbumByAllegaeon,
  whatIsPlaying,
} from "./mockIntents";

const testDbSql = fs.readFileSync(`${__dirname}/testDb.sql`, {encoding: "utf-8"})

// PATH_DATABASE: "" -> in-memory sqlite for tests
jest.mock("../src/config", () => {
  const { mockConfig } = require("./configMock");
  return mockConfig();
});

beforeEach(async () => {
  await dbExecScript(testDbSql);
  global.Math.random = () => 0.38;
});

test("handles a 'queue by artist' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(queueAha) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:1`,
    "&shuffle=true",
  ].join(""));
  expect(tracks?.length).toBe(1);
  expect(tracks?.[0]).toBe(`A-Ha/Hunting%20High%20and%20Low/01%20Take%20on%20Me.mp3`);
});

test("handles a 'play best by artist' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(bestOfAllegaeon) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:35,library:track:62,library:track:44`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));
  expect(tracks?.length).toBe(3);
  expect(tracks).toContain("Allegaeon/2008%20E.P_/01%20The%20Weeds%20Will%20Prosper.mp3");
  expect(tracks).not.toContain("Allegaeon/Formshifter/01%20Behold%20(God%20I%20Am).mp3");
});

test("handles a 'play nth album by artist' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(seventhAlbumByAllegaeon) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:album:7575408904798802216`,
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));
  expect(tracks?.length).toBe(2);
  expect(tracks).toContain("Allegaeon/Concerto%20in%20Dm/01%20Concerto%20in%20Dm.mp3");
  expect(tracks).not.toContain("Allegaeon/Formshifter/01%20Behold%20(God%20I%20Am).mp3");
});

test("handles a 'play latest album by artist' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(latestAlbumByNirvana) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:album:6813529232236168725`,
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));
  expect(tracks?.length).toBe(14);
  expect(tracks?.[0]).toBe("Nirvana/Unplugged%20In%20New%20York/01%20About%20A%20Girl.mp3");
  expect(tracks).not.toContain("Nirvana/Bleach/01%20Blew.mp3");
});

test("handles a 'play random album by artist' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(junoReactorAlbum) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:album:7277215824476933515`,
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));
  expect(tracks?.length).toBe(3);
  expect(tracks?.[0]).toBe("Juno%20Reactor/Conga%20Fury%20(EP)/01%20Conga%20Fury.mp3");
  expect(tracks).not.toContain("Juno%20Reactor/Labyrinth/01%20Conquistador%20Part%201.mp3");
});

// test("parses a 'play album' intent when multiple albums are present", async () => {
//   const {mockMopidy} = (global as any);
//   await doIntent({
//     intent: {name: "PlayAlbum"},
//     slots: {album: "dangerous"},
//   });
// })

test("parses a 'play album' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(albumBannedOnVulcan) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:album:1629224025376042287`,
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));
  expect(tracks?.length).toBe(4);
  expect(tracks?.[0]).toBe("Voltaire/Banned%20on%20Vulcan/01%20Worf's%20Revenge%20(Klingon%20Rap).mp3");
});

test.skip("parses a 'jump to track three' intent", async () => {
  // const { apiUrl, tracks } = await doIntent(albumBannedOnVulcan) || {};
  // await doIntent(jumpToTrackThree);
});

test("parses a 'play album starting at track number' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(albumBannedOnVulcanTrack2) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:album:1629224025376042287`,
    "&playback=start",
    "&playback_from_position=1",
  ].join(""));
  expect(tracks?.length).toBe(4);
  expect(tracks?.[0]).toBe("Voltaire/Banned%20on%20Vulcan/01%20Worf's%20Revenge%20(Klingon%20Rap).mp3");
});

test("handles a 'start playlist' intent", async () => {
  const { apiUrl, method } = await doIntent(startPlaylistDanse) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:playlist:1`,
    "&shuffle=false",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));
});

test("handles a 'shuffle playlist' intent", async () => {
  const { apiUrl, method } = await doIntent(shufflePlaylistDanse) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:playlist:1`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));
});

test("handles a 'play track' intent", async () => {
  const intents = [
    acesHigh,
    acesHighBySteveAndSeagulls,
    acesHighByIronMaiden,
  ];
  const testFiles: Record<string, [string, string]> = {
    "":                   ["Iron%20Maiden/Powerslave/01%20Aces%20High.mp3", "55,56"],
    "iron maiden":        ["Iron%20Maiden/Powerslave/01%20Aces%20High.mp3", "55"],
    "steve and seagulls": ["Steve%20'n'%20Seagulls/Brothers%20In%20Farms/01%20Aces%20High.mp3", "56"],
  }
  for (const artist of Object.keys(testFiles)) {
    const [file, ids] = testFiles[artist];
    const { apiUrl, method, tracks } = await doIntent(intents.find(x =>
      x.text === `play track aces high${artist ? ` by ${artist}` : ""}`)!
    ) || {};

    expect(method).toBe("POST");
    expect(apiUrl).toBe([
      "/api/queue/items/add",
      `?uris=${ids.split(",").map(id => "library:track:"+id).join(",")}`,
      "&shuffle=true",
      "&playback=start",
      "&playback_from_position=0",
    ].join(""));
    expect(tracks?.[0]).toBe(file);
  }
});

test("allows overriding config", async () => {
  const fiveStars = await doIntent(bestOfAllegaeon) || {};
  const fourStars = await doIntent(bestOfAllegaeon, { MIN_RATING_BEST: 80 }) || {};
  expect(fourStars?.tracks?.length).toBe(8);
  expect(fiveStars?.tracks?.length).toBe(3);
});

test("handles a 'play genre' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(genreBlues) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:20`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));

  expect(tracks?.length).toBe(1);
  expect(tracks?.[0]).toBe("The%20Blues%20Brothers/The%20Definitive%20Collection/18%20Shake%20Your%20Tailfeather%20[feat.%20Ray%20Charles].mp3");
});

test("handles a 'play some progressive rock from nineteen seventy six' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(progRockSeventySix) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:48`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));

  expect(tracks?.[0]).toBe(`Rush/2112/02%20A%20Passage%20To%20Bangkok.mp3`);
});

test("handles a 'play the best progressive rock from two thousand and three' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(bestProgRockAughtThree) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:64`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));

  expect(tracks?.[0]).toBe(`The%20Mars%20Volta/Unknown%20Album/This%20Apparatus%20Must%20Be%20Unearthed.mp3`);
});

test("handles a 'play some swing from the fifties' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(fiftiesSwing) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:34`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));

  expect(tracks?.[0]).toBe(`Dean%20Martin/Unknown%20Album/How%20D'ya%20Like%20Your%20Eggs.mp3`);
});

test("handles a 'play best of nineteen sixty five' intent", async () => {
  const { apiUrl, method, tracks } = await doIntent(bestOfSixtyFive) || {};

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:66`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));

  expect(tracks?.[0]).toBe(`Compilations/Pulp%20Fiction/13%20Flowers%20On%20The%20Wall.mp3`);
});

test.skip("handles a 'what is playing' intent", async () => {
  await doIntent(whatIsPlaying);
});

test.skip("previous track returns to start of track after a cutoff", async () => {
  // await playTracks(["foo.mp3", "bar.mp3"]);
  // const {mockMopidy} = (global as any);
  // const {playback, tracklist} = mockMopidy;

  // 1st track, pre-cutoff: seek to start
  // await playback.seek(5 * 1000);
  // expect(await playback.getTimePosition()).toEqual(5 * 1000);
  // // mockMopidy.playback.seek.mockClear();
  // await doIntent(previousTrack);
  // expect(playback.seek).toHaveBeenCalledWith([0]);

  // // 2nd track, pre-cutoff: go to previous
  // tracklist.index = jest.fn().mockImplementation(() => 1);
  // await playback.seek(5 * 1000);
  // await doIntent(previousTrack);
  // expect(playback.previous).toHaveBeenCalled();

  // // 2nd track, post-cutoff: seek to start
  // await playback.seek(60 * 1000);
  // await doIntent(previousTrack);
  // expect(playback.seek).toHaveBeenCalledWith([0]);
});

test("matches an artist with different spelling but the same pronounciation", async () => {
  const { apiUrl, method, tracks } = (await doIntent(artistPowerGlove) || {});

  expect(method).toBe("POST");
  expect(apiUrl).toBe([
    "/api/queue/items/add",
    `?uris=library:track:68,library:track:67`,
    "&shuffle=true",
    "&playback=start",
    "&playback_from_position=0",
  ].join(""));

  expect(tracks).toContain(`Powerglove/Saturday%20Morning%20Apocalypse/06%20Transformers.mp3`);
  expect(tracks).toContain(`Power%20Glove/EP%20I/01%20Streets%20of%202043.mp3`);
});
