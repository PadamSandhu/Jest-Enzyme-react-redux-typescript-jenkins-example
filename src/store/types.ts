export type SupportedCurrency = "CAD" | "USD";

export interface BpiCurrencyQuote {
  readonly code: SupportedCurrency;
  readonly rate: string;
  readonly description: string;
  readonly rate_float: number;
}

export interface BitcoinPriceIndex {
  readonly time: {
    readonly updated: string;
    readonly updatedISO: string;
    readonly updateduk: string;
  };
  readonly disclaimer: string;
  readonly bpi: {
    readonly USD: BpiCurrencyQuote;
    readonly CAD: BpiCurrencyQuote;
  };
}

export type TransactionType = "DEPOSIT" | "WITHDRAW";

export interface WalletTransaction {
  readonly id: number;
  readonly type: TransactionType;
  readonly amount: number;
  readonly resultingBalance: number;
}

export interface WalletState {
  readonly balance: number;
  readonly nextTransactionId: number;
  readonly transactions: ReadonlyArray<WalletTransaction>;
  readonly error: string | null;
}

export type BitcoinStatus = "idle" | "loading" | "succeeded" | "failed";

export interface BitcoinState {
  readonly status: BitcoinStatus;
  readonly data: BitcoinPriceIndex | null;
  readonly currency: SupportedCurrency;
  readonly error: string | null;
}

export interface RootState {
  readonly wallet: WalletState;
  readonly bitcoin: BitcoinState;
}
