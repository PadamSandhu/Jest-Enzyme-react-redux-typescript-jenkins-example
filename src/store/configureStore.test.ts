import * as Cookies from "js-cookie";
import { deposit, resetWallet, withdraw } from "./actions";
import configureStore from "./configureStore";
import { BALANCE_COOKIE_KEY } from "./constants";
import { clearPersistedBalance, loadPersistedBalance, persistBalance } from "./persistence";

describe("configureStore and cookie persistence", () => {
  beforeEach(() => {
    clearPersistedBalance();
  });

  afterEach(() => {
    clearPersistedBalance();
  });

  it("defaults to zero when no balance cookie exists or cookie content is invalid", () => {
    expect(loadPersistedBalance()).toBe(0);

    Cookies.set(BALANCE_COOKIE_KEY, "invalid-number");
    expect(loadPersistedBalance()).toBe(0);

    Cookies.set(BALANCE_COOKIE_KEY, "-45");
    expect(loadPersistedBalance()).toBe(0);

    Cookies.set(BALANCE_COOKIE_KEY, "   ");
    expect(loadPersistedBalance()).toBe(0);
  });

  it("hydrates starting balance from cookie and persists subsequent balance changes", () => {
    persistBalance(85.5);
    expect(loadPersistedBalance()).toBe(85.5);

    const store = configureStore();
    expect(store.getState().wallet.balance).toBe(85.5);

    store.dispatch(deposit(14.5));
    expect(store.getState().wallet.balance).toBe(100);
    expect(loadPersistedBalance()).toBe(100);

    store.dispatch(withdraw(30));
    expect(loadPersistedBalance()).toBe(70);

    store.dispatch(resetWallet());
    expect(loadPersistedBalance()).toBe(0);
  });

  it("accepts an explicit preloadedBalance override", () => {
    persistBalance(500);
    const store = configureStore(25);
    expect(store.getState().wallet.balance).toBe(25);
  });
});
