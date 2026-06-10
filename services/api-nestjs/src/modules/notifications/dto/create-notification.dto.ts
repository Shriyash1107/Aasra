import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export const NotificationTypeValues = [
  'RIDE_ACCEPTED',
  'DRIVER_ARRIVED',
  'TRIP_STARTED',
  'TRIP_COMPLETED',
  'SOS_TRIGGERED',
  'VERIFICATION_APPROVED',
  'VERIFICATION_REJECTED',
] as const;

export type NotificationTypeValue = (typeof NotificationTypeValues)[number];

export class CreateNotificationDto {
  @IsIn(NotificationTypeValues as unknown as string[])
  type!: NotificationTypeValue;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  message!: string;
}

