import { Module } from '@nestjs/common';
import { RideBookingController } from './ride-booking.controller';
import { RideBookingService } from './ride-booking.service';

@Module({
  controllers: [RideBookingController],
  providers: [RideBookingService],
  exports: [RideBookingService],
})
export class RideBookingModule {}

