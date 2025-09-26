import { migrate } from 'drizzle-orm/neon-serverless/migrator';
import { db } from '../server/db';

async function runMigrations() {
  console.log('Running database migrations...');

  if (!db) {
    console.error('Database not configured. Cannot run migrations.');
    process.exit(1);
  }

  try {
    await migrate(db!, { migrationsFolder: './drizzle' });
    console.log('Migrations completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
