export default function TopBar(props: {
  onToggleTheme: () => void;
  isDark: boolean;
  onOpenAccount: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <h1>AniPresence</h1>
        <span className="version">vX.X.X</span>
      </div>

      <div className="icons">
        <button
          className="icon-btn theme-btn material-symbols-outlined"
          onClick={props.onToggleTheme}
        >
          {props.isDark ? "light_mode" : "dark_mode"}
        </button>
        <button
          className="icon-btn account-btn material-symbols-outlined"
          onClick={props.onOpenAccount}
        >
          account_circle
        </button>
        <button
          className="icon-btn settings-btn material-symbols-outlined"
          onClick={props.onOpenSettings}
        >
          settings
        </button>
      </div>
    </header>
  );
}
