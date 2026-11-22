import { program } from "commander";
import { text } from "node:stream/consumers";

import config          from "../src/config";
import { dbConnect }   from "../src/db";
import { queryTracks } from "../src/query";
import { Message }     from "../src/types";

type Config = typeof config;

program
  .option("-i, --input <str>")
  .option("-c, --config <str>")
  ;

program.parse();

type Options = {
  input?: string;
  config?: string;
}

const options = program.opts<Options>();

async function go() {
  const input = options.input || await text(process.stdin);

  let conf: Config = config;
  try {
    const configJson: Partial<Config> = JSON.parse(options.config ?? '{}')
    conf = {...conf, ...configJson};
  } catch(err) {}

  try {
    await dbConnect(conf.PATH_DATABASE);
    const msg: Message = JSON.parse(input);
    const tracks = await queryTracks(msg, conf);
    process.stdout.write(JSON.stringify(tracks));
  } catch(err) {
    console.log(`error: ${err}`)
    process.exit(-1);
  }
}

go()