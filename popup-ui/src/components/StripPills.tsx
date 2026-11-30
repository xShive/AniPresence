import type { Anime, LiveStatus } from "../types";
import { findAnimeByTitle } from "../animeHelpers";

export default function StripPills(props: {
  status: LiveStatus;
  fullAnimeList: Anime[];
}) {
  const status = props.status;
  let showMetadata = false;
  let progress = "";
  let score = "-";
  let mediaType = "";

  if (status.is_watching) {
    const match = findAnimeByTitle(status.anime_title, props.fullAnimeList);

    if (match) {
      showMetadata = true;
      const epNum = status.episode_line ? status.episode_line.replace(/\D/g, "") : "";
      progress = `${epNum || match.watched || 0} / ${match.num_episodes || "?"}`;
      score = match.mean != null ? String(match.mean) : "-";
      mediaType = match.media_type ? match.media_type.toUpperCase() : "-";
    }
  }

  return (
    <div
      className="strip-meta"
      style={{ visibility: showMetadata ? "visible" : "hidden" }}
    >
      <span className="strip-pill pill-progress">{progress}</span>
      <span className="strip-pill">
        <span className="material-symbols-outlined">star</span>
        <span className="pill-score">{score}</span>
      </span>
      <span className="strip-pill pill-type">{mediaType}</span>
    </div>
  );
}
