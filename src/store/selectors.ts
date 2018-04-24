import {
  BitcoinStatus,
  BpiCurrencyQuote,
  RootState,
  SupportedCurrency,
  WalletTransaction
} from "./types";
import { roundCurrency } from "./walletReducer";

export interface TransactionSummary {
  readonly totalDeposited: number;
  readonly totalWithdrawn: number;
  readonly count: number;
}

export const selectWalletBalance = (state: RootState): number => state.wallet.balance;

export const selectWalletTransactions = (
  state: RootState
): ReadonlyArray<WalletTransaction> => state.wallet.transactions;

export const selectWalletError = (state: RootState): string | null => state.wallet.error;

export const selectTransactionSummary = (state: RootState): TransactionSummary => {
  let totalDeposited = 0;
  let totalWithdrawn = 0;

  for (const entry of state.wallet.transactions) {
    if (entry.type === "DEPOSIT") {
      totalDeposited += entry.amount;
    } else {
      totalWithdrawn += entry.amount;
    }
  }

  return {
    totalDeposited: roundCurrency(totalDeposited),
    totalWithdrawn: roundCurrency(totalWithdrawn),
    count: state.wallet.transactions.length
  };
};

export const selectBitcoinStatus = (state: RootState): BitcoinStatus => state.bitcoin.status;

export const selectSelectedCurrency = (state: RootState): SupportedCurrency =>
  state.bitcoin.currency;

export const selectBitcoinError = (state: RootState): string | null => state.bitcoin.error;

export const selectActiveQuote = (state: RootState): BpiCurrencyQuote | null => {
  if (!state.bitcoin.data) {
    return null;
  }
  return state.bitcoin.data.bpi[state.bitcoin.currency] || null;
};

export const selectActiveExchangeRate = (state: RootState): number | null => {
  const quote = selectActiveQuote(state);
  if (!quote) {
    return null;
  }
  if (typeof quote.rate_float === "number" && Number.isFinite(quote.rate_float) && quote.rate_float > 0) {
    return quote.rate_float;
  }
  const parsed = Number(quote.rate.replace(/,/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

export const selectBitcoinBalance = (state: RootState): number | null => {
  const rate = selectActiveExchangeRate(state);
  if (rate === null) {
    return null;
  }
  const balance = selectWalletBalance(state);
  if (balance === 0) {
    return 0;
  }
  return balance / rate;
};

export const selectFormattedBitcoinBalance = (state: RootState): string => {
  const btcBalance = selectBitcoinBalance(state);
  if (btcBalance === null) {
    return "";
  }
  return btcBalance.toFixed(8);
};

export const formatFiatAmount = (amount: number, currency: SupportedCurrency = "CAD"): string =>
  currency + " $" + amount.toFixed(2);
