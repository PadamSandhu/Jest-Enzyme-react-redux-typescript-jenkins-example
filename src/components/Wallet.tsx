import * as React from "react";
import { connect } from "react-redux";
import { Dispatch } from "redux";
import { deposit, DepositAction, resetWallet, ResetWalletAction, withdraw, WithdrawAction } from "../store/actions";
import {
  formatFiatAmount,
  selectSelectedCurrency,
  selectTransactionSummary,
  selectWalletBalance,
  selectWalletError,
  selectWalletTransactions,
  TransactionSummary
} from "../store/selectors";
import { RootState, SupportedCurrency, WalletTransaction } from "../store/types";
import { roundCurrency } from "../store/walletReducer";

export interface WalletStateProps {
  readonly balance: number;
  readonly currency: SupportedCurrency;
  readonly transactions: ReadonlyArray<WalletTransaction>;
  readonly summary: TransactionSummary;
  readonly error: string | null;
}

export interface WalletDispatchProps {
  readonly deposit: (amount: number) => DepositAction;
  readonly withdraw: (amount: number) => WithdrawAction;
  readonly resetWallet: () => ResetWalletAction;
}

export type WalletProps = WalletStateProps & WalletDispatchProps;

export interface WalletComponentState {
  readonly amountInput: string;
}

export class Wallet extends React.Component<WalletProps, WalletComponentState> {
  public state: WalletComponentState = {
    amountInput: ""
  };

  public handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    this.setState({ amountInput: event.target.value });
  }

  public handleFormSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    this.handleDeposit();
  }

  public handleDeposit = (): void => {
    const amount = this.parseAmountInput();
    this.props.deposit(amount);
    if (Number.isFinite(amount) && roundCurrency(amount) > 0) {
      this.setState({ amountInput: "" });
    }
  }

  public handleWithdraw = (): void => {
    const amount = this.parseAmountInput();
    const rounded = roundCurrency(amount);
    const canWithdraw = Number.isFinite(amount) && rounded > 0 && rounded <= this.props.balance;
    this.props.withdraw(amount);
    if (canWithdraw) {
      this.setState({ amountInput: "" });
    }
  }

  public handleReset = (): void => {
    this.props.resetWallet();
    this.setState({ amountInput: "" });
  }

  public render(): JSX.Element {
    const { balance, currency, error, summary, transactions } = this.props;

    return (
      <section className="wallet-panel" aria-labelledby="wallet-heading">
        <h2 id="wallet-heading" className="balance">
          Wallet balance: {formatFiatAmount(balance, currency)}
        </h2>

        <form className="wallet-form" onSubmit={this.handleFormSubmit}>
          <div className="field-group">
            <label htmlFor="wallet-amount">Amount ({currency})</label>
            <input
              id="wallet-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              className="input-wallet"
              value={this.state.amountInput}
              onChange={this.handleAmountChange}
            />
          </div>

          <div className="button-row">
            <button type="button" className="btn-deposit" onClick={this.handleDeposit}>
              Deposit
            </button>
            <button type="button" className="btn-withdraw" onClick={this.handleWithdraw}>
              Withdraw
            </button>
            <button type="button" className="btn-reset" onClick={this.handleReset}>
              Reset
            </button>
          </div>
        </form>

        {error !== null && (
          <p role="alert" className="wallet-error">
            {error}
          </p>
        )}

        {summary.count > 0 && (
          <div className="ledger-section">
            <p className="transaction-summary">
              Deposited: {formatFiatAmount(summary.totalDeposited, currency)} | Withdrawn:{" "}
              {formatFiatAmount(summary.totalWithdrawn, currency)}
            </p>
            <ul className="transaction-list">
              {transactions.map((item: WalletTransaction) => (
                <li key={item.id} className="transaction-item">
                  <span className="transaction-type">{item.type}</span>:{" "}
                  <span className="transaction-amount">
                    {formatFiatAmount(item.amount, currency)}
                  </span>{" "}
                  (Balance: {formatFiatAmount(item.resultingBalance, currency)})
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );
  }

  private parseAmountInput(): number {
    const trimmed = this.state.amountInput.trim();
    return trimmed === "" ? NaN : Number(trimmed);
  }
}

const mapStateToProps = (state: RootState): WalletStateProps => ({
  balance: selectWalletBalance(state),
  currency: selectSelectedCurrency(state),
  transactions: selectWalletTransactions(state),
  summary: selectTransactionSummary(state),
  error: selectWalletError(state)
});

const mapDispatchToProps = (dispatch: Dispatch<RootState>): WalletDispatchProps => ({
  deposit: (amount: number) => dispatch(deposit(amount)),
  withdraw: (amount: number) => dispatch(withdraw(amount)),
  resetWallet: () => dispatch(resetWallet())
});

export default connect<WalletStateProps, WalletDispatchProps, {}, RootState>(
  mapStateToProps,
  mapDispatchToProps
)(Wallet);
