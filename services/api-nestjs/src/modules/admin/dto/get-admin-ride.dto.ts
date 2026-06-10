import { IsNotEmpty, IsString } from 'class-validator';

export class GetAdminRideDto {
  @IsString()
  @IsNotEmpty()
  rideId!: string;
}

