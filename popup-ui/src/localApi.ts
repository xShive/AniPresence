import type { Anime, Manga, LiveStatus, UserInfo } from "./types";

const LOCAL_URL = "http://127.0.0.1:5001";

let localToken: string | null = null;

export async function loadPresenceStatus(): Promise<LiveStatus> {
  const resp = await localFetch("/status");
  if (!resp.ok) {
    const data = await resp.json().catch(() => null);
    throw new Error(data?.error || `${resp.status} ${resp.statusText}`);
  }
  const presenceStatus: LiveStatus = await resp.json();
  return presenceStatus;
}

export async function loadAnimeList(): Promise<Anime[] | null> {
  const animeResp = await localFetch("/mal/me/animelist");
  if (!animeResp.ok) {
    const errorData: { error?: string } | null = await animeResp
      .json()
      .catch(() => null);
    throw new Error(
      errorData?.error || `${animeResp.status} ${animeResp.statusText}`,
    );
  }

  const animeData: Anime[] | null = await animeResp.json();
  return animeData;
}

export async function loadMangaList(): Promise<Manga[] | null> {
  const mangaResp = await localFetch("/mal/me/mangalist");

  if (!mangaResp.ok) {
    const errorData: { error?: string } | null = await mangaResp
      .json()
      .catch(() => null);
    throw new Error(
      errorData?.error || `${mangaResp.status} ${mangaResp.statusText}`,
    );
  }

  const mangaData: Manga[] | null = await mangaResp.json();
  return mangaData;
}

export async function clearAutoProgressError() {
  try {
    const resp = await localFetch("/autoprogress/error/clear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    if (resp.status !== 204) {
      throw new Error(`${resp.status} ${resp.statusText}`);
    }
  } catch (error: unknown) {
    console.error("Couldn't clear the stored error: ", error);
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
    const errorData: { error?: string } | null =
      await resp.json().catch(() => null);

    throw new Error(
      errorData?.error || `${resp.status} ${resp.statusText}`,
    );
  }

  const accountData: UserInfo | null = await resp.json();
  return accountData;
}

export async function startMalLogin() {
  const resp = await localFetch("/mal/login");

  if (resp.status !== 204) {
    const data = await resp.json().catch(() => null);
    throw new Error(data?.error || `${resp.status} ${resp.statusText}`);
  }
}

export async function logoutMal() {
  const resp = await localFetch("/mal/logout", { method: "POST" });

  if (resp.status !== 204) {
    const data = await resp.json().catch(() => null);
    throw new Error(data?.error || `${resp.status} ${resp.statusText}`);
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
