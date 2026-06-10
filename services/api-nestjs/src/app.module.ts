import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { UserManagementModule } from './modules/user-management/user-management.module';
import { DriverVerificationModule } from './modules/driver-verification/driver-verification.module';
import { RideBookingModule } from './modules/ride-booking/ride-booking.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SosModule } from './modules/sos/sos.module';
import { AdminModule } from './modules/admin/admin.module';
import { SafetyModule } from './modules/safety/safety.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { PushNotificationsModule } from './modules/push-notifications/push-notifications.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 30,
    } as any),

    AuthModule,
    UserManagementModule,
    DriverVerificationModule,
    RideBookingModule,
    NotificationsModule,
    SosModule,
    SafetyModule,
    WalletModule,
    PaymentsModule,
  ],
})



export class AppModule {}









