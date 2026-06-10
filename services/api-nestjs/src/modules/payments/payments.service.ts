import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WalletService } from '../wallet/wallet.service';
import { RazorpayService } from './razorpay/razorpay.service';
import { CreatePaymentOrderDto } from './dto/create-payment-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly config: ConfigService,
    private readonly walletService: WalletService,
    private readonly razorpay: RazorpayService,
  ) {}

  async createOrder(dto: CreatePaymentOrderDto) {
    const currency = this.config.get<string>('CURRENCY', 'INR');

    // amount assumed to be in major units; convert to smallest unit for provider.
    // TODO: Make consistent across frontend/backend.
    const paise = Math.round(dto.amount * 100);

    return this.razorpay.createOrder({ amount: paise, currency, userId: dto.userId });
  }

  async verify(dto: VerifyPaymentDto) {
    const verification = await this.razorpay.verifySignature({
      orderId: dto.razorpayOrderId,
      paymentId: dto.razorpayPaymentId,
      signature: dto.razorpaySignature,
    });

    if (!verification.verified) {
      return {
        verified: false,
        verification,
      };
    }

    // MVP: credited after successful verification.
    // We don't know order amount here; TODO: persist order->amount mapping.
    // For now, require amount in a future DTO.
    throw new BadRequestException('Order amount missing. TODO: extend VerifyPaymentDto');
  }

  async verifyAndTopup(params: {
    userId: string;
    amount: number;
  }) {
    return this.walletService.addFunds(params.userId, params.amount, 'WalletTopup');
  }
}

