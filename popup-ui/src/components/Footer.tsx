export default function Footer(props: { taskMessage: string }) {
  return (
    <div className="footer">
      {props.taskMessage && (
        <div className="notify-activity">
          <span className="loader"></span>
          <p>{props.taskMessage}</p>
        </div>
      )}
    </div>
  );
}