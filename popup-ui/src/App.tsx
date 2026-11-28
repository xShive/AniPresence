import { useState, useEffect } from "react";
import "./App.css";
import TopBar from "./components/TopBar";

function App() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    async function loadTheme() {
      const saved = await chrome.storage.local.get("theme");
      setIsDark(saved.theme === "dark");
    }
    loadTheme();
  }, []);

  async function toggleTheme() {
    setIsDark(!isDark);
    await chrome.storage.local.set({ theme: !isDark ? "dark" : "light" });
  }

  return (
    <main className={isDark ? "popup dark" : "popup"}>
      <TopBar onToggleTheme={toggleTheme} isDark={isDark} />
    </main>
  );
}

export default App;
