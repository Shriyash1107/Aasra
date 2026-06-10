import { IsString } from 'class-validator';

export class VerifyPaymentDto {
  @IsString()
  userId!: string;

  @IsString()
  razorpayPaymentId!: string;

  @IsString()
  razorpayOrderId!: string;

  @IsString()
  razorpaySignature!: string;
}

