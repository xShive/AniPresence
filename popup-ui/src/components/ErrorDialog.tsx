export default function ErrorDialog(props: {
  message: string;
  onClose: () => void;
}) {
  return (
    <div
      className="modal-overlay popup-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          props.onClose();
        }
      }}
    >
      <div className="modal-card">
        <h2>Something went wrong</h2>
        <p className="error-message">{props.message}</p>
        <button
          className="update-btn close-btn"
          type="button"
          onClick={props.onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}
