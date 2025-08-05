import {drizzle} from "drizzle-orm/postgres-js";
import postgres from "postgres";

const client = postgres("postgres://postgres:password@localhost:5432/example_db");
export const db = drizzle(client);

