import { PostgreSqlContainer } from '@testcontainers/postgresql';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

export default async function setup() {
  const container = await new PostgreSqlContainer('postgres:16').start();

  const connectionUri = container.getConnectionUri();
  process.env.DATABASE_URL = connectionUri;

  const migrationClient = postgres(connectionUri, { max: 1 });
  await migrate(drizzle(migrationClient), {
    migrationsFolder: './src/db/migrations',
  });
  await migrationClient.end();

  return async () => {
    await container.stop();
  };
}
