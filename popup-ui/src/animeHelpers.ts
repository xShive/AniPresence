import type { Anime } from "./types";

// normalize  crunchyroll title, turn "4th season" into "season 4",
// then strip punctuation
function normalizeTitle(s: string): string {
  return s
    .toLowerCase()
    .replace(/(\d+)\s*(?:st|nd|rd|th)\s+season/g, "season $1")
    .replace(/[^a-z0-9]+/g, " e")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * finds the correct anime object in a given array by matching titles
 * @param title - the anime title which you want the anime object for
 * @param fullAnimeList - the array with all anime objects
 * @returns 
 */
export function findAnimeByTitle(title: string | null, fullAnimeList: Anime[]): Anime | null {
  if (!title) return null;
  const target = normalizeTitle(title);

  for (const anime of fullAnimeList) {
    const names = [anime.title, anime.title_en, ...(anime.synonyms ?? [])];
    for (const name of names) {
      if (name && normalizeTitle(name) === target) {
        return anime;
      }
    }
  }
  return null;
}
