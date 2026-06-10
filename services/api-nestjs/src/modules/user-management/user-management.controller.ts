import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { UserManagementService } from './user-management.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateEmergencyContactsConstraintDto } from './dto/create-emergency-contacts-constraint.dto';

@Controller('user-management')
export class UserManagementController {
  constructor(private readonly service: UserManagementService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe() {
    // req.user is populated by JwtAuthGuard
    return this.service.getMe();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  async updateProfile(@Body() dto: UpdateProfileDto) {
    return this.service.updatePassengerProfile(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('emergency-contacts')
  async upsertEmergencyContacts(@Body() dto: CreateEmergencyContactsConstraintDto) {
    // Enforces exactly 3 contacts at backend.
    return this.service.upsertEmergencyContacts(dto);
  }
}

