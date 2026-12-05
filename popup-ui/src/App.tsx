import { useState, useEffect } from "react";
import "./App.css";
import NowWatching from "./components/NowWatching";
import TopBar from "./components/TopBar";
import { loadStatus, clearAutoProgressError, loadAnimeList } from "./localApi";
import ErrorDialog from "./components/ErrorDialog";
import PosterGrid from "./components/PosterGrid";
import StatusFilter from "./components/StatusFilter";
import ModeSwitch from "./components/ModeSwitch";

import type { Anime, LiveStatus } from "./types";

const idleStatus: LiveStatus = {
  is_watching: false,
  is_paused: false,
  title_number: null,
  anime_title: null,
  episode_line: null,
  episode_title: null,
  cover: null,
  ghost_mode: false,
  auto_progress: false,
  auto_progress_error: null,
};
function App() {
  const [isDark, setIsDark] = useState(false);
  const [status, setStatus] = useState(idleStatus);
  const [statusError, setStatusError] = useState("");
  const [fullAnimeList, setFullAnimeList] = useState<Anime[]>([]);
  const [selectedStatus, setSelectedStatus] = useState("watching");
  const [isManga, setIsManga] = useState(false);

  useEffect(() => {
    async function loadTheme() {
      const saved = await chrome.storage.local.get("theme");
      setIsDark(saved.theme === "dark");
    }
    loadTheme();
  }, []);

  useEffect(() => {
    async function showCachedStatus() {
      await showCachedAnimeList();
      const saved = await chrome.storage.local.get<{ lastStatus?: LiveStatus }>(
        "lastStatus",
      );

      if (saved.lastStatus) {
        setStatus(saved.lastStatus);
      }
      await refreshStatus();
      refreshAnimeList();
    }
    showCachedStatus();
  }, []);

  async function toggleTheme() {
    setIsDark(!isDark);
    await chrome.storage.local.set({ theme: !isDark ? "dark" : "light" });
  }

  async function showCachedAnimeList() {
    const cached = await chrome.storage.local.get<{
      animeList?: Anime[] | null;
    }>("animeList");
    if (cached.animeList) {
      setFullAnimeList(cached.animeList);
    }
  }

  async function refreshAnimeList() {
    try {
      const animeData = await loadAnimeList();
      setFullAnimeList(animeData || []);
      chrome.storage.local.set({ animeList: animeData });
    } catch (error: unknown) {
      setStatusError(error instanceof Error ? error.message : String(error));
    }
  }

  async function refreshStatus() {
    try {
      const newStatus = await loadStatus();
      setStatus(newStatus);
      if (newStatus.auto_progress_error) {
        setStatusError(newStatus.auto_progress_error);
        await clearAutoProgressError();
      } else {
        setStatusError("");
      }
      chrome.storage.local.set({ lastStatus: newStatus });
    } catch (error: unknown) {
      setStatusError(error instanceof Error ? error.message : String(error));
    }
  }

  function toggleMode() {
    setIsManga(!isManga);
  }

  return (
    <main className={isDark ? "popup dark" : "popup"}>
      <TopBar onToggleTheme={toggleTheme} isDark={isDark} />
      <NowWatching status={status} fullAnimeList={fullAnimeList} />
      <section className="panel">
        <div className="controls">
          <StatusFilter
            selectedStatus={selectedStatus}
            onSelectStatus={setSelectedStatus}
          />
          <ModeSwitch isManga={isManga} onToggleMode={toggleMode} />
        </div>

        <PosterGrid
          fullAnimeList={fullAnimeList}
          selectedStatus={selectedStatus}
        />
      </section>
      {statusError && (
        <ErrorDialog message={statusError} onClose={() => setStatusError("")} />
      )}
    </main>
  );
}

export default App;
