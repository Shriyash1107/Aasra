import { ArrayMinSize, ArrayMaxSize, IsArray, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class EmergencyContactDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsOptional()
  @IsString()
  relationship?: string;
}

export class CreateEmergencyContactsConstraintDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EmergencyContactDto)
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  contacts!: EmergencyContactDto[];
}

