import { Type } from 'class-transformer';
import { IsNumber, IsPositive, IsString } from 'class-validator';

export class CreatePaymentOrderDto {
  @IsString()
  userId!: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  amount!: number;
}

