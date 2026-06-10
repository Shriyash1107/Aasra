import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRidesService } from './admin-rides.service';
import { GetAdminRidesDto } from './dto/get-admin-rides.dto';
import { GetAdminRideDto } from './dto/get-admin-ride.dto';
import { GetAdminRideStatsDto } from './dto/get-admin-ride-stats.dto';
import { GetAdminSosAlertsDto } from './dto/get-admin-sos-alerts.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminRidesController {
  constructor(private readonly service: AdminRidesService) {}

  // GET /api/admin/rides?status=&page=&limit=
  @Get('rides')
  async listRides(@Query() query: GetAdminRidesDto) {
    return this.service.listRides(query);
  }

  // GET /api/admin/rides/:rideId
  @Get('rides/:rideId')
  async getRide(@Param('rideId') rideId: string) {
    const dto: GetAdminRideDto = { rideId };
    return this.service.getRide(dto);
  }

  // GET /api/admin/rides/stats
  @Get('rides/stats')
  async stats(@Query() query: GetAdminRideStatsDto) {
    return this.service.stats(query);
  }

  // GET /api/admin/rides/sos-alerts
  @Get('rides/sos-alerts')
  async sosAlerts(@Query() query: GetAdminSosAlertsDto) {
    return this.service.sosAlerts(query);
  }
}

