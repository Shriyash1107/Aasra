import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { FirebaseTokenVerifier } from './firebase-token-verifier.service';
import { ConfigService } from '@nestjs/config';

/**
 * MVP auth strategy:
 * - Client authenticates with Firebase (Google/OTP).
 * - Client sends Firebase ID token to backend.
 * - Backend verifies it and issues Aasra JWT for API calls.
 *
 * IMPORTANT:
 * This file is written to be production-ready structurally,
 * but database persistence/role lookup is intentionally stubbed
 * until you provide DB integration scaffolding.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly firebaseVerifier: FirebaseTokenVerifier,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async loginWithFirebaseIdToken(firebaseIdToken: string) {
    const claims = await this.firebaseVerifier.verifyFirebaseIdToken(firebaseIdToken);

    // subject = Firebase uid
    const firebaseUid = claims.sub;

    // In production, lookup role + is_active from DB.
    // For MVP scaffolding, role defaults to passenger unless overridden.
    const role = (claims.role as string) ?? 'passenger';

    if (!firebaseUid) {
      throw new UnauthorizedException('Missing subject');
    }

    const accessToken = await this.jwt.signAsync({
      sub: firebaseUid,
      role,
      aud: 'aasra_api',
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresInSeconds: this.config.get<string>('JWT_ACCESS_TTL', '15m'),
      user: {
        firebaseUid,
        role,
      },
    };
  }

  async verifyAasraAccessToken(accessToken: string) {
    try {
      const payload = await this.jwt.verifyAsync(accessToken);
      return {
        valid: true,
        payload,
      };
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
  }
}

