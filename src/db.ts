import * as fs from "fs";
import connect, { DatabaseConnection, SQLQuery, sql } from '@databases/sqlite';
import knex, { Knex } from "knex";

import config from "./config";

let sqliteKnex: Knex = null;
let db: DatabaseConnection = null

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
      db = connect(); // empty string = in-memory db
      if (filename) {
        const sqls = fs.readFileSync(filename, {encoding: "utf-8"}).split("\n\n");
        for (const sql of sqls) await dbRaw(sql);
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
}

export const dbQuery = async (query: SQLQuery) => (await dbConnect()).query(query);
export const dbRawValue = (fragment: string) => sql.__dangerous__rawValue(fragment);
export const dbRaw = async (query: string) => dbQuery(sql`${dbRawValue(query)}`);
