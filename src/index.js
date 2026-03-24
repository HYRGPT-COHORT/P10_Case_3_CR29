/**
 * Application Entry Point
 * 
 * Bootstraps the React application and renders the root component into the DOM.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "bootstrap/dist/css/bootstrap.min.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
