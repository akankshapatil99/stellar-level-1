// Stellar types and interfaces

export enum WalletType {
  FREIGHTER = 'freighter',
  RABET = 'rabet',
  LOBSTR = 'lobstr',
}

export enum TransactionStatus {
  IDLE = 'idle',
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
}

export enum ErrorType {
  WALLET_NOT_FOUND = 'WALLET_NOT_FOUND',
  TRANSACTION_REJECTED = 'TRANSACTION_REJECTED',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
}

export interface WalletError {
  type: ErrorType;
  message: string;
  details?: string;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  creator: string;
  goalAmount: number;
  currentAmount: number;
  deadline: Date;
  image: string;
  beneficiaries: number;
  category: string;
}

export interface Transaction {
  id: string;
  campaignId: string;
  donor: string;
  amount: number;
  status: TransactionStatus;
  timestamp: Date;
  hash?: string;
}

export interface WalletConnection {
  address: string;
  walletType: WalletType;
  balance: number;
}

export interface ContractConfig {
  contractId: string;
  networkPassphrase: string;
  rpcUrl: string;
}
