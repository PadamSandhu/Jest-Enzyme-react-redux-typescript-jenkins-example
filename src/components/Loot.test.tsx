import { shallow } from "enzyme";
import * as React from "react";
import { fetchBitcoinRequest, setCurrency } from "../store/actions";
import { sampleBitcoinPriceIndex } from "../store/sampleData";
import { SupportedCurrency } from "../store/types";
import { Loot, LootProps } from "./Loot";

describe("Loot component", () => {
  const createProps = (overrides: Partial<LootProps> = {}): LootProps => ({
    status: "idle",
    currency: "CAD",
    activeQuote: null,
    formattedBitcoinBalance: "",
    error: null,
    fetchBitcoin: jest.fn(() => Promise.resolve(fetchBitcoinRequest())),
    setCurrency: jest.fn((currency: SupportedCurrency) => setCurrency(currency)),
    ...overrides
  });

  it("dispatches fetchBitcoin on mount when status is idle", () => {
    const mockFetch = jest.fn(() => Promise.resolve(fetchBitcoinRequest()));
    const wrapper = shallow(<Loot {...createProps({ fetchBitcoin: mockFetch })} />);

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(wrapper.find(".bitcoin-balance").text()).toBe("Bitcoin balance: Unavailable");
  });

  it("does not re-fetch on mount when BPI quote is already loaded", () => {
    const mockFetch = jest.fn(() => Promise.resolve(fetchBitcoinRequest()));
    const wrapper = shallow(
      <Loot
        {...createProps({
          status: "succeeded",
          activeQuote: sampleBitcoinPriceIndex.bpi.CAD,
          formattedBitcoinBalance: "1.00000000",
          fetchBitcoin: mockFetch
        })}
      />
    );

    expect(mockFetch).not.toHaveBeenCalled();
    expect(wrapper.find(".bitcoin-balance").text()).toBe("Bitcoin balance: 1.00000000 BTC");
    expect(wrapper.find(".exchange-rate").text()).toBe("1 BTC = CAD $13101.58");
  });

  it("renders loading indicator while request is in flight", () => {
    const wrapper = shallow(<Loot {...createProps({ status: "loading" })} />);

    expect(wrapper.find(".bitcoin-balance").text()).toBe("Bitcoin balance: Loading...");
    expect(wrapper.find(".bitcoin-loading").exists()).toBe(true);
  });

  it("dispatches setCurrency when the user switches quote currency", () => {
    const mockSetCurrency = jest.fn((currency: SupportedCurrency) => setCurrency(currency));
    const wrapper = shallow(
      <Loot
        {...createProps({
          status: "succeeded",
          setCurrency: mockSetCurrency
        })}
      />
    );

    wrapper.find(".currency-select").simulate("change", { target: { value: "USD" } });
    expect(mockSetCurrency).toHaveBeenCalledWith("USD");

    wrapper.find(".currency-select").simulate("change", { target: { value: "CAD" } });
    expect(mockSetCurrency).toHaveBeenCalledWith("CAD");
  });

  it("displays error alert and retries fetchBitcoin when Retry is clicked", () => {
    const mockFetch = jest.fn(() => Promise.resolve(fetchBitcoinRequest()));
    const wrapper = shallow(
      <Loot
        {...createProps({
          status: "failed",
          error: "Network timeout",
          fetchBitcoin: mockFetch
        })}
      />
    );

    expect(wrapper.find(".bitcoin-error-message").text()).toBe("Network timeout");
    wrapper.find(".btn-retry").simulate("click");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
