import type { UserInfo } from "../types";

export default function AccountDialog(props: {
  userInfo: UserInfo | null | undefined;
  isClosing: boolean;
  onClose: () => void;
  onClosed: () => void;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  const { userInfo } = props;
  const stats = userInfo?.anime_statistics;

  return (
    <div
      className={`modal-overlay account-overlay${props.isClosing ? " closing" : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) props.onClose();
      }}
      onAnimationEnd={(event) => {
        if (props.isClosing && event.target === event.currentTarget) {
          props.onClosed();
        }
      }}
    >
      <div className="modal-card">
        <button
          className="back-btn account-back material-symbols-outlined"
          onClick={props.onClose}
        >
          arrow_back
        </button> 

        {userInfo && (
          <div className="account-in">
            <div className="account-head">
              <span className="account-avatar material-symbols-outlined">
                account_circle
              </span>
              <div>
                <div className="account-name">{userInfo.name ?? ""}</div>
                <div className="account-connected">
                  <span className="account-dot"></span> Connected to MyAnimeList
                </div>
              </div>
            </div>

            <div className="account-stats">
              <div className="account-stat">
                <div className="account-stat-label">Mean score</div>
                <div className="account-stat-value account-mean">
                  {stats?.mean_score ?? "-"}
                </div>
              </div>
              <div className="account-stat">
                <div className="account-stat-label">Days watched</div>
                <div className="account-stat-value account-days">
                  {stats?.num_days_watched ?? "-"}
                </div>
              </div>
              <div className="account-stat">
                <div className="account-stat-label">Episodes</div>
                <div className="account-stat-value account-eps">
                  {stats?.num_episodes?.toLocaleString() ?? "-"}
                </div>
              </div>
              <div className="account-stat">
                <div className="account-stat-label">Completed</div>
                <div className="account-stat-value account-completed">
                  {stats?.num_items_completed ?? "-"}
                </div>
              </div>
            </div>

            <button className="account-disconnect" onClick={props.onDisconnect}>
              <span className="material-symbols-outlined">logout</span> Disconnect
            </button>
          </div>
        )}

        {userInfo === null && (
          <div className="account-out">
            <span className="account-empty-icon material-symbols-outlined">
              person_off
            </span>
            <div className="account-empty-title">Not connected</div>
            <p className="account-empty-text">
              Link your MyAnimeList account to sync your list, scores and activity.
            </p>
            <button className="account-connect" onClick={props.onConnect}>
              <span className="material-symbols-outlined">link</span> Connect MyAnimeList
            </button>
          </div>
        )}
      </div>
    </div>
  );
}