import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { RideBookingService } from './ride-booking.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateRideDto } from './dto/create-ride.dto';
import { FareEstimateDto } from './dto/fare-estimate.dto';
import { SearchDestinationDto } from './dto/search-destination.dto';

@Controller('rides')
export class RideBookingController {
  constructor(private readonly service: RideBookingService) {}

  @UseGuards(JwtAuthGuard)
  @Post('search-destination')
  async searchDestination(@Body() dto: SearchDestinationDto) {
    return this.service.searchDestination(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('fare-estimate')
  async fareEstimate(@Body() dto: FareEstimateDto) {
    return this.service.fareEstimate(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  async createRide(@Body() dto: CreateRideDto) {
    return this.service.createRide(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('driver-accept')
  async driverAcceptRide(@Body() dto: CreateRideDto) {
    // Reuse DTO scaffold; a dedicated AcceptRideDto can be added later.
    return this.service.driverAccept(dto);
  }
}

