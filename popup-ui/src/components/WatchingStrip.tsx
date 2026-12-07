import type { Anime, LiveStatus } from "../types";
import StripPills from "./StripPills";

export default function WatchingStrip(props: {
  presenceStatus: LiveStatus;
  fullAnimeList: Anime[];
}) {
  const presenceStatus = props.presenceStatus;
  let badgeText = presenceStatus.is_watching ? "Visible" : "Idle";
  let title = "Nothing playing";
  let subtitle = "Start an episode to see it here";
  let cover = "";

  if (presenceStatus.ghost_mode) {
    badgeText = "Ghost";
  }

  if (presenceStatus.is_watching) {
    title = presenceStatus.anime_title ?? "";
    subtitle = presenceStatus.episode_title ?? "";
    cover = presenceStatus.cover ?? "";
  }

  return (
    <section className="watching-strip">
      {cover && <img className="strip-cover" src={cover}></img>}
      <div className="strip-info">
        <h2 className="strip-title">{title}</h2>
        <p className="strip-subtitle">{subtitle}</p>
        <StripPills presenceStatus={presenceStatus} fullAnimeList={props.fullAnimeList} />
      </div>
      <span className="strip-badge">{badgeText}</span>
    </section>
  );
}
