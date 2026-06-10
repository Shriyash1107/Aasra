import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePaymentOrderDto } from './dto/create-payment-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('create-order')
  async createOrder(@Body() dto: CreatePaymentOrderDto) {
    return this.service.createOrder(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('verify')
  async verify(@Body() dto: VerifyPaymentDto) {
    return this.service.verify(dto);
  }
}

