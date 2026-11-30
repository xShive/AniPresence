import type { Anime, LiveStatus } from "../types";
import StripPills from "./StripPills";

export default function NowWatching(props: { status: LiveStatus; fullAnimeList: Anime[] }) {
  const status = props.status;
  let badgeText = status.is_watching ? "Visible" : "Idle";
  let title = "Nothing playing";
  let subtitle = "Start an episode to see it here";
  let cover = "";

  if (status.ghost_mode) {
    badgeText = "Ghost";
  }

  if (status.is_watching) {
    title = status.anime_title ?? "";
    subtitle = status.episode_title ?? "";
    cover = status.cover ?? "";
  }

  return (
    <section className="discord-strip">
      {cover && <img className="strip-cover" src={cover}></img>}
      <div className="strip-info">
        <h2 className="strip-title">{title}</h2>
        <p className="strip-subtitle">{subtitle}</p>
        <StripPills status={status} fullAnimeList={props.fullAnimeList} />
      </div>
      <span className="strip-status">{badgeText}</span>
    </section>
  );
}
