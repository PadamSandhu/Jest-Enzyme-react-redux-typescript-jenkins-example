import * as React from "react";
import { render } from "react-dom";
import { Provider } from "react-redux";
import App from "./components/App";
import "./index.css";
import configureStore from "./store/configureStore";

const store = configureStore();
const rootElement = document.getElementById("root");

if (rootElement !== null) {
  render(
    <Provider store={store}>
      <App />
    </Provider>,
    rootElement
  );
}
