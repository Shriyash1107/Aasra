import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginWithFirebaseDto } from './dto/login-with-firebase.dto';
import { VerifyAccessTokenDto } from './dto/verify-access-token.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /**
   * MVP approach:
   * - Client authenticates with Firebase on mobile/web.
   * - Client sends Firebase ID token to backend.
   * - Backend verifies Firebase token and issues Aasra access token.
   */
  @Post('firebase/login')
  async loginWithFirebase(@Body() dto: LoginWithFirebaseDto) {
    return this.auth.loginWithFirebaseIdToken(dto.firebaseIdToken);
  }

  @Post('verify')
  async verifyToken(@Body() dto: VerifyAccessTokenDto) {
    return this.auth.verifyAasraAccessToken(dto.accessToken);
  }

  @Get('health')
  async health() {
    return { ok: true };
  }
}

