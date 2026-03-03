import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";
import { readConfig } from "../../config";

const config = readConfig();
const conn = postgres(config.dbUrl);
export const db = drizzle(conn, { schema });

export type Feed = typeof schema.users.$inferSelect;
export type User = typeof schema.feeds.$inferSelect;
