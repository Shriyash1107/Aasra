import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import jwksClient from 'jwks-rsa';
import jwt, { JwtHeader } from 'jsonwebtoken';

/**
 * Verifies Firebase ID tokens.
 * Production note:
 * - Firebase ID tokens are JWTs signed by Google certs.
 * - Audience/issuer validation must be aligned to your Firebase project.
 */
@Injectable()
export class FirebaseTokenVerifier {
  private readonly jwks = jwksClient({
    jwksUri: this.config.get<string>(
      'FIREBASE_JWKS_URI',
      'https://www.googleapis.com/service_accounts/v1/jwks',
    ),
    cache: true,
    rateLimit: true,
    jwksRequestsPerMinute: 10,
  });

  constructor(private readonly config: ConfigService) {}

  async verifyFirebaseIdToken(token: string): Promise<{ sub: string; email?: string; phone?: string; role?: string; [k: string]: any }> {
    const decodedHeader = jwt.decode(token, { complete: true }) as { header: JwtHeader } | null;
    if (!decodedHeader?.header?.kid) {
      throw new UnauthorizedException('Invalid token header');
    }

    const publicKey = await new Promise<string>((resolve, reject) => {
      this.jwks.getSigningKey(decodedHeader.header.kid!, (err, key) => {
        if (err || !key) return reject(err ?? new Error('Missing signing key'));
        const cert = (key as any).getPublicKey();
        resolve(cert);
      });
    });

    const issuer = this.config.get<string>('FIREBASE_ISSUER', 'https://securetoken.google.com');
    const projectId = this.config.get<string>('FIREBASE_PROJECT_ID');

    if (!projectId) {
      // Fail fast. Requires explicit project id configuration.
      throw new Error('Missing FIREBASE_PROJECT_ID');
    }

    const verified = jwt.verify(token, publicKey, {
      algorithms: ['RS256'],
      issuer: `${issuer}/${projectId}`,
      audience: projectId,
    }) as any;

    return verified;
  }
}

