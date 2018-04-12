import {
  DEPOSIT,
  FETCH_BITCOIN_FAILURE,
  FETCH_BITCOIN_REQUEST,
  FETCH_BITCOIN_SUCCESS,
  RESET_WALLET,
  SET_BALANCE,
  SET_CURRENCY,
  WITHDRAW
} from "./constants";
import { BitcoinPriceIndex, SupportedCurrency } from "./types";

export interface SetBalanceAction {
  readonly type: typeof SET_BALANCE;
  readonly payload: number;
}

export interface DepositAction {
  readonly type: typeof DEPOSIT;
  readonly payload: number;
}

export interface WithdrawAction {
  readonly type: typeof WITHDRAW;
  readonly payload: number;
}

export interface ResetWalletAction {
  readonly type: typeof RESET_WALLET;
}

export type WalletAction =
  | SetBalanceAction
  | DepositAction
  | WithdrawAction
  | ResetWalletAction;

export interface FetchBitcoinRequestAction {
  readonly type: typeof FETCH_BITCOIN_REQUEST;
}

export interface FetchBitcoinSuccessAction {
  readonly type: typeof FETCH_BITCOIN_SUCCESS;
  readonly payload: BitcoinPriceIndex;
}

export interface FetchBitcoinFailureAction {
  readonly type: typeof FETCH_BITCOIN_FAILURE;
  readonly payload: string;
}

export interface SetCurrencyAction {
  readonly type: typeof SET_CURRENCY;
  readonly payload: SupportedCurrency;
}

export type BitcoinAction =
  | FetchBitcoinRequestAction
  | FetchBitcoinSuccessAction
  | FetchBitcoinFailureAction
  | SetCurrencyAction;

export type AppAction = WalletAction | BitcoinAction;

export const setBalance = (balance: number): SetBalanceAction => ({
  type: SET_BALANCE,
  payload: balance
});

export const deposit = (amount: number): DepositAction => ({
  type: DEPOSIT,
  payload: amount
});

export const withdraw = (amount: number): WithdrawAction => ({
  type: WITHDRAW,
  payload: amount
});

export const resetWallet = (): ResetWalletAction => ({
  type: RESET_WALLET
});

export const fetchBitcoinRequest = (): FetchBitcoinRequestAction => ({
  type: FETCH_BITCOIN_REQUEST
});

export const fetchBitcoinSuccess = (data: BitcoinPriceIndex): FetchBitcoinSuccessAction => ({
  type: FETCH_BITCOIN_SUCCESS,
  payload: data
});

export const fetchBitcoinFailure = (message: string): FetchBitcoinFailureAction => ({
  type: FETCH_BITCOIN_FAILURE,
  payload: message
});

export const setCurrency = (currency: SupportedCurrency): SetCurrencyAction => ({
  type: SET_CURRENCY,
  payload: currency
});
