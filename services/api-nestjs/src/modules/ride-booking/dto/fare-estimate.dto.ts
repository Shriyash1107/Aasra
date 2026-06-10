import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class FareEstimateDto {
  @IsIn(['bike','scooter','auto','cab'])
  vehicle_type!: string;

  @IsString()
  @IsNotEmpty()
  pickup_address!: string;

  @IsString()
  @IsNotEmpty()
  drop_address!: string;

  @IsNumber()
  @Type(() => Number)
  pickup_lat!: number;

  @IsNumber()
  @Type(() => Number)
  pickup_lng!: number;

  @IsNumber()
  @Type(() => Number)
  drop_lat!: number;

  @IsNumber()
  @Type(() => Number)
  drop_lng!: number;

  @IsOptional()
  @IsString()
  currency?: string;
}

