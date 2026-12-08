import type { Anime, Manga, LiveStatus, UserInfo } from "./types";

const LOCAL_URL = "http://127.0.0.1:5001";

let localToken: string | null = null;

/**
 * Toggles Ghost mode..
 * @returns Whether Ghost mode is enabled after the toggle succeeds.
 * @throws If the request fails or the response cannot be parsed.
 */
export async function toggleGhostMode(): Promise<boolean> {
  const resp = await localFetch("/ghost", { method: "POST" });

  if (!resp.ok) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }

  const data: { ghost_mode: boolean } = await resp.json();
  return data.ghost_mode;
}

/**
 * Sets auto-progress with an 85% threshold
 * @param enabled Whether auto-progress should be enabled.
 * @returns The enabled state reported by the desktop app.
 * @throws If the request fails or the response cannot be parsed.
 */
export async function setAutoProgress(enabled: boolean): Promise<boolean> {
  const resp = await localFetch("/autoprogress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled, threshold: 85 }),
  });

  if (!resp.ok) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }

  const data: { enabled: boolean } = await resp.json();
  return data.enabled;
}

/**
 * Checks whether a newer release is available.
 * @returns The latest version and download URL, or null fields when up to date.
 * @throws If the request fails or the response cannot be parsed.
 */
export async function loadAvailableUpdate(): Promise<{
  latest_version: string | null;
  download_url: string | null;
}> {
  const resp = await localFetch("/update");

  if (!resp.ok) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }

  const update: { latest_version: string | null; download_url: string | null } =
    await resp.json();
  return update;
}

/**
 * Fetches the current playback, Discord presence, and auto-progress status.
 * @returns The live watching status.
 * @throws If the request fails or the response cannot be parsed.
 */
export async function loadPresenceStatus(): Promise<LiveStatus> {
  const resp = await localFetch("/status");

  if (!resp.ok) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }

  const presenceStatus: LiveStatus = await resp.json();
  return presenceStatus;
}

/**
 * Fetches the connected account's MAL anime list.
 * @returns The anime list, or `null` if the backend has no list to return.
 * @throws If the request fails or the response cannot be parsed.
 */
export async function loadAnimeList(): Promise<Anime[] | null> {
  const resp = await localFetch("/mal/me/animelist");

  if (!resp.ok) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }

  const animeData: Anime[] | null = await resp.json();
  return animeData;
}

/**
 * Fetches the connected account's MAL manga list.
 * @returns The manga list, or `null` if the backend has no list to return.
 * @throws If the request fails or the response cannot be parsed.
 */
export async function loadMangaList(): Promise<Manga[] | null> {
  const resp = await localFetch("/mal/me/mangalist");

  if (!resp.ok) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }

  const mangaData: Manga[] | null = await resp.json();
  return mangaData;
}

/**
 * Clears the pending auto-progress error after the popup has shown it.
 * @throws If the request fails or the app does not return HTTP 204.
 */
export async function clearAutoProgressError(): Promise<void> {
  const resp = await localFetch("/autoprogress/error/clear", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  if (resp.status !== 204) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }
}

/**
 * Fetches the connected MAL profile.
 * @returns The MAL profile, or `null` if no account is connected.
 * @throws If the request fails or the response cannot be parsed.
 */
export async function loadAccount(): Promise<UserInfo | null> {
  const resp = await localFetch("/mal/me");

  if (!resp.ok) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }

  const accountData: UserInfo | null = await resp.json();
  return accountData;
}

/**
 * Asks the app to open the MAL authorization page.
 * @throws If the request fails or the app does not return HTTP 204.
 */
export async function startMalLogin(): Promise<void> {
  const resp = await localFetch("/mal/login");

  if (resp.status !== 204) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }
}

/**
 * Disconnects the MAL account from the app.
 * @throws If the request fails or the app does not return HTTP 204.
 */
export async function logoutMal(): Promise<void> {
  const resp = await localFetch("/mal/logout", { method: "POST" });

  if (resp.status !== 204) {
    const errorData: { error?: string } | null = await resp.json().catch(() => null);
    throw new Error(errorData?.error || `${resp.status} ${resp.statusText}`);
  }
}

export async function localFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  if (localToken === null) {
    localToken = await getLocalToken();
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${localToken}`);
  options.headers = headers;

  return fetch(`${LOCAL_URL}${path}`, options).catch(() => {
    throw new Error(
      "Couldn't reach the AniPresence app. Make sure it's running.",
    );
  });
}

async function getLocalToken(): Promise<string> {
  const response = await chrome.runtime.sendNativeMessage(
    "anipresence_native_host",
    { action: "get_token" },
  );
  if (response?.error) {
    throw new Error(response.error);
  }

  if (typeof response?.token !== "string" || !response.token) {
    throw new Error("The AniPresence helper did not return a token.");
  }

  return response.token;
}
