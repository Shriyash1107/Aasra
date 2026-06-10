import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateWalletTopupDto } from './dto/create-wallet-topup.dto';
import { CreatePayoutRequestDto } from './dto/create-payout-request.dto';
import { WalletService } from './wallet.service';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getWallet(@Req() req: Request) {
    const userId = (req.user as any)?.sub;
    return this.walletService.getWallet(String(userId));
  }

  @UseGuards(JwtAuthGuard)
  @Post('add-funds')
  async addFunds(@Req() req: Request, @Body() dto: CreateWalletTopupDto) {
    const userId = (req.user as any)?.sub;
    // MVP: trust dto.userId OR infer from token. Prefer token.
    const inferredUserId = String(userId);
    return this.walletService.addFunds(inferredUserId, dto.amount);
  }

  @UseGuards(JwtAuthGuard)
  @Get('driver/wallet')
  async getDriverWallet(@Req() req: Request) {
    const driverId = (req.user as any)?.sub;
    return this.walletService.getWallet(String(driverId));
  }

  @UseGuards(JwtAuthGuard)
  @Get('driver/earnings')
  async getDriverEarnings(@Req() req: Request) {
    const driverId = (req.user as any)?.sub;
    const { items } = await this.walletService.getTransactions(String(driverId));

    // Return driver earnings only
    const earnings = items.filter((t) => t.type === 'DriverEarning' && t.status === 'Success');
    return { wallet: { balance: earnings.reduce((s, t) => s + t.amount, 0) }, items: earnings };
  }

  @UseGuards(JwtAuthGuard)
  @Post('driver/payout-request')
  async payoutRequest(@Req() req: Request, @Body() dto: CreatePayoutRequestDto) {
    const driverId = (req.user as any)?.sub;
    return this.walletService.requestPayout(String(driverId), dto.amount);
  }
}

