export type NotificationType =
  | 'RIDE_ACCEPTED'
  | 'DRIVER_ARRIVED'
  | 'TRIP_STARTED'
  | 'TRIP_COMPLETED'
  | 'SOS_TRIGGERED'
  | 'VERIFICATION_APPROVED'
  | 'VERIFICATION_REJECTED';

export type Notification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
};

