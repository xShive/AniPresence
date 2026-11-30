import type { Anime } from "../types";
import PosterCard from "./PosterCard";

export default function PosterGrid(props: { fullAnimeList: Anime[] }) {
  const posters = [];

  for (const item of props.fullAnimeList) {
    posters.push(
      <PosterCard key={item.id} item={item} />
    );
  }

  return <div className="grid">{posters}</div>;
}