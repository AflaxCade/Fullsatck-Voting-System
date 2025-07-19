import { useEffect, useState } from "react";

export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem("voteapp-theme") || "light");

  useEffect(() => {
    const listener = () => setTheme(localStorage.getItem("voteapp-theme") || "light");
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);

  return theme;
}
