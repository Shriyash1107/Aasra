import { BadRequestException, Injectable } from '@nestjs/common';
import { SubmitVerificationDto } from './dto/submit-verification.dto';
import { ReviewVerificationDto } from './dto/review-verification.dto';

/**
 * Driver Verification Workflow Service (MVP scaffold)
 * - Drivers submit documents for government_id/license/vehicle/background
 * - Admin/Safety Ops review approve/reject
 *
 * Production note:
 * - DB persistence and media upload pipeline are stubbed (no DB/ORM wired in repo yet).
 */
@Injectable()
export class DriverVerificationService {
  async submit(dto: SubmitVerificationDto) {
    // Validate required fields
    if (!dto.driver_id && !dto.is_self_submission) {
      throw new BadRequestException('Missing driver_id or is_self_submission');
    }

    return {
      submitted: true,
      verification: dto,
      status: 'pending',
    };
  }

  async getMyVerificationStatus() {
    return {
      status: 'TODO: integrate DB lookup using request user context',
    };
  }

  async review(dto: ReviewVerificationDto) {
    // Validate transition
    if (!['approved', 'rejected'].includes(dto.decision)) {
      throw new BadRequestException('decision must be approved|rejected');
    }

    return {
      reviewed: true,
      verification_id: dto.verification_id,
      decision: dto.decision,
    };
  }
}

