import { IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, IsUrl, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class SubmitVerificationDto {
  // If you want self-submission, backend uses auth user.
  @IsOptional()
  @IsString()
  driver_id?: string;

  @IsOptional()
  @IsBoolean()
  is_self_submission: boolean = true;

  @IsIn(['government_id','license','vehicle','background'])
  verification_type!: string;

  @IsNotEmpty()
  evidence_url!: string;

  @IsOptional()
  metadata_json?: Record<string, any>;
}

