import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WalletModule } from '../wallet/wallet.module';
import { RazorpayService } from './razorpay/razorpay.service';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [WalletModule],
  controllers: [PaymentsController],
  providers: [ConfigService, RazorpayService, PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}

