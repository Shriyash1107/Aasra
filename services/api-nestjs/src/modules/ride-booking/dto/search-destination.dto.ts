import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SearchDestinationDto {
  @IsString()
  @IsNotEmpty()
  query!: string;

  @IsOptional()
  @IsString()
  session_token?: string;
}

