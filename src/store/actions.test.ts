import * as fetchMock from "fetch-mock";
import { Action, applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";
import {
  deposit,
  fetchBitcoinFailure,
  fetchBitcoinRequest,
  fetchBitcoinSuccess,
  resetWallet,
  setBalance,
  setCurrency,
  withdraw
} from "./actions";
import { fetchBitcoin, isValidBitcoinPriceIndex } from "./bitcoin";
import {
  COINDESK_BPI_URL,
  DEPOSIT,
  FETCH_BITCOIN_FAILURE,
  FETCH_BITCOIN_REQUEST,
  FETCH_BITCOIN_SUCCESS,
  RESET_WALLET,
  SET_BALANCE,
  SET_CURRENCY,
  WITHDRAW
} from "./constants";
import rootReducer from "./rootReducer";
import { sampleBitcoinPriceIndex } from "./sampleData";
import { RootState } from "./types";

const createRecordedStore = () => {
  const dispatched: Action[] = [];
  const recordingReducer = (state: RootState | undefined, action: Action): RootState => {
    if (state !== undefined) {
      dispatched.push(action);
    }
    return rootReducer(state as RootState, action);
  };
  const store = createStore<RootState>(
    recordingReducer,
    applyMiddleware(thunk)
  );
  return { store, dispatched };
};

describe("action creators", () => {
  afterEach(() => {
    fetchMock.restore();
  });

  describe("wallet actions", () => {
    it("creates a setBalance action", () => {
      expect(setBalance(125.5)).toEqual({
        type: SET_BALANCE,
        payload: 125.5
      });
    });

    it("creates a deposit action", () => {
      expect(deposit(40)).toEqual({
        type: DEPOSIT,
        payload: 40
      });
    });

    it("creates a withdraw action", () => {
      expect(withdraw(15)).toEqual({
        type: WITHDRAW,
        payload: 15
      });
    });

    it("creates a resetWallet action", () => {
      expect(resetWallet()).toEqual({
        type: RESET_WALLET
      });
    });
  });

  describe("bitcoin synchronous actions", () => {
    it("creates request, success, failure, and currency actions", () => {
      expect(fetchBitcoinRequest()).toEqual({
        type: FETCH_BITCOIN_REQUEST
      });
      expect(fetchBitcoinSuccess(sampleBitcoinPriceIndex)).toEqual({
        type: FETCH_BITCOIN_SUCCESS,
        payload: sampleBitcoinPriceIndex
      });
      expect(fetchBitcoinFailure("Timeout")).toEqual({
        type: FETCH_BITCOIN_FAILURE,
        payload: "Timeout"
      });
      expect(setCurrency("USD")).toEqual({
        type: SET_CURRENCY,
        payload: "USD"
      });
    });
  });

  describe("isValidBitcoinPriceIndex", () => {
    it("accepts well-formed CoinDesk payloads and rejects malformed data", () => {
      expect(isValidBitcoinPriceIndex(sampleBitcoinPriceIndex)).toBe(true);
      expect(isValidBitcoinPriceIndex(null)).toBe(false);
      expect(isValidBitcoinPriceIndex(undefined)).toBe(false);
      expect(isValidBitcoinPriceIndex({})).toBe(false);
      expect(
        isValidBitcoinPriceIndex({
          ...sampleBitcoinPriceIndex,
          bpi: {
            ...sampleBitcoinPriceIndex.bpi,
            CAD: {
              ...sampleBitcoinPriceIndex.bpi.CAD,
              rate_float: 0
            }
          }
        })
      ).toBe(false);
    });
  });

  describe("fetchBitcoin async thunk", () => {
    it("dispatches request and success actions when CoinDesk responds with valid BPI JSON", () => {
      fetchMock.getOnce(COINDESK_BPI_URL, {
        status: 200,
        body: sampleBitcoinPriceIndex
      });
      const { store, dispatched } = createRecordedStore();

      return store.dispatch(fetchBitcoin()).then(() => {
        expect(dispatched).toEqual([
          fetchBitcoinRequest(),
          fetchBitcoinSuccess(sampleBitcoinPriceIndex)
        ]);
        expect(store.getState().bitcoin.status).toBe("succeeded");
        expect(store.getState().bitcoin.data).toEqual(sampleBitcoinPriceIndex);
      });
    });

    it("dispatches failure action when the HTTP status is non-2xx", () => {
      fetchMock.getOnce(COINDESK_BPI_URL, {
        status: 503,
        body: { message: "Service unavailable" }
      });
      const { store, dispatched } = createRecordedStore();

      return store.dispatch(fetchBitcoin()).then(() => {
        expect(dispatched).toEqual([
          fetchBitcoinRequest(),
          fetchBitcoinFailure("Failed to fetch Bitcoin price index (HTTP 503).")
        ]);
        expect(store.getState().bitcoin.status).toBe("failed");
      });
    });

    it("dispatches failure action when the JSON payload fails schema validation", () => {
      fetchMock.getOnce(COINDESK_BPI_URL, {
        status: 200,
        body: { bpi: { CAD: { rate_float: -5 } } }
      });
      const { store, dispatched } = createRecordedStore();

      return store.dispatch(fetchBitcoin()).then(() => {
        expect(dispatched).toEqual([
          fetchBitcoinRequest(),
          fetchBitcoinFailure("Invalid Bitcoin price index response payload.")
        ]);
      });
    });

    it("dispatches failure action when fetch rejects with a network error", () => {
      const customUrl = "https://api.coindesk.com/v1/bpi/currentprice/USD.json";
      fetchMock.getOnce(customUrl, () => Promise.reject(new Error("DNS lookup failed")));
      const { store, dispatched } = createRecordedStore();

      return store.dispatch(fetchBitcoin(customUrl)).then(() => {
        expect(dispatched).toEqual([
          fetchBitcoinRequest(),
          fetchBitcoinFailure("DNS lookup failed")
        ]);
      });
    });
  });
});
