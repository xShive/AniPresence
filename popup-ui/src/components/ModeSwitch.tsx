export default function ModeSwitch(props: {
  isManga: boolean;
  onToggleMode: () => void;
}) {
  let modeText = "Anime";

  if (props.isManga) {
    modeText = "Manga";
  }

  return (
    <button
      type="button"
      className={props.isManga ? "mode-switch manga" : "mode-switch"}
      onClick={props.onToggleMode}
    >
      <span className="material-symbols-outlined">swap_horiz</span>
      <span className="mode-text">{modeText}</span>
    </button>
  );
}
