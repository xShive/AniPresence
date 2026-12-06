import { useState, useEffect } from "react";
import "./App.css";
import NowWatching from "./components/NowWatching";
import TopBar from "./components/TopBar";
import {
  loadStatus,
  clearAutoProgressError,
  loadAnimeList,
  loadMangaList,
} from "./localApi";
import ErrorDialog from "./components/ErrorDialog";
import PosterGrid from "./components/PosterGrid";
import StatusFilter from "./components/StatusFilter";
import ModeSwitch from "./components/ModeSwitch";
import Footer from "./components/Footer";

import type { Anime, Manga, LiveStatus } from "./types";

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
  const [fullAnimeList, setFullAnimeList] = useState<Anime[]>([]);
  const [fullMangaList, setFullMangaList] = useState<Manga[]>([]);
  const [selectedStatus, setSelectedStatus] = useState("watching");
  const [isManga, setIsManga] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [taskMessage, setTaskMessage] = useState("");

  useEffect(() => {
    async function loadTheme() {
      const saved = await chrome.storage.local.get("theme");
      setIsDark(saved.theme === "dark");
    }
    loadTheme();
  }, []);

  useEffect(() => {
    async function loadInitialData() {
      await loadCachedData();

      setTaskMessage("")

      refreshStatus();
      refreshAnimeList();
      refreshMangaList();
    }

    loadInitialData();
  }, []);

  async function toggleTheme() {
    setIsDark(!isDark);
    await chrome.storage.local.set({ theme: !isDark ? "dark" : "light" });
  }

  async function loadCachedData() {
    const cached = await chrome.storage.local.get<{
      lastStatus?: LiveStatus;
      animeList?: Anime[] | null;
      mangaList?: Manga[] | null;
    }>(["lastStatus", "animeList", "mangaList"]);

    if (cached.lastStatus) {
      setStatus(cached.lastStatus);
    }

    if (cached.animeList) {
      setFullAnimeList(cached.animeList);
    }

    if (cached.mangaList) {
      setFullMangaList(cached.mangaList);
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

  async function refreshMangaList() {
    try {
      const mangaData = await loadMangaList();
      setFullMangaList(mangaData || []);
      chrome.storage.local.set({ mangaList: mangaData });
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
    if (isManga) {
      if (selectedStatus === "reading") {
        setSelectedStatus("watching");
      } else if (selectedStatus === "plan_to_read") {
        setSelectedStatus("plan_to_watch");
      }
    } else {
      if (selectedStatus === "watching") {
        setSelectedStatus("reading");
      } else if (selectedStatus === "plan_to_watch") {
        setSelectedStatus("plan_to_read");
      }
    }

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
            isManga={isManga}
          />
          <ModeSwitch isManga={isManga} onToggleMode={toggleMode} />
        </div>

        <PosterGrid
          fullAnimeList={fullAnimeList}
          fullMangaList={fullMangaList}
          selectedStatus={selectedStatus}
          isManga={isManga}
        />
      </section>
      <Footer taskMessage={taskMessage} />
      {statusError && (
        <ErrorDialog message={statusError} onClose={() => setStatusError("")} />
      )}
    </main>
  );
}

export default App;
