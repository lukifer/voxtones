import { readJson } from "./utils";
import { configDefaults } from "./configDefaults";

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
