import { PostgreSqlContainer } from '@testcontainers/postgresql';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { exportJWK, generateKeyPair } from 'jose';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { TestProject } from 'vitest/node';
import type { JWK } from 'jose';

declare module 'vitest' {
  export interface ProvidedContext {
    jwtPrivateKey: JWK;
  }
}

export default async function setup(project: TestProject) {
  const KID = 'test-key';

  const { publicKey, privateKey } = await generateKeyPair('RS256', {
    extractable: true,
  });

  const publicJwk = {
    ...(await exportJWK(publicKey)),
    kid: KID,
    alg: 'RS256',
    use: 'sig',
  };

  const server = createServer((_req, res) => {
    (res.setHeader('Content-Type', 'application/json'),
      res.end(JSON.stringify({ keys: [publicJwk] })));
  });

  await new Promise<void>((resolve) => server.listen(0, resolve));

  const port = (server.address() as AddressInfo).port;

  const AUTHENTIK_JWKS_URI = `http://localhost:${port}/jwks/`;
  const AUTHENTIK_ISSUER = 'https://test-issuer.ch';
  const AUTHENTIK_AUDIENCE = 'test-audience';
  process.env.AUTHENTIK_JWKS_URI = AUTHENTIK_JWKS_URI;
  process.env.AUTHENTIK_ISSUER = AUTHENTIK_ISSUER;
  process.env.AUTHENTIK_AUDIENCE = AUTHENTIK_AUDIENCE;

  project.provide('jwtPrivateKey', await exportJWK(privateKey));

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
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  };
}
