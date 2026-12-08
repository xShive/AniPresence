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
  loadAvailableUpdate,
  setAutoProgress,
  startMalLogin,
  logoutMal,
  toggleGhostMode,
} from "./localApi";
import ErrorDialog from "./components/ErrorDialog";
import PosterGrid from "./components/PosterGrid";
import StatusFilter from "./components/StatusFilter";
import ModeSwitch from "./components/ModeSwitch";
import Footer from "./components/Footer";
import AccountDialog from "./components/AccountDialog";
import SettingsDialog from "./components/SettingsDialog";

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
  const [isManga, setIsManga] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("watching");
  const [userInfo, setUserInfo] = useState<UserInfo | null | undefined>(undefined);
  const [accountDialog, setAccountDialog] = useState<"closed" | "open" | "closing">("closed");
  const [settingsDialog, setSettingsDialog] = useState<"closed" | "open" | "closing">("closed");
  const [update, setUpdate] = useState<{ label: string; url: string | null }>({
    label: "Checking...",
    url: null,
  });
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

  async function openSettings() {
    setSettingsDialog("open");
    setUpdate({ label: "Checking...", url: null });

    try {
      await refreshPresenceStatus();
      const { latest_version, download_url } = await loadAvailableUpdate();
      setUpdate({
        label: latest_version ? `Download ${latest_version}` : "Up to date",
        url: download_url,
      });
    } catch (error: unknown) {
      setUpdate({ label: "Check failed", url: null });
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function toggleGhost() {
    try {
      const ghostMode = await toggleGhostMode();
      setPresenceStatus((previous) => ({ ...previous, ghost_mode: ghostMode }));
    } catch (error: unknown) {
      // two options: 1. ghost toggled but no rpc clear 2. couldnt reach app
      await refreshPresenceStatus();  // this asks for the status so that you know whether it was 1 or 2 and also sets it
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function toggleAutoProgress() {
    try {
      const enabled = await setAutoProgress(!presenceStatus.auto_progress);
      setPresenceStatus((previous) => ({ ...previous, auto_progress: enabled }));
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
      <TopBar
        onToggleTheme={toggleTheme}
        isDark={isDark}
        onOpenAccount={() => setAccountDialog("open")}
        onOpenSettings={openSettings}
      />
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
      {settingsDialog !== "closed" && (
        <SettingsDialog
          ghostMode={presenceStatus.ghost_mode}
          autoProgress={presenceStatus.auto_progress}
          isClosing={settingsDialog === "closing"}
          updateLabel={update.label}
          downloadUrl={update.url}
          onClose={() => setSettingsDialog("closing")}
          onClosed={() => setSettingsDialog("closed")}
          onToggleGhost={toggleGhost}
          onToggleAutoProgress={toggleAutoProgress}
        />
      )}
      {errorMessage && (
        <ErrorDialog message={errorMessage} onClose={() => setErrorMessage("")} />
      )}
    </main>
  );
}

export default App;
