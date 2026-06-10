import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyAccessTokenDto {
  @IsString()
  @IsNotEmpty()
  accessToken!: string;
}

