import { configDefaults } from "../src/configDefaults";

/** Build a config mock without jest.requireActual (unsupported in Bun's jest shim). */
export function mockConfig(overrides: Record<string, unknown> = {}) {
  return {
    ...configDefaults,
    VOICE2JSON: `${configDefaults.VOICE2JSON_BIN} --profile ${configDefaults.VOICE2JSON_PROFILE}`,
    PATH_DATABASE: "",
    ...overrides,
  };
}
