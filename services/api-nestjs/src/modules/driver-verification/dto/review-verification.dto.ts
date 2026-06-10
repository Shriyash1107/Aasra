import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ReviewVerificationDto {
  @IsNotEmpty()
  @IsString()
  verification_id!: string;

  @IsIn(['approved','rejected'])
  decision!: 'approved' | 'rejected';

  @IsOptional()
  reviewed_by_admin_id?: string;

  @IsOptional()
  notes?: string;
}

