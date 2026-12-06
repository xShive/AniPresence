import { useState, useRef, useEffect } from "react";

export default function StatusFilter(props: {
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  isManga: boolean;
}) {
  const statusWrap = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    function closeMenuOnOutsideClick(event: MouseEvent) {
      if (
        statusWrap.current &&
        !statusWrap.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("click", closeMenuOnOutsideClick);

    return () => {
      document.removeEventListener("click", closeMenuOnOutsideClick);
    };
  }, []);

  function toggleStatusMenu() {
    setIsOpen(!isOpen);
  }

  function selectStatus(status: string) {
    props.onSelectStatus(status); // setter: onSelectStatus
    setIsOpen(false);
  }

  let activeStatus = "watching";
  let plannedStatus = "plan_to_watch";

  if (props.isManga) {
    activeStatus = "reading";
    plannedStatus = "plan_to_read";
  }

  const spaced = props.selectedStatus.replace(/_/g, " ");
  const label = spaced.charAt(0).toUpperCase() + spaced.slice(1);

  return (
    <div className="status-wrap" ref={statusWrap}>
      <button
        type="button"
        className="status-select"
        onClick={toggleStatusMenu}
      >
        <span className="status-text">{label}</span>
        <span className="material-symbols-outlined">unfold_more</span>
      </button>
      <ul className={isOpen ? "status-menu open" : "status-menu"}>
        <li onClick={() => selectStatus(activeStatus)}>
          {props.isManga ? "Reading" : "Watching"}
        </li>
        <li onClick={() => selectStatus("completed")}>Completed</li>
        <li onClick={() => selectStatus("on_hold")}>On hold</li>
        <li onClick={() => selectStatus("dropped")}>Dropped</li>
        <li onClick={() => selectStatus(plannedStatus)}>
          {props.isManga ? "Plan to read" : "Plan to watch"}
        </li>
      </ul>
    </div>
  );
}
