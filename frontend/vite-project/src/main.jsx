import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Import the precompiled Tailwind CSS to avoid PostCSS/Tailwind plugin issues
import "./tailwind.generated.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
