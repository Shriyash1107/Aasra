import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Transaction, TransactionStatus, TransactionType, Wallet } from './wallet.model';

@Injectable()
export class WalletService {
  // MVP in-memory store
  private readonly walletsByUserId = new Map<string, Wallet>();
  private readonly transactionsByUserId = new Map<string, Transaction[]>();

  private ensureWallet(userId: string): Wallet {
    const existing = this.walletsByUserId.get(userId);
    if (existing) return existing;

    const now = new Date();
    const wallet: Wallet = {
      id: uuidv4(),
      userId,
      balance: 0,
      createdAt: now,
      updatedAt: now,
    };

    this.walletsByUserId.set(userId, wallet);
    this.transactionsByUserId.set(userId, []);
    return wallet;
  }

  async getWallet(userId: string) {
    return this.ensureWallet(userId);
  }

  async addFunds(userId: string, amount: number, source: TransactionType = 'WalletTopup') {
    if (amount <= 0) throw new BadRequestException('amount must be > 0');

    const wallet = this.ensureWallet(userId);

    const now = new Date();
    wallet.balance += amount;
    wallet.updatedAt = now;

    const tx: Transaction = {
      id: uuidv4(),
      userId,
      amount,
      type: source,
      status: 'Success',
      createdAt: now,
    };

    const list = this.transactionsByUserId.get(userId) ?? [];
    list.push(tx);
    this.transactionsByUserId.set(userId, list);

    return {
      wallet,
      transaction: tx,
    };
  }

  async getTransactions(userId: string) {
    const wallet = this.ensureWallet(userId);
    const list = this.transactionsByUserId.get(userId) ?? [];
    // newest first
    list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { wallet, items: list };
  }

  async recordTransaction(params: {
    userId: string;
    amount: number;
    type: TransactionType;
    status: TransactionStatus;
  }) {
    const wallet = this.ensureWallet(params.userId);

    const now = new Date();
    const tx: Transaction = {
      id: uuidv4(),
      userId: params.userId,
      amount: params.amount,
      type: params.type,
      status: params.status,
      createdAt: now,
    };

    const list = this.transactionsByUserId.get(params.userId) ?? [];
    list.push(tx);
    this.transactionsByUserId.set(params.userId, list);

    return { wallet, transaction: tx };
  }

  async deductForRidePayment(params: { passengerUserId: string; driverUserId: string; amount: number }) {
    if (params.amount <= 0) throw new BadRequestException('amount must be > 0');

    const passengerWallet = this.ensureWallet(params.passengerUserId);
    if (passengerWallet.balance < params.amount) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    const driverWallet = this.ensureWallet(params.driverUserId);

    // Apply wallet movements
    passengerWallet.balance -= params.amount;
    passengerWallet.updatedAt = new Date();

    driverWallet.balance += params.amount;
    driverWallet.updatedAt = new Date();

    const now = new Date();

    const passengerTx: Transaction = {
      id: uuidv4(),
      userId: passengerWallet.userId,
      amount: params.amount,
      type: 'RidePayment',
      status: 'Success',
      createdAt: now,
    };

    const driverTx: Transaction = {
      id: uuidv4(),
      userId: driverWallet.userId,
      amount: params.amount,
      type: 'DriverEarning',
      status: 'Success',
      createdAt: now,
    };

    const passengerList = this.transactionsByUserId.get(passengerWallet.userId) ?? [];
    passengerList.push(passengerTx);
    this.transactionsByUserId.set(passengerWallet.userId, passengerList);

    const driverList = this.transactionsByUserId.get(driverWallet.userId) ?? [];
    driverList.push(driverTx);
    this.transactionsByUserId.set(driverWallet.userId, driverList);

    return {
      passengerWallet,
      driverWallet,
      passengerTransaction: passengerTx,
      driverTransaction: driverTx,
    };
  }

  async requestPayout(driverId: string, amount: number) {
    if (amount <= 0) throw new BadRequestException('amount must be > 0');

    const wallet = this.ensureWallet(driverId);
    if (wallet.balance < amount) {
      throw new BadRequestException('Insufficient wallet balance for payout');
    }

    // MVP: create a pending transaction and deduct immediately.
    const now = new Date();
    wallet.balance -= amount;
    wallet.updatedAt = now;

    const tx: Transaction = {
      id: uuidv4(),
      userId: driverId,
      amount,
      type: 'DriverPayout',
      status: 'Pending',
      createdAt: now,
    };

    const list = this.transactionsByUserId.get(driverId) ?? [];
    list.push(tx);
    this.transactionsByUserId.set(driverId, list);

    return { wallet, transaction: tx };
  }
}

