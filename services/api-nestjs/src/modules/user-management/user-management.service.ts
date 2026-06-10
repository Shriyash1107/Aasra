import { Injectable, BadRequestException } from '@nestjs/common';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateEmergencyContactsConstraintDto } from './dto/create-emergency-contacts-constraint.dto';

/**
 * User Management Service (MVP scaffold)
 * - Own-profile read/update
 * - Emergency contacts with exactly-3 constraint
 *
 * Production note:
 * - DB integration is intentionally stubbed (no ORM configured in repo yet).
 * - Methods return shape suitable for wiring once DB layer is added.
 */
@Injectable()
export class UserManagementService {
  async getMe() {
    // In real implementation:
    // - read req.user.firebaseUid/sub
    // - fetch from users + passenger_profiles
    return {
      user: 'TODO: integrate DB lookup using request context',
    };
  }

  async updatePassengerProfile(dto: UpdateProfileDto) {
    // In real implementation:
    // - enforce ownership
    // - update passenger_profiles
    return {
      updated: true,
      profile: dto,
    };
  }

  async upsertEmergencyContacts(dto: CreateEmergencyContactsConstraintDto) {
    if (!Array.isArray(dto.contacts)) {
      throw new BadRequestException('contacts must be an array');
    }

    if (dto.contacts.length !== 3) {
      throw new BadRequestException('Exactly 3 emergency contacts are required for MVP');
    }

    // Real implementation steps:
    // - validate uniqueness by phone within passenger
    // - create/update/delete to match desired set (upsert semantics)
    // - audit log the change
    return {
      upserted: true,
      contacts: dto.contacts,
    };
  }
}

