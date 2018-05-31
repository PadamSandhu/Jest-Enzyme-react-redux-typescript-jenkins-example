import { mount, shallow } from "enzyme";
import * as React from "react";
import { Provider } from "react-redux";
import { deposit, resetWallet, withdraw } from "../store/actions";
import configureStore from "../store/configureStore";
import { clearPersistedBalance } from "../store/persistence";
import ConnectedWallet, { Wallet, WalletProps } from "./Wallet";

describe("Wallet component", () => {
  beforeEach(() => {
    clearPersistedBalance();
  });

  const createProps = (overrides: Partial<WalletProps> = {}): WalletProps => ({
    balance: 20,
    currency: "CAD",
    transactions: [],
    summary: {
      totalDeposited: 0,
      totalWithdrawn: 0,
      count: 0
    },
    error: null,
    deposit: jest.fn((amount: number) => deposit(amount)),
    withdraw: jest.fn((amount: number) => withdraw(amount)),
    resetWallet: jest.fn(() => resetWallet()),
    ...overrides
  });

  it("renders formatted wallet balance and interactive controls", () => {
    const props = createProps();
    const wrapper = shallow(<Wallet {...props} />);

    expect(wrapper.find(".balance").text()).toBe("Wallet balance: CAD $20.00");
    expect(wrapper.find(".input-wallet").exists()).toBe(true);
    expect(wrapper.find(".btn-deposit").text()).toBe("Deposit");
    expect(wrapper.find(".btn-withdraw").text()).toBe("Withdraw");
    expect(wrapper.find(".btn-reset").text()).toBe("Reset");
  });

  it("dispatches deposit and clears input when a positive amount is entered", () => {
    const mockDeposit = jest.fn((amount: number) => deposit(amount));
    const wrapper = shallow(<Wallet {...createProps({ deposit: mockDeposit })} />);

    wrapper.find(".input-wallet").simulate("change", { target: { value: "25.5" } });
    expect(wrapper.state("amountInput")).toBe("25.5");

    wrapper.find(".btn-deposit").simulate("click");
    expect(mockDeposit).toHaveBeenCalledWith(25.5);
    expect(wrapper.state("amountInput")).toBe("");

    wrapper.find(".btn-deposit").simulate("click");
    expect(mockDeposit).toHaveBeenLastCalledWith(NaN);
  });

  it("submits deposit when the wallet form is submitted via Enter", () => {
    const mockDeposit = jest.fn((amount: number) => deposit(amount));
    const preventDefault = jest.fn();
    const wrapper = shallow(<Wallet {...createProps({ deposit: mockDeposit })} />);

    wrapper.find(".input-wallet").simulate("change", { target: { value: "40" } });
    wrapper.find(".wallet-form").simulate("submit", { preventDefault });

    expect(preventDefault).toHaveBeenCalled();
    expect(mockDeposit).toHaveBeenCalledWith(40);
  });

  it("dispatches withdraw and resetWallet actions", () => {
    const mockWithdraw = jest.fn((amount: number) => withdraw(amount));
    const mockReset = jest.fn(() => resetWallet());
    const wrapper = shallow(
      <Wallet
        {...createProps({
          balance: 50,
          withdraw: mockWithdraw,
          resetWallet: mockReset
        })}
      />
    );

    wrapper.find(".input-wallet").simulate("change", { target: { value: "15" } });
    wrapper.find(".btn-withdraw").simulate("click");
    expect(mockWithdraw).toHaveBeenCalledWith(15);
    expect(wrapper.state("amountInput")).toBe("");

    wrapper.find(".input-wallet").simulate("change", { target: { value: "10" } });
    wrapper.find(".btn-reset").simulate("click");
    expect(mockReset).toHaveBeenCalled();
    expect(wrapper.state("amountInput")).toBe("");
  });

  it("displays validation alert and ledger entries from props", () => {
    const wrapper = shallow(
      <Wallet
        {...createProps({
          balance: 75,
          error: "Insufficient funds for withdrawal.",
          summary: {
            totalDeposited: 100,
            totalWithdrawn: 25,
            count: 2
          },
          transactions: [
            { id: 1, type: "DEPOSIT", amount: 100, resultingBalance: 100 },
            { id: 2, type: "WITHDRAW", amount: 25, resultingBalance: 75 }
          ]
        })}
      />
    );

    expect(wrapper.find(".wallet-error").text()).toBe("Insufficient funds for withdrawal.");
    expect(wrapper.find(".transaction-item")).toHaveLength(2);
  });

  it("integrates with the Redux store for deposits, withdrawals, overdraft alerts, and reset", () => {
    const store = configureStore(0);
    const mounted = mount(
      <Provider store={store}>
        <ConnectedWallet />
      </Provider>
    );

    mounted.find(".input-wallet").simulate("change", { target: { value: "150" } });
    mounted.find(".btn-deposit").simulate("click");
    expect(mounted.find(".balance").text()).toBe("Wallet balance: CAD $150.00");

    mounted.find(".input-wallet").simulate("change", { target: { value: "45" } });
    mounted.find(".btn-withdraw").simulate("click");
    expect(mounted.find(".balance").text()).toBe("Wallet balance: CAD $105.00");
    expect(mounted.find(".transaction-item")).toHaveLength(2);

    mounted.find(".input-wallet").simulate("change", { target: { value: "200" } });
    mounted.find(".btn-withdraw").simulate("click");
    expect(mounted.find(".balance").text()).toBe("Wallet balance: CAD $105.00");
    expect(mounted.find(".wallet-error").text()).toBe("Insufficient funds for withdrawal.");

    mounted.find(".btn-reset").simulate("click");
    expect(mounted.find(".balance").text()).toBe("Wallet balance: CAD $0.00");
    expect(mounted.find(".wallet-error").exists()).toBe(false);
    mounted.unmount();
  });
});
