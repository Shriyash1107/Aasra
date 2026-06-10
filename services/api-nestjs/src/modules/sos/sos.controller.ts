import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SosService } from './sos.service';
import { TriggerSosDto } from './dto/trigger-sos.dto';
import { UpdateSosStatusDto } from './dto/update-sos-status.dto';

@Controller('sos')
@UseGuards(JwtAuthGuard)
export class SosController {
  constructor(private readonly service: SosService) {}

  @Post('trigger')
  async trigger(@Req() req: Request, @Body() dto: TriggerSosDto) {
    const userRef = (req.user as any)?.sub;
    if (!userRef) throw new Error('Missing user id');

    // Passenger access control: authenticated user must match SOS passenger_ref
    if (dto.passenger_ref !== userRef) {
      throw new Error('Forbidden: passenger_ref does not match authenticated user');
    }

    return this.service.trigger(dto, userRef);
  }


  @Get('incidents')
  async list(@Req() req: Request) {
    const userRef = (req.user as any)?.sub;
    if (!userRef) throw new Error('Missing user id');

    // MVP convention: use passenger_ref == userRef.
    // TODO: Enforce proper authorization and map user->passengerRef.
    return this.service.listForPassenger(userRef);
  }

  @Get('incidents/:id')
  async getById(@Req() req: Request, @Param('id') id: string) {
    const userRef = (req.user as any)?.sub;
    if (!userRef) throw new Error('Missing user id');

    const incident = await this.service.getById(id);
    if (incident.passengerRef !== userRef) {
      throw new Error('Forbidden: not the incident owner');
    }

    return incident;
  }

  @Patch('incidents/:id/status')
  async updateStatus(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateSosStatusDto,
  ) {
    const userRef = (req.user as any)?.sub;
    if (!userRef) throw new Error('Missing user id');

    const incident = await this.service.getById(id);
    if (incident.passengerRef !== userRef) {
      throw new Error('Forbidden: not the incident owner');
    }

    return this.service.updateStatus(id, dto);
  }

}

