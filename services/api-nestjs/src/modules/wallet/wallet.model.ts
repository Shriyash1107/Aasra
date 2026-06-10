export type Wallet = {
  id: string;
  userId: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
};

export type TransactionType =
  | 'RidePayment'
  | 'WalletTopup'
  | 'DriverEarning'
  | 'DriverPayout';

export type TransactionStatus = 'Pending' | 'Success' | 'Failed';

export type Transaction = {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  createdAt: Date;
};

