/** `npm run db:reset`: deletes all data (including orders) and reseeds. */
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from '../config';
import { openDatabase } from '../db/connection';
import { seedDatabase } from './seed';

mkdirSync(dirname(config.databaseFile), { recursive: true });
const db = openDatabase(config.databaseFile);
seedDatabase(db);
db.close();
console.log(`Database reset and seeded at ${config.databaseFile}`);
