export type DevicePlatform = 'ios' | 'android' | 'web';

export type DeviceToken = {
  userId: string;
  deviceToken: string;
  platform: DevicePlatform;
  createdAt: Date;
};

