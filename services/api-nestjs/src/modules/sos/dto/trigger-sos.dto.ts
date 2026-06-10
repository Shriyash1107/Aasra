import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export const SosStatusValues = ['Open', 'Investigating', 'Escalated', 'Resolved'] as const;
export type SosStatusValue = (typeof SosStatusValues)[number];

export class TriggerSosDto {
  @IsOptional()
  @IsString()
  incident_id?: string;

  @IsString()
  @IsNotEmpty()
  ride_id!: string;

  @IsString()
  @IsNotEmpty()
  passenger_ref!: string;

  @IsString()
  @IsNotEmpty()
  driver_ref!: string;

  @Type(() => Number)
  @IsNumber()
  lat!: number;

  @Type(() => Number)
  @IsNumber()
  lng!: number;

  @IsOptional()
  @IsString()
  address?: string;

  // Optional: initial status for clients that implement the flow.
  // Default handled server-side.
  @IsOptional()
  @IsIn(SosStatusValues as unknown as string[])
  initial_status?: SosStatusValue;
}

