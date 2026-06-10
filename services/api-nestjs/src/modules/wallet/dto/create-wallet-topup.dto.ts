import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsPositive, IsString, Min } from 'class-validator';

export class CreateWalletTopupDto {
  @IsString()
  userId!: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  amount!: number;
}

