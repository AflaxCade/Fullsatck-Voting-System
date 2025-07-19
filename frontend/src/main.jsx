import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Toaster } from 'sonner';
import { ThemeProvider } from "./components/ThemeProvider";
import { useTheme } from "./hooks/useTheme";
import "./index.css";
import App from "./App.jsx";

function RootApp() {
  const theme = useTheme(); // 👈 light | dark | system for the toaster

  return (
    <ThemeProvider defaultTheme="light" storageKey="voteapp-theme">
      <App />
      <Toaster
        position="top-right"
        theme={theme} // 👈 dynamic theme
        richColors
        closeButton
      />
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <RootApp />
    </BrowserRouter>
  </StrictMode>
);