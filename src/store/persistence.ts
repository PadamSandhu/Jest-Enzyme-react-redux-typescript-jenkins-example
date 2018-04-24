import * as Cookies from "js-cookie";
import { BALANCE_COOKIE_KEY } from "./constants";
import { roundCurrency } from "./walletReducer";

export const loadPersistedBalance = (): number => {
  const rawValue = Cookies.get(BALANCE_COOKIE_KEY);
  if (rawValue === undefined || rawValue.trim() === "") {
    return 0;
  }
  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return roundCurrency(parsed);
};

export const persistBalance = (balance: number): void => {
  if (typeof balance === "number" && Number.isFinite(balance) && balance >= 0) {
    Cookies.set(BALANCE_COOKIE_KEY, String(roundCurrency(balance)));
  }
};

export const clearPersistedBalance = (): void => {
  Cookies.remove(BALANCE_COOKIE_KEY);
};
