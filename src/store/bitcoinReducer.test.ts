import {
  fetchBitcoinFailure,
  fetchBitcoinRequest,
  fetchBitcoinSuccess,
  setCurrency
} from "./actions";
import bitcoinReducer, { initialBitcoinState } from "./bitcoinReducer";
import { sampleBitcoinPriceIndex } from "./sampleData";

describe("bitcoinReducer", () => {
  it("returns the default state for unrelated actions", () => {
    expect(bitcoinReducer(undefined, { type: "@@INIT" })).toEqual(initialBitcoinState);
  });

  it("transitions to loading and clears prior errors on FETCH_BITCOIN_REQUEST", () => {
    const failedState = bitcoinReducer(initialBitcoinState, fetchBitcoinFailure("Offline"));
    const loadingState = bitcoinReducer(failedState, fetchBitcoinRequest());

    expect(loadingState.status).toBe("loading");
    expect(loadingState.error).toBeNull();
  });

  it("stores CoinDesk BPI data and marks status succeeded on FETCH_BITCOIN_SUCCESS", () => {
    const loadingState = bitcoinReducer(initialBitcoinState, fetchBitcoinRequest());
    const succeededState = bitcoinReducer(
      loadingState,
      fetchBitcoinSuccess(sampleBitcoinPriceIndex)
    );

    expect(succeededState.status).toBe("succeeded");
    expect(succeededState.data).toEqual(sampleBitcoinPriceIndex);
    expect(succeededState.error).toBeNull();
  });

  it("records failure reason while preserving previously cached BPI data", () => {
    const loadedState = bitcoinReducer(
      initialBitcoinState,
      fetchBitcoinSuccess(sampleBitcoinPriceIndex)
    );
    const failedRefresh = bitcoinReducer(loadedState, fetchBitcoinFailure("Gateway timeout"));

    expect(failedRefresh.status).toBe("failed");
    expect(failedRefresh.error).toBe("Gateway timeout");
    expect(failedRefresh.data).toEqual(sampleBitcoinPriceIndex);
  });

  it("switches active quote currency on SET_CURRENCY", () => {
    const usdState = bitcoinReducer(initialBitcoinState, setCurrency("USD"));
    expect(usdState.currency).toBe("USD");

    const cadState = bitcoinReducer(usdState, setCurrency("CAD"));
    expect(cadState.currency).toBe("CAD");
  });
});
