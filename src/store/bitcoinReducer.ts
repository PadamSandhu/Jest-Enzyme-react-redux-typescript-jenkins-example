import { Action } from "redux";
import { BitcoinAction } from "./actions";
import {
  FETCH_BITCOIN_FAILURE,
  FETCH_BITCOIN_REQUEST,
  FETCH_BITCOIN_SUCCESS,
  SET_CURRENCY
} from "./constants";
import { BitcoinState } from "./types";

const isBitcoinAction = (action: Action): action is BitcoinAction =>
  action.type === FETCH_BITCOIN_REQUEST ||
  action.type === FETCH_BITCOIN_SUCCESS ||
  action.type === FETCH_BITCOIN_FAILURE ||
  action.type === SET_CURRENCY;

export const initialBitcoinState: BitcoinState = {
  status: "idle",
  data: null,
  currency: "CAD",
  error: null
};

export function bitcoinReducer(
  state: BitcoinState = initialBitcoinState,
  action: BitcoinAction | Action
): BitcoinState {
  if (!isBitcoinAction(action)) {
    return state;
  }

  switch (action.type) {
    case FETCH_BITCOIN_REQUEST:
      return {
        ...state,
        status: "loading",
        error: null
      };

    case FETCH_BITCOIN_SUCCESS:
      return {
        ...state,
        status: "succeeded",
        data: action.payload,
        error: null
      };

    case FETCH_BITCOIN_FAILURE:
      return {
        ...state,
        status: "failed",
        error: action.payload
      };

    case SET_CURRENCY:
      return {
        ...state,
        currency: action.payload
      };

    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
}

export default bitcoinReducer;
