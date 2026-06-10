import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRideDto {
  @IsOptional()
  @IsString()
  ride_id?: string;

  @IsIn(['bike','scooter','auto','cab'])
  vehicle_type!: string;

  @IsString()
  @IsNotEmpty()
  pickup_address!: string;

  @IsString()
  @IsNotEmpty()
  drop_address!: string;

  @Type(() => Number)
  pickup_lat!: number;

  @Type(() => Number)
  pickup_lng!: number;

  @Type(() => Number)
  drop_lat!: number;

  @Type(() => Number)
  drop_lng!: number;
}

