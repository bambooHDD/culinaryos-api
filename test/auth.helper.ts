import { importJWK, SignJWT } from 'jose';
import {inject} from "vitest";

export interface TestTokenOverrides {
  sub?: string;
  email?: string;
  issuer?: string;
  audience?: string;
  expiresAt?: string | number | Date;
}

export async function createTestToken(
  overrides: TestTokenOverrides = {},
): Promise<string> {
  const jwk = inject('jwtPrivateKey');
  const key = await importJWK(jwk, 'RS256');

  return new SignJWT({ email: overrides.email ?? 'test@example.com' })
    .setProtectedHeader({ alg: 'RS256', kid: 'test-key' })
    .setSubject(overrides.sub ?? 'test-user')
    .setIssuer(overrides.issuer ?? process.env.AUTHENTIK_ISSUER!)
    .setAudience(overrides.audience ?? process.env.AUTHENTIK_AUDIENCE!)
    .setIssuedAt()
    .setExpirationTime(overrides.expiresAt ?? '5m')
    .sign(key);
}
