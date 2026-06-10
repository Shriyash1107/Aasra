import { Module } from '@nestjs/common';
import { AdminRidesController } from './admin-rides.controller';
import { AdminRidesService } from './admin-rides.service';

@Module({
  controllers: [AdminRidesController],
  providers: [AdminRidesService],
  exports: [AdminRidesService],
})
export class AdminModule {}

