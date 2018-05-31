import { mount, shallow } from "enzyme";
import * as fetchMock from "fetch-mock";
import * as React from "react";
import { Provider } from "react-redux";
import configureStore from "../store/configureStore";
import { COINDESK_BPI_URL } from "../store/constants";
import { clearPersistedBalance } from "../store/persistence";
import { sampleBitcoinPriceIndex } from "../store/sampleData";
import App from "./App";

const flushPromises = (): Promise<void> =>
  new Promise<void>(resolve => {
    setTimeout(resolve, 0);
  });

describe("App component", () => {
  beforeEach(() => {
    clearPersistedBalance();
  });

  afterEach(() => {
    fetchMock.restore();
    clearPersistedBalance();
  });

  it("renders the application header and connected Wallet and Loot containers", () => {
    const wrapper = shallow(<App />);

    expect(wrapper.find("h1").text()).toBe("Loot Check");
    expect(wrapper.find("Connect(Wallet)").exists()).toBe(true);
    expect(wrapper.find("Connect(Loot)").exists()).toBe(true);
  });

  it("updates converted BTC balance end-to-end across deposits and currency changes", () => {
    fetchMock.getOnce(COINDESK_BPI_URL, {
      status: 200,
      body: sampleBitcoinPriceIndex
    });

    const store = configureStore(0);
    const mounted = mount(
      <Provider store={store}>
        <App />
      </Provider>
    );

    return flushPromises().then(() => {
      mounted.update();
      expect(mounted.find(".bitcoin-balance").text()).toBe("Bitcoin balance: 0.00000000 BTC");

      mounted.find(".input-wallet").simulate("change", { target: { value: "13101.58" } });
      mounted.find(".btn-deposit").simulate("click");
      expect(mounted.find(".balance").text()).toBe("Wallet balance: CAD $13101.58");
      expect(mounted.find(".bitcoin-balance").text()).toBe("Bitcoin balance: 1.00000000 BTC");

      mounted.find(".currency-select").simulate("change", { target: { value: "USD" } });
      expect(mounted.find(".balance").text()).toBe("Wallet balance: USD $13101.58");
      expect(mounted.find(".bitcoin-balance").text()).toBe("Bitcoin balance: 1.26838900 BTC");
      mounted.unmount();
    });
  });
});
