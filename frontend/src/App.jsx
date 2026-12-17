import { useState } from "react";
import TaskItem from "./TaskItem.jsx";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");

  function addTask(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: text.trim(), done: false }]);
    setText("");
  }

  const toggle = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id) => setTasks(tasks.filter((t) => t.id !== id));

  return (
    <main className="mx-auto mt-6 max-w-md rounded-xl bg-white p-6 text-slate-800 shadow-lg">
      <h1 className="mb-4 text-3xl font-bold">My Tasks</h1>
      <form onSubmit={addTask} className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-lg border border-slate-300 p-2"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Naya task likho..."
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 text-white"
        >
          Add
        </button>
      </form>
      <ul className="mt-4">
        {tasks.map((t) => (
          <TaskItem
            key={t.id}
            task={t}
            onToggle={() => toggle(t.id)}
            onDelete={() => remove(t.id)}
          />
        ))}
      </ul>
    </main>
  );
}
