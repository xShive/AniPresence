import type { Anime, Manga } from "../types";
import PosterCard from "./PosterCard";

export default function PosterGrid(props: {
  fullAnimeList: Anime[];
  fullMangaList: Manga[];
  selectedStatus: string;
  isManga: boolean;
}) {
  let list;

  if (props.isManga) {
    list = props.fullMangaList;
  } else {
    list = props.fullAnimeList;
  }

  const posters = [];

  for (const item of list) {
    let filterStatus = item.status;

    // check for rewatches
    if (
      "is_rewatching" in item &&
      item.is_rewatching &&
      item.status === "completed"
    ) {
      filterStatus = "watching";
    }

    if (filterStatus !== props.selectedStatus) {
      continue;
    }

    posters.push(<PosterCard key={item.id} item={item} />);
  }

  return <div className="grid">{posters}</div>;
}
