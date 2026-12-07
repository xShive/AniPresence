import type { Anime, LiveStatus } from "../types";
import { findAnimeByTitle } from "../animeHelpers";

export default function StripPills(props: {
  presenceStatus: LiveStatus;
  fullAnimeList: Anime[];
}) {
  const presenceStatus = props.presenceStatus;
  let showMetadata = false;
  let progress = "";
  let score = "-";
  let mediaType = "";

  if (presenceStatus.is_watching) {
    const match = findAnimeByTitle(presenceStatus.anime_title, props.fullAnimeList);

    if (match) {
      showMetadata = true;
      const epNum = presenceStatus.episode_line
        ? presenceStatus.episode_line.replace(/\D/g, "")
        : "";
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
