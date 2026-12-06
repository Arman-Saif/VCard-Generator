import React from "react";
import ReactDOM from "react-dom/client";

import { Provider } from "react-redux";

import { ThemeProvider, createTheme } from "@mui/material/styles";

import { store } from "./app/store";

import App from "./App";

import "./index.css";

const theme = createTheme({
  typography: {
    fontFamily: '"Oswald", sans-serif',
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <App />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
);
