import { deposit, resetWallet, setBalance, withdraw } from "./actions";
import walletReducer, { createInitialWalletState, initialWalletState } from "./walletReducer";

describe("walletReducer", () => {
  it("returns the default initial state for unknown actions", () => {
    expect(walletReducer(undefined, { type: "@@INIT" })).toEqual(initialWalletState);
  });

  it("normalizes negative preloaded balances to zero in createInitialWalletState", () => {
    expect(createInitialWalletState(-20).balance).toBe(0);
    expect(createInitialWalletState(42.567).balance).toBe(42.57);
  });

  describe("SET_BALANCE", () => {
    it("sets a valid non-negative balance and rounds to two decimals", () => {
      const nextState = walletReducer(initialWalletState, setBalance(99.995));
      expect(nextState.balance).toBe(100);
      expect(nextState.error).toBeNull();
    });

    it("rejects negative or non-finite balances without mutating the existing balance", () => {
      const seeded = walletReducer(initialWalletState, setBalance(50));
      const negativeAttempt = walletReducer(seeded, setBalance(-1));
      expect(negativeAttempt.balance).toBe(50);
      expect(negativeAttempt.error).toBe("Balance must be a non-negative number.");

      const nanAttempt = walletReducer(seeded, setBalance(NaN));
      expect(nanAttempt.balance).toBe(50);
      expect(nanAttempt.error).toBe("Balance must be a non-negative number.");
    });
  });

  describe("DEPOSIT", () => {
    it("adds positive deposits, avoids floating-point drift, and appends an immutable ledger entry", () => {
      const first = walletReducer(initialWalletState, deposit(0.1));
      const second = walletReducer(first, deposit(0.2));

      expect(first.transactions).toHaveLength(1);
      expect(second.balance).toBe(0.3);
      expect(second.transactions).toEqual([
        { id: 1, type: "DEPOSIT", amount: 0.1, resultingBalance: 0.1 },
        { id: 2, type: "DEPOSIT", amount: 0.2, resultingBalance: 0.3 }
      ]);
    });

    it("rejects zero, negative, and NaN deposits with a validation error", () => {
      expect(walletReducer(initialWalletState, deposit(0)).error).toBe(
        "Deposit amount must be greater than zero."
      );
      expect(walletReducer(initialWalletState, deposit(-10)).error).toBe(
        "Deposit amount must be greater than zero."
      );
      expect(walletReducer(initialWalletState, deposit(NaN)).error).toBe(
        "Deposit amount must be greater than zero."
      );
    });
  });

  describe("WITHDRAW", () => {
    it("subtracts valid withdrawals up to the full available balance", () => {
      const funded = walletReducer(initialWalletState, deposit(75.5));
      const partial = walletReducer(funded, withdraw(25.25));
      expect(partial.balance).toBe(50.25);
      expect(partial.transactions[1]).toEqual({
        id: 2,
        type: "WITHDRAW",
        amount: 25.25,
        resultingBalance: 50.25
      });

      const emptied = walletReducer(partial, withdraw(50.25));
      expect(emptied.balance).toBe(0);
      expect(emptied.error).toBeNull();
    });

    it("blocks overdrafts and preserves balance and ledger history", () => {
      const funded = walletReducer(initialWalletState, deposit(30));
      const overdraft = walletReducer(funded, withdraw(30.01));

      expect(overdraft.balance).toBe(30);
      expect(overdraft.transactions).toHaveLength(1);
      expect(overdraft.error).toBe("Insufficient funds for withdrawal.");
    });

    it("rejects zero, negative, and NaN withdrawals", () => {
      const funded = walletReducer(initialWalletState, deposit(30));
      expect(walletReducer(funded, withdraw(0)).error).toBe(
        "Withdrawal amount must be greater than zero."
      );
      expect(walletReducer(funded, withdraw(-5)).error).toBe(
        "Withdrawal amount must be greater than zero."
      );
      expect(walletReducer(funded, withdraw(NaN)).error).toBe(
        "Withdrawal amount must be greater than zero."
      );
    });
  });

  describe("RESET_WALLET", () => {
    it("restores initial state and clears errors and ledger entries", () => {
      const funded = walletReducer(initialWalletState, deposit(100));
      const errored = walletReducer(funded, withdraw(500));
      expect(walletReducer(errored, resetWallet())).toEqual(initialWalletState);
    });
  });
});
