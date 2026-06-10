import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { SosStatusValues } from './trigger-sos.dto';

export class UpdateSosStatusDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(SosStatusValues as unknown as string[])
  status!: (typeof SosStatusValues)[number];
}

