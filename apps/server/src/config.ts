import { fileURLToPath } from 'node:url';

const fromRoot = (relative: string) =>
  fileURLToPath(new URL(`../../../${relative}`, import.meta.url));

/** All server settings, read once from the environment with safe defaults. */
export const config = {
  port: Number(process.env.PORT ?? 3001),
  databaseFile: process.env.DATABASE_FILE ?? fromRoot('apps/server/data/food.db'),
};
