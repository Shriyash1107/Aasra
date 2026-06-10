import { IsNotEmpty, IsString } from 'class-validator';

export class LoginWithFirebaseDto {
  @IsString()
  @IsNotEmpty()
  firebaseIdToken!: string;
}

