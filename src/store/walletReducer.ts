import { Action } from "redux";
import { WalletAction } from "./actions";
import { DEPOSIT, RESET_WALLET, SET_BALANCE, WITHDRAW } from "./constants";
import { WalletState, WalletTransaction } from "./types";

export const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

const isPositiveAmount = (value: number): boolean =>
  typeof value === "number" && Number.isFinite(value) && roundCurrency(value) > 0;

const isNonNegativeAmount = (value: number): boolean =>
  typeof value === "number" && Number.isFinite(value) && roundCurrency(value) >= 0;

const isWalletAction = (action: Action): action is WalletAction =>
  action.type === SET_BALANCE ||
  action.type === DEPOSIT ||
  action.type === WITHDRAW ||
  action.type === RESET_WALLET;

export const createInitialWalletState = (balance: number = 0): WalletState => ({
  balance: isNonNegativeAmount(balance) ? roundCurrency(balance) : 0,
  nextTransactionId: 1,
  transactions: [],
  error: null
});

export const initialWalletState: WalletState = createInitialWalletState(0);

export function walletReducer(
  state: WalletState = initialWalletState,
  action: WalletAction | Action
): WalletState {
  if (!isWalletAction(action)) {
    return state;
  }

  switch (action.type) {
    case SET_BALANCE: {
      if (!isNonNegativeAmount(action.payload)) {
        return {
          ...state,
          error: "Balance must be a non-negative number."
        };
      }
      return {
        ...state,
        balance: roundCurrency(action.payload),
        error: null
      };
    }

    case DEPOSIT: {
      if (!isPositiveAmount(action.payload)) {
        return {
          ...state,
          error: "Deposit amount must be greater than zero."
        };
      }
      const amount = roundCurrency(action.payload);
      const nextBalance = roundCurrency(state.balance + amount);
      const entry: WalletTransaction = {
        id: state.nextTransactionId,
        type: "DEPOSIT",
        amount,
        resultingBalance: nextBalance
      };
      return {
        balance: nextBalance,
        nextTransactionId: state.nextTransactionId + 1,
        transactions: [...state.transactions, entry],
        error: null
      };
    }

    case WITHDRAW: {
      if (!isPositiveAmount(action.payload)) {
        return {
          ...state,
          error: "Withdrawal amount must be greater than zero."
        };
      }
      const amount = roundCurrency(action.payload);
      if (amount > state.balance) {
        return {
          ...state,
          error: "Insufficient funds for withdrawal."
        };
      }
      const nextBalance = roundCurrency(state.balance - amount);
      const entry: WalletTransaction = {
        id: state.nextTransactionId,
        type: "WITHDRAW",
        amount,
        resultingBalance: nextBalance
      };
      return {
        balance: nextBalance,
        nextTransactionId: state.nextTransactionId + 1,
        transactions: [...state.transactions, entry],
        error: null
      };
    }

    case RESET_WALLET:
      return initialWalletState;

    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
}

export default walletReducer;
