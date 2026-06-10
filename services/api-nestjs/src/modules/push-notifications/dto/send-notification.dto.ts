import { IsIn, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export type PushNotificationType =
  | 'RideAccepted'
  | 'DriverArrived'
  | 'TripStarted'
  | 'TripCompleted'
  | 'VerificationApproved'
  | 'VerificationRejected'
  | 'SOSTriggered'
  | 'SOSEscalated';

export class SendNotificationDto {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsIn([
    'RideAccepted',
    'DriverArrived',
    'TripStarted',
    'TripCompleted',
    'VerificationApproved',
    'VerificationRejected',
    'SOSTriggered',
    'SOSEscalated',
  ])
  type!: PushNotificationType;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  body?: string;

  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}

