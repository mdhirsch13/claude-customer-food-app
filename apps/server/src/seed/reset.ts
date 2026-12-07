/** `npm run db:reset`: deletes all data (including orders) and reseeds. */
import { config } from '../config';
import { openDatabase } from '../db/connection';
import { seedDatabase } from './seed';

const db = openDatabase(config.databaseFile);
seedDatabase(db);
db.close();
console.log(`Database reset and seeded at ${config.databaseFile}`);
