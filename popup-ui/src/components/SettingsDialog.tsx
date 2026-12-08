export default function SettingsDialog(props: {
  ghostMode: boolean;
  autoProgress: boolean;
  isClosing: boolean;
  updateLabel: string;
  downloadUrl: string | null;
  onClose: () => void;
  onClosed: () => void;
  onToggleGhost: () => void;
  onToggleAutoProgress: () => void;
}) {
  const version = globalThis.chrome?.runtime?.getManifest?.().version;
  const downloadUrl = props.downloadUrl;

  return (
    <div
      className={`modal-overlay settings-overlay${props.isClosing ? " closing" : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) props.onClose();
      }}
      onAnimationEnd={() => {
        if (props.isClosing)
          props.onClosed();
      }}
    >
      <div className="modal-card">
        <button
          className="back-btn settings-back material-symbols-outlined"
          onClick={props.onClose}
        >
          arrow_back
        </button>

        <h2 className="settings-title">Settings</h2>

        <div className="settings-row">
          <span className="settings-label">Ghost mode</span>
          <button
            className={`toggle ghost-switch${props.ghostMode ? " on" : ""}`}
            aria-label="Toggle ghost mode"
            onClick={props.onToggleGhost}
          >
            <span className="toggle-knob"></span>
          </button>
        </div>

        <div className="settings-row">
          <span className="settings-label">Auto-progress</span>
          <button
            className={`toggle auto-progress-switch${props.autoProgress ? " on" : ""}`}
            aria-label="Toggle auto progress"
            onClick={props.onToggleAutoProgress}
          >
            <span className="toggle-knob"></span>
          </button>
        </div>

        <div className="settings-row">
          <span className="settings-label settings-version">
            Version {version}
          </span>
          <button
            className="update-btn"
            disabled={!downloadUrl}
            onClick={() => {
              if (downloadUrl) window.open(downloadUrl, "_blank", "noopener");
            }}
          >
            {props.updateLabel}
          </button>
        </div>

        <a className="github" href="https://github.com/xShive/AniPresence">
          <svg viewBox="0 0 16 16" width="22" height="22" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.14-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
        </a>
      </div>
    </div>
  );
}
