import { Transform } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber, IsOptional, IsPositive, Max, Min } from 'class-validator';

export class NearbyLocationDto {
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber()
  @IsLatitude()
  latitude!: number;

  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber()
  @IsLongitude()
  longitude!: number;

  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(100)
  @Max(50000)
  radius?: number;
}

