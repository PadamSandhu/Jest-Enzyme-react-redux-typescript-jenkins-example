import * as React from "react";
import { connect } from "react-redux";
import { Dispatch } from "redux";
import { BitcoinAction, setCurrency, SetCurrencyAction } from "../store/actions";
import { fetchBitcoin } from "../store/bitcoin";
import {
  selectActiveQuote,
  selectBitcoinError,
  selectBitcoinStatus,
  selectFormattedBitcoinBalance,
  selectSelectedCurrency
} from "../store/selectors";
import {
  BitcoinStatus,
  BpiCurrencyQuote,
  RootState,
  SupportedCurrency
} from "../store/types";

export interface LootStateProps {
  readonly status: BitcoinStatus;
  readonly currency: SupportedCurrency;
  readonly activeQuote: BpiCurrencyQuote | null;
  readonly formattedBitcoinBalance: string;
  readonly error: string | null;
}

export interface LootDispatchProps {
  readonly fetchBitcoin: () => Promise<BitcoinAction>;
  readonly setCurrency: (currency: SupportedCurrency) => SetCurrencyAction;
}

export type LootProps = LootStateProps & LootDispatchProps;

export class Loot extends React.Component<LootProps> {
  public componentDidMount(): void {
    if (this.props.status === "idle") {
      this.props.fetchBitcoin();
    }
  }

  public handleCurrencyChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    const nextCurrency: SupportedCurrency = event.target.value === "USD" ? "USD" : "CAD";
    this.props.setCurrency(nextCurrency);
  }

  public handleRetry = (): void => {
    this.props.fetchBitcoin();
  }

  public render(): JSX.Element {
    const { activeQuote, currency, error, status } = this.props;

    return (
      <section className="loot-panel" aria-labelledby="loot-heading">
        <div className="currency-controls">
          <label htmlFor="currency-select">Quote currency</label>
          <select
            id="currency-select"
            name="currency"
            className="currency-select"
            value={currency}
            onChange={this.handleCurrencyChange}
          >
            <option value="CAD">CAD</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <h3 id="loot-heading" className="bitcoin-balance">
          Bitcoin balance: {this.renderBitcoinValue()}
        </h3>

        {status === "loading" && (
          <p className="bitcoin-loading">Fetching latest CoinDesk rate...</p>
        )}

        {activeQuote !== null && (
          <p className="exchange-rate">
            1 BTC = {activeQuote.code} ${activeQuote.rate_float.toFixed(2)}
          </p>
        )}

        {error !== null && (
          <div role="alert" className="bitcoin-error">
            <span className="bitcoin-error-message">{error}</span>
            <button type="button" className="btn-retry" onClick={this.handleRetry}>
              Retry
            </button>
          </div>
        )}
      </section>
    );
  }

  private renderBitcoinValue(): string {
    if (this.props.formattedBitcoinBalance !== "") {
      return this.props.formattedBitcoinBalance + " BTC";
    }
    if (this.props.status === "loading") {
      return "Loading...";
    }
    return "Unavailable";
  }
}

const mapStateToProps = (state: RootState): LootStateProps => ({
  status: selectBitcoinStatus(state),
  currency: selectSelectedCurrency(state),
  activeQuote: selectActiveQuote(state),
  formattedBitcoinBalance: selectFormattedBitcoinBalance(state),
  error: selectBitcoinError(state)
});

const mapDispatchToProps = (dispatch: Dispatch<RootState>): LootDispatchProps => ({
  fetchBitcoin: () => dispatch(fetchBitcoin()),
  setCurrency: (currency: SupportedCurrency) => dispatch(setCurrency(currency))
});

export default connect<LootStateProps, LootDispatchProps, {}, RootState>(
  mapStateToProps,
  mapDispatchToProps
)(Loot);
