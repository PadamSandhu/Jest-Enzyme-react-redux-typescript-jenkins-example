import { BitcoinPriceIndex } from "./types";

export const sampleBitcoinPriceIndex: BitcoinPriceIndex = {
  time: {
    updated: "Apr 12, 2018 14:30:00 UTC",
    updatedISO: "2018-04-12T14:30:00+00:00",
    updateduk: "Apr 12, 2018 at 15:30 BST"
  },
  disclaimer:
    "This data was produced from the CoinDesk Bitcoin Price Index (USD). Non-USD currency data converted using hourly conversion rate from openexchangerates.org",
  bpi: {
    USD: {
      code: "USD",
      rate: "10,329.3075",
      description: "United States Dollar",
      rate_float: 10329.3075
    },
    CAD: {
      code: "CAD",
      rate: "13,101.5800",
      description: "Canadian Dollar",
      rate_float: 13101.58
    }
  }
};
