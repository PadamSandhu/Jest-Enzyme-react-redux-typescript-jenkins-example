import { applyMiddleware, createStore, Store } from "redux";
import thunk from "redux-thunk";
import { initialBitcoinState } from "./bitcoinReducer";
import { loadPersistedBalance, persistBalance } from "./persistence";
import rootReducer from "./rootReducer";
import { RootState } from "./types";
import { createInitialWalletState } from "./walletReducer";

export function configureStore(preloadedBalance?: number): Store<RootState> {
  const startingBalance =
    preloadedBalance !== undefined ? preloadedBalance : loadPersistedBalance();

  const preloadedState: RootState = {
    wallet: createInitialWalletState(startingBalance),
    bitcoin: initialBitcoinState
  };

  const store = createStore<RootState>(
    rootReducer,
    preloadedState,
    applyMiddleware(thunk)
  );

  let previousBalance = store.getState().wallet.balance;
  store.subscribe(() => {
    const currentBalance = store.getState().wallet.balance;
    if (currentBalance !== previousBalance) {
      previousBalance = currentBalance;
      persistBalance(currentBalance);
    }
  });

  return store;
}

export default configureStore;
