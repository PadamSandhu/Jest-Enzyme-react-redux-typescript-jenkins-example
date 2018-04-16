import { combineReducers, Reducer } from "redux";
import bitcoinReducer from "./bitcoinReducer";
import { RootState } from "./types";
import walletReducer from "./walletReducer";

export const rootReducer: Reducer<RootState> = combineReducers<RootState>({
  wallet: walletReducer,
  bitcoin: bitcoinReducer
});

export default rootReducer;
