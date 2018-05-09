import * as React from "react";
import ConnectedLoot from "./Loot";
import ConnectedWallet from "./Wallet";

export const App: React.SFC<{}> = () => (
  <main className="app-container">
    <header className="app-header">
      <h1>Loot Check</h1>
      <p className="app-subtitle">Fiat wallet ledger and Bitcoin Price Index converter</p>
    </header>
    <ConnectedWallet />
    <ConnectedLoot />
  </main>
);

export default App;
