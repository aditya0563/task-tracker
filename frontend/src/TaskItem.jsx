export default function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className="flex items-center justify-between gap-2 border-b border-slate-200 py-2">
      <span
        className={`cursor-pointer break-all ${task.done ? "text-slate-400 line-through" : ""}`}
        onClick={onToggle}
      >
        {task.text}
      </span>
      <button
        type="button"
        className="rounded-lg bg-red-600 px-3 py-2 text-white"
        onClick={onDelete}
      >
        Delete
      </button>
    </li>
  );
}
