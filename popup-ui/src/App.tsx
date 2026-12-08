import { useState, useEffect } from "react";
import "./App.css";
import WatchingStrip from "./components/WatchingStrip";
import TopBar from "./components/TopBar";
import {
  loadPresenceStatus,
  clearAutoProgressError,
  loadAnimeList,
  loadMangaList,
  loadAccount,
  startMalLogin,
  logoutMal,
} from "./localApi";
import ErrorDialog from "./components/ErrorDialog";
import PosterGrid from "./components/PosterGrid";
import StatusFilter from "./components/StatusFilter";
import ModeSwitch from "./components/ModeSwitch";
import Footer from "./components/Footer";
import AccountDialog from "./components/AccountDialog";

import type { Anime, Manga, LiveStatus, UserInfo } from "./types";

const idlePresenceStatus: LiveStatus = {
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
  const [presenceStatus, setPresenceStatus] = useState(idlePresenceStatus);
  const [fullAnimeList, setFullAnimeList] = useState<Anime[]>([]);
  const [fullMangaList, setFullMangaList] = useState<Manga[]>([]);
  const [selectedStatus, setSelectedStatus] = useState("watching");
  const [userInfo, setUserInfo] = useState<UserInfo | null | undefined>(undefined);
  const [accountDialog, setAccountDialog] = useState<"closed" | "open" | "closing">("closed"); const [isManga, setIsManga] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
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
      await loadCachedData()
      refreshPresenceStatus();

      setTaskMessage("Loading account...");
      const account = await refreshAccount();

      if (account) {
        setTaskMessage("Fetching lists...");
        await Promise.all([refreshAnimeList(), refreshMangaList()]);
      } else if (account === null) {
        setAccountDialog("open");
      }
      // else undefined -> error handled by refreshAccount itself
      setTaskMessage("");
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
      setPresenceStatus(cached.lastStatus);
    }

    if (cached.animeList) {
      setFullAnimeList(cached.animeList);
    }

    if (cached.mangaList) {
      setFullMangaList(cached.mangaList);
    }
  }

  /**
   * Stores the fetched MAL profile in React state.
   * @returns The MAL profile, or `null` if no account is connected, or
   * `undefined` if the request failed and an error message was set
   */
  async function refreshAccount() {
    try {
      const account = await loadAccount();
      setUserInfo(account);
      return account; // setter changes it for next call to app() we need it in this call
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function connectMal() {
    try {
      await startMalLogin();
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function disconnectMal() {
    try {
      await logoutMal();
      setUserInfo(null);
      setFullAnimeList([]);
      setFullMangaList([]);
      await chrome.storage.local.remove(["animeList", "mangaList"]);
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function refreshAnimeList() {
    try {
      const animeData = await loadAnimeList();
      setFullAnimeList(animeData || []);
      chrome.storage.local.set({ animeList: animeData });
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function refreshMangaList() {
    try {
      const mangaData = await loadMangaList();
      setFullMangaList(mangaData || []);
      chrome.storage.local.set({ mangaList: mangaData });
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function refreshPresenceStatus() {
    try {
      const newPresenceStatus = await loadPresenceStatus();
      setPresenceStatus(newPresenceStatus);
      if (newPresenceStatus.auto_progress_error) {
        setErrorMessage(newPresenceStatus.auto_progress_error);
        await clearAutoProgressError().catch((error: unknown) => {
          console.error("Couldn't clear the stored error: ", error);
        });
      } else {
        setErrorMessage("");
      }
      chrome.storage.local.set({ lastStatus: newPresenceStatus });
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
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
      <TopBar onToggleTheme={toggleTheme} isDark={isDark} onOpenAccount={() => setAccountDialog("open")} />
      <WatchingStrip presenceStatus={presenceStatus} fullAnimeList={fullAnimeList} />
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
      {accountDialog !== "closed" && (
        <AccountDialog
          userInfo={userInfo}
          isClosing={accountDialog === "closing"}
          onClose={() => setAccountDialog("closing")}
          onClosed={() => setAccountDialog("closed")}
          onConnect={connectMal}
          onDisconnect={disconnectMal}
        />
      )}
      {errorMessage && (
        <ErrorDialog message={errorMessage} onClose={() => setErrorMessage("")} />
      )}
    </main>
  );
}

export default App;
