export interface BaseMedia {
  id: number | null;
  title: string | null;
  cover: string | null;
  synopsis: string | null;
  rank: number | null;
  mean: number | null;
  media_type: string | null;
  status: string | null;
  score: number | null;
  title_en: string | null;
  title_ja: string | null;
  synonyms: string[];
  tags: string[] | null;
}

export interface Anime extends BaseMedia {
  num_episodes: number | null;
  watched: number | null;
  is_rewatching: boolean | null;
  num_times_rewatched: number | null;
  airing_status: string | null;
  broadcast: {
    day_of_the_week?: string;
    start_time?: string;
  } | null;
}

export interface LiveStatus {
  is_watching: boolean;
  is_paused: boolean;
  title_number: string | null;
  anime_title: string | null;
  episode_line: string | null;
  episode_title: string | null;
  cover: string | null;
  ghost_mode: boolean;
  auto_progress: boolean;
  auto_progress_error: string | null;
}
