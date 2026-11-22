import * as fs from "node:fs";
import connect, { DatabaseConnection, SQLQuery, sql } from '@databases/sqlite';
import knex, { Knex } from "knex";

import config from "./config";

let sqliteKnex: Knex | null = null;
let db: DatabaseConnection | null = null

export function splitSqlStatements(script: string): string[] {
  const statements: string[] = [];
  for (const chunk of script.split(/\n\s*\n/)) {
    for (const part of chunk.split(";")) {
      const trimmed = part.trim();
      if (trimmed) statements.push(`${trimmed};`);
    }
  }
  return statements;
}

export function knexConnect(filename: string = config.PATH_DATABASE): Knex {
  if (!sqliteKnex) sqliteKnex = knex({
    client: "sqlite3",
    connection: { filename },
    useNullAsDefault: true,
  });
  return sqliteKnex;
}

export async function dbConnect(filename: string | undefined = config.PATH_DATABASE) {
  if (!db) {
    if (!filename || /sql$/.test(filename)) {
      db = connect(); // empty/undefined = in-memory db
      if (filename) {
        const script = fs.readFileSync(filename, { encoding: "utf-8" });
        await dbExecScript(script);
      }
    }
    else {
      db = connect(filename);
    }
  }
  return db;
}

export function dbClose() {
  db?.dispose();
  db = null;
}

export const dbQuery = async (query: SQLQuery) => (await dbConnect()).query(query);
export const dbRawValue = (fragment: string) => sql.__dangerous__rawValue(fragment);
export const dbRaw = async (query: string) => dbQuery(sql`${dbRawValue(query)}`);

export async function dbExecScript(script: string) {
  for (const statement of splitSqlStatements(script)) {
    await dbRaw(statement);
  }
}
