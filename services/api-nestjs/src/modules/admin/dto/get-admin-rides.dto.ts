import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class GetAdminRidesDto {
  @IsOptional()
  @IsIn(['requested', 'accepted', 'started', 'completed', 'cancelled'])
  status?: 'requested' | 'accepted' | 'started' | 'completed' | 'cancelled';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;
}


