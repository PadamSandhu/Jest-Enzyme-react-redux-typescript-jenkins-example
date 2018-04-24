import { Dispatch } from "redux";
import { ThunkAction } from "redux-thunk";
import {
  BitcoinAction,
  fetchBitcoinFailure,
  fetchBitcoinRequest,
  fetchBitcoinSuccess
} from "./actions";
import { COINDESK_BPI_URL } from "./constants";
import { BitcoinPriceIndex, BpiCurrencyQuote, RootState } from "./types";

const isValidQuote = (quote: Partial<BpiCurrencyQuote> | undefined): quote is BpiCurrencyQuote =>
  Boolean(
    quote &&
      typeof quote.code === "string" &&
      typeof quote.rate === "string" &&
      typeof quote.rate_float === "number" &&
      Number.isFinite(quote.rate_float) &&
      quote.rate_float > 0
  );

export const isValidBitcoinPriceIndex = (
  payload: Partial<BitcoinPriceIndex> | null | undefined
): payload is BitcoinPriceIndex =>
  Boolean(
    payload &&
      typeof payload === "object" &&
      payload.bpi &&
      isValidQuote(payload.bpi.CAD) &&
      isValidQuote(payload.bpi.USD)
  );

export const fetchBitcoin = (
  endpoint: string = COINDESK_BPI_URL
): ThunkAction<Promise<BitcoinAction>, RootState, void> => {
  return (dispatch: Dispatch<RootState>): Promise<BitcoinAction> => {
    dispatch(fetchBitcoinRequest());

    return Promise.resolve()
      .then(() => fetch(endpoint))
      .then((response: Response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch Bitcoin price index (HTTP " + response.status + ").");
        }
        return response.json() as Promise<Partial<BitcoinPriceIndex>>;
      })
      .then((payload: Partial<BitcoinPriceIndex>) => {
        if (!isValidBitcoinPriceIndex(payload)) {
          throw new Error("Invalid Bitcoin price index response payload.");
        }
        return dispatch(fetchBitcoinSuccess(payload));
      })
      .catch((err: Error) => {
        const message =
          err && typeof err.message === "string" && err.message.length > 0
            ? err.message
            : "Unable to load Bitcoin price index.";
        return dispatch(fetchBitcoinFailure(message));
      });
  };
};
