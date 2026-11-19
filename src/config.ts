import { readJson } from "./utils";

const configDefaults = {
  ALIAS: {},
  CLICK_DELAY_MS: 500,
  DEFAULT_ACTION: "",
  DENOISE_BIN: "",
  DENOISE_SOX: false as boolean | number,
  EXCLUDE_GENRES: null,
  FILE_EXTENSIONS: ["mp3", "m4a", "wav", "aiff", "flac", "alac"],
  FILTER_DENY: {
    albums: [],
    artists: [],
    genres: [],
    playlists: [],
    tracks: [],
  },
  FILTER_ONLY: {
    albums: [],
    artists: [],
    genres: [],
    playlists: [],
    tracks: [],
  },
  FLAC_HACK: false,
  MIN_LISTEN_DURATION_MS: 1000,
  MIN_RATING: 80,
  MIN_RATING_BEST: 100,
  MQTT_PASSTHROUGH_INTENTS: [],
  MQTT_IP: "",
  PATH_ITUNES: "",
  PATH_DATABASE: "./vox.sqlite3",
  PATH_MUSIC: "/home/pi/music",
  PATH_RAMDISK: "/tmp/ramdisk",
  PREV_TRACK_MS: 15000,
  REC_BIN: "sudo arecord -q -t raw --duration=20 --rate=16000 --format=S16_LE",
  RECSTOP_BIN: "sudo killall -q arecord",
  SENTENCE_BLOCKLIST: [] as string[],
  STARTING_YEAR: 1900,
  SUBSTITUTIONS: {
    albums: {},
    artists: {},
    genres: {},
    playlists: {},
    tracks: {},
  },
  USE_LED: false,
  VOICE2JSON_BIN: "voice2json",
  VOICE2JSON_PROFILE: "/home/pi/.config/voice2json",
  WALKIE_TALKIE: true,
  WAV_BEEP: "",
  WAV_ERROR: "",
  WAV_OK: "",
  WAV_UNRECOGNIZED: "",
};

// To override defaults, create a config.local.json with matching keys
const config = Object.assign(
  {},
  configDefaults,
  readJson(`${__dirname}/../config.local.json`),
  readJson(`${__dirname}/../substitutions.local.json`)
) as typeof configDefaults;

export default {
  ...config,
  "VOICE2JSON": `${config["VOICE2JSON_BIN"]} --profile ${config["VOICE2JSON_PROFILE"]}`
};
