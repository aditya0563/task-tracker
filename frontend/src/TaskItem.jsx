export default function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li>
      <span className={task.done ? "done" : ""} onClick={onToggle}>
        {task.text}
      </span>
      <button type="button" onClick={onDelete}>
        Delete
      </button>
    </li>
  );
}
