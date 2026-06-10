import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RiskService } from './risk/risk.service';
import { NearbyLocationDto } from './dto/nearby-location.dto';
import { ScoreQueryDto } from './dto/score-query.dto';

@Controller('safety')
export class SafetyController {
  constructor(private readonly riskService: RiskService) {}

  // ---- Risk Zones ----

  @Get('risk-zones')
  @UseGuards(JwtAuthGuard)
  async getRiskZones() {
    return this.riskService.getAllRiskZones();
  }

  @Get('risk-zones/nearby')
  @UseGuards(JwtAuthGuard)
  async getNearbyRiskZones(@Query() query: NearbyLocationDto) {
    return this.riskService.getNearbyRiskZones(query);
  }

  // ---- Incidents ----

  @Get('incidents')
  @UseGuards(JwtAuthGuard)
  async getIncidents() {
    return this.riskService.getAllIncidents();
  }

  @Get('incidents/nearby')
  @UseGuards(JwtAuthGuard)
  async getNearbyIncidents(@Query() query: NearbyLocationDto) {
    return this.riskService.getNearbyIncidents(query);
  }

  // ---- Score / Classification ----

  @Get('score')
  @UseGuards(JwtAuthGuard)
  async getScore(@Query() query: ScoreQueryDto) {
    return this.riskService.getSafetyScore(query);
  }
}

