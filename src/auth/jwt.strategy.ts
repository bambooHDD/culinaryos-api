import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { passportJwtSecret } from 'jwks-rsa';

interface JwtPayload {
  sub: string;
  email?: string;
}

export interface AuthUser {
  sub: string;
  email?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKeyProvider: passportJwtSecret({
        jwksUri: configService.getOrThrow<string>('AUTHENTIK_JWKS_URI'),
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
      }),
      issuer: configService.getOrThrow<string>('AUTHENTIK_ISSUER'),
      audience: configService.getOrThrow<string>('AUTHENTIK_AUDIENCE'),
      algorithms: ['RS256'],
    });
  }

  validate(payload: JwtPayload): AuthUser {
    return { sub: payload.sub, email: payload.email };
  }
}
