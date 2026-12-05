import type { Anime } from "../types";
import PosterCard from "./PosterCard";

export default function PosterGrid(props: {
  fullAnimeList: Anime[];
  selectedStatus: string;
}) {
  const posters = [];

  for (const item of props.fullAnimeList) {
    let isRewatching = false;

    if (
      item.is_rewatching &&
      item.status === "completed" &&
      props.selectedStatus === "watching"
    ) {
      isRewatching = true;
    }

    if (
      (item.status !== props.selectedStatus && !isRewatching) ||
      (item.is_rewatching && props.selectedStatus === "completed")
    ) {
      continue;
    }
    
    posters.push(<PosterCard key={item.id} item={item} />);
  }

  return <div className="grid">{posters}</div>;
}
