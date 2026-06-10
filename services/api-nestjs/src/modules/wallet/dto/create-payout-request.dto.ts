import { Type } from 'class-transformer';
import { IsNumber, IsPositive, IsString } from 'class-validator';

export class CreatePayoutRequestDto {
  @IsString()
  driverId!: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  amount!: number;
}

