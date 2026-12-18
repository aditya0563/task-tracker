import { useState, useEffect } from "react";
import TaskItem from "./TaskItem.jsx";
import Login from "./Login.jsx";

const API = import.meta.env.VITE_API_URL;

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function login(newToken) {
    localStorage.setItem("token", newToken);
    setError("");
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setTasks([]);
    setToken(null);
  }

  // Har request mein token jodta hai; 401 aaye to logout
  async function api(path, options = {}) {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.status === 401) {
      logout();
      throw new Error("unauthorized");
    }
    return res;
  }

  // Login hote hi (ya page khulte hi) tasks laao
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    api("/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(data))
      .catch(() => setError("Server se connect nahi ho paaya"))
      .finally(() => setLoading(false));
  }, [token]);

  async function addTask(event) {
    event.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await api("/tasks", {
        method: "POST",
        body: JSON.stringify({ text: text.trim() }),
      });
      const newTask = await res.json();
      setTasks([...tasks, newTask]);
      setText("");
    } catch {
      setError("Task add nahi ho paaya");
    }
  }

  async function toggle(id) {
    try {
      const res = await api(`/tasks/${id}`, { method: "PATCH" });
      const updated = await res.json();
      setTasks(tasks.map((t) => (t.id === id ? updated : t)));
    } catch {
      setError("Update nahi ho paaya");
    }
  }

  async function remove(id) {
    try {
      await api(`/tasks/${id}`, { method: "DELETE" });
      setTasks(tasks.filter((t) => t.id !== id));
    } catch {
      setError("Delete nahi ho paaya");
    }
  }

  if (!token) return <Login onLogin={login} />;

  return (
    <main className="mx-auto mt-6 max-w-md rounded-xl bg-white p-6 text-slate-800 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <button
          type="button"
          onClick={logout}
          className="text-sm text-slate-500 underline"
        >
          Logout
        </button>
      </div>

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

      {error && <p className="mt-3 text-red-600">{error}</p>}
      {loading && (
        <p className="mt-3 text-slate-500">
          Loading... (server so raha ho to ek minute lag sakta hai)
        </p>
      )}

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
