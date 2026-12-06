import type { BaseMedia } from "../types";

export default function PosterCard(props: { item: BaseMedia }) {
  const item = props.item;

  return (
    <div className="poster">
      <img className="poster-img" src={item.cover ?? ""} alt="" />
      <div className="poster-overlay">
        <div className="poster-title">{item.title ?? ""}</div>
        <div className="poster-meta">? {item.score ?? "-"}</div>
      </div>
    </div>
  );
}