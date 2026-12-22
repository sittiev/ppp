import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";
import { config } from "../config.js";

let sql = null;

const dbDir = join(dirname(fileURLToPath(import.meta.url)), "..", "db");

export function getSql() {
    if (!sql) sql = neon(config.databaseUrl);
    return sql;
}

const applied = new Map();

export async function runSqlFile(name) {
    if (!applied.has(name)) {
        applied.set(
            name,
            getSql()
                .query(readFileSync(join(dbDir, name), "utf8"))
                .catch((error) => {
                    applied.delete(name);
                    throw error;
                }),
        );
    }
    await applied.get(name);
}
