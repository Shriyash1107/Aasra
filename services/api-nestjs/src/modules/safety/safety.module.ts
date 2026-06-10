import { Module } from '@nestjs/common';
import { SafetyController } from './safety.controller';
import { RiskService } from './risk/risk.service';
import { SafetyIncidentService } from './safety-incident/safety-incident.service';
import { SafetyZoneService } from './risk/safety-zone.service';

@Module({
  imports: [],
  controllers: [SafetyController],
  providers: [
    RiskService,
    SafetyIncidentService,
    SafetyZoneService,
  ],
  exports: [RiskService],
})
export class SafetyModule {}


