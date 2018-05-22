import { deposit, fetchBitcoinSuccess, setCurrency, withdraw } from "./actions";
import configureStore from "./configureStore";
import rootReducer from "./rootReducer";
import { sampleBitcoinPriceIndex } from "./sampleData";
import {
  formatFiatAmount,
  selectActiveExchangeRate,
  selectActiveQuote,
  selectBitcoinBalance,
  selectBitcoinError,
  selectBitcoinStatus,
  selectFormattedBitcoinBalance,
  selectSelectedCurrency,
  selectTransactionSummary,
  selectWalletBalance,
  selectWalletError,
  selectWalletTransactions
} from "./selectors";
import { RootState } from "./types";

describe("store selectors", () => {
  const buildBaseState = (): RootState => configureStore(0).getState();

  it("returns unloaded defaults when BPI data has not arrived", () => {
    const state = buildBaseState();

    expect(selectWalletBalance(state)).toBe(0);
    expect(selectWalletTransactions(state)).toEqual([]);
    expect(selectWalletError(state)).toBeNull();
    expect(selectBitcoinStatus(state)).toBe("idle");
    expect(selectSelectedCurrency(state)).toBe("CAD");
    expect(selectBitcoinError(state)).toBeNull();
    expect(selectActiveQuote(state)).toBeNull();
    expect(selectActiveExchangeRate(state)).toBeNull();
    expect(selectBitcoinBalance(state)).toBeNull();
    expect(selectFormattedBitcoinBalance(state)).toBe("");
  });

  it("aggregates deposits and withdrawals in selectTransactionSummary", () => {
    let state = buildBaseState();
    state = rootReducer(state, deposit(200));
    state = rootReducer(state, deposit(50.25));
    state = rootReducer(state, withdraw(75.1));

    expect(selectTransactionSummary(state)).toEqual({
      totalDeposited: 250.25,
      totalWithdrawn: 75.1,
      count: 3
    });
    expect(formatFiatAmount(selectWalletBalance(state), "CAD")).toBe("CAD $175.15");
  });

  it("computes accurate BTC conversions across CAD and USD quotes", () => {
    let state = buildBaseState();
    state = rootReducer(state, fetchBitcoinSuccess(sampleBitcoinPriceIndex));
    expect(selectBitcoinBalance(state)).toBe(0);
    expect(selectFormattedBitcoinBalance(state)).toBe("0.00000000");

    state = rootReducer(state, deposit(13101.58));
    expect(selectActiveExchangeRate(state)).toBe(13101.58);
    expect(selectFormattedBitcoinBalance(state)).toBe("1.00000000");

    state = rootReducer(state, setCurrency("USD"));
    expect(selectActiveExchangeRate(state)).toBe(10329.3075);
    expect(selectFormattedBitcoinBalance(state)).toBe("1.26838900");
  });

  it("falls back to parsing comma-formatted rate strings when rate_float is zero", () => {
    const fallbackData = {
      ...sampleBitcoinPriceIndex,
      bpi: {
        ...sampleBitcoinPriceIndex.bpi,
        CAD: {
          ...sampleBitcoinPriceIndex.bpi.CAD,
          rate: "14,000.0000",
          rate_float: 0
        }
      }
    };
    let state = buildBaseState();
    state = rootReducer(state, deposit(7000));
    state = rootReducer(state, fetchBitcoinSuccess(fallbackData));

    expect(selectActiveExchangeRate(state)).toBe(14000);
    expect(selectFormattedBitcoinBalance(state)).toBe("0.50000000");
  });
});
