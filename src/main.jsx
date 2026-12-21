import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./travel/travel.css";
import "./mobile.css";
import "./escape.css";
import "./journal.css";
import "./edition.css";
import App from "./App.jsx";
import "./translt.js";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { FavoritesProvider } from "./context/FavoritesContext";

const font = document.getElementById("voya-font");
if (font) font.media = "all";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <FavoritesProvider>
          <BrowserRouter useTransitions={false}>
            <App />
          </BrowserRouter>
        </FavoritesProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);