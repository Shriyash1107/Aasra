import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { DriverVerificationService } from './driver-verification.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SubmitVerificationDto } from './dto/submit-verification.dto';
import { ReviewVerificationDto } from './dto/review-verification.dto';

@Controller('driver-verification')
export class DriverVerificationController {
  constructor(private readonly service: DriverVerificationService) {}

  @UseGuards(JwtAuthGuard)
  @Post('submit')
  async submit(@Body() dto: SubmitVerificationDto) {
    return this.service.submit(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-status')
  async myStatus() {
    return this.service.getMyVerificationStatus();
  }

  // Admin/Safety Ops review endpoints (authorization to be enforced by RBAC later)
  @Post('review')
  async review(@Body() dto: ReviewVerificationDto) {
    return this.service.review(dto);
  }
}

